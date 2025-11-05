import React, { useEffect, useState } from "react";
import { Box, Typography, Button, Paper } from "@mui/material";
import { useNavigate, useLocation } from "react-router-dom";
import Header from "../components/Header";

const HomePage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const fromSignup = location.state?.fromSignup;
  const userName = location.state?.userName || "User";
  const token = localStorage.getItem("token");

  const [currentCycle, setCurrentCycle] = useState(null);
  const [cycles, setCycles] = useState([]);
  const [recentSymptoms, setRecentSymptoms] = useState([]);

  useEffect(() => {
    // Get current cycle
    fetch("http://127.0.0.1:5000/api/cycles/latest", {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => res.json())
      .then((data) => setCurrentCycle(data))
      .catch((err) => console.error(err));

    // Get all cycles
    fetch("http://127.0.0.1:5000/api/cycles/", {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => res.json())
      .then((data) => setCycles(data))
      .catch((err) => console.error(err));

    // Get recent symptoms (if any)
    fetch("http://127.0.0.1:5000/api/symptoms/recent", {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => res.json())
      .then((data) => setRecentSymptoms(data))
      .catch((err) => console.error(err));
  }, [token]);

  return (
    <Box
      sx={{
        width: "100vw",
        height: "100vh",
        bgcolor: "#fff",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
      }}
    >
      <Header />

      <Box
        sx={{
          flex: 1,
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          width: "100%",
          overflowY: "auto",
          py: 3,
        }}
      >
        <Paper
          elevation={4}
          sx={{
            p: 5,
            textAlign: "center",
            borderRadius: "20px",
            width: "90%",
            maxWidth: "600px",
          }}
        >
          {/* Welcome */}
          <Typography variant="h4" sx={{ mb: 2, fontWeight: "bold", color: "#ff7eb9" }}>
            Hi, {userName}! 👋
          </Typography>

          <Typography variant="body1" sx={{ mb: 4, color: "#555" }}>
            {fromSignup
              ? "Your account is ready 🎉 Let’s get started!"
              : "Welcome back! Here’s an overview of your cycles and symptoms."}
          </Typography>

          {/* Current Cycle */}
          {currentCycle && (
            <Paper sx={{ p: 2, mb: 3, borderRadius: 2, bgcolor: "#f3f6f4" }}>
              <Typography variant="h6" sx={{ fontWeight: "bold", color: "#2e7d32" }}>
                Current Cycle
              </Typography>
              <Typography>Start Date: <strong>{currentCycle.start_date}</strong></Typography>
              <Typography>End Date: <strong>{currentCycle.end_date || "Ongoing"}</strong></Typography>
            </Paper>
          )}

          {/* Quick Actions */}
          <Box sx={{ display: "flex", flexDirection: "column", gap: 2, mb: 3 }}>
            <Button
              variant="contained"
              sx={{ backgroundColor: "#ff7eb9", fontWeight: "bold", "&:hover": { backgroundColor: "#ff94c2" } }}
              onClick={() => navigate("/symptom", { state: { isNewUser: fromSignup } })}
            >
              Log Symptoms
            </Button>

            {currentCycle && new Date(currentCycle.end_date) < new Date() && (
              <Button
                variant="contained"
                sx={{ backgroundColor: "#ff7eb9", fontWeight: "bold", "&:hover": { backgroundColor: "#ff94c2" } }}
                onClick={() => navigate("/medication-reminder")}
              >
                Medication Reminder
              </Button>
            )}

            <Button
              variant="contained"
              sx={{ backgroundColor: "#ff7eb9", fontWeight: "bold", "&:hover": { backgroundColor: "#ff94c2" } }}
              onClick={() => navigate("/cycle")}
            >
              View Cycle History
            </Button>
          </Box>

          {/* Show only cycles and symptoms as cards without headers */}
          {cycles.map((cycle) => (
            <Paper key={cycle.id} sx={{ p: 2, mb: 2, borderRadius: 2, bgcolor: "#f9f9f9" }}>
              <Typography>
                Start: <strong>{cycle.start_date}</strong> | End: <strong>{cycle.end_date || "Ongoing"}</strong>
              </Typography>
              {cycle.notes && <Typography>Notes: {cycle.notes}</Typography>}
            </Paper>
          ))}

          {recentSymptoms.map((sym) => (
            <Paper key={sym.id} sx={{ p: 2, mb: 2, borderRadius: 2, bgcolor: "#f9f9f9" }}>
              <Typography>Date: <strong>{sym.date}</strong></Typography>
              <Typography>Mood: {sym.mood}</Typography>
              <Typography>Cramps: {sym.cramps}</Typography>
              <Typography>Flow: {sym.flow}</Typography>
              {sym.notes && <Typography>Notes: {sym.notes}</Typography>}
            </Paper>
          ))}
        </Paper>
      </Box>
    </Box>
  );
};

export default HomePage;
