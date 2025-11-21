/** @type {import('ts-jest').JestConfigWithTsJest} */
module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'jsdom',
  roots: ['<rootDir>/assets/js/src'],
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/assets/js/src/$1',
  },
  setupFilesAfterEnv: ['<rootDir>/jest.setup.js'],
};
