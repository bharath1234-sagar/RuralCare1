# RuralCare Connect

Full 7-role Smart Rural Healthcare Access & Management Platform.

## Quick Start (VS Code)
1. Extract this folder and open it in VS Code.
2. Run:
   ```bash
   npm install
   npm run dev
   ```

## Optional: Real Mobile SMS OTP & Cross-Browser WebRTC
1. `cd server && npm install && npm start`
2. Add `TWILIO_*` or `FAST2SMS_API_KEY` in `server/.env`.
3. Add `VITE_SMS_GATEWAY_URL=http://localhost:4000/api/otp` in root `.env`.
