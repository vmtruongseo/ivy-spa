export const getPayload = jest.fn().mockResolvedValue({
  find: jest.fn(),
  findByID: jest.fn(),
  create: jest.fn(),
  update: jest.fn(),
  delete: jest.fn(),
});

export const buildConfig = (config: any) => config;
