/**
 * BasePage provides shared navigation, disclaimer dismissal, and theme helpers
 * inherited by all Page Object classes in the VulnBank E2E suite.
 */
class BasePage {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;
    this.disclaimerSheet = page.locator('#vuln-disclaimer');
    this.disclaimerAcknowledgeBtn = page.locator('#disclaimer-acknowledge');
    this.themeToggleBtn = page.locator('.theme-toggle');
  }

  /**
   * Navigate to a relative path on the application and dismiss any disclaimer banner.
   * @param {string} path
   */
  async goto(path = '/') {
    await this.page.goto(path, { waitUntil: 'domcontentloaded' });
    await this.dismissDisclaimerIfVisible();
  }

  /**
   * Dismisses the educational disclaimer bottom sheet if it appears on first visit.
   */
  async dismissDisclaimerIfVisible() {
    try {
      await this.disclaimerAcknowledgeBtn.waitFor({ state: 'visible', timeout: 2500 });
      await this.disclaimerAcknowledgeBtn.click();
      await this.disclaimerSheet.waitFor({ state: 'hidden', timeout: 3000 }).catch(() => {});
    } catch {
      // Disclaimer already acknowledged or not present on this page.
    }
  }

  /**
   * Returns the current theme attribute ('light' or 'dark') on <html>.
   */
  async getTheme() {
    return await this.page.evaluate(() => document.documentElement.getAttribute('data-theme'));
  }

  /**
   * Toggles light/dark theme using the page's theme toggle button.
   */
  async toggleTheme() {
    await this.themeToggleBtn.first().click();
  }
}

module.exports = { BasePage };
