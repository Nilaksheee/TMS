module.exports.createEmbedding = async (imagePath) => {
  // FUTURE: run real ML model
  const str = require("fs").readFileSync(imagePath);
  const crypto = require("crypto");
  const hash = crypto.createHash("sha256").update(str).digest();

  return Array.from(hash).slice(0, 20).map(n => n / 255); // vector size 20
};
