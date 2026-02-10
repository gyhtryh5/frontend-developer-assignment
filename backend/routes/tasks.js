const express = require("express");
const auth = require("../middleware/authMiddleware");
const Task = require("../modals/task");

const router = express.Router();
const { taskCreateSchema, taskUpdateSchema } = require("../validators/schemas");

// GET TASKS (with search + filter)
router.get("/", auth, async (req, res) => {
  const { search, status } = req.query;

  let query = { userId: req.user.id };

  if (search) query.title = { $regex: search, $options: "i" };
  if (status) query.status = status;

  const tasks = await Task.find(query);
  res.json(tasks);
});

// CREATE TASK
router.post("/", auth, async (req, res) => {
  try {
    const parsed = taskCreateSchema.parse(req.body);

    const task = await Task.create({
      title: parsed.title,
      status: parsed.status || "todo",
      userId: req.user.id,
    });

    res.json(task);
  } catch (err) {
    if (err.errors) {
      return res.status(400).json({ message: err.errors[0].message });
    }
    res.status(500).json({ message: "Server error" });
  }
});


// UPDATE TASK
router.put("/:id", auth, async (req, res) => {
  const task = await Task.findOneAndUpdate(
    { _id: req.params.id, userId: req.user.id },
    { title: req.body.title, status: req.body.status },
    { new: true }
  );

  res.json(task);
});

// DELETE TASK
router.delete("/:id", auth, async (req, res) => {
  await Task.deleteOne({ _id: req.params.id, userId: req.user.id });
  res.json({ message: "Deleted" });
});

module.exports = router;
