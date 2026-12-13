const { test: base, expect } = require('@playwright/test');
const { HomePage } = require('../pages/HomePage');
const { RegisterPage } = require('../pages/RegisterPage');
const { LoginPage } = require('../pages/LoginPage');
const { ForgotPasswordPage } = require('../pages/ForgotPasswordPage');
const { DashboardPage } = require('../pages/DashboardPage');
const { MerchantAuthPage } = require('../pages/MerchantAuthPage');
const { MerchantDashboardPage } = require('../pages/MerchantDashboardPage');
const { generateTestUser } = require('../utils/testData');

/**
 * Registers and logs in a fresh test user through the UI so each test runs
 * against an isolated account with a clean $1,000.00 starting balance.
 * @param {import('@playwright/test').Page} page
 * @param {string} [prefix]
 */
async function registerAndLoginUser(page, prefix = 'e2e') {
  const user = generateTestUser(prefix);
  const registerPage = new RegisterPage(page);
  const loginPage = new LoginPage(page);
  const dashboardPage = new DashboardPage(page);

  await registerPage.navigate();
  await registerPage.register(user.username, user.password);
  await expect(registerPage.messageBanner).toHaveClass(/success/);
  await expect(page).toHaveURL(/\/login$/, { timeout: 10000 });

  await loginPage.login(user.username, user.password);
  await expect(page).toHaveURL(/\/dashboard$/, { timeout: 15000 });
  await dashboardPage.dismissDisclaimerIfVisible();

  const accountNumber = await dashboardPage.getAccountNumber();
  return { ...user, accountNumber };
}

/**
 * Custom Playwright test fixture injecting Page Objects and authenticated session helpers.
 */
const test = base.extend({
  homePage: async ({ page }, use) => {
    await use(new HomePage(page));
  },
  registerPage: async ({ page }, use) => {
    await use(new RegisterPage(page));
  },
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },
  forgotPasswordPage: async ({ page }, use) => {
    await use(new ForgotPasswordPage(page));
  },
  dashboardPage: async ({ page }, use) => {
    await use(new DashboardPage(page));
  },
  merchantAuthPage: async ({ page }, use) => {
    await use(new MerchantAuthPage(page));
  },
  merchantDashboardPage: async ({ page }, use) => {
    await use(new MerchantDashboardPage(page));
  },
  authenticatedUser: async ({ page }, use) => {
    const user = await registerAndLoginUser(page, 'qa');
    await use(user);
  },
});

module.exports = { test, expect, registerAndLoginUser };
