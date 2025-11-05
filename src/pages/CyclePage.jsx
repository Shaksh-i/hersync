import React, { useEffect, useState } from "react";
import {
  Box,
  Typography,
  Button,
  Paper,
  TextField,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from "@mui/material";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ResponsiveContainer,
} from "recharts";
import { useNavigate } from "react-router-dom";
import Header from "../components/Header";

const CyclePage = () => {
  const navigate = useNavigate();
  const [cycles, setCycles] = useState([]);
  const [openDialog, setOpenDialog] = useState(false);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [notes, setNotes] = useState("");

  const [lastCycle, setLastCycle] = useState(null);
  const [expectedNext, setExpectedNext] = useState("");
  const [ovulation, setOvulation] = useState("");
  const [avgLength, setAvgLength] = useState(28);
  const [missed, setMissed] = useState(false);

  // ✅ Fetch existing cycles (temporarily mocked if backend unavailable)
  useEffect(() => {
    const fetchCycles = async () => {
      try {
        const token = localStorage.getItem("token");
        const res = await fetch("http://127.0.0.1:5000/api/cycles/", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (!res.ok) throw new Error("Failed to fetch cycles");
        const data = await res.json();
        if (data.length > 0) {
          setCycles(data);
          const last = data[data.length - 1];
          setLastCycle(last);

          // calculate expected next & ovulation
          const avg =
            data.length > 1
              ? Math.round(
                  data
                    .map((c, i) => {
                      if (i === 0) return 0;
                      const prev = new Date(data[i - 1].start_date);
                      const curr = new Date(c.start_date);
                      return (curr - prev) / (1000 * 60 * 60 * 24);
                    })
                    .slice(1)
                    .reduce((a, b) => a + b, 0) /
                    (data.length - 1)
                )
              : 28;
          setAvgLength(avg);

          const expected = new Date(last.start_date);
          expected.setDate(expected.getDate() + avg);
          setExpectedNext(expected.toISOString().split("T")[0]);

          const ovu = new Date(last.start_date);
          ovu.setDate(ovu.getDate() + 14);
          setOvulation(ovu.toISOString().split("T")[0]);

          // check if missed cycle
          if (new Date() > expected) setMissed(true);
        }
      } catch (err) {
        console.error(err);
        // mock data for UI preview
        const mock = [
          { id: 1, start_date: "2025-09-10", end_date: "2025-09-15" },
          { id: 2, start_date: "2025-10-10", end_date: "2025-10-15" },
        ];
        setCycles(mock);
        setLastCycle(mock[mock.length - 1]);
        setExpectedNext("2025-11-07");
        setOvulation("2025-10-24");
        setAvgLength(28);
      }
    };
    fetchCycles();
  }, []);

  // ✅ Add new cycle
  const handleAddCycle = async () => {
    if (!startDate || !endDate) {
      alert("Please fill both start and end dates!");
      return;
    }

    try {
      const token = localStorage.getItem("token");
      const res = await fetch("http://127.0.0.1:5000/api/cycles/", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          start_date: startDate,
          end_date: endDate,
          notes,
        }),
      });

      if (res.status === 401) {
        alert("Unauthorized. Please log in again.");
        navigate("/login");
        return;
      }

      if (!res.ok) throw new Error("Failed to add cycle");

      const newCycle = await res.json();
      setCycles((prev) => [...prev, newCycle]);
      setOpenDialog(false);
      setStartDate("");
      setEndDate("");
      setNotes("");
      alert("Cycle added successfully!");
    } catch (err) {
      console.error(err);
      alert("Error adding cycle log");
    }
  };

  return (
    <>
      <Header />
      <Box
        sx={{
          width: "100vw",
          minHeight: "100vh",
          bgcolor: "#fff",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          py: 4,
        }}
      >
        <Typography
          variant="h4"
          sx={{ mb: 3, fontWeight: "bold", color: "#ff7eb9" }}
        >
          Your Cycle Overview
        </Typography>

        {/* Summary Cards */}
        {lastCycle && (
          <Paper
            elevation={3}
            sx={{
              p: 3,
              width: "80%",
              mb: 4,
              bgcolor:
                new Date() >= new Date(lastCycle.start_date) &&
                new Date() <= new Date(lastCycle.end_date)
                  ? "#ffe6ef"
                  : "#f9f9f9",
            }}
          >
            <Typography variant="body1" sx={{ mb: 1 }}>
              <strong>Last Period:</strong> {lastCycle.start_date}
            </Typography>
            <Typography variant="body1" sx={{ mb: 1 }}>
              <strong>Expected Next Cycle:</strong> {expectedNext}
            </Typography>
            <Typography variant="body1" sx={{ mb: 1 }}>
              <strong>Predicted Ovulation:</strong> {ovulation}
            </Typography>
            <Typography variant="body1" sx={{ mb: 1 }}>
              <strong>Average Cycle Length:</strong> {avgLength} days
            </Typography>
            <Typography
              variant="body1"
              sx={{
                color: missed ? "red" : "green",
                fontWeight: "bold",
                mt: 1,
              }}
            >
              {missed
                ? "⚠️ You’ve missed your expected cycle. Add a reminder!"
                : "✅ Your cycle is on track."}
            </Typography>
          </Paper>
        )}

        {/* Chart */}
        <Paper elevation={3} sx={{ width: "80%", p: 3, mb: 4 }}>
          <Typography variant="h6" sx={{ mb: 2, color: "#333" }}>
            Cycle History
          </Typography>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={cycles}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="start_date" />
              <YAxis />
              <Tooltip />
              <Line
                type="monotone"
                dataKey="id"
                stroke="#ff7eb9"
                strokeWidth={3}
              />
            </LineChart>
          </ResponsiveContainer>
        </Paper>

        {/* Buttons */}
        <Box sx={{ display: "flex", gap: 2, mt: 2 }}>
          <Button
            variant="contained"
            sx={{
              backgroundColor: "#ff7eb9",
              color: "#fff",
              fontWeight: "bold",
              "&:hover": { backgroundColor: "#ff94c2" },
            }}
            onClick={() => setOpenDialog(true)}
          >
            ➕ Add Cycle
          </Button>

          {/* Show Symptoms only if currently on period */}
          {lastCycle &&
            new Date() >= new Date(lastCycle.start_date) &&
            new Date() <= new Date(lastCycle.end_date) && (
              <Button
                variant="outlined"
                sx={{
                  color: "#ff7eb9",
                  borderColor: "#ff7eb9",
                  fontWeight: "bold",
                  "&:hover": { backgroundColor: "#fff0f5" },
                }}
                onClick={() => navigate("/symptoms")}
              >
                🌸 Add Symptoms
              </Button>
            )}

          {/* Show Medication Reminder only if missed */}
          {missed && (
            <Button
              variant="outlined"
              sx={{
                color: "#ff7eb9",
                borderColor: "#ff7eb9",
                fontWeight: "bold",
                "&:hover": { backgroundColor: "#fff0f5" },
              }}
              onClick={() => navigate("/medication")}
            >
              💊 Medication Reminder
            </Button>
          )}

          <Button
            variant="outlined"
            sx={{
              color: "#ff7eb9",
              borderColor: "#ff7eb9",
              fontWeight: "bold",
              "&:hover": { backgroundColor: "#fff0f5" },
            }}
            onClick={() => navigate("/home")}
          >
            ← Back to Home
          </Button>
        </Box>

        {/* Add Cycle Dialog */}
        <Dialog open={openDialog} onClose={() => setOpenDialog(false)}>
          <DialogTitle sx={{ color: "#ff7eb9", fontWeight: "bold" }}>
            Add New Cycle Log
          </DialogTitle>
          <DialogContent>
            <TextField
              fullWidth
              label="Start Date"
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              sx={{ mt: 2 }}
              InputLabelProps={{ shrink: true }}
            />
            <TextField
              fullWidth
              label="End Date"
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              sx={{ mt: 2 }}
              InputLabelProps={{ shrink: true }}
            />
            <TextField
              fullWidth
              label="Notes (optional)"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              multiline
              rows={2}
              sx={{ mt: 2 }}
            />
          </DialogContent>
          <DialogActions>
            <Button
              onClick={() => setOpenDialog(false)}
              sx={{ color: "#ff7eb9", fontWeight: "bold" }}
            >
              Cancel
            </Button>
            <Button
              variant="contained"
              sx={{
                backgroundColor: "#ff7eb9",
                color: "#fff",
                fontWeight: "bold",
                "&:hover": { backgroundColor: "#ff94c2" },
              }}
              onClick={handleAddCycle}
            >
              Save
            </Button>
          </DialogActions>
        </Dialog>
      </Box>
    </>
  );
};

export default CyclePage;
