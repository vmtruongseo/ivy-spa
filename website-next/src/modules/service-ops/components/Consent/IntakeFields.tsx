import React from 'react';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';

interface IntakeField {
  id: string;
  label: string;
  type: 'text' | 'textarea' | 'boolean' | 'select' | 'date';
  required: boolean;
  options?: { label: string; value: string }[];
  suggestions?: { text: string }[];
  value?: any;
}

interface IntakeFieldsProps {
  fields: IntakeField[];
  values: Record<string, any>;
  onChange: (fieldId: string, value: any) => void;
  readOnly?: boolean;
  prefilledFields?: string[];
}

export const IntakeFields: React.FC<IntakeFieldsProps> = ({ fields, values, onChange, readOnly = false, prefilledFields = [] }) => {
  if (!fields || fields.length === 0) return null;

  const handleSuggestionClick = (fieldId: string, suggestion: string, currentValue: string) => {
    if (readOnly) return;
    
    let newValue = suggestion;
    
    if (suggestion === 'None' || suggestion === 'Không') {
      newValue = suggestion;
    } else if (currentValue && currentValue !== 'None' && currentValue !== 'Không') {
      // Avoid duplicates
      if (!currentValue.includes(suggestion)) {
        newValue = `${currentValue}, ${suggestion}`;
      } else {
        newValue = currentValue;
      }
    }
    
    onChange(fieldId, newValue);
  };

  return (
    <div className="space-y-6 mb-8 border-t pt-6">
      <h3 className="text-lg font-bold font-montserrat mb-4">Client Information</h3>
      <div className="grid gap-6">
        {fields.map((field) => (
          <div key={field.id} className="space-y-2">
            <div className="flex items-center justify-between">
              <Label htmlFor={field.id} className="text-sm font-medium text-gray-700 flex items-center gap-2">
                {field.label} {field.required && <span className="text-red-500">*</span>}
                {prefilledFields.includes(field.id) && (
                  <span className="text-[10px] bg-blue-50 text-blue-600 px-1.5 py-0.5 rounded border border-blue-100 font-normal">
                    Prefilled from booking
                  </span>
                )}
              </Label>
            </div>

            {field.type === 'text' && (
              <div className="space-y-2">
                <Input
                  id={field.id}
                  value={values[field.id] || ''}
                  onChange={(e) => onChange(field.id, e.target.value)}
                  disabled={readOnly}
                  required={field.required}
                  className="bg-white"
                />
                {field.suggestions && field.suggestions.length > 0 && !readOnly && (
                  <div className="flex flex-wrap gap-2">
                    {field.suggestions.map((s: any, idx) => {
                      const text = typeof s.text === 'string' ? s.text : (s.text?.en || s.text?.vi || '');
                      if (!text) return null;
                      return (
                        <Badge 
                          key={idx} 
                          variant="outline" 
                          className="cursor-pointer hover:bg-gray-100 active:bg-gray-200 transition-colors text-xs font-normal text-gray-600"
                          onClick={() => handleSuggestionClick(field.id, text, values[field.id] || '')}
                        >
                          + {text}
                        </Badge>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {field.type === 'textarea' && (
              <div className="space-y-2">
                <Textarea
                  id={field.id}
                  value={values[field.id] || ''}
                  onChange={(e) => onChange(field.id, e.target.value)}
                  disabled={readOnly}
                  required={field.required}
                  className="bg-white min-h-[100px]"
                />
                {field.suggestions && field.suggestions.length > 0 && !readOnly && (
                  <div className="flex flex-wrap gap-2">
                    {field.suggestions.map((s: any, idx) => {
                      const text = typeof s.text === 'string' ? s.text : (s.text?.en || s.text?.vi || '');
                      if (!text) return null;
                      return (
                        <Badge 
                          key={idx} 
                          variant="outline" 
                          className="cursor-pointer hover:bg-gray-100 active:bg-gray-200 transition-colors text-xs font-normal text-gray-600"
                          onClick={() => handleSuggestionClick(field.id, text, values[field.id] || '')}
                        >
                          + {text}
                        </Badge>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {field.type === 'boolean' && (
              <div className="flex items-center space-x-2">
                <Checkbox
                  id={field.id}
                  checked={values[field.id] === true}
                  onCheckedChange={(checked) => onChange(field.id, checked === true)}
                  disabled={readOnly}
                />
                <label
                  htmlFor={field.id}
                  className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                >
                  Yes / No
                </label>
              </div>
            )}

            {field.type === 'select' && (
              <Select
                value={values[field.id] || ''}
                onValueChange={(val) => onChange(field.id, val)}
                disabled={readOnly}
              >
                <SelectTrigger className="bg-white">
                  <SelectValue placeholder="Select an option" />
                </SelectTrigger>
                <SelectContent>
                  {field.options?.map((opt) => (
                    <SelectItem key={opt.value} value={opt.value}>
                      {opt.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
            
             {field.type === 'date' && (
              <Input
                type="date"
                id={field.id}
                value={values[field.id] || ''}
                onChange={(e) => onChange(field.id, e.target.value)}
                disabled={readOnly}
                required={field.required}
                className="bg-white"
              />
            )}
          </div>
        ))}
      </div>
    </div>
  );
};
