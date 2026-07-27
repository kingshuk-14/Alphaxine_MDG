const API_BASE = '/api'

export const templateAPI = {
  // Get all templates (for admin)
  getTemplates: async () => {
    const response = await fetch(`${API_BASE}/templates`, { cache: 'no-store' })
    if (!response.ok) throw new Error('Failed to fetch templates')
    return response.json()
  },

  // Get active templates (for BOM creation dropdown)
  getActiveTemplates: async () => {
    const response = await fetch(`${API_BASE}/templates/active`, { cache: 'no-store' })
    if (!response.ok) throw new Error('Failed to fetch active templates')
    return response.json()
  },

  // Get a specific template by ID to fetch its schema
  getTemplateById: async (id) => {
    const response = await fetch(`${API_BASE}/templates/${id}`, { cache: 'no-store' })
    if (!response.ok) throw new Error('Failed to fetch template')
    return response.json()
  },

  // Create a new template
  createTemplate: async (templateData) => {
    const response = await fetch(`${API_BASE}/templates`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(templateData)
    })
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}))
      throw new Error(errorData.message || 'Failed to create template')
    }
    return response.json()
  },

  // Update a template
  updateTemplate: async (id, templateData) => {
    const response = await fetch(`${API_BASE}/templates/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(templateData)
    })
    if (!response.ok) throw new Error('Failed to update template')
    return response.json()
  },

  // Mark template as inactive (soft delete)
  deleteTemplate: async (id) => {
    const response = await fetch(`${API_BASE}/templates/${id}`, {
      method: 'DELETE'
    })
    if (!response.ok) throw new Error('Failed to delete template')
    return response.json()
  },

  // Extract fields from uploaded PDF/Excel file
  extractFields: async (file) => {
    const formData = new FormData()
    formData.append('file', file)
    
    const response = await fetch(`${API_BASE}/templates/extract-fields`, {
      method: 'POST',
      body: formData
    })
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}))
      throw new Error(errorData.message || 'Failed to extract fields')
    }
    return response.json()
  }
}
