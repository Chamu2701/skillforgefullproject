import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import QuizService from "../services/QuizService";
import axios from 'axios';

const AddQuiz = () => {
  const { courseId } = useParams();
  const navigate = useNavigate();
  
  const [title, setTitle] = useState("");
  const [questions, setQuestions] = useState([]);
  const [topic, setTopic] = useState("");
  const [difficulty, setDifficulty] = useState("Beginner");
  const [numQuestions, setNumQuestions] = useState(5); 

  const [loading, setLoading] = useState(false);
  const [shortLoading, setShortLoading] = useState(false);
  const [longLoading, setLongLoading] = useState(false); 

  const [students, setStudents] = useState([]);
  const [selectedStudents, setSelectedStudents] = useState([]);

  useEffect(() => {
    QuizService.checkQuizExists(courseId).then((res) => {
      if (res.data === true) {
        const confirmOverwrite = window.confirm(
          "You have already created a quiz for this course. Do you want to delete the existing one and create a new quiz?"
        );
        if (!confirmOverwrite) {
          navigate("/instructor-dashboard");
        }
      }
    });

    const user = JSON.parse(localStorage.getItem('user'));
    
    if (user && user.accessToken) {
        axios.get('https://skillforge-backend-6jrp.onrender.com/api/users/students', {
            headers: {
                Authorization: `Bearer ${user.accessToken}`
            }
        })
        .then(res => {
            setStudents(res.data);
        })
        .catch(err => {
            console.error("Error fetching students:", err);
            if(err.response?.status === 401) alert("Session expired. Please login again.");
        });
    }
  }, [courseId, navigate]);

  const toggleStudent = (id) => {
    setSelectedStudents(prev => 
        prev.includes(id) ? prev.filter(sid => sid !== id) : [...prev, id]
    );
  };

  const robustParseJSON = (rawString) => {
    try {
      if (!rawString || typeof rawString !== 'string') return rawString;
      const start = rawString.indexOf('[');
      const end = rawString.lastIndexOf(']') + 1;
      if (start === -1 || end === 0) throw new Error("No JSON array found");
      let jsonString = rawString.substring(start, end);
      jsonString = jsonString.replace(/[\u0000-\u001F\u007F-\u009F]/g, " ");
      return JSON.parse(jsonString);
    } catch (e) {
      console.error("JSON Parse Error:", e);
      throw e; 
    }
  };
  const handleGenerate = (type) => {
    if (!topic) return alert("Please enter a topic first!");
    
    // Maintain your existing loading states
    if (type === "mcq") setLoading(true);
    else if (type === "short") setShortLoading(true);
    else if (type === "long") setLongLoading(true);

    // FIXED: Correctly mapping the type to the specific QuizService method
    let request;
    if (type === "mcq") {
        request = QuizService.generateAIQuiz(topic, difficulty, numQuestions);
    } else if (type === "short") {
        request = QuizService.generateAIShort(topic, difficulty, numQuestions);
    } else {
        request = QuizService.generateAILong(topic, difficulty, numQuestions);
    }

    request
      .then(res => {
        let generatedData = [];
        const parsed = typeof res.data === 'string' ? robustParseJSON(res.data) : res.data;
        const rawList = Array.isArray(parsed) ? parsed : (parsed.questions || []);

        if (type === "mcq") {
            generatedData = rawList.map(q => ({
                questionText: q.questionText || q.question || "Generated Question",
                optionA: q.optionA || "", optionB: q.optionB || "", optionC: q.optionC || "", optionD: q.optionD || "",
                rightAnswer: (q.rightAnswer || "A").toUpperCase().charAt(0) 
            }));
        } else if (type === "short") {
            // SHORT: We ensure keywords are captured into rightAnswer
            generatedData = rawList.map(q => ({
                questionText: q.questionText || "Short Answer Question",
                optionA: null, optionB: null, optionC: null, optionD: null,
                // Check for keywords array or standard rightAnswer field from API
                rightAnswer: Array.isArray(q.keywords) ? q.keywords.join(", ") : (q.rightAnswer || q.keywords || "")
            }));
        } else if (type === "long") {
            generatedData = rawList.map(q => ({
                questionText: q.questionText || "Long Answer Question",
                optionA: null, optionB: null, optionC: null, optionD: null,
                rightAnswer: "" // Long answers remain empty for manual grading
            }));
        }
        
        // Appends to existing questions without removing them
        setQuestions(prev => [...prev, ...generatedData]);
        
        // Reset all loading states
        setLoading(false);
        setShortLoading(false);
        setLongLoading(false);
      })
      .catch(err => {
        console.error(`${type} Generation failed:`, err);
        setLoading(false);
        setShortLoading(false);
        setLongLoading(false);
        alert(`Failed to generate ${type} questions.`);
      });
  };

  const handleInputChange = (index, e) => {
    const newQuestions = [...questions];
    newQuestions[index][e.target.name] = e.target.value;
    setQuestions(newQuestions);
  };

  const addQuestionRow = () => {
    setQuestions([...questions, { questionText: "", optionA: "", optionB: "", optionC: "", optionD: "", rightAnswer: "A" }]);
  };

  // --- UPDATED SUBMIT HANDLER ---
  const handleSubmit = (e) => {
    e.preventDefault();

    // 1. Get the fresh token from the 'user' object
    const user = JSON.parse(localStorage.getItem('user'));
    const token = user?.accessToken; 

    // 2. Security Check: Validate token presence
    if (!token) {
        return alert("Session expired. Please log in again.");
    }

    if (!title) return alert("Please enter a quiz title.");

    if (selectedStudents.length === 0) {
        return alert("Please select at least one student to assign this quiz to!");
    }

    const payload = {
      title: title,
      course: { id: courseId },
      questions: questions,
      assignedStudentIds: selectedStudents 
    };

    // 3. Perform the API call using the QuizService
    QuizService.createQuiz(payload)
      .then(() => {
        alert("Quiz Saved and Assigned Successfully!");
        navigate("/dashboard/instructor/manage");
      })
      .catch(err => {
        console.error("Save Error:", err);
        // Handle 401 specifically to guide the user
        if (err.response && err.response.status === 401) {
            alert("Unauthorized (401): Please log out and back in to refresh your session.");
        } else {
            alert("Error saving quiz. Check console for details.");
        }
      });
  };

  return (
    <div className="container mt-4 pb-5">
      <h3>Manage Quiz for Course #{courseId}</h3>
      <hr />

      <div className="card p-4 shadow-sm border-0 mb-4 bg-light">
        <h5 className="mb-3">✨ Gemini AI Quick-Generate</h5>
        <div className="row g-3 align-items-center">
          <div className="col-md-4">
            <input 
                type="text" 
                className="form-control" 
                placeholder="Enter topic..." 
                value={topic} 
                onChange={(e) => setTopic(e.target.value)} 
            />
          </div>
          <div className="col-md-2">
            <select className="form-select" value={difficulty} onChange={(e) => setDifficulty(e.target.value)}>
              <option value="Beginner">Beginner</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Advanced">Advanced</option>
            </select>
          </div>

          <div className="col-md-1">
            <input 
              type="number" 
              className="form-control" 
              min="1" 
              max="20" 
              value={numQuestions} 
              onChange={(e) => setNumQuestions(e.target.value)}
              title="Number of questions"
            />
          </div>

          <div className="col-md-5 d-flex gap-2">
            <button type="button" className="btn btn-primary flex-fill" onClick={() => handleGenerate("mcq")} disabled={loading || shortLoading || longLoading}>
              {loading ? "Thinking..." : "Generate MCQs"}
            </button>
            <button type="button" className="btn btn-secondary flex-fill" onClick={() => handleGenerate("short")} disabled={loading || shortLoading || longLoading}>
              {shortLoading ? "Thinking..." : "Generate Short"}
            </button>
            <button type="button" className="btn btn-info text-white flex-fill" onClick={() => handleGenerate("long")} disabled={loading || shortLoading || longLoading}>
              {longLoading ? "Thinking..." : "Generate Long"}
            </button>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="mb-4">
          <label className="fw-bold">Quiz Title:</label>
          <input className="form-control" placeholder="Enter Quiz Title" value={title} onChange={e => setTitle(e.target.value)} required />
        </div>
        
        {questions.map((q, index) => (
          <div key={index} className="card p-3 mb-3 shadow-sm border-start border-primary border-4">
            <div className="d-flex justify-content-between">
                <h5>Question {index + 1}</h5>
                <button type="button" className="btn-close" onClick={() => setQuestions(questions.filter((_, i) => i !== index))}></button>
            </div>
            <input name="questionText" className="form-control mb-2" value={q.questionText} onChange={e => handleInputChange(index, e)} required />

            {(q.optionA === "" || q.optionA === null) && (q.optionB === "" || q.optionB === null) ? (
               <div className="alert alert-info py-2 mb-2">
                  {q.rightAnswer === "" || q.rightAnswer === undefined ? "Long Answer Mode (Manual Grading)" : "Short Answer Mode"}
               </div>
            ) : (
              <div className="row">
                <div className="col-6"><input name="optionA" className="form-control mb-2" placeholder="Option A" value={q.optionA || ""} onChange={e => handleInputChange(index, e)} required /></div>
                <div className="col-6"><input name="optionB" className="form-control mb-2" placeholder="Option B" value={q.optionB || ""} onChange={e => handleInputChange(index, e)} required /></div>
                <div className="col-6"><input name="optionC" className="form-control mb-2" placeholder="Option C" value={q.optionC || ""} onChange={e => handleInputChange(index, e)} required /></div>
                <div className="col-6"><input name="optionD" className="form-control mb-2" placeholder="Option D" value={q.optionD || ""} onChange={e => handleInputChange(index, e)} required /></div>
              </div>
            )}

            <div className="mt-2">
                <label className="me-2">
                    {(!q.optionA) ? (q.rightAnswer === "" ? "Manual Grade Note:" : "Keywords expected:") : "Correct Answer:"}
                </label>
                {(!q.optionA) ? (
                  <input 
                    name="rightAnswer" 
                    className="form-control d-inline-block w-75" 
                    placeholder={q.rightAnswer === "" ? "No keywords (Instructor will grade manually)" : "Enter keywords..."}
                    value={q.rightAnswer || ""} 
                    onChange={e => handleInputChange(index, e)} 
                  />
                ) : (
                  <select name="rightAnswer" className="form-select d-inline-block w-auto" value={q.rightAnswer} onChange={e => handleInputChange(index, e)}>
                      <option value="A">A</option><option value="B">B</option><option value="C">C</option><option value="D">D</option>
                  </select>
                )}
            </div>
          </div>
        ))}

        <div className="card p-4 shadow-sm border-0 mb-4 bg-white">
            <h5 className="mb-3">🎯 Assign to Specific Students</h5>
            <div className="row">
                {students.length > 0 ? students.map(student => (
                    <div key={student.id} className="col-md-4 mb-2">
                        <div 
                            className={`p-2 border rounded cursor-pointer d-flex align-items-center gap-2 ${selectedStudents.includes(student.id) ? 'bg-primary text-white' : 'bg-light'}`}
                            onClick={() => toggleStudent(student.id)}
                            style={{ cursor: 'pointer' }}
                        >
                            <input type="checkbox" checked={selectedStudents.includes(student.id)} readOnly />
                            <span>{student.username}</span>
                        </div>
                    </div>
                )) : <p className="text-muted">No students found or loading...</p>}
            </div>
            <small className="text-muted mt-2">Selected: {selectedStudents.length} students</small>
        </div>
        
        <div className="d-flex gap-2 mb-5">
            <button type="button" className="btn btn-outline-secondary" onClick={addQuestionRow}>+ Add Row Manually</button>
            <button type="submit" className="btn btn-success px-5">Publish & Assign Quiz</button>
        </div>
      </form>
    </div>
  );
};

export default AddQuiz;

//test