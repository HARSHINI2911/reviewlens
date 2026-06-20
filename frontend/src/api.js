import axios from "axios";

const API_BASE = "https://reviewlens-backend-my8n.onrender.com";

export async function analyzeText(text) {
  const { data } = await axios.post(`${API_BASE}/analyze`, { text });
  return data;
}

export async function fetchHistory() {
  const { data } = await axios.get(`${API_BASE}/history`);
  return data;
}
