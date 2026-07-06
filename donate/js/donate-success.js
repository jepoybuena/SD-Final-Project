// donate-success.js
if (!api.isLoggedIn()) {
  window.location.href = 'login.html';
}

function showSuccess() {
  const successData = sessionStorage.getItem('donationSuccess');
  if (!successData) {
    window.location.href = 'dashboard.html';
    return;
  }

  const data = JSON.parse(successData);
  document.getElementById('transactionId').textContent = data.transactionId || '-';
  document.getElementById('category').textContent = (data.category?.charAt(0).toUpperCase() + data.category?.slice(1)) || '-';
  document.getElementById('amount').textContent = window.formatCurrency(data.amount);
  document.getElementById('status').textContent = data.status || 'Completed';
  const receipt = document.querySelector('.receipt');
  const dateRow = document.getElementById('date')?.closest('.receipt-row');
  if (receipt && dateRow && !document.getElementById('paymentMethod')) {
    const paymentRow = document.createElement('div');
    paymentRow.className = 'receipt-row';
    paymentRow.id = 'paymentMethodRow';
    paymentRow.innerHTML = `<span>Payment Method</span><strong id="paymentMethod">${data.paymentMethod || 'Wallet Balance'}</strong>`;
    receipt.insertBefore(paymentRow, dateRow);
  }
  document.getElementById('date').textContent = new Date().toLocaleDateString('en-US', {
    year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit'
  });

  sessionStorage.removeItem('donationSuccess');
}

showSuccess();
