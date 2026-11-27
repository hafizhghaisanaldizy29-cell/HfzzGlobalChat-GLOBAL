const { initializeApp, getApps, cert } = require("firebase-admin/app");
const { getAuth } = require("firebase-admin/auth");
const { getFirestore, FieldValue } = require("firebase-admin/firestore");

function admin() {
  if (!getApps().length) {
    const account = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT);
    initializeApp({ credential: cert(account) });
  }
  return { auth: getAuth(), db: getFirestore() };
}

module.exports = async (req, res) => {
  if (req.method !== "POST")
    return res.status(405).json({ error: "Method not allowed" });

  try {
    const { auth, db } = admin();
    const { action, deviceHash, email, password, displayName } = req.body || {};

    if (!/^[a-f0-9]{64}$/.test(deviceHash || ""))
      return res.status(400).json({ error: "Device tidak valid" });

    if (action === "registerWithDevice") {
      const ban = await db.collection("deviceBans").doc(deviceHash).get();

      if (ban.exists && ban.data().banned === true)
        return res.status(403).json({ error: "Perangkat diblokir" });

      const user = await auth.createUser({
        email,
        password,
        displayName
      });

      await db.collection("users").doc(user.uid).set({
        uid: user.uid,
        email,
        displayName,
        deviceHash,
        banned: false,
        role: "member",
        walletBalance: 0,
        createdAt: FieldValue.serverTimestamp()
      });

      await db.collection("deviceRegistry").doc(deviceHash).set({
        userUids: FieldValue.arrayUnion(user.uid),
        updatedAt: FieldValue.serverTimestamp()
      }, { merge: true });

      return res.status(201).json({ uid: user.uid });
    }

    const header = req.headers.authorization || "";
    if (!header.startsWith("Bearer "))
      return res.status(401).json({ error: "Login diperlukan" });

    const decoded = await auth.verifyIdToken(header.slice(7));

    if (action === "checkAndRegisterDevice") {
      const ban = await db.collection("deviceBans").doc(deviceHash).get();
      if (ban.exists && ban.data().banned === true)
        return res.status(403).json({ error: "Perangkat diblokir" });

      await db.collection("deviceRegistry").doc(deviceHash).set({
        userUids: FieldValue.arrayUnion(decoded.uid),
        updatedAt: FieldValue.serverTimestamp()
      }, { merge: true });

      return res.status(200).json({ allowed: true });
    }

    if (action === "applyDeviceBan") {
      const user = await db.collection("users").doc(decoded.uid).get();
      if (!user.exists || user.data().banned !== true)
        return res.status(403).json({ error: "Akun belum diblokir" });

      await db.collection("deviceBans").doc(deviceHash).set({
        banned: true,
        bannedAt: FieldValue.serverTimestamp(),
        sourceUid: decoded.uid
      });

      return res.status(200).json({ banned: true });
    }

    return res.status(400).json({ error: "Action tidak dikenal" });

  } catch (error) {
    console.error(error);
    return res.status(500).json({
      error: error.message || "Server bermasalah"
    });
  }
};
