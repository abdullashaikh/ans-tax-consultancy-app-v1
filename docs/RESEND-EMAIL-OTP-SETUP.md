# ANS Tax Consultancy — Resend Email OTP Setup Guide

This guide details how Email OTP authentication is configured and delivered in ANS Tax Consultancy using **Resend**.

---

## 1. Environment Configuration

In your `Backend/.env` file:

```env
# Resend API Key (from https://resend.com/api-keys)
RESEND_API_KEY=re_your_api_key_here

# Sender address (use your verified domain in production, or onboarding@resend.dev for testing)
EMAIL_FROM="ANS Tax Consultancy" <onboarding@resend.dev>

# OTP Security & Rate Limiting
OTP_EXPIRATION_SECONDS=300
OTP_MAX_ATTEMPTS=5
OTP_RESEND_COOLDOWN_SECONDS=30
OTP_MAX_RESENDS=3
OTP_REQUEST_RATE_LIMIT_WINDOW_MS=900000
OTP_REQUEST_RATE_LIMIT_MAX=3
```

> **Simulated / Dev Mode:** If `RESEND_API_KEY` is omitted or empty, the backend logs the generated 6-digit OTP to the console/logger in simulated mode for frictionless local testing.

---

## 2. Authentication Flow

1. **Client requests OTP**: `POST /api/v1/auth/otp/request` with `{ "identifier": "client@example.com", "channel": "EMAIL", "purpose": "LOGIN" }`
2. **Backend**:
   - Validates client exists and has `CLIENT` role (Admin accounts must use password).
   - Generates cryptographically secure 6-digit numeric OTP code.
   - Dispatches branded HTML email via Resend REST API (`https://api.resend.com/emails`).
   - Securely stores SHA-256 hash of the OTP in `otp_challenges`.
3. **Client submits OTP**: `POST /api/v1/auth/otp/verify` with `{ "challengeId": "<uuid>", "otp": "123456" }`
4. **Backend**:
   - Performs timing-safe comparison of SHA-256 hashes.
   - Enforces max 5 attempts, 5-minute expiration, and replay prevention.
   - Automatically marks client's `email_verified_at` and records `last_login_at`.
   - Generates standard ANS JWT tokens (`accessToken` and HTTP-only `refresh_token` cookie).
