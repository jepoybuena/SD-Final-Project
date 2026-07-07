// donate-confirmation.js - final mock confirmation step before success
if (!api.isLoggedIn()) {
  window.location.href = 'login.html';
}

const confirmationMessage = document.getElementById('confirmationMessage');
const confirmButton = document.getElementById('confirmButton');
const cancelButton = document.getElementById('cancelButton');

function setStatus(text, type = '') {
  if (!confirmationMessage) return;
  confirmationMessage.textContent = text;
  confirmationMessage.className = type ? `status-message ${type}` : 'status-message';
}

function formatAmount(amount) {
  return window.formatCurrency(amount);
}

function loadConfirmation() {
  const raw = sessionStorage.getItem('pendingDonationConfirmation');
  if (!raw) {
    window.location.href = 'donate.html';
    return null;
  }

  const data = JSON.parse(raw);
  document.getElementById('confirmCategory').textContent = data.category.charAt(0).toUpperCase() + data.category.slice(1);
  document.getElementById('confirmAmount').textContent = formatAmount(data.amount);
  document.getElementById('confirmMethod').textContent = data.paymentMethod?.label || data.paymentMethod?.type || 'Wallet Balance';
  document.getElementById('confirmNotes').textContent = data.notes ? data.notes : 'None';

  return data;
}

async function loadWalletBalance() {
  try {
    const profile = await api.getUserProfile();
    const balance = profile?.user?.walletBalance || 0;
    document.getElementById('confirmWallet').textContent = `${formatAmount(balance)} available`;
  } catch (error) {
    document.getElementById('confirmWallet').textContent = '$0.00 available';
  }
}

async function completeDonation(data) {
  setStatus('Completing your donation...', '');
  confirmButton.disabled = true;

  try {
    const profile = await api.getUserProfile();
    const walletBalance = profile?.user?.walletBalance || 0;
    const isWallet = data.paymentMethod?.type === 'wallet';

    if (isWallet && walletBalance < data.amount) {
      throw new Error('Insufficient wallet balance for this donation');
    }

    // Process the payment through the backend API
    const result = await api.processDonationPayment(data.donationId, data.paymentMethod.paymentDetails);

    const transactionId = result.paymentResponse?.transactionId || result.donation?.transactionId || `${isWallet ? 'WAL' : 'DON'}_${Date.now()}_${Math.random().toString(36).slice(2, 7).toUpperCase()}`;

    sessionStorage.setItem('donationSuccess', JSON.stringify({
      transactionId,
      amount: data.amount,
      category: data.category,
      status: result.donation?.status || 'Completed',
      paymentMethod: data.paymentMethod?.label || data.paymentMethod?.type || 'Wallet Balance',
      date: new Date().toISOString(),
    }));
    sessionStorage.removeItem('pendingDonationConfirmation');
    sessionStorage.removeItem('currentDonation');

    setStatus('Donation confirmed. Redirecting to your receipt...', 'success');
    setTimeout(() => { window.location.href = 'donate-success.html'; }, 1200);
  } catch (error) {
    setStatus(error.message || 'Unable to confirm donation', 'error');
    confirmButton.disabled = false;
  }
}

const confirmationData = loadConfirmation();
if (confirmationData) {
  loadWalletBalance();
}

if (confirmButton) {
  confirmButton.addEventListener('click', () => {
    if (confirmationData) {
      completeDonation(confirmationData);
    }
  });
}

if (cancelButton) {
  cancelButton.addEventListener('click', () => {
    window.location.href = 'donate-review.html';
  });
}