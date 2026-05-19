import axios from 'axios';
import authHeader from './AuthHeader';

const API_URL = 'https://skillforge-backend-6jrp.onrender.com/api/courses';
const RESULT_API = 'https://skillforge-backend-6jrp.onrender.com/api/results';

class CourseService {
  
  // --- EXISTING FEATURES (Public & Instructor) ---

  // Public: Fetch all courses for the student dashboard
  getAllCourses() {
    return axios.get(`${API_URL}/all`, { headers: authHeader() });
  }

  // Instructor: Fetch only courses created by the logged-in user
  getInstructorCourses() {
    return axios.get(`${API_URL}/instructor`, { headers: authHeader() });
  }
  
  // Instructor: Create a new course material
  createCourse(courseData) {
    return axios.post(`${API_URL}/create`, courseData, { headers: authHeader() });
  }

  // Instructor: Delete a course
  deleteCourse(id) {
    return axios.delete(`${API_URL}/${id}`, { headers: authHeader() });
  }


  // --- NEW FEATURES (Student Learning Path) ---

  /**
   * Fetches all quizzes so the Student Dashboard can build the 
   * Beginner -> Intermediate -> Advanced path.
   */
  getAllQuizzes() {
    return axios.get(`${API_URL}/quizzes/all`, { headers: authHeader() });
  }

  /**
   * Fetches the current student's quiz results/marks.
   * This is used for the color-coded progress bars and lock logic.
   */
  getUserResults() {
    return axios.get(`${RESULT_API}/me`, { headers: authHeader() });
  }
}

export default new CourseService();