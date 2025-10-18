// Jest setup file - runs before all tests
// This file configures the test environment

// Bypass reCAPTCHA verification during tests
process.env.SKIP_RECAPTCHA = 'true';
process.env.ENVIRONMENT = 'test';

// Suppress console output during tests for cleaner test results
// Uncomment if you want to silence logs during tests
// global.console = {
//   ...console,
//   log: jest.fn(),
//   warn: jest.fn(),
//   error: jest.fn(),
// };

