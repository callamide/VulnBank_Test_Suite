const { BasePage } = require('./BasePage');

/**
 * Page Object for the VulnBank Landing / Home page (/).
 */
class HomePage extends BasePage {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    super(page);

    // Navbar elements
    this.navbar = page.locator('#navbar');
    this.brandLogo = page.locator('.navbar .navbar-logo-text');
    this.featuresNavLink = page.locator('.navbar-links a[href="#features"]');
    this.howItWorksNavLink = page.locator('.navbar-links a[href="#how-it-works"]');
    this.merchantPortalNavLink = page.locator('.navbar-links a[href="/merchant/login"]');
    this.signInBtn = page.locator('.navbar-actions a[href="/login"]');
    this.openAccountBtn = page.locator('.navbar-actions a[href="/register"]');

    // Hero section
    this.heroHeading = page.locator('#hero h1');
    this.heroRegisterBtn = page.locator('.hero-buttons a[href="/register"]');
    this.heroLoginBtn = page.locator('.hero-buttons a[href="/login"]');
    this.heroCard = page.locator('.hero-card');

    // Sections
    this.featuresSection = page.locator('#features');
    this.featureCards = page.locator('#features .feature-card');
    this.howItWorksSection = page.locator('#how-it-works');
    this.howItWorksSteps = page.locator('#how-it-works .hiw-step');
    this.ctaRegisterBtn = page.locator('#cta a[href="/register"]');
    this.footer = page.locator('.landing-footer');

    // Anonymous AI Support Chat widget
    this.chatToggleBtn = page.locator('#landingChatToggle');
    this.chatWindow = page.locator('#landingChatWindow');
    this.chatCloseBtn = page.locator('#landingChatWindow .chat-close');
    this.chatInput = page.locator('#landingChatMessageInput');
    this.chatSendBtn = page.locator('#landingSendChatBtn');
    this.chatMessages = page.locator('#landingChatMessages .message');
    this.userChatMessages = page.locator('#landingChatMessages .message.user-message');
    this.botChatMessages = page.locator('#landingChatMessages .message.bot-message');
  }

  async navigate() {
    await this.goto('/');
  }

  async clickSignIn() {
    await this.signInBtn.click();
  }

  async clickOpenAccount() {
    await this.openAccountBtn.click();
  }

  async clickMerchantPortal() {
    await this.merchantPortalNavLink.click();
  }

  async openSupportChat() {
    await this.chatToggleBtn.click();
    await this.chatWindow.waitFor({ state: 'visible' });
  }

  async closeSupportChat() {
    await this.chatCloseBtn.click();
    await this.chatWindow.waitFor({ state: 'hidden' });
  }

  /**
   * Sends a message in the anonymous support chat widget.
   * @param {string} message
   */
  async sendSupportMessage(message) {
    await this.chatInput.fill(message);
    await this.chatSendBtn.click();
  }
}

module.exports = { HomePage };
