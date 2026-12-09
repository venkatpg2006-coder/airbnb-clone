
const hostMiddleware = (req, res, next) => {
  if (!req.user || req.user.role !== "host") {
    return res.status(403).json({
      message: "Access denied. Host permission required."
    });
  }

  next();
};

module.exports = hostMiddleware;
