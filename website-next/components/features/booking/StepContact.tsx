"use client";

import React from "react";
import { User, Phone, Mail, FileText, Calendar, MessageSquare } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { BookingData } from "@/types/booking";

import { BookingSummary } from "./BookingSummary";

interface StepContactProps {
  data: BookingData;
  onChange: (updates: Partial<BookingData>) => void;
  communicationChannels?: any[];
}

export function StepContact({ data, onChange, communicationChannels = [] }: StepContactProps) {
  return (
    <div className="max-w-5xl mx-auto">
      <div className="text-center mb-8">
        <h3 className="text-xl font-playfair font-bold text-gray-900 mb-2">
          Thông Tin Của Bạn
        </h3>
        <p className="text-gray-500">
          Chúng tôi sẽ gửi xác nhận đặt lịch qua thông tin này
        </p>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Form Section */}
        <div className="lg:col-span-3 space-y-6">
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="name" className="flex items-center gap-2">
                <User className="w-4 h-4 text-ivy-primary" />
                Họ và tên <span className="text-red-500">*</span>
              </Label>
              <Input
                id="name"
                placeholder="Nguyễn Văn A"
                value={data.name}
                onChange={(e) => onChange({ name: e.target.value })}
                className="bg-white"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="phone" className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-ivy-primary" />
                Số điện thoại <span className="text-red-500">*</span>
              </Label>
              <Input
                id="phone"
                placeholder="090 123 4567"
                value={data.phone}
                onChange={(e) => onChange({ phone: e.target.value })}
                className="bg-white"
              />
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="email" className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-ivy-primary" />
                Email (Tùy chọn)
              </Label>
              <Input
                id="email"
                type="email"
                placeholder="example@email.com"
                value={data.email}
                onChange={(e) => onChange({ email: e.target.value })}
                className="bg-white"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="dob" className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-ivy-primary" />
                Ngày sinh (Tùy chọn)
              </Label>
              <Input
                id="dob"
                type="date"
                value={data.dob ? new Date(data.dob).toISOString().split('T')[0] : ''}
                onChange={(e) => onChange({ dob: e.target.value ? new Date(e.target.value) : null })}
                className="bg-white"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="preferredCommunication" className="flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-ivy-primary" />
                Kênh liên lạc ưu tiên
              </Label>
              <Select
                value={data.preferredCommunication}
                onValueChange={(value) => onChange({ preferredCommunication: value })}
              >
                <SelectTrigger className="bg-white">
                  <SelectValue placeholder="Chọn kênh liên lạc" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="phone">Điện thoại</SelectItem>
                  <SelectItem value="zalo">Zalo</SelectItem>
                  <SelectItem value="email">Email</SelectItem>
                  {communicationChannels?.map((channel) => (
                    <SelectItem key={channel.id} value={channel.id}>
                      {channel.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="note" className="flex items-center gap-2">
              <FileText className="w-4 h-4 text-ivy-primary" />
              Ghi chú thêm
            </Label>
            <Textarea
              id="note"
              placeholder="Bạn có yêu cầu đặc biệt gì không? (Ví dụ: Da nhạy cảm, dị ứng...)"
              value={data.note}
              onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => onChange({ note: e.target.value })}
              className="bg-white min-h-[100px]"
            />
          </div>

          <div className="flex items-center gap-2 p-4 bg-blue-50 text-blue-700 rounded-lg text-sm">
            <div className="w-1.5 h-1.5 rounded-full bg-blue-500 flex-shrink-0" />
            <p>
              Bằng việc đặt lịch, bạn đồng ý với các điều khoản dịch vụ và chính sách bảo mật của IVY Beauty & Spa.
            </p>
          </div>
        </div>

        {/* Summary Section */}
        <div className="lg:col-span-1 lg:hidden">
          <BookingSummary data={data} className="sticky top-4" />
        </div>
      </div>
    </div>
  );
}
