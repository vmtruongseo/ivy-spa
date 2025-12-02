"use client"

import React, { useState } from 'react';
import { Button } from "@/components/ui/button";
import { toast } from 'sonner';
import { Sparkles, RefreshCw } from 'lucide-react';

export function SyncAIButtonWebapp() {
  const [isSyncing, setIsSyncing] = useState(false);

  const handleSync = async () => {
    setIsSyncing(true);
    try {
      const response = await fetch('/api/ai/sync', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error('Sync failed');
      }

      const data = await response.json();
      toast.success(`AI Knowledge Base Synced!`, {
        description: `Processed ${data.chunks || 'all'} chunks.`
      });
    } catch (error) {
      console.error(error);
      toast.error('Failed to sync AI Knowledge Base');
    } finally {
      setIsSyncing(false);
    }
  };

  return (
    <Button 
      onClick={handleSync} 
      disabled={isSyncing}
      variant="outline"
      size="sm"
      className="ml-2 gap-2"
    >
      {isSyncing ? (
        <RefreshCw className="h-4 w-4 animate-spin" />
      ) : (
        <Sparkles className="h-4 w-4 text-purple-500" />
      )}
      {isSyncing ? 'Syncing AI...' : 'Sync AI Knowledge'}
    </Button>
  );
};
