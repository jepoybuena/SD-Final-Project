// register.js - handles registration
const registerForm = document.getElementById('registerForm');
const registerMessageDiv = document.getElementById('message');

if (registerForm) {
  registerForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const name = document.getElementById('name').value;
    const email = document.getElementById('email').value;
    const phone = document.getElementById('phone').value;
    const password = document.getElementById('password').value;

    console.debug('Submitting register', { email, name });

    registerMessageDiv.innerHTML = '';
    registerForm.classList.add('loading');

    try {
      const result = await api.register(name, email, phone, password);
      // Verify token
      await api.request('/auth/me');
      registerMessageDiv.innerHTML = `<div class="success">✓ Registration successful! Redirecting...</div>`;
      setTimeout(() => {
        window.location.href = 'dashboard.html';
      }, 900);
    } catch (error) {
      console.error('Register error', error);
      registerMessageDiv.innerHTML = `<div class="error">✗ Registration failed: ${error.message}</div>`;
    } finally {
      registerForm.classList.remove('loading');
    }
  });
}
