const { BasePage } = require('./BasePage');

/**
 * Page Object for Merchant Registration (/merchant/register) and Login (/merchant/login).
 */
class MerchantAuthPage extends BasePage {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    super(page);
    this.heading = page.locator('.auth-form-container h1');
    this.messageBanner = page.locator('#merchantAuthMessage');

    // Merchant registration form
    this.registerForm = page.locator('#merchantRegisterForm');
    this.merchantNameInput = page.locator('#name');
    this.emailInput = page.locator('#email');
    this.passwordInput = page.locator('#password');
    this.registerSubmitBtn = page.locator('#merchantRegisterForm button[type="submit"]');

    // Merchant login form
    this.loginForm = page.locator('#merchantLoginForm');
    this.loginSubmitBtn = page.locator('#merchantLoginForm button[type="submit"]');

    // Navigation links
    this.goToLoginLink = page.locator('.auth-links a[href="/merchant/login"]');
    this.goToRegisterLink = page.locator('.auth-links a[href="/merchant/register"]');
  }

  async navigateToRegister() {
    await this.goto('/merchant/register');
  }

  async navigateToLogin() {
    await this.goto('/merchant/login');
  }

  /**
   * Registers a new merchant account.
   * @param {string} name
   * @param {string} email
   * @param {string} password
   */
  async registerMerchant(name, email, password) {
    await this.merchantNameInput.fill(name);
    await this.emailInput.fill(email);
    await this.passwordInput.fill(password);
    await this.registerSubmitBtn.click();
  }

  /**
   * Logs into an existing merchant account.
   * @param {string} email
   * @param {string} password
   */
  async loginMerchant(email, password) {
    await this.emailInput.fill(email);
    await this.passwordInput.fill(password);
    await this.loginSubmitBtn.click();
  }
}

module.exports = { MerchantAuthPage };
