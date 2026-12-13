const { test, expect } = require('../fixtures/pomFixtures');
const { generateTestUser } = require('../utils/testData');

test.describe('Authentication & Account Recovery Flows', () => {
  test('should register a new user, redirect to login, and sign in successfully', async ({
    page,
    registerPage,
    loginPage,
  }) => {
    const user = generateTestUser('auth');

    // 1. Register a new account
    await registerPage.navigate();
    await expect(registerPage.heading).toHaveText(/Create account/i);
    await registerPage.register(user.username, user.password);

    await expect(registerPage.messageBanner).toHaveClass(/success/);
    await expect(page).toHaveURL(/login$/, { timeout: 10000 });

    // 2. Sign in with the newly registered credentials
    await loginPage.login(user.username, user.password);
    await expect(page).toHaveURL(/dashboard$/, { timeout: 15000 });

    const token = await loginPage.getStoredToken();
    expect(token).toBeTruthy();
  });

  test('should show an error when registering a duplicate username', async ({ registerPage }) => {
    const user = generateTestUser('dup');

    await registerPage.navigate();
    await registerPage.register(user.username, user.password);
    await expect(registerPage.messageBanner).toHaveClass(/success/);

    // Attempt to register with the same username again
    await registerPage.navigate();
    await registerPage.register(user.username, user.password);
    await expect(registerPage.messageBanner).toHaveClass(/error/);
    await expect(registerPage.messageBanner).not.toBeEmpty();
  });

  test('should display an error message on invalid login credentials', async ({
    page,
    loginPage,
  }) => {
    await loginPage.navigate();

    await loginPage.login('nonexistent_qa_user_99999', 'WrongPassword123!');
    await expect(loginPage.messageBanner).toHaveClass(/error/);
    await expect(loginPage.messageBanner).not.toBeEmpty();
    await expect(page).toHaveURL(/\/login$/);
  });

  test('should request a password reset PIN for an existing user', async ({
    page,
    registerPage,
    forgotPasswordPage,
  }) => {
    const user = generateTestUser('reset');

    // Create a user first so the reset request targets a valid account
    await registerPage.navigate();
    await registerPage.register(user.username, user.password);
    await expect(registerPage.messageBanner).toHaveClass(/success/);

    // Request password reset PIN
    await forgotPasswordPage.navigate();
    await expect(forgotPasswordPage.heading).toHaveText(/Reset password/i);
    await forgotPasswordPage.requestResetPin(user.username);

    await expect(forgotPasswordPage.messageBanner).toHaveClass(/success/);
    await expect(page).toHaveURL(/\/reset-password$/, { timeout: 10000 });
    await expect(forgotPasswordPage.resetForm).toBeVisible();
  });
});
