function adminOnly(req, res, next) {
  if (!req.user) {
    return res.status(401).json({
      status: false,
      message: "Unauthorized",
    });
  }

  if (
    req.user.role !== "admin" &&
    req.user.role !== "plaza_manager"
  ) {
    return res.status(403).json({
      status: false,
      message: "Access denied",
    });
  }

  next();
}

module.exports = adminOnly;
