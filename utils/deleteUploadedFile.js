import fs from "fs";

export const deleteUploadedFile = (file) => {
  if (!file) return;

  fs.unlink(file.path, (err) => {
    if (err) {
      console.log("Failed to delete file:", err.message);
    }
  });
};
