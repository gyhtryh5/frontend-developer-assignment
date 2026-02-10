const express = require("express");
const auth = require("../middleware/authMiddleware");
const User = require("../modals/user");
const { profileUpdateSchema } = require("../validators/schemas"); // already added

const router = express.Router();

// GET PROFILE
router.get("/", auth, async (req, res) => {
  const user = await User.findById(req.user.id).select("-password");
  res.json(user);
});

// ✅ VALIDATED UPDATE PROFILE (REPLACED VERSION)
router.put("/", auth, async (req, res) => {
  try {
    const parsed = profileUpdateSchema.parse(req.body);

    const user = await User.findByIdAndUpdate(
      req.user.id,
      { name: parsed.name },
      { new: true }
    ).select("-password");

    res.json(user);
  } catch (err) {
  next(err);
}
});

module.exports = router;
