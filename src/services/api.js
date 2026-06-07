import axios from 'axios';

const BASE_URL = 'http://localhost:8080/api';

// Auth APIs
export const registerUser = (data) =>
    axios.post(`${BASE_URL}/auth/register`, data);

export const loginUser = (data) =>
    axios.post(`${BASE_URL}/auth/login`, data);

// Question APIs
export const getQuestionsByCategory = (category) =>
    axios.get(`${BASE_URL}/questions/category/${category}`);

export const getAllQuestions = () =>
    axios.get(`${BASE_URL}/questions/all`);

// Session APIs
export const startSession = (data) =>
    axios.post(`${BASE_URL}/sessions/start`, data);

export const completeSession = (sessionId, score) =>
    axios.put(`${BASE_URL}/sessions/complete/${sessionId}/${score}`);

export const getUserSessions = (userId) =>
    axios.get(`${BASE_URL}/sessions/user/${userId}`);

// Result APIs
export const saveResult = (data) =>
    axios.post(`${BASE_URL}/results/save`, data);

export const getUserResults = (userId) =>
    axios.get(`${BASE_URL}/results/user/${userId}`);

export const getBestScore = (userId) =>
    axios.get(`${BASE_URL}/results/best/${userId}`);

export const getAverageScore = (userId) =>
    axios.get(`${BASE_URL}/results/average/${userId}`);

// AI Evaluation API
export const evaluateAnswer = (question, answer) =>
    axios.post(`${BASE_URL}/ai/evaluate`, { question, answer });

// Profile APIs
export const getProfile = (userId) =>
    axios.get(`${BASE_URL}/auth/profile/${userId}`);

export const updateUsername = (userId, username) =>
    axios.put(
        `${BASE_URL}/auth/profile/username/${userId}`,
        { username }
    );

export const changePassword = (
        userId, oldPassword, newPassword) =>
    axios.put(
        `${BASE_URL}/auth/profile/password/${userId}`,
        { oldPassword, newPassword }
    );
// Behavioral Analysis API
export const analyzeBehavior = (imageBase64, question) =>
    axios.post(`${BASE_URL}/ai/behavior`, {
        image: imageBase64,
        question: question
    });    