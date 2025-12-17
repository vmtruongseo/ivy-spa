'use client'

import React, { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { toast } from 'sonner'
import { useNFC } from '../../hooks/useNFC'
import NFCDeviceManager from '../tools/NFCDeviceManager'
import { Loader2, Wifi, Smartphone, AlertTriangle, WifiOff } from 'lucide-react'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'

export const CardWriter = () => {
  const { isSupported: isNativeSupported, isBridgeConnected, isUSBConnected, write, startScan, stopScan, isScanning } = useNFC()
  const [mode, setMode] = useState<'write' | 'read'>('write')
  const [recordType, setRecordType] = useState<'text' | 'url' | 'json'>('url')
  const [content, setContent] = useState('')
  const [lastRead, setLastRead] = useState<any>(null)

  const isReady = isNativeSupported || isBridgeConnected || isUSBConnected;

  const handleAction = async () => {
    try {
      if (mode === 'write') {
        if (!content) {
          toast.error('Please enter content to write')
          return
        }
        toast.info('Tap NFC tag to write...')
        await write(content, recordType)
        toast.success('Successfully written to NFC tag!')
      } else {
        toast.info('Tap NFC tag to read...')
        await startScan((message, serialNumber) => {
            const decoder = new TextDecoder()
            const records = []
            if (message && message.records) {
                for (const record of message.records) {
                    if (record.recordType === 'text') {
                        records.push({ type: 'text', data: decoder.decode(record.data) })
                    } else if (record.recordType === 'url') {
                        records.push({ type: 'url', data: decoder.decode(record.data) })
                    } else if (record.mediaType === 'application/json') {
                        try {
                            records.push({ type: 'json', data: JSON.parse(decoder.decode(record.data)) })
                        } catch (e) {
                            records.push({ type: 'json', data: decoder.decode(record.data) })
                        }
                    } else {
                        records.push({ type: record.recordType, data: 'Unknown data' })
                    }
                }
            }
            setLastRead({ serialNumber, records })
            stopScan()
            toast.success('Successfully read NFC tag!')
        })
      }
    } catch (error: any) {
      toast.error(error.message || 'Operation failed')
      stopScan()
    }
  }

  if (!isReady) {
    return (
      <div className="space-y-6">
        <Alert variant="destructive">
            <WifiOff className="h-4 w-4" />
            <AlertTitle>NFC Not Supported</AlertTitle>
            <AlertDescription>
                Your browser or device does not support Web NFC.
            </AlertDescription>
        </Alert>
        
        <div className="border-t pt-6">
            <h3 className="text-lg font-medium mb-4">Alternative Connection Methods</h3>
             <p className="text-sm text-muted-foreground mb-4">
                If you are on a desktop, you can connect a USB NFC Reader or use the Local Bridge.
            </p>
            <NFCDeviceManager />
        </div>
      </div>
    )
  }

  return (
    <div className="grid gap-6 md:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Wifi className="w-5 h-5 text-primary" />
            NFC Writer
          </CardTitle>
          <CardDescription>
            Write data to NTAG213, NTAG215, NTAG216 or compatible NFC tags.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-2 p-1 bg-muted rounded-lg">
            <Button 
              variant={mode === 'write' ? 'default' : 'ghost'} 
              className="flex-1"
              onClick={() => setMode('write')}
            >
              Write
            </Button>
            <Button 
              variant={mode === 'read' ? 'default' : 'ghost'} 
              className="flex-1"
              onClick={() => setMode('read')}
            >
              Read
            </Button>
          </div>

          {mode === 'write' && (
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>Record Type</Label>
                <Select value={recordType} onValueChange={(v: any) => setRecordType(v)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="url">URL (Link)</SelectItem>
                    <SelectItem value="text">Plain Text</SelectItem>
                    <SelectItem value="json">JSON Data</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Content</Label>
                {recordType === 'url' ? (
                  <Input 
                    placeholder="https://example.com" 
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                  />
                ) : (
                  <Textarea 
                    placeholder={recordType === 'json' ? '{"id": "123"}' : 'Hello World'}
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    rows={4}
                  />
                )}
                <div className="text-xs text-muted-foreground pt-2">
                  <div className="flex justify-between mb-1">
                    <span>Estimated Size: {new Blob([content]).size} bytes</span>
                  </div>
                  <p className="font-medium mb-1">Capacity Guide:</p>
                  <ul className="grid grid-cols-3 gap-2">
                    <li>NTAG213: ~144B</li>
                    <li>NTAG215: ~504B</li>
                    <li>NTAG216: ~888B</li>
                  </ul>
                </div>
              </div>
            </div>
          )}

          <Button 
            className="w-full h-12 text-lg" 
            onClick={handleAction}
            disabled={isScanning}
          >
            {isScanning ? (
              <>
                <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                Scanning...
              </>
            ) : (
              <>
                <Smartphone className="w-5 h-5 mr-2" />
                {mode === 'write' ? 'Tap to Write' : 'Tap to Read'}
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      {lastRead && (
        <Card>
          <CardHeader>
            <CardTitle>Read Result</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-1">
              <Label className="text-muted-foreground">Serial Number</Label>
              <div className="font-mono bg-muted p-2 rounded">{lastRead.serialNumber}</div>
            </div>
            <div className="space-y-1">
              <Label className="text-muted-foreground">Records</Label>
              <div className="space-y-2">
                {lastRead.records.map((record: any, i: number) => (
                  <div key={i} className="bg-muted p-3 rounded text-sm">
                    <div className="font-semibold text-xs uppercase text-muted-foreground mb-1">
                      {record.type}
                    </div>
                    <pre className="whitespace-pre-wrap font-mono">
                      {typeof record.data === 'object' 
                        ? JSON.stringify(record.data, null, 2) 
                        : record.data}
                    </pre>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}

