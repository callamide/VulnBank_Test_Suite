# VulnBank End-to-End Automation Suite (Playwright + JS + POM)

Automated end-to-end (E2E) QA test suite for [https://vulnbank.org/](https://vulnbank.org/) built with **Playwright**, **JavaScript**, and the **Page Object Model (POM)** design pattern.

## Project Structure

```text
Vulbank/
├── playwright.config.js          # Playwright test runner configuration
├── package.json                  # Scripts and devDependencies
├── fixtures/
│   └── pomFixtures.js            # Custom Playwright fixtures injecting Page Objects & auth helper
├── pages/
│   ├── BasePage.js               # Shared navigation, disclaimer dismissal, and theme helpers
│   ├── HomePage.js               # Landing page, nav links, theme toggle, anonymous AI chat
│   ├── RegisterPage.js           # Personal banking registration page
│   ├── LoginPage.js              # Personal banking login page
│   ├── ForgotPasswordPage.js     # Forgot password & reset password pages
│   ├── DashboardPage.js          # Transfers, loans, bio, virtual cards, bills, support chat
│   ├── MerchantAuthPage.js       # Merchant portal registration & login
│   └── MerchantDashboardPage.js  # Merchant console, credentials, sandbox card charging, payments
├── utils/
│   └── testData.js               # Collision-free test data generator
└── tests/
    ├── landing.spec.js           # Public landing page, navigation, theme, anonymous chat tests
    ├── auth.spec.js              # Registration, login, duplicate user, invalid login, reset PIN
    ├── dashboard.spec.js         # Balance, logout, bio, P2P transfer, loans, bills, chat /help
    ├── virtual-cards.spec.js     # Virtual card creation, funding, limit update, freeze/unfreeze
    └── merchant.spec.js          # Merchant auth, dashboard credentials, cross-portal card charge
```

## Setup & Commands

```bash
# Install dependencies and Chromium browser
npm install
npx playwright install chromium

# Run full E2E suite (headless)
npm test

# Run tests with visible browser
npm run test:headed

# Open Playwright interactive UI mode
npm run test:ui

# Open HTML test report
npm run report
```
