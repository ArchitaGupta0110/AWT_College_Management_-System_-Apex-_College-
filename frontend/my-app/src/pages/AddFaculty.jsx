import { useState } from "react";
import Sidebar from "../components/Sidebar";
import axios from "axios";

function AddFaculty() {
  const [name, setName] = useState("");
  const [subject, setSubject] = useState("");
  const [salary, setSalary] = useState("");
  const [email, setEmail] = useState("");
  const token = localStorage.getItem("token");

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!name || !subject || !salary || !email) {
      alert("Fill all fields");
      return;
    }

    try {
      await axios.post(
        "http://localhost:5000/api/faculty",
        { name, subject, salary, email },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      alert("Faculty added. Default password is 1234.");
      setName("");
      setSubject("");
      setSalary("");
      setEmail("");
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || "Error adding faculty");
    }
  };

  return (
    <div className="app">
      <Sidebar />
      <div className="main">
        <div className="topbar">Add Faculty</div>

        <div className="section">
          <form onSubmit={handleSubmit}>
            <input
              placeholder="Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />

            <input
              placeholder="Subject"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
            />

            <input
              placeholder="Salary"
              value={salary}
              onChange={(e) => setSalary(e.target.value)}
            />

            <input
              type="email"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />

            <button type="submit">Add Faculty</button>
          </form>
        </div>
      </div>
    </div>
  );
}

export default AddFaculty;
