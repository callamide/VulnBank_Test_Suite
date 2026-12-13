const { test, expect } = require('../fixtures/pomFixtures');

test.describe('Landing Page & Public Navigation', () => {
  test('should render homepage hero, features, and navigation links', async ({ page, homePage }) => {
    await homePage.navigate();

    await expect(page).toHaveTitle(/VulnBank/i);
    await expect(homePage.brandLogo).toHaveText('VulnBank');
    await expect(homePage.heroHeading).toBeVisible();
    await expect(homePage.heroCard).toBeVisible();
    await expect(homePage.featureCards).toHaveCount(6);
    await expect(homePage.howItWorksSteps).toHaveCount(3);
    await expect(homePage.footer).toBeVisible();
  });

  test('should toggle between light and dark theme and persist across reload', async ({
    page,
    homePage,
  }) => {
    await homePage.navigate();

    const initialTheme = await homePage.getTheme();
    const expectedNextTheme = initialTheme === 'dark' ? 'light' : 'dark';

    await homePage.toggleTheme();
    expect(await homePage.getTheme()).toBe(expectedNextTheme);

    await page.reload({ waitUntil: 'domcontentloaded' });
    expect(await homePage.getTheme()).toBe(expectedNextTheme);
  });

  test('should navigate to Sign In, Open Account, and Merchant Portal pages', async ({
    page,
    homePage,
  }) => {
    await homePage.navigate();

    await homePage.clickSignIn();
    await expect(page).toHaveURL(/\/login$/);

    await homePage.navigate();
    await homePage.clickOpenAccount();
    await expect(page).toHaveURL(/\/register$/);

    await homePage.navigate();
    await homePage.clickMerchantPortal();
    await expect(page).toHaveURL(/\/merchant\/login$/);
  });

  test('should open and close the anonymous AI support chat widget', async ({ homePage }) => {
    await homePage.navigate();

    await expect(homePage.chatWindow).toBeHidden();
    await homePage.openSupportChat();
    await expect(homePage.chatWindow).toBeVisible();
    await expect(homePage.botChatMessages.first()).toContainText(/AI banking assistant/i);

    await homePage.closeSupportChat();
    await expect(homePage.chatWindow).toBeHidden();
  });
});
