import React from 'react';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { Settings, ChevronDown } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface BlockSettingsEditorProps {
    settings: any;
    onUpdate: (key: string, value: any) => void;
}

export function BlockSettingsEditor({ settings = {}, onUpdate }: BlockSettingsEditorProps) {
    const [isOpen, setIsOpen] = React.useState(false);

    return (
        <Collapsible open={isOpen} onOpenChange={setIsOpen} className="border rounded-md bg-gray-50/50 mt-4">
            <CollapsibleTrigger asChild>
                <div className="flex items-center justify-between p-3 cursor-pointer hover:bg-gray-100 transition-colors rounded-t-md">
                    <div className="flex items-center gap-2 text-sm font-medium text-gray-600">
                        <Settings className="w-4 h-4" />
                        Universal Settings
                    </div>
                    <Button variant="ghost" size="sm" className="h-6 w-6 p-0">
                        <ChevronDown className={`w-4 h-4 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                    </Button>
                </div>
            </CollapsibleTrigger>
            <CollapsibleContent>
                <div className="p-4 space-y-4 border-t">
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label className="text-xs">Block ID</Label>
                            <Input
                                value={settings.id || ''}
                                onChange={(e) => onUpdate('id', e.target.value)}
                                placeholder="section-id"
                                className="h-8 text-sm"
                            />
                        </div>
                        <div className="space-y-2">
                            <Label className="text-xs">Custom Class</Label>
                            <Input
                                value={settings.className || ''}
                                onChange={(e) => onUpdate('className', e.target.value)}
                                placeholder="my-class"
                                className="h-8 text-sm"
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label className="text-xs">Padding Top</Label>
                            <Select value={settings.paddingTop || 'md'} onValueChange={(v) => onUpdate('paddingTop', v)}>
                                <SelectTrigger className="h-8 text-sm bg-white"><SelectValue /></SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="none">None</SelectItem>
                                    <SelectItem value="sm">Small</SelectItem>
                                    <SelectItem value="md">Medium</SelectItem>
                                    <SelectItem value="lg">Large</SelectItem>
                                    <SelectItem value="xl">Extra Large</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-2">
                            <Label className="text-xs">Padding Bottom</Label>
                            <Select value={settings.paddingBottom || 'md'} onValueChange={(v) => onUpdate('paddingBottom', v)}>
                                <SelectTrigger className="h-8 text-sm bg-white"><SelectValue /></SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="none">None</SelectItem>
                                    <SelectItem value="sm">Small</SelectItem>
                                    <SelectItem value="md">Medium</SelectItem>
                                    <SelectItem value="lg">Large</SelectItem>
                                    <SelectItem value="xl">Extra Large</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label className="text-xs">Background</Label>
                            <Select value={settings.backgroundColor || 'transparent'} onValueChange={(v) => onUpdate('backgroundColor', v)}>
                                <SelectTrigger className="h-8 text-sm bg-white"><SelectValue /></SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="transparent">Transparent</SelectItem>
                                    <SelectItem value="white">White</SelectItem>
                                    <SelectItem value="gray">Gray (Light)</SelectItem>
                                    <SelectItem value="black">Black (Dark)</SelectItem>
                                    <SelectItem value="primary">Primary</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-2">
                            <Label className="text-xs">Theme</Label>
                            <Select value={settings.theme || 'light'} onValueChange={(v) => onUpdate('theme', v)}>
                                <SelectTrigger className="h-8 text-sm bg-white"><SelectValue /></SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="light">Light</SelectItem>
                                    <SelectItem value="dark">Dark</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>
                </div>
            </CollapsibleContent>
        </Collapsible>
    );
}
