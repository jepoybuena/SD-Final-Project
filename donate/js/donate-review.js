// donate-review.js - handles review and payment processing
if (!api.isLoggedIn()) {
  window.location.href = 'login.html';
}

let currentDonation = null;
let selectedPaymentMethodId = null;
let availablePaymentMethods = [];

async function loadReview() {
  const donationData = sessionStorage.getItem('currentDonation');
  if (!donationData) {
    window.location.href = 'donate.html';
    return;
  }

  currentDonation = JSON.parse(donationData);
  document.getElementById('categoryDisplay').textContent = currentDonation.category.charAt(0).toUpperCase() + currentDonation.category.slice(1);
  document.getElementById('amountDisplay').textContent = window.formatCurrency(currentDonation.amount);
  document.getElementById('feeDisplay').textContent = window.formatCurrency(0);
  document.getElementById('totalDisplay').textContent = window.formatCurrency(currentDonation.amount);
  if (currentDonation.notes) {
    document.getElementById('notesDisplay').textContent = 'Note: ' + currentDonation.notes;
  }

  // Load saved payment methods and wallet
  try {
    const profileRes = await api.getUserProfile();
    const walletBalance = profileRes?.user?.walletBalance || 0;
    
    let methodsHTML = `
      <div class="payment-method selected" data-method-id="wallet" id="walletMethodEl">
        <strong>Wallet Balance</strong>
        <p>${window.formatCurrency(walletBalance)} available</p>
      </div>
    `;

    const methods = await api.getPaymentMethods();
    availablePaymentMethods = methods.paymentMethods || [];
    if (methods.paymentMethods && methods.paymentMethods.length > 0) {
      methodsHTML += methods.paymentMethods.map(method => `
        <div class="payment-method" data-method-id="${method._id}">
          <strong>${method.label || method.type}</strong>
          <p>${method.type === 'card'
            ? `${method.cardDetails?.brand || 'Card'} •••• ${method.cardDetails?.last4 || '0000'}`
            : method.type === 'e-wallet'
              ? `${method.walletDetails?.provider || 'E-Wallet'}${method.walletDetails?.identifier ? ' • ' + method.walletDetails.identifier : ''}`
              : `${method.bankDetails?.bankName || 'Bank'} • ${method.bankDetails?.accountNumber || 'Account'}`}</p>
        </div>
      `).join('');
    }
    const pmEl = document.getElementById('paymentMethods');
    if (pmEl) pmEl.innerHTML = methodsHTML;
    selectedPaymentMethodId = 'wallet';
  } catch (error) {
    if (error.status === 401 || error.status === 403) {
      api.logout();
      window.location.href = 'login.html';
      return;
    }
    console.log('Error loading payment methods:', error);
  }
}

function getSelectedPaymentMethod() {
  if (selectedPaymentMethodId === 'wallet') {
    return {
      id: 'wallet',
      type: 'wallet',
      label: 'Wallet Balance',
      paymentDetails: { type: 'wallet' },
    };
  }

  const method = availablePaymentMethods.find((entry) => entry._id === selectedPaymentMethodId);
  if (!method) return null;

  return {
    id: method._id,
    type: method.type,
    label: method.label || method.type,
    paymentDetails: {
      type: method.type,
      methodId: method._id,
    },
  };
}

function selectPaymentMethod(methodId) {
  selectedPaymentMethodId = methodId;
  document.querySelectorAll('.payment-method').forEach(el => el.classList.remove('selected'));
  const el = document.querySelector(`.payment-method[data-method-id="${methodId}"]`);
  if (el) el.classList.add('selected');
}

// Attach handlers after DOM ready
document.addEventListener('DOMContentLoaded', () => {
  try {
    const pmEl = document.getElementById('paymentMethods');
    if (pmEl) {
      pmEl.addEventListener('click', (e) => {
        const node = e.target.closest('.payment-method');
        if (node) selectPaymentMethod(node.dataset.methodId);
      });
    }

    const paymentForm = document.getElementById('paymentForm');
    if (paymentForm) {
      paymentForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const form = e.target;
        const formMessage = document.getElementById('formMessage');
        formMessage.innerHTML = '';
        form.classList.add('loading');

        try {
          if (!selectedPaymentMethodId) {
            throw new Error('Please select a payment method');
          }

          const paymentMethod = getSelectedPaymentMethod();
          if (!paymentMethod) {
            throw new Error('Selected payment method is unavailable');
          }

          sessionStorage.setItem('pendingDonationConfirmation', JSON.stringify({
            donationId: currentDonation.id,
            category: currentDonation.category,
            amount: currentDonation.amount,
            notes: currentDonation.notes || '',
            paymentMethod,
            createdAt: new Date().toISOString(),
          }));

          window.location.href = 'donate-confirmation.html';
        } catch (error) {
          if (error.status === 401 || error.status === 403) { window.logout && window.logout(); return; }
          formMessage.innerHTML = `<div class="error">✗ Error: ${error.message}</div>`;
        } finally {
          form.classList.remove('loading');
        }
      });
    }
  } catch (e) {
    console.error('donate-review init error', e);
  }
});

loadReview();
