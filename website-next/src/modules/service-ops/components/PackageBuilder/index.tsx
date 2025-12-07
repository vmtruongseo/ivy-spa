'use client'

import React, { useState, useEffect } from 'react'
import { Button } from '@payloadcms/ui'
import { toast } from 'sonner'

const PackageBuilder: React.FC = () => {
  const [step, setStep] = useState(1)
  const [loading, setLoading] = useState(false)
  
  // Form State
  const [name, setName] = useState('')
  const [price, setPrice] = useState('')
  const [description, setDescription] = useState('')
  const [classification, setClassification] = useState('wellness')
  
  // Service Selection
  const [services, setServices] = useState<any[]>([])
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedServices, setSelectedServices] = useState<any[]>([]) // Array of service objects
  
  // Configuration
  const [sessionCount, setSessionCount] = useState<number>(10)
  const [validityDays, setValidityDays] = useState<number>(365)
  const [isOutcomeBased, setIsOutcomeBased] = useState(false)
  const [customCounts, setCustomCounts] = useState<Record<string, number>>({})

  // Fetch Services
  useEffect(() => {
    const fetchServices = async () => {
      try {
        const res = await fetch(`/api/services?limit=100&where[type][equals]=single`)
        const data = await res.json()
        setServices(data.docs)
      } catch (e) {
        console.error(e)
        toast.error('Failed to load services')
      }
    }
    fetchServices()
  }, [])

  const handleServiceToggle = (service: any) => {
    if (selectedServices.find(s => s.id === service.id)) {
      setSelectedServices(selectedServices.filter(s => s.id !== service.id))
      const newCounts = { ...customCounts }
      delete newCounts[service.id]
      setCustomCounts(newCounts)
    } else {
      setSelectedServices([...selectedServices, service])
      setCustomCounts({ ...customCounts, [service.id]: sessionCount })
    }
  }

  const handleApplyAll = () => {
    const newCounts: Record<string, number> = {}
    selectedServices.forEach(s => {
      newCounts[s.id] = sessionCount
    })
    setCustomCounts(newCounts)
    toast.success(`Applied ${sessionCount} sessions to all items`)
  }

  const handleSave = async () => {
    setLoading(true)
    try {
      const isCombo = selectedServices.length > 1
      
      const packageConfig = {
        policy: isOutcomeBased ? 'unlimited' : 'fixed',
        sessionCount: isCombo ? undefined : sessionCount, // Only for single
        validityDays,
        isCombo,
        isOutcomeBased,
        items: isCombo ? selectedServices.map(s => ({
          service: s.id,
          count: customCounts[s.id] || sessionCount
        })) : undefined
      }

      // If single service package, we still need to link it if it's a wrapper
      // But usually single package is just the service itself with config.
      // Here we are creating a NEW Service that acts as a Package.
      
      const payload = {
        name,
        price: Number(price),
        description, // You might need to handle localized fields properly
        type: 'package',
        classification,
        packageConfig
      }

      const res = await fetch('/api/services', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
      })

      if (res.ok) {
        toast.success('Package created successfully!')
        // Reset or redirect
        window.location.href = '/admin/collections/services'
      } else {
        const err = await res.json()
        toast.error(`Error: ${err.errors?.[0]?.message || 'Unknown error'}`)
      }

    } catch (e) {
      console.error(e)
      toast.error('Failed to create package')
    } finally {
      setLoading(false)
    }
  }

  const filteredServices = services.filter(s => 
    s.name.toLowerCase().includes(searchTerm.toLowerCase())
  )

  return (
    <div className="package-builder p-8 max-w-4xl mx-auto bg-white rounded-lg shadow-sm">
      <h1 className="text-3xl font-bold mb-6 text-gray-800">Package Builder</h1>
      
      {/* Progress Bar */}
      <div className="flex mb-8 border-b pb-4">
        {[1, 2, 3].map(i => (
          <div key={i} className={`mr-8 flex items-center ${step === i ? 'text-blue-600 font-bold' : 'text-gray-400'}`}>
            <div className={`w-8 h-8 rounded-full flex items-center justify-center mr-2 border ${step === i ? 'border-blue-600 bg-blue-50' : 'border-gray-300'}`}>
              {i}
            </div>
            <span>{i === 1 ? 'Basic Info' : i === 2 ? 'Select Services' : 'Configuration'}</span>
          </div>
        ))}
      </div>

      {/* STEP 1: Basic Info */}
      {step === 1 && (
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Package Name</label>
            <input 
              className="w-full p-2 border rounded"
              value={name}
              onChange={e => setName(e.target.value)}
              placeholder="e.g., Relax Combo 10 Sessions"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Price</label>
            <input 
              type="number"
              className="w-full p-2 border rounded"
              value={price}
              onChange={e => setPrice(e.target.value)}
              placeholder="0"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Classification</label>
            <select 
              className="w-full p-2 border rounded"
              value={classification}
              onChange={e => setClassification(e.target.value)}
            >
              <option value="wellness">Wellness (Spa)</option>
              <option value="clinical">Clinical (Medical)</option>
            </select>
          </div>
          <div className="pt-4">
            <Button onClick={() => setStep(2)} disabled={!name || !price}>Next: Select Services</Button>
          </div>
        </div>
      )}

      {/* STEP 2: Select Services */}
      {step === 2 && (
        <div className="space-y-4">
          <input 
            className="w-full p-2 border rounded mb-4"
            placeholder="Search services..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
          />
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-96 overflow-y-auto border p-4 rounded">
            {filteredServices.map(service => (
              <div 
                key={service.id} 
                className={`p-3 border rounded cursor-pointer flex justify-between items-center ${selectedServices.find(s => s.id === service.id) ? 'bg-blue-50 border-blue-500' : 'hover:bg-gray-50'}`}
                onClick={() => handleServiceToggle(service)}
              >
                <span className="font-medium">{service.name}</span>
                {selectedServices.find(s => s.id === service.id) && <span className="text-blue-600">✓</span>}
              </div>
            ))}
          </div>

          <div className="flex justify-between pt-4">
            <Button buttonStyle="secondary" onClick={() => setStep(1)}>Back</Button>
            <Button onClick={() => setStep(3)} disabled={selectedServices.length === 0}>Next: Configure</Button>
          </div>
        </div>
      )}

      {/* STEP 3: Configuration */}
      {step === 3 && (
        <div className="space-y-6">
          
          <div className="bg-gray-50 p-4 rounded border">
            <h3 className="font-bold mb-4">Global Settings</h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1">Default Sessions</label>
                <div className="flex gap-2">
                  <input 
                    type="number" 
                    className="p-2 border rounded w-24"
                    value={sessionCount}
                    onChange={e => setSessionCount(Number(e.target.value))}
                  />
                  <Button size="small" buttonStyle="secondary" onClick={handleApplyAll}>Apply to All</Button>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Validity (Days)</label>
                <input 
                  type="number" 
                  className="p-2 border rounded w-full"
                  value={validityDays}
                  onChange={e => setValidityDays(Number(e.target.value))}
                />
              </div>
            </div>
            <div className="mt-4">
              <label className="flex items-center gap-2 cursor-pointer">
                <input 
                  type="checkbox" 
                  checked={isOutcomeBased}
                  onChange={e => setIsOutcomeBased(e.target.checked)}
                  className="w-4 h-4"
                />
                <span className="font-medium">Outcome Based (Withhold Payout)</span>
              </label>
              <p className="text-xs text-gray-500 mt-1 ml-6">If checked, commission is held until manually finished.</p>
            </div>
          </div>

          <div>
            <h3 className="font-bold mb-2">Item Configuration</h3>
            <div className="space-y-2">
              {selectedServices.map(service => (
                <div key={service.id} className="flex justify-between items-center p-3 border rounded bg-white">
                  <span>{service.name}</span>
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-gray-500">Sessions:</span>
                    <input 
                      type="number"
                      className="w-20 p-1 border rounded text-center"
                      value={customCounts[service.id] || sessionCount}
                      onChange={(e) => setCustomCounts({
                        ...customCounts,
                        [service.id]: Number(e.target.value)
                      })}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex justify-between pt-4">
            <Button buttonStyle="secondary" onClick={() => setStep(2)}>Back</Button>
            <Button onClick={handleSave} disabled={loading}>
              {loading ? 'Creating...' : 'Create Package'}
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}

export default PackageBuilder
