import User from "../models/user.js";
import fs from "fs";
import { deleteUploadedFile } from "../utils/deleteUploadedFile.js";
import validator from "validator";

// ***************Get Profile****************
export const getProfile = async (req, res) => {
  const { userId } = req;
  if (!userId) {
    return res.status(401).json({
      error: "Not Authorized",
    });
  }
  try {
    const user = await User.findById(userId).select("-password -_id");
    if (!user) {
      return res.status(401).json({
        error: "User Not Found",
      });
    }
    res.status(200).json({
      data: user,
    });
  } catch (error) {
    res.status(500).json({
      error: "Something went wrong, please try again later",
    });
  }
};

// ****************Update Profile******************
export const updateProfile = async (req, res) => {
  const allowedUpdates = ["name", "email", "gender", "removeImage"];
  const validGender = ["male", "female"];
  const defaultImages = ["public/images/male.png", "public/images/female.png"];
  const body = req.body || {};
  const { name, email, gender } = body;

  const isValidFields = Object.keys(body).every((field) =>
    allowedUpdates.includes(field)
  );

  const missing = allowedUpdates
    .slice(0, 3)
    .filter((field) => !body[field]?.toString().trim());

  if (!isValidFields) {
    deleteUploadedFile(req.file);
    return res.status(400).json({
      error: "Invalid updates",
    });
  }

  if (missing.length > 0) {
    deleteUploadedFile(req.file);
    return res.status(400).json({
      error: `The following field${
        missing.length > 1 ? "s are" : " is"
      } required: ${missing.join(" , ")}`,
    });
  }

  if (
    !validator.isLength(name.toString(), {
      min: 3,
      max: 30,
    })
  ) {
    deleteUploadedFile(req.file);
    return res.status(400).json({
      error: "Name must be between 3 and 30 characters",
    });
  }

  if (validator.isNumeric(name.toString())) {
    deleteUploadedFile(req.file);
    return res.status(400).json({
      error: "Name must be includes characters",
    });
  }

  if (!validator.isEmail(email.toString())) {
    deleteUploadedFile(req.file);
    return res.status(400).json({
      error: "Invalid email format",
    });
  }

  if (!validGender.includes(gender)) {
    deleteUploadedFile(req.file);
    return res.status(400).json({
      error: "select valid gender",
    });
  }

  try {
    const currentUser = await User.findById(req.userId);

    if (currentUser.email !== email) {
      const emailExists = await User.findOne({ email });
      if (emailExists) {
        deleteUploadedFile(req.file);
        return res.status(400).json({
          error: "Invalid email",
        });
      }
    }

    if (req.file) {
      if (!defaultImages.includes(currentUser.profileImage)) {
        deleteUploadedFile({ path: currentUser.profileImage });
      }
      currentUser.profileImage = req.file.path;
    }

    if (req.body.removeImage && !req.file) {
      if (defaultImages.includes(currentUser.profileImage)) {
        return res.status(400).json({
          error: "no profile image to remove",
        });
      }
      deleteUploadedFile({ path: currentUser.profileImage });
      currentUser.profileImage =
        currentUser.gender === "male" ? defaultImages[0] : defaultImages[1];
    }

    if (gender !== currentUser.gender) {
      if (!req.file) {
        if (defaultImages.includes(currentUser.profileImage)) {
          currentUser.profileImage =
            gender === "male" ? defaultImages[0] : defaultImages[1];
        }
      }
    }

    currentUser.name = name;
    currentUser.email = email;
    currentUser.gender = gender;
    const updatedUser = await currentUser.save();

    res.status(200).json({
      data: {
        name: updatedUser.name,
        email: updatedUser.email,
        gender: updatedUser.gender,
        profileImage: updatedUser.profileImage,
      },
    });
  } catch (error) {
    res.status(500).json({
      error: "Something went wrong, please try again later",
    });
  }
};
