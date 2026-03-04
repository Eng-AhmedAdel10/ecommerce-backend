import uploadProfile from "./uploadProfile.js";

const uploadProfileImage = (req, res, next) => {
  uploadProfile.single("profileImage")(req, res, (error) => {
    if (error) {
      return res.status(400).json({
        error: error.message,
      });
    }
    next();
  });
};

export default uploadProfileImage;
