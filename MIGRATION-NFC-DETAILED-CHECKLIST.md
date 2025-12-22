# NFC MODULE MIGRATION CHECKLIST

**Source:** `smartmeal-source-20251108-093953`
**Target:** `website-next/src/modules/nfc`

## 1. Core Data & Types
- [x] `data/nfc-template-presets.ts` -> `src/modules/nfc/data/templatePresets.ts` (Adapt for Spa)
- [x] `types/nfc-types.ts` -> `src/modules/nfc/types/index.ts` (Align with Payload)
- [x] `routing/NFCRouter.tsx` -> **Next.js App Router Structure** (Implemented as Admin Pages)

## 2. Admin Components (Migration)
- [x] `components/admin/AddPhysicalCardForm.tsx` -> `src/modules/nfc/components/inventory/AddCardModal.tsx`
- [x] `components/admin/BulkPrintNFCPage.tsx` -> `src/modules/nfc/components/print/BulkPrintPage.tsx`
- [x] `components/admin/CardRequestPage.tsx` -> `src/modules/nfc/components/issuance/CardRequestList.tsx`
- [x] `components/admin/NFCInventoryList.tsx` -> `src/modules/nfc/components/inventory/InventoryList.tsx`
- [x] `components/AdminNFCCardManager.tsx` -> `src/app/(admin)/nfc/cards/page.tsx`
- [x] `components/AdminNFCTemplateManager.tsx` -> `src/app/(admin)/nfc/templates/page.tsx`

## 3. Designer Components (Migration)
- [x] `components/EnhancedNFCTemplateDesigner.tsx` -> `src/modules/nfc/components/designer/DesignerEditor.tsx` (Enhance existing)
- [x] `components/AdvancedStylePanel.tsx` -> `src/modules/nfc/components/designer/panels/AdvancedStylePanel.tsx`
- [x] `components/StylePanel.tsx` -> `src/modules/nfc/components/designer/panels/StylePanel.tsx`
- [x] `components/TypographyPanel.tsx` -> `src/modules/nfc/components/designer/panels/TypographyPanel.tsx`
- [x] `components/NFCCanvasRenderer.tsx` -> `src/modules/nfc/components/designer/CanvasRenderer.tsx` (Updated with advanced styles)
- [x] `components/NFCDualPreviewDesigner.tsx` -> `src/modules/nfc/components/designer/DualPreview.tsx`

## 4. System Components (Migration)
- [x] `components/NFCOfflineSystem.tsx` -> `src/modules/nfc/providers/OfflineProvider.tsx`
- [x] `components/NFCSecuritySystem.tsx` -> `src/modules/nfc/utils/security.ts`
- [x] `components/NFCNotificationSystem.tsx` -> `src/modules/nfc/components/system/NotificationSystem.tsx`
- [x] `components/NFCBatchSystem.tsx` -> `src/modules/nfc/components/bulk/BatchOperations.tsx`

## 5. Services (Migration)
- [x] `services/NFCCardService.ts` -> `src/modules/nfc/actions/cardActions.ts`
- [x] `services/WebNFCService.ts` -> `src/modules/nfc/services/client/WebNFCService.ts`
- [x] `services/CardPrintService.ts` -> `src/modules/nfc/services/client/PrintService.ts`
- [x] `services/NTAG215DataEncoder.ts` -> `src/modules/nfc/utils/ntagEncoder.ts`

## 6. Analytics & Logs
- [x] `components/UsageAnalytics.tsx` -> `src/modules/nfc/components/analytics/UsageAnalytics.tsx`
- [x] `services/NFCAnalyticsService.ts` -> `src/modules/nfc/actions/analyticsActions.ts`
