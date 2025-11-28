const nextJest = require('next/jest')

const createJestConfig = nextJest({
  // Provide the path to your Next.js app to load next.config.js and .env files in your test environment
  dir: './',
})

// Add any custom config to be passed to Jest
const customJestConfig = {
  setupFilesAfterEnv: ['<rootDir>/jest.setup.js'],
  testEnvironment: 'jest-environment-jsdom',
  moduleNameMapper: {
    // Mock payload config alias - MUST be before other mappings
    '^@payload-config$': '<rootDir>/src/mocks/payloadConfig.ts',
    // Mock payload package
    '^payload$': '<rootDir>/src/mocks/payload.ts',
    // Mock specific payload plugins that cause ESM issues
    '^@payloadcms/.*$': '<rootDir>/src/mocks/payloadConfig.ts',
    
    // Handle module aliases
    '^@/(.*)$': '<rootDir>/src/$1',
  },
  transformIgnorePatterns: [
    '/node_modules/(?!(payload|@payloadcms)/)'
  ],
}

// createJestConfig is exported this way to ensure that next/jest can load the Next.js config which is async
module.exports = createJestConfig(customJestConfig)
