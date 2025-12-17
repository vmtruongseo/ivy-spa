import React, { memo } from 'react';
import { Handle, Position, NodeProps } from '@xyflow/react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Zap, Play, Clock, Webhook, CheckCircle, AlertCircle, Plus } from 'lucide-react';

interface TriggerNodeData {
  label?: string;
  description?: string;
  type?: string;
  category?: string;
  status?: 'idle' | 'running' | 'success' | 'error';
  onAddNode?: () => void;
}

const getTriggerIcon = (type?: string) => {
  switch (type?.toLowerCase()) {
    case 'event':
      return <Zap className="h-4 w-4" />;
    case 'schedule':
      return <Clock className="h-4 w-4" />;
    case 'webhook':
      return <Webhook className="h-4 w-4" />;
    default:
      return <Play className="h-4 w-4" />;
  }
};

const getStatusColor = (status?: string) => {
  switch (status) {
    case 'running':
      return 'border-blue-500 bg-blue-50';
    case 'success':
      return 'border-green-500 bg-green-50';
    case 'error':
      return 'border-red-500 bg-red-50';
    default:
      return 'border-gray-300 bg-white';
  }
};

const getStatusIcon = (status?: string) => {
  switch (status) {
    case 'running':
      return <Clock className="h-3 w-3 text-blue-500 animate-spin" />;
    case 'success':
      return <CheckCircle className="h-3 w-3 text-green-500" />;
    case 'error':
      return <AlertCircle className="h-3 w-3 text-red-500" />;
    default:
      return null;
  }
};

const TriggerNode = memo(({ data, selected }: NodeProps) => {
  const { label = 'Trigger', description = 'Workflow trigger', type, status, onAddNode } = data as TriggerNodeData;

  return (
    <div className={`w-64 p-4 bg-white border-2 rounded-lg shadow-md transition-all duration-200 ${selected ? 'ring-2 ring-blue-500' : 'border-gray-300'} relative`}>
      {selected && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            onAddNode?.();
          }}
          className="absolute -top-2 -right-2 w-6 h-6 bg-blue-500 hover:bg-blue-600 text-white rounded-full flex items-center justify-center shadow-lg transition-colors z-10"
          title="Add connected node"
        >
          <Plus className="w-3 h-3" />
        </button>
      )}
      <div className="flex items-center gap-2 mb-2">
        {getTriggerIcon(type)}
        <h3 className="text-sm font-medium truncate">{label}</h3>
        {getStatusIcon(status)}
      </div>
      <p className="text-xs text-gray-600 line-clamp-2">{description}</p>

      {/* Output handle - triggers connect to actions */}
      <Handle
        type="source"
        position={Position.Right}
        className="w-3 h-3 bg-blue-500 border-2 border-white"
      />
    </div>
  );
});

export default memo(TriggerNode);