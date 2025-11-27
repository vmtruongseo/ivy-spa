'use client'

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Button } from "@/components/ui/button"
import { Globe, Clock, Save, Loader2 } from "lucide-react"
import { toast } from "sonner"
import { updateUserPreferences } from "@/actions/user"

interface PreferencesFormProps {
  initialPreferences?: {
    dateFormat?: 'normal' | 'human' | null;
    language?: 'en' | 'vi' | null;
  } | null;
}

export function PreferencesForm({ initialPreferences }: PreferencesFormProps) {
  const [isSaving, setIsSaving] = useState(false)
  const [dateFormat, setDateFormat] = useState<'normal' | 'human'>(initialPreferences?.dateFormat || 'normal')
  const [language, setLanguage] = useState<'en' | 'vi'>(initialPreferences?.language || 'en')

  const handleSave = async () => {
    setIsSaving(true)
    try {
      const result = await updateUserPreferences({ dateFormat, language })
      if (result.success) {
        toast.success("Preferences updated successfully")
      } else {
        toast.error(result.error || "Failed to update preferences")
      }
    } catch (error) {
      toast.error("An unexpected error occurred")
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 max-w-4xl">
        {/* Localization Settings */}
        <Card className="border-none shadow-sm bg-white">
          <CardHeader className="border-b border-gray-100 pb-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-ivy-primary/10 flex items-center justify-center text-ivy-primary">
                <Globe className="w-5 h-5" />
              </div>
              <div>
                <CardTitle className="text-lg font-playfair text-ivy-ink">Localization</CardTitle>
                <CardDescription className="font-futura">Set your default language and region.</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="pt-6 space-y-6">
            <div className="space-y-2">
              <Label htmlFor="language" className="font-montserrat font-bold text-ivy-ink">Default Language</Label>
              <Select value={language} onValueChange={(v: 'en' | 'vi') => setLanguage(v)}>
                <SelectTrigger id="language" className="font-futura">
                  <SelectValue placeholder="Select language" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="en">English (US)</SelectItem>
                  <SelectItem value="vi">Tiếng Việt</SelectItem>
                </SelectContent>
              </Select>
              <p className="text-xs text-gray-400 font-futura">This will be the default language for the admin interface.</p>
            </div>
          </CardContent>
        </Card>

        {/* Date & Time Settings */}
        <Card className="border-none shadow-sm bg-white">
          <CardHeader className="border-b border-gray-100 pb-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-ivy-primary/10 flex items-center justify-center text-ivy-primary">
                <Clock className="w-5 h-5" />
              </div>
              <div>
                <CardTitle className="text-lg font-playfair text-ivy-ink">Date & Time</CardTitle>
                <CardDescription className="font-futura">Customize how dates are displayed.</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="pt-6 space-y-6">
            <div className="space-y-2">
              <Label htmlFor="dateFormat" className="font-montserrat font-bold text-ivy-ink">Date Format</Label>
              <Select value={dateFormat} onValueChange={(v: 'normal' | 'human') => setDateFormat(v)}>
                <SelectTrigger id="dateFormat" className="font-futura">
                  <SelectValue placeholder="Select format" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="normal">Normal (YYYY-MM-DD HH:MM:SS)</SelectItem>
                  <SelectItem value="human">Human Friendly (e.g., "5 minutes ago")</SelectItem>
                </SelectContent>
              </Select>
              <p className="text-xs text-gray-400 font-futura">
                {dateFormat === 'human' 
                  ? 'Dates will be shown as relative times (e.g., "Just now", "Yesterday").' 
                  : 'Dates will be shown in standard technical format.'}
              </p>
            </div>
          </CardContent>
        </Card>

        <div className="lg:col-span-2 flex justify-end">
          <Button 
            onClick={handleSave} 
            disabled={isSaving}
            className="bg-ivy-primary hover:bg-ivy-primary/90 text-white font-montserrat font-bold px-8"
          >
            {isSaving ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Save className="mr-2 h-4 w-4" />
                Save Preferences
              </>
            )}
          </Button>
        </div>
      </div>
  )
}
