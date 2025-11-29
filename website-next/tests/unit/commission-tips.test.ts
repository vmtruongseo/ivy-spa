import { calculateCommissionOnOrder } from '@/modules/service-ops/hooks/calculateCommissionOnOrder';
import { extractTipOnOrder } from '@/modules/sales/hooks/extractTipOnOrder';
import { voidCommissionOnCancel } from '@/modules/service-ops/hooks/voidCommissionOnCancel';

// Mock Payload
const mockPayload = {
  find: jest.fn(),
  findByID: jest.fn(),
  findGlobal: jest.fn(),
  create: jest.fn(),
  update: jest.fn(),
};

const mockReq = {
  payload: mockPayload,
};

describe('Commission & Tips Unit Tests', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('calculateCommissionOnOrder', () => {
    it('should calculate commission with default service rate', async () => {
      // Setup
      mockPayload.findGlobal.mockResolvedValue({
        defaultServiceRate: 5,
        defaultProductRate: 10,
      });
      mockPayload.findByID.mockResolvedValue({
        id: 'staff-1',
        role: 'therapist',
        commissionConfig: {},
      });

      const doc = {
        id: 'order-1',
        status: 'completed',
        items: [
          { type: 'service', price: 1000000, quantity: 1, staff: 'staff-1' }
        ]
      };

      // Execute
      // @ts-ignore
      await calculateCommissionOnOrder({ doc, previousDoc: { status: 'pending' }, req: mockReq, operation: 'update' });

      // Verify
      expect(mockPayload.create).toHaveBeenCalledWith({
        collection: 'commission-records',
        data: expect.objectContaining({
          amount: 50000, // 5% of 1,000,000
          rateUsed: 5,
          staff: 'staff-1',
        })
      });
    });

    it('should calculate commission with staff specific rate', async () => {
        // Setup
        mockPayload.findGlobal.mockResolvedValue({
          defaultServiceRate: 5,
        });
        mockPayload.findByID.mockResolvedValue({
          id: 'staff-1',
          role: 'therapist',
          commissionConfig: {
              serviceRate: 15
          },
        });
  
        const doc = {
          id: 'order-1',
          status: 'completed',
          items: [
            { type: 'service', price: 1000000, quantity: 1, staff: 'staff-1' }
          ]
        };
  
        // Execute
        // @ts-ignore
        await calculateCommissionOnOrder({ doc, previousDoc: { status: 'pending' }, req: mockReq, operation: 'update' });
  
        // Verify
        expect(mockPayload.create).toHaveBeenCalledWith({
          collection: 'commission-records',
          data: expect.objectContaining({
            amount: 150000, // 15% of 1,000,000
            rateUsed: 15,
          })
        });
      });

      it('should calculate commission with grade based rate', async () => {
        // Setup
        mockPayload.findGlobal.mockResolvedValue({
          gradeRates: [
              { grade: 'master', serviceRate: 20 }
          ]
        });
        mockPayload.findByID.mockResolvedValue({
          id: 'staff-1',
          role: 'therapist',
          commissionConfig: {
              useGradeRate: true,
              grade: 'master'
          },
        });
  
        const doc = {
          id: 'order-1',
          status: 'completed',
          items: [
            { type: 'service', price: 1000000, quantity: 1, staff: 'staff-1' }
          ]
        };
  
        // Execute
        // @ts-ignore
        await calculateCommissionOnOrder({ doc, previousDoc: { status: 'pending' }, req: mockReq, operation: 'update' });
  
        // Verify
        expect(mockPayload.create).toHaveBeenCalledWith({
          collection: 'commission-records',
          data: expect.objectContaining({
            amount: 200000, // 20% of 1,000,000
            rateUsed: 20,
          })
        });
      });

      it('should skip excluded roles', async () => {
        // Setup
        mockPayload.findGlobal.mockResolvedValue({
          exclusions: {
              excludedRoles: ['receptionist']
          }
        });
        mockPayload.findByID.mockResolvedValue({
          id: 'staff-1',
          role: 'receptionist',
        });
  
        const doc = {
          id: 'order-1',
          status: 'completed',
          items: [
            { type: 'service', price: 1000000, quantity: 1, staff: 'staff-1' }
          ]
        };
  
        // Execute
        // @ts-ignore
        await calculateCommissionOnOrder({ doc, previousDoc: { status: 'pending' }, req: mockReq, operation: 'update' });
  
        // Verify
        expect(mockPayload.create).not.toHaveBeenCalled();
      });
  });

  describe('extractTipOnOrder', () => {
    it('should extract cash tip', async () => {
        // Setup
        mockPayload.findGlobal.mockResolvedValue({});
        mockPayload.find.mockResolvedValue({ totalDocs: 0 }); // No existing tips

        const doc = {
            id: 'order-1',
            status: 'completed',
            tips: [
                { staff: 'staff-1', amount: 100000, method: 'cash' }
            ]
        };

        // Execute
        // @ts-ignore
        await extractTipOnOrder({ doc, previousDoc: { status: 'pending' }, req: mockReq, operation: 'update' });

        // Verify
        expect(mockPayload.create).toHaveBeenCalledWith({
            collection: 'tip-records',
            data: expect.objectContaining({
                amount: 100000,
                method: 'cash',
                payoutStatus: 'kept_by_staff'
            })
        });
    });

    it('should extract digital tip with fee', async () => {
        // Setup
        mockPayload.findGlobal.mockResolvedValue({
            digitalTipFee: 5
        });
        mockPayload.find.mockResolvedValue({ totalDocs: 0 });

        const doc = {
            id: 'order-1',
            status: 'completed',
            tips: [
                { staff: 'staff-1', amount: 100000, method: 'digital' }
            ]
        };

        // Execute
        // @ts-ignore
        await extractTipOnOrder({ doc, previousDoc: { status: 'pending' }, req: mockReq, operation: 'update' });

        // Verify
        expect(mockPayload.create).toHaveBeenCalledWith({
            collection: 'tip-records',
            data: expect.objectContaining({
                amount: 95000, // 100k - 5%
                method: 'digital',
                payoutStatus: 'held_by_spa'
            })
        });
    });
  });

  describe('voidCommissionOnCancel', () => {
      it('should void commissions when order is cancelled', async () => {
          // Setup
          mockPayload.find.mockResolvedValue({
              totalDocs: 1,
              docs: [{ id: 'comm-1', staff: 'staff-1' }]
          });

          const doc = { id: 'order-1', status: 'cancelled' };
          const previousDoc = { status: 'completed' };

          // Execute
          // @ts-ignore
          await voidCommissionOnCancel({ doc, previousDoc, req: mockReq, operation: 'update' });

          // Verify
          expect(mockPayload.update).toHaveBeenCalledWith({
              collection: 'commission-records',
              id: 'comm-1',
              data: { status: 'voided' }
          });
      });
  });
});
