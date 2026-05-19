import React, { useState, useEffect } from "react";
import axios from "axios";
import authHeader from "../services/AuthHeader";

const StudentManagement = () => {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Fetch the new student report endpoint
    axios.get("https://skillforge-backend-6jrp.onrender.com/api/users/student-reports", { headers: authHeader() })
      .then((res) => {
        setStudents(res.data);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Error fetching student reports", err);
        setLoading(false);
      });
  }, []);

  return (
    <div className="container mt-4">
      <h3>Manage Students</h3>
      <p className="text-muted">Real-time tracking of student quiz performance.</p>
      
      {loading ? (
        <p>Loading records...</p>
      ) : (
        <table className="table table-hover shadow-sm mt-3">
          <thead className="table-dark">
            <tr>
              <th>ID</th>
              <th>Student Name</th>
              <th>Email</th>
              <th>Current Performance</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {students.map((s) => (
              <tr key={s.id}>
                <td>{s.id}</td>
                <td>{s.username}</td>
                <td>{s.email}</td>
                <td>
                  <div className="d-flex align-items-center">
                    <span className="me-2 fw-bold">{s.performance}%</span>
                    <div className="progress w-100" style={{ height: "8px" }}>
                      <div 
                        className={`progress-bar ${s.performance > 70 ? 'bg-success' : s.performance > 40 ? 'bg-info' : 'bg-danger'}`} 
                        role="progressbar" 
                        style={{ width: `${s.performance}%` }}
                      ></div>
                    </div>
                  </div>
                </td>
                <td>
                  <span className={`badge ${s.performance > 0 ? 'bg-success' : 'bg-secondary'}`}>
                    {s.performance > 0 ? 'Active' : 'No Quizzes Taken'}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default StudentManagement;