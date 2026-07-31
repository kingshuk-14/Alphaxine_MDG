const API_BASE = "/api";

export const dashboardAPI = {
  getDashboard: async () => {
    const response = await fetch(`${API_BASE}/dashboard`, {
      cache: "no-store",
    });
    if (!response.ok) throw new Error("Failed to fetch dashboard data");
    return response.json();
  },
};
