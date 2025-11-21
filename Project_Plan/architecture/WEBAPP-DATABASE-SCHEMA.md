# IVY Beauty & Spa - WebApp Database Schema

**Date:** November 17, 2025  
**Purpose:** Database design for PWA management system  
**Database:** PostgreSQL 14+ with multi-tenant architecture  
**Status:** Planning - Pending technical review

---

## 📋 EXECUTIVE SUMMARY

**Schema Overview:**
- **Tables:** 18 core tables + 5 junction tables = 23 total
- **Architecture:** Multi-tenant with branch-level data isolation
- **Compliance:** GDPR-ready with audit logging
- **Scale Target:** 5+ branches, 100+ staff, 10,000+ customers, 50,000+ bookings/year

**Key Design Principles:**
1. **Multi-tenancy:** All business data scoped to `branch_id`
2. **GDPR Compliance:** Soft deletes, audit trails, consent tracking
3. **Performance:** Proper indexing on foreign keys and frequently queried columns
4. **Scalability:** Partitioning strategy for large tables (bookings, audit_logs)
5. **Data Integrity:** Foreign key constraints, check constraints, NOT NULL where critical

---

## 🗄️ DATABASE SCHEMA (ER DIAGRAM)

### Entity Relationship Overview

```
┌─────────────────┐
│    BRANCHES     │ (Multi-branch master table)
└────────┬────────┘
         │ 1
         │
         │ *
         ├─────────┬─────────┬─────────┬─────────┬─────────┐
         │         │         │         │         │         │
         ▼         ▼         ▼         ▼         ▼         ▼
    ┌────────┐ ┌────────┐ ┌────────┐ ┌────────┐ ┌────────┐ ┌────────┐
    │ USERS  │ │SERVICES│ │PRODUCTS│ │CUSTOMERS│ │BOOKINGS│ │INVENTORY│
    └────────┘ └────────┘ └────────┘ └────────┘ └────────┘ └────────┘
         │                     │         │         │
         │                     │         │         │
         ▼                     ▼         ▼         ▼
    ┌────────┐         ┌────────────────────────────┐
    │ STAFF  │         │    TRANSACTIONS (POS)      │
    │SCHEDULE│         └────────────────────────────┘
    └────────┘                     │
         │                         │
         │                         ▼
         │                 ┌──────────────┐
         │                 │  INVOICES    │
         │                 └──────────────┘
         │
         ▼
    ┌─────────────────┐
    │ CONSENT_FORMS   │ (GDPR)
    │ AUDIT_LOGS      │ (GDPR)
    │ NOTIFICATIONS   │
    │ CAMPAIGNS       │
    │ GIFT_CARDS      │
    └─────────────────┘
```

---

## 📊 TABLE DEFINITIONS

### 1. BRANCHES (Multi-Branch Master)

**Purpose:** Store information about each physical branch/location  
**Tenant Scope:** Global (referenced by all tenant-scoped tables)

```sql
CREATE TABLE branches (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    code VARCHAR(50) UNIQUE NOT NULL, -- Branch code (e.g., 'HN01', 'HCM01')
    address TEXT NOT NULL,
    city VARCHAR(100) NOT NULL,
    postal_code VARCHAR(20),
    phone VARCHAR(20) NOT NULL,
    email VARCHAR(255) NOT NULL,
    opening_hours JSONB, -- {"monday": "08:00-20:00", "tuesday": "08:00-20:00", ...}
    timezone VARCHAR(50) DEFAULT 'Asia/Ho_Chi_Minh',
    is_active BOOLEAN DEFAULT TRUE,
    settings JSONB, -- Branch-specific settings (currency, tax rate, etc.)
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_branches_code ON branches(code);
CREATE INDEX idx_branches_is_active ON branches(is_active);
```

**Example Data:**
```json
{
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "name": "IVY Spa - Hoàn Kiếm",
    "code": "HN01",
    "address": "123 Tràng Tiền, Hoàn Kiếm, Hà Nội",
    "city": "Hà Nội",
    "phone": "024-1234-5678",
    "email": "hoankiem@ivybeautyandspa.ca",
    "opening_hours": {
        "monday": "08:00-20:00",
        "tuesday": "08:00-20:00",
        "wednesday": "08:00-20:00",
        "thursday": "08:00-20:00",
        "friday": "08:00-21:00",
        "saturday": "08:00-21:00",
        "sunday": "09:00-18:00"
    },
    "settings": {
        "currency": "VND",
        "vat_rate": 0.10,
        "allow_tips": true
    }
}
```

---

### 2. USERS (Authentication & Authorization)

**Purpose:** Staff/admin user accounts with role-based access control  
**Tenant Scope:** `branch_id` (staff assigned to specific branch)

```sql
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    branch_id UUID REFERENCES branches(id) ON DELETE CASCADE,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(255) NOT NULL,
    phone VARCHAR(20),
    role VARCHAR(50) NOT NULL, -- 'super_admin', 'branch_manager', 'receptionist', 'therapist', 'accountant'
    permissions JSONB, -- Granular permissions array
    profile_picture VARCHAR(255),
    is_active BOOLEAN DEFAULT TRUE,
    last_login TIMESTAMP WITH TIME ZONE,
    password_reset_token VARCHAR(255),
    password_reset_expires TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    deleted_at TIMESTAMP WITH TIME ZONE -- Soft delete for GDPR
);

CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_branch_id ON users(branch_id);
CREATE INDEX idx_users_role ON users(role);
CREATE INDEX idx_users_is_active ON users(is_active);
```

**Roles & Permissions:**
- `super_admin`: Full access across all branches
- `branch_manager`: Full access within assigned branch
- `receptionist`: Booking management, customer check-in/out, basic reports
- `therapist`: View schedule, complete treatments, view customer history
- `accountant`: Financial reports, invoice management, no customer data access

**GDPR Compliance:**
- `deleted_at`: Soft delete for audit trail
- Password reset tokens expire after 1 hour

---

### 3. STAFF (Extended User Profile for Therapists)

**Purpose:** Additional staff information (schedule, commission, certifications)  
**Tenant Scope:** `branch_id` (linked to users table)

```sql
CREATE TABLE staff (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    branch_id UUID REFERENCES branches(id) ON DELETE CASCADE,
    specializations TEXT[], -- Array of specializations (e.g., ['Facial', 'Massage', 'Laser'])
    certifications JSONB, -- [{"name": "Certificate Name", "issuer": "Issuer", "date": "2023-01-01", "file_url": "..."}]
    commission_rate DECIMAL(5,2), -- Commission percentage (e.g., 15.00 for 15%)
    qr_code VARCHAR(255), -- QR code for attendance check-in
    availability JSONB, -- Weekly schedule {"monday": ["08:00-12:00", "13:00-17:00"], ...}
    is_available_for_booking BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_staff_user_id ON staff(user_id);
CREATE INDEX idx_staff_branch_id ON staff(branch_id);
CREATE INDEX idx_staff_is_available ON staff(is_available_for_booking);
```

---

### 4. CUSTOMERS (CRM)

**Purpose:** Customer database with booking history and preferences  
**Tenant Scope:** Global (customer can visit any branch, but data isolated per GDPR)

```sql
CREATE TABLE customers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) UNIQUE,
    phone VARCHAR(20) UNIQUE NOT NULL, -- Primary identifier
    full_name VARCHAR(255) NOT NULL,
    date_of_birth DATE,
    gender VARCHAR(10), -- 'male', 'female', 'other', 'prefer_not_to_say'
    address TEXT,
    city VARCHAR(100),
    postal_code VARCHAR(20),
    preferred_branch_id UUID REFERENCES branches(id),
    preferred_language VARCHAR(10) DEFAULT 'vi', -- 'vi' or 'en'
    membership_level VARCHAR(50) DEFAULT 'silver', -- 'silver', 'gold', 'platinum'
    loyalty_points INT DEFAULT 0,
    allergies TEXT[], -- Array of allergies
    medical_notes TEXT, -- Encrypted field for sensitive health data
    skin_type VARCHAR(50), -- 'oily', 'dry', 'combination', 'sensitive', 'normal'
    marketing_consent BOOLEAN DEFAULT FALSE, -- GDPR opt-in
    sms_consent BOOLEAN DEFAULT FALSE,
    email_consent BOOLEAN DEFAULT FALSE,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    deleted_at TIMESTAMP WITH TIME ZONE -- GDPR soft delete
);

CREATE INDEX idx_customers_email ON customers(email);
CREATE INDEX idx_customers_phone ON customers(phone);
CREATE INDEX idx_customers_membership ON customers(membership_level);
CREATE INDEX idx_customers_preferred_branch ON customers(preferred_branch_id);
```

**GDPR Compliance:**
- `marketing_consent`, `sms_consent`, `email_consent`: Explicit opt-in (default FALSE)
- `medical_notes`: Should be encrypted at application level
- `deleted_at`: Soft delete (data anonymization occurs after 30 days)

---

### 5. SERVICES (Service Catalog)

**Purpose:** Service offerings (facial treatments, body treatments, etc.)  
**Tenant Scope:** Global (services can be offered at any branch with branch-specific pricing)

```sql
CREATE TABLE services (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    category_id UUID REFERENCES service_categories(id),
    name_vi VARCHAR(255) NOT NULL,
    name_en VARCHAR(255) NOT NULL,
    slug VARCHAR(255) UNIQUE NOT NULL,
    description_vi TEXT,
    description_en TEXT,
    duration_minutes INT NOT NULL, -- Treatment duration
    base_price DECIMAL(10,2) NOT NULL, -- Base price in VND
    vat_rate DECIMAL(5,2) DEFAULT 10.00, -- VAT percentage
    required_staff_count INT DEFAULT 1, -- Number of therapists required
    requires_consultation BOOLEAN DEFAULT FALSE,
    requires_consent_form BOOLEAN DEFAULT FALSE, -- Link to consent form
    consent_form_template_id UUID REFERENCES consent_form_templates(id),
    image_url VARCHAR(255),
    is_active BOOLEAN DEFAULT TRUE,
    display_order INT DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_services_category_id ON services(category_id);
CREATE INDEX idx_services_slug ON services(slug);
CREATE INDEX idx_services_is_active ON services(is_active);
```

---

### 6. SERVICE_CATEGORIES

**Purpose:** Service category taxonomy (Facial, Body, Medical Aesthetics, etc.)

```sql
CREATE TABLE service_categories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name_vi VARCHAR(255) NOT NULL,
    name_en VARCHAR(255) NOT NULL,
    slug VARCHAR(255) UNIQUE NOT NULL,
    description_vi TEXT,
    description_en TEXT,
    icon VARCHAR(100), -- Icon name for UI
    color VARCHAR(7), -- Hex color code (e.g., '#0ABAB5')
    display_order INT DEFAULT 0,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_service_categories_slug ON service_categories(slug);
```

---

### 7. SERVICE_BRANCH_PRICING (Branch-Specific Pricing)

**Purpose:** Override base pricing per branch  
**Tenant Scope:** `branch_id`

```sql
CREATE TABLE service_branch_pricing (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    service_id UUID REFERENCES services(id) ON DELETE CASCADE,
    branch_id UUID REFERENCES branches(id) ON DELETE CASCADE,
    price DECIMAL(10,2) NOT NULL, -- Branch-specific price
    is_available BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(service_id, branch_id)
);

CREATE INDEX idx_service_branch_pricing_service ON service_branch_pricing(service_id);
CREATE INDEX idx_service_branch_pricing_branch ON service_branch_pricing(branch_id);
```

---

### 8. BOOKINGS (Appointment Management)

**Purpose:** Customer appointments with service, staff, and time slot  
**Tenant Scope:** `branch_id`

```sql
CREATE TABLE bookings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    branch_id UUID REFERENCES branches(id) ON DELETE CASCADE,
    customer_id UUID REFERENCES customers(id) ON DELETE CASCADE,
    booking_date DATE NOT NULL,
    booking_time TIME NOT NULL,
    status VARCHAR(50) NOT NULL DEFAULT 'scheduled', 
    -- Status flow: 'scheduled' -> 'confirmed' -> 'arrived' -> 'in_progress' -> 'completed' -> 'paid'
    -- Or: 'scheduled' -> 'cancelled' or 'no_show'
    notes TEXT,
    source VARCHAR(50) DEFAULT 'website', -- 'website', 'phone', 'walk-in', 'facebook', 'google'
    confirmation_sent_at TIMESTAMP WITH TIME ZONE,
    reminder_sent_at TIMESTAMP WITH TIME ZONE,
    checked_in_at TIMESTAMP WITH TIME ZONE,
    checked_out_at TIMESTAMP WITH TIME ZONE,
    cancellation_reason TEXT,
    cancelled_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_bookings_branch_id ON bookings(branch_id);
CREATE INDEX idx_bookings_customer_id ON bookings(customer_id);
CREATE INDEX idx_bookings_date ON bookings(booking_date);
CREATE INDEX idx_bookings_status ON bookings(status);

-- Partitioning strategy (for scale):
-- Partition by booking_date (monthly partitions) when table exceeds 100k rows
```

---

### 9. BOOKING_SERVICES (Many-to-Many: Bookings ↔ Services)

**Purpose:** Link bookings to one or more services (multi-service bookings)

```sql
CREATE TABLE booking_services (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    booking_id UUID REFERENCES bookings(id) ON DELETE CASCADE,
    service_id UUID REFERENCES services(id) ON DELETE CASCADE,
    assigned_staff_id UUID REFERENCES staff(id), -- Therapist assigned
    quantity INT DEFAULT 1,
    unit_price DECIMAL(10,2) NOT NULL, -- Price at time of booking (locked)
    discount_amount DECIMAL(10,2) DEFAULT 0.00,
    total_price DECIMAL(10,2) NOT NULL, -- (unit_price - discount) * quantity
    started_at TIMESTAMP WITH TIME ZONE,
    completed_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(booking_id, service_id)
);

CREATE INDEX idx_booking_services_booking_id ON booking_services(booking_id);
CREATE INDEX idx_booking_services_service_id ON booking_services(service_id);
CREATE INDEX idx_booking_services_staff_id ON booking_services(assigned_staff_id);
```

---

### 10. PRODUCTS (Inventory Items)

**Purpose:** Products sold separately or used in treatments  
**Tenant Scope:** Global (inventory tracked per branch)

```sql
CREATE TABLE products (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    sku VARCHAR(100) UNIQUE NOT NULL,
    name_vi VARCHAR(255) NOT NULL,
    name_en VARCHAR(255) NOT NULL,
    category VARCHAR(100), -- 'retail', 'consumable', 'material'
    description_vi TEXT,
    description_en TEXT,
    unit_of_measure VARCHAR(50), -- 'piece', 'ml', 'g', 'box'
    retail_price DECIMAL(10,2), -- Selling price (NULL if not sold separately)
    cost_price DECIMAL(10,2), -- Purchase cost per unit
    vat_rate DECIMAL(5,2) DEFAULT 10.00,
    supplier_name VARCHAR(255),
    supplier_contact VARCHAR(255),
    low_stock_threshold INT DEFAULT 10,
    image_url VARCHAR(255),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_products_sku ON products(sku);
CREATE INDEX idx_products_category ON products(category);
```

---

### 11. INVENTORY (Branch-Level Stock)

**Purpose:** Track product stock levels per branch  
**Tenant Scope:** `branch_id`

```sql
CREATE TABLE inventory (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    branch_id UUID REFERENCES branches(id) ON DELETE CASCADE,
    product_id UUID REFERENCES products(id) ON DELETE CASCADE,
    quantity_on_hand INT NOT NULL DEFAULT 0,
    quantity_reserved INT NOT NULL DEFAULT 0, -- Reserved for bookings
    last_restock_date DATE,
    last_audit_date DATE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(branch_id, product_id)
);

CREATE INDEX idx_inventory_branch_id ON inventory(branch_id);
CREATE INDEX idx_inventory_product_id ON inventory(product_id);

-- Low stock alert trigger (check quantity_on_hand < products.low_stock_threshold)
```

---

### 12. BILL_OF_MATERIALS (Service → Products Mapping)

**Purpose:** Define which products/materials are consumed per service  
**Tenant Scope:** Global (applies to all branches)

```sql
CREATE TABLE bill_of_materials (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    service_id UUID REFERENCES services(id) ON DELETE CASCADE,
    product_id UUID REFERENCES products(id) ON DELETE CASCADE,
    quantity_per_service DECIMAL(10,2) NOT NULL, -- Quantity consumed per treatment
    is_optional BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(service_id, product_id)
);

CREATE INDEX idx_bom_service_id ON bill_of_materials(service_id);
CREATE INDEX idx_bom_product_id ON bill_of_materials(product_id);
```

**Example:**
```json
{
    "service_id": "melasma-treatment",
    "product_id": "vitamin-c-serum",
    "quantity_per_service": 5.0, // 5ml serum per treatment
    "is_optional": false
}
```

---

### 13. TRANSACTIONS (POS System)

**Purpose:** Payment transactions for bookings and retail purchases  
**Tenant Scope:** `branch_id`

```sql
CREATE TABLE transactions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    branch_id UUID REFERENCES branches(id) ON DELETE CASCADE,
    booking_id UUID REFERENCES bookings(id), -- NULL if retail-only transaction
    customer_id UUID REFERENCES customers(id),
    transaction_date TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    transaction_type VARCHAR(50) NOT NULL, -- 'booking_payment', 'retail_sale', 'deposit', 'refund'
    payment_method VARCHAR(50) NOT NULL, -- 'cash', 'card', 'vnpay', 'momo', 'bank_transfer'
    subtotal DECIMAL(10,2) NOT NULL,
    tax_amount DECIMAL(10,2) NOT NULL,
    tip_amount DECIMAL(10,2) DEFAULT 0.00, -- Tip/gratuity (separate from revenue)
    discount_amount DECIMAL(10,2) DEFAULT 0.00,
    total_amount DECIMAL(10,2) NOT NULL,
    payment_status VARCHAR(50) DEFAULT 'pending', -- 'pending', 'completed', 'failed', 'refunded'
    payment_gateway_reference VARCHAR(255), -- VNPay/MoMo transaction ID
    receipt_number VARCHAR(100) UNIQUE,
    processed_by_user_id UUID REFERENCES users(id), -- Receptionist who processed
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_transactions_branch_id ON transactions(branch_id);
CREATE INDEX idx_transactions_booking_id ON transactions(booking_id);
CREATE INDEX idx_transactions_customer_id ON transactions(customer_id);
CREATE INDEX idx_transactions_date ON transactions(transaction_date);
CREATE INDEX idx_transactions_payment_status ON transactions(payment_status);
```

---

### 14. TRANSACTION_ITEMS (Line Items for Transactions)

**Purpose:** Itemized breakdown of what was purchased in a transaction

```sql
CREATE TABLE transaction_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    transaction_id UUID REFERENCES transactions(id) ON DELETE CASCADE,
    item_type VARCHAR(50) NOT NULL, -- 'service', 'product', 'package', 'gift_card'
    item_id UUID NOT NULL, -- References services(id), products(id), etc.
    item_name VARCHAR(255) NOT NULL, -- Snapshot at time of purchase
    quantity INT DEFAULT 1,
    unit_price DECIMAL(10,2) NOT NULL,
    discount_amount DECIMAL(10,2) DEFAULT 0.00,
    tax_amount DECIMAL(10,2) NOT NULL,
    total_price DECIMAL(10,2) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_transaction_items_transaction_id ON transaction_items(transaction_id);
```

---

### 15. INVOICES (EU-Compliant Invoices)

**Purpose:** Generate formal invoices with VAT breakdown  
**Tenant Scope:** `branch_id`

```sql
CREATE TABLE invoices (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    branch_id UUID REFERENCES branches(id) ON DELETE CASCADE,
    transaction_id UUID REFERENCES transactions(id) ON DELETE CASCADE,
    invoice_number VARCHAR(100) UNIQUE NOT NULL, -- Sequential per branch (e.g., HN01-INV-0001)
    invoice_date DATE NOT NULL,
    customer_id UUID REFERENCES customers(id),
    customer_name VARCHAR(255) NOT NULL,
    customer_address TEXT,
    customer_tax_id VARCHAR(50), -- For business customers
    subtotal DECIMAL(10,2) NOT NULL,
    tax_breakdown JSONB, -- {"vat_10%": 50000, "vat_5%": 10000}
    total_tax DECIMAL(10,2) NOT NULL,
    tip_amount DECIMAL(10,2) DEFAULT 0.00, -- Separate line item
    grand_total DECIMAL(10,2) NOT NULL,
    invoice_pdf_url VARCHAR(255), -- Link to generated PDF
    is_sent BOOLEAN DEFAULT FALSE,
    sent_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_invoices_branch_id ON invoices(branch_id);
CREATE INDEX idx_invoices_transaction_id ON invoices(transaction_id);
CREATE INDEX idx_invoices_customer_id ON invoices(customer_id);
CREATE INDEX idx_invoices_date ON invoices(invoice_date);
```

---

### 16. CONSENT_FORM_TEMPLATES (Dynamic Form Builder)

**Purpose:** GDPR-compliant consent form templates with drag-drop fields

```sql
CREATE TABLE consent_form_templates (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    description TEXT,
    form_fields JSONB NOT NULL, -- Array of field definitions
    -- Example: [
    --   {"type": "text", "label": "Full Name", "required": true},
    --   {"type": "checkbox", "label": "I consent to treatment", "required": true},
    --   {"type": "signature", "label": "Signature", "required": true}
    -- ]
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_consent_templates_is_active ON consent_form_templates(is_active);
```

---

### 17. CONSENT_FORMS_SIGNED (Customer Consent Records)

**Purpose:** Store signed consent forms per booking  
**Tenant Scope:** `branch_id`  
**GDPR Compliance:** Critical table for legal compliance

```sql
CREATE TABLE consent_forms_signed (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    branch_id UUID REFERENCES branches(id) ON DELETE CASCADE,
    template_id UUID REFERENCES consent_form_templates(id),
    booking_id UUID REFERENCES bookings(id) ON DELETE CASCADE,
    customer_id UUID REFERENCES customers(id) ON DELETE CASCADE,
    service_id UUID REFERENCES services(id), -- Service this consent is for
    form_data JSONB NOT NULL, -- Customer-submitted data
    signature_data TEXT, -- Base64-encoded signature image or DocuSign ID
    signed_at TIMESTAMP WITH TIME ZONE NOT NULL,
    ip_address VARCHAR(45), -- IPv4 or IPv6
    user_agent TEXT, -- Browser info for audit
    pdf_url VARCHAR(255), -- Signed PDF stored securely (AWS S3 or equivalent)
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_consent_signed_branch_id ON consent_forms_signed(branch_id);
CREATE INDEX idx_consent_signed_booking_id ON consent_forms_signed(booking_id);
CREATE INDEX idx_consent_signed_customer_id ON consent_forms_signed(customer_id);
CREATE INDEX idx_consent_signed_service_id ON consent_forms_signed(service_id);
```

**GDPR Compliance:**
- Store IP address and user agent for legal audit trail
- Encrypt `signature_data` at application level
- Retain for 7 years minimum (medical records requirement)

---

### 18. AUDIT_LOGS (GDPR Audit Trail)

**Purpose:** Track all access and modifications to customer data  
**Tenant Scope:** Global  
**GDPR Compliance:** Required for "right to access" requests

```sql
CREATE TABLE audit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id),
    customer_id UUID REFERENCES customers(id), -- Customer whose data was accessed
    action VARCHAR(100) NOT NULL, -- 'view', 'create', 'update', 'delete', 'export'
    table_name VARCHAR(100) NOT NULL, -- Table affected
    record_id UUID, -- ID of the record affected
    old_values JSONB, -- Before state (for updates)
    new_values JSONB, -- After state (for updates)
    ip_address VARCHAR(45),
    user_agent TEXT,
    timestamp TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_audit_logs_user_id ON audit_logs(user_id);
CREATE INDEX idx_audit_logs_customer_id ON audit_logs(customer_id);
CREATE INDEX idx_audit_logs_timestamp ON audit_logs(timestamp);
CREATE INDEX idx_audit_logs_action ON audit_logs(action);

-- Partitioning: Monthly partitions when exceeds 500k rows
```

**Retention Policy:**
- Keep for 3 years minimum
- Automate archival to cold storage after 1 year

---

### 19. NOTIFICATIONS (SMS/Email/Push)

**Purpose:** Track automated and manual notifications  
**Tenant Scope:** `branch_id`

```sql
CREATE TABLE notifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    branch_id UUID REFERENCES branches(id) ON DELETE CASCADE,
    customer_id UUID REFERENCES customers(id) ON DELETE CASCADE,
    booking_id UUID REFERENCES bookings(id), -- NULL if not booking-related
    notification_type VARCHAR(50) NOT NULL, -- 'booking_confirmation', '24h_reminder', 'thank_you', 'missed_appointment', 'promotion'
    channel VARCHAR(50) NOT NULL, -- 'email', 'sms', 'push', 'in_app'
    recipient_email VARCHAR(255),
    recipient_phone VARCHAR(20),
    subject VARCHAR(255),
    body TEXT NOT NULL,
    status VARCHAR(50) DEFAULT 'pending', -- 'pending', 'sent', 'delivered', 'failed', 'bounced'
    sent_at TIMESTAMP WITH TIME ZONE,
    delivered_at TIMESTAMP WITH TIME ZONE,
    failed_reason TEXT,
    gateway_response JSONB, -- Response from Twilio/SendGrid
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_notifications_branch_id ON notifications(branch_id);
CREATE INDEX idx_notifications_customer_id ON notifications(customer_id);
CREATE INDEX idx_notifications_booking_id ON notifications(booking_id);
CREATE INDEX idx_notifications_status ON notifications(status);
CREATE INDEX idx_notifications_sent_at ON notifications(sent_at);
```

---

### 20. CAMPAIGNS (Marketing Campaigns)

**Purpose:** Manage coupon codes, gift cards, and promotional campaigns  
**Tenant Scope:** Global (can be branch-specific via settings)

```sql
CREATE TABLE campaigns (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    description TEXT,
    campaign_type VARCHAR(50) NOT NULL, -- 'coupon', 'gift_card', 'promotion', 'referral'
    code VARCHAR(100) UNIQUE, -- Coupon code (e.g., 'SUMMER2025')
    discount_type VARCHAR(50), -- 'percentage', 'fixed_amount', 'free_service'
    discount_value DECIMAL(10,2),
    min_purchase_amount DECIMAL(10,2), -- Minimum spend to qualify
    max_uses INT, -- NULL = unlimited
    uses_per_customer INT DEFAULT 1,
    applicable_services JSONB, -- Array of service IDs (NULL = all services)
    applicable_branches JSONB, -- Array of branch IDs (NULL = all branches)
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_campaigns_code ON campaigns(code);
CREATE INDEX idx_campaigns_dates ON campaigns(start_date, end_date);
CREATE INDEX idx_campaigns_is_active ON campaigns(is_active);
```

---

### 21. CAMPAIGN_USAGE (Track Redemptions)

**Purpose:** Track how many times each campaign code is used

```sql
CREATE TABLE campaign_usage (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    campaign_id UUID REFERENCES campaigns(id) ON DELETE CASCADE,
    customer_id UUID REFERENCES customers(id) ON DELETE CASCADE,
    transaction_id UUID REFERENCES transactions(id),
    used_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    discount_applied DECIMAL(10,2) NOT NULL
);

CREATE INDEX idx_campaign_usage_campaign_id ON campaign_usage(campaign_id);
CREATE INDEX idx_campaign_usage_customer_id ON campaign_usage(customer_id);
```

---

### 22. GIFT_CARDS

**Purpose:** Manage gift card issuance, balance, and redemption  
**Tenant Scope:** Global (can be used at any branch)

```sql
CREATE TABLE gift_cards (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    code VARCHAR(100) UNIQUE NOT NULL, -- Unique gift card code
    initial_balance DECIMAL(10,2) NOT NULL,
    current_balance DECIMAL(10,2) NOT NULL,
    purchaser_customer_id UUID REFERENCES customers(id), -- Who bought it
    recipient_name VARCHAR(255),
    recipient_email VARCHAR(255),
    recipient_phone VARCHAR(20),
    issued_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    expires_at TIMESTAMP WITH TIME ZONE, -- NULL = no expiration
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_gift_cards_code ON gift_cards(code);
CREATE INDEX idx_gift_cards_is_active ON gift_cards(is_active);
```

---

### 23. GIFT_CARD_TRANSACTIONS

**Purpose:** Track gift card redemptions

```sql
CREATE TABLE gift_card_transactions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    gift_card_id UUID REFERENCES gift_cards(id) ON DELETE CASCADE,
    transaction_id UUID REFERENCES transactions(id),
    amount_used DECIMAL(10,2) NOT NULL,
    balance_after DECIMAL(10,2) NOT NULL,
    used_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_gift_card_txn_gift_card_id ON gift_card_transactions(gift_card_id);
```

---

## 🔐 SECURITY & COMPLIANCE

### GDPR Compliance Checklist

- ✅ **Consent Tracking:** `customers.marketing_consent`, `customers.sms_consent`, `customers.email_consent` (default FALSE)
- ✅ **Audit Logging:** `audit_logs` table tracks all customer data access
- ✅ **Right to Be Forgotten:** Soft deletes (`deleted_at`) with 30-day anonymization window
- ✅ **Data Export:** Query all tables by `customer_id` for JSON/CSV export
- ✅ **Consent Forms:** `consent_forms_signed` table with IP, user agent, signature
- ✅ **Data Retention:** Audit logs (3 years), consent forms (7 years for medical records)

### Multi-Tenancy Isolation

**Row-Level Security (RLS) Policy Example (PostgreSQL):**
```sql
ALTER TABLE bookings ENABLE ROW LEVEL SECURITY;

CREATE POLICY branch_isolation ON bookings
    FOR ALL
    USING (
        branch_id = current_setting('app.current_branch_id')::UUID
        OR 
        current_user_role() = 'super_admin'
    );
```

**Application-Level Checks:**
- Every query scoped to `branch_id` from JWT token
- Super admins bypass branch isolation

### Encryption Requirements

**Encrypt at Application Level (Before Storage):**
- `customers.medical_notes` - AES-256 encryption
- `consent_forms_signed.signature_data` - AES-256 encryption
- `users.password_hash` - bcrypt with salt rounds ≥ 12

**Encrypt at Rest (Database Level):**
- PostgreSQL Transparent Data Encryption (TDE) for entire database
- AWS RDS encryption enabled

**Encrypt in Transit:**
- TLS 1.3 for all client-server connections
- Certificate pinning for mobile apps

---

## 📊 PERFORMANCE OPTIMIZATION

### Indexing Strategy

**Primary Indexes (Already Defined):**
- Foreign keys: All `branch_id`, `customer_id`, `service_id`, etc.
- Lookup fields: `email`, `phone`, `code`, `slug`
- Status fields: `is_active`, `payment_status`, `booking.status`
- Date fields: `booking_date`, `transaction_date`, `sent_at`

**Composite Indexes (Add for Common Queries):**
```sql
-- Booking availability lookup (most frequent query)
CREATE INDEX idx_bookings_branch_date_status 
    ON bookings(branch_id, booking_date, status);

-- Revenue reporting
CREATE INDEX idx_transactions_branch_date_status 
    ON transactions(branch_id, transaction_date, payment_status);

-- Customer booking history
CREATE INDEX idx_bookings_customer_status 
    ON bookings(customer_id, status);
```

### Partitioning Strategy

**Tables to Partition (When Exceeds Threshold):**

1. **`bookings`** - Partition by `booking_date` (monthly)
   - Threshold: 100,000 rows
   - Retention: Keep 24 months online, archive older data

2. **`audit_logs`** - Partition by `timestamp` (monthly)
   - Threshold: 500,000 rows
   - Retention: Keep 12 months online, archive older data

3. **`transactions`** - Partition by `transaction_date` (monthly)
   - Threshold: 100,000 rows
   - Retention: Keep 36 months online (tax requirement)

**Example Partitioning (PostgreSQL 10+):**
```sql
CREATE TABLE bookings_2025_01 PARTITION OF bookings
    FOR VALUES FROM ('2025-01-01') TO ('2025-02-01');

CREATE TABLE bookings_2025_02 PARTITION OF bookings
    FOR VALUES FROM ('2025-02-01') TO ('2025-03-01');
```

### Caching Strategy

**Redis Cache Layers:**
1. **User sessions** - TTL: 24 hours
2. **Service catalog** - TTL: 1 hour (invalidate on update)
3. **Branch settings** - TTL: 1 hour
4. **Staff availability** - TTL: 5 minutes (real-time booking)
5. **Dashboard KPIs** - TTL: 15 minutes

---

## 🚀 MIGRATION PLAN

### Phase 1: Foundation Tables (Month 1)
- `branches`
- `users`
- `staff`
- `customers`
- `service_categories`
- `services`

### Phase 2: Core Operations (Month 2)
- `bookings`
- `booking_services`
- `transactions`
- `transaction_items`
- `invoices`

### Phase 3: Inventory (Month 3)
- `products`
- `inventory`
- `bill_of_materials`
- `service_branch_pricing`

### Phase 4: Compliance (Month 4)
- `consent_form_templates`
- `consent_forms_signed`
- `audit_logs`

### Phase 5: Marketing (Month 5)
- `campaigns`
- `campaign_usage`
- `gift_cards`
- `gift_card_transactions`
- `notifications`

---

## 📚 RELATED DOCUMENTATION

- **WebApp Feature List:** `Project_Plan/features/Webapp-feature-list.csv`
- **TR Spa Reference Analysis:** `Project_Plan/references/TR-SPA-WEBAPP-REFERENCE-ANALYSIS.md`
- **API Specification:** `WEBAPP-API-SPEC.md` (to be created)
- **PWA Architecture:** `WEBAPP-PWA-ARCHITECTURE.md` (to be created)
- **Roadmap:** `ROADMAP.md` (Section: WebApp v0.1.0 - v0.7.0)

---

**Last Updated:** November 17, 2025  
**Next Review:** December 1, 2025  
**Status:** ⏳ Planning - Pending technical review and approval  
**Database Expert Reviewer:** TBD
