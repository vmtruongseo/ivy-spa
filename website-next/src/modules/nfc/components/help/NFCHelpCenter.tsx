'use client'

import React from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Download, ExternalLink, HelpCircle, Server, Usb, AlertTriangle } from 'lucide-react'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'

export const NFCHelpCenter = () => {
    return (
        <div className="grid gap-6 md:grid-cols-2">
            {/* Local Bridge Tool */}
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Server className="h-5 w-5 text-blue-600" />
                        IVY NFC Bridge Tool
                    </CardTitle>
                    <CardDescription>
                        Required for connecting ACR122U readers on modern browsers.
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="bg-blue-50 p-4 rounded-lg border border-blue-100">
                        <h4 className="font-semibold text-blue-900 mb-2">Why do I need this?</h4>
                        <p className="text-sm text-blue-800 mb-4">
                            Browsers block direct access to Smart Card readers for security. 
                            This tool runs locally on your computer to bridge the connection securely.
                        </p>
                        <a href="/downloads/ivy-nfc-bridge.exe" download>
                            <Button className="w-full bg-blue-600 hover:bg-blue-700">
                                <Download className="mr-2 h-4 w-4" />
                                Download Bridge (.exe)
                            </Button>
                        </a>
                    </div>

                    <div className="space-y-2">
                        <h4 className="font-medium text-sm">Installation Steps:</h4>
                        <ol className="list-decimal list-inside text-sm text-muted-foreground space-y-1">
                            <li>Download the <strong>ivy-nfc-bridge.exe</strong> file.</li>
                            <li>Run the file (Double click).</li>
                            <li>Keep the window open (or minimized).</li>
                            <li>Go to <strong>Tools &gt; Device Manager</strong> and select "Local Bridge".</li>
                        </ol>
                    </div>

                    <div className="pt-2 border-t">
                        <h4 className="font-medium text-sm mb-2">Auto-start on Boot:</h4>
                        <code className="block bg-slate-100 p-2 rounded text-xs font-mono">
                            Win + R &gt; shell:startup &gt; Copy file here
                        </code>
                    </div>
                </CardContent>
            </Card>

            {/* Driver Troubleshooting */}
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Usb className="h-5 w-5 text-amber-600" />
                        Driver Troubleshooting
                    </CardTitle>
                    <CardDescription>
                        Fix connection issues with ACR122U readers.
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <Alert variant="destructive">
                        <AlertTriangle className="h-4 w-4" />
                        <AlertTitle>Important Driver Conflict</AlertTitle>
                        <AlertDescription>
                            WebUSB mode requires <strong>WinUSB</strong> driver.<br/>
                            Local Bridge mode requires <strong>Standard (CCID)</strong> driver.
                        </AlertDescription>
                    </Alert>

                    <div className="space-y-4">
                        <div>
                            <h4 className="font-medium text-sm mb-1">For Local Bridge (Recommended):</h4>
                            <p className="text-sm text-muted-foreground mb-2">
                                Use the standard driver installed by Windows automatically.
                            </p>
                            <p className="text-xs text-slate-500">
                                If you previously used Zadig, you must <strong>Rollback Driver</strong> in Device Manager to "Microsoft Usbccid Smartcard Reader".
                            </p>
                        </div>

                        <div className="pt-4 border-t">
                            <h4 className="font-medium text-sm mb-1">For WebUSB (Advanced):</h4>
                            <p className="text-sm text-muted-foreground mb-2">
                                Requires replacing driver with WinUSB using Zadig.
                            </p>
                            <a href="https://zadig.akeo.ie/" target="_blank" rel="noopener noreferrer">
                                <Button variant="outline" size="sm" className="w-full">
                                    <ExternalLink className="mr-2 h-4 w-4" />
                                    Download Zadig
                                </Button>
                            </a>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* General Help */}
            <Card className="md:col-span-2">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <HelpCircle className="h-5 w-5" />
                        Common Issues
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="grid gap-4 md:grid-cols-3">
                        <div className="p-4 border rounded-lg">
                            <h5 className="font-medium mb-2">Browser Blocked</h5>
                            <p className="text-sm text-muted-foreground">
                                If using HTTPS, Chrome might block connection to Local Bridge (ws://). 
                                Allow "Insecure Content" in site settings.
                            </p>
                        </div>
                        <div className="p-4 border rounded-lg">
                            <h5 className="font-medium mb-2">Device Not Found</h5>
                            <p className="text-sm text-muted-foreground">
                                Unplug and replug the reader. Ensure the light on the reader is blinking or red.
                            </p>
                        </div>
                        <div className="p-4 border rounded-lg">
                            <h5 className="font-medium mb-2">Service Stopped</h5>
                            <p className="text-sm text-muted-foreground">
                                If the Bridge console closes, the connection will drop. Restart the .exe file.
                            </p>
                        </div>
                    </div>
                </CardContent>
            </Card>
        </div>
    )
}
