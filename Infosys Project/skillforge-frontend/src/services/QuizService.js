
import axios from 'axios';
import authHeader from './AuthHeader';

const API_URL = 'https://skillforge-backend-6jrp.onrender.com/api/quizzes'; 

/**
 * Helper to fetch the most current token from localStorage.
 * Added a check to ensure user exists before accessing accessToken.
 */
const getAuthHeaders = () => {
    const user = JSON.parse(localStorage.getItem('user'));
    if (user && user.accessToken) {
        return {
            'Authorization': `Bearer ${user.accessToken}`,
            'Content-Type': 'application/json'
        };
    }
    return { 'Content-Type': 'application/json' };
};

// --- DEFINING ALL METHODS ---

const createQuiz = (quiz) => {
    return axios.post(`${API_URL}/create`, quiz, { headers: getAuthHeaders() });
};

const generateAIQuiz = (topic, difficulty, count) => {
    return axios.post(`${API_URL}/generate-ai`, 
        { topic: topic, difficulty: difficulty, count: parseInt(count) }, 
        { headers: getAuthHeaders() }
    );
};

const generateAIShort = (topic, difficulty, count) => {
    return axios.post(`${API_URL}/generate-ai-short`, 
        { topic: topic, difficulty: difficulty, count: parseInt(count) }, 
        { headers: getAuthHeaders() }
    );
};

const generateAILong = (topic, difficulty, count) => {
    return axios.post(`${API_URL}/generate-ai-long`, 
        { topic: topic, difficulty: difficulty, count: parseInt(count) }, 
        { headers: getAuthHeaders() }
    );
};

const getQuizByCourse = (id) => axios.get(`${API_URL}/course/${id}`, { headers: getAuthHeaders() });

const submitResult = (data) => axios.post(`${API_URL}/submit`, data, { headers: getAuthHeaders() });

const checkQuizExists = (id) => axios.get(`${API_URL}/course/${id}`, { headers: getAuthHeaders() });

const deleteQuizByCourse = (id) => axios.delete(`${API_URL}/course/${id}`, { headers: getAuthHeaders() });

const getPerformance = (userId) => axios.get(`${API_URL}/performance/${userId}`, { headers: getAuthHeaders() });

const getSuggestion = (userId) => axios.get(`${API_URL}/suggestion/${userId}`, { headers: getAuthHeaders() });

const submitManualGrade = (data) => axios.post(`${API_URL}/manual-grade`, data, { headers: getAuthHeaders() });

const getAllSubmissions = () => axios.get(`${API_URL}/assignments/all`, { headers: getAuthHeaders() });

// --- NEW METHOD FOR MODULE 6 ---
const getAllStudentResults = () => {
    return axios.get(`${API_URL}/all-results`, { headers: getAuthHeaders() });
};

// --- CONSOLIDATED EXPORT ---

const QuizService = {
    createQuiz,
    generateAIQuiz,
    generateAIShort,
    generateAILong,
    getQuizByCourse,
    submitResult,
    checkQuizExists,
    deleteQuizByCourse,
    getPerformance,
    getSuggestion,
    submitManualGrade,
    getAllSubmissions,
    getAllStudentResults // Added to export
};

export default QuizService;