import React, { useState } from "react";
import {
  Box,
  Typography,
  TextField,
  Button,
  Paper,
  MenuItem,
} from "@mui/material";
import { useNavigate } from "react-router-dom";

const SignupPage = () => {
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [lastPeriod, setLastPeriod] = useState("");
  const [cycleLength, setCycleLength] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSignup = async () => {
    if (!username || !email || !password || !lastPeriod || !cycleLength) {
      alert("Please fill all fields before signing up!");
      return;
    }

    setLoading(true);
    try {
      const response = await fetch("http://127.0.0.1:5000/api/auth/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          username,
          email,
          password,
          last_period: lastPeriod,
          cycle_length: parseInt(cycleLength),
        }),
      });

      if (response.ok) {
        const data = await response.json();
        alert("Signup successful! You can now log in.");
        navigate("/"); // go back to login page
      } else {
        const errorData = await response.json();
        alert(errorData.msg || "Signup failed. Try again!");
      }
    } catch (error) {
      console.error("Signup Error:", error);
      alert("Server error. Please try again later.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box
      sx={{
        width: "100vw",
        height: "100vh",
        bgcolor: "#e0fff3",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        flexDirection: "column",
      }}
    >
      {/* App Name */}
      <Typography
        variant="h5"
        sx={{ fontWeight: "bold", color: "#00b894", mb: 2 }}
      >
        Period Tracker & Care App
      </Typography>

      {/* Signup Box */}
      <Paper
        elevation={3}
        sx={{
          bgcolor: "#fff",
          p: 4,
          borderRadius: 3,
          width: "340px",
          textAlign: "center",
        }}
      >
        <Typography
          variant="h6"
          sx={{ mb: 2, color: "#333", fontWeight: "bold" }}
        >
          Create Account
        </Typography>

        <TextField
          fullWidth
          label="Username"
          variant="outlined"
          size="small"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          sx={{ mb: 2 }}
        />

        <TextField
          fullWidth
          label="Email"
          variant="outlined"
          size="small"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          sx={{ mb: 2 }}
        />

        <TextField
          fullWidth
          label="Password"
          variant="outlined"
          type="password"
          size="small"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          sx={{ mb: 2 }}
        />

        <TextField
          fullWidth
          label="Last Period Start Date"
          type="date"
          variant="outlined"
          size="small"
          value={lastPeriod}
          onChange={(e) => setLastPeriod(e.target.value)}
          sx={{ mb: 2 }}
          InputLabelProps={{ shrink: true }}
        />

        <TextField
          fullWidth
          select
          label="Average Cycle Length (days)"
          variant="outlined"
          size="small"
          value={cycleLength}
          onChange={(e) => setCycleLength(e.target.value)}
          sx={{ mb: 2 }}
        >
          {[24, 25, 26, 27, 28, 29, 30, 31, 32].map((day) => (
            <MenuItem key={day} value={day}>
              {day} days
            </MenuItem>
          ))}
        </TextField>

        <Button
          fullWidth
          variant="contained"
          sx={{
            backgroundColor: "#00b894",
            color: "#fff",
            fontWeight: "bold",
            "&:hover": { backgroundColor: "#00a07e" },
            mb: 1,
          }}
          onClick={handleSignup}
          disabled={loading}
        >
          {loading ? "Signing up..." : "Sign Up"}
        </Button>

        <Button
          fullWidth
          variant="outlined"
          sx={{
            borderColor: "#00b894",
            color: "#00b894",
            fontWeight: "bold",
            "&:hover": { backgroundColor: "#eafff7" },
          }}
          onClick={() => navigate("/")}
        >
          ← Back to Login
        </Button>
      </Paper>
    </Box>
  );
};

export default SignupPage;
