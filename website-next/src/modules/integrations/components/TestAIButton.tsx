
'use client'

import React, { useState } from 'react'
import { useFormFields } from '@payloadcms/ui'
import { Button } from '@payloadcms/ui'

export const TestAIButton: React.FC<any> = () => {
  const openaiKey = useFormFields(([fields]) => fields.openaiApiKey?.value as string)
  const geminiKey = useFormFields(([fields]) => fields.geminiApiKey?.value as string)
  const openaiModel = useFormFields(([fields]) => fields.openaiModel?.value as string)
  const geminiModel = useFormFields(([fields]) => fields.geminiModel?.value as string)

  const [loading, setLoading] = useState<string | null>(null)
  const [result, setResult] = useState<{ success: boolean; message: string } | null>(null)

  const testConnection = async (provider: 'openai' | 'gemini') => {
    const apiKey = provider === 'openai' ? openaiKey : geminiKey
    const model = provider === 'openai' ? openaiModel : geminiModel
    
    if (!apiKey) {
      setResult({ success: false, message: `Please enter a ${provider} API Key first.` })
      return
    }

    setLoading(provider)
    setResult(null)

    try {
      const res = await fetch('/api/test-ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          provider, 
          apiKey, 
          model
        }),
      })
      
      const data = await res.json()
      setResult(data)
    } catch (error) {
      setResult({ success: false, message: 'Network error occurred.' })
    } finally {
      setLoading(null)
    }
  }

  return (
    <div style={{ marginTop: '20px', padding: '15px', border: '1px solid #333', borderRadius: '8px' }}>
      <h4 style={{ marginBottom: '10px' }}>Test AI Connection</h4>
      
      <div style={{ display: 'flex', gap: '10px', marginBottom: '10px' }}>
        <button 
          type="button"
          onClick={() => testConnection('openai')}
          disabled={loading !== null}
          style={{
            padding: '8px 16px',
            backgroundColor: '#10b981',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer',
            opacity: loading ? 0.7 : 1
          }}
        >
          {loading === 'openai' ? 'Testing...' : 'Test OpenAI'}
        </button>

        <button 
          type="button"
          onClick={() => testConnection('gemini')}
          disabled={loading !== null}
          style={{
            padding: '8px 16px',
            backgroundColor: '#3b82f6',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer',
            opacity: loading ? 0.7 : 1
          }}
        >
          {loading === 'gemini' ? 'Testing...' : 'Test Gemini'}
        </button>
      </div>

      {result && (
        <div style={{ 
          padding: '10px', 
          borderRadius: '4px', 
          backgroundColor: result.success ? '#dcfce7' : '#fee2e2',
          color: result.success ? '#166534' : '#991b1b',
          fontSize: '14px'
        }}>
          <strong>{result.success ? 'Success:' : 'Error:'}</strong> {result.message}
        </div>
      )}
    </div>
  )
}
