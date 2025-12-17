import { sendBookingEmailTask } from './sendBookingEmailTask';

describe('sendBookingEmailTask', () => {
  let mockPayload: any;
  let mockReq: any;

  beforeEach(() => {
    mockPayload = {
      find: jest.fn(),
      findByID: jest.fn(),
      sendEmail: jest.fn().mockResolvedValue(true),
      logger: {
        info: jest.fn(),
        error: jest.fn(),
      },
    };
    mockReq = {
      payload: mockPayload,
      user: { id: 'test-user' },
    };
  });

  it('should send confirmation email successfully', async () => {
    const input = {
      bookingId: 'booking-123',
      type: 'confirmation',
    };

    mockPayload.findByID.mockResolvedValue({
      id: 'booking-123',
      customer: { email: 'customer@example.com', name: 'Test Customer' },
      service: { name: 'Test Service' },
      startTime: '2023-10-27T10:00:00Z',
      location: { name: 'Test Location', address: '123 Test St' },
    });

    const result = await (sendBookingEmailTask.handler as any)({ input, req: mockReq });

    expect(mockPayload.findByID).toHaveBeenCalledWith({
      collection: 'bookings',
      id: 'booking-123',
    });
    expect(mockPayload.sendEmail).toHaveBeenCalledWith(expect.objectContaining({
      to: 'customer@example.com',
      subject: expect.stringContaining('Booking Confirmation'),
      html: expect.stringContaining('Test Service'),
    }));
    expect(result).toEqual({ success: true });
  });

  it('should send reminder-24h email successfully', async () => {
    const input = {
      bookingId: 'booking-123',
      type: 'reminder-24h',
    };

    mockPayload.findByID.mockResolvedValue({
      id: 'booking-123',
      customer: { email: 'customer@example.com', name: 'Test Customer' },
      service: { name: 'Test Service' },
      startTime: '2023-10-28T10:00:00Z',
      location: { name: 'Test Location', address: '123 Test St' },
    });

    const result = await (sendBookingEmailTask.handler as any)({ input, req: mockReq });

    expect(mockPayload.sendEmail).toHaveBeenCalledWith(expect.objectContaining({
      to: 'customer@example.com',
      subject: expect.stringContaining('Reminder: Your Appointment Tomorrow'),
    }));
    expect(mockPayload.update).not.toHaveBeenCalled(); // Assuming update happens in cron, but task might update too if configured
    expect(result).toEqual({ success: true });
  });

  it('should send reminder-3h email successfully', async () => {
    const input = {
      bookingId: 'booking-123',
      type: 'reminder-3h',
    };

    mockPayload.findByID.mockResolvedValue({
      id: 'booking-123',
      customer: { email: 'customer@example.com', name: 'Test Customer' },
      service: { name: 'Test Service' },
      startTime: '2023-10-27T13:00:00Z',
      location: { name: 'Test Location', address: '123 Test St' },
    });

    const result = await (sendBookingEmailTask.handler as any)({ input, req: mockReq });

    expect(mockPayload.sendEmail).toHaveBeenCalledWith(expect.objectContaining({
      to: 'customer@example.com',
      subject: expect.stringContaining('Reminder: Your Appointment in 3 Hours'),
    }));
    expect(result).toEqual({ success: true });
  });

  it('should send aftercare email successfully', async () => {
    const input = {
      bookingId: 'booking-123',
      type: 'aftercare',
    };

    mockPayload.findByID.mockResolvedValue({
      id: 'booking-123',
      customer: { email: 'customer@example.com', name: 'Test Customer' },
      service: { id: 'service-1', name: 'Test Service' },
      startTime: '2023-10-27T10:00:00Z',
      location: { name: 'Test Location', address: '123 Test St' },
    });

    // Mock finding instructions
    mockPayload.find.mockResolvedValue({
      docs: [{
        title: 'Aftercare for Test Service',
        content: {
            root: {
                children: [
                    {
                        children: [{ text: 'Drink water.' }]
                    }
                ]
            }
        }
      }]
    });

    const result = await (sendBookingEmailTask.handler as any)({ input, req: mockReq });

    expect(mockPayload.find).toHaveBeenCalledWith(expect.objectContaining({
      collection: 'instructions',
      where: {
        relatedServices: { contains: 'service-1' }
      }
    }));

    expect(mockPayload.sendEmail).toHaveBeenCalledWith(expect.objectContaining({
      to: 'customer@example.com',
      subject: expect.stringContaining('Aftercare Instructions'),
      html: expect.stringContaining('Drink water'),
    }));
    expect(result).toEqual({ success: true });
  });

  it('should handle missing booking gracefully', async () => {
    const input = {
      bookingId: 'invalid-id',
      type: 'confirmation',
    };

    mockPayload.findByID.mockResolvedValue(null);

    await expect((sendBookingEmailTask.handler as any)({ input, req: mockReq }))
      .rejects.toThrow('Booking not found');
  });
});
