'use client'

import React, { useState, useEffect } from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useNFC } from '../../hooks/useNFC'
import { linkCard, getAvailableCards } from '../../actions/cardActions'
import { toast } from 'sonner'
import { Loader2, Scan, CheckCircle, XCircle, CreditCard } from 'lucide-react'

interface IssueCardModalProps {
  isOpen: boolean
  onClose: () => void
  customer: {
    id: string
    fullName: string
    code: string
  }
  onSuccess?: () => void
}

export const IssueCardModal: React.FC<IssueCardModalProps> = ({ isOpen, onClose, customer, onSuccess }) => {
  const { isSupported, startScan, write, readerMode, connectBridge } = useNFC()
  const [step, setStep] = useState<'idle' | 'scanning' | 'writing' | 'success' | 'error'>('idle')
  const [errorMessage, setErrorMessage] = useState('')
  const [mode, setMode] = useState<'scan' | 'inventory'>('scan')
  const [availableCards, setAvailableCards] = useState<any[]>([])
  const [selectedCardId, setSelectedCardId] = useState<string>('')
  const [loadingInventory, setLoadingInventory] = useState(false)

  // Auto-start scanning if bridge is connected
  useEffect(() => {
    if (isOpen && mode === 'scan' && readerMode === 'bridge' && step === 'idle') {
      handleStartIssuance()
    }
  }, [isOpen, mode, readerMode, step])

  useEffect(() => {
    if (isOpen && mode === 'inventory') {
      loadInventory()
    }
  }, [isOpen, mode])

  const loadInventory = async () => {
    setLoadingInventory(true)
    try {
      const cards = await getAvailableCards()
      setAvailableCards(cards)
    } catch (error) {
      console.error('Failed to load inventory', error)
      toast.error('Failed to load card inventory')
    } finally {
      setLoadingInventory(false)
    }
  }

  const handleStartIssuance = async () => {
    if (!isSupported && readerMode === 'native') {
      toast.error('NFC is not supported on this device')
      return
    }

    setStep('scanning')
    
    try {
      await startScan(async (message, serialNumber) => {
        // Card detected!
        console.log('Card detected:', serialNumber)
        
        // 1. Generate Token (In real app, call server to generate signed JWT)
        const token = `ivy_token_${crypto.randomUUID()}`
        
        // 2. Prepare Data
        const cardData = JSON.stringify({
          v: 1,
          uid: serialNumber,
          token: token,
          issuedAt: Date.now(),
          type: 'member'
        })

        setStep('writing')

        try {
          // 3. Write to Card
          await write(cardData)
          
          // 4. Link in Database
          await linkCard(customer.id, serialNumber, token)
          
          setStep('success')
          toast.success(`Card issued to ${customer.fullName}`)
          if (onSuccess) onSuccess()
        } catch (writeError: any) {
          setStep('error')
          setErrorMessage(writeError.message || 'Failed to write to card')
        }
      })
    } catch (scanError: any) {
      setStep('error')
      setErrorMessage(scanError.message || 'Failed to start scan')
    }
  }

  const handleLinkFromInventory = async () => {
    if (!selectedCardId) return

    const selectedCard = availableCards.find(c => c.id === selectedCardId)
    if (!selectedCard) return

    setStep('writing') // Reusing 'writing' state for loading UI
    
    try {
      // Generate new token for security
      const token = `ivy_token_${crypto.randomUUID()}`
      
      // Link in Database
      await linkCard(customer.id, selectedCard.uid, token)
      
      setStep('success')
      toast.success(`Card linked to ${customer.fullName}`)
      if (onSuccess) onSuccess()
    } catch (error: any) {
      setStep('error')
      setErrorMessage(error.message || 'Failed to link card')
    }
  }

  const handleClose = () => {
    setStep('idle')
    setMode('scan')
    setSelectedCardId('')
    onClose()
  }

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Issue Membership Card</DialogTitle>
          <DialogDescription>
            Link a physical NFC card to <strong>{customer.fullName}</strong> ({customer.code}).
          </DialogDescription>
        </DialogHeader>

        <Tabs defaultValue="scan" value={mode} onValueChange={(v) => setMode(v as any)} className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="scan" disabled={step !== 'idle' && step !== 'error'}>Scan New Card</TabsTrigger>
            <TabsTrigger value="inventory" disabled={step !== 'idle' && step !== 'error'}>From Inventory</TabsTrigger>
          </TabsList>

          <TabsContent value="scan" className="mt-4">
            <div className="flex flex-col items-center justify-center py-8 space-y-4 min-h-[200px]">
              {step === 'idle' && (
                <div className="text-center space-y-2">
                  <Scan className="w-16 h-16 text-gray-400 mx-auto" />
                  <p className="text-sm text-gray-500">Place a blank NFC card on the reader.</p>
                  {!isSupported && readerMode === 'native' && (
                    <p className="text-xs text-muted-foreground mt-2">
                      Browser NFC not detected. Please connect the bridge.
                    </p>
                  )}
                </div>
              )}

              {step === 'scanning' && (
                <div className="text-center space-y-2">
                  <div className="relative">
                    <Scan className="w-16 h-16 text-blue-500 mx-auto animate-pulse" />
                    <Loader2 className="w-8 h-8 text-blue-500 absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 animate-spin" />
                  </div>
                  <p className="text-sm text-blue-600 font-medium">Waiting for card tap...</p>
                </div>
              )}

              {step === 'writing' && (
                <div className="text-center space-y-2">
                  <Loader2 className="w-16 h-16 text-orange-500 mx-auto animate-spin" />
                  <p className="text-sm text-orange-600 font-medium">Writing data to card...</p>
                  <p className="text-xs text-gray-400">Do not remove the card.</p>
                </div>
              )}

              {step === 'success' && (
                <div className="text-center space-y-2">
                  <CheckCircle className="w-16 h-16 text-green-500 mx-auto" />
                  <p className="text-lg font-bold text-green-600">Success!</p>
                  <p className="text-sm text-gray-500">Card is now active.</p>
                </div>
              )}

              {step === 'error' && (
                <div className="text-center space-y-2">
                  <XCircle className="w-16 h-16 text-red-500 mx-auto" />
                  <p className="text-lg font-bold text-red-600">Failed</p>
                  <p className="text-sm text-red-500">{errorMessage}</p>
                </div>
              )}
            </div>
          </TabsContent>

          <TabsContent value="inventory" className="mt-4">
            <div className="flex flex-col items-center justify-center py-8 space-y-4 min-h-[200px]">
              {step === 'idle' && (
                <div className="w-full space-y-4">
                  <div className="text-center space-y-2 mb-6">
                    <CreditCard className="w-12 h-12 text-gray-400 mx-auto" />
                    <p className="text-sm text-gray-500">Select a pre-registered card from inventory.</p>
                  </div>
                  
                  {loadingInventory ? (
                    <div className="flex justify-center py-4">
                      <Loader2 className="w-6 h-6 animate-spin text-gray-400" />
                    </div>
                  ) : availableCards.length === 0 ? (
                    <div className="text-center text-sm text-red-500 py-4 bg-red-50 rounded-md">
                      No available cards in inventory.
                    </div>
                  ) : (
                    <div className="space-y-2">
                      <label className="text-sm font-medium">Select Card</label>
                      <Select value={selectedCardId} onValueChange={setSelectedCardId}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select a card..." />
                        </SelectTrigger>
                        <SelectContent>
                          {availableCards.map((card) => (
                            <SelectItem key={card.id} value={card.id}>
                              {card.uid} {card.cardNumber ? `(${card.cardNumber})` : ''}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <p className="text-xs text-muted-foreground">
                        Found {availableCards.length} available cards.
                      </p>
                    </div>
                  )}
                </div>
              )}

              {step === 'writing' && (
                <div className="text-center space-y-2">
                  <Loader2 className="w-16 h-16 text-blue-500 mx-auto animate-spin" />
                  <p className="text-sm text-blue-600 font-medium">Linking card to customer...</p>
                </div>
              )}

              {step === 'success' && (
                <div className="text-center space-y-2">
                  <CheckCircle className="w-16 h-16 text-green-500 mx-auto" />
                  <p className="text-lg font-bold text-green-600">Success!</p>
                  <p className="text-sm text-gray-500">Card linked successfully.</p>
                </div>
              )}

              {step === 'error' && (
                <div className="text-center space-y-2">
                  <XCircle className="w-16 h-16 text-red-500 mx-auto" />
                  <p className="text-lg font-bold text-red-600">Failed</p>
                  <p className="text-sm text-red-500">{errorMessage}</p>
                </div>
              )}
            </div>
          </TabsContent>
        </Tabs>

        <DialogFooter className="sm:justify-between">
          <Button variant="ghost" onClick={handleClose}>
            {step === 'success' ? 'Close' : 'Cancel'}
          </Button>
          
          {step === 'idle' && mode === 'scan' && (
            <>
              {(!isSupported && readerMode === 'native') ? (
                <Button onClick={() => connectBridge()} variant="default">
                  Connect NFC Reader
                </Button>
              ) : (
                <Button onClick={handleStartIssuance}>
                  Start Issuance
                </Button>
              )}
            </>
          )}

          {step === 'idle' && mode === 'inventory' && (
            <Button onClick={handleLinkFromInventory} disabled={!selectedCardId || availableCards.length === 0}>
              Link Selected Card
            </Button>
          )}

          {step === 'error' && (
            <Button onClick={mode === 'scan' ? handleStartIssuance : handleLinkFromInventory}>
              Retry
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

