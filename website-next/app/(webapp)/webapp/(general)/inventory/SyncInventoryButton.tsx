'use client'

import { useState } from 'react';
import { Button } from "@/components/ui/button";
import { RefreshCw } from "lucide-react";
import { ensureStockLevels } from "./actions";
import { toast } from "sonner";

export default function SyncInventoryButton() {
  const [loading, setLoading] = useState(false);

  const handleSync = async () => {
    setLoading(true);
    try {
      const result = await ensureStockLevels();
      if (result.success) {
        toast.success(result.message);
      } else {
        toast.error(result.message || 'Failed to sync');
      }
    } catch (error) {
      toast.error('An error occurred during sync.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Button variant="outline" onClick={handleSync} disabled={loading}>
      <RefreshCw className={`mr-2 h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
      {loading ? 'Syncing...' : 'Sync Products'}
    </Button>
  );
}
