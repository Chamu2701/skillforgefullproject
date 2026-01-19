import React from 'react';
import { useNavigate } from 'react-router-dom';
import AuthService from '../services/AuthService'; // Import the service

const AdminDashboard = () => {
    const user = AuthService.getCurrentUser();
    const navigate = useNavigate();

    const handleLogout = () => {
        AuthService.logout();
        navigate('/login'); // Redirect to login page after logout
    };

    return (
        <div className="container mt-5">
            <div className="d-flex justify-content-between align-items-center mb-4">
                <h2>⚙️ Admin Dashboard</h2>
                <button onClick={handleLogout} className="btn btn-outline-danger">
                    Logout
                </button>
            </div>
            <div className="alert alert-danger">
                Welcome, **{user?.username}**! You are the **Administrator**.
            </div>
            <div className="card p-4">
                <p>This area has full system control: managing users, roles, and global configurations.</p>
                <ul className="list-group list-group-flush">
                    <li className="list-group-item">Manage All Users</li>
                    <li className="list-group-item">System Health Check</li>
                    <li className="list-group-item">Configuration Settings</li>
                </ul>
            </div>
        </div>
    );
};

export default AdminDashboard;