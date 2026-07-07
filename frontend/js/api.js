/**
 * DonateHub Frontend API Client
 * Handles all API calls to the backend
 */

const API_BASE_URL = '/api';

class DonateHubAPI {
  constructor() {
    this.token = localStorage.getItem('authToken');
  }

  // Set auth token
  setToken(token) {
    this.token = token;
    localStorage.setItem('authToken', token);
  }

  // Get auth headers
  getHeaders() {
    return {
      'Content-Type': 'application/json',
      ...(this.token && { Authorization: `Bearer ${this.token}` }),
    };
  }

  // Generic fetch wrapper
  async request(endpoint, options = {}) {
    try {
      const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        headers: this.getHeaders(),
        ...options,
      });

      const data = await response.json();

      if (!response.ok) {
        const err = new Error(data.message || 'API Error');
        err.status = response.status;
        throw err;
      }

      return data;
    } catch (error) {
      console.error('API Error:', error);
      throw error;
    }
  }

  // AUTH ENDPOINTS
  async register(name, email, phone, password) {
    const response = await this.request('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ name, email, phone, password }),
    });
    this.setToken(response.token);
    return response;
  }

  async login(email, password) {
    const response = await this.request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    this.setToken(response.token);
    return response;
  }

  async adminLogin(email, password, adminSecret) {
    const response = await this.request('/auth/admin-login', {
      method: 'POST',
      body: JSON.stringify({ email, password, adminSecret }),
    });
    this.setToken(response.token);
    return response;
  }

  // USER ENDPOINTS
  async getUserProfile() {
    return this.request('/users/profile');
  }

  async updateProfile(name, phone) {
    return this.request('/users/profile', {
      method: 'PUT',
      body: JSON.stringify({ name, phone }),
    });
  }

  // PAYMENT METHODS
  async addPaymentMethod(type, label, details) {
    return this.request('/users/payment-methods', {
      method: 'POST',
      body: JSON.stringify({ type, label, ...details }),
    });
  }

  async getPaymentMethods() {
    return this.request('/users/payment-methods');
  }

  async setDefaultPaymentMethod(paymentMethodId) {
    return this.request(`/users/payment-methods/${paymentMethodId}/default`, {
      method: 'PUT',
      body: JSON.stringify({ paymentMethodId }),
    });
  }

  // DONATIONS
  async createDonation(category, amount, paymentMethodId, notes) {
    return this.request('/donations', {
      method: 'POST',
      body: JSON.stringify({ category, amount, paymentMethodId, notes }),
    });
  }

  async processDonationPayment(donationId, paymentDetails) {
    return this.request('/donations/process', {
      method: 'POST',
      body: JSON.stringify({ donationId, paymentDetails }),
    });
  }

  async getUserDonations() {
    return this.request('/donations');
  }

  async getDonationStats() {
    return this.request('/donations/stats');
  }

  // DEPOSITS
  async createDeposit(method, amount, reference, cardLast4) {
    return this.request('/deposits', {
      method: 'POST',
      body: JSON.stringify({ method, amount, reference, cardLast4 }),
    });
  }

  async processDepositPayment(depositId, paymentDetails) {
    return this.request('/deposits/process', {
      method: 'POST',
      body: JSON.stringify({ depositId, paymentDetails }),
    });
  }

  async getUserDeposits() {
    return this.request('/deposits');
  }

  async getDepositStatus(depositId) {
    return this.request(`/deposits/${depositId}/status`);
  }

  // PAYMENTS
  async getPaymentHistory() {
    return this.request('/payments/history');
  }

  async getPaymentDetails(transactionId) {
    return this.request(`/payments/${transactionId}`);
  }

  async getTransactionStatus(transactionId) {
    return this.request(`/payments/${transactionId}/status`);
  }

  // ADMIN
  async getAdminStats() {
    return this.request('/admin/stats');
  }

  async getAllUsers(page = 1, limit = 20) {
    return this.request(`/admin/users?page=${page}&limit=${limit}`);
  }

  async getAllDonations(page = 1, limit = 20, status = null) {
    const query = status ? `?page=${page}&limit=${limit}&status=${status}` : `?page=${page}&limit=${limit}`;
    return this.request(`/admin/donations${query}`);
  }

  async getDonationReports() {
    return this.request('/admin/reports/donations');
  }

  // LOGOUT
  logout() {
    localStorage.removeItem('authToken');
    this.token = null;
  }

  // Check if logged in
  isLoggedIn() {
    return !!this.token;
  }
}

// Create singleton instance
const api = new DonateHubAPI();
