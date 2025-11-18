import axios from 'axios';

// Base API URL
const API_URL = 'http://localhost:5000/api';

// Create axios instance
const api = axios.create({
  baseURL: API_URL,
});

// Add token to all requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Auth APIs
export const signup = (userData) => api.post('/auth/signup', userData);
export const login = (email, password) => api.post('/auth/login', { email, password });

// Train APIs
export const getAllTrains = () => api.get('/trains');
export const searchTrains = (searchData) => api.post('/trains/search', searchData);
export const addTrain = (trainData) => api.post('/trains', trainData);
export const deleteTrain = (trainId) => api.delete(`/trains/${trainId}`);

// Booking APIs
export const getMyBookings = () => api.get('/bookings');
export const createBooking = (bookingData) => api.post('/bookings', bookingData);
export const cancelBooking = (bookingId) => api.delete(`/bookings/${bookingId}`);

export default api;