/**
 * Workflow Templates - Pre-built automation templates for IVY Spa
 *
 * Created: 2025-12-16
 * @module workflow-engine/templates
 */

export interface WorkflowTemplate {
  id: string;
  name: string;
  description: string;
  category: 'marketing' | 'operations' | 'crm' | 'reporting' | 'social';
  industry: 'spa' | 'clinic' | 'salon' | 'general';
  icon: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  estimatedTime: number; // minutes to set up
  definition: any; // React Flow definition
  requiredConfig: Record<string, any>;
  useCases: string[];
  tags: string[];
}

// Marketing Templates
export const MARKETING_TEMPLATES: WorkflowTemplate[] = [
  {
    id: 'birthday-zns-campaign',
    name: 'Birthday ZNS Campaign',
    description: 'Send personalized Zalo messages to customers on their birthday with special offers',
    category: 'marketing',
    industry: 'spa',
    icon: '🎂',
    difficulty: 'beginner',
    estimatedTime: 5,
    useCases: [
      'Customer retention',
      'Personalized marketing',
      'Birthday celebrations'
    ],
    tags: ['zns', 'birthday', 'loyalty', 'personalization'],
    requiredConfig: {
      templateId: { 
        type: 'select', 
        label: 'ZNS Template', 
        required: true,
        options: [
          { label: 'Birthday Special Offer', value: 'birthday_offer' },
          { label: 'Loyalty Reward', value: 'loyalty_reward' },
          { label: 'Service Reminder', value: 'service_reminder' },
          { label: 'Appointment Confirmation', value: 'appointment_confirm' }
        ]
      },
      discountAmount: { type: 'number', label: 'Discount Amount (%)', default: 20 },
      message: { type: 'textarea', label: 'Custom Message', default: 'Happy Birthday! Enjoy {{discountAmount}}% off your next visit.' }
    },
    definition: {
      nodes: [
        {
          id: 'trigger',
          type: 'trigger',
          position: { x: 100, y: 100 },
          data: {
            label: 'Customer Birthday',
            actionKey: 'event.customer.birthday',
            config: {}
          }
        },
        {
          id: 'send_zns',
          type: 'action',
          position: { x: 400, y: 100 },
          data: {
            label: 'Send ZNS Message',
            actionKey: 'action.zns.send',
            config: {
              templateId: '{{config.templateId}}',
              phone: '{{trigger.payload.phone}}',
              params: {
                name: '{{trigger.payload.name}}',
                discountAmount: '{{config.discountAmount}}',
                message: '{{config.message}}'
              }
            }
          }
        }
      ],
      edges: [
        {
          id: 'e1',
          source: 'trigger',
          target: 'send_zns'
        }
      ]
    }
  },
  {
    id: 'booking-confirmation-sequence',
    name: 'Booking Confirmation Sequence',
    description: 'Multi-channel confirmation: SMS + ZNS + Email after booking',
    category: 'marketing',
    industry: 'general',
    icon: '📱',
    difficulty: 'intermediate',
    estimatedTime: 10,
    useCases: [
      'Booking confirmation',
      'Multi-channel communication',
      'Customer reassurance'
    ],
    tags: ['booking', 'confirmation', 'multi-channel', 'sms', 'zns', 'email'],
    requiredConfig: {
      smsTemplate: { type: 'text', label: 'SMS Template', required: true },
      znsTemplateId: { 
        type: 'select', 
        label: 'ZNS Template', 
        required: true,
        options: [
          { label: 'Booking Confirmation', value: 'booking_confirm' },
          { label: 'Appointment Reminder', value: 'appointment_reminder' },
          { label: 'Service Details', value: 'service_details' },
          { label: 'Location Information', value: 'location_info' }
        ]
      },
      emailTemplate: { 
        type: 'select', 
        label: 'Email Template', 
        required: true,
        options: [
          { label: 'Booking Confirmation Email', value: 'booking_confirm_email' },
          { label: 'Appointment Details', value: 'appointment_details_email' },
          { label: 'Service Information', value: 'service_info_email' },
          { label: 'Welcome Email', value: 'welcome_email' }
        ]
      }
    },
    definition: {
      nodes: [
        {
          id: 'trigger',
          type: 'trigger',
          position: { x: 100, y: 100 },
          data: {
            label: 'Booking Created',
            actionKey: 'event.booking.created',
            config: {}
          }
        },
        {
          id: 'send_sms',
          type: 'action',
          position: { x: 400, y: 50 },
          data: {
            label: 'Send SMS',
            actionKey: 'action.sms.send',
            config: {
              content: '{{config.smsTemplate}}',
              phone: '{{trigger.payload.customerPhone}}'
            }
          }
        },
        {
          id: 'send_zns',
          type: 'action',
          position: { x: 400, y: 150 },
          data: {
            label: 'Send ZNS',
            actionKey: 'action.zns.send',
            config: {
              templateId: '{{config.znsTemplateId}}',
              phone: '{{trigger.payload.customerPhone}}',
              params: {
                customerName: '{{trigger.payload.customerName}}',
                serviceName: '{{trigger.payload.serviceName}}',
                bookingTime: '{{trigger.payload.bookingTime}}'
              }
            }
          }
        },
        {
          id: 'send_email',
          type: 'action',
          position: { x: 400, y: 250 },
          data: {
            label: 'Send Email',
            actionKey: 'action.email.send',
            config: {
              templateId: '{{config.emailTemplate}}',
              to: '{{trigger.payload.customerEmail}}',
              subject: 'Booking Confirmation - IVY Spa',
              data: {
                customerName: '{{trigger.payload.customerName}}',
                serviceName: '{{trigger.payload.serviceName}}',
                bookingTime: '{{trigger.payload.bookingTime}}',
                location: '{{trigger.payload.locationName}}'
              }
            }
          }
        }
      ],
      edges: [
        { id: 'e1', source: 'trigger', target: 'send_sms' },
        { id: 'e2', source: 'trigger', target: 'send_zns' },
        { id: 'e3', source: 'trigger', target: 'send_email' }
      ]
    }
  },
  {
    id: 'abandoned-cart-recovery',
    name: 'Abandoned Cart Recovery',
    description: 'Recover lost sales with automated reminders for abandoned carts',
    category: 'marketing',
    industry: 'general',
    icon: '🛒',
    difficulty: 'intermediate',
    estimatedTime: 15,
    useCases: [
      'Cart recovery',
      'Revenue optimization',
      'Customer re-engagement'
    ],
    tags: ['ecommerce', 'cart', 'recovery', 'revenue', 'reminders'],
    requiredConfig: {
      waitHours: { type: 'number', label: 'Wait Hours', default: 2 },
      discountPercent: { type: 'number', label: 'Recovery Discount (%)', default: 10 },
      maxReminders: { type: 'number', label: 'Max Reminders', default: 3 }
    },
    definition: {
      nodes: [
        {
          id: 'trigger',
          type: 'trigger',
          position: { x: 100, y: 100 },
          data: {
            label: 'Cart Abandoned',
            actionKey: 'event.cart.abandoned',
            config: {}
          }
        },
        {
          id: 'wait_2h',
          type: 'action',
          position: { x: 350, y: 100 },
          data: {
            label: 'Wait 2 Hours',
            actionKey: 'logic.delay',
            config: {
              duration: '{{config.waitHours}}',
              unit: 'hours'
            }
          }
        },
        {
          id: 'check_cart_status',
          type: 'condition',
          position: { x: 600, y: 100 },
          data: {
            label: 'Cart Still Abandoned?',
            config: {
              field: '{{trigger.payload.cartStatus}}',
              operator: 'eq',
              value: 'abandoned'
            }
          }
        },
        {
          id: 'send_recovery_offer',
          type: 'action',
          position: { x: 850, y: 50 },
          data: {
            label: 'Send Recovery SMS',
            actionKey: 'action.sms.send',
            config: {
              content: 'Hi {{trigger.payload.customerName}}! Your cart is waiting. Get {{config.discountPercent}}% off if you complete your purchase now!',
              phone: '{{trigger.payload.customerPhone}}'
            }
          }
        },
        {
          id: 'wait_24h',
          type: 'action',
          position: { x: 850, y: 150 },
          data: {
            label: 'Wait 24 Hours',
            actionKey: 'logic.delay',
            config: {
              duration: 24,
              unit: 'hours'
            }
          }
        },
        {
          id: 'final_reminder',
          type: 'action',
          position: { x: 1100, y: 150 },
          data: {
            label: 'Final Reminder',
            actionKey: 'action.zns.send',
            config: {
              templateId: 'recovery_final',
              phone: '{{trigger.payload.customerPhone}}',
              params: {
                customerName: '{{trigger.payload.customerName}}',
                discountPercent: '{{config.discountPercent}}'
              }
            }
          }
        }
      ],
      edges: [
        { id: 'e1', source: 'trigger', target: 'wait_2h' },
        { id: 'e2', source: 'wait_2h', target: 'check_cart_status' },
        { id: 'e3', source: 'check_cart_status', target: 'send_recovery_offer', sourceHandle: 'true' },
        { id: 'e4', source: 'check_cart_status', target: 'wait_24h', sourceHandle: 'false' },
        { id: 'e5', source: 'wait_24h', target: 'final_reminder' }
      ]
    }
  }
];

// Operations Templates
export const OPERATIONS_TEMPLATES: WorkflowTemplate[] = [
  {
    id: 'staff-schedule-alerts',
    name: 'Staff Schedule Alerts',
    description: 'Notify staff about schedule changes and upcoming shifts',
    category: 'operations',
    industry: 'general',
    icon: '👥',
    difficulty: 'beginner',
    estimatedTime: 8,
    useCases: [
      'Staff communication',
      'Schedule management',
      'Attendance tracking'
    ],
    tags: ['staff', 'schedule', 'alerts', 'communication'],
    requiredConfig: {
      reminderHours: { type: 'number', label: 'Reminder Hours Before Shift', default: 2 },
      managerPhone: { type: 'text', label: 'Manager Phone for Alerts', required: true }
    },
    definition: {
      nodes: [
        {
          id: 'trigger',
          type: 'trigger',
          position: { x: 100, y: 100 },
          data: {
            label: 'Shift Starting Soon',
            actionKey: 'schedule.shift_reminder',
            config: {
              hoursBefore: '{{config.reminderHours}}'
            }
          }
        },
        {
          id: 'notify_staff',
          type: 'action',
          position: { x: 400, y: 100 },
          data: {
            label: 'Notify Staff',
            actionKey: 'action.sms.send',
            config: {
              content: 'Hi {{trigger.payload.staffName}}! Your shift starts at {{trigger.payload.shiftTime}} at {{trigger.payload.locationName}}.',
              phone: '{{trigger.payload.staffPhone}}'
            }
          }
        }
      ],
      edges: [
        { id: 'e1', source: 'trigger', target: 'notify_staff' }
      ]
    }
  },
  {
    id: 'room-cleaning-protocol',
    name: 'Room Cleaning Protocol',
    description: 'Automated room status updates and cleaning notifications',
    category: 'operations',
    industry: 'spa',
    icon: '🧹',
    difficulty: 'intermediate',
    estimatedTime: 12,
    useCases: [
      'Room management',
      'Cleaning coordination',
      'Service efficiency'
    ],
    tags: ['rooms', 'cleaning', 'efficiency', 'coordination'],
    requiredConfig: {
      cleaningTimeMinutes: { type: 'number', label: 'Cleaning Time (minutes)', default: 15 },
      housekeeperRole: { 
        type: 'select', 
        label: 'Housekeeper Role', 
        required: true,
        options: [
          { label: 'Senior Housekeeper', value: 'senior_housekeeper' },
          { label: 'Housekeeper', value: 'housekeeper' },
          { label: 'Room Attendant', value: 'room_attendant' },
          { label: 'Cleaning Supervisor', value: 'cleaning_supervisor' }
        ]
      }
    },
    definition: {
      nodes: [
        {
          id: 'trigger',
          type: 'trigger',
          position: { x: 100, y: 100 },
          data: {
            label: 'Service Completed',
            actionKey: 'event.service.completed',
            config: {}
          }
        },
        {
          id: 'update_room_status',
          type: 'action',
          position: { x: 350, y: 100 },
          data: {
            label: 'Mark Room for Cleaning',
            actionKey: 'action.room.update_status',
            config: {
              roomId: '{{trigger.payload.roomId}}',
              status: 'needs_cleaning'
            }
          }
        },
        {
          id: 'notify_housekeeper',
          type: 'action',
          position: { x: 600, y: 100 },
          data: {
            label: 'Notify Housekeeper',
            actionKey: 'action.task.create',
            config: {
              title: 'Clean Room {{trigger.payload.roomName}}',
              description: 'Room needs cleaning after {{trigger.payload.serviceName}} service.',
              assigneeRole: '{{config.housekeeperRole}}',
              priority: 'medium',
              dueDate: 'now + {{config.cleaningTimeMinutes}} minutes'
            }
          }
        },
        {
          id: 'wait_cleaning',
          type: 'action',
          position: { x: 850, y: 100 },
          data: {
            label: 'Wait for Cleaning',
            actionKey: 'logic.delay',
            config: {
              duration: '{{config.cleaningTimeMinutes}}',
              unit: 'minutes'
            }
          }
        },
        {
          id: 'mark_room_ready',
          type: 'action',
          position: { x: 1100, y: 100 },
          data: {
            label: 'Mark Room Ready',
            actionKey: 'action.room.update_status',
            config: {
              roomId: '{{trigger.payload.roomId}}',
              status: 'ready'
            }
          }
        }
      ],
      edges: [
        { id: 'e1', source: 'trigger', target: 'update_room_status' },
        { id: 'e2', source: 'update_room_status', target: 'notify_housekeeper' },
        { id: 'e3', source: 'notify_housekeeper', target: 'wait_cleaning' },
        { id: 'e4', source: 'wait_cleaning', target: 'mark_room_ready' }
      ]
    }
  }
];

// CRM Templates
export const CRM_TEMPLATES: WorkflowTemplate[] = [
  {
    id: 'vip-customer-journey',
    name: 'VIP Customer Journey',
    description: 'Special treatment flow for VIP customers with personalized care',
    category: 'crm',
    industry: 'spa',
    icon: '👑',
    difficulty: 'advanced',
    estimatedTime: 20,
    useCases: [
      'VIP management',
      'Personalized service',
      'Customer loyalty'
    ],
    tags: ['vip', 'loyalty', 'personalization', 'customer-journey'],
    requiredConfig: {
      vipThreshold: { type: 'number', label: 'VIP Threshold (VND)', default: 5000000 },
      welcomeDiscount: { type: 'number', label: 'Welcome Discount (%)', default: 15 },
      followupDays: { type: 'number', label: 'Follow-up Days', default: 7 }
    },
    definition: {
      nodes: [
        {
          id: 'trigger',
          type: 'trigger',
          position: { x: 100, y: 100 },
          data: {
            label: 'Customer Reaches VIP Status',
            actionKey: 'event.customer.vip_upgrade',
            config: {
              threshold: '{{config.vipThreshold}}'
            }
          }
        },
        {
          id: 'add_vip_tag',
          type: 'action',
          position: { x: 350, y: 50 },
          data: {
            label: 'Add VIP Tag',
            actionKey: 'action.crm.add_tag',
            config: {
              customerId: '{{trigger.payload.customerId}}',
              tagId: 'vip_customer'
            }
          }
        },
        {
          id: 'send_vip_welcome',
          type: 'action',
          position: { x: 350, y: 150 },
          data: {
            label: 'Send VIP Welcome',
            actionKey: 'action.zns.send',
            config: {
              templateId: 'vip_welcome',
              phone: '{{trigger.payload.phone}}',
              params: {
                name: '{{trigger.payload.name}}',
                discountPercent: '{{config.welcomeDiscount}}'
              }
            }
          }
        },
        {
          id: 'create_vip_task',
          type: 'action',
          position: { x: 600, y: 100 },
          data: {
            label: 'Create VIP Care Task',
            actionKey: 'action.task.create',
            config: {
              title: 'VIP Customer Onboarding: {{trigger.payload.name}}',
              description: 'Welcome new VIP customer and assign personal consultant.',
              assigneeRole: 'manager',
              priority: 'high',
              dueDate: 'today + 1 day'
            }
          }
        },
        {
          id: 'wait_followup',
          type: 'action',
          position: { x: 850, y: 100 },
          data: {
            label: 'Wait for Follow-up',
            actionKey: 'logic.delay',
            config: {
              duration: '{{config.followupDays}}',
              unit: 'days'
            }
          }
        },
        {
          id: 'vip_followup_check',
          type: 'action',
          position: { x: 1100, y: 100 },
          data: {
            label: 'VIP Follow-up Call',
            actionKey: 'action.task.create',
            config: {
              title: 'VIP Follow-up: {{trigger.payload.name}}',
              description: 'Check satisfaction and offer personalized recommendations.',
              assigneeRole: 'consultant',
              priority: 'medium',
              dueDate: 'today + 1 day'
            }
          }
        }
      ],
      edges: [
        { id: 'e1', source: 'trigger', target: 'add_vip_tag' },
        { id: 'e2', source: 'trigger', target: 'send_vip_welcome' },
        { id: 'e3', source: 'add_vip_tag', target: 'create_vip_task' },
        { id: 'e4', source: 'send_vip_welcome', target: 'create_vip_task' },
        { id: 'e5', source: 'create_vip_task', target: 'wait_followup' },
        { id: 'e6', source: 'wait_followup', target: 'vip_followup_check' }
      ]
    }
  }
];

// Social Media Templates
export const SOCIAL_TEMPLATES: WorkflowTemplate[] = [
  {
    id: 'review-response-automation',
    name: 'Review Response Automation',
    description: 'Automatically respond to Google Reviews with AI-generated personalized replies',
    category: 'social',
    industry: 'general',
    icon: '⭐',
    difficulty: 'intermediate',
    estimatedTime: 10,
    useCases: [
      'Review management',
      'Reputation management',
      'Customer service'
    ],
    tags: ['reviews', 'reputation', 'ai', 'google', 'automation'],
    requiredConfig: {
      positiveThreshold: { type: 'number', label: 'Positive Rating Threshold', default: 4 },
      responseDelay: { type: 'number', label: 'Response Delay (hours)', default: 2 }
    },
    definition: {
      nodes: [
        {
          id: 'trigger',
          type: 'trigger',
          position: { x: 100, y: 100 },
          data: {
            label: 'New Google Review',
            actionKey: 'event.social.review_received',
            config: {}
          }
        },
        {
          id: 'check_rating',
          type: 'condition',
          position: { x: 350, y: 100 },
          data: {
            label: 'Rating >= {{config.positiveThreshold}}?',
            config: {
              field: '{{trigger.payload.rating}}',
              operator: 'gte',
              value: '{{config.positiveThreshold}}'
            }
          }
        },
        {
          id: 'wait_response_delay',
          type: 'action',
          position: { x: 600, y: 50 },
          data: {
            label: 'Wait {{config.responseDelay}}h',
            actionKey: 'logic.delay',
            config: {
              duration: '{{config.responseDelay}}',
              unit: 'hours'
            }
          }
        },
        {
          id: 'generate_response',
          type: 'action',
          position: { x: 850, y: 50 },
          data: {
            label: 'Generate AI Response',
            actionKey: 'action.ai.generate_content',
            config: {
              prompt: 'Write a warm, personalized thank you response for this {{trigger.payload.rating}}-star review: "{{trigger.payload.comment}}". Keep it under 150 characters.',
              tone: 'grateful',
              format: 'text'
            }
          }
        },
        {
          id: 'post_response',
          type: 'action',
          position: { x: 1100, y: 50 },
          data: {
            label: 'Post Response',
            actionKey: 'action.social.reply_review',
            config: {
              reviewId: '{{trigger.payload.reviewId}}',
              replyContent: '{{steps.generate_response.output.content}}',
              platform: 'google'
            }
          }
        },
        {
          id: 'notify_manager',
          type: 'action',
          position: { x: 600, y: 150 },
          data: {
            label: 'Notify Manager',
            actionKey: 'action.task.create',
            config: {
              title: 'Low Rating Review: {{trigger.payload.rating}} stars',
              description: 'Review: "{{trigger.payload.comment}}" - Requires manual response.',
              assigneeRole: 'manager',
              priority: 'high'
            }
          }
        }
      ],
      edges: [
        { id: 'e1', source: 'trigger', target: 'check_rating' },
        { id: 'e2', source: 'check_rating', target: 'wait_response_delay', sourceHandle: 'true' },
        { id: 'e3', source: 'check_rating', target: 'notify_manager', sourceHandle: 'false' },
        { id: 'e4', source: 'wait_response_delay', target: 'generate_response' },
        { id: 'e5', source: 'generate_response', target: 'post_response' }
      ]
    }
  }
];

// All templates combined
export const ALL_WORKFLOW_TEMPLATES: WorkflowTemplate[] = [
  ...MARKETING_TEMPLATES,
  ...OPERATIONS_TEMPLATES,
  ...CRM_TEMPLATES,
  ...SOCIAL_TEMPLATES
];

// Template categories for UI
export const TEMPLATE_CATEGORIES = {
  marketing: MARKETING_TEMPLATES,
  operations: OPERATIONS_TEMPLATES,
  crm: CRM_TEMPLATES,
  social: SOCIAL_TEMPLATES
} as const;