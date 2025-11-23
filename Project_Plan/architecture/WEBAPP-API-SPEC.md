# kIVY Beauty & Spa - WebApp API Specification

**Date:** November 17, 2025
**Purpose:** RESTful API specification for PWA management system
**Base URL:** `https://api.ivybeautyandspa.ca/v1`
**Authentication:** JWT Bearer Token
**Status:** Planning - Pending implementation

---

## 📋 API OVERVIEW

**API Design Principles:**

- RESTful architecture with resource-based URLs
- JSON request/response bodies
- JWT authentication with refresh tokens
- Multi-tenant isolation via branch context
- Versioned endpoints (`/v1`, `/v2`)
- Comprehensive error handling
- Rate limiting per user role
- CORS enabled for webapp.ivybeautyandspa.ca

**Base Response Format:**

```json
{
    "success": true,
    "data": { /* resource data */ },
    "meta": {
        "timestamp": "2025-11-17T10:30:00Z",
        "version": "1.0.0",
        "requestId": "uuid-here"
    }
}
```

**Error Response Format:**

```json
{
    "success": false,
    "error": {
        "code": "VALIDATION_ERROR",
        "message": "Invalid input data",
        "details": [
            {
                "field": "email",
                "message": "Email is required"
            }
        ]
    },
    "meta": {
        "timestamp": "2025-11-17T10:30:00Z",
        "requestId": "uuid-here"
    }
}
```

---

## 🔐 AUTHENTICATION ENDPOINTS

### POST /auth/register

**Description:** Register new staff user (admin only)

**Request:**

```json
{
    "email": "staff@ivybeautyandspa.ca",
    "password": "SecurePass123!",
    "full_name": "Nguyễn Văn A",
    "phone": "0901234567",
    "role": "receptionist",
    "branch_id": "550e8400-e29b-41d4-a716-446655440000"
}
```

**Response:** `201 Created`

```json
{
    "success": true,
    "data": {
        "user_id": "uuid",
        "email": "staff@ivybeautyandspa.ca",
        "full_name": "Nguyễn Văn A",
        "role": "receptionist",
        "branch_id": "uuid"
    }
}
```

---

### POST /auth/login

**Description:** Authenticate user and receive JWT tokens

**Request:**

```json
{
    "email": "staff@ivybeautyandspa.ca",
    "password": "SecurePass123!"
}
```

**Response:** `200 OK`

```json
{
    "success": true,
    "data": {
        "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
        "refresh_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
        "expires_in": 3600,
        "token_type": "Bearer",
        "user": {
            "id": "uuid",
            "email": "staff@ivybeautyandspa.ca",
            "full_name": "Nguyễn Văn A",
            "role": "receptionist",
            "branch_id": "uuid",
            "permissions": ["booking.create", "booking.read", "customer.read"]
        }
    }
}
```

**JWT Payload:**

```json
{
    "sub": "user-uuid",
    "email": "staff@ivybeautyandspa.ca",
    "role": "receptionist",
    "branch_id": "branch-uuid",
    "permissions": ["booking.create", "booking.read"],
    "iat": 1700217600,
    "exp": 1700221200
}
```

---

### POST /auth/refresh

**Description:** Refresh access token using refresh token

**Request:**

```json
{
    "refresh_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Response:** `200 OK`

```json
{
    "success": true,
    "data": {
        "access_token": "new-access-token",
        "expires_in": 3600
    }
}
```

---

### POST /auth/logout

**Description:** Invalidate refresh token

**Headers:**

```
Authorization: Bearer {access_token}
```

**Response:** `204 No Content`

---

### POST /auth/forgot-password

**Description:** Request password reset email

**Request:**

```json
{
    "email": "staff@ivybeautyandspa.ca"
}
```

**Response:** `200 OK`

```json
{
    "success": true,
    "data": {
        "message": "Password reset email sent"
    }
}
```

---

### POST /auth/reset-password

**Description:** Reset password with token from email

**Request:**

```json
{
    "token": "reset-token-from-email",
    "new_password": "NewSecurePass123!"
}
```

**Response:** `200 OK`

---

## 🏢 BRANCH ENDPOINTS

### GET /branches

**Description:** List all branches (super admin) or assigned branch

**Headers:**

```
Authorization: Bearer {access_token}
```

**Query Parameters:**

- `is_active` (boolean): Filter by active status
- `page` (int): Page number (default: 1)
- `per_page` (int): Items per page (default: 20, max: 100)

**Response:** `200 OK`

```json
{
    "success": true,
    "data": [
        {
            "id": "uuid",
            "name": "IVY Spa - Hoàn Kiếm",
            "code": "HN01",
            "address": "123 Tràng Tiền, Hoàn Kiếm, Hà Nội",
            "phone": "024-1234-5678",
            "email": "hoankiem@ivybeautyandspa.ca",
            "opening_hours": { /* ... */ },
            "is_active": true
        }
    ],
    "meta": {
        "current_page": 1,
        "per_page": 20,
        "total": 5,
        "total_pages": 1
    }
}
```

---

### GET /branches/:id

**Description:** Get branch details

**Response:** `200 OK`

```json
{
    "success": true,
    "data": {
        "id": "uuid",
        "name": "IVY Spa - Hoàn Kiếm",
        "code": "HN01",
        "address": "123 Tràng Tiền, Hoàn Kiếm, Hà Nội",
        "city": "Hà Nội",
        "phone": "024-1234-5678",
        "email": "hoankiem@ivybeautyandspa.ca",
        "opening_hours": {
            "monday": "08:00-20:00",
            "tuesday": "08:00-20:00"
        },
        "settings": {
            "currency": "VND",
            "vat_rate": 0.10
        },
        "is_active": true
    }
}
```

---

### PUT /branches/:id

**Description:** Update branch details (admin only)

**Request:**

```json
{
    "name": "IVY Spa - Hoàn Kiếm Updated",
    "phone": "024-9999-8888",
    "opening_hours": {
        "monday": "08:00-21:00"
    }
}
```

**Response:** `200 OK`

---

## 👥 CUSTOMER ENDPOINTS

### GET /customers

**Description:** List customers with search and filter

**Query Parameters:**

- `search` (string): Search by name, phone, email
- `membership_level` (string): Filter by membership
- `branch_id` (uuid): Filter by preferred branch
- `page` (int), `per_page` (int)

**Response:** `200 OK`

```json
{
    "success": true,
    "data": [
        {
            "id": "uuid",
            "full_name": "Trần Thị B",
            "phone": "0912345678",
            "email": "customer@example.com",
            "membership_level": "gold",
            "loyalty_points": 1500,
            "total_bookings": 12,
            "last_visit": "2025-11-15"
        }
    ],
    "meta": { /* pagination */ }
}
```

---

### GET /customers/:id

**Description:** Get customer profile with full history

**Response:** `200 OK`

```json
{
    "success": true,
    "data": {
        "id": "uuid",
        "full_name": "Trần Thị B",
        "phone": "0912345678",
        "email": "customer@example.com",
        "date_of_birth": "1990-05-15",
        "gender": "female",
        "membership_level": "gold",
        "loyalty_points": 1500,
        "allergies": ["latex"],
        "skin_type": "combination",
        "marketing_consent": true,
        "booking_history": [
            {
                "booking_id": "uuid",
                "date": "2025-11-15",
                "services": ["Facial Treatment"],
                "total_amount": 500000
            }
        ],
        "total_spent": 6000000,
        "total_bookings": 12
    }
}
```

---

### POST /customers

**Description:** Create new customer

**Request:**

```json
{
    "full_name": "Nguyễn Văn C",
    "phone": "0923456789",
    "email": "customer2@example.com",
    "date_of_birth": "1995-08-20",
    "gender": "male",
    "address": "456 Street, District, City",
    "marketing_consent": false,
    "sms_consent": true,
    "email_consent": false
}
```

**Response:** `201 Created`

---

### PUT /customers/:id

**Description:** Update customer profile

**Request:** (partial update)

```json
{
    "email": "newemail@example.com",
    "allergies": ["latex", "nickel"],
    "skin_type": "sensitive"
}
```

**Response:** `200 OK`

---

### DELETE /customers/:id

**Description:** Soft delete customer (GDPR)

**Response:** `204 No Content`

---

### POST /customers/:id/export

**Description:** Export customer data (GDPR right to access)

**Response:** `200 OK`

```json
{
    "success": true,
    "data": {
        "export_url": "https://exports.ivybeautyandspa.ca/customer-uuid.json",
        "expires_at": "2025-11-18T10:30:00Z"
    }
}
```

---

## 📅 BOOKING ENDPOINTS

### GET /bookings

**Description:** List bookings with filters

**Query Parameters:**

- `branch_id` (uuid): Filter by branch
- `status` (string): Filter by status (`scheduled`, `confirmed`, `completed`, `cancelled`)
- `date_from` (date): Start date (YYYY-MM-DD)
- `date_to` (date): End date
- `customer_id` (uuid): Filter by customer
- `staff_id` (uuid): Filter by assigned therapist
- `page`, `per_page`

**Response:** `200 OK`

```json
{
    "success": true,
    "data": [
        {
            "id": "uuid",
            "booking_number": "BK-20251117-0001",
            "customer": {
                "id": "uuid",
                "full_name": "Trần Thị B",
                "phone": "0912345678"
            },
            "branch": {
                "id": "uuid",
                "name": "IVY Spa - Hoàn Kiếm"
            },
            "booking_date": "2025-11-20",
            "booking_time": "14:00:00",
            "services": [
                {
                    "id": "uuid",
                    "name": "Facial Treatment",
                    "duration_minutes": 60,
                    "assigned_staff": {
                        "id": "uuid",
                        "full_name": "Nguyễn Văn A"
                    }
                }
            ],
            "status": "confirmed",
            "total_amount": 500000,
            "source": "website"
        }
    ],
    "meta": { /* pagination */ }
}
```

---

### GET /bookings/:id

**Description:** Get booking details

**Response:** `200 OK`

---

### POST /bookings

**Description:** Create new booking

**Request:**

```json
{
    "branch_id": "uuid",
    "customer_id": "uuid",
    "booking_date": "2025-11-25",
    "booking_time": "10:00:00",
    "services": [
        {
            "service_id": "uuid",
            "assigned_staff_id": "uuid"
        }
    ],
    "notes": "Customer prefers female therapist",
    "source": "phone"
}
```

**Response:** `201 Created`

---

### PUT /bookings/:id

**Description:** Update booking (reschedule, change services)

**Request:**

```json
{
    "booking_date": "2025-11-26",
    "booking_time": "15:00:00",
    "notes": "Rescheduled by customer request"
}
```

**Response:** `200 OK`

---

### POST /bookings/:id/check-in

**Description:** Check-in customer (QR code scan or manual)

**Request:**

```json
{
    "qr_code": "customer-qr-code-here"
}
```

**Response:** `200 OK`

```json
{
    "success": true,
    "data": {
        "booking_id": "uuid",
        "status": "arrived",
        "checked_in_at": "2025-11-20T14:05:00Z"
    }
}
```

---

### POST /bookings/:id/check-out

**Description:** Complete booking and proceed to payment

**Response:** `200 OK`

```json
{
    "success": true,
    "data": {
        "booking_id": "uuid",
        "status": "completed",
        "checked_out_at": "2025-11-20T15:10:00Z",
        "total_amount": 500000,
        "payment_required": true
    }
}
```

---

### POST /bookings/:id/cancel

**Description:** Cancel booking

**Request:**

```json
{
    "cancellation_reason": "Customer requested"
}
```

**Response:** `200 OK`

---

### GET /bookings/availability

**Description:** Check staff availability for booking

**Query Parameters:**

- `branch_id` (uuid): Required
- `service_ids` (array): Service IDs (comma-separated)
- `date` (date): Booking date
- `staff_id` (uuid): Optional - check specific staff

**Response:** `200 OK`

```json
{
    "success": true,
    "data": {
        "date": "2025-11-25",
        "available_slots": [
            {
                "time": "09:00:00",
                "available_staff": [
                    {
                        "staff_id": "uuid",
                        "full_name": "Nguyễn Văn A",
                        "specializations": ["Facial", "Laser"]
                    }
                ]
            },
            {
                "time": "10:00:00",
                "available_staff": [ /* ... */ ]
            }
        ]
    }
}
```

---

## 🛒 SERVICE ENDPOINTS

### GET /services

**Description:** List services with filters

**Query Parameters:**

- `category_id` (uuid): Filter by category
- `branch_id` (uuid): Get branch-specific pricing
- `search` (string): Search by name
- `is_active` (boolean)

**Response:** `200 OK`

```json
{
    "success": true,
    "data": [
        {
            "id": "uuid",
            "name_vi": "Trị nám tàn nhang",
            "name_en": "Melasma Treatment",
            "category": {
                "id": "uuid",
                "name_vi": "Chăm sóc da mặt",
                "name_en": "Facial Care"
            },
            "duration_minutes": 60,
            "base_price": 800000,
            "branch_pricing": {
                "branch_id": "uuid",
                "price": 750000
            },
            "image_url": "https://cdn.ivybeautyandspa.ca/services/melasma.jpg",
            "requires_consultation": true
        }
    ]
}
```

---

### GET /services/:id

**Description:** Get service details

**Response:** `200 OK`

---

### POST /services (Admin)

**Description:** Create new service

**Request:**

```json
{
    "category_id": "uuid",
    "name_vi": "Dịch vụ mới",
    "name_en": "New Service",
    "description_vi": "Mô tả dịch vụ",
    "description_en": "Service description",
    "duration_minutes": 90,
    "base_price": 1000000,
    "vat_rate": 10.00,
    "requires_consultation": true,
    "requires_consent_form": true
}
```

**Response:** `201 Created`

---

## 💳 TRANSACTION ENDPOINTS

### GET /transactions

**Description:** List transactions (sales records)

**Query Parameters:**

- `branch_id` (uuid)
- `date_from`, `date_to` (date)
- `payment_status` (string)
- `payment_method` (string)

**Response:** `200 OK`

```json
{
    "success": true,
    "data": [
        {
            "id": "uuid",
            "receipt_number": "RCP-20251117-0001",
            "branch": { "id": "uuid", "name": "IVY Spa - Hoàn Kiếm" },
            "customer": { "id": "uuid", "full_name": "Trần Thị B" },
            "transaction_date": "2025-11-17T15:30:00Z",
            "payment_method": "vnpay",
            "subtotal": 800000,
            "tax_amount": 80000,
            "tip_amount": 50000,
            "total_amount": 930000,
            "payment_status": "completed"
        }
    ]
}
```

---

### POST /transactions

**Description:** Create POS transaction

**Request:**

```json
{
    "branch_id": "uuid",
    "booking_id": "uuid",
    "customer_id": "uuid",
    "transaction_type": "booking_payment",
    "payment_method": "vnpay",
    "items": [
        {
            "item_type": "service",
            "item_id": "service-uuid",
            "quantity": 1,
            "unit_price": 800000
        }
    ],
    "tip_amount": 50000,
    "discount_amount": 0
}
```

**Response:** `201 Created`

```json
{
    "success": true,
    "data": {
        "transaction_id": "uuid",
        "receipt_number": "RCP-20251117-0001",
        "total_amount": 930000,
        "payment_status": "pending",
        "payment_url": "https://vnpay.vn/payment/xyz" // If online payment
    }
}
```

---

### POST /transactions/:id/refund

**Description:** Process refund

**Request:**

```json
{
    "refund_amount": 500000,
    "reason": "Service cancelled by customer"
}
```

**Response:** `200 OK`

---

## 📊 REPORTING ENDPOINTS

### GET /reports/dashboard

**Description:** Get KPI dashboard data

**Query Parameters:**

- `branch_id` (uuid): Optional (super admin can see all)
- `date_from`, `date_to` (date): Date range

**Response:** `200 OK`

```json
{
    "success": true,
    "data": {
        "period": {
            "from": "2025-11-01",
            "to": "2025-11-17"
        },
        "kpis": {
            "total_revenue": 45000000,
            "total_bookings": 180,
            "completed_bookings": 165,
            "cancelled_bookings": 5,
            "no_show_bookings": 10,
            "new_customers": 25,
            "returning_customers": 140,
            "average_transaction_value": 272727,
            "occupancy_rate": 78.5
        },
        "revenue_by_service_category": [
            {
                "category": "Facial Care",
                "revenue": 18000000,
                "percentage": 40
            }
        ],
        "top_services": [
            {
                "service_id": "uuid",
                "name": "Trị nám tàn nhang",
                "bookings_count": 45,
                "revenue": 6750000
            }
        ],
        "top_staff": [
            {
                "staff_id": "uuid",
                "full_name": "Nguyễn Văn A",
                "bookings_count": 32,
                "revenue_generated": 4800000,
                "commission_earned": 720000
            }
        ]
    }
}
```

---

### GET /reports/revenue

**Description:** Detailed revenue report

**Query Parameters:**

- `branch_id`, `date_from`, `date_to`
- `group_by` (string): `day`, `week`, `month`, `service`, `staff`, `payment_method`

**Response:** `200 OK`

```json
{
    "success": true,
    "data": {
        "total_revenue": 45000000,
        "breakdown": [
            {
                "date": "2025-11-17",
                "revenue": 2500000,
                "transactions_count": 12
            }
        ],
        "export_url": "https://exports.ivybeautyandspa.ca/revenue-report.csv"
    }
}
```

---

### GET /reports/inventory

**Description:** Inventory status report

**Response:** `200 OK`

```json
{
    "success": true,
    "data": {
        "low_stock_items": [
            {
                "product_id": "uuid",
                "name": "Vitamin C Serum",
                "quantity_on_hand": 5,
                "low_stock_threshold": 10,
                "branch": "IVY Spa - Hoàn Kiếm"
            }
        ],
        "stock_value": 25000000
    }
}
```

---

## 📝 CONSENT FORM ENDPOINTS

### GET /consent-forms/templates

**Description:** List consent form templates

**Response:** `200 OK`

```json
{
    "success": true,
    "data": [
        {
            "id": "uuid",
            "name": "Laser Treatment Consent",
            "form_fields": [
                {
                    "type": "text",
                    "label": "Full Name",
                    "required": true
                },
                {
                    "type": "checkbox",
                    "label": "I consent to laser treatment",
                    "required": true
                },
                {
                    "type": "signature",
                    "label": "Signature",
                    "required": true
                }
            ]
        }
    ]
}
```

---

### POST /consent-forms/sign

**Description:** Submit signed consent form

**Request:**

```json
{
    "template_id": "uuid",
    "booking_id": "uuid",
    "customer_id": "uuid",
    "service_id": "uuid",
    "form_data": {
        "full_name": "Trần Thị B",
        "consent_checkbox": true
    },
    "signature_data": "data:image/png;base64,iVBORw0KGgoAAAANS..."
}
```

**Response:** `201 Created`

```json
{
    "success": true,
    "data": {
        "consent_form_id": "uuid",
        "pdf_url": "https://secure.ivybeautyandspa.ca/consent-forms/uuid.pdf",
        "signed_at": "2025-11-17T15:45:00Z"
    }
}
```

---

## 🔔 NOTIFICATION ENDPOINTS

### GET /notifications

**Description:** List sent notifications

**Response:** `200 OK`

---

### POST /notifications/send

**Description:** Send manual notification

**Request:**

```json
{
    "customer_id": "uuid",
    "notification_type": "promotion",
    "channel": "sms",
    "subject": "Black Friday Sale",
    "body": "Get 30% off on all services this Friday!"
}
```

**Response:** `201 Created`

---

## 📦 INVENTORY ENDPOINTS

### GET /inventory

**Description:** List inventory items per branch

**Query Parameters:**

- `branch_id` (uuid)
- `product_id` (uuid)
- `low_stock_only` (boolean)

**Response:** `200 OK`

---

### POST /inventory/adjust

**Description:** Adjust inventory (restock, usage, audit)

**Request:**

```json
{
    "branch_id": "uuid",
    "product_id": "uuid",
    "adjustment_type": "restock", // "restock", "usage", "audit", "transfer"
    "quantity": 50,
    "notes": "Monthly restock from supplier"
}
```

**Response:** `200 OK`

---

## 🎁 CAMPAIGN ENDPOINTS

### GET /campaigns

**Description:** List active campaigns

**Response:** `200 OK`

---

### POST /campaigns/:id/apply

**Description:** Apply coupon code to transaction

**Request:**

```json
{
    "code": "SUMMER2025",
    "transaction_id": "uuid"
}
```

**Response:** `200 OK`

```json
{
    "success": true,
    "data": {
        "discount_applied": 150000,
        "new_total": 750000
    }
}
```

---

## ❌ ERROR CODES

| Code                      | HTTP Status | Description              |
| ------------------------- | ----------- | ------------------------ |
| `VALIDATION_ERROR`      | 400         | Invalid request data     |
| `UNAUTHORIZED`          | 401         | Missing or invalid token |
| `FORBIDDEN`             | 403         | Insufficient permissions |
| `NOT_FOUND`             | 404         | Resource not found       |
| `CONFLICT`              | 409         | Resource already exists  |
| `RATE_LIMIT_EXCEEDED`   | 429         | Too many requests        |
| `INTERNAL_SERVER_ERROR` | 500         | Server error             |
| `SERVICE_UNAVAILABLE`   | 503         | Maintenance mode         |

**Example Error Response:**

```json
{
    "success": false,
    "error": {
        "code": "VALIDATION_ERROR",
        "message": "Booking time slot not available",
        "details": [
            {
                "field": "booking_time",
                "message": "The selected time slot is already booked"
            }
        ]
    }
}
```

---

## 🔒 RATE LIMITING

**Limits per Role:**

- `super_admin`: 1000 requests/hour
- `branch_manager`: 500 requests/hour
- `receptionist`: 300 requests/hour
- `therapist`: 100 requests/hour
- `customer` (public API): 60 requests/hour

**Headers:**

```
X-RateLimit-Limit: 300
X-RateLimit-Remaining: 285
X-RateLimit-Reset: 1700221200
```

---

## 📚 RELATED DOCUMENTATION

- **Database Schema:** `WEBAPP-DATABASE-SCHEMA.md`
- **PWA Architecture:** `WEBAPP-PWA-ARCHITECTURE.md`
- **WebApp Features:** `Project_Plan/features/Webapp-feature-list.csv`
- **TR Spa Reference:** `Project_Plan/references/TR-SPA-WEBAPP-REFERENCE-ANALYSIS.md`

---

**Last Updated:** November 17, 2025
**API Version:** v1.0.0
**Status:** Planning - Pending implementation
**Next Steps:** API implementation Phase 1 (Authentication + Bookings)
