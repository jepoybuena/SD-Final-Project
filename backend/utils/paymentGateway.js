/**
 * Mock Payment Gateway
 * Simulates Stripe-like payment processing
 * For production, integrate with real Stripe or PayPal API
 */

class MockPaymentGateway {
  constructor() {
    this.baseUrl = 'https://api.mockpaymentgateway.test';
    this.transactions = new Map();
  }

  // Generate unique transaction ID
  generateTransactionId() {
    return `TXN_${Date.now()}_${Math.random().toString(36).substr(2, 9).toUpperCase()}`;
  }

  // Process Card Payment
  async processCardPayment(cardDetails, amount) {
    const transactionId = this.generateTransactionId();

    try {
      // Simulate processing delay
      await new Promise((resolve) => setTimeout(resolve, 1000));

      // Mock validation: reject test cards ending in 0002
      if (cardDetails.cardNumber.endsWith('0002')) {
        return {
          success: false,
          transactionId,
          status: 'failed',
          message: 'Card declined. Invalid card number.',
          code: 'CARD_DECLINED',
        };
      }

      // Mock success response
      const response = {
        success: true,
        transactionId,
        status: 'completed',
        amount,
        currency: 'USD',
        cardLast4: cardDetails.cardNumber.slice(-4),
        timestamp: new Date(),
        gatewayRef: `stripe_${Date.now()}`,
      };

      this.transactions.set(transactionId, response);
      return response;
    } catch (error) {
      return {
        success: false,
        transactionId,
        status: 'failed',
        message: error.message,
        code: 'PROCESSING_ERROR',
      };
    }
  }

  // Process E-Wallet Payment
  async processEWalletPayment(walletDetails, amount) {
    const transactionId = this.generateTransactionId();

    try {
      await new Promise((resolve) => setTimeout(resolve, 800));

      const response = {
        success: true,
        transactionId,
        status: 'completed',
        amount,
        currency: 'USD',
        walletIdentifier: walletDetails.identifier.replace(/\d(?=\d{2})/g, '*'),
        provider: walletDetails.provider,
        timestamp: new Date(),
        gatewayRef: `ewallet_${Date.now()}`,
      };

      this.transactions.set(transactionId, response);
      return response;
    } catch (error) {
      return {
        success: false,
        transactionId,
        status: 'failed',
        message: error.message,
        code: 'PROCESSING_ERROR',
      };
    }
  }

  // Process Bank Transfer
  async processBankTransfer(bankDetails, amount) {
    const transactionId = this.generateTransactionId();

    try {
      await new Promise((resolve) => setTimeout(resolve, 1200));

      const response = {
        success: true,
        transactionId,
        status: 'completed', // Instantly completed for demo purposes
        amount,
        currency: 'USD',
        bankName: bankDetails.bankName,
        timestamp: new Date(),
        estimatedCompletion: new Date(), // Immediate
        gatewayRef: `bank_${Date.now()}`,
      };

      this.transactions.set(transactionId, response);
      return response;
    } catch (error) {
      return {
        success: false,
        transactionId,
        status: 'failed',
        message: error.message,
        code: 'PROCESSING_ERROR',
      };
    }
  }

  // Get Transaction Status
  async getTransactionStatus(transactionId) {
    const transaction = this.transactions.get(transactionId);

    if (!transaction) {
      return {
        success: false,
        message: 'Transaction not found',
        transactionId,
      };
    }

    return {
      success: true,
      transactionId,
      ...transaction,
    };
  }

  // Refund Transaction
  async refundTransaction(transactionId, amount = null) {
    const transaction = this.transactions.get(transactionId);

    if (!transaction) {
      return {
        success: false,
        message: 'Transaction not found',
        refundId: null,
      };
    }

    if (transaction.status !== 'completed') {
      return {
        success: false,
        message: 'Only completed transactions can be refunded',
        refundId: null,
      };
    }

    const refundId = `REF_${Date.now()}`;
    transaction.status = 'refunded';
    transaction.refundId = refundId;

    return {
      success: true,
      refundId,
      originalTransactionId: transactionId,
      refundAmount: amount || transaction.amount,
      timestamp: new Date(),
    };
  }
}

module.exports = new MockPaymentGateway();
