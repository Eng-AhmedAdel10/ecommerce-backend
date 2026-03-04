import Category from "../models/category.js";
import Product from "../models/product.js";
import slugify from "slugify";
import mongoose from "mongoose";

// ****************get category****************
export const getCategory = async (req, res) => {
  try {
    const categories = await Category.find();
    res.status(200).json({
      categories,
      success: true,
    });
  } catch (error) {
    res.status(500).json({
      error: "Something went wrong, please try again later",
    });
  }
};

// ****************create category****************
export const createCategory = async (req, res) => {
  const name = req.body?.name;

  if (!name?.trim()) {
    return res.status(400).json({
      error: "Category name is required",
    });
  }

  try {
    const existingCategory = await Category.findOne({ name });

    if (existingCategory) {
      return res.status(400).json({
        error: "Category is already exist",
      });
    }

    const newCategory = await new Category({
      name,
      slug: slugify(name),
      createdBy: req.userId,
    }).save();

    res.status(200).json({
      data: newCategory,
    });
  } catch (error) {
    res.status(500).json({
      error: "Something went wrong, please try again later",
    });
  }
};

// *****************update category****************
export const updateCategory = async (req, res) => {
  const name = req.body?.name;
  const categoryId = req.params.id;

  if (!mongoose.Types.ObjectId.isValid(categoryId)) {
    return res.status(400).json({
      error: "Invalid Category id",
    });
  }

  if (!name?.trim()) {
    return res.status(400).json({
      error: "Category name is required",
    });
  }

  try {
    const category = await Category.findById(categoryId);

    if (!category) {
      return res.status(404).json({
        error: "Category not found",
      });
    }

    const existingCategory = await Category.findOne({ name });

    if (existingCategory) {
      return res.status(409).json({
        error: "Category already exists",
      });
    }

    category.name = name;
    category.slug = slugify(name);
    category.createdBy = req.userId;
    await category.save();

    res.status(200).json({
      data: category,
    });
  } catch (error) {
    res.status(500).json({
      error: "Something went wrong, please try again later",
    });
  }
};

// *****************delete category****************
export const deleteCategory = async (req, res) => {
  const categoryId = req.params.id;

  if (!mongoose.Types.ObjectId.isValid(categoryId)) {
    return res.status(400).json({
      error: "Invalid Category id",
    });
  }

  try {
    const productsCount = await Product.countDocuments({
      category: categoryId,
    });

    if (productsCount > 0) {
      return res.status(400).json({
        error: "Cannot delete category with associated products",
      });
    }

    const deletedCategory = await Category.findByIdAndDelete(categoryId);

    if (!deletedCategory) {
      return res.status(404).json({
        error: "Category not found",
      });
    }

    res.status(200).json({
      data: "category deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      error: "Something went wrong, please try again later",
    });
  }
};
