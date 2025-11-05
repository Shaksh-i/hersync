import React, { useState } from "react";
import {
  Box,
  Typography,
  Paper,
  Button,
  TextField,
  MenuItem,
} from "@mui/material";
import { useNavigate } from "react-router-dom";
import Header from "../components/Header";
import axios from "axios";

const SymptomPage = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    date: new Date().toISOString().split("T")[0],
    mood: "",
    cramps: "",
    flow: "",
    notes: "",
  });

  const handleChange = (field, value) => {
    setFormData({ ...formData, [field]: value });
  };

  const handleSubmit = async () => {
    try {
      const token = localStorage.getItem("token"); // assuming JWT stored
      await axios.post(
        "http://127.0.0.1:5000/api/symptoms/",
        { ...formData },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      alert("Symptom logged successfully!");
      navigate("/home");
    } catch (err) {
      console.error("Error submitting symptom:", err);
      alert("Failed to log symptom");
    }
  };

  return (
    <>
      <Header />
      <Box
        sx={{
          width: "100vw",
          minHeight: "100vh",
          bgcolor: "#f0f9f0",
          display: "flex",
          justifyContent: "center",
          alignItems: "flex-start", // aligns card slightly above center
          pt: 8, // padding top to move card down a bit
          px: 2,
        }}
      >
        <Paper
          elevation={6}
          sx={{
            bgcolor: "#ffffff",
            p: 6,
            borderRadius: 4,
            width: "95%",
            maxWidth: "600px", // reduced width for vertical layout
          }}
        >
          <Typography
            variant="h5"
            align="center"
            sx={{
              mb: 4,
              fontWeight: "bold",
              color: "#2e7d32",
              fontSize: "1.8rem",
            }}
          >
            Log Your Period Symptoms
          </Typography>

          {/* Form Fields */}
          <Box sx={{ display: "flex", flexDirection: "column", gap: 3 }}>
            {/* Date */}
            <TextField
              label="Date"
              type="date"
              fullWidth
              value={formData.date}
              onChange={(e) => handleChange("date", e.target.value)}
              InputLabelProps={{ shrink: true }}
            />

            {/* Mood */}
            <TextField
              select
              label="Mood"
              fullWidth
              value={formData.mood}
              onChange={(e) => handleChange("mood", e.target.value)}
            >
              {["Happy 😊", "Irritable 😤", "Sad 😢", "Anxious 😟", "Tired 😴"].map(
                (option) => (
                  <MenuItem key={option} value={option}>
                    {option}
                  </MenuItem>
                )
              )}
            </TextField>

            {/* Cramps */}
            <TextField
              select
              label="Cramps Intensity"
              fullWidth
              value={formData.cramps}
              onChange={(e) => handleChange("cramps", e.target.value)}
            >
              {["None", "Mild", "Moderate", "Severe"].map((option) => (
                <MenuItem key={option} value={option}>
                  {option}
                </MenuItem>
              ))}
            </TextField>

            {/* Flow */}
            <TextField
              select
              label="Flow Level"
              fullWidth
              value={formData.flow}
              onChange={(e) => handleChange("flow", e.target.value)}
            >
              {["Light", "Medium", "Heavy"].map((option) => (
                <MenuItem key={option} value={option}>
                  {option}
                </MenuItem>
              ))}
            </TextField>

            {/* Notes */}
            <TextField
              label="Additional Notes (optional)"
              multiline
              rows={4}
              fullWidth
              value={formData.notes}
              onChange={(e) => handleChange("notes", e.target.value)}
            />
          </Box>

          {/* Buttons */}
          <Box textAlign="center" sx={{ mt: 5 }}>
            <Button
              variant="contained"
              sx={{
                backgroundColor: "#7FB77E",
                color: "#fff",
                fontWeight: "bold",
                px: 5,
                py: 1.5,
                "&:hover": { backgroundColor: "#6fa86e" },
                mr: 3,
              }}
              onClick={handleSubmit}
            >
              Submit
            </Button>

            <Button
              variant="outlined"
              sx={{
                color: "#00b894",
                borderColor: "#00b894",
                fontWeight: "bold",
                px: 4,
                py: 1.5,
                "&:hover": { backgroundColor: "#eafff7" },
              }}
              onClick={() => navigate("/home")}
            >
              ← Back to Home
            </Button>
          </Box>
        </Paper>
      </Box>
    </>
  );
};

export default SymptomPage;
