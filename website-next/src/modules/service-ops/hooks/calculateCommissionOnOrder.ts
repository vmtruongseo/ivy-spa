import { CollectionAfterChangeHook } from 'payload';

export const calculateCommissionOnOrder: CollectionAfterChangeHook = async ({
  doc,
  previousDoc,
  req,
  operation,
}) => {
  // Only run on update when status changes to completed
  if (operation === 'update' && doc.status === 'completed' && previousDoc.status !== 'completed') {
    const { payload } = req;

    if (!doc.items || doc.items.length === 0) return;

    try {
      // Fetch Global Settings
      const [settings, financeSettings] = await Promise.all([
        payload.findGlobal({
          slug: 'commission-settings',
        }),
        payload.findGlobal({
          slug: 'finance-settings',
        }),
      ]);

      for (let i = 0; i < doc.items.length; i++) {
        const item = doc.items[i];
        if (!item.staff) continue;

        // Fetch Staff to get commission config
        const staff = await payload.findByID({
          collection: 'staff',
          id: typeof item.staff === 'object' ? item.staff.id : item.staff,
        });

        if (!staff) continue;

        // Check Exclusions
        // @ts-ignore
        if (settings.exclusions?.excludedRoles?.includes(staff.role)) continue;
        
        let rate = 0;
        
        // @ts-ignore
        const staffConfig = staff.commissionConfig || {};

        // Priority 1: Grade-based Rate (if enabled)
        // @ts-ignore
        if (staffConfig.useGradeRate && staffConfig.grade) {
             // @ts-ignore
            const gradeSetting = settings.gradeRates?.find(g => g.grade === staffConfig.grade);
            if (gradeSetting) {
                if (item.type === 'service' || item.type === 'package') rate = gradeSetting.serviceRate;
                else if (item.type === 'product') rate = gradeSetting.productRate;
            }
        } 
        // Priority 2: Staff Specific Rate (if defined)
        else if (staffConfig.serviceRate !== undefined && staffConfig.serviceRate !== null && (item.type === 'service' || item.type === 'package')) {
            rate = staffConfig.serviceRate;
        } else if (staffConfig.productRate !== undefined && staffConfig.productRate !== null && item.type === 'product') {
            rate = staffConfig.productRate;
        }
        // Priority 3: Global Default Rate
        else {
             // @ts-ignore
            if (item.type === 'service' || item.type === 'package') rate = settings.defaultServiceRate || 0;
             // @ts-ignore
            else if (item.type === 'product') rate = settings.defaultProductRate || 0;
        }

        let saleValue = item.price * item.quantity;

        // Handle Redemption (Price is 0, but commission should be based on service value)
        if (item.isRedemption && item.price === 0 && item.type === 'service') {
            const serviceId = typeof item.service === 'object' ? item.service.id : item.service;
            if (serviceId) {
                const service = await payload.findByID({
                    collection: 'services',
                    id: serviceId,
                });
                if (service && service.price) {
                    saleValue = service.price * item.quantity;
                }
            }
        }

        // Adjust for Tax Deduction (Net Revenue Calculation)
        // @ts-ignore
        const shouldDeductTax = settings.calculation?.deductTax;
        // @ts-ignore
        const taxIncluded = financeSettings.tax?.taxIncludedInPrice;
        // @ts-ignore
        const taxRate = financeSettings.tax?.taxRate || 0;

        if (shouldDeductTax && taxIncluded && taxRate > 0) {
            saleValue = saleValue / (1 + (taxRate / 100));
        }

        const commissionAmount = (saleValue * rate) / 100;

        if (commissionAmount > 0) {
          await payload.create({
            collection: 'commission-records',
            data: {
              staff: staff.id,
              order: doc.id,
              orderItemIndex: i,
              type: item.type,
              amount: commissionAmount,
              rateUsed: rate,
              saleValue: saleValue,
              status: 'pending',
            },
          });
        }
      }
    } catch (error) {
      console.error('Error calculating commission:', error);
    }
  }
};
