"use client";

import React, { useState, useMemo } from "react";
import { Search, Check, Users, Sparkles, Stethoscope, Activity, Smile, Flower2, User, Heart, Palette, Eye, Gift, Droplets, Zap, LucideIcon, ChevronDown, ChevronUp } from "lucide-react";
import { cn, formatCurrency } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Service, ServiceCategory } from "@/data/services";
import Image from "next/image";
import { DEFAULT_IMAGES } from "@/lib/image-fallback";
import useSWR from "swr";

// Map icon strings to Lucide components
const ICON_MAP: Record<string, LucideIcon> = {
  spa: Sparkles,
  medical_services: Stethoscope,
  healing: Activity,
  face_retouching_natural: Smile,
  self_improvement: Flower2,
  accessibility_new: User,
  hot_tub: Heart,
  brush: Palette,
  visibility: Eye,
  card_giftcard: Gift,
  soap: Droplets,
  flash_on: Zap,
};

interface StepServiceProps {
  selectedIds: string[];
  onSelect: (ids: string[]) => void;
  services: Service[];
  categories: ServiceCategory[];
  initialCategoryId?: string;
  companionCount?: number;
  onCompanionChange?: (count: number) => void;
  redemptionMode?: boolean;
  packageId?: string;
  onRedeemClick?: () => void;
}

export function StepService({
  selectedIds,
  onSelect,
  services,
  categories,
  initialCategoryId,
  companionCount = 0,
  onCompanionChange,
  redemptionMode,
  packageId,
  onRedeemClick
}: StepServiceProps) {
  const { data: financeSettings } = useSWR('/api/globals/finance-settings', async (url) => {
    const res = await fetch(url);
    return res.json();
  });
  const currency = (typeof financeSettings?.currency === 'string')
    ? financeSettings.currency
    : (financeSettings?.currency?.code || 'CAD');

  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState<string>(initialCategoryId || "all");
  const [isExpanded, setIsExpanded] = useState(false);

  // Update active category if initialCategoryId changes
  React.useEffect(() => {
    if (initialCategoryId) {
      setActiveCategory(initialCategoryId);
    }
  }, [initialCategoryId]);

  // Filter categories to only show those that have services
  const availableCategories = useMemo(() => {
    // Get all unique category IDs from services
    const usedCategoryIds = new Set(services.map(s => s.categoryId));

    // Filter categories that exist in the used IDs set
    // Also ensure we handle potential ID mismatches (string vs number if any)
    return categories.filter(c => usedCategoryIds.has(c.id));
  }, [services, categories]);

  const filteredServices = useMemo(() => {
    return services.filter((service) => {
      const name = typeof service.name === 'string' ? service.name : service.name.vi;
      const matchesSearch = name.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCategory = activeCategory === "all" || service.categoryId === activeCategory;
      return matchesSearch && matchesCategory;
    });
  }, [services, searchQuery, activeCategory]);

  const freeGiftService = useMemo(() => {
    return services.find(s => s.isFree || s.price === 0);
  }, [services]);

  const toggleService = (id: string) => {
    if (selectedIds.includes(id)) {
      onSelect(selectedIds.filter((sid) => sid !== id));
    } else {
      onSelect([...selectedIds, id]);
    }
  };

  return (
    <div className="space-y-6 h-full flex flex-col">
      <div className="space-y-4 flex-shrink-0">
        <div className="text-center">
          <h3 className="text-xl font-playfair font-bold text-gray-900 mb-2">
            Chọn Dịch Vụ
          </h3>
          <p className="text-gray-500">
            Bạn có thể chọn nhiều dịch vụ cùng lúc
          </p>
        </div>

        {/* Companion Count */}
        {onCompanionChange && (
          <div className="flex items-center justify-center gap-4 p-4 bg-gray-50 rounded-lg border border-gray-100">
            <div className="flex items-center gap-2 text-gray-700">
              <Users className="w-5 h-5 text-ivy-primary" />
              <span className="font-medium">Số người đi cùng:</span>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={() => onCompanionChange(Math.max(0, companionCount - 1))}
                className="w-8 h-8 rounded-full border border-gray-300 flex items-center justify-center hover:bg-white hover:border-ivy-primary transition-colors"
                disabled={companionCount <= 0}
              >
                -
              </button>
              <span className="w-8 text-center font-bold text-lg">{companionCount}</span>
              <button
                onClick={() => onCompanionChange(Math.min(5, companionCount + 1))}
                className="w-8 h-8 rounded-full border border-gray-300 flex items-center justify-center hover:bg-white hover:border-ivy-primary transition-colors"
                disabled={companionCount >= 5}
              >
                +
              </button>
            </div>
          </div>
        )}

        {/* Search & Filter */}
        <div className="flex flex-col gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <Input
              placeholder="Tìm kiếm dịch vụ..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 bg-white"
            />
          </div>

          {/* Redeem Package Option */}
          <div className="flex justify-end">
            <button
              onClick={onRedeemClick}
              className="text-sm text-ivy-primary font-medium hover:underline flex items-center gap-1"
            >
              <Gift className="w-4 h-4" />
              Bạn có gói liệu trình? Sử dụng ngay
            </button>
          </div>

          <div className="relative">
            <div className={cn(
              "flex gap-2 transition-all duration-300",
              isExpanded
                ? "flex-wrap"
                : "overflow-x-auto pb-2 scrollbar-hide pr-12"
            )}>
              <button
                onClick={() => setActiveCategory("all")}
                className={cn(
                  "flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors border flex-shrink-0",
                  activeCategory === "all"
                    ? "bg-ivy-primary text-white border-ivy-primary"
                    : "bg-white text-gray-600 border-gray-200 hover:bg-gray-50 hover:border-gray-300"
                )}
              >
                <Sparkles className="w-4 h-4" />
                Tất cả
              </button>
              {availableCategories.map((cat) => {
                const Icon = ICON_MAP[cat.icon] || Sparkles;
                return (
                  <button
                    key={cat.id}
                    onClick={() => setActiveCategory(cat.id)}
                    className={cn(
                      "flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors border flex-shrink-0",
                      activeCategory === cat.id
                        ? "bg-ivy-primary text-white border-ivy-primary"
                        : "bg-white text-gray-600 border-gray-200 hover:bg-gray-50 hover:border-gray-300"
                    )}
                  >
                    <Icon className="w-4 h-4" />
                    {typeof cat.name === 'string' ? cat.name : cat.name.vi}
                  </button>
                );
              })}
            </div>

            {/* Expand/Collapse Button */}
            <button
              onClick={() => setIsExpanded(!isExpanded)}
              className={cn(
                "absolute right-0 top-0 h-9 w-9 flex items-center justify-center rounded-full bg-white border border-gray-200 shadow-sm hover:bg-gray-50 transition-all z-10",
                isExpanded ? "relative ml-auto mt-2" : "absolute right-0 top-0"
              )}
              title={isExpanded ? "Thu gọn" : "Xem thêm"}
            >
              {isExpanded ? <ChevronUp className="w-4 h-4 text-gray-600" /> : <ChevronDown className="w-4 h-4 text-gray-600" />}
            </button>
          </div>
        </div>
      </div>

      {/* Service List Header */}

      <div className="flex-1 overflow-y-auto min-h-[300px] pr-2">
        {/* Table Header (Desktop) */}
        <div className="hidden md:grid grid-cols-12 gap-4 px-4 py-3 bg-gray-50 border-y border-gray-100 text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
          <div className="col-span-7">Dịch vụ</div>
          <div className="col-span-3 text-center">Thời gian</div>
          <div className="col-span-2 text-right">Giá</div>
        </div>

        <div className="grid grid-cols-1 gap-2">
          {/* Free Gift Card */}
          {freeGiftService && activeCategory === 'all' && !searchQuery && (
            <div className="mb-2 p-4 rounded-xl border border-rose-200 bg-gradient-to-r from-rose-50 to-white relative overflow-hidden group">
              <div className="absolute top-0 right-0 p-2 opacity-10">
                <Gift className="w-24 h-24 text-rose-500 transform rotate-12" />
              </div>
              <div className="flex items-center gap-4 relative z-10">
                <div className="relative w-16 h-16 rounded-lg overflow-hidden flex-shrink-0 bg-white border border-rose-100 shadow-sm">
                  {(() => {
                    const imageUrl =
                      (typeof freeGiftService.image === 'string' ? freeGiftService.image : freeGiftService.image?.url) ||
                      (freeGiftService as any).imageUrl ||
                      DEFAULT_IMAGES.service;
                    return (
                      <Image
                        src={imageUrl}
                        alt="Free Gift"
                        fill
                        className="object-cover"
                        onError={(e) => {
                          const target = e.target as HTMLImageElement;
                          // Prevent loop by checking if we're already using fallback
                          if (target.src.includes(DEFAULT_IMAGES.service)) return;
                          target.src = DEFAULT_IMAGES.service;
                          target.srcset = DEFAULT_IMAGES.service;
                        }}
                      />
                    );
                  })()}
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <Badge className="bg-rose-500 hover:bg-rose-600 text-white border-none">
                      <Gift className="w-3 h-3 mr-1" /> Quà tặng
                    </Badge>
                    <h4 className="font-montserrat font-bold text-gray-900 text-sm md:text-base">
                      {typeof freeGiftService.name === 'string' ? freeGiftService.name : freeGiftService.name.vi}
                    </h4>
                  </div>
                  <p className="text-xs text-gray-500 line-clamp-1 mb-2">
                    {typeof freeGiftService.description === 'string'
                      ? freeGiftService.description
                      : (freeGiftService.description?.vi || 'Dành tặng khách hàng mới')}
                  </p>
                  <button
                    onClick={() => toggleService(freeGiftService.id)}
                    className={cn(
                      "text-xs font-medium px-3 py-1.5 rounded-full transition-all flex items-center gap-1.5",
                      selectedIds.includes(freeGiftService.id)
                        ? "bg-green-100 text-green-700 hover:bg-green-200"
                        : "bg-rose-100 text-rose-700 hover:bg-rose-200"
                    )}
                  >
                    {selectedIds.includes(freeGiftService.id) ? (
                      <>
                        <Check className="w-3 h-3" /> Đã nhận quà
                      </>
                    ) : (
                      <>
                        Nhận quà ngay
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          )}

          {filteredServices.length > 0 ? (
            filteredServices.map((service) => (
              <button
                key={service.id}
                onClick={() => toggleService(service.id)}
                className={cn(
                  "w-full text-left transition-all duration-200 group hover:shadow-sm", // Basic wrapper
                  "rounded-lg border",
                  selectedIds.includes(service.id)
                    ? "border-ivy-primary bg-ivy-primary/5"
                    : "border-gray-100 bg-white hover:border-gray-200"
                )}
              >
                <div className="md:grid md:grid-cols-12 md:gap-4 md:items-center p-3">
                  {/* Column 1: Service Info (7 cols) */}
                  <div className="flex items-start gap-3 md:col-span-7">
                    {/* Checkbox visual */}
                    <div className={cn(
                      "w-5 h-5 rounded border flex items-center justify-center flex-shrink-0 mt-0.5 transition-colors",
                      selectedIds.includes(service.id) ? "bg-ivy-primary border-ivy-primary" : "border-gray-300 bg-white"
                    )}>
                      {selectedIds.includes(service.id) && <Check className="w-3.5 h-3.5 text-white" />}
                    </div>

                    {/* Image */}
                    <div className="relative w-12 h-12 rounded-lg overflow-hidden flex-shrink-0 bg-gray-100 border border-gray-100 hidden sm:block">
                      {(() => {
                        const imageUrl =
                          (typeof service.image === 'string' ? service.image : service.image?.url) ||
                          (service as any).imageUrl ||
                          DEFAULT_IMAGES.service;

                        return (
                          <Image
                            src={imageUrl}
                            alt={typeof service.name === 'string' ? service.name : service.name.vi}
                            fill
                            className="object-cover"
                            onError={(e) => {
                              const target = e.target as HTMLImageElement;
                              if (target.src.includes(DEFAULT_IMAGES.service)) return;
                              target.src = DEFAULT_IMAGES.service;
                              target.srcset = DEFAULT_IMAGES.service;
                            }}
                          />
                        );
                      })()}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h4 className={cn(
                          "font-medium text-sm text-gray-900",
                          selectedIds.includes(service.id) && "text-ivy-primary"
                        )}>
                          {typeof service.name === 'string' ? service.name : service.name.vi}
                        </h4>

                        {/* Badges Inline */}
                        <div className="flex items-center gap-1">
                          {service.isBestSeller && (
                            <Badge variant="secondary" className="bg-amber-100 text-amber-700 text-[10px] px-1 h-4 border-amber-200 rounded-sm">Best Seller</Badge>
                          )}
                          {/* Free Gift Badge */}
                          {((service as any).hasGift || (service as any).gift) && (
                            <Badge variant="secondary" className="bg-rose-100 text-rose-700 text-[10px] px-1 h-4 border-rose-200 rounded-sm flex items-center gap-0.5">
                              <Gift className="w-2.5 h-2.5" />Gift
                            </Badge>
                          )}
                        </div>
                      </div>
                      {/* Category Name */}
                      {service.categoryId && (() => {
                        const category = categories.find(c => c.id === service.categoryId);
                        if (category) {
                          const catName = typeof category.name === 'string' ? category.name : category.name.vi;
                          return (
                            <p className="text-xs text-ivy-primary/70 mt-0.5 hidden md:block">
                              {catName}
                            </p>
                          );
                        }
                        return null;
                      })()}
                      <p className="text-xs text-gray-500 mt-0.5 md:hidden">
                        {service.duration} phút • {service.isFree ? 'Miễn phí' : formatCurrency(service.price, currency)}
                      </p>
                    </div>
                  </div>

                  {/* Column 2: Duration (3 cols) */}
                  <div className="hidden md:flex md:col-span-3 items-center justify-center text-sm text-gray-600">
                    {service.duration} phút
                  </div>

                  {/* Column 3: Price (2 cols) */}
                  <div className="hidden md:flex md:col-span-2 items-center justify-end font-medium text-gray-900 text-sm">
                    {service.isFree ? <span className="text-ivy-primary">Miễn phí</span> : formatCurrency(service.price, currency)}
                  </div>
                </div>
              </button>
            ))
          ) : (
            <div className="text-center py-12 text-gray-500">
              Không tìm thấy dịch vụ phù hợp
            </div>
          )}
        </div>
      </div>

      {/* Summary Footer */}
      {selectedIds.length > 0 && (
        <div className="pt-4 border-t border-gray-100 flex items-center justify-between text-sm">
          <span className="text-gray-600">
            Đã chọn <strong className="text-ivy-primary">{selectedIds.length}</strong> dịch vụ
          </span>
          <button
            onClick={() => onSelect([])}
            className="text-gray-400 hover:text-red-500 transition-colors"
          >
            Xóa tất cả
          </button>
        </div>
      )}
    </div>
  );
}
