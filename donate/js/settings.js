// settings.js - loads and updates the logged-in user's profile
if (!api.isLoggedIn()) {
  window.location.href = 'login.html';
}

const settingsForm = document.getElementById('settingsForm');
const profileStatus = document.getElementById('profileStatus');
const settingsMessage = document.getElementById('settingsMessage');
const signOutButton = document.getElementById('signOutButton');

const formatCurrency = (value) => {
  if (typeof window !== 'undefined' && window.formatCurrency && window.formatCurrency !== formatCurrency) return window.formatCurrency(value);
  const num = Number(value || 0);
  return '$' + num.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
};

function formatPaymentMethod(method) {
  if (!method) return 'No default method';

  if (method.type === 'card' && method.cardDetails?.last4) {
    const brand = method.cardDetails.brand || 'Card';
    return `${brand} •••• ${method.cardDetails.last4}`;
  }

  if (method.type === 'e-wallet' && method.walletDetails?.provider) {
    return `${method.walletDetails.provider} (${method.label || 'Wallet'})`;
  }

  if (method.type === 'bank-transfer' && method.bankDetails?.bankName) {
    return `${method.bankDetails.bankName} (${method.label || 'Bank'})`;
  }

  return method.label || method.type || 'Payment method';
}

function setMessage(element, text, type = '') {
  if (!element) return;
  element.textContent = text;
  element.className = type ? `status-message ${type}` : 'status-message';
}

function renderPaymentSummary(user, paymentMethods) {
  const summary = document.getElementById('paymentSummary');
  if (!summary) return;

  const defaultMethod = paymentMethods.find((method) => method.isDefault) || user.preferredPaymentMethod;
  summary.innerHTML = `
    <div><strong>Payment methods</strong><span>${paymentMethods.length} saved</span></div>
    <div><strong>Default method</strong><span>${formatPaymentMethod(defaultMethod)}</span></div>
    <div><strong>Wallet balance</strong><span>${formatCurrency(user.walletBalance)}</span></div>
  `;
}

async function loadSettings() {
  try {
    const [profileResponse, methodsResponse] = await Promise.all([
      api.getUserProfile(),
      api.getPaymentMethods(),
    ]);

    const user = profileResponse?.user;
    const paymentMethods = methodsResponse?.paymentMethods || [];

    if (!user) throw new Error('Profile data is unavailable');

    document.getElementById('name').value = user.name || '';
    document.getElementById('email').value = user.email || '';
    document.getElementById('phone').value = user.phone || '';

    setMessage(profileStatus, 'Profile loaded from your account.', 'success');
    renderPaymentSummary(user, paymentMethods);
  } catch (error) {
    if (error.status === 401 || error.status === 403) {
      window.logout && window.logout();
      return;
    }

    setMessage(profileStatus, `Unable to load profile: ${error.message}`, 'error');
    setMessage(settingsMessage, '', '');
  }
}

if (settingsForm) {
  settingsForm.addEventListener('submit', async (event) => {
    event.preventDefault();

    const name = document.getElementById('name').value.trim();
    const phone = document.getElementById('phone').value.trim();

    setMessage(settingsMessage, 'Saving changes...', '');
    settingsForm.classList.add('loading');

    try {
      const result = await api.updateProfile(name, phone);
      const updatedUser = result?.user || {};

      document.getElementById('name').value = updatedUser.name || name;
      document.getElementById('phone').value = updatedUser.phone || phone;

      setMessage(settingsMessage, 'Changes saved successfully.', 'success');
      setMessage(profileStatus, 'Profile synced with the API.', 'success');
    } catch (error) {
      if (error.status === 401 || error.status === 403) {
        window.logout && window.logout();
        return;
      }

      setMessage(settingsMessage, `Save failed: ${error.message}`, 'error');
    } finally {
      settingsForm.classList.remove('loading');
    }
  });
}

if (signOutButton) {
  signOutButton.addEventListener('click', () => {
    window.logout && window.logout();
  });
}

document.addEventListener('DOMContentLoaded', loadSettings);