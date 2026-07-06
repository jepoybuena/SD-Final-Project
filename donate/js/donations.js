// donations.js
if (!api.isLoggedIn()) { window.location.href = 'admin-login.html'; }

const tbl = document.querySelector('#donationsTable tbody');
const statusFilter = document.getElementById('statusFilter');

async function loadDonations() {
  try {
    tbl.innerHTML = '<tr><td colspan="5">Loading…</td></tr>';
    const status = statusFilter.value || null;
    const res = await api.getAllDonations(1, 50, status);
    const rows = (res.donations || []).map(d => `
      <tr>
        <td>${d.donorId?.name || d.donorId?.email || '—'}</td>
        <td>${d.category || '-'}</td>
        <td>${window.formatCurrency(d.amount || 0)}</td>
        <td>${d.status}</td>
        <td>${new Date(d.createdAt).toLocaleString()}</td>
      </tr>
    `).join('');
    tbl.innerHTML = rows || '<tr><td colspan="5">No donations</td></tr>';
  } catch (err) {
    tbl.innerHTML = `<tr><td colspan="5">Error: ${err.message}</td></tr>`;
  }
}

document.addEventListener('DOMContentLoaded', () => {
  document.getElementById('refreshBtn').addEventListener('click', loadDonations);
  statusFilter.addEventListener('change', loadDonations);
  loadDonations();
});
