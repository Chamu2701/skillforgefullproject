
import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom'; // <-- use NavLink instead of Link
import AuthService from '../services/AuthService';
import 'bootstrap/dist/js/bootstrap.bundle.min.js'; // required for dropdowns
import '../pages/login.css'

const Header = () => {
    const user = AuthService.getCurrentUser();
    const navigate = useNavigate();

    const logOut = () => {
        AuthService.logout();
        navigate("/login");
        window.location.reload(); // Ensures the App state is refreshed
    };

    return (
        <nav className="navbar navbar-expand-lg navbar-dark bg-dark shadow">
            <div className="container">
                <NavLink className="navbar-brand fw-bold" to="/dashboard/instructor/manage">
                    🎓 EduPlatform
                </NavLink>
                
                <button className="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navbarNav">
                    <span className="navbar-toggler-icon"></span>
                </button>

                <div className="collapse navbar-collapse" id="navbarNav">
                    <ul className="navbar-nav me-auto mb-2 mb-lg-0">
                        {/* --- INSTRUCTOR LINKS --- */}
                        {user && user.roles.includes("ROLE_INSTRUCTOR") && (
                            <>
                                <li className="nav-item">
                                    <NavLink 
                                        className={({ isActive }) => 
                                            "nav-link text-warning" + (isActive ? " active fw-bold" : "")
                                        } 
                                        to="/dashboard/instructor/manage"
                                    >
                                        <i className="bi bi-gear-fill me-1"></i>Manage Courses
                                    </NavLink>
                                </li>
                                {/* <li className="nav-item">
                                    <NavLink 
                                        className={({ isActive }) => 
                                            "nav-link text-warning" + (isActive ? " active fw-bold" : "")
                                        } 
                                        to="/dashboard/instructor/students"
                                    >
                                        My Students
                                    </NavLink>
                                </li> */}
                                <li className="nav-item">
                                    <NavLink 
                                        className={({ isActive }) => 
                                            "nav-link text-warning" + (isActive ? " active fw-bold" : "")
                                        } 
                                        to="/instructor-analytics"
                                    >
                                        <i className="bi bi-bar-chart-fill me-1"></i>Analytics
                                    </NavLink>
                                </li>
                            </>
                        )}

                        {/* --- STUDENT LINKS --- */}
                        {user && user.roles.includes("ROLE_USER") && !user.roles.includes("ROLE_INSTRUCTOR") && (
                            <>
                                <li className="nav-item">
                                    <NavLink 
                                        className={({ isActive }) => 
                                            "nav-link" + (isActive ? " active fw-bold text-warning" : "")
                                        } 
                                        to="/dashboard/student"
                                    >
                                        My Learning
                                    </NavLink>
                                </li>

                                {/* ADDED ANALYTICS LINK FOR MODULE 6 */}
                                <li className="nav-item">
                                    <NavLink 
                                        className={({ isActive }) => 
                                            "nav-link" + (isActive ? " active fw-bold text-warning" : "")
                                        } 
                                        to="/student-analytics"
                                    >
                                        📊 Analytics
                                    </NavLink>
                                </li>

                                <li className="nav-item">
                                    <NavLink 
                                        className={({ isActive }) => 
                                            "nav-link" + (isActive ? " active fw-bold text-warning" : "")
                                        } 
                                        to="/my-report"
                                    >
                                        📜 My Report
                                    </NavLink>
                                </li>
                            </>
                        )}
                    </ul>

                    {/* --- RIGHT SIDE: AUTH BUTTONS --- */}
                    <div className="d-flex align-items-center">
                        {user ? (
                            <div className="dropdown">
                                <button className="btn btn-outline-light dropdown-toggle" type="button" data-bs-toggle="dropdown">
                                    <i className="bi bi-person-circle me-1"></i> {user.username}
                                </button>
                                <ul className="dropdown-menu dropdown-menu-end">
                                    <li className="dropdown-item-text small text-muted">
                                        Role: {user.roles[0].replace("ROLE_", "")}
                                    </li>
                                    <li><hr className="dropdown-divider" /></li>
                                    <li>
                                        <button className="dropdown-item text-danger" onClick={logOut}>
                                            <i className="bi bi-box-arrow-right me-2"></i>Logout
                                        </button>
                                    </li>
                                </ul>
                            </div>
                        ) : (
                            <div className="btn-group">
                                <NavLink to="/login" className="btn btn-header-login">Login</NavLink>
                                <NavLink to="/register" className="btn btn-header-register">Register</NavLink>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </nav>
    );
};

export default Header;