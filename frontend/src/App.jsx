
import { useEffect, useState } from "react";
import axios from "axios";
import "./App.css";

const API = "http://localhost:5000/api";

function App() {
  const [grievances, setGrievances] = useState([]);
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    resolved: 0
  });

  const [form, setForm] = useState({
    student_id: "",
    student_name: "",
    category: "",
    subject: "",
    description: ""
  });

  const [statusFilter, setStatusFilter] = useState("All");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [message, setMessage] = useState("");

  const loadGrievances = async () => {
    try {
      const response = await axios.get(`${API}/grievances`);
      setGrievances(response.data);
    } catch (error) {
      setMessage("Unable to load grievances. Check the backend.");
    }
  };

  const loadStats = async () => {
    try {
      const response = await axios.get(`${API}/stats`);
      setStats(response.data);
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    loadGrievances();
    loadStats();
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      await axios.post(`${API}/grievances`, form);

      setMessage("Grievance submitted successfully!");
      setForm({
        student_id: "",
        student_name: "",
        category: "",
        subject: "",
        description: ""
      });

      loadGrievances();
      loadStats();
    } catch (error) {
      setMessage("Unable to submit grievance.");
    }
  };

  const updateStatus = async (id, status) => {
    try {
      await axios.put(`${API}/grievances/${id}`, { status });
      setMessage("Status updated successfully!");
      loadGrievances();
      loadStats();
    } catch (error) {
      setMessage("Unable to update status.");
    }
  };

  const deleteGrievance = async (id) => {
    if (!window.confirm("Are you sure you want to delete this grievance?")) {
      return;
    }

    try {
      await axios.delete(`${API}/grievances/${id}`);
      setMessage("Grievance deleted successfully!");
      loadGrievances();
      loadStats();
    } catch (error) {
      setMessage("Unable to delete grievance.");
    }
  };

  const filteredGrievances = grievances.filter((g) => {
    const matchesStatus =
      statusFilter === "All" || g.status === statusFilter;

    const matchesCategory =
      categoryFilter === "All" || g.category === categoryFilter;

    return matchesStatus && matchesCategory;
  });

  return (
    <div className="app">
      <header className="header">
        <div>
          <h1>Student Grievance Portal</h1>
          <p>Submit and track your grievances easily</p>
        </div>
      </header>

      <main className="container">
        <section className="dashboard">
          <div className="stat-card">
            <h3>Total Grievances</h3>
            <p>{stats.total || 0}</p>
          </div>

          <div className="stat-card pending">
            <h3>Pending</h3>
            <p>{stats.pending || 0}</p>
          </div>

          <div className="stat-card resolved">
            <h3>Resolved</h3>
            <p>{stats.resolved || 0}</p>
          </div>
        </section>

        <section className="form-section">
          <h2>Submit a Grievance</h2>

          <form onSubmit={handleSubmit}>
            <div className="form-grid">
              <input
                type="text"
                name="student_id"
                placeholder="Student ID"
                value={form.student_id}
                onChange={handleChange}
                required
              />

              <input
                type="text"
                name="student_name"
                placeholder="Student Name"
                value={form.student_name}
                onChange={handleChange}
                required
              />

              <select
                name="category"
                value={form.category}
                onChange={handleChange}
                required
              >
                <option value="">Select Category</option>
                <option value="Academic">Academic</option>
                <option value="Infrastructure">Infrastructure</option>
                <option value="Hostel">Hostel</option>
                <option value="Library">Library</option>
                <option value="Other">Other</option>
              </select>

              <input
                type="text"
                name="subject"
                placeholder="Subject"
                value={form.subject}
                onChange={handleChange}
                required
              />
            </div>

            <textarea
              name="description"
              placeholder="Describe your grievance..."
              value={form.description}
              onChange={handleChange}
              required
            />

            <button type="submit" className="submit-btn">
              Submit Grievance
            </button>
          </form>

          {message && <p className="message">{message}</p>}
        </section>

        <section className="table-section">
          <h2>All Grievances</h2>

          <div className="filters">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="All">All Statuses</option>
              <option value="Pending">Pending</option>
              <option value="In Progress">In Progress</option>
              <option value="Resolved">Resolved</option>
            </select>

            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
            >
              <option value="All">All Categories</option>
              <option value="Academic">Academic</option>
              <option value="Infrastructure">Infrastructure</option>
              <option value="Hostel">Hostel</option>
              <option value="Library">Library</option>
              <option value="Other">Other</option>
            </select>
          </div>

          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Student ID</th>
                  <th>Name</th>
                  <th>Category</th>
                  <th>Subject</th>
                  <th>Description</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {filteredGrievances.map((g) => (
                  <tr key={g.id}>
                    <td>{g.id}</td>
                    <td>{g.student_id}</td>
                    <td>{g.student_name}</td>
                    <td>{g.category}</td>
                    <td>{g.subject}</td>
                    <td>{g.description}</td>

                    <td>
                      <select
                        value={g.status}
                        onChange={(e) =>
                          updateStatus(g.id, e.target.value)
                        }
                      >
                        <option value="Pending">Pending</option>
                        <option value="In Progress">In Progress</option>
                        <option value="Resolved">Resolved</option>
                      </select>
                    </td>

                    <td>
                      <button
                        className="delete-btn"
                        onClick={() => deleteGrievance(g.id)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}

                {filteredGrievances.length === 0 && (
                  <tr>
                    <td colSpan="8">No grievances found.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </div>
  );
}

export default App;
