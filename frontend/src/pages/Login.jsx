// Login.jsx
import { useState } from "react";
import api from "../api";
import { useNavigate } from "react-router-dom";
import {
  Box,
  Button,
  TextField,
  Typography,
  Paper,
  Link,
} from "@mui/material";

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  // thêm status để xác định kiểu message rõ ràng
  const [status, setStatus] = useState(""); // "success" | "error" | ""
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post("/users/login", { email, password });

      localStorage.setItem("token", res.data.token);
      localStorage.setItem("user", JSON.stringify(res.data.user));

      // set message + status rõ ràng
      setMessage("Login successful! Redirecting...");
      setStatus("success");

      // redirect ngắn
      setTimeout(() => navigate("/dashboard"), 1000);
    } catch (error) {
      setMessage("Login failed. Please check your credentials.");
      setStatus("error");
    }
  };

  // helper để chọn màu dựa trên status hoặc nội dung message
  const messageColor = (() => {
    if (status === "success") return "green";
    if (status === "error") return "red";
    // fallback: nếu message chứa từ success (case-insensitive) -> green
    if (/success/i.test(message)) return "green";
    return "red";
  })();

  return (
    <Box
      sx={{
        backgroundColor: "#f4f6f8",
        minHeight: "100vh",
        width: "100vw",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        p: 2,
      }}
    >
      <Paper
        elevation={4}
        sx={{
          p: 5,
          borderRadius: 3,
          boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
          backgroundColor: "#fff",
          width: "100%",
          maxWidth: "420px",
        }}
      >
        <Typography
          variant="h5"
          align="center"
          gutterBottom
          sx={{ fontWeight: 600 }}
        >
          Task Manager Login
        </Typography>

        <Box component="form" onSubmit={handleSubmit} sx={{ mt: 2 }}>
          <TextField
            label="Email"
            fullWidth
            margin="normal"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <TextField
            label="Password"
            fullWidth
            margin="normal"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          <Button
            type="submit"
            variant="contained"
            color="primary"
            fullWidth
            sx={{
              mt: 3,
              py: 1.2,
              fontWeight: 600,
              textTransform: "none",
              fontSize: "1rem",
              transition: "0.3s",
              "&:hover": {
                transform: "translateY(-2px)",
                boxShadow: "0 6px 12px rgba(25, 118, 210, 0.3)",
              },
            }}
          >
            Login
          </Button>
        </Box>

        {message && (
          <Typography
            align="center"
            sx={{
              mt: 3,
              color: messageColor,
              fontWeight: 500,
            }}
          >
            {message}
          </Typography>
        )}

        {/* Link đăng ký */}
        <Box sx={{ mt: 3, textAlign: "center" }}>
          <Typography variant="body2" color="text.secondary">
            Don't have an account yet?{" "}
            <Link
              onClick={() => navigate("/register")}
              sx={{
                color: "#1976d2",
                fontWeight: 600,
                cursor: "pointer",
                textDecoration: "none",
                "&:hover": {
                  textDecoration: "underline",
                },
              }}
            >
              Sign up now
            </Link>
          </Typography>
        </Box>
      </Paper>
    </Box>
  );
}

export default Login;
