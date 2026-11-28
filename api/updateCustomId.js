const admin = require('firebase-admin');

function getAdminApp() {
  if (admin.apps.length) return admin.app();
  const raw = process.env.FIREBASE_SERVICE_ACCOUNT;
  if (!raw) throw new Error('FIREBASE_SERVICE_ACCOUNT belum diatur di Vercel Environment Variables.');
  let serviceAccount;
  try { serviceAccount = JSON.parse(raw); }
  catch (_) { throw new Error('FIREBASE_SERVICE_ACCOUNT bukan JSON yang valid.'); }
  admin.initializeApp({ credential: admin.credential.cert(serviceAccount) });
  return admin.app();
}

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method tidak diizinkan.' });
  try {
    const app = getAdminApp();
    const authHeader = req.headers.authorization || '';
    const match = authHeader.match(/^Bearer\s+(.+)$/i);
    if (!match) return res.status(401).json({ error: 'Silakan login terlebih dahulu.' });
    const decoded = await app.auth().verifyIdToken(match[1]);
    const uid = decoded.uid;
    const email = String(decoded.email || '').toLowerCase();
    const isOwner = email === 'hafizhghaisanaldizy29@gmail.com' && decoded.email_verified === true;
    const customId = String(req.body?.customId || '').trim().toLowerCase();
    if (!/^[a-z0-9](?:[a-z0-9_]{1,18}[a-z0-9])$/.test(customId)) {
      return res.status(400).json({ error: 'Custom ID harus 3–20 karakter, huruf kecil/angka/underscore, tanpa underscore di awal/akhir.' });
    }

    const db = app.firestore();
    const userRef = db.collection('users').doc(uid);
    const newIdRef = db.collection('customIds').doc(customId);
    const transactionRef = db.collection('walletTransactions').doc();
    const result = await db.runTransaction(async tx => {
      const userSnap = await tx.get(userRef);
      if (!userSnap.exists) throw new Error('Profil pengguna tidak ditemukan.');
      const user = userSnap.data();
      const oldId = String(user.customId || '').toLowerCase();
      const balance = Number(user.walletBalance || 0);
      if (oldId === customId) return { customId, walletBalance: balance, message: 'Custom ID tersebut sudah aktif.' };
      const newIdSnap = await tx.get(newIdRef);
      if (newIdSnap.exists && newIdSnap.data().uid !== uid) throw new Error('Custom ID sudah digunakan orang lain. Pilih ID berbeda.');
      const oldIdRef = oldId ? db.collection('customIds').doc(oldId) : null;
      const oldIdSnap = oldIdRef ? await tx.get(oldIdRef) : null;
      const charge = isOwner ? 0 : 30000;
      if (balance < charge) throw new Error('Saldo Wallet tidak cukup. Dibutuhkan Rp30.000.');
      const now = admin.firestore.FieldValue.serverTimestamp();
      tx.set(newIdRef, { uid, customId, createdAt: now, updatedAt: now });
      if (oldIdRef && oldIdSnap && oldIdSnap.exists && oldIdSnap.data().uid === uid) tx.delete(oldIdRef);
      const newBalance = balance - charge;
      tx.update(userRef, { customId, walletBalance: newBalance, customIdUpdatedAt: now, updatedAt: now });
      if (charge > 0) tx.set(transactionRef, { uid, kind: 'custom_id_change', amount: -charge, balanceAfter: newBalance, customId, createdAt: now });
      return { customId, walletBalance: newBalance, charged: charge, message: isOwner ? 'Custom ID OWNER berhasil dipasang gratis.' : 'Custom ID berhasil dipasang. Rp30.000 dipotong dari Wallet.' };
    });
    return res.status(200).json(result);
  } catch (err) {
    const message = err?.message || 'Terjadi kesalahan server.';
    const status = /login|token|unauthenticated/i.test(message) ? 401 : /tidak ditemukan/i.test(message) ? 404 : 400;
    return res.status(status).json({ error: message });
  }
};
