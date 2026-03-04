import Banner from "../models/banner.js";

export const validateBannerData = async (
  { title, link, position, startAt, endAt, isActive, description },
  bannerId
) => {
  if (typeof title !== "string" || title.trim().length < 3) {
    throw new Error("Title is required and must be at least 3 characters");
  }
  const isTitleExist = await Banner.findOne({ title });

  if (isTitleExist) {
    throw new Error("Title is already exist");
  }

  if (typeof description !== "string" || description.trim().length < 10) {
    throw new Error(
      "description is required and must be at least 10 characters"
    );
  }

  if ((position && isNaN(position)) || position?.trim() == "") {
    throw new Error("Position must be a number");
  }

  if (isActive !== undefined && isActive !== null) {
    if (!["true", "false", true, false].includes(isActive)) {
      throw new Error("isActive must be true or false only");
    }
  }

  if (link && !/^https?:\/\/.+\..+$/.test(link)) {
    throw new Error("Link must be a valid URL");
  }

  let startDateObj = null;
  let endDateObj = null;

  if (startAt) {
    startDateObj = new Date(startAt);
    if (isNaN(startDateObj.getTime())) {
      throw new Error("startAt must be a valid date");
    }
  }

  if (endAt) {
    endDateObj = new Date(endAt);
    if (isNaN(endDateObj.getTime())) {
      throw new Error("endAt must be a valid date");
    }
  }

  if (startDateObj && endDateObj && endDateObj < startDateObj) {
    throw new Error("endAt must be greater than or equal to startAt");
  }

  let bannerPosition;

  if (position) {
    const isExist = await Banner.exists({ position });

    if (isExist) {
      throw new Error(`Position ${position} is already used`);
    }
    bannerPosition = position;
  } else if (bannerId) {
    const currentBanner = await Banner.findById(bannerId).select("position");
    bannerPosition = currentBanner.position;
  } else {
    const lastPosition = await Banner.findOne()
      .sort({ position: -1 })
      .select("position");

    bannerPosition = lastPosition ? lastPosition.position + 1 : 0;
  }

  return {
    title: title.trim(),
    description,
    link,
    position: +bannerPosition,
    startAt: startDateObj,
    endAt: endDateObj,
    isActive: isActive ?? true,
  };
};
