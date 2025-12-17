"use client";

import React, { useState, useEffect } from "react";
import { X, ChevronLeft, ChevronRight, MapPin, Calendar, User, CheckCircle2, Gift } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { useSession } from "next-auth/react";
import { BookingData, BookingStep } from "@/types/booking";
import { LOCATIONS } from "@/data/locations";
import { SERVICES, CATEGORIES } from "@/data/services";
import { STAFF } from "@/data/staff";
import { getBookingData } from "@/actions/booking-data";

// Placeholder components for steps (will be moved to separate files later)
import { StepLocation } from "./StepLocation";
import { StepService } from "./StepService";
import { StepDateTime } from "./StepDateTime";
import { StepContact } from "./StepContact";
import { BookingSuccess } from "./BookingSuccess";
import { BookingSteps } from "./BookingSteps";
import { BookingSummary } from "./BookingSummary";
import { RedemptionForm } from "./RedemptionForm";

const STEPS = [
  { id: 1, title: "Chọn Chi Nhánh", icon: MapPin },
  { id: 2, title: "Chọn Dịch Vụ", icon: CheckCircle2 },
  { id: 3, title: "Chọn Ngày & Giờ", icon: Calendar },
  { id: 4, title: "Thông Tin", icon: User },
];

interface BookingModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialLocationId?: string;
  initialServiceId?: string;
  initialCategoryId?: string;
  initialPackageId?: string;
  initialDate?: Date | null;
  initialTime?: string;
  initialStaffId?: string;
  onSuccess?: () => void;
}

export function BookingModal({ 
  isOpen, 
  onClose, 
  initialLocationId, 
  initialServiceId, 
  initialCategoryId, 
  initialPackageId, 
  initialDate,
  initialTime,
  initialStaffId,
  onSuccess 
}: BookingModalProps) {
  const { data: session } = useSession();

  useEffect(() => {
    if (isOpen) {
      console.log("BookingModal: Opened with props:", { 
        initialLocationId, 
        initialServiceId, 
        initialCategoryId, 
        initialPackageId,
        initialDate,
        initialTime,
        initialStaffId
      });
    }
  }, [isOpen, initialLocationId, initialServiceId, initialCategoryId, initialPackageId, initialDate, initialTime, initialStaffId]);

  const [step, setStep] = useState<BookingStep>(1);
  const [isSuccess, setIsSuccess] = useState(false);
  const [loading, setLoading] = useState(true);
  const [dbData, setDbData] = useState<{
    locations: any[];
    services: any[];
    categories: any[];
    staff: any[];
  }>({ 
    locations: LOCATIONS, 
    services: SERVICES, 
    categories: CATEGORIES, 
    staff: STAFF 
  });

  const [data, setData] = useState<BookingData>({
    locationId: initialLocationId || "",
    serviceIds: initialServiceId ? [initialServiceId] : [],
    staffId: initialStaffId || "",
    date: initialDate || null,
    time: initialTime || "",
    name: "",
    phone: "",
    email: "",
    note: "",
    isFirstTime: true,
    packageId: initialPackageId,
    redemptionMode: !!initialPackageId,
  });

  const [showRedemption, setShowRedemption] = useState(false);

  // Load data from DB
  useEffect(() => {
    const loadData = async () => {
      try {
        const result = await getBookingData();
        
        // Merge DB locations with static coordinates if missing (crucial for "Find Nearest")
        const mergedLocations = result.locations.length > 0 
            ? result.locations.map((loc: any) => {
                // Try to match by ID first, then by Name (case-insensitive)
                const staticLoc = LOCATIONS.find(l => 
                  l.id === loc.id || 
                  l.name.en.toLowerCase() === (loc.name?.en || loc.name || "").toLowerCase() ||
                  l.name.vi.toLowerCase() === (loc.name?.vi || loc.name || "").toLowerCase()
                );

                return {
                    ...loc,
                    coordinates: loc.coordinates || staticLoc?.googleMaps?.coordinates
                };
            })
            : LOCATIONS;
        
        // Normalize services data to ensure categoryId exists
        const dbServices = result.services.map((s: any) => ({
            ...s,
            categoryId: s.categoryId || (typeof s.category === 'object' ? s.category?.id : s.category)
        }));

        // Use fallback data if DB is empty
        const finalData = {
          locations: mergedLocations,
          services: dbServices.length > 0 ? dbServices : SERVICES,
          categories: result.categories.length > 0 ? result.categories : CATEGORIES,
          staff: result.staff.length > 0 ? result.staff : STAFF,
        };

        setDbData(finalData);
      } catch (error) {
        console.error("Failed to load booking data:", error);
        // Keep using static data (initialized in state)
      } finally {
        setLoading(false);
      }
    };
    
    // Only load if open to save resources, or load once on mount?
    // Loading on mount ensures data is ready when user clicks.
    loadData();
  }, []);

  // Reset state when modal opens
  useEffect(() => {
    if (isOpen) {
      // If we have date/time/staff, jump to step 3 (Date & Time) or 2 (Service) depending on what's missing
      // But usually we want to start from step 1 or 2.
      // If date/time is provided, maybe we should still let user pick service first?
      // Let's stick to step 1 for now, or maybe step 2 if location is set.
      
      let startStep: BookingStep = 1;
      if (initialLocationId) startStep = 2;
      // If we have date/time/staff (Quick Create), we might want to jump to Service selection (Step 2)
      // because Location is likely implied or we can default it.
      
      setStep(startStep);
      setIsSuccess(false);
      setData((prev) => ({
        ...prev,
        locationId: initialLocationId || prev.locationId,
        serviceIds: initialServiceId ? [initialServiceId] : prev.serviceIds,
        staffId: initialStaffId || prev.staffId,
        date: initialDate || prev.date,
        time: initialTime || prev.time,
        // Pre-fill user data if logged in
        name: session?.user?.name || prev.name,
        email: session?.user?.email || prev.email,
        userId: session?.user?.id || undefined,
      }));
    }
  }, [isOpen, initialLocationId, initialServiceId, initialCategoryId, initialDate, initialTime, initialStaffId, session]);

  const handleNext = async () => {
    if (step < 4) {
      setStep((prev) => (prev + 1) as BookingStep);
    } else {
      // Submit booking
      try {
        setLoading(true);
        const response = await fetch('/api/bookings', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                customer: {
                    name: data.name,
                    phone: data.phone,
                    email: data.email,
                    dob: data.dob ? data.dob.toISOString() : undefined,
                    user: data.userId,
                },
                service: data.serviceIds, // Array of IDs
                location: data.locationId,
                startTime: new Date(`${formatDateForInput(data.date)}T${data.time}:00`).toISOString(),
                endTime: new Date(`${formatDateForInput(data.date)}T${calculateEndTime(data.time, 60)}:00`).toISOString(), // Estimate end time
                status: 'pending',
                notes: data.note,
                // Package Redemption Fields
                packageId: data.packageId,
                redemptionMode: data.redemptionMode,
            }),
        });

        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            throw new Error(errorData.error || 'Failed to create booking');
        }

        const result = await response.json();
        console.log("Booking created:", result);
        
        if (onSuccess) {
            onSuccess();
        }
        
        // Pass the real booking ID to the success screen
        setData(prev => ({ ...prev, id: result.id || result.doc?.id }));
        setIsSuccess(true);
        
        // Trigger PWA Install Prompt
        if (typeof window !== 'undefined') {
            window.dispatchEvent(new CustomEvent('ivy-spa:show-install-prompt'));
        }

        toast.success("Đặt lịch thành công!");
      } catch (error: any) {
        console.error("Booking submission error:", error);
        toast.error(error.message || "Có lỗi xảy ra khi đặt lịch. Vui lòng thử lại.");
      } finally {
        setLoading(false);
      }
    }
  };

  // Helper to format date as YYYY-MM-DD
  const formatDateForInput = (date: Date | null) => {
    if (!date) return '';
    const offset = date.getTimezoneOffset();
    const localDate = new Date(date.getTime() - (offset * 60 * 1000));
    return localDate.toISOString().split('T')[0];
  };

  // Helper to calculate end time (simple version)
  const calculateEndTime = (startTime: string, durationMinutes: number) => {
      const [hours, minutes] = startTime.split(':').map(Number);
      const date = new Date();
      date.setHours(hours, minutes + durationMinutes);
      return `${date.getHours().toString().padStart(2, '0')}:${date.getMinutes().toString().padStart(2, '0')}`;
  };

  const handleBack = () => {
    if (step > 1) {
      setStep((prev) => (prev - 1) as BookingStep);
    }
  };

  const updateData = (updates: Partial<BookingData>) => {
    setData((prev) => ({ ...prev, ...updates }));
  };

  // Validation for current step
  const isStepValid = () => {
    switch (step) {
      case 1:
        return !!data.locationId;
      case 2:
        return data.serviceIds.length > 0;
      case 3:
        return !!data.date && !!data.time;
      case 4:
        return !!data.name && !!data.phone;
      default:
        return false;
    }
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 sm:p-6">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
          />

          {/* Modal Content */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="relative w-full max-w-7xl bg-white rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
          >
            {/* Header */}
            <div className="flex flex-col px-6 py-4 border-b border-gray-100 bg-gray-50/50 shrink-0 gap-4">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-playfair font-bold text-gray-900">Đặt Lịch Hẹn</h2>
                <button
                  onClick={onClose}
                  className="p-2 rounded-full hover:bg-gray-100 transition-colors text-gray-500"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              {/* Simple Steps Indicator */}
              {!isSuccess && (
                <div className="flex items-center justify-between w-full max-w-3xl mx-auto relative">
                  {/* Connecting Line */}
                  <div className="absolute top-4 left-0 w-full h-0.5 bg-gray-200 -z-0">
                    <div 
                        className="h-full bg-ivy-primary transition-all duration-300"
                        style={{ width: `${((step - 1) / (STEPS.length - 1)) * 100}%` }}
                    />
                  </div>

                  {STEPS.map((s) => (
                    <div key={s.id} className="flex flex-col items-center relative z-10 group cursor-pointer" onClick={() => {
                        // Allow clicking to go back to previous steps
                        if (s.id < step) setStep(s.id as BookingStep);
                    }}>
                      <div className={cn(
                        "w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all duration-300 border-2",
                        step >= s.id 
                          ? "bg-ivy-primary text-white border-ivy-primary shadow-md scale-110" 
                          : "bg-white text-gray-400 border-gray-200"
                      )}>
                        {step > s.id ? <CheckCircle2 className="w-5 h-5" /> : s.id}
                      </div>
                      <span className={cn(
                        "text-[10px] mt-1 font-medium transition-colors duration-300 hidden sm:block bg-gray-50/50 px-1 rounded",
                        step >= s.id ? "text-ivy-primary font-bold" : "text-gray-400"
                      )}>
                        {s.title}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Progress Bar (Mobile Only) - REMOVED as we have header steps now */}
            
            {/* Body */}
            <div className="flex-1 overflow-hidden bg-gray-50/30 flex flex-col lg:flex-row">
              
              {/* Left Sidebar - Steps (Desktop Only) - REMOVED to simplify */}
              
              {/* Main Content */}
              <div className="flex-1 overflow-y-auto p-4 md:p-6 transition-all duration-300">
                <AnimatePresence mode="wait">
                  {isSuccess ? (
                    <motion.div
                      key="success"
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="h-full"
                    >
                      <BookingSuccess 
                        data={data} 
                        location={dbData.locations.find(l => l.id === data.locationId)}
                        services={dbData.services}
                        onClose={onClose} 
                      />
                    </motion.div>
                  ) : (
                    <motion.div
                      key={step}
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -20 }}
                      transition={{ duration: 0.2 }}
                      className="h-full max-w-3xl mx-auto"
                    >
                      {step === 1 && (
                        <StepLocation
                          selectedId={data.locationId}
                          onSelect={(id: string) => {
                            updateData({ locationId: id });
                            // Auto advance to next step after selection
                            setTimeout(() => handleNext(), 400);
                          }}
                          locations={dbData.locations}
                        />
                      )}
                      {step === 2 && (
                        showRedemption ? (
                            <RedemptionForm 
                                onBack={() => setShowRedemption(false)}
                                onSelectPackage={(packageId, packageName) => {
                                    updateData({ 
                                        packageId, 
                                        redemptionMode: true,
                                        // Optionally clear serviceIds or set a dummy one if needed
                                        serviceIds: [] 
                                    });
                                    setShowRedemption(false);
                                    toast.success(`Đã chọn gói: ${packageName}`);
                                    // Move to next step
                                    setTimeout(() => handleNext(), 500);
                                }}
                            />
                        ) : (
                            <StepService
                                selectedIds={data.serviceIds}
                                onSelect={(ids: string[]) => updateData({ serviceIds: ids })}
                                services={dbData.services}
                                categories={dbData.categories}
                                initialCategoryId={initialCategoryId}
                                onRedeemClick={() => setShowRedemption(true)}
                            />
                        )
                      )}
                      {step === 3 && (
                        <StepDateTime
                          date={data.date}
                          time={data.time}
                          onDateChange={(date: Date) => updateData({ date })}
                          onTimeChange={(time: string) => updateData({ time })}
                          staff={dbData.staff}
                          selectedStaffId={data.staffId}
                          onStaffSelect={(id) => updateData({ staffId: id })}
                          selectedServiceIds={data.serviceIds}
                          services={dbData.services}
                          companionCount={data.companionCount}
                          onCompanionCountChange={(count) => updateData({ companionCount: count })}
                        />
                      )}
                      {step === 4 && (
                        <StepContact
                          data={data}
                          onChange={updateData}
                        />
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Right Sidebar - Summary & Offers (Desktop Only) */}
              {!isSuccess && step > 1 && (
                <div className="hidden lg:flex w-[320px] border-l border-gray-100 bg-white flex-col shrink-0 h-full">
                  <div className="p-6 overflow-y-auto flex-1 space-y-6">
                    <BookingSummary 
                      data={data} 
                      services={dbData.services}
                      locations={dbData.locations}
                      className="bg-gray-50/50 border border-gray-100 shadow-sm"
                    />
                    
                    {/* Offers / Gifts Section */}
                    <div className="bg-rose-50/50 rounded-xl p-5 border border-rose-100">
                      <div className="flex items-center gap-2 mb-3">
                        <Gift className="w-5 h-5 text-rose-500" />
                        <h4 className="font-playfair font-bold text-gray-900">Ưu Đãi Của Bạn</h4>
                      </div>
                      <ul className="space-y-3">
                        <li className="flex gap-3 text-sm">
                          <CheckCircle2 className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
                          <span className="text-gray-600">Miễn phí soi da & tư vấn 1:1</span>
                        </li>
                        <li className="flex gap-3 text-sm">
                          <CheckCircle2 className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
                          <span className="text-gray-600">Giảm 20% cho lần đầu trải nghiệm</span>
                        </li>
                        <li className="flex gap-3 text-sm">
                          <CheckCircle2 className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
                          <span className="text-gray-600">Tặng voucher 500k cho lần sau</span>
                        </li>
                      </ul>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Footer */}
            {!isSuccess && (
              <div className="px-6 py-4 bg-white border-t border-gray-100 flex items-center justify-between">
                <Button
                  variant="outline"
                  onClick={handleBack}
                  disabled={step === 1}
                  className={cn("gap-2", step === 1 && "invisible")}
                >
                  <ChevronLeft className="w-4 h-4" />
                  Quay lại
                </Button>

                <Button
                  onClick={handleNext}
                  disabled={!isStepValid()}
                  className="gap-2 bg-ivy-primary hover:bg-ivy-primary/90 text-white"
                >
                  {step === 4 ? "Xác Nhận Đặt Lịch" : "Tiếp Tục"}
                  {step < 4 && <ChevronRight className="w-4 h-4" />}
                </Button>
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
