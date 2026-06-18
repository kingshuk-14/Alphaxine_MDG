const API_BASE = "/api/bom/templates";

export const bomTemplateAPI = {
  // Get all templates (with their fields)
  getAllTemplates: async () => {
    const response = await fetch(`${API_BASE}`);
    if (!response.ok) throw new Error("Failed to fetch BOM templates");
    return response.json();
  },

  // Get a single template by ID
  getTemplateById: async (id) => {
    const response = await fetch(`${API_BASE}/${id}`);
    if (!response.ok) throw new Error("Failed to fetch BOM template");
    return response.json();
  },

  // Create a new template with fields
  // payload: { templateName, description, fields: [{ fieldName, fieldType, required, sortOrder }] }
  createTemplate: async (payload) => {
    const response = await fetch(`${API_BASE}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!response.ok) {
      const err = await response.json().catch(() => ({}));
      throw new Error(err.message || "Failed to create BOM template");
    }
    return response.json();
  },

  // Update an existing template (replaces fields)
  // payload: { templateName, description, fields: [...] }
  updateTemplate: async (id, payload) => {
    const response = await fetch(`${API_BASE}/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!response.ok) {
      const err = await response.json().catch(() => ({}));
      throw new Error(err.message || "Failed to update BOM template");
    }
    return response.json();
  },

  // Delete a template (and its fields)
  deleteTemplate: async (id) => {
    const response = await fetch(`${API_BASE}/${id}`, {
      method: "DELETE",
    });
    if (!response.ok) {
      const err = await response.json().catch(() => ({}));
      throw new Error(err.message || "Failed to delete BOM template");
    }
    return response.json();
  },
};
