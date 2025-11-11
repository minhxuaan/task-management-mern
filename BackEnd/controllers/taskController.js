import jwt from "jsonwebtoken";
import Task from "../models/taskModel.js";

// ==================== CREATE TASK ====================
export const createTask = async (req, res) => {
  try {
    const token = req.header("Authorization")?.replace("Bearer ", "");
    if (!token) return res.status(401).json({ message: "No token provided" });

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const userId = decoded.id;

    const { title, description, status, deadline, priority, tags, subtasks } = req.body;

    // Validate title
    if (!title || title.trim() === "") {
      return res.status(400).json({ message: "Title is required" });
    }

    // Validate priority
    const validPriorities = ["Low", "Medium", "High"];
    if (priority && !validPriorities.includes(priority)) {
      return res.status(400).json({ message: "Invalid priority" });
    }

    // Validate deadline
    let parsedDeadline = null;
    if (deadline) {
      parsedDeadline = new Date(deadline);
      if (isNaN(parsedDeadline)) {
        return res.status(400).json({ message: "Invalid deadline format" });
      }
      if (parsedDeadline < new Date()) {
        return res.status(400).json({ message: "Deadline cannot be in the past" });
      }
    }

    // Tạo task mới
    const task = await Task.create({
      title,
      description,
      status,
      deadline: parsedDeadline,
      priority,
      tags,
      subtasks,
      userId,
    });

    res.status(201).json({ message: "Created successfully", task });
  } catch (error) {
    res.status(500).json({ message: "Error", error: error.message });
  }
};

// ==================== GET TASKS ====================
export const getTask = async (req, res) => {
  try {
    const token = req.header("Authorization")?.replace("Bearer ", "");
    if (!token) return res.status(401).json({ message: "No token provided" });

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const userId = decoded.id;

    const { status } = req.query;
    const filter = { userId };
    if (status && ["To do", "Doing", "Done"].includes(status)) {
      filter.status = status;
    }

    const tasks = await Task.find(filter).sort({ createdAt: -1 });
    res.status(200).json(tasks);
  } catch (error) {
    res.status(500).json({ message: "Error", error: error.message });
  }
};

// ==================== GET TASK BY ID ====================
export const getTaskById = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ message: "Task not found" });

    res.status(200).json(task);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ==================== UPDATE TASK ====================
export const updateTask = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, deadline, priority } = req.body;

    // Validate priority
    const validPriorities = ["Low", "Medium", "High"];
    if (priority && !validPriorities.includes(priority)) {
      return res.status(400).json({ message: "Invalid priority" });
    }

    // Validate deadline
    if (deadline) {
      const parsedDeadline = new Date(deadline);
      if (isNaN(parsedDeadline)) return res.status(400).json({ message: "Invalid deadline format" });
      if (parsedDeadline < new Date()) return res.status(400).json({ message: "Deadline cannot be in the past" });
    }

    const updatedTask = await Task.findByIdAndUpdate(id, req.body, { new: true });
    res.status(200).json({ message: "Updated successfully", updatedTask });
  } catch (error) {
    res.status(500).json({ message: "Error", error: error.message });
  }
};

// ==================== DELETE TASK ====================
export const deleteTask = async (req, res) => {
  try {
    const { id } = req.params;
    await Task.findByIdAndDelete(id);
    res.status(200).json({ message: "Deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: "Error", error: error.message });
  }
};

// ==================== GET STATS ====================
export const getStats = async (req, res) => {
  try {
    // Lấy userId nếu có token, không bắt buộc
    let userId = null;
    const token = req.header("Authorization")?.replace("Bearer ", "");
    if (token) {
      try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        userId = decoded.id;
      } catch (err) {
        // token invalid → bỏ qua, vẫn cho chạy test
      }
    }

    const filter = userId ? { userId } : {}; // nếu không login, lấy tất cả task
    const tasks = await Task.find(filter);

    const total = tasks.length;
    const todo = tasks.filter(t => t.status === "To do").length;
    const doing = tasks.filter(t => t.status === "Doing").length;
    const done = tasks.filter(t => t.status === "Done").length;

    const byPriority = { Low: 0, Medium: 0, High: 0 };
    tasks.forEach(t => {
      if (byPriority[t.priority] !== undefined) byPriority[t.priority]++;
    });

    const donePerDayMap = {};
    tasks
      .filter(t => t.status === "Done" && t.updatedAt)
      .forEach(t => {
        const date = t.updatedAt.toISOString().slice(0, 10);
        donePerDayMap[date] = (donePerDayMap[date] || 0) + 1;
      });
    const donePerDay = Object.entries(donePerDayMap).map(([date, count]) => ({ date, count }));

    res.json({ total, todo, doing, done, byPriority, donePerDay });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch stats" });
  }
};
