const API_BASE = '/api'

export const bomAPI = {
  // BOM endpoints
  createBom: async (bomData) => {
    const response = await fetch(`${API_BASE}/bom/create`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(bomData)
    })
    if (!response.ok) throw new Error('Failed to create BOM')
    return response.json()
  },

  getBomList: async () => {
    const response = await fetch(`${API_BASE}/bom/list`, { cache: 'no-store' })
    if (!response.ok) throw new Error('Failed to fetch BOM list')
    return response.json()
  },

  getMyChangeRequests: async (username) => {
    const response = await fetch(`${API_BASE}/bom/my-change-requests?username=${encodeURIComponent(username)}`, { cache: 'no-store' })
    if (!response.ok) throw new Error('Failed to fetch my BOM change requests')
    return response.json()
  },

  getApprovedBoms: async () => {
    const response = await fetch(`${API_BASE}/bom/approved`, { cache: 'no-store' })
    if (!response.ok) throw new Error('Failed to fetch approved BOMs')
    return response.json()
  },

  updateStatus: async (id, status) => {
    const response = await fetch(`${API_BASE}/bom/${id}/status?status=${status}`, {
      method: 'PUT'
    })
    if (!response.ok) throw new Error('Failed to update status')
    return response.json()
  },

  getBomById: async (id) => {
    const response = await fetch(`${API_BASE}/bom/${id}`)
    if (!response.ok) throw new Error('Failed to fetch BOM')
    return response.json()
  },

  getBomByRequestId: async (requestId) => {
    const response = await fetch(`${API_BASE}/bom/request/${requestId}`)
    if (!response.ok) throw new Error('Failed to fetch BOM')
    return response.json()
  },

  // Dropdown data endpoints
  getParts: async () => {
    const response = await fetch(`${API_BASE}/bom/dropdown/parts`)
    if (!response.ok) throw new Error('Failed to fetch parts')
    return response.json()
  },

  getMaterials: async () => {
    const response = await fetch(`${API_BASE}/bom/dropdown/materials`)
    if (!response.ok) throw new Error('Failed to fetch materials')
    return response.json()
  },

  searchMaterials: async (query) => {
    const response = await fetch(`${API_BASE}/bom/dropdown/materials/search?query=${encodeURIComponent(query)}`)
    if (!response.ok) throw new Error('Failed to search materials')
    return response.json()
  },

  getUsages: async () => {
    const response = await fetch(`${API_BASE}/bom/dropdown/usages`)
    if (!response.ok) throw new Error('Failed to fetch usages')
    return response.json()
  },

  // Part CRUD
  createPart: async (data) => {
    const response = await fetch(`${API_BASE}/bom/parts`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(data)
    })
    if (!response.ok) throw new Error('Failed to create part')
    return response.json()
  },

  updatePart: async (id, data) => {
    const response = await fetch(`${API_BASE}/bom/parts/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(data)
    })
    if (!response.ok) throw new Error('Failed to update part')
    return response.json()
  },

  // Usage CRUD
  createUsage: async (data) => {
    const response = await fetch(`${API_BASE}/bom/usages`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(data)
    })
    if (!response.ok) throw new Error('Failed to create usage')
    return response.json()
  },

  updateUsage: async (id, data) => {
    const response = await fetch(`${API_BASE}/bom/usages/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(data)
    })
    if (!response.ok) throw new Error('Failed to update usage')
    return response.json()
  },

  // Approve BOM change request
  approveBomRequest: async (requestId) => {
    const response = await fetch(`${API_BASE}/bom/request/${requestId}/approve`, {
      method: 'POST'
    })
    if (!response.ok) throw new Error('Failed to approve request')
    return response.json()
  },

  // Reject BOM change request
  rejectBomRequest: async (requestId) => {
    const response = await fetch(`${API_BASE}/bom/request/${requestId}/reject`, {
      method: 'POST'
    })
    if (!response.ok) throw new Error('Failed to reject request')
    return response.json()
  }
}
