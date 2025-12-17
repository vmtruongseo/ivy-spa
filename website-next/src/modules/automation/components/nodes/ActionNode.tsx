import React, { memo } from 'react';
import { Handle, Position, NodeProps, Node } from '@xyflow/react';
import {
  Settings,
  Mail,
  MessageSquare,
  Calendar,
  Users,
  FileText,
  CreditCard,
  Bell,
  Database,
  Zap,
  CheckCircle,
  AlertCircle,
  Clock,
  Plus
} from 'lucide-react';

interface ActionNodeData extends Record<string, unknown> {
  label?: string;
  description?: string;
  type?: string;
  category?: string;
  status?: 'idle' | 'running' | 'success' | 'error';
  onAddNode?: () => void;
}

const getNodeIcon = (type: string) => {
  switch (type?.toLowerCase()) {
    case 'email':
      return <Mail className="h-4 w-4" />;
    case 'sms':
      return <MessageSquare className="h-4 w-4" />;
    case 'booking':
      return <Calendar className="h-4 w-4" />;
    case 'customer':
      return <Users className="h-4 w-4" />;
    case 'document':
      return <FileText className="h-4 w-4" />;
    case 'payment':
      return <CreditCard className="h-4 w-4" />;
    case 'notification':
      return <Bell className="h-4 w-4" />;
    case 'database':
      return <Database className="h-4 w-4" />;
    case 'webhook':
      return <Zap className="h-4 w-4" />;
    default:
      return <Settings className="h-4 w-4" />;
  }
};

const getNodeColors = (category: string) => {
  switch (category?.toLowerCase()) {
    case 'communication':
      return {
        bg: 'bg-blue-50',
        border: 'border-blue-200',
        icon: 'text-blue-600',
        title: 'text-blue-900'
      };
    case 'booking':
      return {
        bg: 'bg-green-50',
        border: 'border-green-200',
        icon: 'text-green-600',
        title: 'text-green-900'
      };
    case 'customer':
      return {
        bg: 'bg-purple-50',
        border: 'border-purple-200',
        icon: 'text-purple-600',
        title: 'text-purple-900'
      };
    case 'payment':
      return {
        bg: 'bg-yellow-50',
        border: 'border-yellow-200',
        icon: 'text-yellow-600',
        title: 'text-yellow-900'
      };
    case 'notification':
      return {
        bg: 'bg-orange-50',
        border: 'border-orange-200',
        icon: 'text-orange-600',
        title: 'text-orange-900'
      };
    case 'data':
      return {
        bg: 'bg-gray-50',
        border: 'border-gray-200',
        icon: 'text-gray-600',
        title: 'text-gray-900'
      };
    default:
      return {
        bg: 'bg-slate-50',
        border: 'border-slate-200',
        icon: 'text-slate-600',
        title: 'text-slate-900'
      };
  }
};

const getStatusIcon = (status: string) => {
  switch (status) {
    case 'running':
      return <Clock className="h-3 w-3 text-blue-500 animate-pulse" />;
    case 'success':
      return <CheckCircle className="h-3 w-3 text-green-500" />;
    case 'error':
      return <AlertCircle className="h-3 w-3 text-red-500" />;
    default:
      return null;
  }
};

const ActionNode = ({ data, selected }: NodeProps<Node<ActionNodeData>>) => {
  console.log('ActionNode rendering:', { data, selected });
  const colors = getNodeColors(data.category || 'default');
  const statusIcon = getStatusIcon(data.status || 'idle');

  return (
    <div className={`w-64 shadow-md transition-all duration-200 hover:shadow-lg rounded-lg border-2 ${
      selected ? 'ring-2 ring-blue-500' : ''
    } ${colors.bg} ${colors.border} relative`}>
      {selected && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            data.onAddNode?.();
          }}
          className="absolute -top-2 -right-2 w-6 h-6 bg-blue-500 hover:bg-blue-600 text-white rounded-full flex items-center justify-center shadow-lg transition-colors z-10"
          title="Add connected node"
        >
          <Plus className="w-3 h-3" />
        </button>
      )}
      <div className="p-3 pb-2 flex flex-row items-center justify-between">
        <div className="flex items-center gap-2">
          <div className={`p-1.5 rounded-md ${colors.icon} bg-white shadow-sm`}>
            {getNodeIcon(data.type || 'default')}
          </div>
          <div className={`text-sm font-medium ${colors.title}`}>
            {String(data.label || 'Action')}
          </div>
        </div>
        <div className="flex items-center gap-1">
          {statusIcon}
          <Settings className="h-4 w-4 text-gray-400 hover:text-gray-600 cursor-pointer" />
        </div>
      </div>
      <div className="p-3 pt-0">
        <div className="text-xs text-gray-600 leading-relaxed">
          {String(data.description || 'Configure this action')}
        </div>
        {data.category && (
          <div className="mt-2">
            <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-white/60 text-gray-700 capitalize">
              {data.category}
            </span>
          </div>
        )}
      </div>

      {/* Connection handles with improved styling */}
      <Handle
        type="target"
        position={Position.Top}
        className="w-3 h-3 bg-blue-500 border-2 border-white shadow-sm hover:w-4 hover:h-4 transition-all"
      />
      <Handle
        type="source"
        position={Position.Bottom}
        className="w-3 h-3 bg-blue-500 border-2 border-white shadow-sm hover:w-4 hover:h-4 transition-all"
      />
    </div>
  );
};

export default memo(ActionNode);
