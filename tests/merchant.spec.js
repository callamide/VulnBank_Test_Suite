const { test, expect, registerAndLoginUser } = require('../fixtures/pomFixtures');
const { DashboardPage } = require('../pages/DashboardPage');
const { generateTestMerchant } = require('../utils/testData');

test.describe('Merchant Portal E2E Flows', () => {
  test('should register a merchant, view credentials, logout, and sign back in', async ({
    page,
    merchantAuthPage,
    merchantDashboardPage,
  }) => {
    const merchant = generateTestMerchant('QAPlaywright');

    // 1. Register new merchant
    await merchantAuthPage.navigateToRegister();
    await expect(merchantAuthPage.heading).toHaveText(/Create merchant/i);
    await merchantAuthPage.registerMerchant(merchant.name, merchant.email, merchant.password);

    // 2. Verify dashboard loads with merchant details & credentials
    await expect(page).toHaveURL(/\/merchant\/dashboard$/, { timeout: 15000 });
    await merchantDashboardPage.dismissDisclaimerIfVisible();
    await expect(merchantDashboardPage.sidebarName).toHaveText(merchant.name);
    await expect(merchantDashboardPage.merchantEmailValue).toHaveText(merchant.email);
    await expect(merchantDashboardPage.merchantApiKeyValue).not.toHaveText('-');
    await expect(merchantDashboardPage.merchantTokenValue).not.toHaveText('-');
    await expect(merchantDashboardPage.paymentsBody).toContainText(/No payments yet/i);

    // 3. Logout and confirm redirect to merchant login
    await merchantDashboardPage.logout();
    await expect(page).toHaveURL(/\/merchant\/login$/);

    // 4. Sign back in with registered credentials
    await merchantAuthPage.loginMerchant(merchant.email, merchant.password);
    await expect(page).toHaveURL(/\/merchant\/dashboard$/, { timeout: 15000 });
    await expect(merchantDashboardPage.sidebarName).toHaveText(merchant.name);
  });

  test('should show an error on invalid merchant login credentials', async ({
    merchantAuthPage,
  }) => {
    await merchantAuthPage.navigateToLogin();

    await merchantAuthPage.loginMerchant('invalid_qa_merchant@example.test', 'WrongPass123!');
    await expect(merchantAuthPage.messageBanner).toHaveClass(/merchant-inline-error/);
    await expect(merchantAuthPage.messageBanner).not.toBeEmpty();
  });

  test('should process a sandbox card charge end-to-end using a customer virtual card', async ({
    browser,
    page,
    merchantAuthPage,
    merchantDashboardPage,
  }) => {
    // 1. Customer creates and funds a USD virtual card in a separate browser context
    const customerContext = await browser.newContext();
    const customerPage = await customerContext.newPage();
    const customerDash = new DashboardPage(customerPage);
    let cardDetails;

    try {
      await registerAndLoginUser(customerPage, 'cardholder');
      await customerDash.createVirtualCard({ limit: 300, currency: 'USD', type: 'standard' });
      await customerDash.fundFirstCard(200);
      await expect(customerDash.virtualCards.first()).toContainText('$200.00');
      cardDetails = await customerDash.getFirstCardDetails();
    } finally {
      await customerContext.close();
    }

    // 2. Merchant registers and charges the customer's virtual card
    const merchant = generateTestMerchant('QACheckout');
    const orderId = `ORD-${Date.now().toString().slice(-6)}`;

    await merchantAuthPage.navigateToRegister();
    await merchantAuthPage.registerMerchant(merchant.name, merchant.email, merchant.password);
    await expect(page).toHaveURL(/\/merchant\/dashboard$/, { timeout: 15000 });
    await merchantDashboardPage.dismissDisclaimerIfVisible();

    await merchantDashboardPage.submitCharge({
      amount: '49.99',
      currency: 'USD',
      cardNumber: cardDetails.cardNumber,
      cvv: cardDetails.cvv,
      expiry: cardDetails.expiry,
      orderId,
      description: 'Playwright Cross-Portal E2E Checkout',
    });

    // 3. Verify payment approval banner, payments table, and stats update
    await expect(merchantDashboardPage.messageBanner).toHaveClass(/merchant-inline-success/);
    await expect(merchantDashboardPage.messageBanner).toContainText(/Payment approved/i);
    await expect(merchantDashboardPage.paymentsBody).toContainText(orderId);
    await expect(merchantDashboardPage.paymentsBody).toContainText('USD 49.99');
    await expect(merchantDashboardPage.completedVolume).toContainText('49.99');
    await expect(merchantDashboardPage.paymentCount).toHaveText('1');
  });
});
