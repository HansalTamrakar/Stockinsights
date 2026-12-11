import api from "./api.js";

export async function getDashboardAnalytics(signal) {
  const response = await api.get("/analytics/dashboard", { signal });
  return response.data;
}

export async function getAdvancedAnalytics(signal) {
  const response = await api.get("/analytics/advanced", { signal });
  return response.data;
}
