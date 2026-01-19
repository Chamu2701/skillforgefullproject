import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import AuthService from './services/AuthService';
import InstructorAnalytics from "./components/InstructorAnalytics";
import Header from './components/Header';
import ProtectedRoute from './components/ProtectedRoute';

import Login from './pages/login';
import Register from './pages/Register';
import StudentDashboard from './pages/StudentDashboard';
import InstructorDashboard from './pages/InstructorDashboard';
import AdminDashboard from './pages/AdminDashboard';
import CourseManagement from './pages/CourseManagement';
import StudentManagement from './pages/StudentManagement';
import AddQuiz from "./pages/AddQuiz";
import QuizPage from "./pages/QuizPage";
import StudentAnalytics from './components/StudentAnalytics';
// Import the new file

// Inside your <Routes> block:

 // Adjust the path if your file is in a different folder

function App() {
  const user = AuthService.getCurrentUser();

  const getHomeElement = () => {
    if (!user) return <Navigate to="/login" />;
    if (user.roles?.includes("ROLE_INSTRUCTOR")) return <Navigate to="/dashboard/instructor" />;
    if (user.roles?.includes("ROLE_ADMIN")) return <Navigate to="/dashboard/admin" />;
    return <Navigate to="/dashboard/student" />;
  };

  return (
    <Router>
      <Header />
      <div className="container mt-4">
        <Routes>
          <Route path="/" element={getHomeElement()} />
          <Route path="/login" element={user ? <Navigate to="/" /> : <Login />} />
          <Route path="/register" element={user ? <Navigate to="/" /> : <Register />} />

          {/* Student Routes - Matches ROLE_STUDENT in your Database */}
          <Route path="/dashboard/student" element={
            <ProtectedRoute requiredRole="ROLE_STUDENT"><StudentDashboard /></ProtectedRoute>
          } />
          <Route path="/take-quiz/:courseId" element={
            <ProtectedRoute requiredRole="ROLE_STUDENT"><QuizPage /></ProtectedRoute>
          } />
          <Route path="/student-analytics" element={
  <ProtectedRoute requiredRole="ROLE_STUDENT">
    <StudentAnalytics />
  </ProtectedRoute>
} />

          {/* Instructor Routes */}
          <Route path="/dashboard/instructor" element={
            <ProtectedRoute requiredRole="ROLE_INSTRUCTOR"><InstructorDashboard /></ProtectedRoute>
          } />
          <Route path="/dashboard/instructor/manage" element={
            <ProtectedRoute requiredRole="ROLE_INSTRUCTOR"><CourseManagement /></ProtectedRoute>
          } />
          <Route path="/dashboard/instructor/students" element={
            <ProtectedRoute requiredRole="ROLE_INSTRUCTOR"><StudentManagement /></ProtectedRoute>
          } />
          <Route path="/add-quiz/:courseId" element={
            <ProtectedRoute requiredRole="ROLE_INSTRUCTOR"><AddQuiz /></ProtectedRoute>
          } />

          <Route path="/dashboard/admin" element={
            <ProtectedRoute requiredRole="ROLE_ADMIN"><AdminDashboard /></ProtectedRoute>
          } />
          <Route path="/instructor-analytics" element={
  <ProtectedRoute requiredRole="ROLE_INSTRUCTOR">
    <InstructorAnalytics />
  </ProtectedRoute>
} />

          // Change 'ManageCourses' to 'CourseManagement' to match your import at the top
          {/* <Route path="/manage-courses" element={
            <ProtectedRoute requiredRole="ROLE_INSTRUCTOR">
              <CourseManagement />
            </ProtectedRoute>
          } /> */}
          <Route path="*" element={<div className="text-center mt-5"><h1>404</h1><p>Page Not Found</p></div>} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;