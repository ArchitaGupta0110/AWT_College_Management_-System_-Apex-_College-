import { useState, useEffect } from "react";
import Sidebar from "../components/Sidebar";
import axios from "axios";

function AddNotice() {
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [notices, setNotices] = useState([]);
  const [editId, setEditId] = useState(null);
  const token = localStorage.getItem("token");

  useEffect(() => {
    loadNotices();
  }, []);

  const loadNotices = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/notices", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      setNotices(res.data);
    } catch (error) {
      console.error(error);
    }
  };

  const handleSubmit = async () => {
    if (!subject || !message) {
      alert("Fill all fields");
      return;
    }

    try {
      if (editId) {
        await axios.put(
          `http://localhost:5000/api/notices/${editId}`,
          { subject, message },
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );
        setEditId(null);
      } else {
        await axios.post(
          "http://localhost:5000/api/notices",
          { subject, message },
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );
      }

      setSubject("");
      setMessage("");
      loadNotices();
    } catch (error) {
      console.error(error);
      alert("Error saving notice");
    }
  };

  const handleDelete = async (id) => {
    try {
      await axios.delete(`http://localhost:5000/api/notices/${id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      loadNotices();
    } catch (error) {
      console.error(error);
      alert("Error deleting notice");
    }
  };

  const handleEdit = (notice) => {
    setSubject(notice.subject);
    setMessage(notice.message);
    setEditId(notice._id);
  };

  return (
    <div className="app">
      <Sidebar />
      <div className="main">
        <div className="topbar">📢 Notice Management</div>

        <div className="section">
          <h3>Create / Edit Notice</h3>

          <input
            type="text"
            placeholder="Enter Subject"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
          />

          <textarea
            className="textarea"
            placeholder="Write full notice here"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            rows="5"
          />

          <button onClick={handleSubmit}>
            {editId ? "Update Notice" : "Add Notice"}
          </button>
        </div>

        <div className="section">
          <h3>Notice History</h3>

          {notices.length === 0 ? (
            <p>No notices yet</p>
          ) : (
            notices.map((n) => (
              <div key={n._id} className="notice-card">
                <h4>{n.subject}</h4>
                <p className="notice-date">{n.date}</p>
                <p className="notice-msg">{n.message}</p>

                <div className="notice-actions">
                  <button onClick={() => handleEdit(n)}>Edit</button>
                  <button
                    className="delete-btn"
                    onClick={() => handleDelete(n._id)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

export default AddNotice;
