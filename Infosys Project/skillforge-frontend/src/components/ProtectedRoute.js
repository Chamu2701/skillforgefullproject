import React from 'react';
import { Navigate } from 'react-router-dom';
import AuthService from '../services/AuthService';

const ProtectedRoute = ({ children, requiredRole }) => {
    const user = AuthService.getCurrentUser();

    // 1. Check if user is logged in
    if (!user) {
        return <Navigate to="/login" replace />;
    }

    // 2. Check if a specific role is required and if the user has it
    if (requiredRole && !user.roles.includes(requiredRole)) {
        // Redirect to their appropriate dashboard if they try to access a forbidden area
        const target = user.roles.includes("ROLE_INSTRUCTOR") 
                       ? "/dashboard/instructor"
                       : "/dashboard/student";
        return <Navigate to={target} replace />;
    }

    return children;
};

export default ProtectedRoute;