const { onCall, HttpsError } = require("firebase-functions/v2/https");
const { initializeApp } = require("firebase-admin/app");
const { getFirestore, FieldValue } = require("firebase-admin/firestore");

initializeApp();
const db = getFirestore();
const OWNER_EMAIL = "hafizhghaisanaldizy29@gmail.com";
const CUSTOM_ID_PRICE = 30000;

exports.updateCustomId = onCall({ region: "us-central1", enforceAppCheck: false }, async (request) => {
  if (!request.auth) throw new HttpsError("unauthenticated", "Silakan login terlebih dahulu.");
  const uid = request.auth.uid;
  const email = String(request.auth.token.email || "").toLowerCase();
  const isOwner = email === OWNER_EMAIL;
  const customId = String(request.data?.customId || "").trim().toLowerCase();
  if (!/^[a-z0-9](?:[a-z0-9_]{1,18}[a-z0-9])$/.test(customId)) {
    throw new HttpsError("invalid-argument", "Custom ID harus 3–20 karakter, huruf kecil/angka/underscore, tanpa underscore di awal/akhir.");
  }

  const userRef = db.collection("users").doc(uid);
  const newIdRef = db.collection("customIds").doc(customId);
  const transactionRef = db.collection("walletTransactions").doc();
  return db.runTransaction(async (tx) => {
    const userSnap = await tx.get(userRef);
    if (!userSnap.exists) throw new HttpsError("not-found", "Profil pengguna tidak ditemukan.");
    const user = userSnap.data();
    const oldId = String(user.customId || "").toLowerCase();
    const balance = Number(user.walletBalance || 0);
    if (oldId === customId) return { customId, walletBalance: balance, message: "Custom ID tersebut sudah aktif." };

    const newIdSnap = await tx.get(newIdRef);
    if (newIdSnap.exists && newIdSnap.data().uid !== uid) {
      throw new HttpsError("already-exists", "Custom ID sudah digunakan orang lain. Pilih ID berbeda.");
    }
    const oldIdRef = oldId ? db.collection("customIds").doc(oldId) : null;
    const oldIdSnap = oldIdRef ? await tx.get(oldIdRef) : null;
    const charge = isOwner ? 0 : CUSTOM_ID_PRICE;
    if (balance < charge) throw new HttpsError("failed-precondition", "Saldo Wallet tidak cukup. Dibutuhkan Rp30.000.");

    tx.set(newIdRef, { uid, customId, createdAt: FieldValue.serverTimestamp(), updatedAt: FieldValue.serverTimestamp() });
    if (oldIdRef && oldIdSnap && oldIdSnap.exists && oldIdSnap.data().uid === uid) tx.delete(oldIdRef);
    const newBalance = balance - charge;
    tx.update(userRef, { customId, walletBalance: newBalance, customIdUpdatedAt: FieldValue.serverTimestamp(), updatedAt: FieldValue.serverTimestamp() });
    if (charge > 0) {
      tx.set(transactionRef, { uid, kind: "custom_id_change", amount: -charge, balanceAfter: newBalance, customId, createdAt: FieldValue.serverTimestamp() });
    }
    return { customId, walletBalance: newBalance, charged: charge, message: isOwner ? "Custom ID OWNER berhasil dipasang gratis." : "Custom ID berhasil dipasang. Rp30.000 dipotong dari Wallet." };
  });
});

