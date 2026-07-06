// deposit.js - handles deposit form
if (!api.isLoggedIn()) {
  window.location.href = 'login.html';
}

async function loadWalletInfo() {
  try {
    const profile = await api.getUserProfile();
    const deposits = await api.getUserDeposits();
    document.getElementById('walletBalance').textContent = window.formatCurrency(profile.user.walletBalance);

    let total = 0;
    if (deposits.deposits) {
      total = deposits.deposits.reduce((sum, d) => sum + d.amount, 0);
    }
    document.getElementById('totalDeposited').textContent = window.formatCurrency(total);
  } catch (error) {
    console.error('Error loading wallet:', error);
    if (error.status === 401 || error.status === 403) {
      api.logout();
      window.location.href = 'login.html';
    }
  }
}

const depositForm = document.getElementById('depositForm');
if (depositForm) {
  const radioInputs = document.querySelectorAll('input[name="method"]');
  radioInputs.forEach(input => {
    input.addEventListener('change', (e) => {
      document.querySelectorAll('.deposit-method').forEach(label => label.classList.remove('selected'));
      if (e.target.closest('.deposit-method')) {
        e.target.closest('.deposit-method').classList.add('selected');
      }
    });
  });


  depositForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const amount = parseFloat(document.getElementById('amount').value);
    const method = document.querySelector('input[name="method"]:checked')?.value;
    const messageDiv = document.getElementById('message');

    messageDiv.innerHTML = '';
    depositForm.classList.add('loading');

    try {
      const deposit = await api.createDeposit(method, amount, 'dep_' + Date.now(), '1234');
      sessionStorage.setItem('currentDeposit', JSON.stringify({
        id: deposit.deposit._id,
        method: method,
        amount: amount
      }));
      window.location.href = 'deposit-review.html';
    } catch (error) {
      if (error.status === 401 || error.status === 403) {
        api.logout();
        window.location.href = 'login.html';
        return;
      }
      messageDiv.innerHTML = `<div class="error">✗ Error: ${error.message}</div>`;
    } finally {
      depositForm.classList.remove('loading');
    }
  });
}

loadWalletInfo();
