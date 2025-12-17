"use client";

import React, { useState, useEffect } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { MapPin, Calendar, User, CheckCircle2, ChevronLeft, ChevronRight } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { BookingData, BookingStep } from "@/types/booking";
import { StepLocation } from "@/components/features/booking/StepLocation";
import { StepService } from "@/components/features/booking/StepService";
import { StepDateTime } from "@/components/features/booking/StepDateTime";
import { StepContact } from "@/components/features/booking/StepContact";
import { BookingSuccess } from "@/components/features/booking/BookingSuccess";
import { getBookingData } from "@/actions/booking-data";
import { toast } from "sonner";
import { LOCATIONS } from "@/data/locations";
import { SERVICES, CATEGORIES } from "@/data/services";
import { STAFF } from "@/data/staff";
import { useSession } from "next-auth/react";

import { BookingSteps } from "@/components/features/booking/BookingSteps";
import { BookingSummary } from "@/components/features/booking/BookingSummary";
import { RedemptionForm } from "@/components/features/booking/RedemptionForm";
import { Gift } from "lucide-react";

const STEPS = [
  { id: 1, title: "Chọn Chi Nhánh", icon: MapPin },
  { id: 2, title: "Chọn Dịch Vụ", icon: CheckCircle2 },
  { id: 3, title: "Chọn Ngày & Giờ", icon: Calendar },
  { id: 4, title: "Thông Tin", icon: User },
];

export default function BookingPage() {
  const { data: session } = useSession();
  const searchParams = useSearchParams();
  const router = useRouter();
  const [step, setStep] = useState<BookingStep>(1);
  const [isSuccess, setIsSuccess] = useState(false);
  const [showRedemption, setShowRedemption] = useState(false);
  const [loading, setLoading] = useState(true);
  const [dbData, setDbData] = useState<{
    locations: any[];
    services: any[];
    categories: any[];
    staff: any[];
    communicationChannels: any[];
  }>({ locations: [], services: [], categories: [], staff: [], communicationChannels: [] });

  const [data, setData] = useState<BookingData>({
    locationId: "",
    serviceIds: [],
    staffId: "",
    date: null,
    time: "",
    name: "",
    phone: "",
    email: "",
    note: "",
    isFirstTime: true,
    companionCount: 0,
  });

  const [availableSlots, setAvailableSlots] = useState<string[] | undefined>(undefined);

  // Auto-fill user data from session
  useEffect(() => {
    if (session?.user) {
      setData(prev => ({
        ...prev,
        name: prev.name || session.user?.name || "",
        email: prev.email || session.user?.email || "",
      }));
    }
  }, [session]);

  // Handle URL params for re-booking or direct links
  useEffect(() => {
    const serviceId = searchParams.get('serviceId');
    const locationId = searchParams.get('locationId');

    if (serviceId || locationId) {
      setData(prev => ({
        ...prev,
        serviceIds: serviceId ? [serviceId] : prev.serviceIds,
        locationId: locationId || prev.locationId
      }));
      
      // Auto-advance steps based on provided data
      if (locationId && serviceId) {
        setStep(3); // Skip to Date/Time
      } else if (locationId) {
        setStep(2); // Skip to Service selection
      }
    }
  }, [searchParams]);

  // Fetch available slots when date or service changes
  useEffect(() => {
    const fetchSlots = async () => {
      if (!data.date || data.serviceIds.length === 0) {
        setAvailableSlots(undefined);
        return;
      }

      try {
        const params = new URLSearchParams({
          date: data.date.toISOString(),
          serviceId: data.serviceIds[0], // Use first service for duration calculation
          locationId: data.locationId,
        });

        const res = await fetch(`/api/booking/slots?${params.toString()}`);
        if (res.ok) {
          const result = await res.json();
          setAvailableSlots(result.slots);
        } else {
            // Fallback to default if API fails
            setAvailableSlots(undefined);
        }
      } catch (error) {
        console.error("Failed to fetch slots:", error);
        setAvailableSlots(undefined);
      }
    };

    fetchSlots();
  }, [data.date, data.serviceIds, data.locationId]);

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

        // Use fallback data if DB is empty (common during dev/migration)
        const finalData = {
          locations: mergedLocations,
          services: dbServices.length > 0 ? dbServices : SERVICES,
          categories: result.categories.length > 0 ? result.categories : CATEGORIES,
          staff: result.staff.length > 0 ? result.staff : STAFF,
          communicationChannels: result.communicationChannels || [],
        };

        setDbData(finalData);
      } catch (error) {
        console.error("Failed to load booking data:", error);
        // Fallback to static data on error
        setDbData({
          locations: LOCATIONS,
          services: SERVICES,
          categories: CATEGORIES,
          staff: STAFF,
          communicationChannels: [],
        });
        // toast.error("Không thể tải dữ liệu đặt lịch. Vui lòng thử lại sau.");
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  // Sync with URL and LocalStorage
  useEffect(() => {
    // URL Params
    const locationId = searchParams.get("locationId");
    const serviceId = searchParams.get("serviceId");
    const stepParam = searchParams.get("step");
    
    // LocalStorage
    const savedData = localStorage.getItem("booking_progress");
    if (savedData) {
      try {
        const parsed = JSON.parse(savedData);
        // Convert date string back to Date object
        if (parsed.date) parsed.date = new Date(parsed.date);
        setData(prev => ({ ...prev, ...parsed }));
      } catch (e) {
        console.error("Error parsing saved booking data", e);
      }
    }

    // Override with URL params if present (higher priority)
    setData(prev => ({
      ...prev,
      locationId: locationId || prev.locationId,
      serviceIds: serviceId ? [serviceId] : prev.serviceIds
    }));

    if (stepParam) {
      const s = parseInt(stepParam) as BookingStep;
      if (s >= 1 && s <= 4) setStep(s);
    }
  }, [searchParams]);

  // Save to LocalStorage on change
  useEffect(() => {
    localStorage.setItem("booking_progress", JSON.stringify(data));
  }, [data]);

  // Update URL when step changes - REMOVED to prevent loop
  // Instead, we update URL in handleNext/handleBack
  /*
  useEffect(() => {
    const params = new URLSearchParams(searchParams.toString());
    const currentStep = params.get("step");
    
    if (currentStep !== step.toString()) {
      params.set("step", step.toString());
      router.replace(`?${params.toString()}`, { scroll: false });
    }
  }, [step, router, searchParams]);
  */

  const updateData = (updates: Partial<BookingData>) => {
    setData((prev) => ({ ...prev, ...updates }));
  };

  const updateStep = (newStep: BookingStep) => {
    setStep(newStep);
    const params = new URLSearchParams(searchParams.toString());
    params.set("step", newStep.toString());
    router.replace(`?${params.toString()}`, { scroll: false });
  };

  const handleRedeemClick = () => {
    setShowRedemption(true);
  };

  const handlePackageSelect = (packageId: string, packageName: string) => {
    updateData({ 
        packageId, 
        redemptionMode: true,
        // Clear manually selected services to avoid confusion
        serviceIds: []
    });
    setShowRedemption(false);
    toast.success(`Đã chọn gói: ${packageName}`);
  };

  const handleNext = async () => {
    if (step < 4) {
      updateStep((step + 1) as BookingStep);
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
            service: data.serviceIds,
            startTime: new Date(data.date!.setHours(
                parseInt(data.time.split(':')[0]),
                parseInt(data.time.split(':')[1])
            )).toISOString(),
            customer: {
                name: data.name,
                phone: data.phone,
                email: data.email,
                dob: data.dob,
            },
            preferredCommunication: data.preferredCommunication,
            location: data.locationId,
            notes: data.note,
          }),
        });

        if (!response.ok) {
            throw new Error('Failed to create booking');
        }

        // Clear local storage on success
        localStorage.removeItem("booking_progress");
        setIsSuccess(true);
        toast.success("Đặt lịch thành công!");
      } catch (error) {
        console.error("Booking error:", error);
        toast.error("Có lỗi xảy ra. Vui lòng thử lại.");
      } finally {
        setLoading(false);
      }
    }
  };

  const handleBack = () => {
    if (step > 1) {
      updateStep((step - 1) as BookingStep);
    }
  };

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

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-ivy-primary"></div>
      </div>
    );
  }

  return (
    <div className="h-[calc(90vh-80px)] min-h-[600px] overflow-hidden bg-gray-50 flex flex-col mt-10">
      <div className="container mx-auto px-4 max-w-7xl h-full py-4 lg:py-6">
        <div className="bg-white rounded-2xl shadow-xl overflow-hidden h-full flex flex-col">
            {/* Header */}
            <div className="px-8 py-6 border-b border-gray-100 bg-white shrink-0">
              <h1 className="text-3xl font-playfair font-bold text-gray-900 text-center">Đặt Lịch Hẹn</h1>
              <p className="text-center text-gray-500 mt-2">Trải nghiệm dịch vụ đẳng cấp tại IVY Beauty & Spa</p>
            </div>

            {/* Progress Bar (Mobile Only) */}
            {!isSuccess && (
              <div className="lg:hidden px-6 py-4 bg-white border-b border-gray-100">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-montserrat font-semibold text-ivy-primary">
                    Bước {step}: {STEPS[step - 1].title}
                  </span>
                  <span className="text-xs font-medium text-gray-400">
                    {step} / {STEPS.length}
                  </span>
                </div>
                <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                  <motion.div
                    className="h-full bg-ivy-primary"
                    initial={{ width: 0 }}
                    animate={{ width: `${(step / STEPS.length) * 100}%` }}
                    transition={{ duration: 0.3 }}
                  />
                </div>
              </div>
            )}

            {/* Body */}
            <div className="flex-1 overflow-hidden bg-gray-50/30 flex flex-col lg:flex-row">
              
              {/* Left Sidebar - Steps (Desktop Only) */}
              {!isSuccess && (
                <div className="hidden lg:block w-[280px] border-r border-gray-100 bg-white p-6 overflow-y-auto shrink-0">
                  <BookingSteps currentStep={step} />
                </div>
              )}

              {/* Main Content */}
              <div className="flex-1 overflow-y-auto p-4 md:p-6 transition-all duration-300">
                <AnimatePresence mode="wait">
                  {isSuccess ? (
                    <motion.div
                      key="success"
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="h-full flex items-center justify-center"
                    >
                      <BookingSuccess 
                        data={data} 
                        location={dbData.locations.find(l => l.id === data.locationId)}
                        services={dbData.services}
                        onClose={() => window.location.href = '/'} 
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
                                onSelectPackage={handlePackageSelect}
                            />
                        ) : (
                            <StepService
                              selectedIds={data.serviceIds}
                              onSelect={(ids: string[]) => updateData({ serviceIds: ids })}
                              services={dbData.services}
                              categories={dbData.categories}
                              initialCategoryId={searchParams.get("categoryId") || undefined}
                              companionCount={data.companionCount}
                              onCompanionChange={(count) => updateData({ companionCount: count })}
                              onRedeemClick={handleRedeemClick}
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
                          availableSlots={availableSlots}
                        />
                      )}
                      {step === 4 && (
                        <StepContact
                          data={data}
                          onChange={updateData}
                          communicationChannels={dbData.communicationChannels}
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
              <div className="px-8 py-6 bg-gray-50 border-t border-gray-100 flex items-center justify-between">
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
                  className="gap-2 bg-ivy-primary hover:bg-ivy-primary/90 text-white px-8"
                >
                  {step === 4 ? "Xác Nhận Đặt Lịch" : "Tiếp Tục"}
                  {step < 4 && <ChevronRight className="w-4 h-4" />}
                </Button>
              </div>
            )}
        </div>
      </div>
    </div>
  );
}