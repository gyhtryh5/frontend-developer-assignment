const { z } = require("zod");

const registerSchema = z.object({
  name: z.string().min(1, "Name is required"),
  email: z.string().email("Invalid email"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

const loginSchema = z.object({
  email: z.string().email("Invalid email"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

const profileUpdateSchema = z.object({
  name: z.string().min(1, "Name is required"),
});

const taskCreateSchema = z.object({
  title: z.string().min(1, "Task title is required"),
  status: z.enum(["todo", "in-progress", "done"]).optional(),
});

const taskUpdateSchema = z.object({
  title: z.string().min(1, "Task title is required"),
  status: z.enum(["todo", "in-progress", "done"]),
});

module.exports = {
  registerSchema,
  loginSchema,
  profileUpdateSchema,
  taskCreateSchema,
  taskUpdateSchema,
};
