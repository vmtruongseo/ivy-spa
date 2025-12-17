'use client'

import React, { useState, useEffect } from 'react';
import { useForm, Controller, useFieldArray, Control, useWatch, UseFormRegister } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Switch } from '@/components/ui/switch';
import { updateConsentForm, createConsentForm } from '@/actions/operations';
import { toast } from 'sonner';
import { useRouter } from 'next/navigation';
import { ConsentForm } from '@/payload-types';
import { ArrowLeft, Save, Loader2, Plus, Trash2, X, Eye } from 'lucide-react';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { ConsentDocumentLayout } from '@/modules/service-ops/components/Consent/ConsentDocumentLayout';
import { MultiServiceSelect } from '@/components/ui/multi-service-select';
import { MultiCategorySelect } from '@/components/ui/multi-category-select';
import { getServicesList, getCategoriesList } from '@/actions/catalog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

const LexicalEditor = dynamic(() => import('@/components/editor/LexicalEditor'), {
  ssr: false,
  loading: () => <div className="h-64 w-full bg-gray-50 animate-pulse rounded-md border" />
});

// Update schema to handle localized strings
const localizedStringSchema = z.object({
  en: z.string().min(1, "English value is required"),
  vi: z.string().optional(), // Vietnamese optional for now, but recommended
});

const localizedTextSchema = z.object({
  en: z.any().optional(),
  vi: z.any().optional(),
});

const consentFormSchema = z.object({
  title: localizedStringSchema,
  description: localizedTextSchema,
  content: localizedTextSchema,
  mediaConsentScope: z.enum(['none', 'internal', 'marketing']),
  isActive: z.boolean().optional(),
  isRequiredForAllServices: z.boolean().optional(),
  requiredSignatures: z.enum(['client', 'both']).optional(),
  validityPeriod: z.union([z.string(), z.number(), z.null()])
    .optional()
    .transform((val) => (val === '' || val === null ? undefined : Number(val))),
  version: z.string().optional(),
  requiredServices: z.array(z.string()).optional(),
  requiredCategories: z.array(z.string()).optional(),
  intakeFields: z.array(z.object({
    label: localizedStringSchema,
    type: z.enum(['text', 'textarea', 'date', 'boolean', 'checkbox', 'select']),
    required: z.boolean().optional(),
    disabled: z.boolean().optional(),
    isInternal: z.boolean().optional(),
    mapToProfile: z.string().optional(),
    mapToSystemField: z.enum(['none', 'media_consent', 'client_name', 'client_phone', 'client_email', 'client_signature']).optional(),
    options: z.array(z.object({
      label: localizedStringSchema,
      value: z.string()
    })).optional(),
    suggestions: z.array(z.object({
      text: localizedStringSchema
    })).optional(),
  })).optional(),
});

type ConsentFormValues = z.infer<typeof consentFormSchema>;

interface ConsentFormEditorProps {
  consentForm?: ConsentForm;
}

interface SuggestionsEditorProps {
  control: Control<any>;
  fieldIndex: number;
  activeLocale: 'en' | 'vi';
}

interface OptionsEditorProps {
  control: Control<any>;
  fieldIndex: number;
  activeLocale: 'en' | 'vi';
}

function OptionsEditor({ control, fieldIndex, activeLocale }: OptionsEditorProps) {
  const { fields, append, remove } = useFieldArray({
    control,
    name: `intakeFields.${fieldIndex}.options`
  });

  return (
    <div className="space-y-2 mt-2 border-t pt-2 border-gray-200">
      <Label className="text-xs font-semibold text-gray-500 uppercase">Options (Dropdown/Checkbox) - {activeLocale.toUpperCase()}</Label>
      <div className="space-y-2">
        {fields.map((field, index) => (
          <div key={field.id} className="flex items-center gap-2">
            <div className="grid grid-cols-2 gap-2 flex-1">
              <Controller
                control={control}
                name={`intakeFields.${fieldIndex}.options.${index}.label.${activeLocale}`}
                render={({ field }) => (
                  <Input {...field} placeholder={`Label (${activeLocale})`} className="h-8 text-sm" />
                )}
              />
              <Controller
                control={control}
                name={`intakeFields.${fieldIndex}.options.${index}.value`}
                render={({ field }) => (
                  <Input {...field} placeholder="Value (system)" className="h-8 text-sm" disabled={activeLocale !== 'en'} title="Value is shared across locales" />
                )}
              />
            </div>
            <Button type="button" variant="ghost" size="sm" onClick={() => remove(index)} className="text-red-500 hover:text-red-700 h-8 w-8 p-0">
              <Trash2 className="w-4 h-4" />
            </Button>
          </div>
        ))}
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => append({ label: { en: '', vi: '' }, value: '' })}
          className="w-full h-8 text-xs dashed border-gray-300"
        >
          <Plus className="w-3 h-3 mr-1" /> Add Option
        </Button>
      </div>
    </div>
  );
}

function IntakeFieldRow({ control, index, remove, register, activeLocale }: { control: Control<any>, index: number, remove: (index: number) => void, register: UseFormRegister<any>, activeLocale: 'en' | 'vi' }) {
  const type = useWatch({
    control,
    name: `intakeFields.${index}.type`
  });

  return (
    <div className="p-4 border rounded-lg space-y-4 bg-gray-50">
      <div className="flex justify-between items-start">
        <h4 className="text-sm font-medium">Field #{index + 1}</h4>
        <Button type="button" variant="ghost" size="sm" onClick={() => remove(index)} className="text-red-500 hover:text-red-700">
          <Trash2 className="w-4 h-4" />
        </Button>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label>Label ({activeLocale.toUpperCase()})</Label>
          <Input {...register(`intakeFields.${index}.label.${activeLocale}`)} placeholder={`Question text (${activeLocale})`} />
        </div>
        <div className="space-y-2">
          <Label>Type</Label>
          <Controller
            control={control}
            name={`intakeFields.${index}.type`}
            render={({ field }) => (
              <Select onValueChange={field.onChange} value={field.value}>
                <SelectTrigger>
                  <SelectValue placeholder="Select type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="text">Text (Short)</SelectItem>
                  <SelectItem value="textarea">Text (Long)</SelectItem>
                  <SelectItem value="boolean">Yes/No (Boolean)</SelectItem>
                  <SelectItem value="checkbox">Checkbox Group</SelectItem>
                  <SelectItem value="date">Date</SelectItem>
                  <SelectItem value="select">Dropdown</SelectItem>
                </SelectContent>
              </Select>
            )}
          />
        </div>
        <div className="col-span-2 space-y-2">
          <Label>Map to Profile (Optional)</Label>
          <Controller
            control={control}
            name={`intakeFields.${index}.mapToProfile`}
            render={({ field }) => (
              <Select onValueChange={field.onChange} value={field.value}>
                <SelectTrigger>
                  <SelectValue placeholder="Do not map" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">Do not map</SelectItem>
                  <SelectItem value="medicalHistory.allergies">Medical - Allergies</SelectItem>
                  <SelectItem value="medicalHistory.medications">Medical - Medications</SelectItem>
                  <SelectItem value="medicalHistory.conditions">Medical - Conditions</SelectItem>
                  <SelectItem value="medicalHistory.surgeries">Medical - Surgeries</SelectItem>
                  <SelectItem value="medicalHistory.skincareRoutine">Medical - Skincare Routine</SelectItem>
                  <SelectItem value="medicalHistory.lifestyle">Medical - Lifestyle</SelectItem>
                  <SelectItem value="medicalHistory.contraindications">Medical - Contraindications</SelectItem>
                  <SelectItem value="medicalHistory.skinType">Medical - Skin Type</SelectItem>
                  <SelectItem value="medicalHistory.notes">Medical - Notes</SelectItem>
                  <SelectItem value="address">Customer - Address</SelectItem>
                  <SelectItem value="dob">Customer - DOB</SelectItem>
                  <SelectItem value="gender">Customer - Gender</SelectItem>
                </SelectContent>
              </Select>
            )}
          />
          <p className="text-xs text-gray-500">Automatically update customer profile when this field is filled.</p>
        </div>

        <div className="col-span-2 space-y-2">
          <Label>Map to System Function</Label>
          <Controller
            control={control}
            name={`intakeFields.${index}.mapToSystemField`}
            render={({ field }) => (
              <Select onValueChange={field.onChange} value={field.value || 'none'}>
                <SelectTrigger>
                  <SelectValue placeholder="System Function" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">None</SelectItem>
                  <SelectItem value="media_consent">Media Consent Status (Granted/Denied)</SelectItem>
                  <SelectItem value="client_name">Client Name</SelectItem>
                  <SelectItem value="client_phone">Client Phone</SelectItem>
                  <SelectItem value="client_email">Client Email</SelectItem>
                  <SelectItem value="client_signature">Client Signature</SelectItem>
                </SelectContent>
              </Select>
            )}
          />
          <p className="text-xs text-gray-500">Link this field to specific system features (e.g. Gallery filtering).</p>
        </div>
      </div>

      {(type === 'select' || type === 'checkbox') && (
        <OptionsEditor control={control} fieldIndex={index} activeLocale={activeLocale} />
      )}

      {(type === 'text' || type === 'textarea') && (
        <SuggestionsEditor control={control} fieldIndex={index} activeLocale={activeLocale} />
      )}

      <div className="flex items-center space-x-4">
        <div className="flex items-center space-x-2">
          <Controller
            control={control}
            name={`intakeFields.${index}.required`}
            render={({ field }) => (
              <Checkbox
                id={`required-${index}`}
                checked={field.value}
                onCheckedChange={field.onChange}
              />
            )}
          />
          <Label htmlFor={`required-${index}`}>Required</Label>
        </div>

        <div className="flex items-center space-x-2">
          <Controller
            control={control}
            name={`intakeFields.${index}.disabled`}
            render={({ field }) => (
              <Checkbox
                id={`disabled-${index}`}
                checked={field.value}
                onCheckedChange={field.onChange}
              />
            )}
          />
          <Label htmlFor={`disabled-${index}`}>Disabled</Label>
        </div>

        <div className="flex items-center space-x-2">
          <Controller
            control={control}
            name={`intakeFields.${index}.isInternal`}
            render={({ field }) => (
              <Checkbox
                id={`internal-${index}`}
                checked={field.value}
                onCheckedChange={field.onChange}
              />
            )}
          />
          <Label htmlFor={`internal-${index}`}>Internal (Staff Only)</Label>
        </div>
      </div>
    </div>
  );
}

function SuggestionsEditor({ control, fieldIndex, activeLocale }: SuggestionsEditorProps) {
  const { fields, append, remove } = useFieldArray({
    control,
    name: `intakeFields.${fieldIndex}.suggestions`
  });

  return (
    <div className="space-y-2">
      <Label>Suggestions (Chips) - {activeLocale.toUpperCase()}</Label>
      <div className="flex flex-wrap gap-2">
        {fields.map((field, index) => (
          <div key={field.id} className="flex items-center bg-gray-100 rounded-full px-3 py-1 text-sm">
            <Controller
              control={control}
              name={`intakeFields.${fieldIndex}.suggestions.${index}.text.${activeLocale}`}
              render={({ field }) => (
                <input
                  {...field}
                  className="bg-transparent border-none outline-none w-24 text-sm"
                  placeholder={`Value (${activeLocale})`}
                />
              )}
            />
            <button type="button" onClick={() => remove(index)} className="ml-2 text-gray-500 hover:text-red-500">
              <X className="w-3 h-3" />
            </button>
          </div>
        ))}
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="rounded-full h-7 text-xs"
          onClick={() => append({ text: { en: '', vi: '' } })}
        >
          <Plus className="w-3 h-3 mr-1" /> Add
        </Button>
      </div>
      <p className="text-xs text-gray-500">Quick suggestions for users to click.</p>
    </div>
  );
}

export default function ConsentFormEditor({ consentForm }: ConsentFormEditorProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const router = useRouter();
  const [servicesList, setServicesList] = useState<{ id: string, name: string }[]>([]);
  const [categoriesList, setCategoriesList] = useState<{ id: string, name: string }[]>([]);
  const [activeLocale, setActiveLocale] = useState<'en' | 'vi'>('en');

  useEffect(() => {
    const fetchData = async () => {
      const [services, categories] = await Promise.all([
        getServicesList(),
        getCategoriesList()
      ]);
      setServicesList(services);
      setCategoriesList(categories);
    };
    fetchData();
  }, []);

  const getLocalizedValue = (field: any, locale: 'en' | 'vi') => {
    if (!field) return '';
    if (typeof field === 'string') return field;
    return field[locale] || '';
  };

  const getInitialLocalizedObject = (field: any) => {
    if (!field) return { en: '', vi: '' };
    if (typeof field === 'string') return { en: field, vi: '' };
    return { en: field.en || '', vi: field.vi || '' };
  };

  const getInitialLocalizedContent = (field: any) => {
    if (!field) return { en: undefined, vi: undefined };
    // Lexical structure checking
    if (field.root) return { en: field, vi: undefined };
    return { en: field.en, vi: field.vi };
  }

  // Cast to any to access fields that might be missing in the generated type
  const formData = (consentForm || {}) as any;

  const { register, control, handleSubmit, formState: { errors } } = useForm<ConsentFormValues>({
    resolver: zodResolver(consentFormSchema) as any,
    defaultValues: {
      title: getInitialLocalizedObject(formData.title),
      description: getInitialLocalizedContent(formData.description),
      content: getInitialLocalizedContent(formData.content),
      mediaConsentScope: formData.mediaConsentScope || 'none',
      isActive: formData.isActive !== false, // Default true
      isRequiredForAllServices: formData.isRequiredForAllServices || false,
      requiredSignatures: formData.requiredSignatures || 'client',
      validityPeriod: formData.validityPeriod || undefined,
      version: String(formData.version || '1.0'),
      requiredServices: formData.requiredServices?.map((s: any) => typeof s === 'string' ? s : s.id) || [],
      requiredCategories: formData.requiredCategories?.map((c: any) => typeof c === 'string' ? c : c.id) || [],
      intakeFields: formData.intakeFields?.map((f: any) => ({
        label: getInitialLocalizedObject(f.label),
        type: f.type,
        required: f.required,
        disabled: f.disabled,
        isInternal: f.isInternal,
        mapToProfile: f.mapToProfile || 'none',
        mapToSystemField: f.mapToSystemField || 'none',
        options: f.options?.map((o: any) => ({
          label: getInitialLocalizedObject(o.label),
          value: o.value
        })) || [],
        suggestions: f.suggestions?.map((s: any) => ({ text: getInitialLocalizedObject(s.text) })) || [],
      })) || [],
    },
  });

  const formValues = useWatch({ control });

  const { fields, append, remove } = useFieldArray({
    control,
    name: "intakeFields"
  });

  const onSubmit = async (data: ConsentFormValues) => {
    setIsLoading(true);
    try {
      let result;
      if (consentForm?.id) {
        result = await updateConsentForm(consentForm.id, data);
      } else {
        result = await createConsentForm(data);
      }

      if (result.success) {
        toast.success(consentForm?.id ? "Consent Form updated successfully" : "Consent Form created successfully");
        if (!consentForm?.id && result.id) {
          router.push(`/webapp/operations/consent-forms/${result.id}`);
        } else {
          router.refresh();
        }
      } else {
        toast.error(result.error || "Failed to save consent form");
      }
    } catch (error) {
      console.error(error);
      toast.error("An error occurred");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
      <div className="flex items-center justify-between">
        <Link href="/webapp/operations?tab=consent-forms" className="flex items-center text-gray-500 hover:text-gray-900">
          <ArrowLeft className="mr-2 h-4 w-4" /> Back to Consent Forms
        </Link>
        <div className="flex items-center gap-2">
          {/* Language Tabs */}
          <Tabs value={activeLocale} onValueChange={(v) => setActiveLocale(v as 'en' | 'vi')} className="w-[200px]">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="en">English</TabsTrigger>
              <TabsTrigger value="vi">Tiếng Việt</TabsTrigger>
            </TabsList>
          </Tabs>

          <Dialog open={isPreviewOpen} onOpenChange={setIsPreviewOpen}>
            <DialogTrigger asChild>
              <Button type="button" variant="outline">
                <Eye className="mr-2 h-4 w-4" />
                Preview
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-4xl h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Preview ({activeLocale.toUpperCase()})</DialogTitle>
              </DialogHeader>
              <div className="mt-4 bg-gray-100 p-8 rounded-lg min-h-full">
                <ConsentDocumentLayout
                  title={formValues.title?.[activeLocale] || 'Untitled Form'}
                  content={formValues.content?.[activeLocale]}
                  intakeFields={formValues.intakeFields?.map((f: any) => ({
                    ...f,
                    label: f.label?.[activeLocale],
                    options: f.options?.map((o: any) => ({ ...o, label: o.label?.[activeLocale] })),
                    suggestions: f.suggestions?.map((s: any) => ({ ...s, text: s.text?.[activeLocale] }))
                  })) || []}
                  answers={{}}
                  version={formValues.version}
                  isSigning={false}
                  isSigned={false}
                  requireStaffSignature={formValues.requiredSignatures === 'both'}
                  className="shadow-lg bg-white"
                />
              </div>
            </DialogContent>
          </Dialog>

          <Button type="submit" disabled={isLoading} className="bg-ivy-primary hover:bg-ivy-primary/90">
            {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
            Save Changes
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Form Details ({activeLocale.toUpperCase()})</CardTitle>
              <CardDescription>Localized content for the consent form.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor={`title-${activeLocale}`}>Title</Label>
                <Input id={`title-${activeLocale}`} {...register(`title.${activeLocale}`)} />
                {errors.title && <p className="text-sm text-red-500">{(errors.title as any)[activeLocale]?.message}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor={`description-${activeLocale}`}>Description</Label>
                <Controller
                  control={control}
                  name={`description.${activeLocale}`}
                  render={({ field }) => (
                    <LexicalEditor
                      initialValue={field.value}
                      onChange={(editorState) => {
                        editorState.read(() => {
                          field.onChange(editorState.toJSON());
                        });
                      }}
                    />
                  )}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor={`content-${activeLocale}`}>Content (Main Body)</Label>
                <Controller
                  control={control}
                  name={`content.${activeLocale}`}
                  render={({ field }) => (
                    <LexicalEditor
                      initialValue={field.value}
                      onChange={(editorState) => {
                        editorState.read(() => {
                          field.onChange(editorState.toJSON());
                        });
                      }}
                    />
                  )}
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Intake Fields</CardTitle>
              <CardDescription>Define questions for the customer.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {fields.map((field, index) => (
                <IntakeFieldRow
                  key={field.id}
                  control={control}
                  index={index}
                  remove={remove}
                  register={register}
                  activeLocale={activeLocale}
                />
              ))}

              <Button type="button" variant="outline" onClick={() => append({ label: { en: '', vi: '' }, type: 'text', required: false })} className="w-full">
                <Plus className="w-4 h-4 mr-2" /> Add Field
              </Button>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Configuration</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between space-x-2 border-b pb-4">
                <div className="space-y-0.5">
                  <Label htmlFor="isActive">Active Status</Label>
                  <p className="text-xs text-gray-500">Enable or disable this form.</p>
                </div>
                <Controller
                  control={control}
                  name="isActive"
                  render={({ field }) => (
                    <Switch
                      id="isActive"
                      checked={field.value}
                      onCheckedChange={field.onChange}
                    />
                  )}
                />
              </div>

              <div className="flex items-center justify-between space-x-2 border-b pb-4">
                <div className="space-y-0.5">
                  <Label htmlFor="isRequiredForAllServices">Required Globally</Label>
                  <p className="text-xs text-gray-500">Required for all services.</p>
                </div>
                <Controller
                  control={control}
                  name="isRequiredForAllServices"
                  render={({ field }) => (
                    <Switch
                      id="isRequiredForAllServices"
                      checked={field.value}
                      onCheckedChange={field.onChange}
                    />
                  )}
                />
              </div>

              <div className="space-y-2 border-b pb-4">
                <Label>Apply to Services</Label>
                <p className="text-xs text-gray-500 mb-2">Select specific services that require this form.</p>
                <Controller
                  control={control}
                  name="requiredServices"
                  render={({ field }) => (
                    <MultiServiceSelect
                      services={servicesList}
                      selected={field.value || []}
                      onChange={field.onChange}
                      placeholder="Select services..."
                    />
                  )}
                />
              </div>

              <div className="space-y-2 border-b pb-4">
                <Label>Apply to Categories</Label>
                <p className="text-xs text-gray-500 mb-2">Select service categories that require this form.</p>
                <Controller
                  control={control}
                  name="requiredCategories"
                  render={({ field }) => (
                    <MultiCategorySelect
                      categories={categoriesList}
                      selected={field.value || []}
                      onChange={field.onChange}
                      placeholder="Select categories..."
                    />
                  )}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="version">Version</Label>
                <Input id="version" {...register("version")} placeholder="1.0" />
              </div>

              <div className="space-y-2">
                <Label htmlFor="validityPeriod">Validity Period (Days)</Label>
                <Input
                  id="validityPeriod"
                  type="number"
                  {...register("validityPeriod")}
                  placeholder="e.g. 365"
                />
                <p className="text-xs text-gray-500">How long the signature remains valid.</p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="requiredSignatures">Required Signatures</Label>
                <Controller
                  control={control}
                  name="requiredSignatures"
                  render={({ field }) => (
                    <Select onValueChange={field.onChange} value={field.value}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select requirement" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="client">Client Only</SelectItem>
                        <SelectItem value="both">Client & Staff</SelectItem>
                      </SelectContent>
                    </Select>
                  )}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="mediaConsentScope">Media Consent Scope</Label>
                <Controller
                  control={control}
                  name="mediaConsentScope"
                  render={({ field }) => (
                    <Select onValueChange={field.onChange} value={field.value}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select scope" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="none">No Consent (Medical Only)</SelectItem>
                        <SelectItem value="internal">Internal Use Only</SelectItem>
                        <SelectItem value="marketing">Marketing & Public Use</SelectItem>
                      </SelectContent>
                    </Select>
                  )}
                />
                <p className="text-xs text-gray-500">Defines the default level of media usage consent.</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </form>
  );
}
