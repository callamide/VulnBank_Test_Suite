const { BasePage } = require('./BasePage');

/**
 * Page Object for the Personal Banking Login page (/login).
 */
class LoginPage extends BasePage {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    super(page);
    this.heading = page.locator('.auth-form-container h1');
    this.form = page.locator('#loginForm');
    this.usernameInput = page.locator('#username');
    this.passwordInput = page.locator('#password');
    this.submitBtn = page.locator('#loginForm button[type="submit"]');
    this.messageBanner = page.locator('#message');
    this.createAccountLink = page.locator('.auth-links a[href="/register"]');
    this.forgotPasswordLink = page.locator('.auth-links a[href="/forgot-password"]');
  }

  async navigate() {
    await this.goto('/login');
  }

  /**
   * Submits login credentials via the UI form.
   * @param {string} username
   * @param {string} password
   */
  async login(username, password) {
    await this.usernameInput.fill(username);
    await this.passwordInput.fill(password);
    await this.submitBtn.click();
  }

  /**
   * Reads the stored JWT token from browser localStorage.
   */
  async getStoredToken() {
    return await this.page.evaluate(() => localStorage.getItem('jwt_token'));
  }
}

module.exports = { LoginPage };
