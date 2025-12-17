import { CollectionConfig } from 'payload';
import { isAdmin, isAdminOrManager } from '@/lib/access';

const ConsentForms: CollectionConfig = {
  slug: 'consent-forms',
  labels: {
    singular: {
      en: 'Consent Form',
      vi: 'Biểu mẫu cam kết',
    },
    plural: {
      en: 'Consent Forms',
      vi: 'Biểu mẫu cam kết',
    },
  },
  admin: {
    useAsTitle: 'title',
    group: 'Service Ops',
    defaultColumns: ['title', 'version', 'updatedAt'],
  },
  access: {
    read: () => true,
    create: isAdminOrManager,
    update: isAdminOrManager,
    delete: isAdmin,
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      required: true,
      localized: true,
      label: {
        en: 'Title',
        vi: 'Tiêu đề',
      },
    },
    {
      name: 'description',
      type: 'richText',
      localized: true,
      label: {
        en: 'Description',
        vi: 'Mô tả',
      },
    },
    {
      name: 'mediaConsentScope',
      type: 'select',
      label: {
        en: 'Media Consent Scope (Default)',
        vi: 'Phạm vi sử dụng hình ảnh (Mặc định)',
      },
      options: [
        { label: { en: 'No Consent (Medical Only)', vi: 'Không đồng ý (Chỉ hồ sơ bệnh án)' }, value: 'none' },
        { label: { en: 'Internal Use Only (Training/Records)', vi: 'Lưu hành nội bộ (Đào tạo/Hồ sơ)' }, value: 'internal' },
        { label: { en: 'Marketing & Public Use', vi: 'Marketing & Công khai' }, value: 'marketing' },
      ],
      defaultValue: 'none',
      required: true,
      admin: {
        description: 'Defines the level of media usage consent this form is requesting.',
      },
    },
    {
      name: 'content',
      type: 'richText',
      required: true,
      localized: true,
      label: {
        en: 'Content',
        vi: 'Nội dung',
      },
    },
    {
      name: 'isRequiredForAllServices',
      type: 'checkbox',
      label: {
        en: 'Required for All Services',
        vi: 'Bắt buộc cho tất cả dịch vụ',
      },
      defaultValue: false,
    },
    {
      name: 'requiredServices',
      type: 'relationship',
      relationTo: 'services',
      hasMany: true,
      label: {
        en: 'Required for Services',
        vi: 'Bắt buộc cho dịch vụ',
      },
      admin: {
        condition: (data) => !data.isRequiredForAllServices,
      },
    },
    {
      name: 'requiredCategories',
      type: 'relationship',
      relationTo: 'categories',
      hasMany: true,
      label: {
        en: 'Required for Categories',
        vi: 'Bắt buộc cho danh mục',
      },
      admin: {
        condition: (data) => !data.isRequiredForAllServices,
      },
    },
    {
      name: 'relatedServices',
      type: 'relationship',
      relationTo: 'services',
      hasMany: true,
      label: {
        en: 'Related Services (Optional)',
        vi: 'Dịch vụ liên quan (Tùy chọn)',
      },
    },
    {
      name: 'intakeFields',
      type: 'array',
      label: {
        en: 'Intake Fields (Structured Data)',
        vi: 'Trường thông tin (Dữ liệu cấu trúc)',
      },
      admin: {
        description: 'Define fields that the customer must fill out. These can be mapped to their profile.',
      },
      fields: [
        {
          name: 'label',
          type: 'text',
          required: true,
          localized: true,
          label: {
            en: 'Label',
            vi: 'Nhãn',
          },
        },
        {
          name: 'type',
          type: 'select',
          required: true,
          label: {
            en: 'Type',
            vi: 'Loại',
          },
          options: [
            { label: { en: 'Text (Short)', vi: 'Văn bản (Ngắn)' }, value: 'text' },
            { label: { en: 'Text (Long)', vi: 'Văn bản (Dài)' }, value: 'textarea' },
            { label: { en: 'Date', vi: 'Ngày' }, value: 'date' },
            { label: { en: 'Yes/No', vi: 'Có/Không' }, value: 'boolean' },
            { label: { en: 'Checkbox', vi: 'Hộp kiểm' }, value: 'checkbox' },
            { label: { en: 'Dropdown (Select)', vi: 'Danh sách chọn' }, value: 'select' },
            { label: { en: 'Staff Select', vi: 'Chọn nhân viên' }, value: 'staff-select' },
          ],
        },
        {
          name: 'options',
          type: 'array',
          label: {
            en: 'Options (for Dropdown)',
            vi: 'Tùy chọn (Cho danh sách)',
          },
          admin: {
            condition: (data, siblingData) => ['select', 'checkbox'].includes(siblingData.type),
          },
          fields: [
            {
              name: 'label',
              type: 'text',
              required: true,
              localized: true,
              label: {
                en: 'Label',
                vi: 'Nhãn',
              },
            },
            {
              name: 'value',
              type: 'text',
              required: true,
              label: {
                en: 'Value',
                vi: 'Giá trị',
              },
            },
          ],
        },
        {
          name: 'suggestions',
          type: 'array',
          label: {
            en: 'Quick Suggestions (Chips)',
            vi: 'Gợi ý nhanh',
          },
          admin: {
            condition: (data, siblingData) => ['text', 'textarea'].includes(siblingData.type),
          },
          fields: [
            {
              name: 'text',
              type: 'text',
              required: true,
            },
          ],
        },
        {
          name: 'required',
          type: 'checkbox',
          defaultValue: false,
          label: {
            en: 'Required',
            vi: 'Bắt buộc',
          },
        },
        {
          name: 'disabled',
          type: 'checkbox',
          defaultValue: false,
          label: {
            en: 'Disabled (Read Only)',
            vi: 'Vô hiệu hóa (Chỉ đọc)',
          },
        },
        {
          name: 'isInternal',
          type: 'checkbox',
          defaultValue: false,
          label: {
            en: 'Internal (Staff Only)',
            vi: 'Nội bộ (Chỉ nhân viên)',
          },
          admin: {
            description: 'If checked, this field will not be visible to the customer.',
          },
        },
        {
          name: 'mapToSystemField',
          type: 'select',
          label: {
            en: 'Map to System Field',
            vi: 'Ánh xạ trường hệ thống',
          },
          options: [
            { label: { en: 'None', vi: 'Không' }, value: 'none' },
            { label: { en: 'Media Consent Status', vi: 'Trạng thái đồng ý hình ảnh' }, value: 'media_consent' },
            { label: { en: 'Client Name', vi: 'Tên khách hàng' }, value: 'client_name' },
            { label: { en: 'Client Phone', vi: 'SĐT khách hàng' }, value: 'client_phone' },
            { label: { en: 'Client Email', vi: 'Email khách hàng' }, value: 'client_email' },
            { label: { en: 'Client Signature', vi: 'Chữ ký khách hàng' }, value: 'client_signature' },
          ],
          defaultValue: 'none',
          admin: {
            description: 'Link this question to a specific system function (e.g., used for Gallery filtering).',
          },
        },
        {
          name: 'mapToProfile',
          type: 'text',
          admin: {
            description: 'Key in Customer Profile to update (e.g., "allergies", "skinType")',
          },
          label: {
            en: 'Map to Profile Key',
            vi: 'Ánh xạ vào hồ sơ',
          },
        },
      ],
    },
    {
      name: 'version',
      type: 'number',
      required: true,
      defaultValue: 1,
      admin: {
        readOnly: true,
      },
      label: {
        en: 'Version',
        vi: 'Phiên bản',
      },
    },
    {
      name: 'validityPeriod',
      type: 'number',
      label: {
        en: 'Validity Period (Days)',
        vi: 'Thời hạn hiệu lực (Ngày)',
      },
      admin: {
        description: 'How many days the signature is valid for. Leave empty for indefinite.',
      },
    },
    {
      name: 'requiredSignatures',
      type: 'select',
      options: [
        { label: 'Client Only', value: 'client' },
        { label: 'Client & Staff', value: 'both' },
      ],
      defaultValue: 'client',
      label: {
        en: 'Required Signatures',
        vi: 'Chữ ký bắt buộc',
      },
    },
    {
      name: 'isActive',
      type: 'checkbox',
      defaultValue: true,
      label: {
        en: 'Is Active',
        vi: 'Đang hoạt động',
      },
    },
  ],
};

export default ConsentForms;
