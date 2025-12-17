import { Payload } from 'payload';

export const seedTemplates = async (payload: Payload) => {
  const templates = [
    // Existing templates
    {
      name: 'Botox/Filler Aftercare & Follow-up',
      description: 'Automated aftercare instructions and 2-week follow-up for injectable treatments.',
      category: 'operational',
      isPublic: true,
      definition: {
        nodes: [
          { id: '1', type: 'input', position: { x: 0, y: 0 }, data: { label: 'Service Completed (Injectables)' } },
          { id: '2', type: 'action', position: { x: 0, y: 100 }, data: { label: 'Send Aftercare Email', action: 'core.send_email', params: { to: '{{trigger.payload.customer.email}}', subject: 'Aftercare Instructions', html: '<p>Do not lie down for 4 hours...</p>' } } },
          { id: '3', type: 'action', position: { x: 0, y: 200 }, data: { label: 'Wait 24 Hours', action: 'logic.delay', params: { duration: 24, unit: 'hours' } } },
          { id: '4', type: 'action', position: { x: 0, y: 300 }, data: { label: 'Check-in SMS', action: 'zalo.send_message', params: { zaloUserId: '{{trigger.payload.customer.zaloId}}', message: 'Hi {{trigger.payload.customer.name}}, how are you feeling after your treatment?' } } },
          { id: '5', type: 'action', position: { x: 0, y: 400 }, data: { label: 'Wait 13 Days', action: 'logic.delay', params: { duration: 13, unit: 'days' } } },
          { id: '6', type: 'action', position: { x: 0, y: 500 }, data: { label: 'Follow-up Reminder', action: 'zalo.send_message', params: { zaloUserId: '{{trigger.payload.customer.zaloId}}', message: 'It has been 2 weeks! Time to book your review appointment.' } } }
        ],
        edges: [
          { id: 'e1-2', source: '1', target: '2' },
          { id: 'e2-3', source: '2', target: '3' },
          { id: 'e3-4', source: '3', target: '4' },
          { id: 'e4-5', source: '4', target: '5' },
          { id: 'e5-6', source: '5', target: '6' }
        ]
      }
    },
    {
      name: 'Review Generation Flow',
      description: 'Send a review request 2 hours after appointment completion.',
      category: 'marketing',
      isPublic: true,
      definition: {
        nodes: [
          { id: '1', type: 'input', position: { x: 0, y: 0 }, data: { label: 'Booking Completed' } },
          { id: '2', type: 'action', position: { x: 0, y: 100 }, data: { label: 'Wait 2 Hours', action: 'logic.delay', params: { duration: 2, unit: 'hours' } } },
          { id: '3', type: 'action', position: { x: 0, y: 200 }, data: { label: 'Send Review Request', action: 'zalo.send_message', params: { zaloUserId: '{{trigger.payload.customer.zaloId}}', message: 'Hi {{trigger.payload.customer.name}}, thanks for visiting! Please rate us: https://ivyspa.com/review' } } }
        ],
        edges: [
          { id: 'e1-2', source: '1', target: '2' },
          { id: 'e2-3', source: '2', target: '3' }
        ]
      }
    },
    {
      name: 'Birthday Special',
      description: 'Send a discount code on customer birthday.',
      category: 'marketing',
      isPublic: true,
      definition: {
        nodes: [
          { id: '1', type: 'input', position: { x: 0, y: 0 }, data: { label: 'Customer Birthday' } },
          { id: '2', type: 'action', position: { x: 0, y: 100 }, data: { label: 'Generate Birthday Wish', action: 'ai.generate_content', params: { prompt: 'Write a short birthday wish for {{trigger.payload.name}} offering 20% off.', systemPrompt: 'You are a friendly spa manager.' } } },
          { id: '3', type: 'action', position: { x: 0, y: 200 }, data: { label: 'Send Zalo Message', action: 'zalo.send_message', params: { zaloUserId: '{{trigger.payload.zaloId}}', message: '{{steps.2.content}}' } } }
        ],
        edges: [
          { id: 'e1-2', source: '1', target: '2' },
          { id: 'e2-3', source: '2', target: '3' }
        ]
      }
    },

    // New templates from documentation
    {
      name: 'Deposit Chaser & Tattoo Healing',
      description: 'Automated deposit reminders and healing check-ins for tattoo services.',
      category: 'operational',
      isPublic: true,
      definition: {
        nodes: [
          { id: '1', type: 'input', position: { x: 0, y: 0 }, data: { label: 'Tattoo Booking Created' } },
          { id: '2', type: 'action', position: { x: 0, y: 100 }, data: { label: 'Send Payment Link', action: 'zalo.send_message', params: { zaloUserId: '{{trigger.payload.customer.zaloId}}', message: 'Your tattoo slot is reserved! Complete deposit here: [PAYMENT_LINK]' } } },
          { id: '3', type: 'action', position: { x: 0, y: 200 }, data: { label: 'Wait 2 Hours', action: 'logic.delay', params: { duration: 2, unit: 'hours' } } },
          { id: '4', type: 'condition', position: { x: 0, y: 300 }, data: { label: 'Deposit Paid?', action: 'logic.condition', params: { field: '{{trigger.payload.depositPaid}}', operator: 'equals', value: true } } },
          { id: '5', type: 'action', position: { x: -100, y: 400 }, data: { label: 'Send Design Form', action: 'zalo.send_message', params: { zaloUserId: '{{trigger.payload.customer.zaloId}}', message: 'Great! Please fill out your design consultation form: [FORM_LINK]' } } },
          { id: '6', type: 'action', position: { x: 100, y: 400 }, data: { label: 'Warning Message', action: 'zalo.send_message', params: { zaloUserId: '{{trigger.payload.customer.zaloId}}', message: 'Your slot will be released soon. Complete payment to secure it!' } } },
          { id: '7', type: 'action', position: { x: 0, y: 500 }, data: { label: 'Wait 30 Days (Healing)', action: 'logic.delay', params: { duration: 30, unit: 'days' } } },
          { id: '8', type: 'action', position: { x: 0, y: 600 }, data: { label: 'Healing Check-in', action: 'zalo.send_message', params: { zaloUserId: '{{trigger.payload.customer.zaloId}}', message: 'How is your tattoo healing? Send us a photo for our records!' } } }
        ],
        edges: [
          { id: 'e1-2', source: '1', target: '2' },
          { id: 'e2-3', source: '2', target: '3' },
          { id: 'e3-4', source: '3', target: '4' },
          { id: 'e4-5', source: '4', target: '5', sourceHandle: 'true' },
          { id: 'e4-6', source: '4', target: '6', sourceHandle: 'false' },
          { id: 'e5-7', source: '5', target: '7' },
          { id: 'e7-8', source: '7', target: '8' }
        ]
      }
    },

    {
      name: 'Pet Grooming Reminder Cycle',
      description: 'Automated grooming cycle reminders based on pet breed and last visit.',
      category: 'operational',
      isPublic: true,
      definition: {
        nodes: [
          { id: '1', type: 'input', position: { x: 0, y: 0 }, data: { label: 'Grooming Service Completed' } },
          { id: '2', type: 'action', position: { x: 0, y: 100 }, data: { label: 'Calculate Next Due Date', action: 'logic.code', params: { code: "const breed = input.petBreed;\nconst cycles = { poodle: 6, husky: 8, default: 8 };\nreturn { nextDue: cycles[breed] || cycles.default };" } } },
          { id: '3', type: 'action', position: { x: 0, y: 200 }, data: { label: 'Wait Until Reminder', action: 'logic.delay', params: { duration: '{{steps.2.output.nextDue}}', unit: 'weeks' } } },
          { id: '4', type: 'action', position: { x: 0, y: 300 }, data: { label: 'Send Reminder SMS', action: 'zalo.send_message', params: { zaloUserId: '{{trigger.payload.owner.zaloId}}', message: 'Hi {{trigger.payload.owner.name}}, {{trigger.payload.pet.name}} is probably looking scruffy! Book their spa day here.' } } }
        ],
        edges: [
          { id: 'e1-2', source: '1', target: '2' },
          { id: 'e2-3', source: '2', target: '3' },
          { id: 'e3-4', source: '3', target: '4' }
        ]
      }
    },

    {
      name: 'Package Expiry Rescue',
      description: 'Automated package expiration alerts and renewal campaigns.',
      category: 'marketing',
      isPublic: true,
      definition: {
        nodes: [
          { id: '1', type: 'input', position: { x: 0, y: 0 }, data: { label: 'Daily Package Check' } },
          { id: '2', type: 'condition', position: { x: 0, y: 100 }, data: { label: 'Sessions < 2 OR Expiry < 7 days?', action: 'logic.condition', params: { field: '{{trigger.payload.sessionsRemaining}}', operator: 'lt', value: 2 } } },
          { id: '3', type: 'action', position: { x: -100, y: 200 }, data: { label: 'Generate Renewal Message', action: 'ai.generate_content', params: { prompt: 'Write a motivating message encouraging {{trigger.payload.customerName}} to renew their {{trigger.payload.packageName}} to maintain progress.', tone: 'motivating' } } },
          { id: '4', type: 'action', position: { x: -100, y: 300 }, data: { label: 'Send ZNS', action: 'zalo.send_message', params: { zaloUserId: '{{trigger.payload.customer.zaloId}}', message: '{{steps.3.content}} Renew now: [LINK]' } } },
          { id: '5', type: 'action', position: { x: 100, y: 200 }, data: { label: 'Skip - Still Active', action: 'core.log', params: { message: 'Package still active for {{trigger.payload.customerName}}' } } }
        ],
        edges: [
          { id: 'e1-2', source: '1', target: '2' },
          { id: 'e2-3', source: '2', target: '3', sourceHandle: 'true' },
          { id: 'e3-4', source: '3', target: '4' },
          { id: 'e2-5', source: '2', target: '5', sourceHandle: 'false' }
        ]
      }
    },

    {
      name: 'Morning Briefing CEO Report',
      description: 'Automated daily business intelligence report for management.',
      category: 'analytics',
      isPublic: true,
      definition: {
        nodes: [
          { id: '1', type: 'input', position: { x: 0, y: 0 }, data: { label: 'Daily 8:00 AM Schedule' } },
          { id: '2', type: 'action', position: { x: 0, y: 100 }, data: { label: 'Fetch Yesterday Revenue', action: 'action.http.request', params: { method: 'GET', url: '/api/reports/daily?date=yesterday' } } },
          { id: '3', type: 'action', position: { x: 0, y: 200 }, data: { label: 'Fetch Staff Performance', action: 'action.http.request', params: { method: 'GET', url: '/api/reports/staff-performance?date=yesterday' } } },
          { id: '4', type: 'action', position: { x: 0, y: 300 }, data: { label: 'AI Analysis', action: 'ai.generate_content', params: { prompt: 'Analyze these metrics: Revenue: {{steps.2.response.revenue}}, Top Performer: {{steps.3.response.topStaff}}. Highlight trends and concerns.', format: 'email' } } },
          { id: '5', type: 'action', position: { x: 0, y: 400 }, data: { label: 'Send CEO Email', action: 'core.send_email', params: { to: 'ceo@ivyspa.com', subject: 'Daily Business Briefing', html: '{{steps.4.content}}' } } }
        ],
        edges: [
          { id: 'e1-2', source: '1', target: '2' },
          { id: 'e2-3', source: '2', target: '3' },
          { id: 'e3-4', source: '3', target: '4' },
          { id: 'e4-5', source: '4', target: '5' }
        ]
      }
    },

    {
      name: 'Customer Anniversary Celebration',
      description: 'Automated anniversary recognition and special offers.',
      category: 'marketing',
      isPublic: true,
      definition: {
        nodes: [
          { id: '1', type: 'input', position: { x: 0, y: 0 }, data: { label: 'Customer Anniversary' } },
          { id: '2', type: 'action', position: { x: 0, y: 100 }, data: { label: 'Generate Anniversary Message', action: 'ai.generate_content', params: { prompt: 'Write a warm anniversary message for {{trigger.payload.customerName}} celebrating {{trigger.payload.years}} years with us. Include a free add-on offer.', tone: 'warm' } } },
          { id: '3', type: 'action', position: { x: 0, y: 200 }, data: { label: 'Send Zalo Message', action: 'zalo.send_message', params: { zaloUserId: '{{trigger.payload.zaloId}}', message: '{{steps.2.content}}' } } },
          { id: '4', type: 'action', position: { x: 0, y: 300 }, data: { label: 'Create Anniversary Coupon', action: 'action.crm.add_tag', params: { customerId: '{{trigger.payload.customerId}}', tag: 'anniversary_customer' } } }
        ],
        edges: [
          { id: 'e1-2', source: '1', target: '2' },
          { id: 'e2-3', source: '2', target: '3' },
          { id: 'e3-4', source: '3', target: '4' }
        ]
      }
    },

    {
      name: 'Flash Sale: Rainy Day Special',
      description: 'Weather-triggered promotional campaigns.',
      category: 'marketing',
      isPublic: true,
      definition: {
        nodes: [
          { id: '1', type: 'input', position: { x: 0, y: 0 }, data: { label: 'Weather API Trigger' } },
          { id: '2', type: 'condition', position: { x: 0, y: 100 }, data: { label: 'Rain Forecast > 80%?', action: 'logic.condition', params: { field: '{{trigger.payload.rainProbability}}', operator: 'gt', value: 80 } } },
          { id: '3', type: 'action', position: { x: -100, y: 200 }, data: { label: 'Check Capacity', action: 'action.http.request', params: { method: 'GET', url: '/api/bookings/capacity?date=today' } } },
          { id: '4', type: 'condition', position: { x: -100, y: 300 }, data: { label: 'Occupancy < 50%?', action: 'logic.condition', params: { field: '{{steps.3.response.occupancy}}', operator: 'lt', value: 50 } } },
          { id: '5', type: 'action', position: { x: -200, y: 400 }, data: { label: 'Send Push Notification', action: 'action.notification.send_app_push', params: { title: 'Rainy Day Special!', message: 'Come relax! 20% off all massages today.', targetUsers: 'local' } } },
          { id: '6', type: 'action', position: { x: 100, y: 200 }, data: { label: 'Skip - Good Weather', action: 'core.log', params: { message: 'Weather is good, no promotion needed' } } }
        ],
        edges: [
          { id: 'e1-2', source: '1', target: '2' },
          { id: 'e2-3', source: '2', target: '3', sourceHandle: 'true' },
          { id: 'e3-4', source: '3', target: '4' },
          { id: 'e4-5', source: '4', target: '5', sourceHandle: 'true' },
          { id: 'e2-6', source: '2', target: '6', sourceHandle: 'false' }
        ]
      }
    },

    {
      name: 'Churn Prevention Flow',
      description: 'Proactive customer retention with personalized offers.',
      category: 'marketing',
      isPublic: true,
      definition: {
        nodes: [
          { id: '1', type: 'input', position: { x: 0, y: 0 }, data: { label: 'Customer Segment Changed' } },
          { id: '2', type: 'condition', position: { x: 0, y: 100 }, data: { label: 'Segment = At Risk?', action: 'logic.condition', params: { field: '{{trigger.payload.newSegment}}', operator: 'equals', value: 'at_risk_90_days' } } },
          { id: '3', type: 'action', position: { x: -100, y: 200 }, data: { label: 'Sync to Facebook Audience', action: 'action.ad_tech.sync_audience', params: { platform: 'facebook', audienceId: 'churn_prevention', action: 'add', customerId: '{{trigger.payload.customerId}}' } } },
          { id: '4', type: 'action', position: { x: -100, y: 300 }, data: { label: 'Wait 2 Hours', action: 'logic.delay', params: { duration: 2, unit: 'hours' } } },
          { id: '5', type: 'action', position: { x: -100, y: 400 }, data: { label: 'Send High-Value Offer', action: 'zalo.send_message', params: { zaloUserId: '{{trigger.payload.zaloId}}', message: 'We miss you! Exclusive offer: 30% off your next visit. Book now!' } } },
          { id: '6', type: 'action', position: { x: 100, y: 200 }, data: { label: 'Skip - Not At Risk', action: 'core.log', params: { message: 'Customer segment changed but not at risk' } } }
        ],
        edges: [
          { id: 'e1-2', source: '1', target: '2' },
          { id: 'e2-3', source: '2', target: '3', sourceHandle: 'true' },
          { id: 'e3-4', source: '3', target: '4' },
          { id: 'e4-5', source: '4', target: '5' },
          { id: 'e2-6', source: '2', target: '6', sourceHandle: 'false' }
        ]
      }
    },

    {
      name: 'TikTok Sentiment Watchdog',
      description: 'Automated social media monitoring and reputation management.',
      category: 'marketing',
      isPublic: true,
      definition: {
        nodes: [
          { id: '1', type: 'input', position: { x: 0, y: 0 }, data: { label: 'Every 4 Hours Schedule' } },
          { id: '2', type: 'action', position: { x: 0, y: 100 }, data: { label: 'Crawl TikTok Hashtag', action: 'action.scraper.crawl', params: { source: '#IvySpaReviews', limit: 10 } } },
          { id: '3', type: 'action', position: { x: 0, y: 200 }, data: { label: 'Analyze Sentiment', action: 'action.ai.analyze_sentiment', params: { text: '{{steps.2.content}}' } } },
          { id: '4', type: 'condition', position: { x: 0, y: 300 }, data: { label: 'Negative Sentiment?', action: 'logic.condition', params: { field: '{{steps.3.sentiment}}', operator: 'equals', value: 'negative' } } },
          { id: '5', type: 'action', position: { x: -100, y: 400 }, data: { label: 'Alert Branch Manager', action: 'action.notification.create', params: { title: 'Negative TikTok Review', message: 'Check hashtag #IvySpaReviews - negative sentiment detected', type: 'urgent', assigneeId: '{{branchManagerId}}' } } },
          { id: '6', type: 'action', position: { x: 100, y: 400 }, data: { label: 'Log Clean Scan', action: 'core.log', params: { message: 'TikTok sentiment scan completed - all positive' } } }
        ],
        edges: [
          { id: 'e1-2', source: '1', target: '2' },
          { id: 'e2-3', source: '2', target: '3' },
          { id: 'e3-4', source: '3', target: '4' },
          { id: 'e4-5', source: '4', target: '5', sourceHandle: 'true' },
          { id: 'e4-6', source: '4', target: '6', sourceHandle: 'false' }
        ]
      }
    },

    {
      name: 'Weekly Nail Trend Generator',
      description: 'AI-powered content generation for trend-based marketing.',
      category: 'marketing',
      isPublic: true,
      definition: {
        nodes: [
          { id: '1', type: 'input', position: { x: 0, y: 0 }, data: { label: 'Weekly Monday Schedule' } },
          { id: '2', type: 'action', position: { x: 0, y: 100 }, data: { label: 'Analyze Current Trends', action: 'action.scraper.crawl', params: { source: 'pinterest,nail_trends', limit: 20 } } },
          { id: '3', type: 'action', position: { x: 0, y: 200 }, data: { label: 'Generate Trend Concepts', action: 'action.ai.generate_image', params: { prompt: 'Create 4 innovative nail art designs inspired by: {{steps.2.trends}}', style: 'realistic' } } },
          { id: '4', type: 'action', position: { x: 0, y: 300 }, data: { label: 'Save to Gallery', action: 'action.media.upload', params: { images: '{{steps.3.images}}', category: 'nail_trends', tags: 'trending,ai_generated' } } },
          { id: '5', type: 'action', position: { x: 0, y: 400 }, data: { label: 'Create Staff Task', action: 'action.task.create', params: { title: 'Review New Nail Trends', description: 'Check the latest AI-generated nail designs in gallery', assigneeId: 'nail_technicians', dueDate: 'today' } } }
        ],
        edges: [
          { id: 'e1-2', source: '1', target: '2' },
          { id: 'e2-3', source: '2', target: '3' },
          { id: 'e3-4', source: '3', target: '4' },
          { id: 'e4-5', source: '4', target: '5' }
        ]
      }
    }
  ];

  for (const template of templates) {
    const existing = await payload.find({
      collection: 'workflow-templates',
      where: { name: { equals: template.name } },
    });

    if (existing.totalDocs === 0) {
      await payload.create({
        collection: 'workflow-templates',
        data: template as any,
      });
      console.log(`Seeded template: ${template.name}`);
    }
  }
};
