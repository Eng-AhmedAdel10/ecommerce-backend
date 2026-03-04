import multer from "multer";

export const uploadErrorHandler = (err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    if (err.code === "LIMIT_FILE_SIZE") {
      return res.status(400).json({
        error:
          "Image size exceeds allowed limit of 5MB. Please upload a smaller file",
      });
    }

    if (err.code === "LIMIT_FILE_COUNT") {
      const maxFiles = req.files.length || "some limit";
      return res.status(400).json({
        error: `Too many images uploaded. Maximum allowed is ${maxFiles}`,
      });
    }

    if (err.code === "LIMIT_UNEXPECTED_FILE") {
      return res.status(400).json({
        error: err.message,
      });
    }

    return res.status(400).json({
      error: err.message,
    });
  }
  next(err);
};
