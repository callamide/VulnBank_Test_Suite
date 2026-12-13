const { test, expect } = require('../fixtures/pomFixtures');

test.describe('Virtual Cards Lifecycle E2E Flows', () => {
  test('should create, fund, inspect, update limit, freeze, and unfreeze a virtual card', async ({
    dashboardPage,
    authenticatedUser,
  }) => {
    expect(authenticatedUser.username).toBeTruthy();

    // 1. Create a new USD Standard virtual card with $500 limit
    await dashboardPage.createVirtualCard({ limit: 500, currency: 'USD', type: 'standard' });
    await expect(dashboardPage.successToast.first()).toContainText(/Card Created/i);
    await expect(dashboardPage.virtualCards).toHaveCount(1);

    const card = await dashboardPage.getFirstCardDetails();
    expect(card.cardNumber).toMatch(/^\d{16}$/);
    expect(card.expiry).toMatch(/^\d{2}\/\d{2}$/);
    expect(card.cvv).toMatch(/^\d{3}$/);

    // 2. Fund the virtual card with $150 from main balance
    await dashboardPage.fundFirstCard(150);
    await expect(dashboardPage.successToast.last()).toContainText(/Card Funded/i);

    await expect
      .poll(async () => dashboardPage.getBalanceAmount(), { timeout: 10000 })
      .toBe(850);
    await expect(dashboardPage.virtualCards.first()).toContainText('$150.00');

    // 3. Update virtual card spending limit from $500 to $750
    await dashboardPage.updateFirstCardLimit(750);
    await expect(dashboardPage.virtualCards.first()).toContainText('$750.00');

    // 4. Freeze the card and verify UI reflects frozen state
    await dashboardPage.toggleFreezeFirstCard();
    await expect(dashboardPage.virtualCards.first()).toHaveClass(/frozen/);
    await expect(dashboardPage.virtualCards.first()).toContainText('Unfreeze');

    // 5. Unfreeze the card and verify active state is restored
    await dashboardPage.toggleFreezeFirstCard();
    await expect(dashboardPage.virtualCards.first()).not.toHaveClass(/frozen/);
    await expect(dashboardPage.virtualCards.first()).toContainText('Freeze');
  });
});
