import { useEffect, useState } from "react";
import Sidebar from "../components/Sidebar";
import axios from "axios";

function StudentDashboard() {
  const [user, setUser] = useState(null);
  const [studentProfile, setStudentProfile] = useState(null);
  const [notices, setNotices] = useState([]);
  const token = localStorage.getItem("token");

  useEffect(() => {
    const currentUser = JSON.parse(localStorage.getItem("currentUser"));
    setUser(currentUser);
    loadStudentProfile();
    loadNotices();
  }, []);

  const loadStudentProfile = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/students/me", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      setStudentProfile(res.data);
    } catch (error) {
      console.error(error);
    }
  };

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

  return (
    <div className="app">
      <Sidebar />

      <div className="main">
        <div className="topbar">Student Dashboard</div>

        <div className="section">
          <h3>Student Profile</h3>

          {user ? (
            <div className="profile-box">
              <p><strong>Name:</strong> {studentProfile?.name || user.name}</p>
              <p><strong>Email:</strong> {user.email}</p>
              <p><strong>Enroll No:</strong> {studentProfile?.enroll || "Not assigned"}</p>
              <p><strong>Role:</strong> {user.role}</p>
              <p><strong>Branch:</strong> CSE</p>
            </div>
          ) : (
            <p>No student data found</p>
          )}
        </div>

        <div className="cards">
          <div className="card">Courses: 5</div>
          <div className="card">Marks: 78%</div>
          <div className="card">Notices: {notices.length}</div>
        </div>

        <div className="section">
          <h3>Attendance</h3>

          <div className="progress-container">
            <div className="progress-bar" style={{ width: "85%" }}>
              85%
            </div>
          </div>
        </div>

        <div className="section">
          <h3>Subjects</h3>

          <ul className="subject-list">
            <li>DBMS</li>
            <li>Operating System</li>
            <li>Computer Networks</li>
            <li>Web Technology</li>
            <li>DSA</li>
          </ul>
        </div>

        <div className="section">
          <h3>Latest Notices</h3>

          {notices.length === 0 ? (
            <p>No notices available</p>
          ) : (
            notices.map((n) => (
              <div key={n._id} className="notice-card">
                <h4>{n.subject}</h4>
                <p className="date">{n.date}</p>
                <p className="notice-text">{n.message}</p>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

export default StudentDashboard;
