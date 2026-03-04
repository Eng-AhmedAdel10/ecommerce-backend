export const adminOnly = (req, res, next) => {
  if (req.role !== "admin") {
    return res.status(403).json({
      error: "Admins only",
    });
  }
  next();
};
