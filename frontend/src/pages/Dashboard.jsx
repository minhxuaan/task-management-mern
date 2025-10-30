// Dashboard.jsx
import React, { useEffect, useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api";
import { DragDropContext, Droppable, Draggable } from "@hello-pangea/dnd";
import {
  Box,
  FormControl,
  InputLabel,
  Select,
  AppBar,
  Toolbar,
  Typography,
  Button,
  TextField,
  Paper,
  Card,
  CardContent,
  CardActions,
  MenuItem,
  Modal,
  Divider,
} from "@mui/material";

function Dashboard() {
  const [tasks, setTasks] = useState([]);
  const [newTask, setNewTask] = useState("");
  const [message, setMessage] = useState("");
  const [editingTask, setEditingTask] = useState(null);
  const [editTitle, setEditTitle] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [editStatus, setEditStatus] = useState("To do");
  const [statusFilter, setStatusFilter] = useState("");
  const [openModal, setOpenModal] = useState(false);
  const [selectedTask, setSelectedTask] = useState(null);
  const navigate = useNavigate();

  const user = JSON.parse(localStorage.getItem("user"));
  const token = localStorage.getItem("token");

  const columns = ["To do", "Doing", "Done"];

  // refs cho từng column để đo kích thước (pixel)
  const colRefs = {
    "To do": useRef(null),
    Doing: useRef(null),
    Done: useRef(null),
  };

  const [colWidths, setColWidths] = useState({
    "To do": 0,
    Doing: 0,
    Done: 0,
  });

  // Đo width ban đầu & khi resize
  useEffect(() => {
    function measure() {
      setColWidths({
        "To do": colRefs["To do"].current?.clientWidth || 0,
        Doing: colRefs.Doing.current?.clientWidth || 0,
        Done: colRefs.Done.current?.clientWidth || 0,
      });
    }
    // đo lần đầu (sau render)
    const t = setTimeout(measure, 50); // delay nhỏ để DOM ổn định
    window.addEventListener("resize", measure);
    return () => {
      clearTimeout(t);
      window.removeEventListener("resize", measure);
    };
  }, []); // eslint-disable-line

  // fetch tasks
  useEffect(() => {
    let mounted = true;
    const fetchTasks = async () => {
      try {
        const url = statusFilter
          ? `/tasks?status=${encodeURIComponent(statusFilter)}`
          : `/tasks`;

        const res = await api.get(url, {
          headers: { Authorization: `Bearer ${token}` },
        });

        const data = Array.isArray(res.data) ? res.data : res.data.tasks || [];
        const userTasks = data.filter((t) => String(t.userId) === String(user?._id));
        if (mounted) setTasks(userTasks);
      } catch (error) {
        console.error("Error fetching tasks:", error);
        setMessage("Failed to fetch tasks.");
      }
    };

    fetchTasks();
    return () => {
      mounted = false;
    };
  }, [statusFilter, token, user?._id]);

  // Add task
  const handleAddTask = async (e) => {
    e.preventDefault();
    if (!newTask.trim()) {
      setMessage("Please enter a task title.");
      return;
    }

    try {
      const payload = {
        title: newTask,
        description: "None",
        userId: user?._id,
      };

      const res = await api.post("/tasks", payload, {
        headers: { Authorization: `Bearer ${token}` },
      });

      const created = res.data && res.data.task ? res.data.task : res.data;
      setTasks((prev) => [created, ...prev]);
      setNewTask("");
      setMessage("Task added successfully!");
    } catch (error) {
      console.error("Error adding task:", error);
      setMessage("Failed to add task.");
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/tasks/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setTasks((prev) => prev.filter((t) => t._id !== id));
    } catch (error) {
      console.error("Error deleting task:", error);
      setMessage("Failed to delete task.");
    }
  };

  const handleEditClick = (task) => {
    setEditingTask(task._id);
    setEditTitle(task.title || "");
    setEditDescription(task.description || "");
    setEditStatus(task.status || "To do");
    setMessage("");
  };

  const handleCancelEdit = () => {
    setEditingTask(null);
    setEditTitle("");
    setEditDescription("");
    setEditStatus("To do");
  };

  const handleUpdate = async (id) => {
    try {
      const payload = {
        title: editTitle,
        description: editDescription,
        status: editStatus,
      };

      const res = await api.put(`/tasks/${id}`, payload, {
        headers: { Authorization: `Bearer ${token}` },
      });

      const updatedTask =
        (res.data && (res.data.updateTask || res.data.task)) || res.data || {
          _id: id,
          ...payload,
        };

      setTasks((prev) =>
        prev.map((t) => (String(t._id) === String(id) ? { ...t, ...updatedTask } : t))
      );
      setEditingTask(null);
      setMessage("Task updated successfully!");
    } catch (error) {
      console.error("Error updating task:", error);
      setMessage("Failed to update task.");
    }
  };

  const handleMarkDone = async (id) => {
    try {
      const res = await api.put(
        `/tasks/${id}`,
        { status: "Done" },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      const updated = res.data.updateTask || res.data.task;
      setTasks((prev) =>
        prev.map((t) => (String(t._id) === String(id) ? { ...t, ...updated, status: "Done" } : t))
      );
      setMessage(" Task marked as done!");
    } catch (error) {
      console.error("Error marking task done:", error);
      setMessage("Failed to mark as done.");
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  // Drag & Drop handler
  const handleDragEnd = async (result) => {
    const { source, destination, draggableId } = result;
    if (!destination) return;
    if (destination.droppableId === source.droppableId && destination.index === source.index)
      return;

    const newStatus = destination.droppableId;

    try {
      await api.put(
        `/tasks/${draggableId}`,
        { status: newStatus },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setTasks((prev) =>
        prev.map((t) => (String(t._id) === String(draggableId) ? { ...t, status: newStatus } : t))
      );
    } catch (error) {
      console.error("Error updating task status via drag:", error);
      setMessage("Failed to update task status.");
    }
  };

  // Modal handlers
  const handleOpenModal = (task) => {
    setSelectedTask(task);
    setOpenModal(true);
  };

  const handleCloseModal = () => {
    setOpenModal(false);
    setSelectedTask(null);
  };

  // Task card render
  const renderTaskCard = (task) => (
    <Card
      sx={{
        width: "100%",
        boxSizing: "border-box",
        borderRadius: 2,
        boxShadow: "0 3px 8px rgba(0,0,0,0.08)",
        cursor: editingTask === task._id ? "default" : "pointer",
        display: "flex",
        flexDirection: "column",
        overflow: "hidden",
        "&:hover": editingTask === task._id ? {} : { boxShadow: 6, transform: "scale(1.01)" },
        transition: "all 0.15s ease",
      }}
      onClick={(e) => {
        if (
          editingTask === task._id ||
          e.target.tagName === "BUTTON" ||
          e.target.closest("button")
        ) {
          return;
        }
        handleOpenModal(task);
      }}
    >
      <CardContent
        sx={{
          flexGrow: 1,
          display: "flex",
          flexDirection: "column",
          overflow: "auto",
          pb: 1,
        }}
      >
        {editingTask === task._id ? (
          <>
            <TextField label="Title" value={editTitle} onChange={(e) => setEditTitle(e.target.value)} fullWidth sx={{ mb: 1 }} />
            <TextField label="Description" value={editDescription} onChange={(e) => setEditDescription(e.target.value)} fullWidth multiline rows={3} sx={{ mb: 1 }} />
            <TextField select label="Status" value={editStatus} onChange={(e) => setEditStatus(e.target.value)} fullWidth sx={{ mb: 1 }}>
              <MenuItem value="To do">To do</MenuItem>
              <MenuItem value="Doing">Doing</MenuItem>
              <MenuItem value="Done">Done</MenuItem>
            </TextField>
          </>
        ) : (
          <>
            <Typography variant="h6" sx={{ fontWeight: 600, mb: 0.5, color: task.status === "Done" ? "gray" : "#1976d2", textDecoration: task.status === "Done" ? "line-through" : "none", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }} title={task.title}>
              {task.title}
            </Typography>

            <Typography variant="body2" color="text.secondary" sx={{ display: "-webkit-box", WebkitLineClamp: 3, WebkitBoxOrient: "vertical", overflow: "hidden", textOverflow: "ellipsis", wordBreak: "break-word", mb: 1 }}>
              {task.description || "No description"}
            </Typography>

            <Typography variant="caption" display="block" sx={{ mt: 1, color: task.status === "Done" ? "success.main" : task.status === "Doing" ? "warning.main" : "text.secondary" }}>
              Status: {task.status || "To do"}
            </Typography>
          </>
        )}
      </CardContent>

      <CardActions sx={{ justifyContent: "flex-start", mt: "auto", pb: 1 }}>
        <Button size="small" color="error" onClick={(e) => { e.stopPropagation(); handleDelete(task._id); }}>Delete</Button>

        {task.status !== "Done" && editingTask !== task._id && (
          <Button size="small" color="success" onClick={(e) => { e.stopPropagation(); handleMarkDone(task._id); }}>
            Mark Done 
          </Button>
        )}

        {editingTask === task._id ? (
          <>
            <Button size="small" onClick={(e) => { e.stopPropagation(); handleUpdate(task._id); }}>Save</Button>
            <Button size="small" onClick={(e) => { e.stopPropagation(); handleCancelEdit(); }}>Cancel</Button>
          </>
        ) : (
          <Button size="small" onClick={(e) => { e.stopPropagation(); handleEditClick(task); }}>Edit</Button>
        )}
      </CardActions>
    </Card>
  );

  return (
    <Box sx={{ backgroundColor: "#f4f6f8", minHeight: "100vh", width: "100vw" }}>
      <AppBar position="static" sx={{ backgroundColor: "#1976d2" }}>
        <Toolbar>
          <Typography variant="h6" sx={{ flexGrow: 1 }}>
            Task Manager
          </Typography>
          <Button color="inherit" onClick={handleLogout}>
            Logout
          </Button>
        </Toolbar>
      </AppBar>

      <Box sx={{ display: "flex", justifyContent: "center", p: 4 }}>
        <Paper sx={{ p: 4, borderRadius: 3, boxShadow: "0 4px 12px rgba(0,0,0,0.08)", backgroundColor: "#fff", width: "100%", maxWidth: "1300px", boxSizing: "border-box" }}>
          <Typography variant="h5" align="center" gutterBottom>
            Welcome to your Dashboard
          </Typography>

          {/* Add Task */}
          <Box component="form" onSubmit={handleAddTask} sx={{ display: "flex", gap: 2, mb: 2, flexDirection: { xs: "column", sm: "row" } }}>
            <TextField fullWidth label="Enter new task" value={newTask} onChange={(e) => setNewTask(e.target.value)} />
            <Button type="submit" variant="contained" color="primary">Add</Button>
          </Box>

          {message && (
            <Typography align="center" sx={{ color: message.includes("successfully") ? "green" : "red", mb: 2 }}>
              {message}
            </Typography>
          )}

          {/* Filter */}
          <Box sx={{ display: "flex", justifyContent: "flex-end", mb: 3 }}>
            <FormControl sx={{ minWidth: 160 }}>
              <InputLabel id="filter-status-label">Filter by Status</InputLabel>
              <Select labelId="filter-status-label" value={statusFilter} label="Filter by Status" onChange={(e) => setStatusFilter(e.target.value)}>
                <MenuItem value="">All</MenuItem>
                <MenuItem value="To do">To do</MenuItem>
                <MenuItem value="Doing">Doing</MenuItem>
                <MenuItem value="Done">Done</MenuItem>
              </Select>
            </FormControl>
          </Box>

          {/* BOARD: flex 3 cột = đều nhau */}
          <DragDropContext onDragEnd={handleDragEnd}>
            <Box sx={{ display: "flex", gap: 2 }}>
              {columns.map((col) => (
                <Box key={col} sx={{ flex: "1 1 0", display: "flex", flexDirection: "column", minWidth: 0 }} ref={colRefs[col]}>
                  <Droppable droppableId={col}>
                    {(provided, snapshot) => (
                      <Box
                        ref={provided.innerRef}
                        {...provided.droppableProps}
                        sx={{
                          backgroundColor: snapshot.isDraggingOver ? "#eef7ff" : "#fafafa",
                          borderRadius: 2,
                          p: 2,
                          minHeight: "60vh",
                          display: "flex",
                          flexDirection: "column",
                          alignItems: "stretch",
                          width: "100%",
                          boxSizing: "border-box",
                        }}
                      >
                        <Typography variant="h6" sx={{ mb: 2, textAlign: "center", fontWeight: "bold", color: col === "Done" ? "green" : col === "Doing" ? "orange" : "#1976d2" }}>
                          {col}
                        </Typography>

                        <Box sx={{ display: "flex", flexDirection: "column", gap: 1, alignItems: "stretch" }}>
                          {tasks.filter((t) => t.status === col).map((task, index) => (
                            <Draggable key={task._id} draggableId={String(task._id)} index={index}>
                              {(providedDraggable, snapshotDraggable) => {
                                const baseStyle = { ...providedDraggable.draggableProps.style };

                                // nếu đang kéo, ép width của item đang kéo bằng width của column (pixel)
                                const forcedWidth = snapshotDraggable.isDragging && colWidths[col] ? `${colWidths[col]}px` : undefined;

                                const finalStyle = {
                                  ...baseStyle,
                                  ...(forcedWidth ? { width: forcedWidth } : {}),
                                };

                                return (
                                  <Box
                                    component="div"
                                    ref={providedDraggable.innerRef}
                                    {...providedDraggable.draggableProps}
                                    {...providedDraggable.dragHandleProps}
                                    style={finalStyle}
                                    sx={{
                                      width: forcedWidth ? `${colWidths[col]}px !important` : "100% !important",
                                      display: "block !important",
                                      boxSizing: "border-box",
                                      marginBottom: 1.5,
                                      minWidth: 0,
                                    }}
                                  >
                                    <Box sx={{ width: "100%", boxSizing: "border-box", boxShadow: snapshotDraggable.isDragging ? 6 : "none", borderRadius: 1, p: 0.5 }}>
                                      {renderTaskCard(task)}
                                    </Box>
                                  </Box>
                                );
                              }}
                            </Draggable>
                          ))}
                        </Box>

                        {provided.placeholder}
                      </Box>
                    )}
                  </Droppable>
                </Box>
              ))}
            </Box>
          </DragDropContext>
        </Paper>
      </Box>

      {/* Modal */}
      <Modal open={openModal} onClose={handleCloseModal}>
        <Box sx={{ position: "absolute", top: "50%", left: "50%", transform: "translate(-50%, -50%)", bgcolor: "background.paper", boxShadow: 24, borderRadius: 2, p: 4, width: 450 }}>
          {selectedTask && (
            <>
              <Typography variant="h5" sx={{ fontWeight: 600, mb: 2, color: "#1976d2" }}>{selectedTask.title}</Typography>
              <Divider sx={{ mb: 2 }} />
              <Typography variant="body1" sx={{ mb: 2 }}><strong>Description:</strong> {selectedTask.description || "No description"}</Typography>
              <Typography variant="body2" sx={{ mb: 1 }}><strong>Status:</strong> {selectedTask.status}</Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}><strong>Created at:</strong> {new Date(selectedTask.createdAt).toLocaleString()}</Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}><strong>Updated at:</strong> {new Date(selectedTask.updatedAt).toLocaleString()}</Typography>
              <Divider sx={{ mb: 2 }} />
              <Box sx={{ display: "flex", justifyContent: "flex-end", gap: 2 }}>
                <Button variant="outlined" onClick={handleCloseModal}>Close</Button>
              </Box>
            </>
          )}
        </Box>
      </Modal>
    </Box>
  );
}

export default Dashboard;
