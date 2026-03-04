import Product from "../models/product.js";
import validator from "validator";
import mongoose from "mongoose";
import { deleteImages } from "../utils/deleteImages.js";
import { fetchProduct } from "../services/product.service.js";

// ****************create product******************
export const createProduct = async (req, res) => {
  const body = req.body || {};
  const { name, category, price, description, discount, quantity, isFeatured } =
    body;
  const fields = ["name", "category", "price", "description"];
  const files = req.files || [];

  const allowedFields = Object.keys(body).every((field) => field !== "images");
  const missing = fields.filter((field) => !body[field]?.toString().trim());
  let isFeaturedValue = isFeatured;

  if (!allowedFields) {
    deleteImages(files);
    return res.status(400).json({
      error: "invalid create product",
    });
  }

  if (missing.length > 0) {
    deleteImages(files);
    return res.status(400).json({
      error: `The following field${
        missing.length > 1 ? "s are" : " is"
      } required: ${missing.join(" , ")}`,
    });
  }

  if (!mongoose.Types.ObjectId.isValid(category)) {
    deleteImages(files);
    return res.status(400).json({
      error: "Invalid category id",
    });
  }

  if (validator.isNumeric(name.toString())) {
    deleteImages(files);
    return res.status(400).json({
      error: "Name must be includes characters",
    });
  }

  if (validator.isNumeric(description.toString())) {
    deleteImages(files);
    return res.status(400).json({
      error: "description must be includes characters",
    });
  }

  if (isNaN(price) || Number(price) <= 0) {
    deleteImages(files);
    return res.status(400).json({
      error: "Price must be a positive number",
    });
  }

  if (typeof isFeaturedValue === "string") {
    if (isFeaturedValue.toLowerCase() === "true") isFeaturedValue = true;
    else if (isFeaturedValue.toLowerCase() === "false") isFeaturedValue = false;
    else {
      deleteImages(files);
      return res.status(400).json({
        message: "ture / flase حقل منتجات مميزه لا تقبل قيمه غير",
        success: false,
      });
    }
  }

  if (discount !== undefined) {
    if (typeof discount === "string" && !discount.trim()) {
      deleteImages(files);
      return res.status(400).json({
        error: "Discount must not be empty",
      });
    }

    if (isNaN(discount) || +discount > 99 || +discount < 0) {
      deleteImages(files);
      return res.status(400).json({
        error: "Discount must be a number between 0 and 99",
      });
    }
  }

  if (quantity?.trim() == "" || (isNaN(quantity) && quantity !== undefined)) {
    deleteImages(files);
    return res.status(400).json({
      error: "quantity must be a number",
    });
  }

  if (files.length == 0) {
    return res.status(400).json({
      error: "At least one product image is required",
    });
  }

  const images = files.map((file) => ({
    url: file.path,
    filename: file.filename,
  }));

  try {
    const existingProduct = await Product.findOne({ name: name.trim() });

    if (existingProduct) {
      deleteImages(files);
      return res.status(409).json({
        error: "Product name already exists",
      });
    }
    const newProduct = await new Product({
      name,
      description,
      price,
      images,
      category,
      discount: discount || 0,
      quantity: quantity || null,
      createdBy: req.userId,
      isFeatured: isFeaturedValue,
    }).save();

    res.status(200).json({
      data: newProduct,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      error: "Something went wrong, please try again later",
      success: false,
    });
  }
};

// *******************update product*********************
export const updateProduct = async (req, res) => {
  const body = req.body || {};
  const { name, category, price, description, discount, quantity, isFeatured } =
    body;
  const fields = ["name", "category", "price", "description"];
  const files = req.files || [];
  const productId = req.params.id;
  let images = [];

  const allowedFields = Object.keys(body).every((field) => field !== "images");
  const missing = fields.filter((field) => !body[field]?.toString().trim());
  let isFeaturedValue = isFeatured;

  if (!mongoose.Types.ObjectId.isValid(productId)) {
    deleteImages(files);
    return res.status(400).json({ error: "Invalid product id" });
  }

  if (!allowedFields) {
    deleteImages(files);
    return res.status(400).json({
      error: "invalid update product",
    });
  }

  if (missing.length > 0) {
    deleteImages(files);
    return res.status(400).json({
      error: `The following field${
        missing.length > 1 ? "s are" : " is"
      } required: ${missing.join(" , ")}`,
    });
  }

  if (!mongoose.Types.ObjectId.isValid(category)) {
    deleteImages(files);
    return res.status(400).json({
      error: "Invalid category id",
    });
  }

  if (validator.isNumeric(name.toString())) {
    deleteImages(files);
    return res.status(400).json({
      error: "Name must be includes characters",
    });
  }

  if (validator.isNumeric(description.toString())) {
    deleteImages(files);
    return res.status(400).json({
      error: "description must be includes characters",
    });
  }

  if (isNaN(price) || Number(price) <= 0) {
    deleteImages(files);
    return res.status(400).json({
      error: "Price must be a positive number",
    });
  }

  if (typeof isFeaturedValue === "string") {
    if (isFeaturedValue.toLowerCase() === "true") isFeaturedValue = true;
    else if (isFeaturedValue.toLowerCase() === "false") isFeaturedValue = false;
    else {
      deleteImages(files);
      return res.status(400).json({
        message: "ture / flase حقل منتجات مميزه لا تقبل قيمه غير",
        success: false,
      });
    }
  }

  if (discount !== undefined) {
    if (typeof discount === "string" && !discount.trim()) {
      deleteImages(files);
      return res.status(400).json({
        error: "Discount must not be empty",
      });
    }

    if (isNaN(discount) || +discount > 99 || +discount < 0) {
      deleteImages(files);
      return res.status(400).json({
        error: "Discount must be a number between 0 and 99",
      });
    }
  }

  if (quantity?.trim() == "" || (isNaN(quantity) && quantity !== undefined)) {
    deleteImages(files);
    return res.status(400).json({
      error: "quantity must be a number",
    });
  }

  if (files.length > 0) {
    images = files.map((file) => ({
      url: file.path,
      filename: file.filename,
    }));
  }

  try {
    const product = await Product.findById(productId);

    if (!product) {
      deleteImages(files);
      return res.status(404).json({
        error: "Product not found",
      });
    }

    if (images.length > 0) {
      deleteImages(product.images);
      product.images = images;
    }

    product.name = name;
    product.description = description;
    product.price = price;
    product.category = category;
    discount ? (product.discount = discount) : 0;
    quantity ? (product.quantity = quantity) : 0;
    product.createdBy = req.userId;
    product.isFeatured = isFeaturedValue;

    const updatedProduct = await product.save();

    res.status(200).json({
      data: updatedProduct,
    });
  } catch (error) {
    res.status(500).json({
      error: "Something went wrong, please try again later",
    });
  }
};

// *****************delete product****************
export const deleteProduct = async (req, res) => {
  const productId = req.params.id;
  if (!mongoose.Types.ObjectId.isValid(productId)) {
    return res.status(400).json({ error: "Invalid product id" });
  }
  try {
    const deletedProduct = await Product.findByIdAndDelete(productId);

    if (!deletedProduct) {
      return res.status(404).json({
        error: "Product not found",
      });
    }

    deleteImages(deletedProduct.images);

    res.status(200).json({
      data: "product deleted successfully",
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      error: "Something went wrong, please try again later",
    });
  }
};

// ****************get products Admin******************
export const getProductsAdmin = async (req, res) => {
  const { category } = req.query;

  if (category) {
    if (!mongoose.Types.ObjectId.isValid(category)) {
      return res.status(400).json("Invalid category id");
    }
  }

  try {
    const { products, total } = await fetchProduct({
      ...req.query,
    });

    res.status(200).json({
      data: {
        products,
        total,
      },
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      error: "Something went wrong, please try again later",
    });
  }
};

// ****************get products public******************
export const getProductsPublic = async (req, res) => {
  const { category } = req.query;

  if (category) {
    if (!mongoose.Types.ObjectId.isValid(category)) {
      return res.status(400).json({
        error: "Invalid category id",
      });
    }
  }

  try {
    const { products, total } = await fetchProduct({
      ...req.query,
      populateFields: "name slug",
    });

    const publicProducts = products.map((product) => {
      const {
        name,
        description,
        price,
        finalPrice,
        inStock,
        images,
        category,
        isOnSale,
        discount,
        _id,
      } = product;
      return {
        name,
        description,
        price,
        finalPrice,
        inStock,
        images,
        category,
        isOnSale,
        discount,
        _id,
      };
    });

    res.status(200).json({
      data: {
        products: publicProducts,
        total,
      },
    });
  } catch (error) {
    res.status(500).json({
      error: "Something went wrong, please try again later",
      success: false,
    });
  }
};

// ****************get home products******************
export const getHomeProducts = async (req, res) => {
  try {
    const [featured, bestSeller] = await Promise.all([
      Product.find({ isFeatured: true }).limit(12).lean(),
      Product.find().sort({ soldCount: -1 }).limit(12).lean(),
    ]);
    return res.status(200).json({
      data: {
        featured,
        bestSeller,
      },
      success: true,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      error: "Something went wrong, please try again later",
      success: false,
    });
  }
};
