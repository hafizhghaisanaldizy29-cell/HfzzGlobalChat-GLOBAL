const GEMINI_API = "https://generativelanguage.googleapis.com/v1beta/models";

async function geminiRequest(model, apiKey, parts, config = {}) {
  const response = await fetch(
    `${GEMINI_API}/${model}:generateContent?key=${apiKey}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ role: "user", parts }],
        generationConfig: config
      })
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.error?.message || "Permintaan Gemini gagal."
    );
  }

  return data;
}

module.exports = async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({
      error: "Gunakan metode POST."
    });
  }

  try {
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      return res.status(500).json({
        error: "GEMINI_API_KEY belum dipasang di Vercel."
      });
    }

    const {
      subject,
      questionCount,
      imageCount,
      files
    } = req.body || {};

    const q = Number(questionCount);
    const n = Number(imageCount);

    if (!subject || !Array.isArray(files) || files.length === 0) {
      return res.status(400).json({
        error: "Mata pelajaran dan foto soal wajib diisi."
      });
    }

    if (!Number.isInteger(q) || q < 1 || q > 200) {
      return res.status(400).json({
        error: "Jumlah soal harus 1 sampai 200."
      });
    }

    if (!Number.isInteger(n) || n < 1 || n > 10) {
      return res.status(400).json({
        error: "Jumlah gambar harus 1 sampai 10."
      });
    }

    if (files.length > 10) {
      return res.status(400).json({
        error: "Maksimal 10 foto."
      });
    }

    const imageParts = files.map(file => {
      if (
        !file.mimeType ||
        !/^image\/(jpeg|png|webp)$/.test(file.mimeType) ||
        typeof file.data !== "string"
      ) {
        throw new Error("Format foto tidak valid.");
      }

      const base64 = file.data.replace(
        /^data:image\/[^;]+;base64,/,
        ""
      );

      return {
        inlineData: {
          mimeType: file.mimeType,
          data: base64
        }
      };
    });

    // TAHAP 1: Membaca foto dan menjawab soal.
    const analysis = await geminiRequest(
      "gemini-2.5-flash",
      apiKey,
      [
        {
          text:
            `Pelajaran: ${subject}. ` +
            `Baca foto soal berikut, ambil maksimal ${q} soal, ` +
            "kemudian berikan jawaban dan pembahasan yang benar. " +
            "Jangan mengarang teks yang tidak terbaca. " +
            "Susun hasil dalam bahasa Indonesia yang rapi."
        },
        ...imageParts
      ],
      { temperature: 0.2 }
    );

    const answerText =
      analysis.candidates?.[0]?.content?.parts
        ?.map(part => part.text || "")
        .join("\n")
        .trim();

    if (!answerText) {
      throw new Error("Gemini tidak berhasil membaca foto soal.");
    }

    // TAHAP 2: Membuat gambar sesuai jumlah yang diminta.
    const images = [];

    for (let i = 0; i < n; i++) {
      const prompt = `
Buat satu gambar desain pendidikan profesional.

Mata pelajaran: ${subject}
Bagian gambar: ${i + 1} dari ${n}

Gunakan materi dan jawaban berikut:
${answerText}

Desain:
- Elegan, modern, dan mudah dibaca.
- Tata letak seperti lembar materi pendidikan profesional.
- Tipografi jelas dan rapi.
- Warna harmonis dengan kontras tinggi.
- Jangan memotong teks penting.
- Tambahkan tulisan persis: semoga sukses brayy🔥
- Buat satu gambar saja.
`;

      const generated = await geminiRequest(
        "gemini-3.1-flash-image",
        apiKey,
        [{ text: prompt }],
        {
          responseModalities: ["TEXT", "IMAGE"],
          imageConfig: {
            aspectRatio: "3:4",
            imageSize: "1K"
          }
        }
      );

      const parts =
        generated.candidates?.[0]?.content?.parts || [];

      const imagePart = parts.find(
        part => part.inlineData?.data
      );

      if (!imagePart) {
        throw new Error(
          `Gambar ke-${i + 1} gagal dibuat.`
        );
      }

      images.push({
        mimeType: imagePart.inlineData.mimeType || "image/png",
        data: imagePart.inlineData.data
      });
    }

    // Validasi jumlah gambar.
    if (images.length !== n) {
      throw new Error(
        `Jumlah gambar tidak sesuai. Diminta ${n}, dihasilkan ${images.length}.`
      );
    }

    return res.status(200).json({
      success: true,
      subject,
      questionCount: q,
      requestedImages: n,
      totalImages: images.length,
      answers: answerText,
      images
    });

  } catch (error) {
    console.error("Grid Design Studio:", error);

    return res.status(500).json({
      error: error.message || "Terjadi kesalahan server."
    });
  }
};
