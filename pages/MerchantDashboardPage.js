const { BasePage } = require('./BasePage');

/**
 * Page Object for the Merchant Dashboard (/merchant/dashboard).
 */
class MerchantDashboardPage extends BasePage {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    super(page);
    this.sidebarName = page.locator('#merchantSidebarName');
    this.greeting = page.locator('#merchantGreeting');
    this.logoutBtn = page.locator('.sidebar-logout');
    this.messageBanner = page.locator('#merchantMessage');

    // Overview stats
    this.completedVolume = page.locator('#completedVolume');
    this.paymentCount = page.locator('#paymentCount');
    this.failedCount = page.locator('#failedCount');
    this.authMethod = page.locator('#authMethod');

    // Test Charge form
    this.chargeForm = page.locator('#merchantChargeForm');
    this.chargeAmountInput = page.locator('#chargeAmount');
    this.chargeCurrencyInput = page.locator('#chargeCurrency');
    this.chargeCardNumberInput = page.locator('#chargeCardNumber');
    this.chargeCvvInput = page.locator('#chargeCvv');
    this.chargeExpiryInput = page.locator('#chargeExpiry');
    this.chargeOrderIdInput = page.locator('#merchantOrderId');
    this.chargeDescriptionInput = page.locator('#chargeDescription');
    this.chargeSubmitBtn = page.locator('#merchantChargeForm button[type="submit"]');

    // Payments table
    this.paymentsBody = page.locator('#merchantPaymentsBody');
    this.paymentRows = page.locator('#merchantPaymentsBody tr');
    this.refreshPaymentsBtn = page.locator('#payments button', { hasText: 'Refresh' });

    // Credentials section
    this.merchantIdValue = page.locator('#merchantIdValue');
    this.merchantEmailValue = page.locator('#merchantEmailValue');
    this.merchantApiKeyValue = page.locator('#merchantApiKeyValue');
    this.merchantTokenValue = page.locator('#merchantTokenValue');
  }

  async navigate() {
    await this.goto('/merchant/dashboard');
  }

  /**
   * Submits a sandbox card charge from the Merchant Dashboard.
   * @param {{ amount: string, currency?: string, cardNumber: string, cvv: string, expiry: string, orderId?: string, description?: string }} details
   */
  async submitCharge(details) {
    await this.chargeAmountInput.fill(String(details.amount));
    if (details.currency) {
      await this.chargeCurrencyInput.fill(details.currency);
    }
    await this.chargeCardNumberInput.fill(details.cardNumber);
    await this.chargeCvvInput.fill(details.cvv);
    await this.chargeExpiryInput.fill(details.expiry);
    if (details.orderId) {
      await this.chargeOrderIdInput.fill(details.orderId);
    }
    if (details.description) {
      await this.chargeDescriptionInput.fill(details.description);
    }
    await this.chargeSubmitBtn.click();
  }

  async logout() {
    await this.logoutBtn.click();
  }
}

module.exports = { MerchantDashboardPage };
