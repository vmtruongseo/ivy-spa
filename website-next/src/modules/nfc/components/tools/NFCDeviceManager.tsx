'use client';

import React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Wifi, Usb, Smartphone, RefreshCw, Server, Download } from 'lucide-react';
import { useNFC } from '../../hooks/useNFC';
import { cn } from '@/lib/utils';

export default function NFCDeviceManager() {
    const { 
        isSupported, 
        readerMode, 
        isUSBConnected, 
        isBridgeConnected,
        connectUSB, 
        disconnectUSB,
        connectBridge,
        disconnectBridge,
        startScan,
        isScanning,
        error 
    } = useNFC();

    const [lastScanned, setLastScanned] = React.useState<string | null>(null);

    const handleTestScan = () => {
        setLastScanned(null);
        startScan((msg, uid) => {
            setLastScanned(uid);
        });
    };

    return (
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <Wifi className="w-5 h-5" />
                    NFC Device Manager
                </CardTitle>
                <CardDescription>
                    Manage connected NFC readers and scanning modes
                </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                {/* Mode Selection */}
                <div className="grid grid-cols-3 gap-4">
                    <div className={cn(
                        "p-4 rounded-lg border-2 cursor-pointer transition-all",
                        readerMode === 'native' 
                            ? "border-[#0ABAB5] bg-[#0ABAB5]/5" 
                            : "border-gray-200 hover:border-gray-300"
                    )} onClick={() => {
                        if (isUSBConnected) disconnectUSB();
                        if (isBridgeConnected) disconnectBridge();
                    }}>
                        <div className="flex items-center gap-3 mb-2">
                            <Smartphone className={cn("w-5 h-5", readerMode === 'native' ? "text-[#0ABAB5]" : "text-gray-500")} />
                            <span className="font-medium">Mobile / Native</span>
                        </div>
                        <p className="text-xs text-gray-500">
                            Use built-in NFC on Android phones or tablets.
                        </p>
                        <div className="mt-2">
                            {isSupported ? (
                                <Badge variant="outline" className="text-green-600 border-green-200 bg-green-50">Supported</Badge>
                            ) : (
                                <Badge variant="outline" className="text-amber-600 border-amber-200 bg-amber-50">Not Supported</Badge>
                            )}
                        </div>
                    </div>

                    <div className={cn(
                        "p-4 rounded-lg border-2 cursor-pointer transition-all",
                        readerMode === 'usb' 
                            ? "border-[#0ABAB5] bg-[#0ABAB5]/5" 
                            : "border-gray-200 hover:border-gray-300"
                    )} onClick={() => !isUSBConnected && connectUSB()}>
                        <div className="flex items-center gap-3 mb-2">
                            <Usb className={cn("w-5 h-5", readerMode === 'usb' ? "text-[#0ABAB5]" : "text-gray-500")} />
                            <span className="font-medium">USB Reader</span>
                        </div>
                        <p className="text-xs text-gray-500">
                            Connect external readers like ACR122U via WebUSB.
                        </p>
                        <div className="mt-2">
                            {isUSBConnected ? (
                                <Badge className="bg-green-500 hover:bg-green-600">Connected</Badge>
                            ) : (
                                <Button size="sm" variant="outline" className="h-6 text-xs" onClick={(e) => {
                                    e.stopPropagation();
                                    connectUSB();
                                }}>
                                    Connect
                                </Button>
                            )}
                        </div>
                    </div>

                    <div className={cn(
                        "p-4 rounded-lg border-2 cursor-pointer transition-all",
                        readerMode === 'bridge' 
                            ? "border-[#0ABAB5] bg-[#0ABAB5]/5" 
                            : "border-gray-200 hover:border-gray-300"
                    )} onClick={() => !isBridgeConnected && connectBridge()}>
                        <div className="flex items-center gap-3 mb-2">
                            <Server className={cn("w-5 h-5", readerMode === 'bridge' ? "text-[#0ABAB5]" : "text-gray-500")} />
                            <span className="font-medium">Local Bridge</span>
                        </div>
                        <p className="text-xs text-gray-500">
                            Use local service for ACR122U (Bypasses browser block).
                        </p>
                        <div className="mt-2">
                            {isBridgeConnected ? (
                                <Badge className="bg-green-500 hover:bg-green-600">Connected</Badge>
                            ) : (
                                <Button size="sm" variant="outline" className="h-6 text-xs" onClick={(e) => {
                                    e.stopPropagation();
                                    connectBridge();
                                }}>
                                    Connect
                                </Button>
                            )}
                        </div>
                    </div>
                </div>

                {/* Test Area */}
                <div className="pt-4 border-t border-gray-100">
                    <h4 className="text-sm font-medium mb-3">Test Reader</h4>
                    <div className="flex items-center gap-4">
                        <Button 
                            variant="secondary" 
                            onClick={handleTestScan}
                            disabled={isScanning || (readerMode === 'usb' && !isUSBConnected) || (readerMode === 'bridge' && !isBridgeConnected)}
                        >
                            {isScanning ? (
                                <>
                                    <RefreshCw className="w-4 h-4 mr-2 animate-spin" /> Scanning...
                                </>
                            ) : (
                                "Start Test Scan"
                            )}
                        </Button>
                        
                        {lastScanned && (
                            <div className="flex items-center gap-2 px-3 py-2 bg-slate-100 rounded text-sm font-mono">
                                <span className="text-slate-500">UID:</span>
                                <span className="font-bold text-slate-900">{lastScanned}</span>
                            </div>
                        )}
                    </div>
                </div>

                {/* Bridge Installation Guide */}
                {readerMode === 'bridge' && !isBridgeConnected && (
                    <div className="p-4 bg-blue-50 border border-blue-200 rounded-md text-sm text-blue-900">
                        <h5 className="font-bold flex items-center gap-2 mb-2">
                            <Download className="w-4 h-4" />
                            Install Local Bridge Tool
                        </h5>
                        <p className="mb-2">
                            To use the Local Bridge, you must download and run the helper tool on this computer.
                        </p>
                        <div className="flex gap-3 items-center mb-3">
                            <a href="/downloads/ivy-nfc-bridge.exe" download>
                                <Button size="sm" className="bg-blue-600 hover:bg-blue-700 text-white">
                                    <Download className="w-4 h-4 mr-2" />
                                    Download Tool (.exe)
                                </Button>
                            </a>
                        </div>
                        <details className="text-xs text-blue-800 cursor-pointer">
                            <summary className="font-semibold hover:underline">How to run automatically on startup?</summary>
                            <ol className="list-decimal list-inside mt-2 space-y-1 pl-2">
                                <li>Press <strong>Win + R</strong>, type <code>shell:startup</code> and press Enter.</li>
                                <li>Copy the downloaded <code>ivy-nfc-bridge.exe</code> file into this folder.</li>
                                <li>The tool will now start automatically when you turn on the computer.</li>
                            </ol>
                        </details>
                    </div>
                )}

                {/* Status & Errors */}
                {error && (
                    <div className="space-y-3">
                        <div className="p-3 bg-red-50 text-red-600 text-sm rounded-md border border-red-100">
                            <strong>Error:</strong> {error.replace('WINDOWS_DRIVER_ERROR: ', '')}
                        </div>

                        {/* Zadig Helper for Windows Driver Issues */}
                        {(error.includes('WINDOWS_DRIVER_ERROR') || error.includes('Access denied') || error.includes('protected class')) && (
                            <div className="p-4 bg-amber-50 border border-amber-200 rounded-md text-sm text-amber-900">
                                <h5 className="font-bold flex items-center gap-2 mb-2">
                                    <Usb className="w-4 h-4" />
                                    Browser Security Block Detected
                                </h5>
                                <p className="mb-2">
                                    Your browser is blocking direct access to this Smart Card reader for security reasons.
                                </p>
                                <p className="mb-2 font-semibold">
                                    Recommended Solution: Use the Local Bridge
                                </p>
                                <ol className="list-decimal list-inside space-y-1 ml-1 mb-3 text-amber-800">
                                    <li>Download and run the <strong>IVY NFC Bridge</strong> tool on this computer.</li>
                                    <li>Select <strong>Local Bridge</strong> mode above.</li>
                                    <li>Click <strong>Connect</strong>.</li>
                                </ol>
                                <p className="text-xs text-amber-700 mt-2 pt-2 border-t border-amber-200">
                                    Alternative (Advanced): Use Zadig to replace driver with WinUSB (may not work on all Chrome versions).
                                </p>
                            </div>
                        )}
                    </div>
                )}

                <div className="text-xs text-gray-400 text-center">
                    Supported Devices: ACS ACR122U, Mobile Card Readers
                </div>
            </CardContent>
        </Card>
    );
}
