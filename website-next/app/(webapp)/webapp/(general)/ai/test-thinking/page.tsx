'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Checkbox } from '@/components/ui/checkbox'
import { Brain, Send, Loader2, Sparkles, Clock, DollarSign, AlertCircle } from 'lucide-react'

export default function TestThinkingPage() {
  const [query, setQuery] = useState('')
  const [enableThinking, setEnableThinking] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [response, setResponse] = useState<any>(null)
  const [error, setError] = useState<string | null>(null)

  const testQueries = [
    {
      label: 'Simple Query',
      query: 'What services do we offer for acne treatment?',
      thinking: false,
    },
    {
      label: 'Complex Analysis',
      query: 'Analyze why our booking cancellation rate might increase in summer and recommend 3 specific actions to reduce it.',
      thinking: true,
    },
    {
      label: 'Strategic Planning',
      query: 'Should we expand our skincare services based on current market demand? Consider pricing, target customers, and competition.',
      thinking: true,
    },
  ]

  const handleTest = async () => {
    if (!query.trim()) {
      setError('Please enter a query')
      return
    }

    setIsLoading(true)
    setError(null)
    setResponse(null)

    const startTime = Date.now()

    try {
      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: query,
          enableThinking,
          provider: 'openai', // Use OpenAI for o1-preview
        }),
      })

      if (!res.ok) throw new Error('API request failed')

      const data = await res.json()
      const endTime = Date.now()

      setResponse({
        ...data,
        actualResponseTime: endTime - startTime,
      })
    } catch (err: any) {
      setError(err.message || 'Unknown error')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="container mx-auto py-8 px-4 max-w-6xl">
      <div className="mb-6">
        <h1 className="text-3xl font-playfair font-bold text-ivy-ink mb-2">
          🧠 Multi-Step Thinking Test
        </h1>
        <p className="text-ivy-slate">
          Test OpenAI o1-preview model with advanced reasoning capabilities
        </p>
      </div>

      {/* Warning Banner */}
      <Alert className="mb-6 border-amber-500 bg-amber-50">
        <AlertCircle className="h-4 w-4 text-amber-600" />
        <AlertDescription className="text-amber-800">
          <strong>⚠️ Cost Warning:</strong> Multi-step thinking uses o1-preview model which costs
          3-5x more than standard GPT-4o. Use sparingly for complex analysis only.
        </AlertDescription>
      </Alert>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Input Section */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Send className="w-5 h-5" />
              Query Input
            </CardTitle>
            <CardDescription>Enter your question or select a preset</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Preset Queries */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-ivy-slate">Quick Tests:</label>
              <div className="grid gap-2">
                {testQueries.map((preset, idx) => (
                  <Button
                    key={idx}
                    variant="outline"
                    size="sm"
                    className="justify-start text-left h-auto py-2"
                    onClick={() => {
                      setQuery(preset.query)
                      setEnableThinking(preset.thinking)
                    }}
                  >
                    <div className="flex flex-col items-start w-full">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-medium">{preset.label}</span>
                        {preset.thinking && (
                          <Badge variant="secondary" className="text-xs">
                            <Brain className="w-3 h-3 mr-1" />
                            Thinking
                          </Badge>
                        )}
                      </div>
                      <span className="text-xs text-ivy-slate line-clamp-2">
                        {preset.query}
                      </span>
                    </div>
                  </Button>
                ))}
              </div>
            </div>

            {/* Query Textarea */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-ivy-slate">Your Query:</label>
              <Textarea
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Enter your question..."
                rows={6}
                className="resize-none"
              />
            </div>

            {/* Enable Thinking Toggle */}
            <div className="flex items-center space-x-2 p-4 bg-ivy-cream/20 rounded-lg border border-ivy-primary/20">
              <Checkbox
                id="thinking"
                checked={enableThinking}
                onCheckedChange={(checked) => setEnableThinking(checked as boolean)}
              />
              <label
                htmlFor="thinking"
                className="text-sm font-medium leading-none cursor-pointer peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
              >
                <div className="flex items-center gap-2">
                  <Brain className="w-4 h-4 text-ivy-primary" />
                  <span>Enable Multi-Step Thinking</span>
                </div>
                <p className="text-xs text-ivy-slate mt-1">
                  Use o1-preview for detailed step-by-step reasoning
                </p>
              </label>
            </div>

            {/* Submit Button */}
            <Button
              onClick={handleTest}
              disabled={isLoading || !query.trim()}
              className="w-full"
              size="lg"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Processing...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 mr-2" />
                  Test Query
                </>
              )}
            </Button>
          </CardContent>
        </Card>

        {/* Response Section */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Brain className="w-5 h-5" />
              AI Response
            </CardTitle>
            <CardDescription>
              {response
                ? `Provider: ${response.provider} | Time: ${response.responseTime}ms`
                : 'Response will appear here'}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {error && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            {response && (
              <div className="space-y-4">
                {/* Metadata */}
                <div className="grid grid-cols-2 gap-2">
                  <div className="flex items-center gap-2 p-2 bg-gray-50 rounded">
                    <Clock className="w-4 h-4 text-ivy-slate" />
                    <div className="text-xs">
                      <div className="font-medium">{response.responseTime}ms</div>
                      <div className="text-ivy-slate">API Time</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 p-2 bg-gray-50 rounded">
                    <DollarSign className="w-4 h-4 text-ivy-slate" />
                    <div className="text-xs">
                      <div className="font-medium">
                        ${enableThinking ? '~0.025' : '~0.004'}
                      </div>
                      <div className="text-ivy-slate">Est. Cost</div>
                    </div>
                  </div>
                </div>

                {/* Response Content */}
                <div className="p-4 bg-gray-50 rounded-lg border max-h-96 overflow-y-auto">
                  <div className="prose prose-sm max-w-none">
                    <div className="whitespace-pre-wrap text-ivy-ink leading-relaxed">
                      {response.response}
                    </div>
                  </div>
                </div>

                {/* Quality Indicators */}
                <div className="flex flex-wrap gap-2">
                  {response.failedOver && (
                    <Badge variant="destructive">
                      <AlertCircle className="w-3 h-3 mr-1" />
                      Failed Over
                    </Badge>
                  )}
                  {response.responseTime > 5000 && (
                    <Badge variant="secondary">
                      <Clock className="w-3 h-3 mr-1" />
                      Slow Response
                    </Badge>
                  )}
                  {enableThinking && (
                    <Badge className="bg-purple-500 hover:bg-purple-600">
                      <Brain className="w-3 h-3 mr-1" />
                      GPT-5.2 / o1
                    </Badge>
                  )}
                </div>
              </div>
            )}

            {!response && !error && !isLoading && (
              <div className="text-center py-12 text-ivy-slate">
                <Brain className="w-12 h-12 mx-auto mb-3 opacity-20" />
                <p>Submit a query to see the AI response</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
