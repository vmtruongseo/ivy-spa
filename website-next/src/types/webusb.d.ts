interface USBDevice {
    opened: boolean;
    vendorId: number;
    productId: number;
    open(): Promise<void>;
    close(): Promise<void>;
    selectConfiguration(configurationValue: number): Promise<void>;
    claimInterface(interfaceNumber: number): Promise<void>;
    transferIn(endpointNumber: number, length: number): Promise<USBInTransferResult>;
    transferOut(endpointNumber: number, data: BufferSource): Promise<USBOutTransferResult>;
    controlTransferIn(setup: USBControlTransferParameters, length: number): Promise<USBInTransferResult>;
    controlTransferOut(setup: USBControlTransferParameters, data?: BufferSource): Promise<USBOutTransferResult>;
}

interface USBInTransferResult {
    data: DataView;
    status: "ok" | "stall" | "babble";
}

interface USBOutTransferResult {
    bytesWritten: number;
    status: "ok" | "stall";
}

interface USBControlTransferParameters {
    requestType: "standard" | "class" | "vendor";
    recipient: "device" | "interface" | "endpoint" | "other";
    request: number;
    value: number;
    index: number;
}

interface USBConnectionEvent extends Event {
    device: USBDevice;
}

interface Navigator {
    usb: {
        getDevices(): Promise<USBDevice[]>;
        requestDevice(options?: { filters: { vendorId?: number; productId?: number; classCode?: number; subclassCode?: number; protocolCode?: number; serialNumber?: string }[] }): Promise<USBDevice>;
        addEventListener(type: "connect" | "disconnect", listener: (this: this, ev: USBConnectionEvent) => any, options?: boolean | AddEventListenerOptions): void;
        removeEventListener(type: "connect" | "disconnect", listener: (this: this, ev: USBConnectionEvent) => any, options?: boolean | EventListenerOptions): void;
    };
}
