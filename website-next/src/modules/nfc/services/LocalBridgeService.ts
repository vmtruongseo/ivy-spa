export class LocalBridgeService {
    private ws: WebSocket | null = null;
    private isConnected: boolean = false;
    private onReadCallback: ((uid: string) => void) | null = null;
    private onErrorCallback: ((err: string) => void) | null = null;
    private onStatusChange: ((status: boolean) => void) | null = null;

    constructor() {}

    connect(url: string = 'ws://localhost:3001'): Promise<boolean> {
        return new Promise((resolve, reject) => {
            try {
                this.ws = new WebSocket(url);

                this.ws.onopen = () => {
                    console.log('Bridge Connected');
                    this.isConnected = true;
                    if (this.onStatusChange) this.onStatusChange(true);
                    resolve(true);
                };

                this.ws.onclose = () => {
                    console.log('Bridge Disconnected');
                    this.isConnected = false;
                    if (this.onStatusChange) this.onStatusChange(false);
                };

                this.ws.onerror = (err) => {
                    console.error('Bridge Error:', err);
                    reject(err);
                };

                this.ws.onmessage = (event) => {
                    try {
                        const data = JSON.parse(event.data as string);
                        this.handleMessage(data);
                    } catch (e) {
                        console.error('Failed to parse bridge message', e);
                    }
                };

            } catch (error) {
                reject(error);
            }
        });
    }

    disconnect() {
        if (this.ws) {
            this.ws.close();
            this.ws = null;
        }
    }

    setCallbacks(
        onRead: (uid: string) => void, 
        onError: (err: string) => void,
        onStatus: (connected: boolean) => void
    ) {
        this.onReadCallback = onRead;
        this.onErrorCallback = onError;
        this.onStatusChange = onStatus;
    }

    private handleMessage(data: any) {
        switch (data.type) {
            case 'card_detected':
                if (this.onReadCallback && data.uid) {
                    this.onReadCallback(data.uid);
                }
                break;
            case 'error':
                if (this.onErrorCallback) {
                    this.onErrorCallback(data.message);
                }
                break;
            case 'reader_attached':
                console.log('Bridge Reader Attached:', data.name);
                break;
        }
    }
}

export const localBridgeService = new LocalBridgeService();
