
const express = require("express");
const cors = require("cors");
const db = require("./db");

const app = express();

app.use(cors());
app.use(express.json());

// Display all grievances and filter them
app.get("/api/grievances", (req, res) => {
    let sql = "SELECT * FROM grievances WHERE 1=1";
    let values = [];

    if (req.query.status) {
        sql += " AND status = ?";
        values.push(req.query.status);
    }

    if (req.query.category) {
        sql += " AND category = ?";
        values.push(req.query.category);
    }

    sql += " ORDER BY id DESC";

    db.query(sql, values, (err, result) => {
        if (err) return res.status(500).send(err);
        res.json(result);
    });
});

// Add a new grievance
app.post("/api/grievances", (req, res) => {
    const { student_id, student_name, category, subject, description } = req.body;

    if (!student_id || !student_name || !category || !subject || !description) {
        return res.status(400).json({ message: "All fields are required" });
    }

    const sql = `INSERT INTO grievances
    (student_id, student_name, category, subject, description)
    VALUES (?, ?, ?, ?, ?)`;

    db.query(sql, [student_id, student_name, category, subject, description], (err, result) => {
        if (err) return res.status(500).send(err);
        res.status(201).json({ message: "Grievance submitted successfully", id: result.insertId });
    });
});

// Update grievance status
app.put("/api/grievances/:id", (req, res) => {
    const { status } = req.body;
    const allowed = ["Pending", "In Progress", "Resolved"];

    if (!allowed.includes(status)) {
        return res.status(400).json({ message: "Invalid status" });
    }

    db.query(
        "UPDATE grievances SET status = ? WHERE id = ?",
        [status, req.params.id],
        (err, result) => {
            if (err) return res.status(500).send(err);
            if (result.affectedRows === 0) {
                return res.status(404).json({ message: "Grievance not found" });
            }
            res.json({ message: "Status updated successfully" });
        }
    );
});

// Delete grievance
app.delete("/api/grievances/:id", (req, res) => {
    db.query(
        "DELETE FROM grievances WHERE id = ?",
        [req.params.id],
        (err, result) => {
            if (err) return res.status(500).send(err);
            if (result.affectedRows === 0) {
                return res.status(404).json({ message: "Grievance not found" });
            }
            res.json({ message: "Grievance deleted successfully" });
        }
    );
});

// Dashboard counts
app.get("/api/stats", (req, res) => {
    const sql = `
        SELECT
            COUNT(*) AS total,
            SUM(status = 'Pending') AS pending,
            SUM(status = 'Resolved') AS resolved
        FROM grievances
    `;

    db.query(sql, (err, result) => {
        if (err) return res.status(500).send(err);
        res.json(result[0]);
    });
});

// Start server
app.listen(process.env.PORT || 5000, () => {
    console.log("Server running on port 5000");
});
