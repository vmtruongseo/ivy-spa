import React from 'react';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { StaffSelect } from '@/components/ui/staff-select';
import { DatePicker } from '../../../../../components/ui/date-picker';
import { format, parseISO } from 'date-fns';

interface IntakeField {
  id: string;
  label: { en?: string; vi?: string } | string;
  type: 'text' | 'textarea' | 'boolean' | 'select' | 'date' | 'checkbox' | 'staff-select';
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
  // Staff State
  const [staffList, setStaffList] = React.useState<{ id: string; name: string }[]>([]);

  React.useEffect(() => {
    if (!fields) return;
    const hasStaffSelect = fields.some(f => f.type === 'staff-select');
    if (hasStaffSelect) {
      const fetchStaff = async () => {
        try {
          const res = await fetch('/api/staff');
          if (res.ok) {
            const data = await res.json();
            const mapped = data.docs.map((u: any) => ({
              id: u.id,
              name: u.name || u.email || 'Unknown'
            }));
            setStaffList(mapped);
          }
        } catch (e) {
          console.error('Failed to fetch staff', e);
        }
      };
      fetchStaff();
    }
  }, [fields]);

  if (!fields || fields.length === 0) return null;

  // Filter out internal fields if not in staff view
  const visibleFields = fields.filter(field => isStaffView || !field.isInternal);

  if (visibleFields.length === 0) return null;

  // Separate fields into groups: Treatment Info, Client Information, and Other (Medical)
  const treatmentInfoFields: IntakeField[] = [];
  const clientInfoFields: IntakeField[] = [];
  const otherFields: IntakeField[] = [];

  visibleFields.forEach(field => {
    const fieldLabel = typeof field.label === 'string' ? field.label : (field.label as any)?.en || '';

    // 1. Treatment Info Fields (Staff Notes, Technician, Date of Treatment, etc.)
    const isTreatmentField = fieldLabel.match(/^(Technician|Treatment Date|Select Treatment Type|Date of Treatment|Staff notes|Kỹ thuật viên|Chọn loại điều trị|Ngày điều trị|Ghi chú của nhân viên)$/i);

    // 2. Client Information fields containing personal details
    const isClientInfoField = fieldLabel.match(/^(First Name|Last Name|Full Name|Phone|Email|Date of Birth|Address|Emergency Contact|Emergency Contact Phone|Family Doctor|Family Doctor Phone|Pharmacy|Pharmacy Phone|Referred By|Assigned|Họ và tên|Số điện thoại|Ngày sinh|Email|Giới tính|Gender)$/i);

    if (isTreatmentField) {
      // Default "Date of Treatment" to today if empty
      if (fieldLabel.match(/^(Date of Treatment|Treatment Date|Ngày điều trị)$/i) && !values[field.id]) {
        // Logic handled in useEffect
      }
      treatmentInfoFields.push(field);
    } else if (isClientInfoField) {
      clientInfoFields.push(field);
    } else {
      otherFields.push(field);
    }
  });

  // Helper to chunk fields into pairs for 2-column layout
  const chunkFields = (fields: IntakeField[]) => {
    const pairs: (IntakeField | null)[][] = [];
    let currentPair: (IntakeField | null)[] = [];

    for (let i = 0; i < fields.length; i++) {
      const field = fields[i];
      if (currentPair.length === 0) {
        currentPair.push(field);
      } else if (currentPair.length === 1) {
        currentPair.push(field);
        pairs.push([...currentPair]);
        currentPair = [];
      }
    }
    if (currentPair.length > 0) {
      currentPair.push(null);
      pairs.push([...currentPair]);
    }
    return pairs;
  };

  const treatmentInfoPairs = chunkFields(treatmentInfoFields);
  const clientInfoPairs = chunkFields(clientInfoFields);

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
    // Default today for Date of Treatment if value is empty and not readOnly logic handled in useEffect for state safety,
    // but visual checking here for initial render:
    const isTreatmentDate = (typeof field.label === 'string' ? field.label : (field.label as any)?.en || '').match(/^(Date of Treatment|Treatment Date|Ngày điều trị)$/i);
    let effectiveValue = values[field.id];
    if (isTreatmentDate && !effectiveValue && !readOnly) {
      effectiveValue = format(new Date(), 'yyyy-MM-dd');
    }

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
              className="bg-transparent border-0 border-b border-gray-300 rounded-none px-0 h-10 text-sm focus-visible:ring-0 focus-visible:border-ivy-primary shadow-none"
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
                      className="cursor-pointer hover:bg-gray-100 active:bg-gray-200 transition-colors text-xs font-normal text-gray-600 py-0.5 px-2"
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
              className="bg-transparent border-0 border-b border-gray-300 rounded-none px-0 min-h-[60px] text-sm focus-visible:ring-0 focus-visible:border-ivy-primary shadow-none resize-none"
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
                      className="cursor-pointer hover:bg-gray-100 active:bg-gray-200 transition-colors text-xs font-normal text-gray-600 py-0.5 px-2"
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
            <RadioGroup
              value={values[field.id] ? 'yes' : 'no'}
              onValueChange={(value) => onChange(field.id, value === 'yes')}
              disabled={readOnly || field.disabled}
              className="flex items-center space-x-6"
            >
              <div className="flex items-center space-x-2 py-1 rounded hover:bg-gray-50">
                <RadioGroupItem value="yes" id={`${field.id}-yes`} className="h-4 w-4" />
                <Label htmlFor={`${field.id}-yes`} className="text-sm font-normal text-gray-800 cursor-pointer">
                  Yes / Có
                </Label>
              </div>
              <div className="flex items-center space-x-2 py-1 rounded hover:bg-gray-50">
                <RadioGroupItem value="no" id={`${field.id}-no`} className="h-4 w-4" />
                <Label htmlFor={`${field.id}-no`} className="text-sm font-normal text-gray-800 cursor-pointer">
                  No / Không
                </Label>
              </div>
            </RadioGroup>
          </div>
        )}

        {field.type === 'checkbox' && (
          <div className="mt-1 grid grid-cols-1 md:grid-cols-2 gap-2">
            {field.options?.map((option) => (
              <div key={option.value} className="flex items-center space-x-2 py-1 rounded hover:bg-gray-50 border border-transparent hover:border-gray-100">
                <Checkbox
                  id={`${field.id}-${option.value}`}
                  checked={(values[field.id] as string[])?.includes(option.value) || false}
                  onCheckedChange={(checked) => handleCheckboxChange(field.id, option.value, checked as boolean)}
                  disabled={readOnly || field.disabled}
                  className="h-4 w-4"
                />
                <Label htmlFor={`${field.id}-${option.value}`} className="text-sm font-normal text-gray-800 cursor-pointer leading-tight">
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
              <SelectTrigger className="bg-transparent border-0 border-b border-gray-300 rounded-none px-0 h-10 text-sm focus:ring-0 focus:border-ivy-primary shadow-none">
                <SelectValue placeholder="Select an option" />
              </SelectTrigger>
              <SelectContent>
                {field.options?.map((opt) => (
                  <SelectItem key={opt.value} value={opt.value} className="text-base py-2">
                    {typeof opt.label === 'string' ? opt.label : (opt.label as any)?.en || (opt.label as any)?.vi || opt.value}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}

        {field.type === 'staff-select' && (
          <div className="mt-1">
            <StaffSelect
              staff={staffList}
              value={values[field.id]}
              onSelect={(val) => onChange(field.id, val)}
              placeholder={typeof field.label === 'string' ? field.label : (field.label as any)?.en || 'Select Staff'}
            />
          </div>
        )}

        {field.type === 'date' && (
          <div className="mt-1">
            <DatePicker
              date={effectiveValue ? parseISO(effectiveValue) : undefined}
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
              className="bg-transparent border-0 border-b border-gray-300 rounded-none px-0 h-10 text-sm focus:ring-0 focus:border-ivy-primary shadow-none hover:bg-transparent justify-start text-left font-normal w-full"
            />
          </div>
        )}
      </>
    );
  };

  // Add useEffect to set default date if missing
  React.useEffect(() => {
    if (readOnly) return;
    fields.forEach(field => {
      const isTreatmentDate = (typeof field.label === 'string' ? field.label : (field.label as any)?.en || '').match(/^(Date of Treatment|Treatment Date|Ngày điều trị)$/i);
      if (isTreatmentDate && !values[field.id]) {
        // Defer update to avoid loop
        setTimeout(() => onChange(field.id, format(new Date(), 'yyyy-MM-dd')), 0);
      }
    });
  }, []); // Run on mount

  return (
    <div className="space-y-4 mb-8 border-t pt-4">

      {/* 1. Treatment Info Section (Staff Use) */}
      {treatmentInfoFields.length > 0 && (
        <div className="mb-6">
          <h3 className="text-base font-bold font-montserrat mb-4 text-ivy-primary uppercase tracking-wide">1. STAFF USE ONLY</h3>
          <div className="space-y-4">
            {treatmentInfoPairs.map((pair, pairIndex) => (
              <div key={pairIndex} className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4">
                {pair.map((field, fieldIndex) => (
                  field ? (
                    <div key={field.id} className="space-y-0.5">
                      <div className="flex items-center justify-between">
                        <Label htmlFor={field.id} className="text-xs font-semibold uppercase tracking-wider text-gray-500 flex items-center gap-2">
                          {typeof field.label === 'string' ? field.label : (field.label as any)?.en || (field.label as any)?.vi || 'Question'}
                          {field.required && <span className="text-red-500">*</span>}
                          {field.isInternal && <Badge variant="secondary" className="text-[10px] px-1 py-0 h-4">Internal</Badge>}
                        </Label>
                      </div>
                      {renderField(field)}
                    </div>
                  ) : (
                    <div key={`empty-treatment-${pairIndex}-${fieldIndex}`} className="hidden md:block"></div>
                  )
                ))}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 2. Client Information Section */}
      {clientInfoFields.length > 0 && (
        <>
          <h3 className="text-base font-bold font-montserrat mb-4 text-ivy-primary uppercase tracking-wide">
            {treatmentInfoFields.length > 0 ? '2.' : '1.'} CLIENT INFORMATION
          </h3>
          <div className="space-y-4">
            {clientInfoPairs.map((pair, pairIndex) => (
              <div key={pairIndex} className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4">
                {pair.map((field, fieldIndex) => (
                  field ? (
                    <div key={field.id} className="space-y-0.5">
                      <div className="flex items-center justify-between">
                        <Label htmlFor={field.id} className="text-xs font-semibold uppercase tracking-wider text-gray-500 flex items-center gap-2">
                          {typeof field.label === 'string' ? field.label : (field.label as any)?.en || (field.label as any)?.vi || 'Question'}
                          {field.required && <span className="text-red-500">*</span>}
                          {field.isInternal && <Badge variant="secondary" className="text-[10px] px-1 py-0 h-4">Internal</Badge>}
                        </Label>
                      </div>
                      {renderField(field)}
                    </div>
                  ) : (
                    <div key={`empty-client-${pairIndex}-${fieldIndex}`} className="hidden md:block"></div>
                  )
                ))}
              </div>
            ))}
          </div>
        </>
      )}

      {/* 4. Other Fields Section (Medical History) */}
      {otherFields.length > 0 && (
        <div className="space-y-6">
          {otherFields.map((field) => {
            const label = typeof field.label === 'string' ? field.label : (field.label as any)?.en || '';

            // Check for SECTION separator
            if (label.startsWith('SECTION:')) {
              return (
                <div key={field.id} className="mt-8 mb-4 border-t pt-6">
                  <h3 className="text-base font-bold font-montserrat text-ivy-primary uppercase tracking-wide">
                    {label.replace('SECTION:', '').trim()}
                  </h3>
                </div>
              );
            }

            return (
              <div key={field.id} className="space-y-1">
                <div className="flex items-center justify-between">
                  <Label htmlFor={field.id} className={`text-base font-medium text-gray-800 flex items-center gap-2 ${field.type === 'boolean' || field.type === 'checkbox' ? 'mb-1' : ''}`}>
                    {typeof field.label === 'string' ? field.label : (field.label as any)?.en || (field.label as any)?.vi || 'Question'}
                    {field.required && <span className="text-red-500">*</span>}
                    {field.isInternal && <Badge variant="secondary" className="text-[10px]">Internal</Badge>}
                    {prefilledFields.includes(field.id) && (
                      <span className="text-[10px] bg-blue-50 text-blue-600 px-1.5 py-0.5 rounded border border-blue-100 font-normal">
                        Prefilled
                      </span>
                    )}
                  </Label>
                </div>
                {renderField(field)}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
