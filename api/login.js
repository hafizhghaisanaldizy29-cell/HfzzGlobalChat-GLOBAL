const admin = require("firebase-admin");

const FIREBASE_API_KEY = "AIzaSyBW5ZQsjVFMe2IqaNxRXL2CrH7zo6igwxk";

function getAdminApp() {
  if (admin.apps.length) return admin.app();

  const raw = process.env.FIREBASE_SERVICE_ACCOUNT;
  if (!raw) throw new Error("Firebase Admin belum dikonfigurasi.");

  const serviceAccount = JSON.parse(raw);

  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount)
  });

  return admin.app();
}

module.exports = async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");

  if (req.method !== "POST") {
    return res.status(405).json({
      error: "Method tidak diizinkan."
    });
  }

  try {
    const username = String(req.body?.username || "")
      .trim()
      .replace(/^@/, "")
      .toLowerCase();

    const password = String(req.body?.password || "");

    if (!/^[a-z0-9_]{2,24}$/.test(username)) {
      return res.status(400).json({
        error: "Format username tidak valid."
      });
    }

    if (password.length < 6 || password.length > 128) {
      return res.status(400).json({
        error: "Password tidak valid."
      });
    }

    const app = getAdminApp();
    const db = app.firestore();

    let snapshot = await db.collection("users")
      .where("usernameLower", "==", username)
      .limit(1)
      .get();

    if (snapshot.empty) {
      snapshot = await db.collection("users")
        .where("username", "==", username)
        .limit(1)
        .get();
    }

    if (snapshot.empty) {
      return res.status(401).json({
        error: "Username atau password salah."
      });
    }

    const profile = snapshot.docs[0].data();
    const email = String(profile.email || "").trim().toLowerCase();

    if (!email) {
      return res.status(401).json({
        error: "Akun belum memiliki pemetaan login."
      });
    }

    const response = await fetch(
      "https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=" +
      FIREBASE_API_KEY,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          email,
          password,
          returnSecureToken: true
        })
      }
    );

    const result = await response.json();

    if (!response.ok || !result.localId) {
      return res.status(401).json({
        error: "Username atau password salah."
      });
    }

    const customToken = await app.auth()
      .createCustomToken(result.localId);

    return res.status(200).json({
      success: true,
      customToken
    });

  } catch (error) {
    console.error("Username login error:", error);

    return res.status(500).json({
      error: "Server autentikasi mengalami kesalahan."
    });
  }
};
