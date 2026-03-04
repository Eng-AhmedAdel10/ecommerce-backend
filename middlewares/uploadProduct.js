import { createUploader } from "./uploadFactory.js";

const uploadProduct = createUploader({
  folder: "products",
  maxFiles: 5,
  maxSizeMB: 5,
});

export default uploadProduct;
