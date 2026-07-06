// admin-login.js - handles admin login
const adminForm = document.getElementById('adminLoginForm');
const adminMessageDiv = document.getElementById('message');

if (adminForm) {
  adminForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = document.getElementById('adminEmail').value;
    const password = document.getElementById('adminPassword').value;

    console.debug('Submitting admin login', { email });

    adminMessageDiv.innerHTML = '';
    adminForm.classList.add('loading');

    try {
      const result = await api.adminLogin(email, password);
      // Verify token
      await api.request('/auth/me');
      adminMessageDiv.innerHTML = `<div class="success">✓ Admin login successful. Redirecting...</div>`;
      setTimeout(() => window.location.href = 'admin-menu.html', 900);
    } catch (err) {
      console.error('Admin login error', err);
      adminMessageDiv.innerHTML = `<div class="error">✗ ${err.message}</div>`;
    } finally {
      adminForm.classList.remove('loading');
    }
  });
}
