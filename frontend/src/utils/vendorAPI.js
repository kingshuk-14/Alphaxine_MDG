const BASE_URL = '/api/vendor';

export const vendorAPI = {
  // Create vendor change request
  createVendor: async (vendorData) => {
    const response = await fetch(`${BASE_URL}/create`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(vendorData),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Failed to create vendor');
    }

    return response.json();
  },

  // Add vendor type
  addVendorType: async (typeData) => {
    const response = await fetch(`${BASE_URL}/types`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(typeData),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Failed to add vendor type');
    }

    return response.json();
  },

  // Add country
  addCountry: async (countryData) => {
    const response = await fetch(`${BASE_URL}/countries`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(countryData),
    });
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Failed to add country');
    }
    return response.json();
  },

  // Add currency
  addCurrency: async (currencyData) => {
    const response = await fetch(`${BASE_URL}/currencies`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(currencyData),
    });
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Failed to add currency');
    }
    return response.json();
  },

  // Get vendor types
  getVendorTypes: async () => {
    const response = await fetch(`${BASE_URL}/types`);
    if (!response.ok) {
      throw new Error('Failed to fetch vendor types');
    }
    return response.json();
  },

  // Get countries
  getCountries: async () => {
    const response = await fetch(`${BASE_URL}/countries`);
    if (!response.ok) {
      throw new Error('Failed to fetch countries');
    }
    return response.json();
  },

  // Get currencies
  getCurrencies: async () => {
    const response = await fetch(`${BASE_URL}/currencies`);
    if (!response.ok) {
      throw new Error('Failed to fetch currencies');
    }
    return response.json();
  },

  // Get change requests
  getMyChangeRequests: async () => {
    const response = await fetch(`${BASE_URL}/my-change-requests`);
    if (!response.ok) {
        throw new Error('Failed to fetch change requests');
    }
    return response.json();
  },

  // Update status
  updateStatus: async (id, status) => {
    const response = await fetch(`${BASE_URL}/${id}/status?status=${status}`, {
      method: 'PUT'
    });
    if (!response.ok) {
        throw new Error('Failed to update status');
    }
    return response.json();
  },

  // Get vendor list (requests)
  getVendorList: async () => {
    const response = await fetch(`${BASE_URL}/list`);
    if (!response.ok) {
      throw new Error('Failed to fetch vendor list');
    }
    return response.json();
  },

  // Get approved vendor list
  getApprovedVendorList: async () => {
    const response = await fetch(`${BASE_URL}/approved-list`);
    if (!response.ok) {
      throw new Error('Failed to fetch approved vendor list');
    }
    return response.json();
  },

  // Approve vendor request
  approveVendorRequest: async (vendorNumber) => {
    const response = await fetch(`${BASE_URL}/request/${vendorNumber}/approve`, {
      method: 'POST'
    });
    if (!response.ok) {
      throw new Error('Failed to approve vendor request');
    }
    return response.json();
  },

  // Reject vendor request
  rejectVendorRequest: async (vendorNumber) => {
    const response = await fetch(`${BASE_URL}/request/${vendorNumber}/reject`, {
      method: 'POST'
    });
    if (!response.ok) {
      throw new Error('Failed to reject vendor request');
    }
    return response.json();
  }
};


