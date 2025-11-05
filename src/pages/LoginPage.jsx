import React, { useState } from "react";
import { Box, Typography, TextField, Button, Paper, Alert } from "@mui/material";
import { useNavigate } from "react-router-dom";

const LoginPage = () => {
  const navigate = useNavigate();
  const [identifier, setIdentifier] = useState(""); // username or email
  const [password, setPassword] = useState("");
  const [error, setError] = useState(""); // to show login errors

  const handleLogin = async () => {
    setError(""); // reset error

    // Check if both fields are filled
    if (!identifier || !password) {
      setError("Please enter both username/email and password!");
      return;
    }

    try {
      const response = await fetch("http://127.0.0.1:5000/api/login/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier, password }), // backend should accept 'identifier'
      });

      const data = await response.json();

      if (response.ok) {
        // Login successful
        if (data.access_token) localStorage.setItem("token", data.access_token);
        navigate("/home", { state: { fromSignup: false, userName: identifier } });
      } else {
        // If wrong username/email or password
        setError("Invalid username or password!");
      }
    } catch (err) {
      console.error("Login error:", err);
      setError("Something went wrong. Please try again.");
    }
  };

  return (
    <Box
      sx={{
        width: "100vw",
        height: "100vh",
        bgcolor: "#fff",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        flexDirection: "column",
      }}
    >
      <Typography
        variant="h5"
        sx={{ fontWeight: "bold", color: "#ff7eb9", mb: 2 }}
      >
        Period Tracker & Care App
      </Typography>

      <Paper
        elevation={3}
        sx={{
          bgcolor: "#ffe6f0",
          p: 4,
          borderRadius: 3,
          width: "320px",
          textAlign: "center",
        }}
      >
        <Typography variant="h6" sx={{ mb: 2, color: "#333", fontWeight: "bold" }}>
          Login
        </Typography>

        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        <TextField
          fullWidth
          label="Username or Email"
          variant="outlined"
          size="small"
          value={identifier}
          onChange={(e) => setIdentifier(e.target.value)}
          sx={{ mb: 2, bgcolor: "#fff", borderRadius: 1 }}
        />
        <TextField
          fullWidth
          label="Password"
          variant="outlined"
          type="password"
          size="small"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          sx={{ mb: 2, bgcolor: "#fff", borderRadius: 1 }}
        />

        <Button
          fullWidth
          variant="contained"
          sx={{
            backgroundColor: "#ff7eb9",
            color: "#fff",
            fontWeight: "bold",
            "&:hover": { backgroundColor: "#ff5ca8" },
            mb: 1,
          }}
          onClick={handleLogin}
        >
          Login
        </Button>

        <Button
          fullWidth
          variant="outlined"
          sx={{
            borderColor: "#ff7eb9",
            color: "#ff7eb9",
            fontWeight: "bold",
            "&:hover": { backgroundColor: "#fff0f7" },
          }}
          onClick={() => navigate("/")}
        >
          ← Back to Dashboard
        </Button>
      </Paper>
    </Box>
  );
};

export default LoginPage;
