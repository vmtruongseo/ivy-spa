"use client";

import React, { useState } from "react";
import { MapPin, Phone, Clock, Navigation, Video } from "lucide-react";
import { cn } from "@/lib/utils";
import { Location } from "@/types/location";
import { findNearestLocation } from "@/lib/booking-utils";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import Image from "next/image";

interface StepLocationProps {
  selectedId: string;
  onSelect: (id: string) => void;
  locations: Location[];
}

export function StepLocation({ selectedId, onSelect, locations }: StepLocationProps) {
  const [isLocating, setIsLocating] = useState(false);

  const handleFindNearest = () => {
    if (!locations || locations.length === 0) {
      toast.error("Không có dữ liệu chi nhánh để tìm kiếm.");
      return;
    }

    setIsLocating(true);
    
    if (!navigator.geolocation) {
      toast.error("Trình duyệt của bạn không hỗ trợ định vị.");
      setIsLocating(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        console.log("User location:", latitude, longitude);
        const result = findNearestLocation(latitude, longitude, locations);
        
        if (result) {
          console.log("Nearest location:", result.location.name, "Distance:", result.distance);
          // Allow any distance for dev purposes (user in VN, location in Canada)
          const MAX_DISTANCE_KM = 50000; 
          
          if (result.distance > MAX_DISTANCE_KM) {
             toast.warning(`Chi nhánh gần nhất cách bạn ${result.distance.toFixed(0)}km. Có thể bạn đang ở quá xa.`);
          }

          onSelect(result.location.id);
          const name = typeof result.location.name === 'string' 
            ? result.location.name 
            : result.location.name?.vi || "Chi nhánh";
          toast.success(`Đã tìm thấy chi nhánh gần nhất: ${name} (${result.distance.toFixed(1)}km)`);
        } else {
          // Fallback: If no location found (e.g. no coordinates), select the first one
          if (locations.length > 0) {
             const firstLoc = locations[0];
             onSelect(firstLoc.id);
             const name = typeof firstLoc.name === 'string' ? firstLoc.name : firstLoc.name?.vi || "Chi nhánh";
             toast.success(`Đã chọn chi nhánh mặc định: ${name}`);
          } else {
             toast.error("Không tìm thấy chi nhánh nào gần bạn.");
          }
        }
        setIsLocating(false);
      },
      (error) => {
        console.error("Error getting location:", error);
        let msg = "Không thể xác định vị trí của bạn.";
        if (error.code === 1) {
            msg = "Bạn đã từ chối quyền truy cập vị trí.";
            // We cannot force the prompt to show again if denied.
            // We can only instruct the user.
            toast.error(msg, {
                description: "Vui lòng kiểm tra cài đặt trình duyệt (biểu tượng ổ khóa trên thanh địa chỉ) để cho phép quyền truy cập vị trí, sau đó thử lại.",
                duration: 8000,
            });
        }
        else if (error.code === 2) msg = "Vị trí không khả dụng.";
        else if (error.code === 3) msg = "Hết thời gian chờ lấy vị trí.";
        
        if (error.code !== 1) {
            toast.error(`${msg} Vui lòng chọn chi nhánh thủ công.`);
        }
        setIsLocating(false);
      }
    );
  };

  return (
    <div className="space-y-6">
      <div className="text-center mb-8">
        <h3 className="text-xl font-playfair font-bold text-gray-900 mb-2">
          Chọn Chi Nhánh Gần Bạn
        </h3>
        <p className="text-gray-500 mb-4">
          Vui lòng chọn địa điểm thuận tiện nhất để chúng tôi phục vụ bạn
        </p>
        
        <Button 
          variant="outline" 
          onClick={handleFindNearest}
          disabled={isLocating}
          className="gap-2 border-ivy-primary text-ivy-primary hover:bg-ivy-primary hover:text-white transition-colors"
        >
          {isLocating ? (
            <span className="animate-spin">⏳</span>
          ) : (
            <Navigation className="w-4 h-4" />
          )}
          {isLocating ? "Đang tìm..." : "Tìm chi nhánh gần tôi nhất"}
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {locations.map((location) => {
          const isVirtual = location.type === 'virtual';
          return (
          <button
            key={location.id}
            onClick={() => onSelect(location.id)}
            className={cn(
              "relative flex flex-col rounded-xl border-2 transition-all duration-200 text-left group hover:shadow-lg overflow-hidden",
              selectedId === location.id
                ? "border-ivy-primary bg-ivy-primary/5 shadow-md"
                : "border-gray-100 bg-white hover:border-ivy-primary/50"
            )}
          >
            {/* Image Header */}
            <div className="relative w-full h-32 bg-gray-100">
              {location.image ? (
                <Image
                  src={typeof location.image === 'string' ? location.image : location.image.url}
                  alt={typeof location.name === 'string' ? location.name : location.name?.vi || "Chi nhánh"}
                  fill
                  className="object-cover"
                />
              ) : (
                <div className={cn("w-full h-full flex items-center justify-center text-gray-300", isVirtual ? "bg-blue-50 text-blue-300" : "bg-gray-50")}>
                  {isVirtual ? <Video className="w-12 h-12" /> : <MapPin className="w-12 h-12" />}
                </div>
              )}
              
              {/* Selection Indicator */}
              <div
                className={cn(
                  "absolute top-4 right-4 w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors z-10 bg-white",
                  selectedId === location.id
                    ? "border-ivy-primary"
                    : "border-gray-200"
                )}
              >
                {selectedId === location.id && (
                  <div className="w-2.5 h-2.5 rounded-full bg-ivy-primary" />
                )}
              </div>
            </div>

            <div className="p-6">
              <div className="flex items-start gap-4 mb-4">
                <div className={cn(
                  "p-3 rounded-lg transition-colors",
                  selectedId === location.id ? "bg-white text-ivy-primary" : "bg-gray-50 text-gray-500 group-hover:text-ivy-primary",
                  isVirtual && selectedId !== location.id ? "bg-blue-50 text-blue-500" : ""
                )}>
                  {isVirtual ? <Video className="w-6 h-6" /> : <MapPin className="w-6 h-6" />}
                </div>
                <div>
                  <h4 className="font-montserrat font-bold text-gray-900 text-lg mb-1">
                    {typeof location.name === 'string' ? location.name : location.name?.vi || "Chi nhánh"}
                  </h4>
                  <p className="text-sm text-gray-500 line-clamp-2">
                    {isVirtual 
                      ? "Tư vấn trực tuyến qua Video Call" 
                      : (typeof location.address === 'string' 
                          ? location.address 
                          : (typeof location.address?.full === 'string' 
                              ? location.address.full 
                              : location.address?.full?.vi || "Địa chỉ đang cập nhật"))
                    }
                  </p>
                </div>
              </div>

              <div className="mt-auto space-y-2 pt-4 border-t border-gray-100 w-full">
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <Phone className="w-4 h-4 text-ivy-primary" />
                  <span>{location.phone}</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <Clock className="w-4 h-4 text-ivy-primary" />
                  <span>{location.hours?.monday?.display?.vi || "10:00 AM - 7:30 PM"}</span>
                </div>
              </div>
            </div>
          </button>
        )})}
      </div>
    </div>
  );
}
