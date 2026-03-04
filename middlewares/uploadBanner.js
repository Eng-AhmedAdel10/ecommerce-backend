import { createUploader } from "./uploadFactory.js";

const uploadBanner = createUploader({
  folder: "banners",
  maxFiles: 1,
  maxSizeMB: 5,
});

export default uploadBanner;
