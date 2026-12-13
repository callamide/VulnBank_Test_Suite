const { BasePage } = require('./BasePage');

/**
 * Page Object for the Forgot Password (/forgot-password) and Reset Password (/reset-password) pages.
 */
class ForgotPasswordPage extends BasePage {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    super(page);
    // Forgot Password form
    this.heading = page.locator('.auth-form-container h1');
    this.forgotForm = page.locator('#forgotForm');
    this.usernameInput = page.locator('#username');
    this.requestPinBtn = page.locator('#forgotForm button[type="submit"]');
    this.messageBanner = page.locator('#message');
    this.backToSignInLink = page.locator('.auth-links a[href="/login"]');

    // Reset Password form
    this.resetForm = page.locator('#resetForm');
    this.resetPinInput = page.locator('#reset_pin');
    this.newPasswordInput = page.locator('#new_password');
    this.resetPasswordBtn = page.locator('#resetForm button[type="submit"]');
  }

  async navigate() {
    await this.goto('/forgot-password');
  }

  async navigateToReset() {
    await this.goto('/reset-password');
  }

  /**
   * Requests a password reset PIN for the given username.
   * @param {string} username
   */
  async requestResetPin(username) {
    await this.usernameInput.fill(username);
    await this.requestPinBtn.click();
  }

  /**
   * Submits the reset password form with username, 4-digit PIN, and new password.
   * @param {string} username
   * @param {string} pin
   * @param {string} newPassword
   */
  async resetPassword(username, pin, newPassword) {
    await this.usernameInput.fill(username);
    await this.resetPinInput.fill(pin);
    await this.newPasswordInput.fill(newPassword);
    await this.resetPasswordBtn.click();
  }
}

module.exports = { ForgotPasswordPage };
