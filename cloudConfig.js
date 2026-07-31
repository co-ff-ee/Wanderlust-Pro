const cloudinary = require("cloudinary").v2;
const { CloudinaryStorage } = require("multer-storage-cloudinary");

cloudinary.config({
  cloud_name: process.env.CLOUD_NAME,
  api_key: process.env.CLOUD_API_KEY,
  api_secret: process.env.CLOUD_API_SECRET,
});

const storage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: {
    folder: "wanderlust_DEV",
    allowedFormats: ["png", "jpg", "jpeg"],
    // ADD THIS TRANSFORMATION TO REDUCE QUALITY AND SIZE
    transformation: [
      { width: 1000, crop: "limit" }, // Resize if it's larger than 1000px wide
      { quality: "auto:low" }, // Let Cloudinary automatically compress the image
      { fetch_format: "auto" }, // Serve as WebP for faster loading
    ],
  },
});

module.exports = {
  cloudinary,
  storage,
};
