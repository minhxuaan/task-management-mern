import React, { useEffect, useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api";
import { DragDropContext, Droppable, Draggable } from "@hello-pangea/dnd";
import {
  Box, FormControl, InputLabel, Select, AppBar, Toolbar, Typography, Button,
  TextField, Card, CardContent, CardActions, MenuItem, Modal,
  Divider, Chip, IconButton, Paper
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";

function Dashboard() {
  const [tasks, setTasks] = useState([]);
  const [message, setMessage] = useState("");
  const [editingTask, setEditingTask] = useState(null);

  // Edit states
  const [editTitle, setEditTitle] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [editStatus, setEditStatus] = useState("To do");
  const [editDeadline, setEditDeadline] = useState("");
  const [editPriority, setEditPriority] = useState("Low");
  const [editTags, setEditTags] = useState([]);
  const [editTagInput, setEditTagInput] = useState("");
  const [editSubtasks, setEditSubtasks] = useState([]);
  const [editSubtaskInput, setEditSubtaskInput] = useState("");

  const [statusFilter, setStatusFilter] = useState("");

  // Modal xem chi tiết
  const [openModal, setOpenModal] = useState(false);
  const [selectedTask, setSelectedTask] = useState(null);

  // Modal tạo task đầy đủ
  const [openAddModal, setOpenAddModal] = useState(false);
  const [form, setForm] = useState({
    title: "",
    description: "",
    deadline: "",
    priority: "Low",
    tags: [],
    subtasks: [],
    subtaskInput: "",
    tagInput: "",
  });

  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user"));
  const token = localStorage.getItem("token");
  const columns = ["To do", "Doing", "Done"];
  const colRefs = { "To do": useRef(null), Doing: useRef(null), Done: useRef(null) };

  useEffect(() => {
    const fetchTasks = async () => {
      try {
        const url = statusFilter ? `/tasks?status=${encodeURIComponent(statusFilter)}` : `/tasks`;
        const res = await api.get(url, { headers: { Authorization: `Bearer ${token}` } });
        const data = Array.isArray(res.data) ? res.data : res.data.tasks || [];
        const userTasks = data.filter((t) => String(t.userId) === String(user?._id));
        setTasks(userTasks);
      } catch (error) {
        console.error("Error fetching tasks:", error);
        setMessage("Failed to fetch tasks.");
      }
    };
    fetchTasks();
  }, [statusFilter, token, user?._id]);

  const handleDelete = async (id) => {
    await api.delete(`/tasks/${id}`, { headers: { Authorization: `Bearer ${token}` } });
    setTasks((prev) => prev.filter((t) => t._id !== id));
  };

  const handleEditClick = (task) => {
    setEditingTask(task._id);
    setEditTitle(task.title || "");
    setEditDescription(task.description || "");
    setEditStatus(task.status || "To do");
    setEditDeadline(task.deadline ? task.deadline.split("T")[0] : "");
    setEditPriority(task.priority || "Low");
    setEditTags(task.tags || []);
    setEditSubtasks(task.subtasks || []);
    setEditTagInput("");
    setEditSubtaskInput("");
  };

  const handleCancelEdit = () => {
    setEditingTask(null);
    setEditTitle("");
    setEditDescription("");
    setEditStatus("To do");
    setEditDeadline("");
    setEditPriority("Low");
    setEditTags([]);
    setEditSubtasks([]);
  };

  const handleUpdate = async (id) => {
  try {
    const payload = {
      title: editTitle,
      description: editDescription,
      status: editStatus,
      deadline: editDeadline ? new Date(editDeadline).toISOString() : null,
      priority: editPriority,
      tags: editTags,
      subtasks: editSubtasks, // gửi đầy đủ
    };
    await api.put(`/tasks/${id}`, payload, { headers: { Authorization: `Bearer ${token}` } });
    
    // Cập nhật trực tiếp trong state local để subtask mới hiện ngay
    setTasks((prev) => prev.map((t) => 
      t._id === id 
        ? { ...t, title: editTitle, description: editDescription, status: editStatus, deadline: editDeadline, priority: editPriority, tags: editTags, subtasks: editSubtasks }
        : t
    ));

    setEditingTask(null);
  } catch (err) {
    console.error("Update failed:", err);
    setMessage("Failed to update task.");
  }
};


  const handleMarkDone = async (id) => {
    const res = await api.put(`/tasks/${id}`, { status: "Done" }, { headers: { Authorization: `Bearer ${token}` } });
    const updated = res.data.updateTask || res.data.task;
    setTasks((prev) => prev.map((t) => (t._id === id ? { ...t, ...updated, status: "Done" } : t)));
  };

  const handleLogout = () => {
    localStorage.clear();
    navigate("/login");
  };

  const handleDragEnd = async (result) => {
    const { destination, draggableId } = result;
    if (!destination) return;
    const newStatus = destination.droppableId;
    await api.put(`/tasks/${draggableId}`, { status: newStatus }, { headers: { Authorization: `Bearer ${token}` } });
    setTasks((prev) => prev.map((t) => (t._id === draggableId ? { ...t, status: newStatus } : t)));
  };

  const handleOpenModal = (task) => {
    setSelectedTask(task);
    setOpenModal(true);
  };
  const handleCloseModal = () => {
    setOpenModal(false);
    setSelectedTask(null);
  };

  const handleAddFullTask = async () => {
    try {
      const { title, description, deadline, priority, tags, subtasks } = form;
      if (!title.trim()) return setMessage("Title is required.");
      const payload = {
        title,
        description,
        deadline: deadline ? new Date(deadline).toISOString() : null,
        priority,
        tags,
        subtasks: subtasks.map((t) => ({ title: t, done: false })),
      };
      const res = await api.post("/tasks", payload, { headers: { Authorization: `Bearer ${token}` } });
      const created = res.data?.task || res.data;
      setTasks((prev) => [created, ...prev]);
      setOpenAddModal(false);
      setForm({
        title: "",
        description: "",
        deadline: "",
        priority: "Low",
        tags: [],
        subtasks: [],
        subtaskInput: "",
        tagInput: "",
      });
      setMessage("Task added successfully!");
    } catch (err) {
      console.error("Error creating full task:", err);
      setMessage("Failed to create task.");
    }
  };

  const handleAddTag = () => {
    if (!form.tagInput.trim()) return;
    setForm((f) => ({ ...f, tags: [...f.tags, f.tagInput.trim()], tagInput: "" }));
  };
  const handleAddSubtask = () => {
    if (!form.subtaskInput.trim()) return;
    setForm((f) => ({ ...f, subtasks: [...f.subtasks, f.subtaskInput.trim()], subtaskInput: "" }));
  };
  const handleAddEditTag = () => {
    if (!editTagInput.trim()) return;
    setEditTags([...editTags, editTagInput.trim()]);
    setEditTagInput("");
  };
  const handleAddEditSubtask = () => {
    if (!editSubtaskInput.trim()) return;
    setEditSubtasks([...editSubtasks, { title: editSubtaskInput.trim(), done: false }]);
    setEditSubtaskInput("");
  };

  const renderTaskCard = (task) => (
    <Card
      sx={{ borderRadius: 2, boxShadow: 2, mb: 1, "&:hover": { boxShadow: 6 } }}
      onClick={(e) => {
        if (e.target.closest("button") || editingTask === task._id) return;
        handleOpenModal(task);
      }}
    >
      <CardContent>
        {editingTask === task._id ? (
          <>
            <TextField label="Title" value={editTitle} onChange={(e) => setEditTitle(e.target.value)} fullWidth sx={{ mb: 1 }} />
            <TextField label="Description" value={editDescription} onChange={(e) => setEditDescription(e.target.value)} fullWidth multiline rows={3} sx={{ mb: 1 }} />
            <TextField select label="Status" value={editStatus} onChange={(e) => setEditStatus(e.target.value)} fullWidth sx={{ mb: 1 }}>
              <MenuItem value="To do">To do</MenuItem>
              <MenuItem value="Doing">Doing</MenuItem>
              <MenuItem value="Done">Done</MenuItem>
            </TextField>
            <TextField label="Deadline" type="date" value={editDeadline} onChange={(e) => setEditDeadline(e.target.value)} fullWidth sx={{ mb: 1 }} InputLabelProps={{ shrink: true }} />
            <FormControl fullWidth sx={{ mb: 1 }}>
              <InputLabel>Priority</InputLabel>
              <Select value={editPriority} onChange={(e) => setEditPriority(e.target.value)} label="Priority">
                <MenuItem value="Low">Low</MenuItem>
                <MenuItem value="Medium">Medium</MenuItem>
                <MenuItem value="High">High</MenuItem>
              </Select>
            </FormControl>
            {/* Tags */}
            <Box sx={{ display: "flex", gap: 1, mb: 1 }}>
              <TextField label="Add Tag" value={editTagInput} onChange={(e) => setEditTagInput(e.target.value)} fullWidth />
              <Button onClick={handleAddEditTag}>+</Button>
            </Box>
            <Box sx={{ mb: 1 }}>
              {editTags.map((t, i) => (
                <Chip key={i} label={t} onDelete={() => setEditTags(editTags.filter((_, idx) => idx !== i))} sx={{ mr: 0.5 }} />
              ))}
            </Box>
            {/* Subtasks */}
            <Box sx={{ display: "flex", gap: 1, mb: 1 }}>
              <TextField label="Add Subtask" value={editSubtaskInput} onChange={(e) => setEditSubtaskInput(e.target.value)} fullWidth />
              <Button onClick={handleAddEditSubtask}>+</Button>
            </Box>
            <Box sx={{ mb: 1 }}>
              {editSubtasks.map((st, i) => (
                <Chip key={i} label={st.title} onDelete={() => setEditSubtasks(editSubtasks.filter((_, idx) => idx !== i))} sx={{ mr: 0.5 }} />
              ))}
            </Box>
          </>
        ) : (
          <>
            <Typography variant="h6">{task.title}</Typography>
            <Typography variant="body2" color="text.secondary">{task.description}</Typography>
            <Typography variant="caption" sx={{ color: "text.secondary" }}>Status: {task.status}</Typography>
            {task.subtasks?.length > 0 && (
              <Box sx={{ mt: 1 }}>
                {task.subtasks.map((st, i) => (
                  <Chip key={i} label={`${st.title}${st.done ? " ✅" : ""}`} size="small" sx={{ mr: 0.5, mb: 0.5 }} />
                ))}
              </Box>
            )}
          </>
        )}
      </CardContent>
      <CardActions>
        <Button size="small" color="error" onClick={(e) => { e.stopPropagation(); handleDelete(task._id); }}>Delete</Button>
        {task.status !== "Done" && editingTask !== task._id && (
          <Button size="small" color="success" onClick={(e) => { e.stopPropagation(); handleMarkDone(task._id); }}>Done</Button>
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
    <Box sx={{ backgroundColor: "#f4f6f8", minHeight: "100vh", width: "100vw", overflowX: "hidden" }}>
      <AppBar position="static">
        <Toolbar>
          <Typography variant="h6" sx={{ flexGrow: 1 }}>
            Task Manager
          </Typography>

          {/* Nút chuyển sang trang thống kê */}
          <Button color="inherit" onClick={() => navigate("/dashboard/stats")}>
            Dashboard Stats
          </Button>

          <Button color="inherit" onClick={handleLogout}>Logout</Button>
        </Toolbar>
      </AppBar>

      {/* Frame chứa 3 cột và nút + */}
      <Box sx={{ width: "100%", px: 2, py: 3, display: "flex", justifyContent: "center" }}>
        <Box sx={{ width: "95%", maxWidth: 1200 }}>
          {/* Nút + đặt trên frame */}
          <Box sx={{ display: "flex", justifyContent: "flex-end", mb: 2 }}>
            <Button variant="contained" startIcon={<AddIcon />} onClick={() => setOpenAddModal(true)}>
              Add Task
            </Button>
          </Box>

          <DragDropContext onDragEnd={handleDragEnd}>
            <Box sx={{ display: "flex", justifyContent: "space-between", gap: 2 }}>
              {columns.map((col) => (
                <Box key={col} ref={colRefs[col]} sx={{ flex: "1 1 0", minWidth: 0 }}>
                  <Droppable droppableId={col}>
                    {(provided) => (
                      <Paper
                        ref={provided.innerRef}
                        {...provided.droppableProps}
                        sx={{
                          p: 2,
                          borderRadius: 2,
                          backgroundColor: "#fafafa",
                          minHeight: "75vh",
                          boxShadow: 1,
                          display: "flex",
                          flexDirection: "column"
                        }}
                      >
                        <Typography variant="h6" align="center" sx={{ mb: 2 }}>{col}</Typography>
                        {tasks.filter((t) => t.status === col).map((task, index) => (
                          <Draggable key={task._id} draggableId={String(task._id)} index={index}>
                            {(provided2) => (
                              <Box ref={provided2.innerRef} {...provided2.draggableProps} {...provided2.dragHandleProps}>
                                {renderTaskCard(task)}
                              </Box>
                            )}
                          </Draggable>
                        ))}
                        {provided.placeholder}
                      </Paper>
                    )}
                  </Droppable>
                </Box>
              ))}
            </Box>
          </DragDropContext>
        </Box>
      </Box>

      {/* Modal xem chi tiết */}
      <Modal open={openModal} onClose={handleCloseModal}>
        <Box sx={{ position: "absolute", top: "50%", left: "50%", transform: "translate(-50%, -50%)", bgcolor: "background.paper", p: 4, borderRadius: 2, width: 450 }}>
          {selectedTask && (
            <>
              <Typography variant="h5" sx={{ fontWeight: 600, mb: 2 }}>{selectedTask.title}</Typography>
              <Divider sx={{ mb: 2 }} />
              <Typography><strong>Description:</strong> {selectedTask.description}</Typography>
              <Typography><strong>Status:</strong> {selectedTask.status}</Typography>
              <Typography><strong>Priority:</strong> {selectedTask.priority}</Typography>
              <Typography><strong>Deadline:</strong> {selectedTask.deadline ? new Date(selectedTask.deadline).toLocaleString() : "N/A"}</Typography>
              {selectedTask.subtasks?.length > 0 && (
                <Box sx={{ mt: 1 }}>
                  <Typography><strong>Subtasks:</strong></Typography>
                  {selectedTask.subtasks.map((st, i) => (
                    <Chip key={i} label={`${st.title}${st.done ? " ✅" : ""}`} size="small" sx={{ mr: 0.5, mb: 0.5 }} />
                  ))}
                </Box>
              )}
              <Divider sx={{ my: 2 }} />
              <Button onClick={handleCloseModal}>Close</Button>
            </>
          )}
        </Box>
      </Modal>

      {/* Modal Add Full Task */}
      <Modal open={openAddModal} onClose={() => setOpenAddModal(false)}>
        <Box sx={{ position: "absolute", top: "50%", left: "50%", transform: "translate(-50%, -50%)", bgcolor: "background.paper", p: 4, borderRadius: 2, width: 480 }}>
          <Typography variant="h6" sx={{ mb: 2 }}>Add New Task</Typography>
          <TextField label="Title" fullWidth sx={{ mb: 2 }} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          <TextField label="Description" fullWidth multiline rows={3} sx={{ mb: 2 }} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          <TextField label="Deadline" type="date" fullWidth sx={{ mb: 2 }} InputLabelProps={{ shrink: true }} value={form.deadline} onChange={(e) => setForm({ ...form, deadline: e.target.value })} />
          <FormControl fullWidth sx={{ mb: 2 }}>
            <InputLabel>Priority</InputLabel>
            <Select value={form.priority} label="Priority" onChange={(e) => setForm({ ...form, priority: e.target.value })}>
              <MenuItem value="Low">Low</MenuItem>
              <MenuItem value="Medium">Medium</MenuItem>
              <MenuItem value="High">High</MenuItem>
            </Select>
          </FormControl>

          {/* Tags */}
          <Box sx={{ display: "flex", gap: 1, mb: 2 }}>
            <TextField label="Add Tag" value={form.tagInput} onChange={(e) => setForm({ ...form, tagInput: e.target.value })} fullWidth />
            <Button onClick={handleAddTag}>+</Button>
          </Box>
          <Box sx={{ mb: 2 }}>{form.tags.map((t, i) => <Chip key={i} label={t} onDelete={() => setForm((f) => ({ ...f, tags: f.tags.filter((_, idx) => idx !== i) }))} sx={{ mr: 0.5 }} />)}</Box>

          {/* Subtasks */}
          <Box sx={{ display: "flex", gap: 1, mb: 2 }}>
            <TextField label="Add Subtask" value={form.subtaskInput} onChange={(e) => setForm({ ...form, subtaskInput: e.target.value })} fullWidth />
            <Button onClick={handleAddSubtask}>+</Button>
          </Box>
          <Box sx={{ mb: 2 }}>{form.subtasks.map((t, i) => <Chip key={i} label={t} onDelete={() => setForm((f) => ({ ...f, subtasks: f.subtasks.filter((_, idx) => idx !== i) }))} sx={{ mr: 0.5 }} />)}</Box>

          <Box sx={{ display: "flex", justifyContent: "flex-end", gap: 2 }}>
            <Button onClick={() => setOpenAddModal(false)}>Cancel</Button>
            <Button variant="contained" onClick={handleAddFullTask}>Save</Button>
          </Box>
        </Box>
      </Modal>
    </Box>
  );
}

export default Dashboard;
