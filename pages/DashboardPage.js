const { BasePage } = require('./BasePage');

/**
 * Page Object for the authenticated Personal Banking Dashboard (/dashboard).
 */
class DashboardPage extends BasePage {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    super(page);

    // Header & Sidebar
    this.sidebarUserName = page.locator('.sidebar-user-name');
    this.topbarGreeting = page.locator('.topbar-greeting');
    this.currentDate = page.locator('#current-date');
    this.logoutBtn = page.locator('.sidebar-logout');

    // Account Overview Card
    this.accountNumber = page.locator('#account-number');
    this.balance = page.locator('#balance');

    // Toast Notifications
    this.toastContainer = page.locator('#toast-container');
    this.successToast = page.locator('#toast-container .toast.success');
    this.errorToast = page.locator('#toast-container .toast.error');

    // Profile & Bio Section
    this.bioInput = page.locator('#bio_input');
    this.bioSubmitBtn = page.locator('#bioForm button[type="submit"]');
    this.bioMessage = page.locator('#bio-message');

    // Money Transfer Section
    this.transferForm = page.locator('#transferForm');
    this.toAccountInput = page.locator('#to_account');
    this.transferAmountInput = page.locator('#amount');
    this.transferDescriptionInput = page.locator('#description');
    this.sendMoneyBtn = page.locator('#transferForm button[type="submit"]');

    // Loans Section
    this.loanForm = page.locator('#loanForm');
    this.loanAmountInput = page.locator('#loan_amount');
    this.loanSubmitBtn = page.locator('#loanForm button[type="submit"]');
    this.loansTableRows = page.locator('#loans .loans-section tbody tr');

    // Transaction History Section
    this.transactionList = page.locator('#transaction-list');
    this.transactionItems = page.locator('#transaction-list .transaction-item');

    // Virtual Cards Section & Modals
    this.newCardBtn = page.locator('#virtual-cards button', { hasText: 'New Card' });
    this.virtualCardsList = page.locator('#virtual-cards-list');
    this.virtualCards = page.locator('#virtual-cards-list .virtual-card');

    this.createCardModal = page.locator('#createCardModal');
    this.cardLimitInput = page.locator('#card_limit');
    this.cardCurrencySelect = page.locator('#card_currency');
    this.cardTypeSelect = page.locator('#card_type');
    this.createCardSubmitBtn = page.locator('#createCardForm button[type="submit"]');

    this.fundCardModal = page.locator('#fundCardModal');
    this.fundAmountInput = page.locator('#fund_amount');
    this.fundingPreview = page.locator('#fundingPreview');
    this.fundCardSubmitBtn = page.locator('#fundCardForm button[type="submit"]');

    this.cardDetailsModal = page.locator('#cardDetailsModal');
    this.cardDetailsContent = page.locator('#cardDetailsContent');
    this.cardDetailsCloseBtn = page.locator('#cardDetailsModal .modal-close');
    this.updateLimitInput = page.locator('#card_limit_update');
    this.updateLimitSubmitBtn = page.locator('#updateCardForm button[type="submit"]');

    // Bill Payments Section & Modal
    this.payBillBtn = page.locator('#bill-payments button', { hasText: 'Pay Bill' });
    this.payBillModal = page.locator('#payBillModal');
    this.billCategorySelect = page.locator('#billCategory');
    this.billerSelect = page.locator('#biller');
    this.billAmountInput = page.locator('#bill_amount');
    this.paymentMethodSelect = page.locator('#payment_method');
    this.billDescriptionInput = page.locator('#bill_description');
    this.payBillSubmitBtn = page.locator('#payBillForm button[type="submit"]');
    this.billPaymentsList = page.locator('#bill-payments-list');
    this.billPaymentItems = page.locator('#bill-payments-list .payment-item');

    // Support Chat Widget
    this.chatToggleBtn = page.locator('#chatToggle');
    this.chatWindow = page.locator('#chatWindow');
    this.chatCloseBtn = page.locator('#chatWindow .chat-close');
    this.chatInput = page.locator('#chatMessageInput');
    this.chatSendBtn = page.locator('#sendChatBtn');
    this.chatBotMessages = page.locator('#chatMessages .message.bot-message');
  }

  async navigate() {
    await this.goto('/dashboard');
  }

  /**
   * Returns the logged-in user's account number text.
   */
  async getAccountNumber() {
    return (await this.accountNumber.textContent()).trim();
  }

  /**
   * Parses the displayed main balance into a numeric value.
   */
  async getBalanceAmount() {
    const raw = (await this.balance.textContent()) || '0';
    return parseFloat(raw.replace(/[^0-9.-]/g, ''));
  }

  /**
   * Updates the user's profile bio.
   * @param {string} bioText
   */
  async updateBio(bioText) {
    await this.bioInput.fill(bioText);
    await this.bioSubmitBtn.click();
  }

  /**
   * Submits a money transfer to another VulnBank account.
   * @param {string} recipientAccount
   * @param {string|number} amount
   * @param {string} [description]
   */
  async transferMoney(recipientAccount, amount, description = '') {
    await this.toAccountInput.fill(recipientAccount);
    await this.transferAmountInput.fill(String(amount));
    if (description) {
      await this.transferDescriptionInput.fill(description);
    }
    await this.sendMoneyBtn.click();
  }

  /**
   * Submits a loan application.
   * @param {string|number} amount
   */
  async requestLoan(amount) {
    await this.loanAmountInput.fill(String(amount));
    await this.loanSubmitBtn.click();
  }

  /**
   * Creates a new virtual card via the Create Virtual Card modal.
   * @param {{ limit: string|number, currency?: string, type?: 'standard'|'premium' }} options
   */
  async createVirtualCard({ limit, currency = 'USD', type = 'standard' }) {
    await this.newCardBtn.click();
    await this.createCardModal.waitFor({ state: 'visible' });
    await this.cardCurrencySelect.selectOption(currency);
    await this.cardTypeSelect.selectOption(type);
    await this.cardLimitInput.fill(String(limit));
    await this.createCardSubmitBtn.click();
    await this.createCardModal.waitFor({ state: 'hidden' });
  }

  /**
   * Extracts raw card number (16 digits), expiry (MM/YY), and CVV from the first virtual card.
   */
  async getFirstCardDetails() {
    const card = this.virtualCards.first();
    await card.waitFor({ state: 'visible' });
    const rawNumber = (await card.locator('.card-number').textContent()) || '';
    const detailsText = (await card.locator('.card-details').textContent()) || '';

    const cardNumber = rawNumber.replace(/\D/g, '');
    const expMatch = detailsText.match(/Exp:\s*(\d{2}\/\d{2})/i);
    const cvvMatch = detailsText.match(/CVV:\s*(\d{3})/i);

    return {
      cardNumber,
      expiry: expMatch ? expMatch[1] : '',
      cvv: cvvMatch ? cvvMatch[1] : '',
    };
  }

  /**
   * Funds the first virtual card from the main USD account balance.
   * @param {string|number} usdAmount
   */
  async fundFirstCard(usdAmount) {
    const firstCard = this.virtualCards.first();
    await firstCard.getByRole('button', { name: 'Fund' }).click();
    await this.fundCardModal.waitFor({ state: 'visible' });
    await this.fundAmountInput.fill(String(usdAmount));
    await this.fundCardSubmitBtn.click();
    await this.fundCardModal.waitFor({ state: 'hidden' });
  }

  /**
   * Updates the spending limit of the first virtual card.
   * @param {string|number} newLimit
   */
  async updateFirstCardLimit(newLimit) {
    const firstCard = this.virtualCards.first();
    await firstCard.getByRole('button', { name: 'Update Limit' }).click();
    await this.cardDetailsModal.waitFor({ state: 'visible' });
    await this.updateLimitInput.fill(String(newLimit));
    await this.updateLimitSubmitBtn.click();
    await this.cardDetailsModal.waitFor({ state: 'hidden' });
  }

  /**
   * Toggles Freeze / Unfreeze on the first virtual card.
   */
  async toggleFreezeFirstCard() {
    const firstCard = this.virtualCards.first();
    const freezeBtn = firstCard.locator('.card-actions button').nth(1);
    await freezeBtn.click();
  }

  /**
   * Opens the Pay Bill modal and pays the first available biller in the first category using Account Balance.
   * @param {string|number} amount
   * @param {string} [description]
   */
  async payBillFromBalance(amount, description = 'QA Utility Bill') {
    await this.payBillBtn.click();
    await this.payBillModal.waitFor({ state: 'visible' });

    // Wait for categories to populate beyond the default placeholder option
    await this.page.waitForFunction(() => {
      const sel = document.getElementById('billCategory');
      return sel && sel.options.length > 1;
    });

    const firstCategoryValue = await this.billCategorySelect.evaluate((el) => el.options[1].value);
    await this.billCategorySelect.selectOption(firstCategoryValue);

    // Wait for billers to load and become enabled
    await this.page.waitForFunction(() => {
      const sel = document.getElementById('biller');
      return sel && !sel.disabled && sel.options.length > 1;
    });

    const firstBillerValue = await this.billerSelect.evaluate((el) => el.options[1].value);
    await this.billerSelect.selectOption(firstBillerValue);

    await this.billAmountInput.fill(String(amount));
    await this.paymentMethodSelect.selectOption('balance');
    await this.billDescriptionInput.fill(description);
    await this.payBillSubmitBtn.click();
    await this.payBillModal.waitFor({ state: 'hidden' });
  }

  /**
   * Opens the dashboard AI support chat widget and sends a message or command.
   * @param {string} text
   */
  async sendChatMessage(text) {
    if (await this.chatWindow.isHidden()) {
      await this.chatToggleBtn.click();
      await this.chatWindow.waitFor({ state: 'visible' });
    }
    await this.chatInput.fill(text);
    await this.chatSendBtn.click();
  }

  async logout() {
    await this.logoutBtn.click();
  }
}

module.exports = { DashboardPage };
