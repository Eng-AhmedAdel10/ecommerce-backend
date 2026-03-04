import validator from "validator";
import User from "../models/user.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { deleteUploadedFile } from "../utils/deleteUploadedFile.js";
import crypto from "crypto";
import nodemailer from "nodemailer";
import { mergeGuestCart } from "../services/cart.service.js";
import Cart from "../models/cart.js";

const genToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: "8h",
  });
};

// *************Register*************
export const register = async (req, res) => {
  const body = req.body || {};
  const { name, email, password, gender } = body;
  const allowedRegister = ["name", "email", "password", "gender"];

  const isValidFields = Object.keys(body).every((field) =>
    allowedRegister.includes(field)
  );
  const missing = allowedRegister.filter(
    (field) => !body[field]?.toString().trim()
  );

  if (!isValidFields) {
    deleteUploadedFile(req.file);
    return res.status(400).json({
      error: "Invalid register",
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
      min: 2,
      max: 30,
    })
  ) {
    deleteUploadedFile(req.file);
    return res.status(400).json({
      error: "Name must be between 2 and 30 characters",
    });
  }

  if (validator.isNumeric(name.toString())) {
    deleteUploadedFile(req.file);
    return res.status(400).json({
      error: "Name must contain letters",
    });
  }

  if (!validator.isEmail(email.toString())) {
    deleteUploadedFile(req.file);
    return res.status(400).json({
      error: "Invalid email format",
    });
  }

  if (!validator.isStrongPassword(password.toString())) {
    deleteUploadedFile(req.file);
    return res.status(400).json({
      error:
        "Password must be at least 8 characters and contain uppercase, lowercase letters, numbers, and special characters (e.g. @, #, $)",
    });
  }

  try {
    const user = await User.findOne({ email });
    if (user) {
      deleteUploadedFile(req.file);
      return res.status(400).json({
        error: "Registration failed. Please try again.",
      });
    }

    const salt = await bcrypt.genSalt(10);

    const hashPassword = await bcrypt.hash(password, salt);

    const savedUser = await new User({
      name,
      email,
      gender,
      password: hashPassword,
      profileImage: req.file
        ? req.file.path
        : gender === "male"
        ? "public/images/male.png"
        : "public/images/female.png",
    }).save();

    res.status(201).json({
      token: genToken(savedUser._id),
    });
  } catch (error) {
    res.status(500).json({
      error: "Something went wrong, please try again later",
    });
  }
};

// *************Login*************
export const login = async (req, res) => {
  const body = req.body || {};
  const { email, password } = body;

  const missing = ["email", "password"].filter(
    (field) => !body[field]?.toString().trim()
  );

  if (missing.length > 0) {
    return res.status(400).json({
      error: `The following field${
        missing.length > 1 ? "s are" : " is"
      } required: ${missing.join(" , ")}`,
    });
  }

  if (!validator.isEmail(email.toString())) {
    return res.status(400).json({
      error: "Please Enter Valid Email",
    });
  }

  try {
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({
        error: "Invalid credentials",
      });
    }
    const comparePassword = await bcrypt.compare(password, user.password);
    if (!comparePassword) {
      return res.status(401).json({
        error: "Invalid credentials",
      });
    }

    if (req.visitorId) {
      await mergeGuestCart(user._id, req.visitorId);
    }

    const cart = await Cart.findOne({ user: user._id });

    res.status(200).json({
      token: genToken(user._id),
      cart,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      error: "Something went wrong, please try again later",
    });
  }
};

// *************Forgot Password*************
export const forgotPassword = async (req, res) => {
  const body = req.body || {};
  const { email } = body;

  if (!email?.toString().trim()) {
    return res.status(400).json({
      error: "email is required",
    });
  }

  try {
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({
        error: "Email not found",
      });
    }
    const resetToken = crypto.randomBytes(32).toString("hex");

    user.resetToken = resetToken;
    user.resetTokenExpiry = Date.now() + 15 * 60 * 1000;
    await user.save();

    const transporter = nodemailer.createTransport({
      host: process.env.MAIL_HOST,
      port: 587,
      secure: false,
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });

    const mailOptions = {
      from: '"Hekaya App" <no-reply@hekaya.com>',
      to: user.email,
      subject: "Password Reset",
      html: `
        <p>Click <a href="http://localhost:5173/reset-password?token=${resetToken}">here</a> to reset your password. The link is valid for 15 minutes.</p>
      `,
    };
    await transporter.sendMail(mailOptions);
    res.status(200).json({
      data: "Password reset link sent to your email",
    });
  } catch (error) {
    res.status(500).json({
      error: "Something went wrong, please try again later",
    });
  }
};

// *************reset Password*************
export const resetPassword = async (req, res) => {
  const body = req.body || {};
  const { resetToken, password } = body;

  if (!validator.isStrongPassword(password?.toString() || "")) {
    return res.status(400).json({
      error:
        "Password must be at least 8 characters and contain uppercase, lowercase letters, numbers, and special characters (e.g. @, #, $)",
    });
  }

  if (!resetToken?.toString().trim()) {
    return res.status(400).json({
      error: "Reset token is required",
    });
  }

  try {
    const user = await User.findOne({
      resetToken,
      resetTokenExpiry: { $gt: Date.now() },
    });

    if (!user) {
      return res.status(400).json({
        error: "Invalid or expired token",
      });
    }

    const salt = await bcrypt.genSalt(10);
    const hashPassword = await bcrypt.hash(password, salt);
    user.password = hashPassword;
    user.resetToken = undefined;
    user.resetTokenExpiry = undefined;
    await user.save();

    res.status(200).json({
      data: "Your password has been updated. You can now log in",
    });
  } catch (error) {
    res.status(500).json({
      error: "Something went wrong, please try again later",
    });
  }
};
