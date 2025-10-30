import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api";
import {
  Box,
  Button,
  TextField,
  Typography,
  Paper,
} from "@mui/material";

function Register() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [message, setMessage] = useState("");
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      setMessage(" Passwords do not match!");
      return;
    }

    try {
      await api.post("/users/register", { name, email, password });
      setMessage(" Registration successful! Redirecting to login...");
      setTimeout(() => navigate("/login"), 1500);
    } catch (error) {
      setMessage(" Registration failed. Try again.");
    }
  };

  return (
    <Box
      sx={{
        backgroundColor: "#f4f6f8",
        width: "100vw",
        height: "100vh",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        p: 2,
      }}
    >
      <Paper
        elevation={5}
        sx={{
          width: { xs: "90%", sm: "70%", md: "50%", lg: "40%" },
          maxWidth: "600px",
          padding: 5,
          borderRadius: 3,
          textAlign: "center",
          boxShadow: "0 6px 20px rgba(0,0,0,0.1)",
          backgroundColor: "#fff",
        }}
      >
        <Typography variant="h4" gutterBottom fontWeight={700}>
          Create Your Account
        </Typography>

        <Box component="form" onSubmit={handleSubmit} sx={{ mt: 3 }}>
          <TextField
            label="Name"
            fullWidth
            margin="normal"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <TextField
            label="Email"
            type="email"
            fullWidth
            margin="normal"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <TextField
            label="Password"
            type="password"
            fullWidth
            margin="normal"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <TextField
            label="Confirm Password"
            type="password"
            fullWidth
            margin="normal"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
          />

          <Button
            type="submit"
            variant="contained"
            color="primary"
            fullWidth
            sx={{
              mt: 3,
              py: 1.4,
              fontWeight: 600,
              fontSize: "1rem",
              textTransform: "none",
            }}
          >
            Register
          </Button>
        </Box>

        {message && (
          <Typography
            align="center"
            sx={{
              mt: 2,
              color: message.includes("OK") ? "green" : "red",
            }}
          >
            {message}
          </Typography>
        )}

        <Typography variant="body2" sx={{ mt: 3 }}>
          Already have an account?{" "}
          <Typography
            component="span"
            color="primary"
            sx={{ cursor: "pointer", fontWeight: 600 }}
            onClick={() => navigate("/login")}
          >
            Login here
          </Typography>
        </Typography>
      </Paper>
    </Box>
  );
}

export default Register;
