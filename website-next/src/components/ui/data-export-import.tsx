"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Upload, Download, Loader2 } from "lucide-react"
import { toast } from "sonner"
import { stringify } from "csv-stringify/sync"
import { parse } from "csv-parse/sync"

interface DataExportImportProps {
    data?: any[]
    columns?: string[]
    filename?: string
    onImport?: (data: any[]) => Promise<void | { success?: boolean; count?: number; errors?: any[], error?: string }>
    allowImport?: boolean
    fetchData?: () => Promise<any[] | { data?: any[], success?: boolean, error?: string }>
}

export function DataExportImport({
    data,
    columns,
    filename = "export",
    onImport,
    allowImport = false,
    fetchData,
}: DataExportImportProps) {
    const [isExporting, setIsExporting] = useState(false)
    const [isImporting, setIsImporting] = useState(false)

    const handleExport = async () => {
        try {
            setIsExporting(true)

            let exportData: any[] = data || []
            if (fetchData) {
                const result = await fetchData() // result can be array or object

                if (Array.isArray(result)) {
                    exportData = result
                } else if (result && typeof result === 'object') {
                    if (result.error) {
                        toast.error(result.error)
                        return
                    }
                    if (result.data && Array.isArray(result.data)) {
                        exportData = result.data
                    }
                }
            }

            if (!exportData || exportData.length === 0) {
                toast.error("There is no data to export.")
                return
            }

            const content = stringify(exportData, {
                header: true,
                columns: columns || Object.keys(exportData[0] || {}),
            })

            const blob = new Blob([content], { type: "text/csv;charset=utf-8;" })
            const url = URL.createObjectURL(blob)
            const link = document.createElement("a")
            link.setAttribute("href", url)
            link.setAttribute("download", `${filename}_${new Date().toISOString().split('T')[0]}.csv`)
            link.style.visibility = "hidden"
            document.body.appendChild(link)
            link.click()
            document.body.removeChild(link)

            toast.success(`Exported ${exportData.length} records to CSV.`)
        } catch (error) {
            console.error("Export failed:", error)
            toast.error("There was an error exporting your data.")
        } finally {
            setIsExporting(false)
        }
    }

    const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]
        if (!file) return

        try {
            setIsImporting(true)
            const text = await file.text()
            const records = parse(text, {
                columns: true,
                skip_empty_lines: true,
            })

            if (onImport) {
                const result = await onImport(records)
                if (result && typeof result === 'object' && result.success) {
                    if (result.errors && result.errors.length > 0) {
                        toast.success(`Imported ${result.count} records. ${result.errors.length} failed.`)
                        result.errors.forEach((err: string) => toast.error(err))
                    } else {
                        toast.success(`Imported ${result.count || records.length} records.`)
                    }
                } else if (result && typeof result === 'object' && result.error) {
                    toast.error(result.error)
                } else {
                    toast.success(`Imported ${records.length} records.`)
                }
            }
        } catch (error) {
            console.error("Import failed:", error)
            toast.error("There was an error parsing the CSV file.")
        } finally {
            setIsImporting(false)
            // Reset input
            e.target.value = ""
        }
    }

    return (
        <div className="flex items-center gap-2">
            <Button
                variant="outline"
                size="sm"
                onClick={handleExport}
                disabled={isExporting || (!data?.length && !fetchData)}
                className="gap-2"
            >
                {isExporting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
                Export CSV
            </Button>

            {allowImport && onImport && (
                <div className="relative">
                    <input
                        type="file"
                        accept=".csv"
                        onChange={handleImport}
                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                        disabled={isImporting}
                    />
                    <Button
                        variant="outline"
                        size="sm"
                        disabled={isImporting}
                        className="gap-2"
                    >
                        {isImporting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
                        Import CSV
                    </Button>
                </div>
            )}
        </div>
    )
}
