import { useState } from "react";
import Sidebar from "../components/Sidebar";
import axios from "axios";

function AddStudent() {
  const [name, setName] = useState("");
  const [enroll, setEnroll] = useState("");
  const [email, setEmail] = useState("");
  const token = localStorage.getItem("token");

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!name || !enroll || !email) {
      alert("Fill all fields");
      return;
    }

    try {
      await axios.post(
        "http://localhost:5000/api/students",
        { name, enroll, email },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      alert("Student added. Password is the enrollment number.");
      setName("");
      setEnroll("");
      setEmail("");
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || "Error adding student");
    }
  };

  return (
    <div className="app">
      <Sidebar />
      <div className="main">
        <div className="topbar">Add Student</div>

        <form className="section" onSubmit={handleSubmit}>
          <input
            type="text"
            placeholder="Enter Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />

          <input
            type="text"
            placeholder="Enter Enrollment"
            value={enroll}
            onChange={(e) => setEnroll(e.target.value)}
          />

          <input
            type="email"
            placeholder="Enter Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

          <button type="submit">Add Student</button>
        </form>
      </div>
    </div>
  );
}

export default AddStudent;
