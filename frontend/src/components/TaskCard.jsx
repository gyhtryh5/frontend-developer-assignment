import { motion } from "framer-motion";
import { FiEdit2, FiTrash2 } from "react-icons/fi";

const STATUS_COLORS = {
  todo: "bg-red-100 text-red-700 border-red-300",
  "in-progress": "bg-yellow-100 text-yellow-700 border-yellow-300",
  done: "bg-green-100 text-green-700 border-green-300",
};

export default function TaskCard({
  task,
  onStatusChange,
  onEdit,
  onDelete,
}) {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.2 }}
      className="bg-white border rounded-xl p-4 shadow-sm hover:shadow transition w-full"
    >
      {/* TITLE + BADGE */}
      <div className="flex flex-col gap-2">
        <p className="text-gray-800 break-words leading-relaxed text-sm sm:text-base">
          {task.title}
        </p>

        <span
          className={`self-start px-3 py-1 text-xs font-medium rounded-full border ${
            STATUS_COLORS[task.status]
          }`}
        >
          {task.status.replace("-", " ")}
        </span>
      </div>

      {/* INLINE STATUS EDIT */}

      <div className="mt-3 flex items-center justify-between">
        <select
          className="w-32 border p-2 rounded text-sm"
          value={task.status}
          onChange={(e) => onStatusChange(task, e.target.value)}
        >
          <option value="todo">Todo</option>
          <option value="in-progress">In Progress</option>
          <option value="done">Done</option>
        </select>

        <div className="flex gap-3">
          <button
            onClick={() => onEdit(task)}
            className="text-blue-600 hover:underline flex items-center gap-1"
          >
            <FiEdit2 /> Edit
          </button>

          <button
            onClick={() => onDelete(task._id)}
            className="text-red-600 hover:underline flex items-center gap-1"
          >
            <FiTrash2 /> Delete
          </button>
        </div>
      </div>
    </motion.div>
  );
}
