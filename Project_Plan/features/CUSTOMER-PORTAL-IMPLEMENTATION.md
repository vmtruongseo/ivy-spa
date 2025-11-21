# 🔐 Customer Portal - Complete Implementation Checklist

**Version:** 2.2.0  
**Status:** Planned  
**Priority:** P1 (High)  
**Target:** Q2 2026 (May-June 2026)  
**Estimated Effort:** 8-10 weeks

---

## 📋 TABLE OF CONTENTS

1. [Overview](#overview)
2. [Phase 1: Authentication System (Week 1-2)](#phase-1-authentication-system)
3. [Phase 2: Customer Dashboard (Week 3-4)](#phase-2-customer-dashboard)
4. [Phase 3: Appointments & Orders (Week 5-6)](#phase-3-appointments--orders)
5. [Phase 4: Loyalty & Rewards (Week 7-8)](#phase-4-loyalty--rewards)
6. [Phase 5: Advanced Features (Week 9-10)](#phase-5-advanced-features)
7. [Technical Architecture](#technical-architecture)
8. [Security Requirements](#security-requirements)
9. [Testing Strategy](#testing-strategy)

---

## 🎯 OVERVIEW

### Business Goals
- **Reduce phone bookings by 40%** through self-service portal
- **Increase customer retention by 25%** via loyalty program
- **Improve data accuracy** by letting customers manage their own profiles
- **Enable 24/7 booking** without staff intervention

### Success Metrics
- [ ] 60% of customers create accounts within 3 months
- [ ] 70% of bookings come through portal (vs phone/walk-in)
- [ ] Average session duration: 5-8 minutes
- [ ] Customer satisfaction score: >4.5/5 stars

### User Personas
1. **Sarah** - Busy professional, books monthly facials, values convenience
2. **Michael** - First-time customer, needs guided experience
3. **Linda** - Loyalty member, tracks points and rewards
4. **David** - Buys products online, wants order tracking

---

## 🔐 PHASE 1: AUTHENTICATION SYSTEM (Week 1-2)

**Priority:** P0 (Must Have)  
**Estimated Effort:** 2 weeks

### 1.1 Login Page (`login.html`)

**File Location:** `Website/login.html`

#### ✅ Features Checklist

- [ ] **UI Components**
  - [ ] Tiffany & Co design compliance (85% white, minimal borders)
  - [ ] Email input field (with validation icon)
  - [ ] Password input field (with show/hide toggle)
  - [ ] "Remember Me" checkbox
  - [ ] "Forgot Password?" link
  - [ ] Primary CTA button "Đăng Nhập / Login"
  - [ ] Social login buttons (Google, Facebook)
  - [ ] "Don't have an account? Register" link
  - [ ] Language switcher (VI/EN)
  - [ ] Loading spinner during authentication

- [ ] **Functionality**
  - [ ] Form validation (real-time)
  - [ ] Email format check
  - [ ] Password minimum length (8 chars)
  - [ ] Firebase Authentication integration
  - [ ] Session persistence (Remember Me)
  - [ ] Error handling (wrong password, account not found)
  - [ ] Rate limiting (max 5 attempts per 15 minutes)
  - [ ] Redirect to `my-account.html` on success
  - [ ] Redirect to previous page if coming from booking flow

- [ ] **Accessibility**
  - [ ] ARIA labels for screen readers
  - [ ] Keyboard navigation support
  - [ ] Focus management
  - [ ] High contrast mode support

#### 📝 Code Structure

```html
<!-- login.html -->
<body>
  <div id="header"></div>
  
  <main class="auth-page">
    <div class="auth-container">
      <!-- Left: Hero Image -->
      <div class="auth-hero">
        <img src="assets/images/auth/login-hero.jpg" alt="IVY Spa">
        <div class="hero-overlay">
          <h2>Welcome Back</h2>
          <p>Experience luxury skincare</p>
        </div>
      </div>
      
      <!-- Right: Login Form -->
      <div class="auth-form-wrapper">
        <div class="auth-form-card">
          <h1>Đăng Nhập / Login</h1>
          
          <form id="loginForm">
            <div class="form-group">
              <label for="email">Email</label>
              <input type="email" id="email" required>
              <span class="validation-icon"></span>
            </div>
            
            <div class="form-group">
              <label for="password">Mật khẩu / Password</label>
              <input type="password" id="password" required>
              <button type="button" class="toggle-password">
                <i class="material-icons">visibility</i>
              </button>
            </div>
            
            <div class="form-options">
              <label class="checkbox">
                <input type="checkbox" id="rememberMe">
                <span>Ghi nhớ / Remember me</span>
              </label>
              <a href="forgot-password.html">Quên mật khẩu?</a>
            </div>
            
            <button type="submit" class="btn-primary btn-block">
              <span>Đăng Nhập / Login</span>
              <i class="material-icons">arrow_forward</i>
            </button>
          </form>
          
          <div class="divider">
            <span>Hoặc đăng nhập bằng / Or login with</span>
          </div>
          
          <div class="social-login">
            <button class="btn-social btn-google">
              <img src="assets/images/icons/google.svg" alt="Google">
              <span>Google</span>
            </button>
            <button class="btn-social btn-facebook">
              <img src="assets/images/icons/facebook.svg" alt="Facebook">
              <span>Facebook</span>
            </button>
          </div>
          
          <p class="auth-footer">
            Chưa có tài khoản? <a href="register.html">Đăng ký ngay</a>
          </p>
        </div>
      </div>
    </div>
  </main>
  
  <div id="footer"></div>
</body>
```

#### 🔧 JavaScript Module

**File:** `assets/js/src/pages/auth-login.ts`

```typescript
import type { User } from '@/types/global';

interface LoginFormData {
  email: string;
  password: string;
  rememberMe: boolean;
}

class LoginController {
  private form: HTMLFormElement | null;
  private emailInput: HTMLInputElement | null;
  private passwordInput: HTMLInputElement | null;
  
  constructor() {
    this.form = document.getElementById('loginForm') as HTMLFormElement;
    this.emailInput = document.getElementById('email') as HTMLInputElement;
    this.passwordInput = document.getElementById('password') as HTMLInputElement;
    
    this.init();
  }
  
  private init(): void {
    this.setupEventListeners();
    this.checkExistingSession();
  }
  
  private setupEventListeners(): void {
    if (this.form) {
      this.form.addEventListener('submit', (e) => this.handleSubmit(e));
    }
    
    // Real-time validation
    if (this.emailInput) {
      this.emailInput.addEventListener('blur', () => this.validateEmail());
    }
    
    // Password visibility toggle
    const toggleBtn = document.querySelector('.toggle-password');
    if (toggleBtn && this.passwordInput) {
      toggleBtn.addEventListener('click', () => this.togglePasswordVisibility());
    }
  }
  
  private async handleSubmit(e: Event): Promise<void> {
    e.preventDefault();
    
    if (!this.validateForm()) return;
    
    const formData: LoginFormData = {
      email: this.emailInput!.value.trim(),
      password: this.passwordInput!.value,
      rememberMe: (document.getElementById('rememberMe') as HTMLInputElement).checked
    };
    
    this.showLoading(true);
    
    try {
      const user = await this.authenticate(formData);
      this.handleLoginSuccess(user);
    } catch (error) {
      this.handleLoginError(error);
    } finally {
      this.showLoading(false);
    }
  }
  
  private async authenticate(data: LoginFormData): Promise<User> {
    // TODO: Replace with Firebase Authentication
    const response = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    
    if (!response.ok) {
      throw new Error('Authentication failed');
    }
    
    return response.json();
  }
  
  private validateEmail(): boolean {
    const email = this.emailInput?.value || '';
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const isValid = emailRegex.test(email);
    
    const icon = this.emailInput?.nextElementSibling;
    if (icon) {
      icon.textContent = isValid ? 'check_circle' : 'error';
      icon.classList.toggle('valid', isValid);
      icon.classList.toggle('invalid', !isValid);
    }
    
    return isValid;
  }
  
  private validateForm(): boolean {
    return this.validateEmail() && this.passwordInput!.value.length >= 8;
  }
  
  private handleLoginSuccess(user: User): void {
    // Store user data
    if (user.rememberMe) {
      localStorage.setItem('ivySpaUser', JSON.stringify(user));
    } else {
      sessionStorage.setItem('ivySpaUser', JSON.stringify(user));
    }
    
    // Redirect
    const redirectUrl = new URLSearchParams(window.location.search).get('redirect') || 'my-account.html';
    window.location.href = redirectUrl;
  }
  
  private handleLoginError(error: any): void {
    console.error('Login error:', error);
    
    let message = 'Đăng nhập thất bại. Vui lòng thử lại.';
    
    if (error.code === 'auth/user-not-found') {
      message = 'Email không tồn tại. Vui lòng đăng ký tài khoản mới.';
    } else if (error.code === 'auth/wrong-password') {
      message = 'Mật khẩu không chính xác.';
    } else if (error.code === 'auth/too-many-requests') {
      message = 'Quá nhiều lần thử. Vui lòng đợi 15 phút.';
    }
    
    this.showError(message);
  }
  
  private showError(message: string): void {
    // TODO: Implement toast notification
    alert(message);
  }
  
  private showLoading(isLoading: boolean): void {
    const btn = this.form?.querySelector('button[type="submit"]');
    if (btn) {
      btn.classList.toggle('loading', isLoading);
      (btn as HTMLButtonElement).disabled = isLoading;
    }
  }
  
  private togglePasswordVisibility(): void {
    if (this.passwordInput) {
      const type = this.passwordInput.type === 'password' ? 'text' : 'password';
      this.passwordInput.type = type;
      
      const icon = document.querySelector('.toggle-password .material-icons');
      if (icon) {
        icon.textContent = type === 'password' ? 'visibility' : 'visibility_off';
      }
    }
  }
  
  private checkExistingSession(): void {
    const user = localStorage.getItem('ivySpaUser') || sessionStorage.getItem('ivySpaUser');
    if (user) {
      window.location.href = 'my-account.html';
    }
  }
}

// Initialize
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => new LoginController());
} else {
  new LoginController();
}
```

---

### 1.2 Register Page (`register.html`)

#### ✅ Features Checklist

- [ ] **Form Fields**
  - [ ] Full name (validation: 2-50 chars)
  - [ ] Email (unique check)
  - [ ] Phone (Canadian format: +1 XXX-XXX-XXXX)
  - [ ] Password (strength indicator)
  - [ ] Confirm Password (match validation)
  - [ ] Date of Birth (optional, for birthday rewards)
  - [ ] Gender (optional: Male/Female/Other/Prefer not to say)
  - [ ] "I accept Terms & Conditions" checkbox (required)
  - [ ] "Subscribe to newsletter" checkbox (optional)

- [ ] **Functionality**
  - [ ] Real-time validation for all fields
  - [ ] Password strength meter (weak/medium/strong)
  - [ ] Duplicate email check via API
  - [ ] Phone number formatting
  - [ ] Firebase user creation
  - [ ] Welcome email trigger
  - [ ] Auto-login after registration
  - [ ] Redirect to `my-account.html` with welcome modal

- [ ] **Security**
  - [ ] reCAPTCHA v3 integration
  - [ ] Email verification workflow
  - [ ] Password hashing (handled by Firebase)

#### 📝 Password Strength Requirements

```typescript
interface PasswordRequirements {
  minLength: 8;
  requireUppercase: true;
  requireLowercase: true;
  requireNumber: true;
  requireSpecialChar: false; // Optional
}

function validatePassword(password: string): {
  isValid: boolean;
  strength: 'weak' | 'medium' | 'strong';
  messages: string[];
} {
  const messages: string[] = [];
  let score = 0;
  
  if (password.length >= 8) score++;
  else messages.push('Tối thiểu 8 ký tự');
  
  if (/[A-Z]/.test(password)) score++;
  else messages.push('Cần ít nhất 1 chữ hoa');
  
  if (/[a-z]/.test(password)) score++;
  else messages.push('Cần ít nhất 1 chữ thường');
  
  if (/[0-9]/.test(password)) score++;
  else messages.push('Cần ít nhất 1 số');
  
  if (/[^A-Za-z0-9]/.test(password)) score++;
  
  const strength = score <= 2 ? 'weak' : score === 3 ? 'medium' : 'strong';
  
  return {
    isValid: score >= 4,
    strength,
    messages
  };
}
```

---

### 1.3 Forgot Password Page (`forgot-password.html`)

#### ✅ Features Checklist

- [ ] Email input field
- [ ] Send reset link button
- [ ] Success message (check email)
- [ ] Resend link option (after 1 minute)
- [ ] Back to login link
- [ ] Email template design (transactional email)

---

### 1.4 Reset Password Page (`reset-password.html`)

#### ✅ Features Checklist

- [ ] Token validation from URL parameter
- [ ] New password input
- [ ] Confirm password input
- [ ] Password strength meter
- [ ] Submit button
- [ ] Success redirect to login
- [ ] Expired token handling

---

### 1.5 Email Verification Page (`verify-email.html`)

#### ✅ Features Checklist

- [ ] Auto-verify on page load (token from URL)
- [ ] Success animation
- [ ] Error handling (expired/invalid token)
- [ ] Resend verification email button
- [ ] Countdown timer (can resend after 60 seconds)

---

## 👤 PHASE 2: CUSTOMER DASHBOARD (Week 3-4)

**Priority:** P0 (Must Have)  
**Estimated Effort:** 2 weeks

### 2.1 My Account Dashboard (`my-account.html`)

#### ✅ Features Checklist

- [ ] **Header Section**
  - [ ] Welcome message with customer name
  - [ ] Avatar/Profile picture (with upload option)
  - [ ] Membership tier badge (Silver/Gold/Platinum)
  - [ ] Member since date

- [ ] **Quick Stats Cards**
  - [ ] Upcoming appointments (count + next appointment date)
  - [ ] Loyalty points balance
  - [ ] Active packages count
  - [ ] Total spent this year

- [ ] **Upcoming Appointments Widget** (Next 3)
  - [ ] Date, time, service name
  - [ ] Staff name + avatar
  - [ ] Location
  - [ ] [View Details] [Reschedule] [Cancel] buttons

- [ ] **Recent Orders Widget** (Last 5)
  - [ ] Order number + date
  - [ ] Total amount
  - [ ] Status badge
  - [ ] [Track Order] button

- [ ] **Quick Actions**
  - [ ] Book New Appointment (primary CTA)
  - [ ] Reorder Last Products
  - [ ] View All Appointments
  - [ ] Redeem Rewards

- [ ] **Personalized Recommendations**
  - [ ] Based on past bookings
  - [ ] Seasonal promotions
  - [ ] New services alerts

#### 📊 Dashboard Layout

```html
<main class="dashboard">
  <aside class="dashboard-sidebar">
    <!-- Navigation menu -->
    <nav class="portal-nav">
      <a href="my-account.html" class="active">
        <i class="material-icons">dashboard</i>
        <span>Tổng Quan / Dashboard</span>
      </a>
      <a href="my-profile.html">
        <i class="material-icons">person</i>
        <span>Hồ Sơ / Profile</span>
      </a>
      <a href="my-appointments.html">
        <i class="material-icons">event</i>
        <span>Lịch Hẹn / Appointments</span>
      </a>
      <a href="my-orders.html">
        <i class="material-icons">shopping_bag</i>
        <span>Đơn Hàng / Orders</span>
      </a>
      <a href="my-points.html">
        <i class="material-icons">stars</i>
        <span>Điểm Tích Lũy / Points</span>
      </a>
      <a href="account-settings.html">
        <i class="material-icons">settings</i>
        <span>Cài Đặt / Settings</span>
      </a>
      <a href="#" onclick="logout()">
        <i class="material-icons">logout</i>
        <span>Đăng Xuất / Logout</span>
      </a>
    </nav>
  </aside>
  
  <div class="dashboard-content">
    <!-- Profile header -->
    <header class="dashboard-header">
      <div class="profile-summary">
        <img src="avatar.jpg" alt="Profile" class="avatar-large">
        <div>
          <h1>Welcome back, Sarah!</h1>
          <p>Member since: January 2024</p>
          <span class="tier-badge gold">Gold Member</span>
        </div>
      </div>
    </header>
    
    <!-- Stats cards -->
    <div class="stats-grid">
      <div class="stat-card">
        <i class="material-icons">event</i>
        <div>
          <h3>2</h3>
          <p>Upcoming Appointments</p>
        </div>
      </div>
      <div class="stat-card">
        <i class="material-icons">stars</i>
        <div>
          <h3>1,250</h3>
          <p>Loyalty Points</p>
        </div>
      </div>
      <div class="stat-card">
        <i class="material-icons">card_giftcard</i>
        <div>
          <h3>1</h3>
          <p>Active Packages</p>
        </div>
      </div>
      <div class="stat-card">
        <i class="material-icons">account_balance_wallet</i>
        <div>
          <h3>$2,450</h3>
          <p>Total Spent (2025)</p>
        </div>
      </div>
    </div>
    
    <!-- Content sections... -->
  </div>
</main>
```

---

### 2.2 My Profile Page (`my-profile.html`)

#### ✅ Features Checklist

- [ ] **Personal Information**
  - [ ] Avatar upload (crop tool, max 2MB)
  - [ ] Full name (editable)
  - [ ] Email (display only, verified badge)
  - [ ] Phone number (editable, format validation)
  - [ ] Date of birth (date picker)
  - [ ] Gender dropdown
  - [ ] Preferred language (VI/EN)

- [ ] **Address Information**
  - [ ] Street address
  - [ ] City
  - [ ] Province/State dropdown
  - [ ] Postal code (Canadian format validation)
  - [ ] Country (default: Canada)

- [ ] **Emergency Contact**
  - [ ] Contact name
  - [ ] Relationship
  - [ ] Phone number

- [ ] **Notification Preferences**
  - [ ] Email notifications toggle
  - [ ] SMS notifications toggle
  - [ ] Marketing emails toggle
  - [ ] Birthday specials toggle

- [ ] **Actions**
  - [ ] [Save Changes] button
  - [ ] [Cancel] button
  - [ ] Success/Error toast notifications
  - [ ] Form validation before save

---

## 📅 PHASE 3: APPOINTMENTS & ORDERS (Week 5-6)

### 3.1 My Appointments Page (`my-appointments.html`)

#### ✅ Features Checklist

- [ ] **Tabs Navigation**
  - [ ] Upcoming (default view)
  - [ ] Past
  - [ ] Cancelled

- [ ] **Upcoming Appointments**
  - [ ] Appointment card with:
    - Date & time
    - Service name + icon
    - Staff name + avatar
    - Location (with map link)
    - Total price
  - [ ] [Reschedule] button
  - [ ] [Cancel] button (with confirmation modal)
  - [ ] [Add to Calendar] button (iCal/Google Calendar)
  - [ ] Countdown timer (e.g., "In 2 days")

- [ ] **Past Appointments**
  - [ ] Completed appointments list
  - [ ] [Rebook] button (same service + staff)
  - [ ] [Leave Review] button (if not reviewed)
  - [ ] [Download Invoice] button

- [ ] **Cancelled Appointments**
  - [ ] Cancellation date
  - [ ] Cancellation reason
  - [ ] Refund status
  - [ ] [Rebook] button

- [ ] **Filters & Search**
  - [ ] Date range picker
  - [ ] Service type filter
  - [ ] Location filter
  - [ ] Staff filter
  - [ ] Search by service name

- [ ] **Export Options**
  - [ ] Export to PDF
  - [ ] Export to CSV
  - [ ] Print view

#### 📋 Appointment Card Structure

```typescript
interface Appointment {
  id: string;
  date: string; // ISO 8601
  time: string; // "14:00"
  duration: number; // minutes
  service: {
    id: string;
    name: { vi: string; en: string };
    category: string;
    icon: string;
  };
  staff: {
    id: string;
    name: string;
    avatar: string;
    title: string;
  };
  location: {
    id: string;
    name: string;
    address: string;
  };
  status: 'upcoming' | 'completed' | 'cancelled' | 'no-show';
  totalPrice: number;
  notes?: string;
  cancellationReason?: string;
  refundStatus?: 'pending' | 'approved' | 'completed';
}
```

---

### 3.2 My Orders Page (`my-orders.html`)

#### ✅ Features Checklist

- [ ] **Order List**
  - [ ] Order card with:
    - Order number (#12345)
    - Order date
    - Items preview (first 3 products)
    - Total amount
    - Status badge
  - [ ] [View Details] button
  - [ ] [Track Package] button (if shipped)
  - [ ] [Reorder] button
  - [ ] [Download Invoice] button

- [ ] **Order Status Labels**
  - [ ] Processing (yellow)
  - [ ] Shipped (blue)
  - [ ] Delivered (green)
  - [ ] Cancelled (red)
  - [ ] Refunded (purple)

- [ ] **Filters**
  - [ ] Date range
  - [ ] Status dropdown
  - [ ] Price range slider
  - [ ] Product category

- [ ] **Order Details Modal**
  - [ ] Full product list
  - [ ] Quantities
  - [ ] Prices
  - [ ] Shipping address
  - [ ] Payment method
  - [ ] Tracking number (if available)

---

## 🎁 PHASE 4: LOYALTY & REWARDS (Week 7-8)

### 4.1 My Points Page (`my-points.html`)

#### ✅ Features Checklist

- [ ] **Points Balance Card**
  - [ ] Current points (large number)
  - [ ] Points value in CAD ($1 = 100 points)
  - [ ] Next tier progress bar
  - [ ] Points expiring soon alert

- [ ] **Points History Table**
  - [ ] Date
  - [ ] Transaction type (Earned/Redeemed)
  - [ ] Amount (+/- points)
  - [ ] Source (Appointment, Purchase, Referral, etc.)
  - [ ] Description
  - [ ] Pagination (20 per page)

- [ ] **Ways to Earn Section**
  - [ ] Service bookings: 100 pts per $10 spent
  - [ ] Product purchases: 50 pts per $10 spent
  - [ ] Refer a friend: 500 pts
  - [ ] Birthday bonus: 200 pts
  - [ ] Write a review: 50 pts
  - [ ] Social media share: 25 pts

- [ ] **Quick Actions**
  - [ ] [Redeem Points] button
  - [ ] [Refer a Friend] button
  - [ ] [View Rewards Catalog] button

---

### 4.2 My Rewards Page (`my-rewards.html`)

#### ✅ Features Checklist

- [ ] **Available Rewards Grid**
  - [ ] Reward card with:
    - Reward image
    - Title
    - Points required
    - Description
    - [Redeem] button
  - [ ] Categories: Discounts, Free Services, Products, Upgrades

- [ ] **Redemption History**
  - [ ] Date redeemed
  - [ ] Reward name
  - [ ] Points spent
  - [ ] Status (Active/Used/Expired)

- [ ] **Special Rewards**
  - [ ] Birthday reward (auto-granted)
  - [ ] Anniversary reward
  - [ ] Milestone rewards (e.g., 1000th customer)

---

### 4.3 Membership Tiers Page (`membership-tiers.html`)

#### ✅ Features Checklist

- [ ] **Current Tier Card**
  - [ ] Tier badge (Silver/Gold/Platinum)
  - [ ] Points needed for next tier
  - [ ] Progress bar
  - [ ] Current benefits list

- [ ] **Tier Comparison Table**
  ```
  | Benefit              | Silver      | Gold         | Platinum     |
  |----------------------|-------------|--------------|--------------|
  | Points Required      | 0-999       | 1000-2999    | 3000+        |
  | Service Discount     | 5%          | 10%          | 15%          |
  | Product Discount     | 0%          | 5%           | 10%          |
  | Birthday Gift        | $10         | $25          | $50          |
  | Priority Booking     | ❌          | ✅           | ✅           |
  | Free Upgrades        | ❌          | ❌           | ✅           |
  | VIP Lounge Access    | ❌          | ❌           | ✅           |
  | Complimentary Drink  | ❌          | ✅           | ✅           |
  ```

---

## 🚀 PHASE 5: ADVANCED FEATURES (Week 9-10)

### 5.1 My Packages Page (`my-packages.html`)

#### ✅ Features Checklist

- [ ] Active packages list
- [ ] Package usage tracking (e.g., 3/10 sessions used)
- [ ] Expiration date countdown
- [ ] [Book Session] button
- [ ] Package transfer option (gift to friend)
- [ ] Auto-renewal toggle

---

### 5.2 My Reviews Page (`my-reviews.html`)

#### ✅ Features Checklist

- [ ] Reviews I've written
- [ ] Edit/Delete review
- [ ] Pending reviews (services not yet reviewed)
- [ ] Review photos upload
- [ ] Staff response visibility

---

### 5.3 My Referrals Page (`my-referrals.html`)

#### ✅ Features Checklist

- [ ] Unique referral code
- [ ] Share buttons (Facebook, Instagram, WhatsApp, Email)
- [ ] Referral link copy button
- [ ] Referrals made count
- [ ] Successful bookings count
- [ ] Total rewards earned
- [ ] Referral status tracker

---

### 5.4 Favorites Page (`favorites.html`)

#### ✅ Features Checklist

- [ ] Favorite services (quick booking)
- [ ] Favorite staff (auto-select in booking)
- [ ] Favorite products (quick add to cart)
- [ ] Remove from favorites

---

### 5.5 Account Settings Page (`account-settings.html`)

#### ✅ Features Checklist

- [ ] Change password
- [ ] Two-factor authentication setup
- [ ] Active login sessions (view & revoke)
- [ ] Delete account (with confirmation)

---

## 🏗️ TECHNICAL ARCHITECTURE

### Frontend Stack

```
Website/
├── login.html
├── register.html
├── forgot-password.html
├── reset-password.html
├── verify-email.html
├── my-account.html
├── my-profile.html
├── my-appointments.html
├── my-orders.html
├── my-points.html
├── my-rewards.html
├── membership-tiers.html
├── my-packages.html
├── my-reviews.html
├── my-referrals.html
├── favorites.html
└── account-settings.html

assets/js/src/
├── pages/
│   ├── auth-login.ts
│   ├── auth-register.ts
│   ├── customer-dashboard.ts
│   ├── customer-appointments.ts
│   └── customer-orders.ts
├── components/
│   ├── portal-sidebar.ts
│   ├── appointment-card.ts
│   ├── order-card.ts
│   └── points-widget.ts
└── utils/
    ├── auth-service.ts
    ├── customer-api.ts
    └── session-manager.ts

components/customer-portal/
├── portal-header.html
├── portal-sidebar.html
├── profile-card.html
├── appointment-card.html
├── order-card.html
├── points-widget.html
└── quick-actions.html
```

### Backend API Endpoints (To Be Implemented)

```typescript
// Authentication
POST   /api/auth/login
POST   /api/auth/register
POST   /api/auth/logout
POST   /api/auth/forgot-password
POST   /api/auth/reset-password
POST   /api/auth/verify-email
POST   /api/auth/resend-verification
GET    /api/auth/me

// Customer Profile
GET    /api/customer/profile
PUT    /api/customer/profile
POST   /api/customer/avatar
DELETE /api/customer/account

// Appointments
GET    /api/customer/appointments
GET    /api/customer/appointments/:id
POST   /api/customer/appointments/:id/reschedule
POST   /api/customer/appointments/:id/cancel
POST   /api/customer/appointments/:id/rebook

// Orders
GET    /api/customer/orders
GET    /api/customer/orders/:id
POST   /api/customer/orders/:id/track
POST   /api/customer/orders/:id/reorder

// Loyalty Points
GET    /api/customer/points
GET    /api/customer/points/history
POST   /api/customer/points/redeem

// Rewards
GET    /api/customer/rewards
POST   /api/customer/rewards/:id/redeem

// Packages
GET    /api/customer/packages
POST   /api/customer/packages/:id/book-session

// Reviews
GET    /api/customer/reviews
POST   /api/customer/reviews
PUT    /api/customer/reviews/:id
DELETE /api/customer/reviews/:id

// Referrals
GET    /api/customer/referrals
POST   /api/customer/referrals/invite

// Favorites
GET    /api/customer/favorites
POST   /api/customer/favorites
DELETE /api/customer/favorites/:id
```

---

## 🔒 SECURITY REQUIREMENTS

### Authentication & Authorization

- [ ] **JWT Token-based Authentication**
  - [ ] Access token (15 minutes expiry)
  - [ ] Refresh token (7 days expiry)
  - [ ] Secure HTTP-only cookies
  - [ ] Token rotation on refresh

- [ ] **Password Security**
  - [ ] Bcrypt hashing (10 rounds)
  - [ ] Password strength validation
  - [ ] Password history (prevent reuse of last 5)
  - [ ] Rate limiting on login attempts

- [ ] **Session Management**
  - [ ] Auto-logout after 30 minutes inactivity
  - [ ] "Remember me" extends to 30 days
  - [ ] Multi-device session tracking
  - [ ] Force logout on password change

- [ ] **Data Protection**
  - [ ] HTTPS only (redirect HTTP to HTTPS)
  - [ ] CSRF tokens on all forms
  - [ ] XSS prevention (sanitize inputs)
  - [ ] SQL injection prevention (parameterized queries)
  - [ ] Rate limiting (100 requests/minute per IP)

### GDPR Compliance

- [ ] **Data Rights**
  - [ ] Right to access (download my data)
  - [ ] Right to erasure (delete account)
  - [ ] Right to portability (export JSON)
  - [ ] Right to rectification (edit profile)

- [ ] **Privacy**
  - [ ] Cookie consent banner
  - [ ] Privacy policy link
  - [ ] Terms of service acceptance
  - [ ] Data retention policy (7 years)

---

## 🧪 TESTING STRATEGY

### Unit Tests

```typescript
// auth-login.test.ts
describe('LoginController', () => {
  test('validates email format', () => {
    expect(validateEmail('invalid')).toBe(false);
    expect(validateEmail('test@example.com')).toBe(true);
  });
  
  test('validates password length', () => {
    expect(validatePassword('short')).toBe(false);
    expect(validatePassword('longenough123')).toBe(true);
  });
  
  test('handles login success', async () => {
    const result = await loginController.handleSubmit(mockEvent);
    expect(result.success).toBe(true);
    expect(window.location.href).toBe('my-account.html');
  });
  
  test('handles wrong password error', async () => {
    mockAuthService.login.mockRejectedValue({ code: 'auth/wrong-password' });
    await loginController.handleSubmit(mockEvent);
    expect(mockShowError).toHaveBeenCalledWith('Mật khẩu không chính xác.');
  });
});
```

### Integration Tests

- [ ] Login flow end-to-end
- [ ] Registration + email verification
- [ ] Password reset workflow
- [ ] Appointment booking from dashboard
- [ ] Order placement and tracking
- [ ] Points redemption

### Manual QA Checklist

#### Login Page
- [ ] ✅ Email validation shows icon
- [ ] ✅ Password toggle works
- [ ] ✅ Remember me persists session
- [ ] ✅ Forgot password link navigates correctly
- [ ] ✅ Social login buttons functional
- [ ] ✅ Error messages display correctly
- [ ] ✅ Mobile responsive (320px - 1920px)
- [ ] ✅ Keyboard navigation works
- [ ] ✅ Screen reader announces errors

#### Dashboard
- [ ] ✅ Stats cards show correct data
- [ ] ✅ Appointments load correctly
- [ ] ✅ Orders load correctly
- [ ] ✅ Quick actions work
- [ ] ✅ Sidebar navigation highlights active page
- [ ] ✅ Logout button confirms before action

---

## 📊 PERFORMANCE TARGETS

| Metric | Target | Current | Status |
|--------|--------|---------|--------|
| Page Load Time (Dashboard) | < 2s | TBD | ⏳ |
| Time to Interactive | < 3s | TBD | ⏳ |
| Lighthouse Performance Score | > 90 | TBD | ⏳ |
| Lighthouse Accessibility Score | > 95 | TBD | ⏳ |
| API Response Time (avg) | < 500ms | TBD | ⏳ |
| Login Success Rate | > 98% | TBD | ⏳ |

---

## 📝 IMPLEMENTATION TIMELINE

### Week 1-2: Authentication Foundation
- **Days 1-3:** Login page + Firebase setup
- **Days 4-6:** Register page + email verification
- **Days 7-10:** Password reset + social login

### Week 3-4: Dashboard & Profile
- **Days 11-13:** My Account dashboard layout
- **Days 14-16:** My Profile page
- **Days 17-20:** Dashboard widgets (stats, appointments, orders)

### Week 5-6: Core Features
- **Days 21-25:** My Appointments (all tabs + filters)
- **Days 26-30:** My Orders (tracking + history)

### Week 7-8: Loyalty System
- **Days 31-35:** My Points + history
- **Days 36-40:** My Rewards catalog

### Week 9-10: Polish & Testing
- **Days 41-45:** Advanced features (packages, reviews, referrals)
- **Days 46-50:** QA testing + bug fixes

---

## ✅ DEFINITION OF DONE

A page is considered "done" when:

1. ✅ All features checked off in checklist
2. ✅ Desktop (1920px, 1440px, 1024px) responsive
3. ✅ Tablet (768px) responsive
4. ✅ Mobile (375px, 360px, 320px) responsive
5. ✅ Tiffany & Co design system compliance
6. ✅ i18n support (VI/EN)
7. ✅ WCAG AA accessibility compliance
8. ✅ Unit tests written (>80% coverage)
9. ✅ Integration tests passed
10. ✅ Manual QA completed
11. ✅ API documentation updated
12. ✅ User documentation written
13. ✅ Performance targets met
14. ✅ Security review passed
15. ✅ Product owner approval

---

## 🔗 RELATED DOCUMENTS

- [Project Roadmap](../ROADMAP.md#v220---customer-portal)
- [Website Feature List](./Website-feature-list.csv)
- [API Specification](../architecture/WEBAPP-API-SPEC.md)
- [Database Schema](../architecture/WEBAPP-DATABASE-SCHEMA.md)
- [Design System](../../docs/DESIGN-SYSTEM-README.md)
- [SmartMeal Auth Reference](../../smartmeal-source-20251108-093953/components/Auth.tsx)

---

## 📞 SUPPORT & QUESTIONS

**Project Manager:** TBD  
**Lead Developer:** TBD  
**UI/UX Designer:** TBD  

For questions or clarifications, create an issue in the project tracker.

---

**Last Updated:** November 20, 2025  
**Next Review:** December 1, 2025
