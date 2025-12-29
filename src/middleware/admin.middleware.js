function adminOnly(req, res, next) {
  if (!req.user) {
    return res.status(401).json({
      status: false,
      message: "Unauthorized",
    });
  }

  if (req.user.role !== "admin") {
    return res.status(403).json({
      status: false,
      message: "Admin access required",
    });
  }

  next();
}

module.exports = adminOnly;
