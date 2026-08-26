const API_BASE = "/api";

export const analyticsAPI = {
  // Fetches aggregated analytics data.
  // params: { range: '7d' | '30d' | '90d' | 'custom', domain: 'all' | 'BOM' | 'MATERIAL' | 'VENDOR', from, to, plant }
  getAnalytics: async (params = {}) => {
    const query = new URLSearchParams(
      Object.fromEntries(
        Object.entries(params).filter(
          ([, v]) => v !== undefined && v !== null && v !== "",
        ),
      ),
    ).toString();
    const response = await fetch(
      `${API_BASE}/analytics${query ? `?${query}` : ""}`,
      { cache: "no-store" },
    );
    if (!response.ok) throw new Error("Failed to fetch analytics data");
    return response.json();
  },

  exportExcel: async (params = {}) => {
    const query = new URLSearchParams(
      Object.fromEntries(
        Object.entries(params).filter(
          ([, v]) => v !== undefined && v !== null && v !== "",
        ),
      ),
    ).toString();
    const response = await fetch(
      `${API_BASE}/analytics/export/excel${query ? `?${query}` : ""}`,
    );
    if (!response.ok) throw new Error("Failed to export Excel");
    return response.blob();
  },

  exportPdf: async (params = {}) => {
    const query = new URLSearchParams(
      Object.fromEntries(
        Object.entries(params).filter(
          ([, v]) => v !== undefined && v !== null && v !== "",
        ),
      ),
    ).toString();
    const response = await fetch(
      `${API_BASE}/analytics/export/pdf${query ? `?${query}` : ""}`,
    );
    if (!response.ok) throw new Error("Failed to export PDF");
    return response.blob();
  },
};
