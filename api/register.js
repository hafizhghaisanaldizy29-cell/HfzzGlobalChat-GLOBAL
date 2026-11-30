const admin = require("firebase-admin");

function getApp() {
  if (admin.apps.length) return admin.app();

  const raw = process.env.FIREBASE_SERVICE_ACCOUNT;
  if (!raw) throw new Error("Firebase service account belum diatur.");

  admin.initializeApp({
    credential: admin.credential.cert(JSON.parse(raw))
  });

  return admin.app();
}

module.exports = async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");

  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method tidak diizinkan." });
  }

  let db;
  let usernameKey;
  let uid;

  try {
    const username = String(req.body?.username || "")
      .trim()
      .replace(/^@/, "");

    const usernameLower = username.toLowerCase();
    const password = String(req.body?.password || "");

    if (!/^[a-zA-Z0-9_]{3,24}$/.test(username)) {
      return res.status(400).json({
        error: "Username harus 3–24 karakter dan hanya boleh berisi huruf, angka, atau underscore."
      });
    }

    if (password.length < 8 || password.length > 128) {
      return res.status(400).json({
        error: "Password harus minimal 8 karakter."
      });
    }

    const app = getApp();
    db = app.firestore();
    usernameKey = db.collection("usernameHandles").doc(usernameLower);

    const reserved = await usernameKey.get();

    if (reserved.exists) {
      return res.status(409).json({
        error: "Username sudah digunakan."
      });
    }

    // Email internal untuk Firebase Authentication.
    const internalEmail =
      `${usernameLower}@login.fzhglobalchat.com`;

    const userRecord = await app.auth().createUser({
      email: internalEmail,
      password: password,
      displayName: username
    });

    uid = userRecord.uid;

    // Reservasi username secara eksklusif.
    await db.runTransaction(async transaction => {
      const existing = await transaction.get(usernameKey);

      if (existing.exists) {
        throw new Error("USERNAME_TAKEN");
      }

      transaction.create(usernameKey, {
        uid,
        username,
        usernameLower,
        createdAt: admin.firestore.FieldValue.serverTimestamp()
      });
    });

    await db.collection("users").doc(uid).set({
      uid,
      username,
      usernameLower,
      displayName: username,
      email: internalEmail,
      walletBalance: 0,
      createdAt: admin.firestore.FieldValue.serverTimestamp()
    });

    const customToken = await app.auth().createCustomToken(uid);

    return res.status(201).json({
      success: true,
      customToken,
      username
    });

  } catch (error) {
    console.error("Register error:", error);

    // Bersihkan akun jika proses pembuatan profil gagal.
    if (uid) {
      try {
        const app = getApp();
        await app.auth().deleteUser(uid);
        if (db && usernameKey) await usernameKey.delete();
      } catch (cleanupError) {
        console.error("Cleanup error:", cleanupError);
      }
    }

    if (error.message === "USERNAME_TAKEN") {
      return res.status(409).json({
        error: "Username sudah digunakan."
      });
    }

    return res.status(500).json({
      error: "Pendaftaran gagal. Periksa konfigurasi server."
    });
  }
};
