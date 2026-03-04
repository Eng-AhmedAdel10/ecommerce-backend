import { v2 as cloudinary } from "cloudinary";

export const deleteImages = async (files) => {
  if (files.length == 0) return;
  for (const file of files) {
    await cloudinary.uploader.destroy(file.filename);
  }
};
