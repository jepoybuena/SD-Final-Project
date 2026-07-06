// login.js - handles login form submission
const loginForm = document.getElementById('loginForm');
const loginMessageDiv = document.getElementById('message');

if (loginForm) {
  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;

    console.debug('Submitting login', { email });

    loginMessageDiv.innerHTML = '';
    loginForm.classList.add('loading');

    try {
      const result = await api.login(email, password);
      // Verify token by fetching current user
      await api.request('/auth/me');
      loginMessageDiv.innerHTML = `<div class="success">✓ Login successful! Redirecting...</div>`;
      setTimeout(() => {
        window.location.href = 'dashboard.html';
      }, 900);
    } catch (error) {
      console.error('Login error', error);
      loginMessageDiv.innerHTML = `<div class="error">✗ Login failed: ${error.message}</div>`;
    } finally {
      loginForm.classList.remove('loading');
    }
  });

  // If already logged in, redirect
  if (api.isLoggedIn()) {
    window.location.href = 'dashboard.html';
  }
}
