// deposit-success.js
if (!api.isLoggedIn()) {
  window.location.href = 'login.html';
}

function showSuccess() {
  const successData = sessionStorage.getItem('depositSuccess');
  if (!successData) {
    window.location.href = 'dashboard.html';
    return;
  }

  const data = JSON.parse(successData);
  const methodNames = {
    'card': 'Credit / Debit Card',
    'ewallet': 'E-Wallet',
    'bank': 'Bank Transfer'
  };

  document.getElementById('transactionId').textContent = data.transactionId || '-';
  document.getElementById('method').textContent = methodNames[data.method] || data.method;
  document.getElementById('amount').textContent = window.formatCurrency(data.amount);
  document.getElementById('status').textContent = data.status || 'Processing';
  document.getElementById('date').textContent = new Date().toLocaleDateString('en-US', {
    year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit'
  });

  sessionStorage.removeItem('depositSuccess');
}

showSuccess();
