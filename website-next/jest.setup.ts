// Jest setup file
// Add global test configuration here

// Mock environment variables for tests
process.env.OPENAI_API_KEY = 'sk-test-key-mock'
process.env.GEMINI_API_KEY = 'gemini-test-key-mock'
process.env.OPENAI_ASSISTANT_ID = 'asst_test_mock'

// Silence console errors in tests (optional)
// global.console = {
//   ...console,
//   error: jest.fn(),
//   warn: jest.fn(),
// }
