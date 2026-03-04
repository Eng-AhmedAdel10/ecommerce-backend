import multer from "multer";
import path from "path";

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "public/uploads/profiles");
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname));
  },
});

const fileFilter = (req, file, cb) => {
  if (!file.mimetype.startsWith("image/")) {
    return cb(new Error("Only image files are allowed!"), false);
  }
  const allowedFields = ["image/jpeg", "image/jpg", "image/png"];
  if (!allowedFields.includes(file.mimetype)) {
    return cb(new Error("Only JPG, JPEG, and PNG images are allowed"), false);
  }
  cb(null, true);
};

const limits = {
  files: 1,
  fileSize: 5 * 1024 * 1024,
};

const uploadProfile = multer({ storage, fileFilter, limits });

export default uploadProfile;
