import React, { useState, useEffect } from "react";
import Login from "../pages/Login";
import "./Navbar.css";
import { Link } from "react-router-dom";
import {
  FaUser,
  FaCreditCard,
  FaSuitcase,
  FaHeart,
  FaStar,
  FaCog,
  FaSignOutAlt,
  FaTachometerAlt,
  FaHotel,
  FaUsers,
} from "react-icons/fa";

function Navbar() {
  const [showLogin, setShowLogin] = useState(false);
  const [user, setUser] = useState(null);

  useEffect(() => {
    const savedUser = localStorage.getItem("user");
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("user");
    setUser(null);
    window.location.reload();
  };

  return (
    <>
<nav className="navbar">
<div className="logo-container">
 <Link to="/">
  <img src="/logo.png" alt="tripto logo" className="logo-image" />
 </Link>
 </div>

  <div className="nav-actions">
  {user ? (
  <div className="user-menu-container">
  <div className="user-profile-trigger">
  <div className="user-avatar-initials">
  {user.name.charAt(0).toUpperCase()}
  </div>
  <span className="nav-username">{user.name}</span>
  </div>

  
  <div className="dropdown-menu">
  <div className="user-header">
  <strong>{user.name}</strong>
  <p>
  {user.role === "admin" ? "System Administrator": "Customer Operations"}
  </p>
  </div>
  <hr />
  <ul>
    {/*Admin */}
  {user.role === "admin" ? (<>
  <li>
   <Link to="/admin-dashboard" className="menu-link"><FaTachometerAlt /> Hotel</Link>
  </li>
  <li>
  <Link to="/Mybookings" className="menu-link"><FaHotel /> Manage room</Link>
 </li>
  <li>
  <Link to="/Manage" className="menu-link"><FaUsers /> Manage Users </Link>
  </li> </> ) : (<>
  <li>
  <Link to="/MyBookings" className="menu-link"><FaUser /> My Bookings</Link>
  </li>
  <li>
  <Link to="/payments" className="menu-link"><FaCreditCard /> Payment Account</Link>
  </li>
  <li>
  <Link to="/trips" className="menu-link"><FaSuitcase /> Trips </Link>
</li>
   <li>
  <Link to="/favorites" className="menu-link"><FaHeart /> Wish List</Link>
 </li>
 <li>
 <Link to="/reviews" className="menu-link"><FaStar /> My Reviews </Link>
    </li>
 </>
)}
<hr />
<li>
<Link to="/settings" className="menu-link"><FaCog /> Settings</Link>
   </li>
 <li className="logout-item" onClick={handleLogout}><FaSignOutAlt /> Log out
  </li>
  </ul>
 </div>
  </div>) : (
 <button className="login-btn" onClick={() => setShowLogin(true)}>
  Login
  </button>
  )}
   </div>
      </nav>
{showLogin && <Login onClose={() => setShowLogin(false)} />}
    </>
  );
}

export default Navbar;
