import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const Register = () => {
    const [formData, setFormData] = useState({
        username: '',
        email: '',
        password: '',
        role: 'STUDENT', // Default role
    });
    
    // State for Admin Secret Key (will only be used if role is 'ADMIN')
    const [registrationKey, setRegistrationKey] = useState('');
    
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');
    const navigate = useNavigate();

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
        setMessage('');
        setError('');
        
        // Clear registrationKey if the role changes away from ADMIN
        if (e.target.name === 'role' && e.target.value !== 'ADMIN') {
            setRegistrationKey('');
        }
    };

    // Handler for the Admin Key input
    const handleKeyChange = (e) => {
        setRegistrationKey(e.target.value);
        setMessage('');
        setError('');
    };
    
    // We no longer need handleAdminToggle since we use the dropdown

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        // 1. Build the base payload
        let registrationPayload = {
            username: formData.username,
            email: formData.email,
            password: formData.password,
        };
        
        // 2. Conditionally add the role and the secret key
        if (formData.role === 'ADMIN') {
            // If registering as Admin, we send the key and explicitly set the role to "admin"
            registrationPayload.registrationKey = registrationKey;
            registrationPayload.role = ["admin"]; 
        } else {
            // For regular Student/Instructor registration
            registrationPayload.role = [formData.role.toLowerCase()];
            // Ensure no key is sent for regular roles
            registrationPayload.registrationKey = undefined; 
        }
        
        const API_URL = 'https://skillforge-backend-6jrp.onrender.com/api/auth/signup'; 

        try {
            const response = await axios.post(API_URL, registrationPayload); 
            setMessage(response.data.message || "Registration successful!");
            setError('');
            
            setTimeout(() => {
                navigate('/login');
            }, 2000);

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

    return (
        <div className="row justify-content-center">
            <div className="col-md-6">
                <h2 className="text-center mb-4">Create a New SkillForge Account</h2>
                
                {message && <div className="alert alert-success">{message}</div>}
                {error && <div className="alert alert-danger">{error}</div>}

                <form onSubmit={handleSubmit} className="border p-4 rounded shadow-sm">
                    
                    <div className="mb-3">
                        <label className="form-label">Username</label>
                        <input
                            type="text"
                            className="form-control"
                            name="username"
                            value={formData.username}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="mb-3">
                        <label className="form-label">Email address</label>
                        <input
                            type="email"
                            className="form-control"
                            name="email"
                            value={formData.email}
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
                            value={formData.password}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    {/* Role Selection Dropdown (Now includes Admin) */}
                    <div className="mb-3">
                        <label className="form-label">Select Role</label>
                        <select
                            className="form-select"
                            name="role"
                            value={formData.role}
                            onChange={handleChange}
                            required
                        >
                            <option value="STUDENT">Student</option>
                            <option value="INSTRUCTOR">Instructor</option>
                            <option value="ADMIN">Administrator</option> 
                        </select>
                    </div>

                    {/* --- ADMIN KEY FIELD (Conditional Rendering) --- */}
                    {formData.role === 'ADMIN' && (
                        <div className="mb-3 border border-warning p-3 rounded">
                            <h5 className="text-warning">⚠️ Administrator Access</h5>
                            <label className="form-label">Admin Secret Key</label>
                            <input
                                type="password"
                                className="form-control"
                                name="registrationKey"
                                value={registrationKey} 
                                onChange={handleKeyChange}
                                required // Key is required if the role is Admin
                            />
                            <div className="form-text">Enter the server's secret key to register as an Administrator.</div>
                        </div>
                    )}
                    {/* ----------------------------------------------------- */}


                    <button type="submit" className="btn btn-primary w-100">
                        Register
                    </button>
                </form>
                <p className="text-center mt-3">
                    Already have an account? <a href="/login">Login here</a>
                </p>
            </div>
        </div>
    );
};

export default Register;