import e from "express";
import Task from "../models/taskModel.js";

export const createTask = async(req, res) =>{
    try{
        const {title, description, userId} = req.body;
        const task = await Task.create({title, description, userId});
        res.status(201).json({ message: "Created successful", task});
    } catch(error){
        res.status(500).json({ message: "Error", error: error.message});
    }
};

export const getTask = async(req, res) =>{
    try{
        const tasks = await Task.find();
        res.status(200).json({tasks});
    }catch(error){
        res.status(500).json({ message: "Error", error: error.message});
    }  
};

export const updateTask = async(req, res) =>{
    try{
        const {id} = req.params;
        const updateTask = await Task.findByIdAndUpdate(id, req.body, {new: true});
        res.status(200).json({ message: "Updated successful", updateTask});
    } catch(error){
        res.status(500).json({ message: "Error", error: error.message});
    }       
};

export const deleteTask = async(req, res) =>{
    try{
        const {id} = req.params;
        await Task.findByIdAndDelete(id);
        res.status(200).json({ message: "Deleted successful"});
    } catch(error){
        res.status(500).json({ message: "Error", error: error.message});
    }
};
