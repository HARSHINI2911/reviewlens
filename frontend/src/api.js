import axios from "axios";

const API_BASE = "http://127.0.0.1:5000";

export async function analyzeText(text) {
  const { data } = await axios.post(`${API_BASE}/analyze`, { text });
  return data;
}

export async function fetchHistory() {
  const { data } = await axios.get(`${API_BASE}/history`);
  return data;
}
