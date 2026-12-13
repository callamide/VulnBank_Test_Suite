const { BasePage } = require('./BasePage');

/**
 * Page Object for the User Registration page (/register).
 */
class RegisterPage extends BasePage {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    super(page);
    this.heading = page.locator('.auth-form-container h1');
    this.form = page.locator('#registerForm');
    this.usernameInput = page.locator('#username');
    this.passwordInput = page.locator('#password');
    this.submitBtn = page.locator('#registerForm button[type="submit"]');
    this.messageBanner = page.locator('#message');
    this.signInLink = page.locator('.auth-links a[href="/login"]');
    this.merchantRegisterLink = page.locator('.auth-links a[href="/merchant/register"]');
  }

  async navigate() {
    await this.goto('/register');
  }

  /**
   * Registers a new personal banking account via the UI form.
   * @param {string} username
   * @param {string} password
   */
  async register(username, password) {
    await this.usernameInput.fill(username);
    await this.passwordInput.fill(password);
    await this.submitBtn.click();
  }
}

module.exports = { RegisterPage };
