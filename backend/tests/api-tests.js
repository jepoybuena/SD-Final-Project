/**
 * DonateHub Automated API Test Suite
 * Runs the documented test cases (Table 14 of the Final Documentation)
 * against a live deployment and writes evidence files.
 *
 * Usage:  node tests/api-tests.js [baseUrl]
 * Default baseUrl: https://donatehub-seven.vercel.app
 */

const path = require('path');
const fs = require('fs');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const BASE = process.argv[2] || 'https://donatehub-seven.vercel.app';
const stamp = Date.now();
const donorEmail = `qa.donor.${stamp}@donatehub-test.com`;
const adminEmail = `qa.admin.${stamp}@donatehub-test.com`;
const PASSWORD = 'QaTestPass123';

const results = [];
const log = [];

async function call(method, endpoint, { token, body } = {}) {
  const res = await fetch(`${BASE}${endpoint}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });
  let data = null;
  try { data = await res.json(); } catch (e) { /* non-JSON */ }
  log.push({ method, endpoint, requestBody: body || null, status: res.status, response: data });
  return { status: res.status, data };
}

function record(id, scenario, expected, actualDesc, pass) {
  results.push({ id, scenario, expected, actual: actualDesc, status: pass ? 'PASS' : 'FAIL' });
  console.log(`${pass ? '✓ PASS' : '✗ FAIL'}  ${id}  ${scenario}`);
  if (!pass) console.log(`         expected: ${expected} | actual: ${actualDesc}`);
}

async function promoteToAdmin(email) {
  const mongoose = require('mongoose');
  await mongoose.connect(process.env.MONGODB_URI);
  const User = require('../models/User');
  await User.updateOne({ email }, { $set: { isAdmin: true, role: 'admin' } });
  await mongoose.disconnect();
}

(async () => {
  console.log(`\nDonateHub API Test Suite — target: ${BASE}\n`);

  // TC-18: Health check
  let r = await call('GET', '/api/health');
  record('TC-18', 'GET /api/health on production URL', '200 + status JSON',
    `${r.status} ${JSON.stringify(r.data)}`, r.status === 200 && !!r.data.status);

  // TC-01: Register valid
  r = await call('POST', '/api/auth/register', { body: { name: 'QA Donor', email: donorEmail, phone: '09171234567', password: PASSWORD } });
  const donorToken = r.data?.token;
  record('TC-01', 'Register with valid name, email, phone, 8+ char password', '201 + JWT',
    `${r.status}, token ${donorToken ? 'returned' : 'MISSING'}`, r.status === 201 && !!donorToken);

  // TC-02: Duplicate email
  r = await call('POST', '/api/auth/register', { body: { name: 'QA Donor', email: donorEmail, phone: '09171234567', password: PASSWORD } });
  record('TC-02', 'Register with an already-used email', '400 duplicate message',
    `${r.status} "${r.data?.message}"`, r.status === 400);

  // TC-03: Short password
  r = await call('POST', '/api/auth/register', { body: { name: 'QA Short', email: `qa.short.${stamp}@donatehub-test.com`, phone: '09171234567', password: 'short' } });
  record('TC-03', 'Register with password shorter than 8 characters', '400 validation error',
    `${r.status} "${r.data?.message}"`, r.status === 400);

  // TC-04: Login correct
  r = await call('POST', '/api/auth/login', { body: { email: donorEmail, password: PASSWORD } });
  record('TC-04', 'Login with correct credentials', '200 + JWT',
    `${r.status}, token ${r.data?.token ? 'returned' : 'MISSING'}`, r.status === 200 && !!r.data?.token);

  // TC-05: Wrong password
  r = await call('POST', '/api/auth/login', { body: { email: donorEmail, password: 'WrongPass999' } });
  record('TC-05', 'Login with wrong password', '401 Invalid credentials',
    `${r.status} "${r.data?.message}"`, r.status === 401);

  // TC-06: Protected route without token
  r = await call('GET', '/api/users/profile');
  record('TC-06', 'Access /api/users/profile without token', '401 Unauthorized',
    `${r.status} "${r.data?.message}"`, r.status === 401);

  // TC-07: Admin route with donor token
  r = await call('GET', '/api/admin/stats', { token: donorToken });
  record('TC-07', 'Access /api/admin/stats with donor (non-admin) token', '403 Forbidden',
    `${r.status} "${r.data?.message}"`, r.status === 403);

  // TC-08: Add card payment method
  r = await call('POST', '/api/users/payment-methods', { token: donorToken, body: { type: 'card', label: 'QA Visa', cardNumber: '4111111111111111', expiryMonth: 12, expiryYear: 2030 } });
  const cardMethodId = r.data?.paymentMethod?._id;
  record('TC-08', 'Add card payment method with valid details', '201, last4 stored only',
    `${r.status}, last4=${r.data?.paymentMethod?.cardDetails?.last4}`, r.status === 201 && r.data?.paymentMethod?.cardDetails?.last4 === '1111');

  // TC-09: Add e-wallet + set default
  r = await call('POST', '/api/users/payment-methods', { token: donorToken, body: { type: 'e-wallet', label: 'QA GCash', identifier: '09171234567', provider: 'GCash' } });
  const walletMethodId = r.data?.paymentMethod?._id;
  r = await call('PUT', `/api/users/payment-methods/${walletMethodId}/default`, { token: donorToken });
  record('TC-09', 'Set a payment method as default', '200, isDefault true',
    `${r.status}, isDefault=${r.data?.paymentMethod?.isDefault}`, r.status === 200 && r.data?.paymentMethod?.isDefault === true);

  // TC-10: Delete payment method
  r = await call('DELETE', `/api/users/payment-methods/${walletMethodId}`, { token: donorToken });
  record('TC-10', 'Delete a payment method', '200 deleted',
    `${r.status} "${r.data?.message}"`, r.status === 200);

  // TC-11: Deposit $100 via e-wallet and process
  r = await call('POST', '/api/deposits', { token: donorToken, body: { method: 'e-wallet', amount: 100, reference: 'QA-TOPUP' } });
  const depositId = r.data?.deposit?._id;
  r = await call('POST', '/api/deposits/process', { token: donorToken, body: { depositId, paymentDetails: { identifier: '09171234567', provider: 'GCash' } } });
  const depositTxn = r.data?.deposit?.transactionId;
  let prof = await call('GET', '/api/users/profile', { token: donorToken });
  record('TC-11', 'Create deposit ($100, e-wallet) and process it', 'completed, wallet +$100, transactionId issued',
    `deposit=${r.data?.deposit?.status}, txn=${depositTxn ? 'issued' : 'none'}, wallet=$${prof.data?.user?.walletBalance}`,
    r.data?.deposit?.status === 'completed' && !!depositTxn && prof.data?.user?.walletBalance === 100);

  // TC-12: Donation $50 education from wallet
  r = await call('POST', '/api/donations', { token: donorToken, body: { category: 'education', amount: 50, notes: 'QA donation' } });
  const donationId = r.data?.donation?._id;
  r = await call('POST', '/api/donations/process', { token: donorToken, body: { donationId, paymentDetails: { type: 'wallet' } } });
  prof = await call('GET', '/api/users/profile', { token: donorToken });
  record('TC-12', 'Donation ($50, education) paid from sufficient wallet', 'completed, wallet -$50, totalDonated +$50',
    `donation=${r.data?.donation?.status}, wallet=$${prof.data?.user?.walletBalance}, totalDonated=$${prof.data?.user?.totalDonated}`,
    r.data?.donation?.status === 'completed' && prof.data?.user?.walletBalance === 50 && prof.data?.user?.totalDonated === 50);

  // TC-13: Donation exceeding wallet balance
  r = await call('POST', '/api/donations', { token: donorToken, body: { category: 'food', amount: 500 } });
  const bigDonationId = r.data?.donation?._id;
  r = await call('POST', '/api/donations/process', { token: donorToken, body: { donationId: bigDonationId, paymentDetails: { type: 'wallet' } } });
  prof = await call('GET', '/api/users/profile', { token: donorToken });
  record('TC-13', 'Process donation with insufficient wallet balance', '400, balance unchanged',
    `${r.status} "${r.data?.message}", wallet=$${prof.data?.user?.walletBalance}`,
    r.status === 400 && prof.data?.user?.walletBalance === 50);

  // TC-14: Donation amount 0
  r = await call('POST', '/api/donations', { token: donorToken, body: { category: 'food', amount: 0 } });
  record('TC-14', 'Donation with amount 0', '400 min $1 validation',
    `${r.status} "${r.data?.message}"`, r.status === 400);

  // TC-15: Invalid category
  r = await call('POST', '/api/donations', { token: donorToken, body: { category: 'gaming', amount: 10 } });
  record('TC-15', 'Donation with invalid category value', '400 enum validation error',
    `${r.status} "${r.data?.message}"`, r.status === 400);

  // TC-19: Card declined path (gateway rejects cards ending 0002)
  r = await call('POST', '/api/deposits', { token: donorToken, body: { method: 'card', amount: 25, cardLast4: '0002' } });
  const declineDepositId = r.data?.deposit?._id;
  r = await call('POST', '/api/deposits/process', { token: donorToken, body: { depositId: declineDepositId, paymentDetails: { cardNumber: '4000000000000002' } } });
  prof = await call('GET', '/api/users/profile', { token: donorToken });
  record('TC-19', 'Deposit with declined test card (…0002)', 'gateway declines, deposit failed, wallet unchanged',
    `success=${r.data?.success}, deposit=${r.data?.deposit?.status}, wallet=$${prof.data?.user?.walletBalance}`,
    r.data?.success === false && r.data?.deposit?.status === 'failed' && prof.data?.user?.walletBalance === 50);

  // TC-20 (part 1): Histories
  const dHist = await call('GET', '/api/donations', { token: donorToken });
  const depHist = await call('GET', '/api/deposits', { token: donorToken });
  const payHist = await call('GET', '/api/payments/history', { token: donorToken });
  record('TC-20', 'Full smoke on production: register → deposit → donate → histories', 'all histories return the transactions',
    `donations=${dHist.data?.count}, deposits=${depHist.data?.count}, ledger entries=${payHist.data?.count ?? payHist.data?.payments?.length}`,
    dHist.status === 200 && depHist.status === 200 && payHist.status === 200 && dHist.data?.count >= 2 && depHist.data?.count >= 2);

  // --- Admin path ---
  await call('POST', '/api/auth/register', { body: { name: 'QA Admin', email: adminEmail, phone: '09179999999', password: PASSWORD } });
  console.log('   … promoting QA admin via database …');
  await promoteToAdmin(adminEmail);
  r = await call('POST', '/api/auth/admin-login', { body: { email: adminEmail, password: PASSWORD } });
  const adminToken = r.data?.token;

  // TC-16: Admin list users
  r = await call('GET', '/api/admin/users?page=1&limit=20', { token: adminToken });
  const usersPayload = JSON.stringify(r.data);
  record('TC-16', 'Admin: list users with pagination', '200 paginated list, no password fields',
    `${r.status}, users returned=${r.data?.users?.length ?? r.data?.count}, passwordLeak=${usersPayload.includes('"password"')}`,
    r.status === 200 && !usersPayload.includes('"password"'));

  // TC-17: Admin deactivates donor; donor is then blocked
  const donorId = (await call('GET', '/api/auth/me', { token: donorToken })).data?.user?._id;
  r = await call('PUT', `/api/admin/users/${donorId}/status`, { token: adminToken, body: { isActive: false } });
  const blocked = await call('GET', '/api/users/profile', { token: donorToken });
  const blockedLogin = await call('POST', '/api/auth/login', { body: { email: donorEmail, password: PASSWORD } });
  record('TC-17', 'Deactivated user: existing token and re-login both blocked', 'protected route 403; login 403',
    `route=${blocked.status}, login=${blockedLogin.status}`,
    blocked.status === 403 && blockedLogin.status === 403);

  // --- Write evidence files ---
  const passCount = results.filter((x) => x.status === 'PASS').length;
  const summary = `${passCount}/${results.length} PASSED`;
  console.log(`\nResult: ${summary}\n`);

  const evidenceDir = path.join(__dirname, '..', '..', 'docs', 'testing-evidence');
  fs.mkdirSync(evidenceDir, { recursive: true });

  const md = [
    '# DonateHub — Automated API Test Results',
    '',
    `- **Target:** ${BASE}`,
    `- **Executed:** ${new Date().toISOString()}`,
    `- **Runner:** backend/tests/api-tests.js (Node ${process.version})`,
    `- **Result:** ${summary}`,
    '',
    '| Test ID | Scenario | Expected | Actual | Status |',
    '|---|---|---|---|---|',
    ...results.map((t) => `| ${t.id} | ${t.scenario} | ${t.expected} | ${t.actual} | **${t.status}** |`),
    '',
    '_Full request/response log: `api-test-log.json` (same folder)._',
    '',
  ].join('\n');

  fs.writeFileSync(path.join(evidenceDir, 'api-test-results.md'), md);
  fs.writeFileSync(path.join(evidenceDir, 'api-test-log.json'), JSON.stringify({ target: BASE, executed: new Date().toISOString(), summary, log }, null, 2));
  console.log(`Evidence written to docs/testing-evidence/`);

  process.exit(passCount === results.length ? 0 : 1);
})().catch((err) => {
  console.error('Test runner crashed:', err);
  process.exit(2);
});
