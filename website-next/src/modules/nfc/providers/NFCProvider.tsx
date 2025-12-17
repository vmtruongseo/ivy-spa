'use client'

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { toast } from 'sonner'
import { webUSBService } from '../services/WebUSBService'
import { localBridgeService } from '../services/LocalBridgeService'

interface NFCContextType {
  isSupported: boolean
  isScanning: boolean
  error: string | null
  readerMode: 'native' | 'usb' | 'bridge'
  isUSBConnected: boolean
  isBridgeConnected: boolean
  connectUSB: () => Promise<void>
  disconnectUSB: () => Promise<void>
  connectBridge: () => Promise<void>
  disconnectBridge: () => Promise<void>
  startScan: (onRead: (message: any, serialNumber: string) => void) => Promise<void>
  stopScan: () => void
  write: (message: string, recordType?: string, mimeType?: string) => Promise<void>
}

const NFCContext = createContext<NFCContextType | null>(null)

export function NFCProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState({
    isSupported: false,
    isScanning: false,
    error: null as string | null,
    readerMode: 'native' as 'native' | 'usb' | 'bridge',
    isUSBConnected: false,
    isBridgeConnected: false
  })

  useEffect(() => {
    if ('NDEFReader' in window) {
      setState((prev) => ({ ...prev, isSupported: true }))
    }
  }, [])

  const connectUSB = useCallback(async () => {
      try {
          await webUSBService.connect();
          setState(prev => ({ ...prev, readerMode: 'usb', isUSBConnected: true, error: null }));
          toast.success('Connected to NFC Reader (WebUSB)');
      } catch (err: any) {
          setState(prev => ({ ...prev, error: err.message }));
          toast.error('Failed to connect to USB Reader');
      }
  }, []);

  const connectBridge = useCallback(async () => {
    try {
        await localBridgeService.connect();
        setState(prev => ({ ...prev, readerMode: 'bridge', isBridgeConnected: true, error: null }));
        toast.success('Connected to Local NFC Bridge');
        
        // Setup bridge listeners immediately
        localBridgeService.setCallbacks(
            (uid) => {
                // Bridge auto-scans, so we just handle the read
                toast.info(`Card Detected: ${uid}`);
                // We'll dispatch this to the active scan listener if one exists
            },
            (err) => toast.error(`Bridge Error: ${err}`),
            (connected) => setState(prev => ({ ...prev, isBridgeConnected: connected }))
        );

    } catch (err: any) {
        setState(prev => ({ ...prev, error: 'Failed to connect to Local Bridge. Is it running?' }));
        toast.error('Failed to connect to Local Bridge');
    }
  }, []);

  const disconnectBridge = useCallback(async () => {
      localBridgeService.disconnect();
      setState(prev => ({ ...prev, readerMode: 'native', isBridgeConnected: false }));
  }, []);

  const disconnectUSB = useCallback(async () => {
      try {
          await webUSBService.disconnect();
          setState(prev => ({ ...prev, readerMode: 'native', isUSBConnected: false }));
      } catch (err) {
          console.error(err);
      }
  }, []);

  const startScan = useCallback(async (onRead: (message: any, serialNumber: string) => void) => {
    if (state.readerMode === 'bridge') {
        // For bridge, we just update the callback
        localBridgeService.setCallbacks(
            (uid) => onRead(null, uid),
            (err) => toast.error(`Bridge Error: ${err}`),
            (connected) => setState(prev => ({ ...prev, isBridgeConnected: connected }))
        );
        setState(prev => ({ ...prev, isScanning: true }));
        return;
    }

    if (state.readerMode === 'usb') {
        if (!webUSBService.isConnected()) {
            toast.error('USB Reader not connected');
            return;
        }
        
        setState(prev => ({ ...prev, isScanning: true }));
        
        webUSBService.startPolling(
            (uid) => {
                // Simulate NDEF message structure for compatibility
                onRead(null, uid);
            },
            (err) => {
                toast.error(`USB Reader Error: ${err}`);
                setState(prev => ({ ...prev, isScanning: false }));
            }
        );
        return;
    }

    if (!('NDEFReader' in window)) {
      toast.error('NFC is not supported on this device')
      return
    }

    try {
      // @ts-ignore - NDEFReader is not yet in standard TypeScript lib
      const ndef = new NDEFReader()
      await ndef.scan()
      
      setState((prev) => ({ ...prev, isScanning: true, error: null }))
      
      ndef.onreading = (event: any) => {
        const { message, serialNumber } = event
        onRead(message, serialNumber)
      }

      ndef.onreadingerror = () => {
        toast.error('Cannot read data from the NFC tag. Try another one?')
      }

    } catch (error: any) {
      console.error('Error starting NFC scan:', error)
      setState((prev) => ({ ...prev, isScanning: false, error: error.message }))
      toast.error(`NFC Error: ${error.message}`)
    }
  }, [state.readerMode])

  const stopScan = useCallback(() => {
    if (state.readerMode === 'usb') {
        webUSBService.stopPolling();
    }
    if (state.readerMode === 'bridge') {
        // Clear callbacks
        localBridgeService.setCallbacks(() => {}, () => {}, () => {});
    }
    setState((prev) => ({ ...prev, isScanning: false }))
  }, [state.readerMode])

  const write = useCallback(async (message: string, recordType: string = 'mime', mimeType: string = 'application/vnd.ivyspa.card') => {
    if (state.readerMode === 'usb' || state.readerMode === 'bridge') {
        toast.error('Writing via USB/Bridge reader not yet supported');
        return;
    }

    if (!('NDEFReader' in window)) {
      throw new Error('NFC not supported')
    }

    try {
      // @ts-ignore
      const ndef = new NDEFReader()
      
      const record = {
        recordType: recordType,
        mediaType: mimeType,
        data: message
      }

      await ndef.write({ records: [record] })
      toast.success('Successfully wrote to NFC card!')
    } catch (error: any) {
      console.error('Error writing to NFC:', error)
      throw error
    }
  }, [state.readerMode])

  return (
    <NFCContext.Provider value={{
      ...state,
      connectUSB,
      disconnectUSB,
      connectBridge,
      disconnectBridge,
      startScan,
      stopScan,
      write
    }}>
      {children}
    </NFCContext.Provider>
  )
}

export const useNFCContext = () => {
  const context = useContext(NFCContext)
  if (!context) {
    throw new Error('useNFCContext must be used within a NFCProvider')
  }
  return context
}
