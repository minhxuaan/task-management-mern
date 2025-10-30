import e from "express";
import jwt from "jsonwebtoken";
import Task from "../models/taskModel.js";


export const createTask = async (req, res) => {
  try {
    
    const token = req.header("Authorization")?.replace("Bearer ", "");
    if (!token) return res.status(401).json({ message: "No token provided" });

    
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const userId = decoded.id;

    const { title, description } = req.body;

    // Tạo task mới gắn userId
    const task = await Task.create({ title, description, userId });
    res.status(201).json({ message: "Created successfully", task });
  } catch (error) {
    res.status(500).json({ message: "Error", error: error.message });
  }
};


export const getTask = async (req, res) => {
  try {
    const token = req.header("Authorization")?.replace("Bearer ", "");
    if (!token) return res.status(401).json({ message: "No token provided" });

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const userId = decoded.id;

    const {status} = req.query;
    const filter = { userId };
    if (status &&["To do", "Doing", "Done"].includes(status)) {
      filter.status = status;
    }

    const tasks = await Task.find(filter).sort({ createdAt: -1 });
    res.status(200).json(tasks);
  } catch (error) {
    res.status(500).json({ message: "Error", error: error.message });
  }
};


export const updateTask = async (req, res) => {
  try {
    const { id } = req.params;
    const updateTask = await Task.findByIdAndUpdate(id, req.body, { new: true });
    res.status(200).json({ message: "Updated successfully", updateTask });
  } catch (error) {
    res.status(500).json({ message: "Error", error: error.message });
  }
};


export const deleteTask = async (req, res) => {
  try {
    const { id } = req.params;
    await Task.findByIdAndDelete(id);
    res.status(200).json({ message: "Deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: "Error", error: error.message });
  }
};
