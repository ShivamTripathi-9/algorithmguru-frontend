# 📱 Frontend Integration Guide: TOTP 2FA (Google & Microsoft Authenticator)

Frontend mein do main areas implement karne honge:
1. **Login Flow Update** (Jab user login kare aur uska 2FA enabled ho)
2. **Settings Page Flow** (2FA enable/disable karna, QR code scan karna, backup codes save karna)

---

## 1. Login Flow (2-Step Authentication)

Jab user standard email aur password se login karega, backend ka response check karein:

### Flowchart:
```
[User enters Email + Password]
            │
            ▼
    POST /auth/login
            │
    ┌───────┴───────────────────────┐
    ▼                               ▼
requires2FA === true           requires2FA is falsy
    │                               │
    ▼                               ▼
Store `tempToken` in State      Store `token` (Full JWT)
Show 2FA Modal / Step 2         Redirect to Dashboard
```

### Step 1: `/auth/login` Call
```typescript
const handleLogin = async (email, password) => {
  const response = await api.post('/auth/login', { email, password });

  if (response.data.requires2FA) {
    // 2FA required! Save tempToken in state (DO NOT save as main JWT)
    setTempToken(response.data.tempToken);
    setShow2FAModal(true); // Open TOTP verification screen (/2fa/verify)
  } else {
    // Normal login: Save full token & user
    localStorage.setItem('token', response.data.token);
    setUser(response.data.user);
    navigate('/dashboard');
  }
};
```

### Step 2: 2FA Code Input Screen / Modal
User ko prompt karein: *"Enter 6-digit code from Google or Microsoft Authenticator"*.

#### Option A: Normal Authenticator App Code
```typescript
const handleVerifyTOTP = async (totpCode) => {
  try {
    const response = await api.post('/auth/2fa/validate', {
      tempToken: tempToken, // Step 1 wala temp token
      totpCode: totpCode,   // 6 digits, e.g. "492810"
    });

    // Login Complete!
    localStorage.setItem('token', response.data.token);
    setUser(response.data.user);
    setShow2FAModal(false);
    navigate('/dashboard');
  } catch (error) {
    alert(error.response?.data?.message || 'Invalid 6-digit code. Please try again.');
  }
};
```

#### Option B: "Lost Phone? Use Backup Code"
Ek alternate link/button dein: *"Can't access your authenticator? Use a backup code"*.
```typescript
const handleVerifyBackupCode = async (backupCode) => {
  try {
    const response = await api.post('/auth/2fa/backup/validate', {
      tempToken: tempToken,
      backupCode: backupCode.trim(), // e.g. "A1B2-C3D4"
    });

    localStorage.setItem('token', response.data.token);
    setUser(response.data.user);
    setShow2FAModal(false);
    navigate('/dashboard');
  } catch (error) {
    alert('Invalid or already used backup code.');
  }
};
```

---

## 2. Settings Page Flow (Enable / Disable 2FA)

User ke Profile ya Security Settings page par:

### Step 1: Check Current Status
Page load par authenticated request bhejein (`Bearer <JWT_TOKEN>`):
```typescript
// GET /auth/2fa/status
const checkStatus = async () => {
  const response = await api.get('/auth/2fa/status');
  // Returns: { is2FAEnabled: boolean, enabledAt: string | null, remainingBackupCodes: number }
  setIs2FAEnabled(response.data.is2FAEnabled);
};
```

---

### Step 2: Enable 2FA Setup (Modal / Stepper)

Jab user **"Enable Two-Factor Authentication"** button par click kare:

#### 1. Setup Request Call:
```typescript
// POST /auth/2fa/setup (Requires Bearer Token)
const startSetup = async () => {
  const res = await api.post('/auth/2fa/setup');
  // Response contains:
  // {
  //   secret: "JBSWY3DPEHPK3PXP...",
  //   qrCodeUrl: "data:image/png;base64,...",
  //   otpauthUri: "otpauth://totp/AlgorithmGuru:...",
  //   message: "..."
  // }
  setSetupData(res.data);
  setShowSetupModal(true);
};
```

#### 2. Setup Modal UI Structure:
Modal mein 3 things dikhayein:
1. **QR Code Image**:
   ```jsx
   <img src={setupData.qrCodeUrl} alt="2FA QR Code" className="w-56 h-56 mx-auto" />
   ```
2. **Helper Text**:
   > *"Scan this QR code using Google Authenticator, Microsoft Authenticator, or any authenticator app of your choice."*
3. **Manual Key fallback**:
   ```jsx
   <p>Can't scan? Enter this key manually: <code>{setupData.secret}</code></p>
   ```
4. **Verification Code Input**:
   User app scan karne ke baad jo 6-digit code generate hoga, use input karega:
   ```typescript
   // POST /auth/2fa/verify-setup
   const confirmSetup = async (token) => {
     try {
       const res = await api.post('/auth/2fa/verify-setup', { token });
       // Response contains:
       // {
       //   success: true,
       //   message: "2FA has been successfully enabled...",
       //   backupCodes: ["A1B2-C3D4", "E5F6-G7H8", ...] // 10 codes
       // }
       setBackupCodes(res.data.backupCodes);
       setStep('BACKUP_CODES'); // Show backup codes screen
     } catch (err) {
       alert('Incorrect verification code. Please check your app.');
     }
   };
   ```

#### 3. Backup Codes Screen (Important!):
Backend se mile 10 backup codes user ko dikhayein:
* *"Save these 10 recovery codes in a safe place. If you ever lose your phone, you can use these codes to log in. Each code can be used only once."*
* Ek **"Copy All"** aur **"Download as .txt"** button provide karein.

---

### Step 3: Disable 2FA
Agar user 2FA off karna chahta hai:
1. Confirmation modal open karein: *"Enter your current 6-digit code to turn off 2FA."*
2. API call:
```typescript
// POST /auth/2fa/disable
const disable2FA = async (totpCode) => {
  try {
    await api.post('/auth/2fa/disable', { totpCode });
    alert('2FA disabled successfully.');
    setIs2FAEnabled(false);
  } catch (err) {
    alert('Invalid code. Could not disable 2FA.');
  }
};
```

---

## 3. UI/UX Recommendations

| Recommendation | Detail |
|---|---|
| **App Choice Icons** | Setup screen par Google Authenticator & Microsoft Authenticator ke logos/names show karein taaki users ko clarity ho. |
| **Input Mode** | OTP input field par `inputMode="numeric"` aur `maxLength={6}` use karein taaki mobile keyboards par direct numeric keypad open ho. |
| **Auto-Submit** | Jaise hi user 6 digits enter kar de, automatically verify API call trigger kar dein (better UX). |
| **Timer / Expiry** | Login step 2 ka `tempToken` 5 minutes ke liye valid hota hai. Agar 5 min se zyada ho jaye, prompt karein *"Session expired, please login again"*. |

---

## 4. Frontend Implementation Reference

| Component / File | Purpose |
|---|---|
| [`src/lib/api.js`](file:///Users/shadow/Developer/algorithmguru/algorithmguru-frontend/src/lib/api.js) | Includes all API endpoints: `getTwoFactorStatus`, `setup2FA`, `confirmTwoFactorSetup`, `verifyTwoFactorLogin`, `verifyTwoFactorBackupCode`, `disable2FA` |
| [`src/store/authStore.js`](file:///Users/shadow/Developer/algorithmguru/algorithmguru-frontend/src/store/authStore.js) | Zustand store managing `pendingTempToken`, `tempTokenCreatedAt`, `verifyLogin2FA`, `verifyBackupCodeLogin`, `cancelPendingLogin2FA` |
| [`src/components/auth/TwoFactorVerifyForm.jsx`](file:///Users/shadow/Developer/algorithmguru/algorithmguru-frontend/src/components/auth/TwoFactorVerifyForm.jsx) | Handles 6-digit auto-submit verification, 5-minute expiry countdown timer, and alternate backup code login option |
| [`src/components/auth/TwoFactorSetupForm.jsx`](file:///Users/shadow/Developer/algorithmguru/algorithmguru-frontend/src/components/auth/TwoFactorSetupForm.jsx) | Handles setup stepper with QR code, manual key copy, 6-digit verification, and 10 backup codes saving |
| [`src/components/settings/TwoFactorSettings.jsx`](file:///Users/shadow/Developer/algorithmguru/algorithmguru-frontend/src/components/settings/TwoFactorSettings.jsx) | In-settings 2FA status, enable modal with QR code & backup codes, and disable confirmation modal |
