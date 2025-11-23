import React from "react";
import { MapPin, Calendar, User, CheckCircle2, LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";

interface Step {
  id: number;
  title: string;
  description: string;
  icon: LucideIcon;
}

const STEPS: Step[] = [
  { 
    id: 1, 
    title: "Chọn Chi Nhánh", 
    description: "Chọn địa điểm gần bạn nhất",
    icon: MapPin 
  },
  { 
    id: 2, 
    title: "Chọn Dịch Vụ", 
    description: "Lựa chọn liệu trình phù hợp",
    icon: CheckCircle2 
  },
  { 
    id: 3, 
    title: "Chọn Ngày & Giờ", 
    description: "Đặt lịch hẹn thuận tiện",
    icon: Calendar 
  },
  { 
    id: 4, 
    title: "Thông Tin", 
    description: "Điền thông tin liên hệ",
    icon: User 
  },
];

interface BookingStepsProps {
  currentStep: number;
  className?: string;
}

export function BookingSteps({ currentStep, className }: BookingStepsProps) {
  return (
    <div className={cn("space-y-6", className)}>
      {STEPS.map((step) => {
        const isActive = step.id === currentStep;
        const isCompleted = step.id < currentStep;

        return (
          <div 
            key={step.id}
            className={cn(
              "relative flex items-start gap-4 p-3 rounded-xl transition-all duration-300",
              isActive ? "bg-ivy-primary/5" : "opacity-60"
            )}
          >
            {/* Connector Line */}
            {step.id !== STEPS.length && (
              <div className="absolute left-[27px] top-12 bottom-[-24px] w-[2px] bg-gray-100" />
            )}

            {/* Icon Circle */}
            <div className={cn(
              "relative z-10 w-10 h-10 rounded-full flex items-center justify-center border-2 transition-all duration-300 shrink-0",
              isActive 
                ? "border-ivy-primary bg-white text-ivy-primary shadow-md scale-110" 
                : isCompleted
                  ? "border-ivy-primary bg-ivy-primary text-white"
                  : "border-gray-200 bg-white text-gray-300"
            )}>
              {isCompleted ? (
                <CheckCircle2 className="w-5 h-5" />
              ) : (
                <step.icon className="w-5 h-5" />
              )}
            </div>

            {/* Text Content */}
            <div className="pt-1">
              <h3 className={cn(
                "font-montserrat font-semibold text-sm transition-colors",
                isActive ? "text-ivy-primary" : "text-gray-900"
              )}>
                {step.title}
              </h3>
              <p className="text-xs text-gray-500 mt-1 font-futura">
                {step.description}
              </p>
            </div>

            {/* Active Indicator */}
            {isActive && (
              <motion.div
                layoutId="activeStep"
                className="absolute left-0 top-0 w-1 h-full bg-ivy-primary rounded-l-xl"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.3 }}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}
