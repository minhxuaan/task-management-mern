import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AppBar, Toolbar, Typography, Button } from "@mui/material";
import { Bar, Line } from "react-chartjs-2";
import axios from "axios";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  Title,
  Tooltip,
  Legend
);

const Stats = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    total: 0,
    todo: 0,
    doing: 0,
    done: 0,
    donePerDay: [],
  });

  // Xử lý logout
  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/login");
  };

  // Reset layout body
  useEffect(() => {
    document.body.style.display = "block";
    document.body.style.justifyContent = "unset";
    document.body.style.alignItems = "unset";
    document.body.style.placeItems = "unset";
    document.body.style.margin = "0";
    document.body.style.textAlign = "center";
    document.body.style.backgroundColor = "#f7f9fb";
  }, []);

 useEffect(() => {
  const fetchStats = async () => {
    try {
      const token = localStorage.getItem("token");
      const config = token ? { headers: { Authorization: `Bearer ${token}` } } : {};
      const res = await axios.get("http://localhost:5000/tasks/stats", config);
      setStats(res.data);
    } catch (error) {
      console.error("Failed to fetch stats:", error);
    }
  };
  fetchStats();
}, []);


  const barData = {
    labels: ["To do", "Doing", "Done"],
    datasets: [
      {
        label: "Number of Tasks",
        data: [stats.todo, stats.doing, stats.done],
        backgroundColor: ["#f87171", "#fbbf24", "#34d399"],
      },
    ],
  };

  const barOptions = {
    responsive: true,
    plugins: {
      legend: { position: "top" },
      title: {
        display: true,
        text: "Task Status Overview",
        font: { size: 18, weight: "bold" },
        padding: { bottom: 20 },
      },
    },
  };

  const lineData = {
    labels: stats.donePerDay.map((item) => item.day),
    datasets: [
      {
        label: "Completed Tasks",
        data: stats.donePerDay.map((item) => item.count),
        borderColor: "#3b82f6",
        backgroundColor: "rgba(59,130,246,0.2)",
        tension: 0.3,
      },
    ],
  };

  const lineOptions = {
    responsive: true,
    plugins: {
      legend: { position: "top" },
      title: {
        display: true,
        text: "Completed Tasks Over Time",
        font: { size: 18, weight: "bold" },
        padding: { bottom: 20 },
      },
    },
  };

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "flex-start",
        padding: "0",
        minHeight: "100vh",
        backgroundColor: "#f7f9fb",
      }}
    >
      {/* --- AppBar --- */}
      <AppBar position="static" sx={{ backgroundColor: "#1976d2", marginBottom: "40px" }}>
        <Toolbar>
          {/* Khi click vào chữ Task Manager -> quay về /dashboard */}
          <Typography
            variant="h6"
            sx={{ flexGrow: 1, cursor: "pointer" }}
            onClick={() => navigate("/dashboard")}
          >
            Task Manager
          </Typography>

          <Button color="inherit" onClick={() => navigate("/dashboard/stats")}>
            Dashboard Stats
          </Button>

          <Button color="inherit" onClick={handleLogout}>
            Logout
          </Button>
        </Toolbar>
      </AppBar>

      <h2 style={{ textAlign: "center", marginBottom: "30px" }}>
        Task Statistics
      </h2>

      {/* Các ô thống kê */}
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          alignItems: "stretch",
          flexWrap: "wrap",
          gap: "20px",
          marginBottom: "40px",
          width: "100%",
          maxWidth: "1000px",
        }}
      >
        {["Total Tasks", "To do", "Doing", "Done"].map((label, idx) => (
          <div
            key={label}
            style={{
              backgroundColor: "#fff",
              boxShadow: "0 2px 8px rgba(0,0,0,0.15)",
              borderRadius: "10px",
              padding: "20px 30px",
              textAlign: "center",
              flex: "0 1 220px",
            }}
          >
            <h3 style={{ marginBottom: "10px" }}>{label}</h3>
            <p style={{ fontSize: "24px", fontWeight: "bold" }}>
              {idx === 0
                ? stats.total
                : idx === 1
                ? stats.todo
                : idx === 2
                ? stats.doing
                : stats.done}
            </p>
          </div>
        ))}
      </div>

      {/* Biểu đồ cột */}
      <div
        style={{
          width: "100%",
          maxWidth: "1000px",
          height: "400px",
          backgroundColor: "#fff",
          boxShadow: "0 2px 12px rgba(0,0,0,0.1)",
          borderRadius: "10px",
          padding: "20px",
          marginBottom: "50px",
        }}
      >
        <Bar data={barData} options={barOptions} />
      </div>

      {/* Biểu đồ đường */}
      <div
        style={{
          width: "100%",
          maxWidth: "1000px",
          height: "400px",
          backgroundColor: "#fff",
          boxShadow: "0 2px 12px rgba(0,0,0,0.1)",
          borderRadius: "10px",
          padding: "20px",
          marginBottom: "50px",
        }}
      >
        {stats.donePerDay && stats.donePerDay.length > 0 ? (
          <Line data={lineData} options={lineOptions} />
        ) : (
          <p style={{ textAlign: "center" }}>No completed tasks yet</p>
        )}
      </div>
    </div>
  );
};

export default Stats;
