'use client'

import React, { useState } from 'react';
import { useForm, Controller, useFieldArray, Control } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Switch } from '@/components/ui/switch';
import { updateConsentForm } from '@/actions/operations';
import { toast } from 'sonner';
import { useRouter } from 'next/navigation';
import { ConsentForm } from '@/payload-types';
import { ArrowLeft, Save, Loader2, Plus, Trash2, X } from 'lucide-react';
import Link from 'next/link';
import LexicalEditor from '@/components/editor/LexicalEditor';

const consentFormSchema = z.object({
  title: z.string().min(1, "Title is required"),
  description: z.any().optional(),
  content: z.any().optional(),
  mediaConsentScope: z.enum(['none', 'internal', 'marketing']),
  isActive: z.boolean().optional(),
  isRequiredForAllServices: z.boolean().optional(),
  requiredSignatures: z.enum(['client', 'both']).optional(),
  validityPeriod: z.union([z.string(), z.number(), z.null()])
    .optional()
    .transform((val) => (val === '' || val === null ? undefined : Number(val))),
  version: z.string().optional(),
  intakeFields: z.array(z.object({
    label: z.string().min(1, "Label is required"),
    type: z.enum(['text', 'textarea', 'date', 'boolean', 'checkbox', 'select']),
    required: z.boolean().optional(),
    mapToProfile: z.string().optional(),
    options: z.array(z.object({
      label: z.string(),
      value: z.string()
    })).optional(),
    suggestions: z.array(z.object({
      text: z.string()
    })).optional(),
  })).optional(),
});

type ConsentFormValues = z.infer<typeof consentFormSchema>;

interface ConsentFormEditorProps {
  consentForm: ConsentForm;
}

interface SuggestionsEditorProps {
  control: Control<any>;
  fieldIndex: number;
}

function SuggestionsEditor({ control, fieldIndex }: SuggestionsEditorProps) {
  const { fields, append, remove } = useFieldArray({
    control,
    name: `intakeFields.${fieldIndex}.suggestions`
  });

  return (
    <div className="space-y-2">
      <Label>Suggestions (Chips)</Label>
      <div className="flex flex-wrap gap-2">
        {fields.map((field, index) => (
          <div key={field.id} className="flex items-center bg-gray-100 rounded-full px-3 py-1 text-sm">
            <Controller
              control={control}
              name={`intakeFields.${fieldIndex}.suggestions.${index}.text`}
              render={({ field }) => (
                <input 
                  {...field} 
                  className="bg-transparent border-none outline-none w-24 text-sm"
                  placeholder="Value"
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
          onClick={() => append({ text: '' })}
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
  const router = useRouter();

  const getInitialValue = (field: any) => {
    if (typeof field === 'string') return field;
    if (field && field.root) return field; // Lexical JSON
    return field?.vi || field?.en || '';
  };

  // Cast to any to access fields that might be missing in the generated type
  const formData = consentForm as any;

  const { register, control, handleSubmit, formState: { errors } } = useForm<ConsentFormValues>({
    resolver: zodResolver(consentFormSchema) as any,
    defaultValues: {
      title: getInitialValue(consentForm.title),
      description: getInitialValue(consentForm.description),
      content: getInitialValue(consentForm.content),
      mediaConsentScope: consentForm.mediaConsentScope || 'none',
      isActive: formData.isActive !== false, // Default true
      isRequiredForAllServices: formData.isRequiredForAllServices || false,
      requiredSignatures: formData.requiredSignatures || 'client',
      validityPeriod: formData.validityPeriod || undefined,
      version: String(formData.version || '1.0'),
      intakeFields: formData.intakeFields?.map((f: any) => ({
        label: getInitialValue(f.label),
        type: f.type,
        required: f.required,
        mapToProfile: f.mapToProfile || 'none',
        options: f.options,
        suggestions: f.suggestions?.map((s: any) => ({ text: getInitialValue(s.text) })) || [],
      })) || [],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: "intakeFields"
  });

  const onSubmit = async (data: ConsentFormValues) => {
    setIsLoading(true);
    try {
      const result = await updateConsentForm(consentForm.id, data);
      
      if (result.success) {
        toast.success("Consent Form updated successfully");
        router.refresh();
      } else {
        toast.error(result.error || "Failed to update consent form");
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
        <Button type="submit" disabled={isLoading} className="bg-ivy-primary hover:bg-ivy-primary/90">
          {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
          Save Changes
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Form Details</CardTitle>
              <CardDescription>General information about the consent form.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="title">Title</Label>
                <Input id="title" {...register("title")} />
                {errors.title && <p className="text-sm text-red-500">{errors.title.message}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Controller
                  control={control}
                  name="description"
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
                {errors.description && <p className="text-sm text-red-500">{errors.description.message as string}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="content">Content (Main Body)</Label>
                <Controller
                  control={control}
                  name="content"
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
                {errors.content && <p className="text-sm text-red-500">{errors.content.message as string}</p>}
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
                <div key={field.id} className="p-4 border rounded-lg space-y-4 bg-gray-50">
                  <div className="flex justify-between items-start">
                    <h4 className="text-sm font-medium">Field #{index + 1}</h4>
                    <Button type="button" variant="ghost" size="sm" onClick={() => remove(index)} className="text-red-500 hover:text-red-700">
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Label</Label>
                      <Input {...register(`intakeFields.${index}.label`)} placeholder="Question text" />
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
                              <SelectItem value="boolean">Yes/No</SelectItem>
                              <SelectItem value="checkbox">Checkbox</SelectItem>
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
                  </div>

                  <SuggestionsEditor control={control} fieldIndex={index} />
                  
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
                </div>
              ))}
              
              <Button type="button" variant="outline" onClick={() => append({ label: '', type: 'text', required: false })} className="w-full">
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
