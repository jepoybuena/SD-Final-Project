// donate.js - handles donation form
if (!api.isLoggedIn()) {
  window.location.href = 'login.html';
}

const donateForm = document.getElementById('donateForm');
const donateMessageDiv = document.getElementById('message');

if (donateForm) {
  donateForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const category = document.querySelector('input[name="category"]:checked')?.value;
    const amount = parseFloat(document.getElementById('amount').value);

    donateMessageDiv.innerHTML = '';
    donateForm.classList.add('loading');

    try {
      const donation = await api.createDonation(category, amount, null);
      sessionStorage.setItem('currentDonation', JSON.stringify({
        id: donation.donation._id,
        category: category,
        amount: amount
      }));
      window.location.href = 'donate-review.html';
    } catch (error) {
      if (error.status === 401 || error.status === 403) {
        api.logout();
        window.location.href = 'login.html';
        return;
      }
      donateMessageDiv.innerHTML = `<div class="error">✗ Error: ${error.message}</div>`;
    } finally {
      donateForm.classList.remove('loading');
    }
  });
}
