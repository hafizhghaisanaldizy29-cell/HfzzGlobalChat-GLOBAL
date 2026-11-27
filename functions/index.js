const { onCall, HttpsError } = require("firebase-functions/v2/https");
const { initializeApp } = require("firebase-admin/app");
const { getFirestore, FieldValue } = require("firebase-admin/firestore");
const crypto = require("crypto");

initializeApp();

const db = getFirestore();
const OWNER_EMAIL = "hafizhghaisanaldizy29@gmail.com";

function hashDeviceToken(token) {
  if (
    typeof token !== "string" ||
    token.length < 20 ||
    token.length > 500
  ) {
    throw new HttpsError("invalid-argument", "Device token tidak valid.");
  }

  return crypto.createHash("sha256").update(token).digest("hex");
}

// Periksa apakah perangkat diblokir sebelum registrasi.
exports.checkDeviceBan = onCall(async (request) => {
  const deviceId = hashDeviceToken(request.data?.deviceToken);
  const ban = await db.collection("deviceBans").doc(deviceId).get();

  return {
    blocked: ban.exists && ban.data()?.active !== false,
    message: ban.exists
      ? "Perangkat ini diblokir."
      : "Perangkat tidak diblokir."
  };
});

// Daftarkan perangkat setelah pengguna login.
exports.registerDevice = onCall(async (request) => {
  if (!request.auth) {
    throw new HttpsError("unauthenticated", "Silakan login terlebih dahulu.");
  }

  const deviceId = hashDeviceToken(request.data?.deviceToken);
  const ban = await db.collection("deviceBans").doc(deviceId).get();

  if (ban.exists && ban.data()?.active !== false) {
    throw new HttpsError("permission-denied", "Perangkat ini diblokir.");
  }

  await db.collection("deviceRegistry").doc(deviceId).set({
    uid: request.auth.uid,
    email: request.auth.token.email || null,
    updatedAt: FieldValue.serverTimestamp()
  }, { merge: true });

  return { success: true };
});

// Blokir perangkat oleh OWNER.
exports.banDevice = onCall(async (request) => {
  if (!request.auth) {
    throw new HttpsError("unauthenticated", "Login OWNER diperlukan.");
  }

  const email = (request.auth.token.email || "").toLowerCase();

  if (email !== OWNER_EMAIL.toLowerCase()) {
    throw new HttpsError("permission-denied", "Hanya OWNER yang boleh melakukan ini.");
  }

  const deviceId = hashDeviceToken(request.data?.deviceToken);

  await db.collection("deviceBans").doc(deviceId).set({
    active: true,
    reason: request.data?.reason || "Diblokir oleh OWNER",
    bannedUid: request.data?.uid || null,
    bannedAt: FieldValue.serverTimestamp(),
    bannedBy: request.auth.uid
  }, { merge: true });

  return { success: true };
});
