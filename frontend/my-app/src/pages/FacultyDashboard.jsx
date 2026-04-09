import { useEffect, useState } from "react";
import Sidebar from "../components/Sidebar";
import axios from "axios";

function FacultyDashboard() {
  const [students, setStudents] = useState([]);
  const [facultyProfile, setFacultyProfile] = useState(null);
  const [attendance, setAttendance] = useState({});
  const token = localStorage.getItem("token");

  useEffect(() => {
    loadStudents();
    loadFacultyProfile();

    const a = JSON.parse(localStorage.getItem("attendance")) || {};
    setAttendance(a);
  }, []);

  const loadStudents = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/students", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setStudents(res.data);
    } catch (error) {
      console.error("Error loading students:", error);
      alert("Unable to load students");
    }
  };

  const loadFacultyProfile = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/faculty/me", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      setFacultyProfile(res.data);
    } catch (error) {
      console.error("Error loading faculty profile:", error);
    }
  };

  const markAttendance = (enroll, status) => {
    const updated = { ...attendance, [enroll]: status };
    setAttendance(updated);
    localStorage.setItem("attendance", JSON.stringify(updated));
  };

  let present = 0;
  let absent = 0;

  Object.values(attendance).forEach((v) => {
    if (v === "Present") present++;
    else absent++;
  });

  const percent =
    students.length > 0 ? Math.round((present / students.length) * 100) : 0;

  return (
    <div className="app">
      <Sidebar />

      <div className="main">
        <div className="topbar">Faculty Dashboard</div>

        <div className="cards">
          <div className="card">Students: {students.length}</div>
          <div className="card">Present: {present}</div>
          <div className="card">Absent: {absent}</div>
          <div className="card">Attendance: {percent}%</div>
        </div>

        <div className="section">
          <h3>Faculty Profile</h3>
          {facultyProfile ? (
            <div className="profile-box">
              <p><strong>Name:</strong> {facultyProfile.name}</p>
              <p><strong>Email:</strong> {facultyProfile.email}</p>
              <p><strong>Subject:</strong> {facultyProfile.subject}</p>
              <p><strong>Salary:</strong> {facultyProfile.salary}</p>
            </div>
          ) : (
            <p>No faculty profile found</p>
          )}
        </div>

        <div className="section">
          <h3>Attendance Overview</h3>
          <div className="progress-container">
            <div className="progress-bar" style={{ width: percent + "%" }}>
              {percent}%
            </div>
          </div>
        </div>

        <div className="section">
          <h3>Manage Students</h3>

          {students.length === 0 ? (
            <p>No students added</p>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Enroll</th>
                  <th>Attendance</th>
                </tr>
              </thead>

              <tbody>
                {students.map((s) => (
                  <tr key={s._id}>
                    <td>{s.name}</td>
                    <td>{s.enroll}</td>

                    <td>
                      <label className="switch">
                        <input
                          type="checkbox"
                          checked={attendance[s.enroll] === "Present"}
                          onChange={(e) =>
                            markAttendance(
                              s.enroll,
                              e.target.checked ? "Present" : "Absent"
                            )
                          }
                        />
                        <span className="slider"></span>
                      </label>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}

export default FacultyDashboard;
