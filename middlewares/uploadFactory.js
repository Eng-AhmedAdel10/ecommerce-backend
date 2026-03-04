import multer from "multer";
import { CloudinaryStorage } from "multer-storage-cloudinary";
import cloudinary from "../utils/cloudinary.js";

export const createUploader = ({ folder, maxFiles = 1, maxSizeMB = 5 }) => {
  const storage = new CloudinaryStorage({
    cloudinary,
    params: {
      folder,
      allowed_formats: ["jpg", "png", "jpeg"],
    },
  });

  const fileFilter = (req, file, cb) => {
    if (!file.mimetype.startsWith("image/")) {
      return cb(
        new multer.MulterError(
          "LIMIT_UNEXPECTED_FILE",
          "Only image files are allowed"
        ),
        false
      );
    }

    const allowedFormats = ["jpg", "png", "jpeg"];

    if (!allowedFormats.includes(file.mimetype.split("/")[1])) {
      return cb(
        new multer.MulterError(
          "LIMIT_UNEXPECTED_FILE",
          `${allowedFormats.join(", ")} formats are allowed`
        ),
        false
      );
    }
    cb(null, true);
  };

  const limits = {
    files: maxFiles,
    fileSize: maxSizeMB * 1024 * 1024,
  };

  return multer({ storage, fileFilter, limits });
};
