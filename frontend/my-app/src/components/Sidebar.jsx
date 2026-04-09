import { Link, useNavigate } from "react-router-dom";

function Sidebar() {
  const navigate = useNavigate();
  const currentUser = JSON.parse(localStorage.getItem("currentUser"));

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("currentUser");
    navigate("/");
  };

  return (
    <div className="sidebar">
      <div className="logo">Apex College</div>

      {currentUser?.role === "admin" && (
        <>
          <Link to="/admin">Dashboard</Link>
          <Link to="/add-student">Add Student</Link>
          <Link to="/student">Student</Link>
          <Link to="/faculty">Faculty</Link>
          <Link to="/add-faculty">Add Faculty</Link>
          <Link to="/add-notice">Send Notice</Link>
        </>
      )}

      {currentUser?.role === "student" && (
        <Link to="/student">Dashboard</Link>
      )}

      {currentUser?.role === "faculty" && (
        <Link to="/faculty">Dashboard</Link>
      )}

      <button onClick={handleLogout}>Logout</button>
    </div>
  );
}

export default Sidebar;
