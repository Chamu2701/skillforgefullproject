import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import CourseService from '../services/CourseService';
import AuthService from '../services/AuthService';

const CourseManagement = () => {
    const user = AuthService.getCurrentUser();
    const [courses, setCourses] = useState([]);
    const [formData, setFormData] = useState({
        title: '', description: '', subject: '', 
        difficulty: 'Beginner', materialType: 'Video Link', contentUrl: ''
    });

    useEffect(() => { loadCourses(); }, []);

    const loadCourses = () => {
        CourseService.getInstructorCourses()
            .then(res => setCourses(res.data))
            .catch(err => console.error("Load error:", err));
    };

    // --- RESTORED: Video/PDF Preview Logic ---
    const getEmbedUrl = (url) => {
        if (!url) return "";
        if (url.includes("youtube.com/watch?v=")) return url.replace("watch?v=", "embed/");
        if (url.includes("youtu.be/")) return url.replace("youtu.be/", "www.youtube.com/embed/");
        return url;
    };

    const renderPreview = (course) => {
        if (course.materialType === "Video Link") {
            return (
                <div className="ratio ratio-16x9" style={{ maxWidth: "180px" }}>
                    <iframe src={getEmbedUrl(course.contentUrl)} title={course.title} allowFullScreen></iframe>
                </div>
            );
        }
        return (
            <a href={course.contentUrl} target="_blank" rel="noopener noreferrer" className="btn btn-sm btn-outline-primary">
                View Content
            </a>
        );
    };

    const handleInputChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        const payload = { ...formData, instructorId: user.id };
        CourseService.createCourse(payload).then(() => {
            alert("Content uploaded!");
            loadCourses();
            setFormData({ title: '', description: '', subject: '', difficulty: 'Beginner', materialType: 'Video Link', contentUrl: '' });
        });
    };

    const handleDelete = (id) => {
        if(window.confirm("Delete this content?")) {
            CourseService.deleteCourse(id).then(() => loadCourses());
        }
    };

    return (
        <div className="container mt-4">
            <h3> Instructor Dashboard</h3>
            <form onSubmit={handleSubmit} className="card p-4 mb-5 shadow-sm border-primary">
                <h5>Upload New Material</h5>
                <div className="row mt-3">
                    <div className="col-md-6 mb-3"><label>Title</label><input name="title" className="form-control" value={formData.title} onChange={handleInputChange} required /></div>
                    <div className="col-md-3 mb-3"><label>Subject</label><input name="subject" className="form-control" value={formData.subject} onChange={handleInputChange} required /></div>
                    <div className="col-md-3 mb-3">
                        <label>Difficulty</label>
                        <select name="difficulty" className="form-select" value={formData.difficulty} onChange={handleInputChange}>
                            <option>Beginner</option><option>Intermediate</option><option>Advanced</option>
                        </select>
                    </div>
                </div>
                <div className="mb-3"><label>Description</label><textarea name="description" className="form-control" rows="2" value={formData.description} onChange={handleInputChange} required></textarea></div>
                <div className="row">
                    <div className="col-md-4 mb-3">
                        <label>Type</label>
                        <select name="materialType" className="form-select" value={formData.materialType} onChange={handleInputChange}>
                            <option value="Video Link">Video Link</option><option value="PDF Link">PDF Link</option>
                        </select>
                    </div>
                    <div className="col-md-8 mb-3"><label>URL</label><input name="contentUrl" className="form-control" value={formData.contentUrl} onChange={handleInputChange} placeholder="https://..." required /></div>
                </div>
                <button type="submit" className="btn btn-primary w-100">Upload Content</button>
            </form>

            <h5>Your Uploaded Materials</h5>
            <table className="table table-hover align-middle border shadow-sm">
                <thead className="table-dark">
                    <tr>
                        <th>Course</th>
                        <th>Preview</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {courses.map(c => (
                        <tr key={c.id}>
                            <td>
                                <strong>{c.title}</strong><br/>
                                <small className="text-muted">{c.subject} - {c.difficulty}</small>
                            </td>
                            <td>{renderPreview(c)}</td>
                            <td>
                                <div className="d-flex gap-2">
                                    <button onClick={() => handleDelete(c.id)} className="btn btn-outline-danger btn-sm">Delete</button>
                                    <Link to={`/add-quiz/${c.id}`} className="btn btn-warning btn-sm">+ Manage Quiz</Link>
                                </div>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};
export default CourseManagement;