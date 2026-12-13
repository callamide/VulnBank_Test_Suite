/**
 * Generates unique, collision-free QA test data for each E2E test run.
 */
function uniqueSuffix() {
  const ts = Date.now().toString(36).slice(-5);
  const rand = Math.random().toString(36).slice(2, 6);
  return `${ts}${rand}`;
}

function generateTestUser(prefix = 'qauser') {
  const id = uniqueSuffix();
  return {
    username: `${prefix}_${id}`,
    password: `QaPass_${id}!`,
  };
}

function generateTestMerchant(prefix = 'QAStore') {
  const id = uniqueSuffix();
  return {
    name: `${prefix} ${id}`,
    email: `qa_merchant_${id}@example.test`,
    password: `MerchantPass_${id}!`,
  };
}

module.exports = {
  uniqueSuffix,
  generateTestUser,
  generateTestMerchant,
};
