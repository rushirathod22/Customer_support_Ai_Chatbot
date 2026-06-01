import axios from "axios";

const supportApi = axios.create({
  baseURL: import.meta.env.VITE_SUPPORT_API_URL || "http://localhost:5000",
  timeout: 15000
});

// Request interceptor to automatically attach authorization JWT header
supportApi.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("solar_token");
    if (token) {
      config.headers["Authorization"] = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// --- Chat Assistant ---
export async function sendAssistantMessage(message) {
  const { data } = await supportApi.post("/api/assistant/chat", { message });
  return data;
}

export async function getAssistantHistory() {
  const { data } = await supportApi.get("/api/assistant/history");
  return data;
}

// --- Ticket Management ---
export async function createSupportTicket(payload) {
  const { data } = await supportApi.post("/api/tickets", payload);
  return data;
}

export async function getSupportTickets() {
  const { data } = await supportApi.get("/api/tickets");
  return data;
}

export async function updateTicketStatus(ticketId, payload) {
  const { data } = await supportApi.put(`/api/tickets/${ticketId}`, payload);
  return data;
}

// --- Technician Scheduling ---
export async function requestTechnicianVisit(payload) {
  const { data } = await supportApi.post("/api/visits", payload);
  return data;
}

export async function getTechnicianVisits() {
  const { data } = await supportApi.get("/api/visits");
  return data;
}

export async function updateTechnicianVisit(visitId, payload) {
  const { data } = await supportApi.put(`/api/visits/${visitId}`, payload);
  return data;
}

// --- Knowledge Base ---
export async function getKnowledgeBase() {
  const { data } = await supportApi.get("/api/knowledge-base");
  return data;
}

export async function createKnowledgeEntry(payload) {
  const { data } = await supportApi.post("/api/knowledge-base", payload);
  return data;
}

export async function updateKnowledgeEntry(kbId, payload) {
  const { data } = await supportApi.put(`/api/knowledge-base/${kbId}`, payload);
  return data;
}

export async function deleteKnowledgeEntry(kbId) {
  const { data } = await supportApi.delete(`/api/knowledge-base/${kbId}`);
  return data;
}

// --- Analytics ---
export async function getAdminAnalytics() {
  const { data } = await supportApi.get("/api/analytics");
  return data;
}

export default supportApi;
