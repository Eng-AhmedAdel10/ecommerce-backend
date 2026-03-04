import Banner from "../models/banner.js";
import { deleteImages } from "../utils/deleteImages.js";
import { validateBannerData } from "../services/banner.service.js";
import mongoose from "mongoose";

// ****************create banner*****************
export const createBanner = async (req, res) => {
  const body = req.body || {};

  if (!req.files || req.files.length == 0) {
    return res.status(400).json({ error: "Image is required", success: false });
  }

  const image = {
    url: req.files[0].path,
    filename: req.files[0].filename,
  };

  try {
    const validatedData = await validateBannerData(body);

    const banner = await Banner.create({
      ...validatedData,
      image,
    });

    res.status(200).json({
      banner,
      success: true,
    });
  } catch (error) {
    if (req.files) {
      deleteImages(req.files);
    }
    if (
      error.message.includes("Title") ||
      error.message.includes("Position") ||
      error.message.includes("isActive") ||
      error.message.includes("URL") ||
      error.message.includes("startAt") ||
      error.message.includes("endAt") ||
      error.message.includes("description")
    ) {
      return res.status(400).json({ error: error.message, success: false });
    }
    console.log(error);
    res.status(500).json({
      error: "Something went wrong, please try again later",
    });
  }
};

// ****************get active banners*************
export const getActiveBanners = async (req, res) => {
  const now = new Date();
  try {
    const banners = await Banner.find({
      isActive: true,
      $and: [
        {
          $or: [{ startAt: null }, { startAt: { $lte: now } }],
        },
        {
          $or: [{ endAt: null }, { endAt: { $gte: now } }],
        },
      ],
    });

    res.status(200).json({
      banners,
      success: true,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      error: "Something went wrong, please try again later",
    });
  }
};

// ****************update banner*************
export const updateBanner = async (req, res) => {
  const { id } = req.params;
  const body = req.body || {};

  if (mongoose.Types.ObjectId.isValid(id)) {
    return res.status(404).json({ error: "banner id is not valid" });
  }

  try {
    const banner = await Banner.findById(id);

    if (!banner) {
      return res.status(404).json({ error: "Banner not found" });
    }

    let images = banner.images;
    let oldImages;

    if (req.files && req.files.length > 0) {
      images = req.files.map((image) => ({
        url: image.path,
        filename: image.filename,
      }));
      oldImages = banner.images;
    }

    const validatedData = await validateBannerData(body, id);
    validatedData.images = images;

    Object.assign(banner, validatedData);

    await banner.save();

    if (oldImages) {
      deleteImages(oldImages);
    }

    res.status(200).json({
      data: banner,
    });
  } catch (error) {
    if (req.files) {
      deleteImages(req.files);
    }
    if (
      error.message.includes("Title") ||
      error.message.includes("Position") ||
      error.message.includes("isActive") ||
      error.message.includes("URL") ||
      error.message.includes("startAt") ||
      error.message.includes("endAt")
    ) {
      return res.status(400).json({ error: error.message });
    }
    console.log(error);
    res.status(500).json({
      error: "Something went wrong, please try again later",
    });
  }
};

// ****************delete banner*************
export const deleteBanner = async (req, res) => {
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ error: "banner id is not valid" });
  }

  try {
    const deletedBanner = await Banner.findByIdAndDelete(id);
    if (!deletedBanner) {
      return res.status(404).json({
        error: "banner not found to delete",
      });
    }
    deleteImages(deletedBanner.images);
    res.status(200).json({
      data: "banner deleted successfully",
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      error: "Something went wrong, please try again later",
    });
  }
};

// ****************get all banners*************
export const getAllBanners = async (req, res) => {
  const {
    isActive = "all",
    limit = 10,
    page = 1,
    sort = "-createdAt",
    title,
  } = req.query;

  const filter = {};

  if (title) filter.title = { $regex: title, $options: "i" };

  if (isActive === "true") filter.isActive = true;
  if (isActive === "false") filter.isActive = false;

  const skip = (page - 1) * limit;

  try {
    const banners = await Banner.find(filter)
      .sort(sort)
      .skip(skip)
      .limit(+limit);

    const total = await Banner.countDocuments(filter);

    res.status(200).json({
      data: {
        banners,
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

// ****************get single banner*************
export const getSingleBanner = async (req, res) => {
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ error: "banner id is not valid" });
  }

  try {
    const banner = await Banner.findById(id);

    if (!banner) {
      return res.status(404).json({
        error: "Banner not found",
      });
    }

    res.status(200).json({
      data: banner,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      error: "Something went wrong, please try again later",
    });
  }
};
