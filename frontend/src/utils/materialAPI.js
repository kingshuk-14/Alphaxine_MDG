const BASE_URL = '/api/material';

export const materialAPI = {
  // Create material change request
  createMaterial: async (materialData) => {
    const response = await fetch(`${BASE_URL}/create`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(materialData),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Failed to create material');
    }

    return response.json();
  },

  // Get material types
  getMaterialTypes: async () => {
    const response = await fetch(`${BASE_URL}/dropdown/types`);

    if (!response.ok) {
      throw new Error('Failed to fetch material types');
    }

    return response.json();
  },

  // Get material groups
  getMaterialGroups: async () => {
    const response = await fetch(`${BASE_URL}/dropdown/groups`);

    if (!response.ok) {
      throw new Error('Failed to fetch material groups');
    }

    return response.json();
  },

  // Get unit of measures
  getUnitOfMeasures: async () => {
    const response = await fetch(`${BASE_URL}/dropdown/uom`);

    if (!response.ok) {
      throw new Error('Failed to fetch unit of measures');
    }

    return response.json();
  },

  // Get all materials from the master table
  getAllMaterials: async () => {
    const response = await fetch(`${BASE_URL}/list/all`);

    if (!response.ok) {
      throw new Error('Failed to fetch materials');
    }

    return response.json();
  },

  // Search materials
  searchMaterials: async (query) => {
    const response = await fetch(`${BASE_URL}/search?query=${encodeURIComponent(query)}`);

    if (!response.ok) {
      throw new Error('Failed to search materials');
    }

    return response.json();
  },

  // Get all material change requests
  getAllMaterialChangeRequests: async () => {
    const response = await fetch(`${BASE_URL}/change-requests/all`);

    if (!response.ok) {
      throw new Error('Failed to fetch material change requests');
    }

    return response.json();
  },

  // Get my material change requests
  getMyChangeRequests: async (username) => {
    const response = await fetch(`${BASE_URL}/my-change-requests?username=${encodeURIComponent(username)}`, { cache: 'no-store' });

    if (!response.ok) {
      throw new Error('Failed to fetch my material change requests');
    }

    return response.json();
  },

  // Get material change request by ID
  getMaterialChangeRequest: async (requestId) => {
    const response = await fetch(`${BASE_URL}/change-request/${requestId}`);

    if (!response.ok) {
      throw new Error('Failed to fetch material change request');
    }

    return response.json();
  },

  // Approve material change request
  approveMaterialRequest: async (requestId) => {
    const response = await fetch(`${BASE_URL}/change-request/${requestId}/approve`, {
      method: 'POST',
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Failed to approve request');
    }

    return response.json();
  },

  // Reject material change request
  rejectMaterialRequest: async (requestId) => {
    const response = await fetch(`${BASE_URL}/change-request/${requestId}/reject`, {
      method: 'POST',
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Failed to reject request');
    }

    return response.json();
  },
};
