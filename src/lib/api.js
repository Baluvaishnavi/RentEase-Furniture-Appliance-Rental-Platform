async function requestJson(url, options = {}, token = null) {
  const headers = new Headers(options.headers);
  if (options.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }
  const response = await fetch(url, { ...options, headers });
  const contentType = response.headers.get('content-type') || '';
  const rawText = await response.text();
  let data = null;
  if (rawText) {
    try {
      data = JSON.parse(rawText);
    } catch {
      data = null;
    }
  } else {
    data = {};
  }
  if (!response.ok) {
    const err = new Error(typeof data?.error === 'string' ? data.error : `Request failed (${response.status})`);
    err.status = response.status;
    throw err;
  }
  if (data === null || !contentType.includes('application/json')) {
    throw new Error('Unable to reach the server API cleanly. Please wait a moment and try again.');
  }
  return data;
}

export const api = {
  getCatalog(city) {
    const qs = city ? `?city=${encodeURIComponent(city)}` : '';
    return requestJson(`/api/catalog${qs}`);
  },

  checkPincode(city, pincode) {
    return requestJson(`/api/service-areas/check?city=${encodeURIComponent(city)}&pincode=${encodeURIComponent(pincode)}`);
  },

  getResaleCatalog(city) {
    const qs = city ? `?city=${encodeURIComponent(city)}` : '';
    return requestJson(`/api/resale${qs}`);
  },

  buyResaleItem(token, payload) {
    return requestJson('/api/resale/buy', {
      method: 'POST',
      body: JSON.stringify(payload),
    }, token);
  },

  getAiPricingRecommendation(payload, fetchOptions = {}) {
    return requestJson('/api/pricing/recommend', {
      ...fetchOptions,
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  register(payload) {
    return requestJson('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  login(payload) {
    return requestJson('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  getAdminStatus() {
    return requestJson('/api/auth/admin-status');
  },

  claimAdmin(passcode) {
    return requestJson('/api/auth/admin-claim', {
      method: 'POST',
      body: JSON.stringify({ passcode }),
    });
  },

  loginAdmin(passcode) {
    return requestJson('/api/auth/admin-login', {
      method: 'POST',
      body: JSON.stringify({ passcode }),
    });
  },

  getMyRentals(token) {
    return requestJson('/api/rentals/mine', {}, token);
  },

  createRentalOrder(token, payload) {
    return requestJson('/api/rentals', { method: 'POST', body: JSON.stringify(payload) }, token);
  },

  performRentalAction(token, orderId, payload) {
    return requestJson(`/api/rentals/${encodeURIComponent(orderId)}/action`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }, token);
  },

  createMaintenanceTicket(token, payload) {
    return requestJson('/api/maintenance', { method: 'POST', body: JSON.stringify(payload) }, token);
  },

  getAdminOverview(token) {
    return requestJson('/api/admin/overview', {}, token);
  },

  uploadProductImage(token, dataUrl) {
    return requestJson('/api/admin/upload-image', {
      method: 'POST',
      body: JSON.stringify({ dataUrl }),
    }, token);
  },

  createProduct(token, payload) {
    return requestJson('/api/admin/products', { method: 'POST', body: JSON.stringify(payload) }, token);
  },

  updateProduct(token, id, payload) {
    return requestJson(`/api/admin/products/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }, token);
  },

  applyAiPrice(token, id, payload) {
    return requestJson(`/api/admin/products/${encodeURIComponent(id)}/apply-ai-price`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }, token);
  },

  deleteProduct(token, id) {
    return requestJson(`/api/admin/products/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }, token);
  },

  createResaleItem(token, payload) {
    return requestJson('/api/admin/resale', {
      method: 'POST',
      body: JSON.stringify(payload),
    }, token);
  },

  updateResaleItem(token, id, payload) {
    return requestJson(`/api/admin/resale/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }, token);
  },

  updateResaleOrder(token, id, payload) {
    return requestJson(`/api/admin/resale-orders/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }, token);
  },

  updateOrder(token, id, payload) {
    return requestJson(`/api/admin/orders/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }, token);
  },

  updateTicket(token, id, payload) {
    return requestJson(`/api/admin/tickets/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }, token);
  },

  updateServiceArea(token, id, payload) {
    return requestJson(`/api/admin/service-areas/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }, token);
  },

  createServiceArea(token, payload) {
    return requestJson('/api/admin/service-areas', {
      method: 'POST',
      body: JSON.stringify(payload),
    }, token);
  },

  updateAdminUser(token, id, payload) {
    return requestJson(`/api/admin/users/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }, token);
  },
};
