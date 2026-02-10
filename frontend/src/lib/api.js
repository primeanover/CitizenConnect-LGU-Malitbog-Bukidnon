import axios from 'axios';

const API_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${API_URL}/api`;

// Service Requests
export const createServiceRequest = async (data) => {
  const response = await axios.post(`${API}/requests`, data);
  return response.data;
};

export const getServiceRequests = async () => {
  const response = await axios.get(`${API}/requests`);
  return response.data;
};

export const getServiceRequest = async (id) => {
  const response = await axios.get(`${API}/requests/${id}`);
  return response.data;
};

export const updateServiceRequest = async (id, data) => {
  const response = await axios.patch(`${API}/requests/${id}`, data);
  return response.data;
};

// Officials
export const getOfficials = async () => {
  const response = await axios.get(`${API}/officials`);
  return response.data;
};

// Announcements
export const getAnnouncements = async (params = {}) => {
  const response = await axios.get(`${API}/announcements`, { params });
  return response.data;
};

export const createAnnouncement = async (data) => {
  const response = await axios.post(`${API}/announcements`, data);
  return response.data;
};

// Stats
export const getStats = async () => {
  const response = await axios.get(`${API}/stats`);
  return response.data;
};

// Seed data
export const seedData = async () => {
  const response = await axios.post(`${API}/seed`);
  return response.data;
};

export default API;
