'use client'

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { Loader2, Users, Merge, Search, ArrowRight, CheckCircle2 } from 'lucide-react';
import { getPayloadClient } from '@/lib/payload';
import { useRouter } from 'next/navigation';

export default function CustomerDuplicatesPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [duplicates, setDuplicates] = useState<any[]>([]);
  const [mergeSource, setMergeSource] = useState('');
  const [mergeTarget, setMergeTarget] = useState('');
  const [isMerging, setIsMerging] = useState(false);
  const router = useRouter();

  const findDuplicates = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/customers/duplicates');
      if (!res.ok) throw new Error('Failed to fetch duplicates');
      const data = await res.json();
      
      // Combine phone and email duplicates
      const all = [
        ...(data.phoneDuplicates || []).map((d: any) => ({ ...d, type: 'Phone', key: d._id })),
        ...(data.emailDuplicates || []).map((d: any) => ({ ...d, type: 'Email', key: d._id }))
      ];
      setDuplicates(all);
      if (all.length === 0) toast.success('No duplicates found');
    } catch (error) {
      toast.error('Error finding duplicates');
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleMerge = async () => {
    if (!mergeSource || !mergeTarget) {
        toast.error('Please enter both Source ID and Target ID');
        return;
    }
    if (mergeSource === mergeTarget) {
        toast.error('Source and Target cannot be the same');
        return;
    }

    setIsMerging(true);
    try {
        const res = await fetch('/api/customers/merge', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ sourceId: mergeSource, targetId: mergeTarget })
        });
        
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Merge failed');
        
        toast.success('Customers merged successfully');
        setMergeSource('');
        setMergeTarget('');
        findDuplicates(); // Refresh list
    } catch (error: any) {
        toast.error(error.message || 'Merge failed');
    } finally {
        setIsMerging(false);
    }
  };

  return (
    <div className="p-8 max-w-6xl mx-auto space-y-8">
      <div className="flex items-center justify-between">
        <div>
            <h1 className="text-3xl font-bold text-ivy-ink font-playfair">Customer Management</h1>
            <p className="text-gray-500 mt-2">Find duplicates and merge customer records.</p>
        </div>
        <Button onClick={findDuplicates} disabled={isLoading}>
            {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Search className="mr-2 h-4 w-4" />}
            Scan for Duplicates
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Duplicates List */}
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <Users className="h-5 w-5 text-orange-500" />
                    Potential Duplicates
                </CardTitle>
                <CardDescription>
                    Customers sharing the same phone number or email.
                </CardDescription>
            </CardHeader>
            <CardContent>
                {duplicates.length === 0 ? (
                    <div className="text-center py-8 text-gray-400">
                        No duplicates found. Click "Scan" to check.
                    </div>
                ) : (
                    <div className="space-y-4 max-h-[500px] overflow-y-auto">
                        {duplicates.map((group, i) => (
                            <div key={i} className="p-4 border rounded-lg bg-orange-50/50 border-orange-100">
                                <div className="flex items-center justify-between mb-2">
                                    <span className="font-medium text-orange-800">{group.type}: {group.key}</span>
                                    <span className="text-xs bg-orange-200 text-orange-800 px-2 py-1 rounded-full">{group.count} records</span>
                                </div>
                                <div className="space-y-2">
                                    {group.ids.map((id: string, idx: number) => (
                                        <div key={id} className="flex items-center justify-between text-sm bg-white p-2 rounded border border-orange-100">
                                            <div className="flex flex-col">
                                                <span className="font-medium">{group.names[idx]}</span>
                                                <span className="text-xs text-gray-400 font-mono">{id}</span>
                                            </div>
                                            <div className="flex gap-2">
                                                <Button 
                                                    variant="ghost" 
                                                    size="sm" 
                                                    className="h-6 text-xs text-blue-600"
                                                    onClick={() => setMergeSource(id)}
                                                >
                                                    Use as Source
                                                </Button>
                                                <Button 
                                                    variant="ghost" 
                                                    size="sm" 
                                                    className="h-6 text-xs text-green-600"
                                                    onClick={() => setMergeTarget(id)}
                                                >
                                                    Use as Target
                                                </Button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </CardContent>
        </Card>

        {/* Merge Tool */}
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <Merge className="h-5 w-5 text-blue-500" />
                    Merge Customers
                </CardTitle>
                <CardDescription>
                    Merge a source customer into a target customer. <br/>
                    <span className="text-red-500 font-medium">Warning: Source customer will be deleted!</span>
                </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
                <div className="space-y-4">
                    <div className="space-y-2">
                        <Label>Source Customer ID (To be deleted)</Label>
                        <Input 
                            value={mergeSource} 
                            onChange={(e) => setMergeSource(e.target.value)} 
                            placeholder="e.g. 65a..."
                            className="font-mono"
                        />
                    </div>
                    
                    <div className="flex justify-center">
                        <ArrowRight className="text-gray-300" />
                    </div>

                    <div className="space-y-2">
                        <Label>Target Customer ID (To keep)</Label>
                        <Input 
                            value={mergeTarget} 
                            onChange={(e) => setMergeTarget(e.target.value)} 
                            placeholder="e.g. 65b..."
                            className="font-mono"
                        />
                    </div>
                </div>

                <div className="pt-4 border-t">
                    <Button 
                        className="w-full bg-blue-600 hover:bg-blue-700" 
                        onClick={handleMerge}
                        disabled={isMerging || !mergeSource || !mergeTarget}
                    >
                        {isMerging ? (
                            <>
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                Merging...
                            </>
                        ) : (
                            <>
                                <Merge className="mr-2 h-4 w-4" />
                                Merge Customers
                            </>
                        )}
                    </Button>
                </div>
            </CardContent>
        </Card>
      </div>
    </div>
  );
}
