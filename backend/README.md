# DonateHub Backend & Payment Gateway Integration

## Overview

DonateHub is a complete donation platform with:
- Node.js/Express backend
- MongoDB database
- JWT authentication
- Mock payment gateway integration
- Admin dashboard
- RESTful API

## Project Structure

```
backend/
├── server.js              # Main entry point
├── package.json
├── .env                   # Environment variables
├── config/                # Configuration files
├── models/                # MongoDB schemas
│   ├── User.js
│   ├── Donation.js
│   ├── Deposit.js
│   ├── Payment.js
│   └── PaymentMethod.js
├── controllers/           # Business logic
│   ├── authController.js
│   ├── userController.js
│   ├── donationController.js
│   ├── depositController.js
│   ├── paymentController.js
│   └── adminController.js
├── routes/                # API routes
│   ├── authRoutes.js
│   ├── userRoutes.js
│   ├── donationRoutes.js
│   ├── depositRoutes.js
│   ├── paymentRoutes.js
│   └── adminRoutes.js
├── middleware/            # Authentication & validation
│   └── auth.js
└── utils/                 # Helper functions
    ├── jwtUtils.js
    └── paymentGateway.js
```

## Installation & Setup

### Prerequisites
- Node.js v14+
- MongoDB (local or Atlas)
- npm or yarn

### Installation Steps

1. **Navigate to backend folder:**
   ```bash
   cd backend
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Create .env file with your configuration:**
   ```env
   PORT=5000
   NODE_ENV=development
   MONGODB_URI=mongodb://localhost:27017/donatehub
   JWT_SECRET=your_jwt_secret_key_change_in_production
   JWT_EXPIRE=7d
   STRIPE_SECRET_KEY=sk_test_mock_key
   STRIPE_PUBLISHABLE_KEY=pk_test_mock_key
   ADMIN_SECRET=admin_secret_12345
   ```

4. **Start MongoDB:**
   ```bash
   mongod
   ```

5. **Run development server:**
   ```bash
   npm run dev
   ```

   Or production:
   ```bash
   npm start
   ```

Server will run on `http://localhost:5000`

## API Endpoints

### Authentication

#### Register User
```http
POST /api/auth/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "phone": "+1234567890",
  "password": "password123"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Registration successful",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "507f1f77bcf86cd799439011",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "donor"
  }
}
```

#### Login User
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "password123"
}
```

#### Admin Login
```http
POST /api/auth/admin-login
Content-Type: application/json

{
  "email": "admin@example.com",
  "password": "password123",
  "adminSecret": "admin_secret_12345"
}
```

### User Management

#### Get User Profile
```http
GET /api/users/profile
Authorization: Bearer <token>
```

#### Update Profile
```http
PUT /api/users/profile
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "Jane Doe",
  "phone": "+9876543210"
}
```

### Payment Methods

#### Add Payment Method
```http
POST /api/users/payment-methods
Authorization: Bearer <token>
Content-Type: application/json

{
  "type": "card",
  "label": "My Visa",
  "cardNumber": "4532123456789010",
  "expiryMonth": 12,
  "expiryYear": 2025
}
```

#### Get Payment Methods
```http
GET /api/users/payment-methods
Authorization: Bearer <token>
```

### Donations

#### Create Donation
```http
POST /api/donations
Authorization: Bearer <token>
Content-Type: application/json

{
  "category": "food",
  "amount": 50.00,
  "paymentMethodId": "507f1f77bcf86cd799439011",
  "notes": "Help feed the hungry"
}
```

**Categories:** food, shelter, education, health, emergency

#### Process Donation Payment
```http
POST /api/donations/process
Authorization: Bearer <token>
Content-Type: application/json

{
  "donationId": "507f1f77bcf86cd799439011",
  "paymentDetails": {
    "type": "card",
    "cardNumber": "4532123456789010",
    "expiryMonth": 12,
    "expiryYear": 2025,
    "cvv": "123"
  }
}
```

#### Get User Donations
```http
GET /api/donations
Authorization: Bearer <token>
```

#### Get Donation Statistics
```http
GET /api/donations/stats
Authorization: Bearer <token>
```

### Deposits

#### Create Deposit Request
```http
POST /api/deposits
Authorization: Bearer <token>
Content-Type: application/json

{
  "method": "card",
  "amount": 100.00,
  "reference": "REF123456",
  "cardLast4": "9010"
}
```

**Methods:** e-wallet, card, bank-transfer

#### Process Deposit Payment
```http
POST /api/deposits/process
Authorization: Bearer <token>
Content-Type: application/json

{
  "depositId": "507f1f77bcf86cd799439011",
  "paymentDetails": {
    "type": "e-wallet",
    "identifier": "+63912345678",
    "provider": "GCash"
  }
}
```

#### Get User Deposits
```http
GET /api/deposits
Authorization: Bearer <token>
```

#### Get Deposit Status
```http
GET /api/deposits/{depositId}/status
Authorization: Bearer <token>
```

### Payments

#### Get Payment History
```http
GET /api/payments/history
Authorization: Bearer <token>
```

#### Get Transaction Status
```http
GET /api/payments/{transactionId}/status
Authorization: Bearer <token>
```

### Admin Endpoints

#### Get Dashboard Statistics
```http
GET /api/admin/stats
Authorization: Bearer <admin-token>
```

**Response:**
```json
{
  "success": true,
  "stats": {
    "totalUsers": 150,
    "activeDonors": 142,
    "totalDonations": 1250,
    "totalDeposits": 890,
    "totalDonationAmount": 45000.50,
    "totalDepositAmount": 15000.00
  }
}
```

#### Get All Users
```http
GET /api/admin/users?page=1&limit=20
Authorization: Bearer <admin-token>
```

#### Get All Donations
```http
GET /api/admin/donations?page=1&limit=20&status=completed
Authorization: Bearer <admin-token>
```

#### Get Donation Reports
```http
GET /api/admin/reports/donations
Authorization: Bearer <admin-token>
```

**Response:**
```json
{
  "success": true,
  "totalDonations": 1250,
  "byCategory": {
    "food": { "count": 450, "total": 15000 },
    "shelter": { "count": 350, "total": 12500 },
    "education": { "count": 300, "total": 12000 },
    "health": { "count": 100, "total": 5000 },
    "emergency": { "count": 50, "total": 500 }
  }
}
```

## Payment Gateway Integration

### Mock Payment Gateway Features

The integrated mock payment gateway simulates Stripe-like payment processing:

#### Card Payment Processing
- Validates card number (test cards: ending in 0002 will fail)
- Generates transaction IDs
- Returns payment status

#### E-Wallet Processing
- Supports mobile wallets (GCash, PayMaya, etc.)
- Returns wallet identifier
- Processes instantly

#### Bank Transfer Processing
- Simulates 2-day processing time
- Tracks transfer status
- Returns estimated completion date

#### Payment Methods

```javascript
// Card Payment
{
  "type": "card",
  "cardNumber": "4532123456789010",
  "expiryMonth": 12,
  "expiryYear": 2025,
  "cvv": "123"
}

// E-Wallet Payment
{
  "type": "e-wallet",
  "identifier": "+63912345678",
  "provider": "GCash"
}

// Bank Transfer
{
  "type": "bank-transfer",
  "bankName": "BDO",
  "accountNumber": "123456789",
  "accountHolder": "John Doe"
}
```

### Transaction Status Lifecycle

```
pending → processing → completed (or failed)
                     → refunded
```

## Frontend API Client

Use the provided `frontend/js/api.js` client:

```javascript
// Initialize API (automatically loads token from localStorage)
const api = new DonateHubAPI();

// Register
const registerResult = await api.register('John', 'john@example.com', '+1234567890', 'password123');

// Login
const loginResult = await api.login('john@example.com', 'password123');

// Create Donation
const donation = await api.createDonation('food', 50, paymentMethodId, 'Help feed the hungry');

// Create Deposit
const deposit = await api.createDeposit('card', 100, 'REF123', '9010');

// Check Donation Stats
const stats = await api.getDonationStats();

// Check if logged in
if (api.isLoggedIn()) {
  console.log('User is authenticated');
}

// Logout
api.logout();
```

## Database Models

### User Model
- name, email, phone
- password (hashed with bcrypt)
- walletBalance, totalDonated
- preferredPaymentMethod
- role (donor, admin)
- isActive, lastLogin timestamps

### Donation Model
- donorId (reference to User)
- category (food, shelter, education, health, emergency)
- amount, status (pending, processing, completed, failed)
- transactionId, notes

### Deposit Model
- userId (reference to User)
- method (e-wallet, card, bank-transfer)
- amount, status
- reference, cardLast4
- transactionId, paymentGatewayResponse

### Payment Model
- userId, transactionId
- amount, currency (USD)
- status (pending, completed, failed, refunded)
- type (donation, deposit)
- paymentMethod, gatewayResponse

### PaymentMethod Model
- userId, type, label
- isDefault, isActive
- cardDetails / walletDetails / bankDetails

## Security Features

1. **Password Hashing:** bcryptjs with salt rounds 10
2. **JWT Authentication:** 7-day token expiration
3. **Admin Authorization:** Admin middleware for protected routes
4. **CORS Protection:** Enabled with configurable origins
5. **Helmet:** HTTP header security
6. **Input Validation:** Express-validator

## Error Handling

All endpoints return consistent error responses:

```json
{
  "success": false,
  "message": "Error description",
  "error": "Detailed error message"
}
```

Common HTTP Status Codes:
- `200` OK
- `201` Created
- `400` Bad Request
- `401` Unauthorized
- `403` Forbidden
- `404` Not Found
- `500` Server Error

## Testing

### Test User Credentials
```
Email: test@example.com
Password: password123
Phone: +1234567890
```

### Test Admin Credentials
```
Email: admin@example.com
Password: admin123
Admin Secret: admin_secret_12345
```

### Test Card Numbers (Mock Gateway)
```
Valid: 4532123456789010 (any ending except 0002)
Invalid: 4532123456789002 (ends in 0002)
```

## Production Deployment

### Important Steps:
1. Use real payment gateway (Stripe/PayPal)
2. Change JWT_SECRET to a strong random string
3. Use MongoDB Atlas for production database
4. Enable HTTPS
5. Set NODE_ENV=production
6. Use environment manager (PM2, Docker)
7. Set up monitoring and logging

## Troubleshooting

### MongoDB Connection Issues
```bash
# Check if MongoDB is running
mongosh

# Or check the connection URI in .env
MONGODB_URI=mongodb://localhost:27017/donatehub
```

### Token Expired
Re-login to get a new token. Token expiration is set to 7 days by default.

### Payment Processing Fails
Check payment details and ensure the payment method type matches the provided details.

## Support & Documentation

- API Reference: See endpoints section above
- Database: MongoDB with Mongoose ODM
- Authentication: JWT Bearer tokens
- Payment: Mock gateway (replace with real provider for production)

## Next Steps

1. Install MongoDB
2. Set environment variables in `.env`
3. Run `npm install` in backend folder
4. Start with `npm run dev`
5. Test API endpoints using Postman/Thunder Client
6. Integrate frontend with API client
