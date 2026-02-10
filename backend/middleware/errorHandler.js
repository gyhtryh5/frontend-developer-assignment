function errorHandler(err, req, res, next) {
  console.error("❌ Error:", err);

  if (err?.errors) {
    return res.status(400).json({
      success: false,
      message: err.errors[0].message,
    });
  }

  if (err.name === "JsonWebTokenError") {
    return res.status(401).json({
      success: false,
      message: "Invalid or expired token",
    });
  }

  if (err.name === "CastError") {
    return res.status(400).json({
      success: false,
      message: "Invalid resource ID",
    });
  }

  res.status(err.status || 500).json({
    success: false,
    message: err.message || "Internal server error",
  });
}

module.exports = errorHandler;
