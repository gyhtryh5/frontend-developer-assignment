const mongoose = require("mongoose");

const TaskSchema = new mongoose.Schema({
  title: String,
  status: { 
    type: String, 
    enum: ["todo", "in-progress", "done"], 
    default: "todo" 
  },
  userId: mongoose.Schema.Types.ObjectId,
});

module.exports = mongoose.model("Task", TaskSchema);
