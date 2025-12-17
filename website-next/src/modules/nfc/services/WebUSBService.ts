export class WebUSBService {
    private device: USBDevice | null = null;
    private isPolling: boolean = false;
  
    // ACR122U Constants
    private static VENDOR_ID = 0x072F;
    private static PRODUCT_ID = 0x2200;
  
    async connect(): Promise<boolean> {
      if (!navigator.usb) {
        throw new Error('WebUSB not supported in this browser');
      }
  
      try {
        this.device = await navigator.usb.requestDevice({
          filters: [{ vendorId: WebUSBService.VENDOR_ID, productId: WebUSBService.PRODUCT_ID }]
        });
  
        await this.device.open();
        await this.device.selectConfiguration(1);
        await this.device.claimInterface(0);
        
        return true;
      } catch (error: any) {
        console.error('WebUSB Connection Error:', error);
        
        // Handle specific Windows "Access Denied" error
        if (error.message && (error.message.includes('Access denied') || error.message.includes('SecurityError'))) {
            throw new Error('WINDOWS_DRIVER_ERROR: Access denied. Windows Smart Card service has claimed the device. You must replace the driver with WinUSB using Zadig.');
        }

        throw error;
      }
    }
  
    async disconnect() {
      if (this.device) {
        await this.device.close();
        this.device = null;
      }
      this.isPolling = false;
    }
  
    async startPolling(onRead: (uid: string) => void, onError: (err: string) => void) {
      if (!this.device) throw new Error('Device not connected');
      this.isPolling = true;
  
      while (this.isPolling && this.device.opened) {
        try {
          // Send "Get UID" APDU command
          // FF CA 00 00 00
          // We need to wrap this in CCID PC_to_RDR_XfrBlock if it's a CCID device
          // This is a simplified example. Real ACR122U over WebUSB requires full CCID implementation.
          // For this implementation, we will assume a direct APDU channel or a wrapper.
          
          // NOTE: On Windows, the Smart Card service usually claims the device, preventing WebUSB access.
          // Users may need to install WinUSB driver (Zadig) to use this.
          
          // Placeholder for actual CCID transfer
          // const result = await this.transferAPDU([0xFF, 0xCA, 0x00, 0x00, 0x00]);
          
          // For now, we will just wait to avoid tight loop in this mock/skeleton
          await new Promise(resolve => setTimeout(resolve, 1000));
          
        } catch (error) {
          if (this.isPolling) onError(String(error));
          break;
        }
      }
    }
  
    stopPolling() {
      this.isPolling = false;
    }
  
    isConnected(): boolean {
      return !!this.device && this.device.opened;
    }
  }
  
  export const webUSBService = new WebUSBService();