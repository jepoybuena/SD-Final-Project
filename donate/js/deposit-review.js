// deposit-review.js - handles deposit review and processing
if (!api.isLoggedIn()) {
  window.location.href = 'login.html';
}

let currentDeposit = null;

async function loadReview() {
  const depositData = sessionStorage.getItem('currentDeposit');
  if (!depositData) {
    window.location.href = 'deposit.html';
    return;
  }

  currentDeposit = JSON.parse(depositData);
  const methodNames = { card: 'Credit / Debit Card', 'e-wallet': 'E-Wallet', 'bank-transfer': 'Bank Transfer' };
  document.getElementById('methodDisplay').textContent = methodNames[currentDeposit.method] || currentDeposit.method;
  document.getElementById('amountDisplay').textContent = window.formatCurrency(currentDeposit.amount);
  document.getElementById('feeDisplay').textContent = window.formatCurrency(0);
  document.getElementById('totalDisplay').textContent = window.formatCurrency(currentDeposit.amount);

  let methodFields = '';
  if (currentDeposit.method === 'card') {
    methodFields = `
      <label>
        <span>Card Number</span>
        <input type="text" id="cardNumber" placeholder="4532 1234 5678 9010" maxlength="19" required>
      </label>
      <label>
        <span>Expiry Date</span>
        <input type="text" id="cardExpiry" placeholder="MM/YY" maxlength="5" required>
      </label>
      <label>
        <span>CVV</span>
        <input type="text" id="cardCVV" placeholder="123" maxlength="4" required>
      </label>
    `;
  } else if (currentDeposit.method === 'e-wallet') {
    methodFields = `
      <div style="text-align: center; margin-bottom: 16px;">
        <p><strong>Scan QR Code to Pay</strong></p>
        <img src="assets/images/qrcodemock.jpg" alt="QR Code" style="margin: 16px 0; border-radius: 8px; border: 2px solid var(--primary-strong); padding: 8px; background: white;" width="150" height="150">
        <p style="font-size: 0.9rem; color: var(--muted);">Or enter your details below</p>
      </div>
      <label style="margin-bottom: 12px;">
        <span>E-Wallet Provider</span>
        <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; margin-top: 10px;">
          <label class="category-option">
            <input type="radio" name="walletProvider" value="gcash" required>
            <div class="category-card">
              <strong style="font-size: 0.95rem;">GCash</strong>
            </div>
          </label>
          <label class="category-option">
            <input type="radio" name="walletProvider" value="paymaya">
            <div class="category-card">
              <strong style="font-size: 0.95rem;">PayMaya</strong>
            </div>
          </label>
          <label class="category-option">
            <input type="radio" name="walletProvider" value="grabpay">
            <div class="category-card">
              <strong style="font-size: 0.95rem;">Grab Pay</strong>
            </div>
          </label>
        </div>
      </label>
      <label>
        <span>Mobile Number</span>
        <input type="tel" id="walletNumber" placeholder="+63 9XX XXX XXXX" required>
      </label>
    `;
  } else if (currentDeposit.method === 'bank-transfer') {
    methodFields = `
      <div style="background: var(--surface); padding: 16px; border-radius: 8px; border: 1px solid var(--border); text-align: center;">
        <p><strong>Bank Account Details:</strong></p>
        <div style="background: white; padding: 12px; border-radius: 8px; display: inline-block; margin: 12px 0;">
          <img src="assets/images/qrcodemock.jpg" alt="Bank QR" width="120" height="120">
        </div>
        <p>Bank: DonateHub Financial Partners</p>
        <p>Account: 1234567890</p>
        <p>Reference: DEPOSIT-${Math.random().toString(36).substr(2, 9).toUpperCase()}</p>
        <p style="margin-top: 12px; font-size: 0.9rem; color: var(--muted);">Please transfer the amount and your wallet will be credited within 2-3 business days.</p>
      </div>
    `;
  }

  document.getElementById('methodFields').innerHTML = methodFields;
}

document.getElementById('paymentForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const form = e.target;
  const message = document.getElementById('message');
  message.innerHTML = '';
  form.classList.add('loading');

  try {
    let paymentDetails = {};
    if (currentDeposit.method === 'card') {
      paymentDetails = {
        cardNumber: document.getElementById('cardNumber').value.replace(/\s/g, ''),
        cardExpiry: document.getElementById('cardExpiry').value,
        cardCVV: document.getElementById('cardCVV').value,
      };
    } else if (currentDeposit.method === 'e-wallet') {
      const selectedProvider = document.querySelector('input[name="walletProvider"]:checked');
      if (!selectedProvider) throw new Error('Please select an E-Wallet Provider');
      paymentDetails = {
        provider: selectedProvider.value,
        identifier: document.getElementById('walletNumber').value,
      };
    } else if (currentDeposit.method === 'bank-transfer') {
      paymentDetails = { type: 'bank_transfer', bankName: 'DonateHub Financial Partners' };
    }

    const result = await api.processDepositPayment(currentDeposit.id, paymentDetails);
    message.innerHTML = `<div style="color: #277c2d; padding: 12px; background: #e6ffed; border-radius: 8px;">✓ Deposit processed! Redirecting...</div>`;

    sessionStorage.setItem('depositSuccess', JSON.stringify({
      transactionId: result.deposit.transactionId || result.deposit._id,
      amount: currentDeposit.amount,
      method: currentDeposit.method,
      status: result.deposit.status
    }));

    setTimeout(() => {
      sessionStorage.removeItem('currentDeposit');
      window.location.href = 'deposit-success.html';
    }, 1500);
  } catch (error) {
    if (error.status === 401 || error.status === 403) {
      api.logout();
      window.location.href = 'login.html';
      return;
    }
    message.innerHTML = `<div class="error">✗ Error: ${error.message}</div>`;
  } finally {
    form.classList.remove('loading');
  }
});

loadReview();
