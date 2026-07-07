// analytics.js - mock analytics
if (!api.isLoggedIn()) { window.location.href = 'admin-login.html'; }

const mockData = [
  { category: 'education', count: 420, total: 12400, monthly: [1400, 2100, 1800, 2400, 1700, 3000] },
  { category: 'health', count: 320, total: 9800, monthly: [900, 1400, 1300, 2600, 1900, 1700] },
  { category: 'environment', count: 200, total: 6400, monthly: [500, 800, 1200, 1100, 1600, 1200] },
  { category: 'community', count: 305, total: 8400, monthly: [1000, 1200, 1700, 1500, 1300, 1700] },
];

const categoryPalette = {
  education: ['#3b82f6', '#2563eb'],
  health: ['#d63031', '#a02929'],
  environment: ['#10b981', '#059669'],
  community: ['#8cc63f', '#6b9b2d'],
};

const reportPeriodInput = document.getElementById('reportPeriod');
const reportTitle = document.getElementById('reportTitle');
const reportCopy = document.getElementById('reportCopy');
const overviewTitle = document.getElementById('overviewTitle');
const graphTitle = document.getElementById('graphTitle');
const revenueLabel = document.getElementById('revenueLabel');
const donationLabel = document.getElementById('donationLabel');
const activeUsersLabel = document.getElementById('activeUsersLabel');
const avgDonationLabel = document.getElementById('avgDonationLabel');

function getSelectedPeriod() {
  if (!reportPeriodInput || !reportPeriodInput.value) return new Date();
  const [year, month] = reportPeriodInput.value.split('-').map(Number);
  return new Date(year, month - 1, 1);
}

function formatPeriod(date) {
  return date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
}

function syncPeriodLabels() {
  const selectedDate = getSelectedPeriod();
  const periodLabel = formatPeriod(selectedDate);

  if (reportTitle) reportTitle.textContent = `Monthly Analytics - ${periodLabel}`;
  if (overviewTitle) overviewTitle.textContent = `${periodLabel} Overview`;
  if (graphTitle) graphTitle.textContent = `${periodLabel} Category Trends`;
  if (reportCopy) {
    reportCopy.textContent = `Platform-wide reporting for ${periodLabel} with per-category trend graphs, category totals, and quick operational context for the DonateHub admin team.`;
  }
  if (revenueLabel) revenueLabel.textContent = `Revenue in ${periodLabel}`;
  if (donationLabel) donationLabel.textContent = `Total Donations in ${periodLabel}`;
  if (activeUsersLabel) activeUsersLabel.textContent = `Active Users in ${periodLabel}`;
  if (avgDonationLabel) avgDonationLabel.textContent = `Average Donation in ${periodLabel}`;
}

function buildMountainPath(values, width, height, padding) {
  const innerWidth = width - padding * 2;
  const innerHeight = height - padding * 2;
  const maxValue = Math.max(...values, 1);
  const stepX = innerWidth / (values.length - 1);

  const points = values.map((value, index) => {
    const x = padding + (stepX * index);
    const y = padding + innerHeight - ((value / maxValue) * innerHeight);
    return { x, y };
  });

  const linePath = `M ${points.map((point) => `${point.x},${point.y}`).join(' L ')}`;
  const areaPath = `${linePath} L ${padding + innerWidth},${padding + innerHeight} L ${padding},${padding + innerHeight} Z`;

  return { points, linePath, areaPath };
}

function renderReportTable() {
  const tableBody = document.getElementById('reportTableBody');
  if (!tableBody) return;

  const trendMonths = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
  const max = Math.max(...mockData.map((entry) => entry.total));

  tableBody.innerHTML = mockData.map((entry) => {
    const pct = Math.max(10, Math.round((entry.total / max) * 100));
    return `
      <tr>
        <td>${entry.category}</td>
        <td>$${entry.total.toLocaleString()}</td>
        <td>${entry.count}</td>
        <td>${trendMonths.join(' • ')}</td>
      </tr>
    `;
  }).join('');
}

function renderCategoryGraphs() {
  const el = document.getElementById('categoryGraphs');
  if (!el) return;

  el.innerHTML = mockData.map((entry) => {
    const width = 520;
    const height = 190;
    const padding = 18;
    const { points, linePath, areaPath } = buildMountainPath(entry.monthly, width, height, padding);
    const [startColor, endColor] = categoryPalette[entry.category] || ['#8cc63f', '#6b9b2d'];

    return `
      <article class="graph-card">
        <div class="graph-topline">
          <strong>${entry.category}</strong>
          <span>$${entry.total.toLocaleString()} total</span>
        </div>
        <svg class="mountain-chart" viewBox="0 0 ${width} ${height}" role="img" aria-label="${entry.category} monthly trend">
          <defs>
            <linearGradient id="grad-${entry.category}" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="${startColor}" stop-opacity="0.55"></stop>
              <stop offset="100%" stop-color="${endColor}" stop-opacity="0.05"></stop>
            </linearGradient>
          </defs>
          <line class="chart-axis" x1="18" y1="172" x2="502" y2="172"></line>
          <path d="${areaPath}" fill="url(#grad-${entry.category})"></path>
          <path class="chart-line" d="${linePath}"></path>
          <g class="chart-points">
            ${points.map((point) => `<circle cx="${point.x}" cy="${point.y}" r="4"></circle>`).join('')}
          </g>
        </svg>
        <div class="chart-footer">
          <span><strong>${entry.count}</strong> donations this month</span>
          <span>Peak month: ${Math.max(...entry.monthly).toLocaleString()}</span>
        </div>
      </article>
    `;
  }).join('');
}

document.addEventListener('DOMContentLoaded', () => {
  if (reportPeriodInput) {
    const now = new Date();
    const monthValue = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
    reportPeriodInput.value = monthValue;
    reportPeriodInput.addEventListener('change', () => {
      syncPeriodLabels();
      renderReportTable();
      renderCategoryGraphs();
    });
  }

  syncPeriodLabels();
  renderReportTable();
  renderCategoryGraphs();
  const refreshBtn = document.getElementById('refreshBtn');
  if (refreshBtn) {
    refreshBtn.addEventListener('click', () => {
      syncPeriodLabels();
      renderReportTable();
      renderCategoryGraphs();
    });
  }
});
