import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api";


function Dashboard() {
    const [tasks, setTasks] = useState([]);
    const [newTask, setNewTask] = useState("");
    const [message, setMessage] = useState("");
    const navigate = useNavigate();

    const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        navigate("/login");
    };

    useEffect(() => {
        const fetchTasks = async () => {
            try {
                const token = localStorage.getItem("token");
                const res = await api.get("/tasks", {
                    headers: {
                        Authorization: `Bearer ${token}`},
                    });
                const taskData = Array.isArray(res.data) 
                    ? res.data : res.data.tasks || [];
                setTasks(taskData);
            } catch (error) {
                setMessage("Failed to fetch tasks.");
            }
        };

        fetchTasks();
    }, []);

    const handleAddTask = async (e) => {
        e.preventDefault();
        try{
            const token = localStorage.getItem("token");
            const user = JSON.parse(localStorage.getItem("user"));
            await api.post("/tasks",
                {title: newTask, description: "None", userId: user?._id },
                {headers: {
                    Authorization: `Bearer ${token}`},
                });
            setMessage("Task added successfully!");
            setNewTask("");
            const res = await api.get("/tasks", {
                headers: {
                    Authorization: `Bearer ${token}`},
                });
            const taskData = Array.isArray(res.data) 
                ? res.data : res.data.tasks || [];
            setTasks(taskData);
        } catch (error) {
            setMessage("Failed to add task.");
        }
    };
    return (
        <div style={{ padding: 20 }}>
            <div
                style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                }}
            >
                <h2>Dashboard</h2>
                <button onClick={handleLogout}>Logout</button>
            </div>

            <form onSubmit={handleAddTask}>
                <input
                    type="text"
                    placeholder="New Task"
                    value={newTask}
                    onChange={(e) => setNewTask(e.target.value)}
                />
                <button type="submit">Add Task</button>
            </form>

            {message && <p>{message}</p>}

            <ul>
                {Array.isArray(tasks) && tasks.length > 0 ? (
                    tasks.map((task) => (
                        <li key={task._id || task.id}>
                            <strong>{task.title}</strong>
                            {task.description ? ` - ${task.description}` : ""}
                        </li>
                    ))
                ) : (
                    <li>No tasks available</li>
                )}
            </ul>
        </div>
    );
 };

 export default Dashboard;