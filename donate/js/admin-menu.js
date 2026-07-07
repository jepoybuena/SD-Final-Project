// admin-menu.js - admin panel bootstrap
if (!api.isLoggedIn()) {
  window.location.href = 'admin-login.html';
}

async function loadAdminStats() {
  try {
    const res = await api.getAdminStats();
    if (res && res.stats) {
      document.querySelectorAll('.admin-stat-value').forEach(el => el.textContent = '—');
      const s = res.stats;
      const map = {
        totalUsers: '#totalUsers',
        activeDonors: '#activeDonors',
        totalDonations: '#totalDonations',
        totalDeposits: '#totalDeposits'
      };
      Object.keys(map).forEach(k => {
        const sel = document.querySelector(map[k]);
        if (sel && s[k] !== undefined) sel.textContent = s[k];
      });
    }
  } catch (err) {
    console.error('Admin stats load error', err);
  }
}

loadAdminStats();
