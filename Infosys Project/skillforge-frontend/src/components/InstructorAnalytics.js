

import React, { useState, useEffect } from "react";
import axios from "axios";
import AuthService from "../services/AuthService";
import QuizService from "../services/QuizService"; // Added Service import

const InstructorAnalytics = () => {
  const [assignments, setAssignments] = useState([]);
  const [allResults, setAllResults] = useState([]); // Performance state
  const [searchTerm, setSearchTerm] = useState("");
  const [gradingId, setGradingId] = useState(null);
  const [gradeValue, setGradeValue] = useState(0);
  const [feedback, setFeedback] = useState("");
  
  const user = AuthService.getCurrentUser();

  // --- EXISTING ASSIGNMENT FETCH ---
  const fetchAssignments = () => {
    if (user && (user.roles.includes("ROLE_INSTRUCTOR") || user.roles.includes("ROLE_ADMIN"))) {
      axios
        .get("https://skillforge-backend-6jrp.onrender.com/api/quizzes/all-assignments", {
          headers: { Authorization: `Bearer ${user.accessToken}` },
        })
        .then((res) => setAssignments(res.data))
        .catch((err) => console.error("Error fetching analytics:", err));
    }
  };
  const fetchPerformanceResults = () => {
  // Pass the token if your service allows it, or use axios directly like assignments
    axios.get("https://skillforge-backend-6jrp.onrender.com/api/quizzes/performance-results", {
      headers: { Authorization: `Bearer ${user.accessToken}` },
    })
    .then((res) => {
      setAllResults(res.data);
    })
    .catch((err) => console.error("Error fetching performance results:", err));
  };

  useEffect(() => {
    fetchAssignments();
    fetchPerformanceResults();
  }, []);
  
  // ... (rest of your code)
  // --- EXISTING GRADING LOGIC ---
  const handleManualGrade = (assignmentId) => {
    const numericGrade = parseInt(gradeValue);

    // Validation Check
    if (numericGrade > 100 || numericGrade < 0) {
      alert("Score must be between 0 and 100.");
      return;
    }
    const payload = {
      assignmentId: assignmentId,
      grade: parseInt(gradeValue),
      feedback: feedback
    };

    axios.post("https://skillforge-backend-6jrp.onrender.com/api/quizzes/manual-grade", payload, { 
        headers: { Authorization: `Bearer ${user.accessToken}` } 
      })
      .then(response => {
        alert("Grade submitted successfully!");
        setGradingId(null); 
        setGradeValue(0);  
        setFeedback("");
        fetchAssignments(); 
        fetchPerformanceResults(); // Refresh performance as well
      })
      .catch(err => console.error("Grading failed", err));
  };
const getStatus = (score) => {
  if (score === 0 || score === null) 
    return { label: "Pending", class: "badge bg-secondary", color: "bg-secondary" };
  if (score >= 80) 
    return { label: "Strength", class: "badge bg-success", color: "bg-success" };
  if (score < 50) 
    return { label: "Weakness", class: "badge bg-danger", color: "bg-danger" };
    
  return { label: "Average", class: "badge bg-warning text-dark", color: "bg-warning" };
};
const totalStudents = [...new Set([
  ...assignments.map(asgn => asgn.student?.username),
  ...allResults.map(r => r.studentName)
])].filter(Boolean).length;

// Strengths and Weaknesses still come from graded results
const strengthsCount = allResults.filter(r => r.score >= 80).length;
const weaknessesCount = allResults.filter(r => r.score > 0 && r.score < 50).length;

  const filteredResults = allResults.filter(r => 
    r.studentName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    r.quizTitle.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="container mt-5 pb-5">
      <h2 className="fw-bold mb-4">👨‍🏫 Instructor Control Center</h2>

      {/* --- NEW SECTION: SUMMARY CARDS --- */}
      <div className="row mb-4">
        <div className="col-md-4">
          <div className="card border-0 shadow-sm bg-primary text-white p-3">
            <h6 className="text-uppercase small fw-bold">Active Students</h6>
            <h2 className="mb-0">{totalStudents}</h2>
          </div>
        </div>
      </div>

      {/* SECTION 1: EXISTING ASSIGNMENT ANALYTICS & GRADING */}
      <div className="card shadow-sm border-0 p-4 mb-5">
        <h3 className="mb-4 text-primary">📊 Assignment Analytics</h3>
        <p className="text-muted">Track completion and grade submitted subjective quizzes.</p>
        <hr />
        <div className="table-responsive">
          <table className="table table-hover mt-3">
            <thead className="table-light">
              <tr>
                <th>Student Name</th>
                <th>Quiz Title</th>
                <th>Course Name</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {assignments.length > 0 ? (
                assignments.map((asgn) => (
                  <tr key={asgn.id}>
                    <td><span className="fw-bold">{asgn.student?.username || "Unknown"}</span></td>
                    <td>{asgn.quiz?.title || "N/A"}</td>
                    <td>
                    <span className="badge bg-secondary">
                      {/* Check if course name exists in the nested objects */}
                      {asgn.quiz?.course?.name || asgn.quiz?.course?.title || `ID: ${asgn.quiz?.courseId}`}
                    </span>
                  </td>
                    <td>
                      <span className={`badge ${
                       asgn.status?.toUpperCase() === 'COMPLETED' ? 'bg-success' : 
                      asgn.status?.toUpperCase() === 'PENDING' ? 'bg-warning text-dark' : 
                       asgn.status?.toUpperCase() === 'AWAITING_GRADE' ? 'bg-info text-dark' : 
  'bg-secondary'}`}>
  {asgn.status ? asgn.status.toUpperCase() : "PENDING"}
</span>
                    </td> 
                    <td>
                        {asgn.status === "AWAITING_GRADE" && (
                          <button className="btn btn-primary btn-sm" onClick={() => setGradingId(asgn.id)}>Grade</button>
                        )}
                        {/* Inside the grading form block in your .map() loop */}
                        {gradingId === asgn.id && (
                          <div className="mt-2 p-3 border rounded bg-light shadow-sm" style={{ minWidth: '350px' }}>
                            
                            {/* --- FIX: USE longAnswerText --- */}
                            <div className="mb-3 p-2 bg-white border rounded">
                              <label className="small fw-bold text-primary">Student Answer:</label>
                              <div className="p-2 small text-dark bg-light-subtle rounded" style={{ whiteSpace: 'pre-wrap', maxHeight: '150px', overflowY: 'auto' }}>
                                {asgn.longAnswerText ? asgn.longAnswerText : <i className="text-muted">No text submitted by student.</i>}
                              </div>
                            </div>
                            {/* ----------------------------- */}

                            <label className="small fw-bold">Score:</label>
                            <input type="number" className="form-control form-control-sm mb-2" min="0" max="100" onChange={(e) => setGradeValue(e.target.value)} />
                            
                            <label className="small fw-bold">Feedback:</label>
                            <textarea className="form-control form-control-sm mb-2" onChange={(e) => setFeedback(e.target.value)} />
                            <div className="d-flex gap-2">
                              <button className="btn btn-success btn-sm flex-grow-1" onClick={() => handleManualGrade(asgn.id)}>Submit</button>
                              <button className="btn btn-secondary btn-sm" onClick={() => setGradingId(null)}>Cancel</button>
                            </div>
                          </div>
                        )}
                      </td>
                  </tr>
                ))
              ) : (
                <tr><td colSpan="5" className="text-center py-4">No assignments found.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* SECTION 2: NEW PERFORMANCE & STRENGTH/WEAKNESS REPORT (Module 6) */}
      <div className="card border-0 shadow-sm p-4">
        <div className="d-flex justify-content-between align-items-center mb-3">
          <div>
            <h3 className="fw-bold text-dark mb-1">📉 Student Performance Monitoring</h3>
            <p className="text-muted small">Identify student strengths and weaknesses topic-wise.</p>
          </div>
          <input 
            type="text" 
            className="form-control w-25 shadow-sm" 
            placeholder="Search student or topic..." 
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <div className="table-responsive">
          <table className="table table-hover align-middle">
            <thead className="table-light">
              <tr>
                <th>Student Name</th>
                <th>Topic/Quiz</th>
                <th>Score</th>
                <th>Status (S/W)</th>
                <th>Last Attempt</th>
              </tr>
            </thead>
            <tbody>
              {/* Add the opening brace here */}
              {filteredResults.length > 0 ? (
                filteredResults.map((res, index) => (
                  <tr key={index}>
                    <td className="fw-bold">{res.studentName || "N/A"}</td>
                    <td>{res.quizTitle || "N/A"}</td>
                    <td>
                    <div className="d-flex align-items-center">
                      <span className="me-2 fw-bold">{res.score || 0}%</span>
                      <div className="progress w-50" style={{ height: "8px", backgroundColor: "#e9ecef" }}>
                        <div 
                          className={`progress-bar ${getStatus(res.score).color}`} // Use .color instead of .class
                          role="progressbar"
                          style={{ width: `${Math.min(res.score || 0, 100)}%` }} // Ensures bar doesn't exceed 100%
                          aria-valuenow={res.score || 0}
                          aria-valuemin="0"
                          aria-valuemax="100"
                        ></div>
                      </div>
                    </div>
                  </td>
                    <td>
                      <span className={getStatus(res.score).class}>
                        {getStatus(res.score).label}
                      </span>
                    </td>
                    <td className="text-muted small">
                      {res.dateSubmitted ? new Date(res.dateSubmitted).toLocaleDateString() : "N/A"}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5" className="text-center py-4">
                    No performance data available. Check Console.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default InstructorAnalytics;