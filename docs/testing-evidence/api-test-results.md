# DonateHub — Automated API Test Results

- **Target:** https://donatehub-seven.vercel.app
- **Executed:** 2026-07-05T17:43:36.775Z
- **Runner:** backend/tests/api-tests.js (Node v24.18.0)
- **Result:** 20/20 PASSED

| Test ID | Scenario | Expected | Actual | Status |
|---|---|---|---|---|
| TC-18 | GET /api/health on production URL | 200 + status JSON | 200 {"status":"Backend is running","timestamp":"2026-07-05T17:43:03.475Z"} | **PASS** |
| TC-01 | Register with valid name, email, phone, 8+ char password | 201 + JWT | 201, token returned | **PASS** |
| TC-02 | Register with an already-used email | 400 duplicate message | 400 "Email already registered" | **PASS** |
| TC-03 | Register with password shorter than 8 characters | 400 validation error | 400 "Password must be at least 8 characters" | **PASS** |
| TC-04 | Login with correct credentials | 200 + JWT | 200, token returned | **PASS** |
| TC-05 | Login with wrong password | 401 Invalid credentials | 401 "Invalid credentials" | **PASS** |
| TC-06 | Access /api/users/profile without token | 401 Unauthorized | 401 "No token provided. Please log in." | **PASS** |
| TC-07 | Access /api/admin/stats with donor (non-admin) token | 403 Forbidden | 403 "Admin access required" | **PASS** |
| TC-08 | Add card payment method with valid details | 201, last4 stored only | 201, last4=1111 | **PASS** |
| TC-09 | Set a payment method as default | 200, isDefault true | 200, isDefault=true | **PASS** |
| TC-10 | Delete a payment method | 200 deleted | 200 "Payment method deleted" | **PASS** |
| TC-11 | Create deposit ($100, e-wallet) and process it | completed, wallet +$100, transactionId issued | deposit=completed, txn=issued, wallet=$100 | **PASS** |
| TC-12 | Donation ($50, education) paid from sufficient wallet | completed, wallet -$50, totalDonated +$50 | donation=completed, wallet=$50, totalDonated=$50 | **PASS** |
| TC-13 | Process donation with insufficient wallet balance | 400, balance unchanged | 400 "Insufficient wallet balance", wallet=$50 | **PASS** |
| TC-14 | Donation with amount 0 | 400 min $1 validation | 400 "Minimum donation amount is $1" | **PASS** |
| TC-15 | Donation with invalid category value | 400 enum validation error | 400 "Error creating donation" | **PASS** |
| TC-19 | Deposit with declined test card (…0002) | gateway declines, deposit failed, wallet unchanged | success=false, deposit=failed, wallet=$50 | **PASS** |
| TC-20 | Full smoke on production: register → deposit → donate → histories | all histories return the transactions | donations=2, deposits=2, ledger entries=2 | **PASS** |
| TC-16 | Admin: list users with pagination | 200 paginated list, no password fields | 200, users returned=1, passwordLeak=false | **PASS** |
| TC-17 | Deactivated user: existing token and re-login both blocked | protected route 403; login 403 | route=403, login=403 | **PASS** |

_Full request/response log: `api-test-log.json` (same folder)._
