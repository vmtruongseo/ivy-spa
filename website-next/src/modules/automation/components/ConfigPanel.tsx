import React from 'react';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Node } from '@xyflow/react';

interface ConfigPanelProps {
  selectedNode: Node | null;
  onChange: (nodeId: string, data: any) => void;
}

export default function ConfigPanel({ selectedNode, onChange }: ConfigPanelProps) {
  if (!selectedNode) {
    return (
      <Card className="w-80 h-full border-l rounded-none bg-gray-50/50">
        <CardHeader>
          <CardTitle className="text-base">Configuration</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-gray-500">Select a node to configure.</p>
        </CardContent>
      </Card>
    );
  }

  // Handle trigger nodes
  if (selectedNode.type === 'trigger') {
    return <TriggerConfigPanel selectedNode={selectedNode} onChange={onChange} />;
  }

  // Handle action nodes
  if (selectedNode.type === 'action') {
    return <ActionConfigPanel selectedNode={selectedNode} onChange={onChange} />;
  }

  return (
    <Card className="w-80 h-full border-l rounded-none bg-gray-50/50">
      <CardHeader>
        <CardTitle className="text-base">Configuration</CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-sm text-gray-500">Unknown node type: {selectedNode.type}</p>
      </CardContent>
    </Card>
  );
}

const VariableHelper = () => (
  <div className="mt-6 p-3 bg-slate-50 rounded-md border border-slate-200">
    <p className="text-xs font-semibold text-slate-700 mb-2">Dynamic Variables (Click to Copy)</p>
    <div className="flex flex-wrap gap-2">
      {[
        '{{trigger.payload.id}}',
        '{{trigger.payload.customer.name}}',
        '{{trigger.payload.service.name}}',
        '{{trigger.payload.startTime}}',
        '{{trigger.payload.total}}'
      ].map(v => (
        <code
          key={v}
          className="text-[10px] bg-white px-2 py-1 rounded border border-slate-200 cursor-pointer hover:bg-blue-50 hover:border-blue-200 hover:text-blue-600 transition-all"
          onClick={() => {
            navigator.clipboard.writeText(v);
          }}
          title="Click to copy"
        >
          {v}
        </code>
      ))}
    </div>
  </div>
);

// Trigger Configuration Panel
function TriggerConfigPanel({ selectedNode, onChange }: ConfigPanelProps) {
  const data = selectedNode!.data || {};
  const triggerType = (data.triggerType as string) || 'schedule';
  const params = (data.params as Record<string, any>) || {};

  const handleLabelChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onChange(selectedNode!.id, { ...data, label: e.target.value });
  };

  const handleTriggerTypeChange = (value: string) => {
    onChange(selectedNode!.id, { ...data, triggerType: value, params: {} }); // Reset params on trigger type change
  };

  const handleParamChange = (key: string, value: string) => {
    onChange(selectedNode!.id, {
      ...data,
      params: { ...params, [key]: value },
    });
  };

  return (
    <Card className="w-80 h-full border-l rounded-none overflow-y-auto bg-white shadow-xl z-20">
      <CardHeader className="pb-4 border-b">
        <CardTitle className="text-base">Edit Trigger</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6 pt-6">
        <div className="space-y-2">
          <Label>Label</Label>
          <Input value={(data.label as string) || ''} onChange={handleLabelChange} />
        </div>

        <div className="space-y-2">
          <Label>Trigger Type</Label>
          <Select value={triggerType} onValueChange={handleTriggerTypeChange}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="schedule">Schedule</SelectItem>
              <SelectItem value="event">Event</SelectItem>
              <SelectItem value="webhook">Webhook</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-4 border-t pt-4">
          <h4 className="text-sm font-medium text-gray-900">Configuration</h4>

          {triggerType === 'schedule' && (
            <>
              <div className="space-y-2">
                <Label>Schedule Type</Label>
                <Select value={params.scheduleType || 'interval'} onValueChange={(val) => handleParamChange('scheduleType', val)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="interval">Interval</SelectItem>
                    <SelectItem value="cron">Cron Expression</SelectItem>
                    <SelectItem value="daily">Daily</SelectItem>
                    <SelectItem value="weekly">Weekly</SelectItem>
                    <SelectItem value="monthly">Monthly</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {params.scheduleType === 'interval' && (
                <>
                  <div className="space-y-2">
                    <Label>Interval</Label>
                    <Input
                      type="number"
                      value={params.interval || 60}
                      onChange={(e) => handleParamChange('interval', e.target.value)}
                      placeholder="60"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Unit</Label>
                    <Select value={params.unit || 'minutes'} onValueChange={(val) => handleParamChange('unit', val)}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="seconds">Seconds</SelectItem>
                        <SelectItem value="minutes">Minutes</SelectItem>
                        <SelectItem value="hours">Hours</SelectItem>
                        <SelectItem value="days">Days</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </>
              )}

              {params.scheduleType === 'cron' && (
                <div className="space-y-2">
                  <Label>Cron Expression</Label>
                  <Input
                    value={params.cron || '0 */1 * * *'}
                    onChange={(e) => handleParamChange('cron', e.target.value)}
                    placeholder="0 */1 * * *"
                  />
                  <p className="text-xs text-gray-500">Use standard cron format (minute hour day month day-of-week)</p>
                </div>
              )}

              {(params.scheduleType === 'daily' || params.scheduleType === 'weekly' || params.scheduleType === 'monthly') && (
                <div className="space-y-2">
                  <Label>Time</Label>
                  <Input
                    type="time"
                    value={params.time || '09:00'}
                    onChange={(e) => handleParamChange('time', e.target.value)}
                  />
                </div>
              )}

              {params.scheduleType === 'weekly' && (
                <div className="space-y-2">
                  <Label>Days of Week</Label>
                  <Select value={params.daysOfWeek || 'monday'} onValueChange={(val) => handleParamChange('daysOfWeek', val)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="monday">Monday</SelectItem>
                      <SelectItem value="tuesday">Tuesday</SelectItem>
                      <SelectItem value="wednesday">Wednesday</SelectItem>
                      <SelectItem value="thursday">Thursday</SelectItem>
                      <SelectItem value="friday">Friday</SelectItem>
                      <SelectItem value="saturday">Saturday</SelectItem>
                      <SelectItem value="sunday">Sunday</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              )}

              {params.scheduleType === 'monthly' && (
                <div className="space-y-2">
                  <Label>Day of Month</Label>
                  <Input
                    type="number"
                    min="1"
                    max="31"
                    value={params.dayOfMonth || 1}
                    onChange={(e) => handleParamChange('dayOfMonth', e.target.value)}
                    placeholder="1"
                  />
                </div>
              )}
            </>
          )}

          {triggerType === 'event' && (
            <>
              <div className="space-y-2">
                <Label>Event Type</Label>
                <Select value={params.eventType || 'booking.created'} onValueChange={(val) => handleParamChange('eventType', val)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="booking.created">Booking Created</SelectItem>
                    <SelectItem value="booking.updated">Booking Updated</SelectItem>
                    <SelectItem value="booking.cancelled">Booking Cancelled</SelectItem>
                    <SelectItem value="customer.created">Customer Created</SelectItem>
                    <SelectItem value="customer.updated">Customer Updated</SelectItem>
                    <SelectItem value="payment.received">Payment Received</SelectItem>
                    <SelectItem value="service.completed">Service Completed</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Filters (JSON)</Label>
                <Textarea
                  value={params.filters ? JSON.stringify(params.filters, null, 2) : '{}'}
                  onChange={(e) => {
                    try {
                      const parsed = JSON.parse(e.target.value);
                      handleParamChange('filters', parsed);
                    } catch (err) {
                      // Invalid JSON, keep as string for now
                    }
                  }}
                  placeholder='{"status": "confirmed"}'
                  rows={3}
                  className="font-mono text-sm"
                />
                <p className="text-xs text-gray-500">Optional filters to match specific events</p>
              </div>
            </>
          )}

          {triggerType === 'webhook' && (
            <>
              <div className="space-y-2">
                <Label>Webhook URL</Label>
                <Input
                  value={params.url || ''}
                  onChange={(e) => handleParamChange('url', e.target.value)}
                  placeholder="https://your-app.com/webhook"
                />
              </div>

              <div className="space-y-2">
                <Label>Method</Label>
                <Select value={params.method || 'POST'} onValueChange={(val) => handleParamChange('method', val)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="GET">GET</SelectItem>
                    <SelectItem value="POST">POST</SelectItem>
                    <SelectItem value="PUT">PUT</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Secret Key (Optional)</Label>
                <Input
                  type="password"
                  value={params.secret || ''}
                  onChange={(e) => handleParamChange('secret', e.target.value)}
                  placeholder="webhook-secret-key"
                />
                <p className="text-xs text-gray-500">Used to verify webhook authenticity</p>
              </div>

              <div className="space-y-2">
                <Label>Expected Payload (JSON)</Label>
                <Textarea
                  value={params.expectedPayload ? JSON.stringify(params.expectedPayload, null, 2) : '{}'}
                  onChange={(e) => {
                    try {
                      const parsed = JSON.parse(e.target.value);
                      handleParamChange('expectedPayload', parsed);
                    } catch (err) {
                      // Invalid JSON, keep as string for now
                    }
                  }}
                  placeholder='{"event": "booking.created"}'
                  rows={4}
                  className="font-mono text-sm"
                />
                <p className="text-xs text-gray-500">Expected JSON structure for validation</p>
              </div>
            </>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

// Action Configuration Panel
function ActionConfigPanel({ selectedNode, onChange }: ConfigPanelProps) {
  const data = selectedNode!.data || {};
  const action = (data.action as string) || 'core.log';
  const params = (data.params as Record<string, any>) || {};

  const handleLabelChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onChange(selectedNode!.id, { ...data, label: e.target.value });
  };

  const handleActionChange = (value: string) => {
    onChange(selectedNode!.id, { ...data, action: value, params: {} }); // Reset params on action change
  };

  const handleParamChange = (key: string, value: string) => {
    onChange(selectedNode!.id, {
      ...data,
      params: { ...params, [key]: value },
    });
  };

  return (
    <Card className="w-80 h-full border-l rounded-none overflow-y-auto bg-white shadow-xl z-20">
      <CardHeader className="pb-4 border-b">
        <CardTitle className="text-base">Edit Action</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6 pt-6">
        <div className="space-y-2">
          <Label>Label</Label>
          <Input value={(data.label as string) || ''} onChange={handleLabelChange} />
        </div>

        <div className="space-y-2">
          <Label>Action Type</Label>
          <Select value={action} onValueChange={handleActionChange}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="core.log">Log Message</SelectItem>
              <SelectItem value="core.send_email">Send Email</SelectItem>
              <SelectItem value="booking.update_status">Update Booking Status</SelectItem>
              <SelectItem value="notification.create">Create Notification</SelectItem>
              <SelectItem value="zalo.send_message">Send Zalo Message</SelectItem>
              <SelectItem value="logic.delay">Wait/Delay</SelectItem>
              <SelectItem value="logic.condition">Condition</SelectItem>
              <SelectItem value="logic.code">Run Code</SelectItem>
              <SelectItem value="ai.generate_content">AI Generate Content</SelectItem>
              <SelectItem value="ai.generate_image">AI Generate Image</SelectItem>
              <SelectItem value="ai.analyze_sentiment">AI Analyze Sentiment</SelectItem>
              <SelectItem value="action.scraper.crawl">Web Scraper</SelectItem>
              <SelectItem value="action.http.request">HTTP Request</SelectItem>
              <SelectItem value="action.notification.create">Create Notification</SelectItem>
              <SelectItem value="action.task.create">Create Task</SelectItem>
              <SelectItem value="action.media.upload">Upload Media</SelectItem>
              <SelectItem value="action.ad_tech.sync_audience">Sync Audience</SelectItem>
              <SelectItem value="action.notification.send_app_push">Send Push Notification</SelectItem>
              <SelectItem value="action.crm.add_tag">Add Customer Tag</SelectItem>
              <SelectItem value="customer.update">Update Customer</SelectItem>
              <SelectItem value="database.update">Update Database Record</SelectItem>
              <SelectItem value="social.publish">Social Publish</SelectItem>
              <SelectItem value="http.request">HTTP Request</SelectItem>
              <SelectItem value="core.noop">No Operation</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-4 border-t pt-4">
          <h4 className="text-sm font-medium text-gray-900">Parameters</h4>
          
          {action === 'core.log' && (
            <div className="space-y-2">
              <Label>Message</Label>
              <Input 
                value={params.message || ''} 
                onChange={(e) => handleParamChange('message', e.target.value)} 
                placeholder="Enter message to log..."
              />
              <p className="text-xs text-gray-500">Supports variables like {'{{ trigger.payload.id }}'}</p>
            </div>
          )}

          {action === 'logic.delay' && (
            <>
              <div className="space-y-2">
                <Label>Duration</Label>
                <Input
                  type="number"
                  value={params.duration || 60}
                  onChange={(e) => handleParamChange('duration', e.target.value)}
                  placeholder="60"
                />
              </div>
              <div className="space-y-2">
                <Label>Unit</Label>
                <Select value={params.unit || 'minutes'} onValueChange={(val) => handleParamChange('unit', val)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="seconds">Seconds</SelectItem>
                    <SelectItem value="minutes">Minutes</SelectItem>
                    <SelectItem value="hours">Hours</SelectItem>
                    <SelectItem value="days">Days</SelectItem>
                    <SelectItem value="weeks">Weeks</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </>
          )}

          {action === 'logic.condition' && (
            <>
              <div className="space-y-2">
                <Label>Field</Label>
                <Input
                  value={params.field || ''}
                  onChange={(e) => handleParamChange('field', e.target.value)}
                  placeholder="{{ trigger.payload.status }}"
                />
              </div>
              <div className="space-y-2">
                <Label>Operator</Label>
                <Select value={params.operator || 'equals'} onValueChange={(val) => handleParamChange('operator', val)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="equals">Equals</SelectItem>
                    <SelectItem value="not_equals">Not Equals</SelectItem>
                    <SelectItem value="contains">Contains</SelectItem>
                    <SelectItem value="not_contains">Not Contains</SelectItem>
                    <SelectItem value="gt">Greater Than</SelectItem>
                    <SelectItem value="lt">Less Than</SelectItem>
                    <SelectItem value="gte">Greater Than or Equal</SelectItem>
                    <SelectItem value="lte">Less Than or Equal</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Value</Label>
                <Input
                  value={params.value || ''}
                  onChange={(e) => handleParamChange('value', e.target.value)}
                  placeholder="expected value"
                />
              </div>
            </>
          )}

          {action === 'logic.code' && (
            <div className="space-y-2">
              <Label>JavaScript Code</Label>
              <Textarea
                value={params.code || 'return input;'}
                onChange={(e) => handleParamChange('code', e.target.value)}
                placeholder="return input;"
                rows={6}
                className="font-mono text-sm"
              />
              <p className="text-xs text-gray-500">Input data is available as 'input'. Return the result.</p>
            </div>
          )}

          {action === 'ai.generate_content' && (
            <>
              <div className="space-y-2">
                <Label>Prompt</Label>
                <Textarea
                  value={params.prompt || ''}
                  onChange={(e) => handleParamChange('prompt', e.target.value)}
                  placeholder="Write a personalized message..."
                  rows={3}
                />
              </div>
              <div className="space-y-2">
                <Label>System Prompt (Optional)</Label>
                <Textarea
                  value={params.systemPrompt || ''}
                  onChange={(e) => handleParamChange('systemPrompt', e.target.value)}
                  placeholder="You are a helpful assistant..."
                  rows={2}
                />
              </div>
              <div className="space-y-2">
                <Label>Tone</Label>
                <Select value={params.tone || 'professional'} onValueChange={(val) => handleParamChange('tone', val)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="professional">Professional</SelectItem>
                    <SelectItem value="friendly">Friendly</SelectItem>
                    <SelectItem value="formal">Formal</SelectItem>
                    <SelectItem value="casual">Casual</SelectItem>
                    <SelectItem value="motivating">Motivating</SelectItem>
                    <SelectItem value="warm">Warm</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </>
          )}

          {action === 'ai.generate_image' && (
            <>
              <div className="space-y-2">
                <Label>Prompt</Label>
                <Textarea
                  value={params.prompt || ''}
                  onChange={(e) => handleParamChange('prompt', e.target.value)}
                  placeholder="Describe the image you want to generate..."
                  rows={3}
                />
              </div>
              <div className="space-y-2">
                <Label>Style</Label>
                <Select value={params.style || 'realistic'} onValueChange={(val) => handleParamChange('style', val)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="realistic">Realistic</SelectItem>
                    <SelectItem value="artistic">Artistic</SelectItem>
                    <SelectItem value="cartoon">Cartoon</SelectItem>
                    <SelectItem value="abstract">Abstract</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </>
          )}

          {action === 'ai.analyze_sentiment' && (
            <div className="space-y-2">
              <Label>Text to Analyze</Label>
              <Textarea
                value={params.text || ''}
                onChange={(e) => handleParamChange('text', e.target.value)}
                placeholder="Enter text to analyze sentiment..."
                rows={4}
              />
            </div>
          )}

          {action === 'action.scraper.crawl' && (
            <>
              <div className="space-y-2">
                <Label>Source</Label>
                <Input
                  value={params.source || ''}
                  onChange={(e) => handleParamChange('source', e.target.value)}
                  placeholder="#hashtag or https://website.com"
                />
              </div>
              <div className="space-y-2">
                <Label>Limit</Label>
                <Input
                  type="number"
                  value={params.limit || 10}
                  onChange={(e) => handleParamChange('limit', e.target.value)}
                  placeholder="10"
                />
              </div>
            </>
          )}

          {action === 'action.http.request' && (
            <>
              <div className="space-y-2">
                <Label>Method</Label>
                <Select value={params.method || 'GET'} onValueChange={(val) => handleParamChange('method', val)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="GET">GET</SelectItem>
                    <SelectItem value="POST">POST</SelectItem>
                    <SelectItem value="PUT">PUT</SelectItem>
                    <SelectItem value="DELETE">DELETE</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>URL</Label>
                <Input
                  value={params.url || ''}
                  onChange={(e) => handleParamChange('url', e.target.value)}
                  placeholder="https://api.example.com/endpoint"
                />
              </div>
              <div className="space-y-2">
                <Label>Headers (JSON)</Label>
                <Textarea
                  value={params.headers ? JSON.stringify(params.headers, null, 2) : '{}'}
                  onChange={(e) => handleParamChange('headers', e.target.value)}
                  placeholder='{"Authorization": "Bearer token"}'
                  rows={3}
                  className="font-mono text-sm"
                />
              </div>
            </>
          )}

          {action === 'action.task.create' && (
            <>
              <div className="space-y-2">
                <Label>Title</Label>
                <Input
                  value={params.title || ''}
                  onChange={(e) => handleParamChange('title', e.target.value)}
                  placeholder="Task title"
                />
              </div>
              <div className="space-y-2">
                <Label>Description</Label>
                <Textarea
                  value={params.description || ''}
                  onChange={(e) => handleParamChange('description', e.target.value)}
                  placeholder="Task description..."
                  rows={3}
                />
              </div>
              <div className="space-y-2">
                <Label>Assignee ID</Label>
                <Input
                  value={params.assigneeId || ''}
                  onChange={(e) => handleParamChange('assigneeId', e.target.value)}
                  placeholder="{{ staffId }}"
                />
              </div>
              <div className="space-y-2">
                <Label>Due Date</Label>
                <Input
                  value={params.dueDate || ''}
                  onChange={(e) => handleParamChange('dueDate', e.target.value)}
                  placeholder="today, tomorrow, 2024-01-01"
                />
              </div>
            </>
          )}

          {action === 'action.media.upload' && (
            <>
              <div className="space-y-2">
                <Label>Images (Array)</Label>
                <Textarea
                  value={params.images ? JSON.stringify(params.images, null, 2) : '[]'}
                  onChange={(e) => handleParamChange('images', e.target.value)}
                  placeholder='["url1", "url2"]'
                  rows={3}
                  className="font-mono text-sm"
                />
              </div>
              <div className="space-y-2">
                <Label>Category</Label>
                <Input
                  value={params.category || ''}
                  onChange={(e) => handleParamChange('category', e.target.value)}
                  placeholder="gallery, social, etc."
                />
              </div>
              <div className="space-y-2">
                <Label>Tags (Array)</Label>
                <Textarea
                  value={params.tags ? JSON.stringify(params.tags, null, 2) : '[]'}
                  onChange={(e) => handleParamChange('tags', e.target.value)}
                  placeholder='["trending", "ai_generated"]'
                  rows={2}
                  className="font-mono text-sm"
                />
              </div>
            </>
          )}

          {action === 'action.ad_tech.sync_audience' && (
            <>
              <div className="space-y-2">
                <Label>Platform</Label>
                <Select value={params.platform || 'facebook'} onValueChange={(val) => handleParamChange('platform', val)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="facebook">Facebook</SelectItem>
                    <SelectItem value="google">Google</SelectItem>
                    <SelectItem value="tiktok">TikTok</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Audience ID</Label>
                <Input
                  value={params.audienceId || ''}
                  onChange={(e) => handleParamChange('audienceId', e.target.value)}
                  placeholder="audience_123"
                />
              </div>
              <div className="space-y-2">
                <Label>Action</Label>
                <Select value={params.action || 'add'} onValueChange={(val) => handleParamChange('action', val)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="add">Add to Audience</SelectItem>
                    <SelectItem value="remove">Remove from Audience</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Customer ID</Label>
                <Input
                  value={params.customerId || ''}
                  onChange={(e) => handleParamChange('customerId', e.target.value)}
                  placeholder="{{ trigger.payload.customerId }}"
                />
              </div>
            </>
          )}

          {action === 'action.notification.send_app_push' && (
            <>
              <div className="space-y-2">
                <Label>Title</Label>
                <Input
                  value={params.title || ''}
                  onChange={(e) => handleParamChange('title', e.target.value)}
                  placeholder="Push notification title"
                />
              </div>
              <div className="space-y-2">
                <Label>Message</Label>
                <Textarea
                  value={params.message || ''}
                  onChange={(e) => handleParamChange('message', e.target.value)}
                  placeholder="Push notification content..."
                  rows={3}
                />
              </div>
              <div className="space-y-2">
                <Label>Target Users</Label>
                <Select value={params.targetUsers || 'all'} onValueChange={(val) => handleParamChange('targetUsers', val)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Users</SelectItem>
                    <SelectItem value="local">Local Users</SelectItem>
                    <SelectItem value="premium">Premium Users</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </>
          )}

          {action === 'action.crm.add_tag' && (
            <>
              <div className="space-y-2">
                <Label>Customer ID</Label>
                <Input
                  value={params.customerId || ''}
                  onChange={(e) => handleParamChange('customerId', e.target.value)}
                  placeholder="{{ trigger.payload.customerId }}"
                />
              </div>
              <div className="space-y-2">
                <Label>Tag</Label>
                <Input
                  value={params.tag || ''}
                  onChange={(e) => handleParamChange('tag', e.target.value)}
                  placeholder="anniversary_customer"
                />
              </div>
            </>
          )}

          {action === 'customer.update' && (
            <>
              <div className="space-y-2">
                <Label>Field</Label>
                <Input
                  value={params.field || ''}
                  onChange={(e) => handleParamChange('field', e.target.value)}
                  placeholder="phone, email, name"
                />
              </div>
              <div className="space-y-2">
                <Label>Value</Label>
                <Input
                  value={params.value || ''}
                  onChange={(e) => handleParamChange('value', e.target.value)}
                  placeholder="New value"
                />
              </div>
            </>
          )}

          {action === 'database.update' && (
            <>
              <div className="space-y-2">
                <Label>Collection</Label>
                <Input
                  value={params.collection || ''}
                  onChange={(e) => handleParamChange('collection', e.target.value)}
                  placeholder="customers, bookings, etc."
                />
              </div>
              <div className="space-y-2">
                <Label>Record ID</Label>
                <Input
                  value={params.id || ''}
                  onChange={(e) => handleParamChange('id', e.target.value)}
                  placeholder="{{ trigger.payload.id }}"
                />
              </div>
              <div className="space-y-2">
                <Label>Data (JSON)</Label>
                <Textarea
                  value={params.data ? JSON.stringify(params.data, null, 2) : '{}'}
                  onChange={(e) => handleParamChange('data', e.target.value)}
                  placeholder='{"field": "value"}'
                  rows={4}
                  className="font-mono text-sm"
                />
              </div>
            </>
          )}

          {action === 'core.send_email' && (
            <>
              <div className="space-y-2">
                <Label>To</Label>
                <Input 
                  value={params.to || ''} 
                  onChange={(e) => handleParamChange('to', e.target.value)} 
                  placeholder="recipient@example.com"
                />
              </div>
              <div className="space-y-2">
                <Label>Subject</Label>
                <Input 
                  value={params.subject || ''} 
                  onChange={(e) => handleParamChange('subject', e.target.value)} 
                  placeholder="Email Subject"
                />
              </div>
              <div className="space-y-2">
                <Label>Body (HTML)</Label>
                <Textarea 
                  value={params.html || ''} 
                  onChange={(e) => handleParamChange('html', e.target.value)} 
                  placeholder="<h1>Hello</h1>"
                  rows={5}
                />
              </div>
            </>
          )}

          {action === 'booking.update_status' && (
            <>
              <div className="space-y-2">
                <Label>New Status</Label>
                <Select value={params.status || ''} onValueChange={(val) => handleParamChange('status', val)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="confirmed">Confirmed</SelectItem>
                    <SelectItem value="checked-in">Checked In</SelectItem>
                    <SelectItem value="in-service">In Service</SelectItem>
                    <SelectItem value="completed">Completed</SelectItem>
                    <SelectItem value="cancelled">Cancelled</SelectItem>
                    <SelectItem value="no-show">No Show</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Booking ID (Optional)</Label>
                <Input 
                  value={params.bookingId || ''} 
                  onChange={(e) => handleParamChange('bookingId', e.target.value)} 
                  placeholder="{{ trigger.payload.id }}"
                />
                <p className="text-xs text-gray-500">Leave empty to use trigger payload ID</p>
              </div>
            </>
          )}

          {action === 'notification.create' && (
            <>
              <div className="space-y-2">
                <Label>User ID</Label>
                <Input 
                  value={params.userId || ''} 
                  onChange={(e) => handleParamChange('userId', e.target.value)} 
                  placeholder="{{ trigger.payload.customer.user }}"
                />
              </div>
              <div className="space-y-2">
                <Label>Title</Label>
                <Input 
                  value={params.title || ''} 
                  onChange={(e) => handleParamChange('title', e.target.value)} 
                  placeholder="Notification Title"
                />
              </div>
              <div className="space-y-2">
                <Label>Message</Label>
                <Textarea 
                  value={params.message || ''} 
                  onChange={(e) => handleParamChange('message', e.target.value)} 
                  placeholder="Notification content..."
                />
              </div>
              <div className="space-y-2">
                <Label>Type</Label>
                <Select value={params.type || 'info'} onValueChange={(val) => handleParamChange('type', val)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="info">Info</SelectItem>
                    <SelectItem value="success">Success</SelectItem>
                    <SelectItem value="warning">Warning</SelectItem>
                    <SelectItem value="error">Error</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </>
          )}

          {action === 'logic.delay' && (
            <>
              <div className="space-y-2">
                <Label>Duration</Label>
                <Input
                  type="number"
                  value={params.duration || 60}
                  onChange={(e) => handleParamChange('duration', e.target.value)}
                  placeholder="60"
                />
              </div>
              <div className="space-y-2">
                <Label>Unit</Label>
                <Select value={params.unit || 'minutes'} onValueChange={(val) => handleParamChange('unit', val)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="seconds">Seconds</SelectItem>
                    <SelectItem value="minutes">Minutes</SelectItem>
                    <SelectItem value="hours">Hours</SelectItem>
                    <SelectItem value="days">Days</SelectItem>
                    <SelectItem value="weeks">Weeks</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </>
          )}

          {action === 'logic.condition' && (
            <>
              <div className="space-y-2">
                <Label>Field</Label>
                <Input
                  value={params.field || ''}
                  onChange={(e) => handleParamChange('field', e.target.value)}
                  placeholder="{{ trigger.payload.status }}"
                />
              </div>
              <div className="space-y-2">
                <Label>Operator</Label>
                <Select value={params.operator || 'equals'} onValueChange={(val) => handleParamChange('operator', val)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="equals">Equals</SelectItem>
                    <SelectItem value="not_equals">Not Equals</SelectItem>
                    <SelectItem value="contains">Contains</SelectItem>
                    <SelectItem value="not_contains">Not Contains</SelectItem>
                    <SelectItem value="gt">Greater Than</SelectItem>
                    <SelectItem value="lt">Less Than</SelectItem>
                    <SelectItem value="gte">Greater Than or Equal</SelectItem>
                    <SelectItem value="lte">Less Than or Equal</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Value</Label>
                <Input
                  value={params.value || ''}
                  onChange={(e) => handleParamChange('value', e.target.value)}
                  placeholder="expected value"
                />
              </div>
            </>
          )}

          {action === 'logic.code' && (
            <div className="space-y-2">
              <Label>JavaScript Code</Label>
              <Textarea
                value={params.code || 'return input;'}
                onChange={(e) => handleParamChange('code', e.target.value)}
                placeholder="return input;"
                rows={6}
                className="font-mono text-sm"
              />
              <p className="text-xs text-gray-500">Input data is available as 'input'. Return the result.</p>
            </div>
          )}

          {action === 'ai.generate_content' && (
            <>
              <div className="space-y-2">
                <Label>Prompt</Label>
                <Textarea
                  value={params.prompt || ''}
                  onChange={(e) => handleParamChange('prompt', e.target.value)}
                  placeholder="Write a personalized message..."
                  rows={3}
                />
              </div>
              <div className="space-y-2">
                <Label>System Prompt (Optional)</Label>
                <Textarea
                  value={params.systemPrompt || ''}
                  onChange={(e) => handleParamChange('systemPrompt', e.target.value)}
                  placeholder="You are a helpful assistant..."
                  rows={2}
                />
              </div>
              <div className="space-y-2">
                <Label>Tone</Label>
                <Select value={params.tone || 'professional'} onValueChange={(val) => handleParamChange('tone', val)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="professional">Professional</SelectItem>
                    <SelectItem value="friendly">Friendly</SelectItem>
                    <SelectItem value="formal">Formal</SelectItem>
                    <SelectItem value="casual">Casual</SelectItem>
                    <SelectItem value="motivating">Motivating</SelectItem>
                    <SelectItem value="warm">Warm</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </>
          )}

          {action === 'ai.generate_image' && (
            <>
              <div className="space-y-2">
                <Label>Prompt</Label>
                <Textarea
                  value={params.prompt || ''}
                  onChange={(e) => handleParamChange('prompt', e.target.value)}
                  placeholder="Describe the image you want to generate..."
                  rows={3}
                />
              </div>
              <div className="space-y-2">
                <Label>Style</Label>
                <Select value={params.style || 'realistic'} onValueChange={(val) => handleParamChange('style', val)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="realistic">Realistic</SelectItem>
                    <SelectItem value="artistic">Artistic</SelectItem>
                    <SelectItem value="cartoon">Cartoon</SelectItem>
                    <SelectItem value="abstract">Abstract</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </>
          )}

          {action === 'ai.analyze_sentiment' && (
            <div className="space-y-2">
              <Label>Text to Analyze</Label>
              <Textarea
                value={params.text || ''}
                onChange={(e) => handleParamChange('text', e.target.value)}
                placeholder="Enter text to analyze sentiment..."
                rows={4}
              />
            </div>
          )}

          {action === 'action.scraper.crawl' && (
            <>
              <div className="space-y-2">
                <Label>Source</Label>
                <Input
                  value={params.source || ''}
                  onChange={(e) => handleParamChange('source', e.target.value)}
                  placeholder="#hashtag or https://website.com"
                />
              </div>
              <div className="space-y-2">
                <Label>Limit</Label>
                <Input
                  type="number"
                  value={params.limit || 10}
                  onChange={(e) => handleParamChange('limit', e.target.value)}
                  placeholder="10"
                />
              </div>
            </>
          )}

          {action === 'action.http.request' && (
            <>
              <div className="space-y-2">
                <Label>Method</Label>
                <Select value={params.method || 'GET'} onValueChange={(val) => handleParamChange('method', val)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="GET">GET</SelectItem>
                    <SelectItem value="POST">POST</SelectItem>
                    <SelectItem value="PUT">PUT</SelectItem>
                    <SelectItem value="DELETE">DELETE</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>URL</Label>
                <Input
                  value={params.url || ''}
                  onChange={(e) => handleParamChange('url', e.target.value)}
                  placeholder="https://api.example.com/endpoint"
                />
              </div>
              <div className="space-y-2">
                <Label>Headers (JSON)</Label>
                <Textarea
                  value={params.headers ? JSON.stringify(params.headers, null, 2) : '{}'}
                  onChange={(e) => {
                    try {
                      const parsed = JSON.parse(e.target.value);
                      handleParamChange('headers', parsed);
                    } catch (err) {
                      // Invalid JSON, keep as string for now
                    }
                  }}
                  placeholder='{"Authorization": "Bearer token"}'
                  rows={3}
                  className="font-mono text-sm"
                />
              </div>
              {(params.method === 'POST' || params.method === 'PUT') && (
                <div className="space-y-2">
                  <Label>Body (JSON)</Label>
                  <Textarea
                    value={params.body ? JSON.stringify(params.body, null, 2) : '{}'}
                    onChange={(e) => {
                      try {
                        const parsed = JSON.parse(e.target.value);
                        handleParamChange('body', parsed);
                      } catch (err) {
                        // Invalid JSON, keep as string for now
                      }
                    }}
                    placeholder='{"key": "value"}'
                    rows={4}
                    className="font-mono text-sm"
                  />
                </div>
              )}
            </>
          )}

          {action === 'action.task.create' && (
            <>
              <div className="space-y-2">
                <Label>Title</Label>
                <Input
                  value={params.title || ''}
                  onChange={(e) => handleParamChange('title', e.target.value)}
                  placeholder="Task title"
                />
              </div>
              <div className="space-y-2">
                <Label>Description</Label>
                <Textarea
                  value={params.description || ''}
                  onChange={(e) => handleParamChange('description', e.target.value)}
                  placeholder="Task description..."
                  rows={3}
                />
              </div>
              <div className="space-y-2">
                <Label>Assignee ID</Label>
                <Input
                  value={params.assigneeId || ''}
                  onChange={(e) => handleParamChange('assigneeId', e.target.value)}
                  placeholder="{{ staffId }}"
                />
              </div>
              <div className="space-y-2">
                <Label>Due Date</Label>
                <Input
                  value={params.dueDate || ''}
                  onChange={(e) => handleParamChange('dueDate', e.target.value)}
                  placeholder="today, tomorrow, 2024-01-01"
                />
              </div>
            </>
          )}

          {action === 'action.media.upload' && (
            <>
              <div className="space-y-2">
                <Label>Images (Array)</Label>
                <Textarea
                  value={params.images ? JSON.stringify(params.images, null, 2) : '[]'}
                  onChange={(e) => {
                    try {
                      const parsed = JSON.parse(e.target.value);
                      handleParamChange('images', parsed);
                    } catch (err) {
                      // Invalid JSON, keep as string for now
                    }
                  }}
                  placeholder='["url1", "url2"]'
                  rows={3}
                  className="font-mono text-sm"
                />
              </div>
              <div className="space-y-2">
                <Label>Category</Label>
                <Input
                  value={params.category || ''}
                  onChange={(e) => handleParamChange('category', e.target.value)}
                  placeholder="gallery, social, etc."
                />
              </div>
              <div className="space-y-2">
                <Label>Tags (Array)</Label>
                <Textarea
                  value={params.tags ? JSON.stringify(params.tags, null, 2) : '[]'}
                  onChange={(e) => {
                    try {
                      const parsed = JSON.parse(e.target.value);
                      handleParamChange('tags', parsed);
                    } catch (err) {
                      // Invalid JSON, keep as string for now
                    }
                  }}
                  placeholder='["trending", "ai_generated"]'
                  rows={2}
                  className="font-mono text-sm"
                />
              </div>
            </>
          )}

          {action === 'action.ad_tech.sync_audience' && (
            <>
              <div className="space-y-2">
                <Label>Platform</Label>
                <Select value={params.platform || 'facebook'} onValueChange={(val) => handleParamChange('platform', val)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="facebook">Facebook</SelectItem>
                    <SelectItem value="google">Google</SelectItem>
                    <SelectItem value="tiktok">TikTok</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Audience ID</Label>
                <Input
                  value={params.audienceId || ''}
                  onChange={(e) => handleParamChange('audienceId', e.target.value)}
                  placeholder="audience_123"
                />
              </div>
              <div className="space-y-2">
                <Label>Action</Label>
                <Select value={params.action || 'add'} onValueChange={(val) => handleParamChange('action', val)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="add">Add to Audience</SelectItem>
                    <SelectItem value="remove">Remove from Audience</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Customer ID</Label>
                <Input
                  value={params.customerId || ''}
                  onChange={(e) => handleParamChange('customerId', e.target.value)}
                  placeholder="{{ trigger.payload.customerId }}"
                />
              </div>
            </>
          )}

          {action === 'action.notification.send_app_push' && (
            <>
              <div className="space-y-2">
                <Label>Title</Label>
                <Input
                  value={params.title || ''}
                  onChange={(e) => handleParamChange('title', e.target.value)}
                  placeholder="Push notification title"
                />
              </div>
              <div className="space-y-2">
                <Label>Message</Label>
                <Textarea
                  value={params.message || ''}
                  onChange={(e) => handleParamChange('message', e.target.value)}
                  placeholder="Push notification content..."
                  rows={3}
                />
              </div>
              <div className="space-y-2">
                <Label>Target Users</Label>
                <Select value={params.targetUsers || 'all'} onValueChange={(val) => handleParamChange('targetUsers', val)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Users</SelectItem>
                    <SelectItem value="local">Local Users</SelectItem>
                    <SelectItem value="premium">Premium Users</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </>
          )}

          {action === 'action.crm.add_tag' && (
            <>
              <div className="space-y-2">
                <Label>Customer ID</Label>
                <Input
                  value={params.customerId || ''}
                  onChange={(e) => handleParamChange('customerId', e.target.value)}
                  placeholder="{{ trigger.payload.customerId }}"
                />
              </div>
              <div className="space-y-2">
                <Label>Tag</Label>
                <Input
                  value={params.tag || ''}
                  onChange={(e) => handleParamChange('tag', e.target.value)}
                  placeholder="anniversary_customer"
                />
              </div>
            </>
          )}

          {action === 'customer.update' && (
            <>
              <div className="space-y-2">
                <Label>Field</Label>
                <Input
                  value={params.field || ''}
                  onChange={(e) => handleParamChange('field', e.target.value)}
                  placeholder="phone, email, name"
                />
              </div>
              <div className="space-y-2">
                <Label>Value</Label>
                <Input
                  value={params.value || ''}
                  onChange={(e) => handleParamChange('value', e.target.value)}
                  placeholder="New value"
                />
              </div>
            </>
          )}

          {action === 'database.update' && (
            <>
              <div className="space-y-2">
                <Label>Collection</Label>
                <Input
                  value={params.collection || ''}
                  onChange={(e) => handleParamChange('collection', e.target.value)}
                  placeholder="customers, bookings, etc."
                />
              </div>
              <div className="space-y-2">
                <Label>Record ID</Label>
                <Input
                  value={params.id || ''}
                  onChange={(e) => handleParamChange('id', e.target.value)}
                  placeholder="{{ trigger.payload.id }}"
                />
              </div>
              <div className="space-y-2">
                <Label>Data (JSON)</Label>
                <Textarea
                  value={params.data ? JSON.stringify(params.data, null, 2) : '{}'}
                  onChange={(e) => {
                    try {
                      const parsed = JSON.parse(e.target.value);
                      handleParamChange('data', parsed);
                    } catch (err) {
                      // Invalid JSON, keep as string for now
                    }
                  }}
                  placeholder='{"field": "value"}'
                  rows={4}
                  className="font-mono text-sm"
                />
              </div>
            </>
          )}

          {action === 'communication.zalo.send_message' && (
            <>
              <div className="space-y-2">
                <Label>Zalo User ID</Label>
                <Input 
                  value={params.zaloUserId || ''} 
                  onChange={(e) => handleParamChange('zaloUserId', e.target.value)} 
                  placeholder="{{ trigger.payload.customer.zaloId }}"
                />
              </div>
              <div className="space-y-2">
                <Label>Message</Label>
                <Textarea 
                  value={params.message || ''} 
                  onChange={(e) => handleParamChange('message', e.target.value)} 
                  placeholder="Message content..."
                />
              </div>
            </>
          )}

          {action === 'ai.generate_content' && (
            <>
              <div className="space-y-2">
                <Label>Prompt</Label>
                <Textarea 
                  value={params.prompt || ''} 
                  onChange={(e) => handleParamChange('prompt', e.target.value)} 
                  placeholder="Write a thank you email for {{ trigger.payload.customer.name }}..."
                  rows={4}
                />
              </div>
              <div className="space-y-2">
                <Label>System Prompt (Optional)</Label>
                <Input 
                  value={params.systemPrompt || ''} 
                  onChange={(e) => handleParamChange('systemPrompt', e.target.value)} 
                  placeholder="You are a helpful assistant..."
                />
              </div>
            </>
          )}

          {action === 'ai.analyze_sentiment' && (
            <>
              <div className="space-y-2">
                <Label>Text to Analyze</Label>
                <Textarea 
                  value={params.text || ''} 
                  onChange={(e) => handleParamChange('text', e.target.value)} 
                  placeholder="{{ trigger.payload.message }}"
                  rows={3}
                />
              </div>
            </>
          )}

          {action === 'ai.generate_image' && (
            <>
              <div className="space-y-2">
                <Label>Prompt</Label>
                <Textarea 
                  value={params.prompt || ''} 
                  onChange={(e) => handleParamChange('prompt', e.target.value)} 
                  placeholder="A luxury spa room with candles..."
                  rows={4}
                />
              </div>
              <div className="space-y-2">
                <Label>Size</Label>
                <Select value={params.size || '1024x1024'} onValueChange={(val) => handleParamChange('size', val)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="1024x1024">1024x1024</SelectItem>
                    <SelectItem value="512x512">512x512</SelectItem>
                    <SelectItem value="256x256">256x256</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Quality</Label>
                <Select value={params.quality || 'standard'} onValueChange={(val) => handleParamChange('quality', val)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="standard">Standard</SelectItem>
                    <SelectItem value="hd">HD</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </>
          )}

          {action === 'social.publish' && (
            <>
              <div className="space-y-2">
                <Label>Platform</Label>
                <Select value={params.platform || 'facebook'} onValueChange={(val) => handleParamChange('platform', val)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="facebook">Facebook</SelectItem>
                    <SelectItem value="instagram">Instagram</SelectItem>
                    <SelectItem value="zalo">Zalo</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Content</Label>
                <Textarea 
                  value={params.content || ''} 
                  onChange={(e) => handleParamChange('content', e.target.value)} 
                  placeholder="Post content..."
                  rows={4}
                />
              </div>
              <div className="space-y-2">
                <Label>Image URL (Optional)</Label>
                <Input 
                  value={params.imageUrl || ''} 
                  onChange={(e) => handleParamChange('imageUrl', e.target.value)} 
                  placeholder="https://..."
                />
              </div>
            </>
          )}
          
          {action === 'http.request' && (
            <>
              <div className="space-y-2">
                <Label>Method</Label>
                <Select value={params.method || 'GET'} onValueChange={(val) => handleParamChange('method', val)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="GET">GET</SelectItem>
                    <SelectItem value="POST">POST</SelectItem>
                    <SelectItem value="PUT">PUT</SelectItem>
                    <SelectItem value="DELETE">DELETE</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>URL</Label>
                <Input 
                  value={params.url || ''} 
                  onChange={(e) => handleParamChange('url', e.target.value)} 
                  placeholder="https://api.example.com/data"
                />
              </div>
              <div className="space-y-2">
                <Label>Body (JSON)</Label>
                <Textarea 
                  value={params.body || ''} 
                  onChange={(e) => handleParamChange('body', e.target.value)} 
                  placeholder='{"key": "value"}'
                  rows={4}
                />
              </div>
            </>
          )}

          {action === 'zalo.send_message' && (
            <>
              <div className="space-y-2">
                <Label>Phone Number</Label>
                <Input
                  value={params.phone || ''}
                  onChange={(e) => handleParamChange('phone', e.target.value)}
                  placeholder="+849xxxxxxxx"
                />
              </div>
              <div className="space-y-2">
                <Label>Message</Label>
                <Textarea
                  value={params.message || ''}
                  onChange={(e) => handleParamChange('message', e.target.value)}
                  placeholder="Your message content..."
                  rows={3}
                />
              </div>
            </>
          )}

          {action === 'core.noop' && (
            <div className="space-y-2">
              <p className="text-sm text-gray-500">This action does nothing. Useful for testing or placeholders.</p>
            </div>
          )}

          <VariableHelper />
        </div>
      </CardContent>
    </Card>
  );
}


