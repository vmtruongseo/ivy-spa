
"use client"

import { useEffect, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Activity, Database, Server, Cpu, AlertTriangle, CheckCircle, XCircle, Zap, MessageCircle, Share2 } from "lucide-react"

interface ServiceStatus {
  status: 'operational' | 'degraded' | 'down' | 'warning' | 'unknown'
  latency: number
  message: string
}

interface SystemStatus {
  database: ServiceStatus
  cms: ServiceStatus
  openai: ServiceStatus
  gemini: ServiceStatus
  socket: ServiceStatus
  zalo: ServiceStatus
  facebook: ServiceStatus
  overall: 'healthy' | 'degraded' | 'down'
}

export function SystemStatusTab() {
  const [status, setStatus] = useState<SystemStatus | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/system-status')
      .then(res => res.json())
      .then(data => {
        setStatus(data)
        setLoading(false)
      })
      .catch(err => {
        console.error(err)
        setLoading(false)
      })
  }, [])

  if (loading) {
    return <div className="p-4 text-center">Checking system health...</div>
  }

  if (!status) {
    return <div className="p-4 text-center text-red-500">Failed to load system status.</div>
  }

  const getStatusColor = (s: string) => {
    switch (s) {
      case 'operational': return 'bg-green-500'
      case 'healthy': return 'bg-green-500'
      case 'degraded': return 'bg-yellow-500'
      case 'warning': return 'bg-yellow-500'
      case 'down': return 'bg-red-500'
      default: return 'bg-gray-500'
    }
  }

  const getStatusIcon = (s: string) => {
    switch (s) {
      case 'operational': return <CheckCircle className="h-5 w-5 text-green-500" />
      case 'healthy': return <CheckCircle className="h-5 w-5 text-green-500" />
      case 'degraded': return <AlertTriangle className="h-5 w-5 text-yellow-500" />
      case 'warning': return <AlertTriangle className="h-5 w-5 text-yellow-500" />
      case 'down': return <XCircle className="h-5 w-5 text-red-500" />
      default: return <Activity className="h-5 w-5 text-gray-500" />
    }
  }

  const ServiceCard = ({ title, icon: Icon, data }: { title: string, icon: any, data: ServiceStatus }) => (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
        <Icon className="h-4 w-4 text-muted-foreground" />
      </CardHeader>
      <CardContent>
        <div className="flex items-center justify-between mt-2">
          <div className="flex items-center space-x-2">
            {getStatusIcon(data.status)}
            <span className="font-bold capitalize">{data.status}</span>
          </div>
          {data.latency > 0 && (
            <span className="text-xs text-muted-foreground">{data.latency}ms</span>
          )}
        </div>
        <p className="text-xs text-muted-foreground mt-1">
          {data.message}
        </p>
      </CardContent>
    </Card>
  )

  return (
    <div className="space-y-4">
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <ServiceCard title="Database" icon={Database} data={status.database} />
        <ServiceCard title="CMS API" icon={Server} data={status.cms} />
        <ServiceCard title="OpenAI" icon={Cpu} data={status.openai} />
        <ServiceCard title="Google AI" icon={Cpu} data={status.gemini} />
        <ServiceCard title="Socket Server" icon={Zap} data={status.socket} />
        <ServiceCard title="Zalo OA" icon={MessageCircle} data={status.zalo} />
        <ServiceCard title="Facebook Graph" icon={Share2} data={status.facebook} />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>System Health Overview</CardTitle>
          <CardDescription>Real-time status of all critical services</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center space-x-4">
            <div className={`h-4 w-4 rounded-full ${getStatusColor(status.overall)}`} />
            <span className="text-lg font-medium capitalize">
              Overall System Status: {status.overall}
            </span>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
