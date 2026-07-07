// logout.js - global logout helper (robust)
function logout() {
  try { console.debug('Logout: start'); } catch (e) {}

  // Remove token from localStorage
  try { localStorage.removeItem('authToken'); } catch (e) {}

  // Clear api instance token if available
  try {
    if (typeof api !== 'undefined' && api) {
      try { api.logout(); } catch (e) {}
      try { api.token = null; } catch (e) {}
    }
  } catch (e) {}

  // Clear any session storage state
  try { sessionStorage.removeItem('currentDonation'); } catch (e) {}
  try { sessionStorage.removeItem('currentDeposit'); } catch (e) {}

  try { console.debug('Logout: redirecting to homepage'); } catch (e) {}
  // Use replace so back button doesn't return to authenticated page
  window.location.replace('index.html');
}

// Ensure global availability for inline handlers
try { window.logout = logout; } catch (e) {}
