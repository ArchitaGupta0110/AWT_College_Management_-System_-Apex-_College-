import { useEffect, useState } from "react";
import Sidebar from "../components/Sidebar";
import axios from "axios";

function AdminDashboard() {
  const [students, setStudents] = useState([]);
  const [faculty, setFaculty] = useState([]);
  const [search, setSearch] = useState("");
  const [editStudent, setEditStudent] = useState(null);
  const [editFaculty, setEditFaculty] = useState(null);
  const token = localStorage.getItem("token");

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const studentRes = await axios.get("http://localhost:5000/api/students", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const facultyRes = await axios.get("http://localhost:5000/api/faculty", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setStudents(studentRes.data);
      setFaculty(facultyRes.data);
    } catch (error) {
      console.error(error);
    }
  };

  const filteredStudents = students.filter(
    (s) =>
      s.name.toLowerCase().includes(search.toLowerCase()) ||
      s.enroll.toString().includes(search) ||
      (s.email || "").toLowerCase().includes(search.toLowerCase())
  );

  const deleteStudent = async (id) => {
    try {
      await axios.delete(`http://localhost:5000/api/students/${id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      loadData();
    } catch (error) {
      console.error(error);
      alert("Error deleting student");
    }
  };

  const deleteFaculty = async (id) => {
    try {
      await axios.delete(`http://localhost:5000/api/faculty/${id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      loadData();
    } catch (error) {
      console.error(error);
      alert("Error deleting faculty");
    }
  };

  const saveStudentEdit = async () => {
    try {
      await axios.put(
        `http://localhost:5000/api/students/${editStudent._id}`,
        {
          name: editStudent.name,
          enroll: editStudent.enroll,
          email: editStudent.email,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      setEditStudent(null);
      loadData();
    } catch (error) {
      console.error(error);
      alert(error.response?.data?.message || "Error updating student");
    }
  };

  const saveFacultyEdit = async () => {
    try {
      await axios.put(
        `http://localhost:5000/api/faculty/${editFaculty._id}`,
        {
          name: editFaculty.name,
          subject: editFaculty.subject,
          salary: editFaculty.salary,
          email: editFaculty.email,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      setEditFaculty(null);
      loadData();
    } catch (error) {
      console.error(error);
      alert(error.response?.data?.message || "Error updating faculty");
    }
  };

  return (
    <div className="app">
      <Sidebar />
      <div className="main">
        <div className="topbar">Admin Dashboard</div>

        <div className="cards">
          <div className="card">Students: {students.length}</div>
          <div className="card">Faculty: {faculty.length}</div>
        </div>

        <div className="section">
          <input
            type="text"
            placeholder="Search student..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="section">
          <h3>Students</h3>

          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Enroll</th>
                <th>Email</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {filteredStudents.map((s) => (
                <tr key={s._id}>
                  <td>{s.name}</td>
                  <td>{s.enroll}</td>
                  <td>{s.email || "-"}</td>
                  <td className="actions">
                    <button
                      className="edit-btn"
                      onClick={() => setEditStudent(s)}
                    >
                      Edit
                    </button>

                    <button
                      className="delete-btn"
                      onClick={() => deleteStudent(s._id)}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="section">
          <h3>Faculty</h3>

          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Subject</th>
                <th>Salary</th>
                <th>Email</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {faculty.map((f) => (
                <tr key={f._id}>
                  <td>{f.name}</td>
                  <td>{f.subject}</td>
                  <td>{f.salary}</td>
                  <td>{f.email || "-"}</td>
                  <td className="actions">
                    <button
                      className="edit-btn"
                      onClick={() => setEditFaculty(f)}
                    >
                      Edit
                    </button>

                    <button
                      className="delete-btn"
                      onClick={() => deleteFaculty(f._id)}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {editStudent && (
          <div className="popup">
            <div className="popup-box">
              <h3>Edit Student</h3>

              <input
                value={editStudent.name}
                onChange={(e) =>
                  setEditStudent({ ...editStudent, name: e.target.value })
                }
              />

              <input
                value={editStudent.enroll}
                onChange={(e) =>
                  setEditStudent({ ...editStudent, enroll: e.target.value })
                }
              />

              <input
                value={editStudent.email || ""}
                onChange={(e) =>
                  setEditStudent({ ...editStudent, email: e.target.value })
                }
              />

              <button onClick={saveStudentEdit}>Save</button>
              <button onClick={() => setEditStudent(null)}>Cancel</button>
            </div>
          </div>
        )}

        {editFaculty && (
          <div className="popup">
            <div className="popup-box">
              <h3>Edit Faculty</h3>

              <input
                value={editFaculty.name}
                onChange={(e) =>
                  setEditFaculty({ ...editFaculty, name: e.target.value })
                }
              />

              <input
                value={editFaculty.subject}
                onChange={(e) =>
                  setEditFaculty({ ...editFaculty, subject: e.target.value })
                }
              />

              <input
                value={editFaculty.salary}
                onChange={(e) =>
                  setEditFaculty({ ...editFaculty, salary: e.target.value })
                }
              />

              <input
                value={editFaculty.email || ""}
                onChange={(e) =>
                  setEditFaculty({ ...editFaculty, email: e.target.value })
                }
              />

              <button onClick={saveFacultyEdit}>Save</button>
              <button onClick={() => setEditFaculty(null)}>Cancel</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default AdminDashboard;
