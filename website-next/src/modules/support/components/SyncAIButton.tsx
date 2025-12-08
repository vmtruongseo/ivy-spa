'use client';

import React, { useState } from 'react';
import { Button } from '@payloadcms/ui';
import { useConfig } from '@payloadcms/ui';
import { toast } from 'sonner';

const SyncAIButton: React.FC = () => {
  const [isSyncing, setIsSyncing] = useState(false);
  const { config } = useConfig();
  const serverURL = config.serverURL || '';

  const handleSync = async () => {
    setIsSyncing(true);
    try {
      const response = await fetch(`${serverURL}/api/ai/sync`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error('Sync failed');
      }

      const data = await response.json();
      toast.success(`AI Knowledge Base Synced! (${data.chunks} chunks)`);
    } catch (error) {
      console.error(error);
      toast.error('Failed to sync AI Knowledge Base');
    } finally {
      setIsSyncing(false);
    }
  };

  return (
    <div style={{ marginBottom: '20px' }}>
      <Button 
        onClick={handleSync} 
        disabled={isSyncing}
        buttonStyle="primary"
      >
        {isSyncing ? 'Syncing...' : 'Sync AI Knowledge Base'}
      </Button>
      <p style={{ marginTop: '10px', fontSize: '12px', color: '#666' }}>
        Updates the AI chatbot with the latest content from Services, Products, Blogs, etc.
      </p>
    </div>
  );
};

export default SyncAIButton;
