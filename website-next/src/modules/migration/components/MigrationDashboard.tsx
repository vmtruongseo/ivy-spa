'use client';

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { toast } from 'sonner';

export default function MigrationDashboard() {
    const [clientsFile, setClientsFile] = useState<File | null>(null);
    const [salesFile, setSalesFile] = useState<File | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [logs, setLogs] = useState<string[]>([]);
    const [progress, setProgress] = useState(0);

    const addLog = (msg: string) => setLogs(prev => [...prev, `${new Date().toLocaleTimeString()} - ${msg}`]);

    const handleImport = async () => {
        if (!clientsFile && !salesFile) {
            toast.error('Please select at least one file to import.');
            return;
        }

        setIsLoading(true);
        setProgress(0);
        setLogs([]);
        addLog('Starting import process...');

        try {
            const formData = new FormData();
            if (clientsFile) formData.append('clients', clientsFile);
            if (salesFile) formData.append('sales', salesFile);
            formData.append('source', 'mangomint');

            // 1. Upload and Parse Request
            addLog('Uploading files...');
            const response = await fetch('/api/migration/execute', {
                method: 'POST',
                body: formData,
            });

            const reader = response.body?.getReader();
            if (!reader) throw new Error('No response body');

            const decoder = new TextDecoder();
            while (true) {
                const { done, value } = await reader.read();
                if (done) break;
                const text = decoder.decode(value);
                // Parse streaming logs if possible, or just append generic text
                // For simplicity, we assume the API sends newline separated JSON or text
                const lines = text.split('\n').filter(Boolean);
                lines.forEach(line => {
                    try {
                        const data = JSON.parse(line);
                        if (data.log) addLog(data.log);
                        if (data.progress) setProgress(data.progress);
                        if (data.error) addLog(`ERROR: ${data.error}`);
                    } catch (e) {
                        // Determine if it is a JSON parse error or just raw text
                        addLog(line);
                    }
                });
            }

            addLog('Import complete.');
            toast.success('Migration completed successfully.');

        } catch (error) {
            console.error(error);
            addLog(`Critical Error: ${error instanceof Error ? error.message : String(error)}`);
            toast.error('Migration failed. Check logs.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="container mx-auto p-6 space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle>Data Migration (MangoMint)</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="border border-dashed p-6 rounded-lg text-center">
                            <h3 className="font-semibold mb-2">Client Export</h3>
                            <input
                                type="file"
                                accept=".csv"
                                onChange={(e) => setClientsFile(e.target.files?.[0] || null)}
                                className="block w-full text-sm text-slate-500
                          file:mr-4 file:py-2 file:px-4
                          file:rounded-full file:border-0
                          file:text-sm file:font-semibold
                          file:bg-violet-50 file:text-violet-700
                          hover:file:bg-violet-100
                        "
                            />
                            {clientsFile && <p className="mt-2 text-sm text-green-600">{clientsFile.name}</p>}
                        </div>

                        <div className="border border-dashed p-6 rounded-lg text-center">
                            <h3 className="font-semibold mb-2">Sales Export</h3>
                            <input
                                type="file"
                                accept=".csv"
                                onChange={(e) => setSalesFile(e.target.files?.[0] || null)}
                                className="block w-full text-sm text-slate-500
                          file:mr-4 file:py-2 file:px-4
                          file:rounded-full file:border-0
                          file:text-sm file:font-semibold
                          file:bg-violet-50 file:text-violet-700
                          hover:file:bg-violet-100
                        "
                            />
                            {salesFile && <p className="mt-2 text-sm text-green-600">{salesFile.name}</p>}
                        </div>
                    </div>

                    {isLoading && (
                        <div className="w-full bg-gray-200 rounded-full h-2.5 dark:bg-gray-700">
                            <div className="bg-blue-600 h-2.5 rounded-full" style={{ width: `${progress}%` }}></div>
                        </div>
                    )}

                    <div className="flex justify-end">
                        <Button onClick={handleImport} disabled={isLoading}>
                            {isLoading ? 'Importing...' : 'Start Migration'}
                        </Button>
                    </div>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>Logs</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="bg-slate-950 text-slate-50 p-4 rounded-lg h-64 overflow-y-auto font-mono text-sm">
                        {logs.length === 0 ? <span className="text-slate-500">Waiting for logs...</span> : logs.map((log, i) => (
                            <div key={i}>{log}</div>
                        ))}
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
