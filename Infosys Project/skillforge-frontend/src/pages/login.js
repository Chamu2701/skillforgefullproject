// src/pages/Login.js

import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import './login.css'

const Login = () => {
  const [credentials, setCredentials] = useState({
    username: '',
    password: '',
  });
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleChange = (e) => {
    setCredentials({ ...credentials, [e.target.name]: e.target.value });
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    const loginPayload = {
        username: credentials.username,
        password: credentials.password
    };

    // 1. Change endpoint from /login to /signin
    const API_URL = 'https://skillforge-backend-6jrp.onrender.com/api/auth/signin'; 

    try {
        const response = await axios.post(API_URL, loginPayload); 
        
        // --- NEW REDIRECTION LOGIC ---
        const user = response.data;
        const roles = user.roles;
        
        // Save user data (including roles) to localStorage
        localStorage.setItem('user', JSON.stringify(user));
        
        if (roles.includes('ROLE_ADMIN')) {
            navigate('/dashboard/admin');
        } else if (roles.includes('ROLE_INSTRUCTOR')) {
            navigate('/dashboard/instructor/manage');
        } else if (roles.includes('ROLE_STUDENT')) {
            navigate('/dashboard/student');
        } else {
            // Fallback if role is missing/unknown
            navigate('/');
        }

    } catch (err) {
            // Look for the message inside the object returned by the backend
            const errorData = err.response?.data;
            
            // Check if errorData is an object and has a 'message' property
            // Otherwise, check 'body', or default to a string.
            const errorMessage = 
                (typeof errorData === 'object' && errorData?.message) || 
                (typeof errorData === 'object' && errorData?.body) || 
                (typeof errorData === 'string' && errorData) || 
                'Registration failed.';

            setError(errorMessage);

        }

  };

  // return (
  //   <div className="row justify-content-center">
  //     <div className="col-md-5">
  //       <h2 className="text-center mb-4">Login to SkillForge</h2>

  //       {error && <div className="alert alert-danger">{error}</div>}
  //       {error && <div className="alert alert-danger">{error}</div>}
        
  //       <form onSubmit={handleSubmit} className="border p-4 rounded shadow-sm">
  //         <div className="mb-3">
  //           <label className="form-label">Username</label>
  //           <input
  //             type="text"
  //             className="form-control"
  //             name="username"
  //             value={credentials.username}
  //             onChange={handleChange}
  //             required
  //           />
  //         </div>

  //         <div className="mb-3">
  //           <label className="form-label">Password</label>
  //           <input
  //             type="password"
  //             className="form-control"
  //             name="password"
  //             value={credentials.password}
  //             onChange={handleChange}
  //             required
  //           />
  //         </div>

  //         <button type="submit" className="btn btn-success w-100">
  //           Login
  //         </button>
  //       </form>
  //       <p className="text-center mt-3">
  //           Don't have an account? <a href="/register">Register here</a>
  //       </p>
  //     </div>
  //   </div>
  // );
  return (
    <div className="login-container"> {/* Added wrapper */}
      <div className="col-md-5">
        <h2 className="login-header text-center mb-4">Login to SkillForge</h2>

        {error && <div className="alert alert-danger">{error}</div>}
        
        {/* Added .login-card class */}
        <form onSubmit={handleSubmit} className="login-card">
          <div className="mb-3">
            <label className="form-label">Username</label>
            <input
              type="text"
              className="form-control"
              name="username"
              placeholder="Enter your username"
              value={credentials.username}
              onChange={handleChange}
              required
            />
          </div>

          <div className="mb-3">
            <label className="form-label">Password</label>
            <input
              type="password"
              className="form-control"
              name="password"
              placeholder="Enter your password"
              value={credentials.password}
              onChange={handleChange}
              required
            />
          </div>

          {/* Changed class to btn-login */}
          <button type="submit" className="btn-login">
            Login
          </button>
        </form>
        
        {/* <p className="text-center mt-4 text-muted">
            Don't have an account? <a href="/register" className="register-link">Register here</a>
        </p> */}
      </div>
    </div>
  );
};

export default Login;