import React, { useState } from 'react';
import axios from 'axios';
import"../Style/Login.css";
import { useNavigate } from 'react-router-dom';

const Login = ({ onClose }) => {
  const navigate = useNavigate(); 
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({
    name: "", 
    email: "",
    password: "", 
    phone: "",
    address: "",
    gender: "",
    birthday: ""
  });
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

 const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    const endpoint = isLogin ? "/login" : "/register";
    
    try {
      const res = await axios.post(`http://localhost:5000${endpoint}`, formData);
      
      if (isLogin) {
      
        localStorage.setItem("user", JSON.stringify(res.data));
        onClose();
        if (res.data.role === "admin") {
        alert("Welcome Admin: " + res.data.name);
        navigate("/admin-dashboard");
        } else {
         alert("Welcome back, " + res.data.name);
         navigate("/");
        }
        window.location.reload(); 
        
      } else {
        alert("Account created successfully! Please log in.");
        setIsLogin(true);
      }
    } catch (err) {
      setError(err.response?.data?.message || "Something went wrong.");
    }
};
  return (
    <div className="login-modal-wrapper">
    <div className="modal-overlay">
      <div className={`login-modal ${!isLogin ? "scrollable-modal" : ""}`}>
        <button className="close-btn" onClick={onClose}>&times;</button>
        
        <h3>{isLogin ? "Welcome to Tripto" : "Join Tripto"}</h3>
        <p className="subtitle">{isLogin ? "Log in to your account" : "Create a new account"}</p>
        
        <form onSubmit={handleSubmit}>
          {error && <p className="error-msg">{error}</p>}
          
        {/*Sign up */}
          {!isLogin && (
            <>
              <input type="text" name="name" placeholder="Full Name" onChange={handleChange} required />
              <input type="text" name="phone" placeholder="Phone Number" onChange={handleChange} required />
              <input type="text" name="address" placeholder="Address (City, Country)" onChange={handleChange} required />
              
              <select name="gender" className="gender-select" onChange={handleChange} required>
                <option value="">Select Gender</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
              </select>

              <div className="input-field-container"> 
  <label className="form-label-style">Birthday</label>
  <input 
    type="date" 
    name="birthday" 
    onChange={handleChange} 
    required 
    className="birthday-input"
  />
</div>
            </>
          )}
          
          <input type="email" name="email" placeholder="Email address" onChange={handleChange} required />
          <input type="password" name="password" placeholder="Password" onChange={handleChange} required />
          
          <button type="submit" className="continue-btn">
            {isLogin ? "Continue" : "Register"}
          </button>
        </form>

        <div className="divider-text">or</div>

        <p className="switch-text">
          {isLogin ? "Don't have an account?" : "Already have an account?"} 
          <span onClick={() => { setIsLogin(!isLogin); setError(""); }}>
            {isLogin ? " Sign Up" : " Log In"}
          </span>
        </p>

        <button className="social-btn google">Continue with Google</button>
      </div>
    </div>
    </div>
  );
};

export default Login;