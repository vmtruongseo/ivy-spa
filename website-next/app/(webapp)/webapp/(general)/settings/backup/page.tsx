"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Loader2, Download, ShieldCheck, AlertTriangle } from "lucide-react"
import { generateSystemBackup } from "@/src/modules/core/actions/backup"
import { toast } from "sonner"

// Disable static generation for this page since it uses client-only hooks
export const dynamic = 'force-dynamic'

export default function BackupSettingsPage() {
    const [isLoading, setIsLoading] = useState(false)

    const handleDownloadBackup = async () => {
        setIsLoading(true)
        try {
            const data = await generateSystemBackup()

            // Create blob and download
            const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
            const url = window.URL.createObjectURL(blob)
            const a = document.createElement('a')
            a.href = url
            a.download = `ivy-spa-backup-${new Date().toISOString().split('T')[0]}.json`
            document.body.appendChild(a)
            a.click()
            window.URL.revokeObjectURL(url)
            document.body.removeChild(a)

            toast.success("Backup generated and downloaded successfully")
        } catch (error) {
            console.error(error)
            toast.error("Failed to generate backup")
        } finally {
            setIsLoading(false)
        }
    }

    return (
        <div className="space-y-6 p-6">
            <div>
                <h1 className="text-3xl font-bold font-playfair text-ivy-primary">System Backup</h1>
                <p className="text-gray-500">Manage your data security and backups</p>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <ShieldCheck className="h-5 w-5 text-green-600" />
                            Manual Backup
                        </CardTitle>
                        <CardDescription>
                            Generate a full JSON export of your database immediately.
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <Alert>
                            <AlertTriangle className="h-4 w-4" />
                            <AlertTitle>Important</AlertTitle>
                            <AlertDescription>
                                This backup includes sensitive customer and financial data. Store it securely.
                            </AlertDescription>
                        </Alert>

                        <Button
                            onClick={handleDownloadBackup}
                            disabled={isLoading}
                            className="w-full bg-ivy-primary hover:bg-ivy-primary/90"
                        >
                            {isLoading ? (
                                <>
                                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                    Generating Backup...
                                </>
                            ) : (
                                <>
                                    <Download className="mr-2 h-4 w-4" />
                                    Download Full Backup
                                </>
                            )}
                        </Button>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>Automated Backups</CardTitle>
                        <CardDescription>
                            Configure daily automated backups.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="text-sm text-muted-foreground space-y-2">
                            <p>Automated backups are currently managed by the cloud infrastructure provider.</p>
                            <p>Contact your system administrator to configure retention policies and storage locations.</p>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    )
}
