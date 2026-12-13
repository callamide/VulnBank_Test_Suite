const { test, expect, registerAndLoginUser } = require('../fixtures/pomFixtures');
const { DashboardPage } = require('../pages/DashboardPage');

test.describe('Personal Banking Dashboard E2E Flows', () => {
  test('should display user overview, starting balance, and allow sign out', async ({
    page,
    dashboardPage,
    authenticatedUser,
  }) => {
    await expect(dashboardPage.sidebarUserName).toHaveText(authenticatedUser.username);
    await expect(dashboardPage.topbarGreeting).toContainText(authenticatedUser.username);
    expect(authenticatedUser.accountNumber).toMatch(/^\d+$/);

    const balance = await dashboardPage.getBalanceAmount();
    expect(balance).toBe(1000);

    await dashboardPage.logout();
    await expect(page).toHaveURL(/\/login$/);
  });

  test('should update user profile bio successfully', async ({
    dashboardPage,
    authenticatedUser,
  }) => {
    const bioText = `Automated QA tester bio for ${authenticatedUser.username}`;
    await dashboardPage.updateBio(bioText);

    await expect(dashboardPage.bioMessage).toContainText(/Bio updated successfully/i);
  });

  test('should transfer money between two accounts and update both balances and transaction logs', async ({
    browser,
    dashboardPage,
    authenticatedUser,
  }) => {
    // Provision a separate recipient account in an isolated browser context
    const recipientContext = await browser.newContext();
    const recipientPage = await recipientContext.newPage();
    const recipientDash = new DashboardPage(recipientPage);
    const recipientUser = await registerAndLoginUser(recipientPage, 'rcpt');

    const transferAmount = 125;
    const transferNote = 'Playwright POM E2E transfer';

    try {
      // Sender initiates money transfer
      await dashboardPage.transferMoney(recipientUser.accountNumber, transferAmount, transferNote);
      await expect(dashboardPage.successToast.first()).toContainText(/Transfer Successful/i);

      // Verify sender balance decreased from $1,000.00 to $875.00
      await expect
        .poll(async () => dashboardPage.getBalanceAmount(), { timeout: 10000 })
        .toBe(875);

      await expect(dashboardPage.transactionList).toContainText(recipientUser.accountNumber);
      await expect(dashboardPage.transactionList).toContainText(transferNote);

      // Reload recipient dashboard and verify balance increased to $1,125.00
      await recipientPage.reload({ waitUntil: 'domcontentloaded' });
      await recipientDash.dismissDisclaimerIfVisible();

      await expect
        .poll(async () => recipientDash.getBalanceAmount(), { timeout: 10000 })
        .toBe(1125);

      await expect(recipientDash.transactionList).toContainText(authenticatedUser.accountNumber);
    } finally {
      await recipientContext.close();
    }
  });

  test('should submit a loan application and display pending status', async ({
    dashboardPage,
    authenticatedUser,
  }) => {
    expect(authenticatedUser.username).toBeTruthy();

    await dashboardPage.requestLoan(500);
    await expect(dashboardPage.successToast.first()).toContainText(/Loan Requested/i);
    await expect(dashboardPage.loansTableRows.first()).toContainText('$500');
    await expect(dashboardPage.loansTableRows.first()).toContainText(/pending/i);
  });

  test('should pay a utility bill from account balance and record payment history', async ({
    dashboardPage,
    authenticatedUser,
  }) => {
    expect(authenticatedUser.username).toBeTruthy();

    const billAmount = 45;
    const billNote = 'Playwright E2E Bill Payment';

    await dashboardPage.payBillFromBalance(billAmount, billNote);
    await expect(dashboardPage.successToast.first()).toContainText(/Payment Complete/i);

    await expect
      .poll(async () => dashboardPage.getBalanceAmount(), { timeout: 10000 })
      .toBe(955);

    await expect(dashboardPage.billPaymentItems.first()).toContainText(`$${billAmount}`);
    await expect(dashboardPage.billPaymentItems.first()).toContainText(billNote);
  });

  test('should respond to /help command inside the dashboard support chat widget', async ({
    dashboardPage,
    authenticatedUser,
  }) => {
    expect(authenticatedUser.username).toBeTruthy();

    await dashboardPage.sendChatMessage('/help');
    await expect(dashboardPage.chatBotMessages.last()).toContainText(/Available Commands/i);
  });
});
