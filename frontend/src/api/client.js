import axios from "axios";

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:8080/api";

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: { "Content-Type": "application/json" },
  timeout: 15000,
});

// Attach JWT token to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("sh2_token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Auto-logout on 401
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      // Only redirect if not on auth pages
      if (!window.location.pathname.startsWith("/login") && !window.location.pathname.startsWith("/register")) {
        localStorage.removeItem("sh2_token");
        localStorage.removeItem("sh2_user");
        window.location.href = "/login";
      }
    }
    return Promise.reject(error);
  }
);

export default api;

// Auth endpoints
export const authApi = {
  registerSociety: (data) => api.post("/auth/register-society", data),
  login: (data) => api.post("/auth/login", data),
  me: () => api.get("/auth/me"),
};

// Society + member management endpoints
export const societyApi = {
  get: () => api.get("/society"),
  listMembers: () => api.get("/society/members"),
  addMember: (data) => api.post("/society/members", data),
  removeMember: (id) => api.delete(`/society/members/${id}`),
};

// Complaint endpoints
export const complaintApi = {
  list: (mine = false) => api.get(`/complaints${mine ? "?mine=true" : ""}`),
  get: (id) => api.get(`/complaints/${id}`),
  create: (data) => api.post("/complaints", data),
  updateStatus: (id, data) => api.put(`/complaints/${id}/status`, data),
  delete: (id) => api.delete(`/complaints/${id}`),
};

// Notice endpoints
export const noticeApi = {
  list: (page = 0, size = 20) => api.get(`/notices?page=${page}&size=${size}`),
  get: (id) => api.get(`/notices/${id}`),
  create: (data) => api.post("/notices", data),
  update: (id, data) => api.put(`/notices/${id}`, data),
  delete: (id) => api.delete(`/notices/${id}`),
};

// Bill endpoints
export const billApi = {
  list: (mine = false) => api.get(`/bills${mine ? "?mine=true" : ""}`),
  get: (id) => api.get(`/bills/${id}`),
  create: (data) => api.post("/bills", data),
  pay: (id, paymentMethod) => api.post(`/bills/${id}/pay`, { paymentMethod }),
  delete: (id) => api.delete(`/bills/${id}`),
};

// Visitor endpoints
export const visitorApi = {
  list: (mine = false, page = 0, size = 20) =>
    api.get(`/visitors${mine ? "?mine=true" : ""}&page=${page}&size=${size}`.replace("?&", "?")),
  create: (data) => api.post("/visitors", data),
  approve: (id) => api.post(`/visitors/${id}/approve`),
  checkIn: (id) => api.post(`/visitors/${id}/check-in`),
  checkOut: (id) => api.post(`/visitors/${id}/check-out`),
  reject: (id) => api.post(`/visitors/${id}/reject`),
};

// Dashboard endpoint
export const dashboardApi = {
  stats: () => api.get("/dashboard/stats"),
};
