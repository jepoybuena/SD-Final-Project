// payment-methods.js - mock-friendly payment method manager
if (!api.isLoggedIn()) {
  window.location.href = 'login.html';
}

const METHOD_LIBRARY = {
  card: {
    label: 'Credit / Debit Card',
    providers: ['Visa', 'MasterCard', 'Amex'],
    defaultLabel: 'Visa Personal',
    fields: ['cardNumber', 'expiryMonth', 'expiryYear'],
  },
  'e-wallet': {
    label: 'E-Wallet',
    providers: ['GCash', 'PayMaya', 'Grab Pay'],
    defaultLabel: 'GCash Main Wallet',
    fields: ['walletIdentifier'],
  },
  'bank-transfer': {
    label: 'Bank Transfer',
    providers: ['Direct bank deposit (2-3 days)'],
    defaultLabel: 'Direct Bank Deposit',
    fields: ['accountNumber', 'accountHolder', 'bankName'],
  },
};

const MOCK_METHODS = [
  {
    _id: 'mock-card-visa',
    type: 'card',
    label: 'Visa Personal',
    isDefault: true,
    cardDetails: { last4: '3456', brand: 'Visa', expiryMonth: 9, expiryYear: 28 },
  },
  {
    _id: 'mock-wallet-gcash',
    type: 'e-wallet',
    label: 'GCash Main',
    isDefault: false,
    walletDetails: { provider: 'GCash', identifier: '+63 918 989 8809' },
  },
  {
    _id: 'mock-bank-bpi',
    type: 'bank-transfer',
    label: 'Direct bank deposit',
    isDefault: false,
    bankDetails: { bankName: 'BPI', accountHolder: 'Summer Gordonez', accountNumber: '1234 5678 90' },
  },
];

const STORAGE_KEY = 'mockPaymentMethods';
const fallbackStore = loadFallbackMethods();

const methodsList = document.getElementById('methodsList');
const methodsHint = document.getElementById('methodsHint');
const useMockButton = document.getElementById('useMockButton');
const paymentMethodForm = document.getElementById('paymentMethodForm');
const methodTypeInput = document.getElementById('methodType');
const providerSelect = document.getElementById('providerSelect');
const labelInput = document.getElementById('labelInput');
const methodMessage = document.getElementById('methodMessage');
const methodTypeCards = document.getElementById('methodTypeCards');
const cardFields = document.getElementById('cardFields');
const walletFields = document.getElementById('walletFields');
const bankFields = document.getElementById('bankFields');

function loadFallbackMethods() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [...MOCK_METHODS];
  } catch (error) {
    return [...MOCK_METHODS];
  }
}

function saveFallbackMethods(methods) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(methods));
  } catch (error) {}
}

function setMessage(text, type = '') {
  if (!methodMessage) return;
  methodMessage.textContent = text;
  methodMessage.className = type ? `status-message ${type}` : 'status-message';
}

function renderMethods(methods) {
  if (!methodsList) return;

  if (!methods.length) {
    methodsList.innerHTML = '<p>No payment methods saved yet. Add one from the form below.</p>';
    if (methodsHint) methodsHint.textContent = 'No methods found.';
    return;
  }

  methodsList.innerHTML = methods.map((method) => {
    const title = method.type === 'card'
      ? `${method.cardDetails?.brand || 'Card'} •••• ${method.cardDetails?.last4 || '0000'}`
      : method.type === 'e-wallet'
        ? `${method.walletDetails?.provider || 'E-Wallet'} • ${method.label}`
        : `${method.bankDetails?.bankName || 'Bank'} • ${method.label}`;

    const subtitle = method.type === 'card'
      ? `Expires ${String(method.cardDetails?.expiryMonth || '--').padStart(2, '0')}/${String(method.cardDetails?.expiryYear || '--').padStart(2, '0')}`
      : method.type === 'e-wallet'
        ? method.walletDetails?.identifier || 'Wallet identifier missing'
        : `${method.bankDetails?.accountHolder || 'Account holder missing'} • ${method.bankDetails?.accountNumber || 'Account number missing'}`;

    return `
      <article class="payment-method-card ${method.isDefault ? 'is-default' : ''}">
        <div class="payment-method-card-top">
          <div>
            <strong>${title}</strong>
            <p style="margin:6px 0 0;">${subtitle}</p>
          </div>
          <span class="profile-pill">${method.isDefault ? 'Default' : 'Saved'}</span>
        </div>
        <div class="payment-method-meta">
          <span class="profile-pill">${method.type === 'card' ? 'Card' : method.type === 'e-wallet' ? 'E-Wallet' : 'Bank Transfer'}</span>
          <span class="profile-pill">${method.label}</span>
        </div>
        <div class="payment-method-actions">
          ${method.isDefault ? '<span class="payment-method-note">Default payment method</span>' : `<button class="button button-secondary button-small js-set-default" type="button" data-id="${method._id}">Set as default</button>`}
          <button class="button button-danger button-small js-delete-method" type="button" data-id="${method._id}">Delete</button>
        </div>
      </article>
    `;
  }).join('');

  if (methodsHint) {
    methodsHint.textContent = `${methods.length} method${methods.length === 1 ? '' : 's'} loaded. These are mock-safe and can sync to the API when available.`;
  }
}

function normalizeMethods(methods) {
  return [...methods].sort((left, right) => Number(Boolean(right.isDefault)) - Number(Boolean(left.isDefault)));
}

async function refreshMethodsFromApi() {
  const response = await api.getPaymentMethods();
  const methods = normalizeMethods(response?.paymentMethods || []);
  fallbackStore.splice(0, fallbackStore.length, ...methods);
  renderMethods(methods);
  saveFallbackMethods(methods);
  return methods;
}

function setActiveMethod(type) {
  methodTypeInput.value = type;

  document.querySelectorAll('.method-card').forEach((card) => {
    card.classList.toggle('is-active', card.dataset.type === type);
  });

  cardFields.classList.toggle('hidden', type !== 'card');
  walletFields.classList.toggle('hidden', type !== 'e-wallet');
  bankFields.classList.toggle('hidden', type !== 'bank-transfer');

  providerSelect.innerHTML = METHOD_LIBRARY[type].providers.map((provider, i) => `
    <label class="category-option">
      <input type="radio" name="provider" value="${provider}" ${i === 0 ? 'checked' : ''} required>
      <div class="category-card" style="padding: 12px; gap: 4px; border-radius: 12px;">
        <strong style="font-size: 0.95rem;">${provider}</strong>
      </div>
    </label>
  `).join('');
  labelInput.placeholder = METHOD_LIBRARY[type].defaultLabel;

  if (type === 'card') {
    labelInput.value = 'Visa Personal';
    if (document.getElementById('cardNumber')) document.getElementById('cardNumber').value = '4111 1111 1111 1111';
    if (document.getElementById('expiryMonth')) document.getElementById('expiryMonth').value = '09';
    if (document.getElementById('expiryYear')) document.getElementById('expiryYear').value = '28';
  } else if (type === 'e-wallet') {
    labelInput.value = 'GCash Main';
    if (document.getElementById('walletIdentifier')) document.getElementById('walletIdentifier').value = '+63 918 989 8809';
  } else {
    labelInput.value = 'Direct bank deposit';
    if (document.getElementById('accountNumber')) document.getElementById('accountNumber').value = '1234 5678 90';
    if (document.getElementById('accountHolder')) document.getElementById('accountHolder').value = 'Summer Gordonez';
    if (document.getElementById('bankName')) document.getElementById('bankName').value = 'BPI';
  }
}

function readCurrentMethods() {
  return fallbackStore.slice();
}

async function loadMethods() {
  try {
    const methods = await refreshMethodsFromApi();
    if (methods.length > 0) {
      return;
    }

    const seed = readCurrentMethods();
    fallbackStore.splice(0, fallbackStore.length, ...seed);
    renderMethods(seed);
    saveFallbackMethods(seed);
  } catch (error) {
    if (error.status === 401 || error.status === 403) {
      window.logout && window.logout();
      return;
    }

    const seed = readCurrentMethods();
    renderMethods(seed);
    if (methodsHint) methodsHint.textContent = 'API unavailable, so the page is showing mock-safe local methods.';
  }
}

async function setDefaultMethod(methodId) {
  if (!methodId) return;

  try {
    await api.setDefaultPaymentMethod(methodId);
    await loadMethods();
    setMessage('Default payment method updated.', 'success');
  } catch (error) {
    const updated = normalizeMethods(fallbackStore.map((method) => ({
      ...method,
      isDefault: method._id === methodId,
    })));
    fallbackStore.splice(0, fallbackStore.length, ...updated);
    saveFallbackMethods(updated);
    renderMethods(updated);
    setMessage('Updated locally because the API is unavailable.', 'success');
  }
}

async function deleteMethod(methodId) {
  if (!methodId) return;

  if (!window.confirm('Delete this payment method?')) return;

  try {
    await api.deletePaymentMethod(methodId);
    await loadMethods();
    setMessage('Payment method deleted.', 'success');
  } catch (error) {
    const remaining = fallbackStore.filter((method) => method._id !== methodId);
    if (remaining.length > 0 && !remaining.some((method) => method.isDefault)) {
      remaining[0].isDefault = true;
    }
    const updated = normalizeMethods(remaining);
    fallbackStore.splice(0, fallbackStore.length, ...updated);
    saveFallbackMethods(updated);
    renderMethods(updated);
    setMessage('Deleted locally because the API is unavailable.', 'success');
  }
}

function buildMethodDetails(type) {
  if (type === 'card') {
    const cardNumber = (document.getElementById('cardNumber').value || '').replace(/\s/g, '');
    const brand = document.querySelector('input[name="provider"]:checked')?.value || 'Visa';
    return {
      cardNumber,
      expiryMonth: Number(document.getElementById('expiryMonth').value),
      expiryYear: Number(document.getElementById('expiryYear').value),
      provider: brand,
    };
  }

  if (type === 'e-wallet') {
    return {
      identifier: document.getElementById('walletIdentifier').value.trim(),
      provider: document.querySelector('input[name="provider"]:checked')?.value,
    };
  }

  return {
    accountNumber: document.getElementById('accountNumber').value.trim(),
    accountHolder: document.getElementById('accountHolder').value.trim(),
    bankName: document.getElementById('bankName').value.trim() || document.querySelector('input[name="provider"]:checked')?.value,
  };
}

function buildLocalMethod(type, label, details) {
  const base = {
    _id: `mock-${type}-${Date.now()}`,
    type,
    label,
    isDefault: fallbackStore.length === 0,
  };

  if (type === 'card') {
    return {
      ...base,
      cardDetails: {
        last4: details.cardNumber.slice(-4) || '0000',
        expiryMonth: details.expiryMonth,
        expiryYear: details.expiryYear,
        brand: details.provider,
      },
    };
  }

  if (type === 'e-wallet') {
    return {
      ...base,
      walletDetails: {
        provider: details.provider,
        identifier: details.identifier,
      },
    };
  }

  return {
    ...base,
    bankDetails: {
      bankName: details.bankName,
      accountHolder: details.accountHolder,
      accountNumber: details.accountNumber,
    },
  };
}

async function submitMethod(event) {
  event.preventDefault();

  const type = methodTypeInput.value;
  const label = labelInput.value.trim();
  const details = buildMethodDetails(type);

  setMessage('Saving method...', '');
  paymentMethodForm.classList.add('loading');

  try {
    const response = await api.addPaymentMethod(type, label, details);
    const savedMethod = response?.paymentMethod;

    if (savedMethod) {
      fallbackStore.unshift(savedMethod);
      saveFallbackMethods(fallbackStore);
      renderMethods(fallbackStore);
    } else {
      throw new Error('No method returned from API');
    }

    setMessage('Payment method added successfully.', 'success');
  } catch (error) {
    const localMethod = buildLocalMethod(type, label, details);
    fallbackStore.unshift(localMethod);
    saveFallbackMethods(fallbackStore);
    renderMethods(fallbackStore);

    if (error.status === 401 || error.status === 403) {
      setMessage('Saved locally as a mock method because the API is not authenticated.', 'success');
      return;
    }

    setMessage('Saved locally as a mock method because the API is unavailable.', 'success');
  } finally {
    paymentMethodForm.classList.remove('loading');
  }
}

if (methodsList) {
  methodsList.addEventListener('click', (event) => {
    const defaultButton = event.target.closest('.js-set-default');
    const deleteButton = event.target.closest('.js-delete-method');

    if (defaultButton) {
      setDefaultMethod(defaultButton.dataset.id);
      return;
    }

    if (deleteButton) {
      deleteMethod(deleteButton.dataset.id);
    }
  });
}

if (methodTypeCards) {
  methodTypeCards.addEventListener('click', (event) => {
    const button = event.target.closest('.method-card');
    if (!button) return;
    setActiveMethod(button.dataset.type);
  });
}

if (paymentMethodForm) {
  paymentMethodForm.addEventListener('submit', submitMethod);
}

if (useMockButton) {
  useMockButton.addEventListener('click', () => {
    fallbackStore.splice(0, fallbackStore.length, ...normalizeMethods(MOCK_METHODS));
    saveFallbackMethods(fallbackStore);
    renderMethods(fallbackStore);
    setMessage('Mock samples loaded.', 'success');
  });
}

setActiveMethod('card');
loadMethods();