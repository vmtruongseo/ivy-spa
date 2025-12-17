import React from 'react';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { DatePicker } from '../../../../../components/ui/date-picker';
import { format, parseISO } from 'date-fns';

interface IntakeField {
  id: string;
  label: string;
  type: 'text' | 'textarea' | 'boolean' | 'select' | 'date' | 'checkbox';
  required: boolean;
  disabled?: boolean;
  isInternal?: boolean;
  options?: { label: string; value: string }[];
  suggestions?: { text: string }[];
  value?: any;
}

interface IntakeFieldsProps {
  fields: IntakeField[];
  values: Record<string, any>;
  onChange: (fieldId: string, value: any) => void;
  readOnly?: boolean;
  isStaffView?: boolean;
  prefilledFields?: string[];
}

export const IntakeFields: React.FC<IntakeFieldsProps> = ({ fields, values, onChange, readOnly = false, isStaffView = false, prefilledFields = [] }) => {
  if (!fields || fields.length === 0) return null;

  // Filter out internal fields if not in staff view
  const visibleFields = fields.filter(field => isStaffView || !field.isInternal);

  if (visibleFields.length === 0) return null;

  // Separate Client Information fields from other fields
  const clientInfoFields: IntakeField[] = [];
  const otherFields: IntakeField[] = [];

  visibleFields.forEach(field => {
    const fieldLabel = typeof field.label === 'string' ? field.label : (field.label as any)?.en || '';

    // Define Client Information fields that should use 2-column layout
    const isClientInfoField = fieldLabel.match(/^(First Name|Last Name|Full Name|Phone|Email|Date of Birth|Address|Emergency Contact|Referred By|Assigned|Technician|Treatment Date)$/i);

    if (isClientInfoField) {
      clientInfoFields.push(field);
    } else {
      otherFields.push(field);
    }
  });

  // Group Client Information fields into pairs for 2-column layout
  const clientInfoPairs: (IntakeField | null)[][] = [];
  let currentPair: (IntakeField | null)[] = [];

  for (let i = 0; i < clientInfoFields.length; i++) {
    const field = clientInfoFields[i];

    if (currentPair.length === 0) {
      // Start a new pair
      currentPair.push(field);
    } else if (currentPair.length === 1) {
      // Complete the pair
      currentPair.push(field);
      clientInfoPairs.push([...currentPair]);
      currentPair = [];
    }
  }

  // Handle remaining pair
  if (currentPair.length > 0) {
    currentPair.push(null);
    clientInfoPairs.push([...currentPair]);
  }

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

  const handleCheckboxChange = (fieldId: string, optionValue: string, checked: boolean) => {
    if (readOnly) return;

    const currentValues = (values[fieldId] as string[]) || [];
    let newValues: string[];

    if (checked) {
      newValues = [...currentValues, optionValue];
    } else {
      newValues = currentValues.filter(v => v !== optionValue);
    }

    onChange(fieldId, newValues);
  };

  const renderField = (field: IntakeField) => {
    return (
      <>
        {field.type === 'text' && (
          <div className="mt-1">
            <Input
              id={field.id}
              value={values[field.id] || ''}
              onChange={(e) => onChange(field.id, e.target.value)}
              disabled={readOnly || field.disabled}
              required={field.required}
              className="bg-transparent border-0 border-b border-gray-300 rounded-none px-0 h-12 text-base focus-visible:ring-0 focus-visible:border-ivy-primary shadow-none"
            />
            {field.suggestions && field.suggestions.length > 0 && !readOnly && !field.disabled && (
              <div className="flex flex-wrap gap-2 mt-2">
                {field.suggestions.map((s: any, idx) => {
                  const text = typeof s.text === 'string' ? s.text : (s.text?.en || s.text?.vi || '');
                  if (!text) return null;
                  return (
                    <Badge
                      key={idx}
                      variant="outline"
                      className="cursor-pointer hover:bg-gray-100 active:bg-gray-200 transition-colors text-sm font-normal text-gray-600 py-1 px-2"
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
          <div className="mt-1">
            <Textarea
              id={field.id}
              value={values[field.id] || ''}
              onChange={(e) => onChange(field.id, e.target.value)}
              disabled={readOnly || field.disabled}
              required={field.required}
              className="bg-transparent border-0 border-b border-gray-300 rounded-none px-0 min-h-[100px] text-base focus-visible:ring-0 focus-visible:border-ivy-primary shadow-none resize-none"
            />
            {field.suggestions && field.suggestions.length > 0 && !readOnly && !field.disabled && (
              <div className="flex flex-wrap gap-2 mt-2">
                {field.suggestions.map((s: any, idx) => {
                  const text = typeof s.text === 'string' ? s.text : (s.text?.en || s.text?.vi || '');
                  if (!text) return null;
                  return (
                    <Badge
                      key={idx}
                      variant="outline"
                      className="cursor-pointer hover:bg-gray-100 active:bg-gray-200 transition-colors text-sm font-normal text-gray-600 py-1 px-2"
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
          <div className="mt-1">
            <div className="flex items-center space-x-2">
              <Checkbox
                id={field.id}
                checked={values[field.id] || false}
                onCheckedChange={(checked) => onChange(field.id, checked)}
                disabled={readOnly || field.disabled}
              />
              <Label htmlFor={field.id} className="text-sm font-normal text-gray-600">
                Yes
              </Label>
            </div>
          </div>
        )}

        {field.type === 'checkbox' && (
          <div className="mt-1">
            {field.options?.map((option) => (
              <div key={option.value} className="flex items-center space-x-2">
                <Checkbox
                  id={`${field.id}-${option.value}`}
                  checked={(values[field.id] as string[])?.includes(option.value) || false}
                  onCheckedChange={(checked) => handleCheckboxChange(field.id, option.value, checked as boolean)}
                  disabled={readOnly || field.disabled}
                />
                <Label htmlFor={`${field.id}-${option.value}`} className="text-sm font-normal text-gray-600">
                  {typeof option.label === 'string' ? option.label : (option.label as any)?.en || (option.label as any)?.vi || option.value}
                </Label>
              </div>
            ))}
          </div>
        )}

        {field.type === 'select' && (
          <div className="mt-1">
            <Select
              value={values[field.id] || ''}
              onValueChange={(value) => onChange(field.id, value)}
              disabled={readOnly || field.disabled}
            >
              <SelectTrigger className="bg-transparent border-0 border-b border-gray-300 rounded-none px-0 h-12 text-base focus:ring-0 focus:border-ivy-primary shadow-none">
                <SelectValue placeholder="Select an option" />
              </SelectTrigger>
              <SelectContent>
                {field.options?.map((opt) => (
                  <SelectItem key={opt.value} value={opt.value} className="text-base py-3">
                    {typeof opt.label === 'string' ? opt.label : (opt.label as any)?.en || (opt.label as any)?.vi || opt.value}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}

        {field.type === 'date' && (
          <div className="mt-1">
            <DatePicker
              date={values[field.id] ? parseISO(values[field.id]) : undefined}
              setDate={(date) => {
                if (date) {
                  onChange(field.id, format(date, 'yyyy-MM-dd'));
                } else {
                  onChange(field.id, '');
                }
              }}
              disabled={readOnly || field.disabled}
              placeholder="Select date"
              fromYear={1900}
              toYear={new Date().getFullYear() + 5}
              className="bg-transparent border-0 border-b border-gray-300 rounded-none px-0 h-12 text-base focus:ring-0 focus:border-ivy-primary shadow-none hover:bg-transparent justify-start text-left font-normal"
            />
          </div>
        )}
      </>
    );
  };

  return (
    <div className="space-y-6 mb-8 border-t pt-6">
      {/* Client Information Section - 2 Column Layout */}
      {clientInfoFields.length > 0 && (
        <>
          <h3 className="text-lg font-bold font-montserrat mb-4">Client Information</h3>
          <div className="space-y-6">
            {clientInfoPairs.map((pair, pairIndex) => (
              <div key={pairIndex} className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {pair.map((field, fieldIndex) => (
                  field ? (
                    <div key={field.id} className="space-y-1">
                      <div className="flex items-center justify-between">
                        <Label htmlFor={field.id} className="text-base font-medium text-gray-800 flex items-center gap-2">
                          {typeof field.label === 'string' ? field.label : (field.label as any)?.en || (field.label as any)?.vi || 'Question'}
                          {field.required && <span className="text-red-500">*</span>}
                          {field.isInternal && <Badge variant="secondary" className="text-[10px]">Internal</Badge>}
                          {prefilledFields.includes(field.id) && (
                            <span className="text-[10px] bg-blue-50 text-blue-600 px-1.5 py-0.5 rounded border border-blue-100 font-normal">
                              Prefilled from booking
                            </span>
                          )}
                        </Label>
                      </div>
                      {renderField(field)}
                    </div>
                  ) : (
                    <div key={`empty-${pairIndex}-${fieldIndex}`}></div>
                  )
                ))}
              </div>
            ))}
          </div>
        </>
      )}

      {/* Other Fields Section - Single Column Layout */}
      {otherFields.length > 0 && (
        <div className="space-y-6">
          {otherFields.map((field) => (
            <div key={field.id} className="space-y-1">
              {/* Section Header for Medical History */}
              {((typeof field.label === 'string' ? field.label : (field.label as any)?.en || (field.label as any)?.vi || '').match(/Medical History|Tiền sử bệnh lý/i) ||
                (typeof field.label === 'string' ? field.label : (field.label as any)?.en || '').startsWith('1. ')) && (
                 <div className="mt-8 mb-4 border-t pt-6">
                   <h3 className="text-lg font-bold font-montserrat text-ivy-primary">Medical History</h3>
                 </div>
              )}

              <div className="flex items-center justify-between">
                <Label htmlFor={field.id} className="text-base font-medium text-gray-800 flex items-center gap-2">
                  {typeof field.label === 'string' ? field.label : (field.label as any)?.en || (field.label as any)?.vi || 'Question'}
                  {field.required && <span className="text-red-500">*</span>}
                  {field.isInternal && <Badge variant="secondary" className="text-[10px]">Internal</Badge>}
                  {prefilledFields.includes(field.id) && (
                    <span className="text-[10px] bg-blue-50 text-blue-600 px-1.5 py-0.5 rounded border border-blue-100 font-normal">
                      Prefilled from booking
                    </span>
                  )}
                </Label>
              </div>
              {renderField(field)}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
