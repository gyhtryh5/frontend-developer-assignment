import { useEffect, useState, useCallback } from "react";
import api from "../lib/axios";
import Navbar from "../components/Navbar";
import EditTaskModal from "../components/EditTaskModal";
import TaskCard from "../components/TaskCard";
import toast from "react-hot-toast";
import { FiSearch, FiPlus, FiEdit2, FiTrash2 } from "react-icons/fi";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { taskSchema } from "../lib/validation";




/* ----------------------------------------- */

export default function Dashboard() {
  const [profile, setProfile] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState("");
  const [status, setStatus] = useState("");
  const [editingTask, setEditingTask] = useState(null);

  const token = localStorage.getItem("token");

  const fetchTasks = useCallback(
    async (query = "") => {
      try {
        const res = await api.get(`/tasks${query}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setTasks(res.data);
      } catch (err) {
        toast.error("Failed to fetch tasks");
      }
    },
    [token]
  );

  useEffect(() => {
    if (!token) {
      toast.error("Not authenticated");
      return;
    }

    api
      .get("/profile")
      .then((res) => setProfile(res.data))
      .catch(() => toast.error("Failed to load profile"));

    fetchTasks();
  }, [token, fetchTasks]);

  const addTask = async () => {
    if (!title.trim()) {
      toast.error("Task title cannot be empty");
      return;
    }

    try {
      const res = await api.post(
        "/tasks",
        { title },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setTasks((prev) => [...prev, res.data]);
      setTitle("");
      toast.success("Task created");
    } catch (err) {
      toast.error("Failed to create task");
    }
  };

  const updateTask = async (id, data) => {
    try {
      const res = await api.put(
        `/tasks/${id}`,
        data,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setTasks((prev) =>
        prev.map((t) => (t._id === id ? res.data : t))
      );

      setEditingTask(null);
      toast.success("Task updated");
    } catch (err) {
      toast.error("Failed to update task");
    }
  };

  const moveTaskToStatus = async (taskId, newStatus) => {
    try {
      const task = tasks.find((t) => t._id === taskId);
      if (!task || task.status === newStatus) return;

      await updateTask(taskId, {
        title: task.title,
        status: newStatus,
      });
    } catch (err) {
      toast.error("Failed to move task");
    }
  };

  const deleteTask = async (id) => {
    try {
      await api.delete(`/tasks/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      setTasks((prev) => prev.filter((t) => t._id !== id));
      toast.success("Task deleted");
    } catch (err) {
      toast.error("Failed to delete task");
    }
  };

  const inlineStatusChange = (task, newStatus) => {
    updateTask(task._id, { title: task.title, status: newStatus });
  };

  const handleFilter = (e) => {
    const value = e.target.value;
    setStatus(value);
    fetchTasks(value ? `?status=${value}` : "");
  };

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(taskSchema),
  });


  return (
    <div className="bg-gray-100 min-h-screen">
      <Navbar
        onLogout={() => {
          localStorage.removeItem("token");
          toast.success("Logged out");
          window.location.href = "/";
        }}
      />

      <div className="max-w-5xl mx-auto p-6">
        {/* Profile */}
        <div className="bg-white p-4 rounded-xl shadow mb-6">
          <h2 className="text-lg font-semibold">Profile</h2>
          {profile && (
            <p className="text-gray-700">
              {profile.name} — {profile.email}
            </p>
          )}
        </div>

        {/* Create Task */}
        <div className="bg-white p-4 rounded-xl shadow mb-6">
          <h2 className="text-lg font-semibold mb-3">Create Task</h2>

          <form
            onSubmit={handleSubmit(async (data) => {
              const res = await api.post(
                "/tasks",
                { title: data.title },
                { headers: { Authorization: `Bearer ${token}` } }
              );
              setTasks([...tasks, res.data]);
              reset(); // clear input
              toast.success("Task created");
            })}
            className="flex flex-col sm:flex-row gap-3"
          >
            <div className="flex-1">
              <input
                className="w-full border p-2 rounded"
                placeholder="Enter new task..."
                {...register("title")}
              />
              {errors.title && (
                <p className="text-red-500 text-sm mt-1">{errors.title.message}</p>
              )}
            </div>

            <button
              type="submit"
              className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 flex items-center gap-1"
            >
              <FiPlus /> Add
            </button>
          </form>
        </div>


        {/* Search + Filter */}
        <div className="bg-white p-4 rounded-xl shadow mb-6 flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <FiSearch className="absolute left-3 top-3 text-gray-400" />
            <input
              className="w-full border p-2 pl-10 rounded"
              placeholder="Search tasks..."
              onChange={e => fetchTasks(`?search=${e.target.value}`)}
            />
          </div>

          <select
            className="border p-2 rounded w-full sm:w-40"
            value={status}
            onChange={handleFilter}
          >
            <option value="">All</option>
            <option value="todo">Todo</option>
            <option value="in-progress">In Progress</option>
            <option value="done">Done</option>
          </select>
        </div>
        {/* Task Cards Grid */}
        <div className="bg-white p-4 rounded-xl shadow">
          <h2 className="text-lg font-semibold mb-3">Your Tasks</h2>

          {tasks.length === 0 && (
            <p className="text-gray-500">No tasks yet.</p>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {tasks.map((t) => (
              <TaskCard
                key={t._id}
                task={t}
                onStatusChange={inlineStatusChange}
                onEdit={setEditingTask}
                onDelete={deleteTask}
              />
            ))}
          </div>
        </div>
      </div> {/* ✅ THIS CLOSING DIV WAS MISSING BEFORE */}

      {/* EDIT MODAL */}
      {editingTask && (
        <EditTaskModal
          task={editingTask}
          onClose={() => setEditingTask(null)}
          onSave={(data) => updateTask(editingTask._id, data)}
        />
      )}
    </div>
  );
}
