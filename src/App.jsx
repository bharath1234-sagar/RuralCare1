import React, { useState, useEffect, useMemo, useRef, createContext, useContext } from 'react';
import { Eye, EyeOff } from 'lucide-react';

// Generate unique readable IDs for records (appointments, referrals, tests, medicines, transfers, facilities)
const uid = (p = 'ID') => `${p}-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 5).toUpperCase()}`;

// Return current ISO calendar date (YYYY-MM-DD)
const today = () => new Date().toISOString().slice(0, 10);

// Multilingual strings for English, Kannada, and Hindi
const I18N = {
  en: {
    app: 'RuralCare Connect', tag: 'AI-Powered Smart Rural Healthcare Platform',
    signIn: 'Sign In', register: 'Create Account', dir: 'Directory',
    emg: 'Emergency 108', logout: 'Sign Out', password: 'Password',
    tab_dashboard: 'Dashboard', tab_ai: 'AI Assistant', tab_appointments: 'Appointments',
    tab_medicines: 'Medicines', tab_transfers: 'Stock Transfers', tab_diagnostics: 'Diagnostics',
    tab_referrals: 'Referrals', tab_history: 'Medical History', tab_users: 'Users', tab_facilities: 'Facilities',
    kpi_facilities: 'Facilities', kpi_labs: 'Lab Bookings', kpi_appointments: 'Appointments', kpi_referrals: 'Referrals',
    status_AVAILABLE: 'Available', status_LOW_STOCK: 'Low Stock', status_OUT_OF_STOCK: 'Out of Stock',
    status_PENDING_CONFIRMATION: 'Pending Confirmation', status_CONFIRMED: 'Confirmed', status_COMPLETED: 'Completed',
    status_BOOKED: 'Booked', status_PROCESSING: 'Processing', status_REPORT_READY: 'Report Ready',
    status_SENT: 'Sent', status_ACCEPTED: 'Accepted', status_PENDING: 'Pending', status_REJECTED: 'Rejected',
    readOnly: '(Read-only)', book: 'Book', sendRef: 'Send Referral', accept: 'Accept', complete: 'Complete',
    confirm: 'Confirm', save: 'Save', addMed: '+ Add Medicine', noData: 'No records found.',
    emgTitle: 'Emergency Medical Assistance',
    emgDesc: 'Call immediately for chest pain, breathing difficulty, seizures, severe bleeding, or pregnancy emergencies.'
  },
  kn: {
    app: 'ರೂರಲ್‌ಕೇರ್ ಕನೆಕ್ಟ್', tag: 'AI ಆಧಾರಿತ ಸ್ಮಾರ್ಟ್ ಗ್ರಾಮೀಣ ಆರೋಗ್ಯ ವೇದಿಕೆ',
    signIn: 'ಸೈನ್ ಇನ್', register: 'ಖಾತೆ ರಚಿಸಿ', dir: 'ಆರೋಗ್ಯ ಕೇಂದ್ರಗಳು',
    emg: 'ತುರ್ತು 108', logout: 'ಸೈನ್ ಔಟ್', password: 'ಪಾಸ್‌ವರ್ಡ್',
    tab_dashboard: 'ಡ್ಯಾಶ್‌ಬೋರ್ಡ್', tab_ai: 'AI ಸಹಾಯಕ', tab_appointments: 'ಅಪಾಯಿಂಟ್‌ಮೆಂಟ್',
    tab_medicines: 'ಔಷಧಿಗಳು', tab_transfers: 'ದಾಸ್ತಾನು ವರ್ಗಾವಣೆ', tab_diagnostics: 'ಪರೀಕ್ಷೆಗಳು',
    tab_referrals: 'ರೆಫರಲ್‌ಗಳು', tab_history: 'ವೈದ್ಯಕೀಯ ಇತಿಹಾಸ', tab_users: 'ಬಳಕೆದಾರರು', tab_facilities: 'ಕೇಂದ್ರಗಳು',
    kpi_facilities: 'ಆರೋಗ್ಯ ಕೇಂದ್ರಗಳು', kpi_labs: 'ಲ್ಯಾಬ್ ಬುಕಿಂಗ್', kpi_appointments: 'ಅಪಾಯಿಂಟ್‌ಮೆಂಟ್', kpi_referrals: 'ರೆಫರಲ್‌ಗಳು',
    status_AVAILABLE: 'ಲಭ್ಯವಿದೆ', status_LOW_STOCK: 'ಕಡಿಮೆ ದಾಸ್ತಾನು', status_OUT_OF_STOCK: 'ದಾಸ್ತಾನು ಇಲ್ಲ',
    status_PENDING_CONFIRMATION: 'ದೃಢೀಕರಣ ಬಾಕಿ', status_CONFIRMED: 'ದೃಢೀಕರಿಸಲಾಗಿದೆ', status_COMPLETED: 'ಪೂರ್ಣಗೊಂಡಿದೆ',
    status_BOOKED: 'ಬುಕ್ ಆಗಿದೆ', status_PROCESSING: 'ಪ್ರಗತಿಯಲ್ಲಿದೆ', status_REPORT_READY: 'ವರದಿ ಸಿದ್ಧವಾಗಿದೆ',
    status_SENT: 'ಕಳುಹಿಸಲಾಗಿದೆ', status_ACCEPTED: 'ಸ್ವೀಕರಿಸಲಾಗಿದೆ', status_PENDING: 'ಬಾಕಿ ಇದೆ', status_REJECTED: 'ತಿರಸ್ಕರಿಸಲಾಗಿದೆ',
    readOnly: '(ಓದಲು ಮಾತ್ರ)', book: 'ಬುಕ್ ಮಾಡಿ', sendRef: 'ರೆಫರಲ್ ಕಳುಹಿಸಿ', accept: 'ಸ್ವೀಕರಿಸಿ', complete: 'ಪೂರ್ಣಗೊಳಿಸಿ',
    confirm: 'ದೃಢೀಕರಿಸಿ', save: 'ಉಳಿಸಿ', addMed: '+ ಔಷಧಿ ಸೇರಿಸಿ', noData: 'ಯಾವುದೇ ದಾಖಲೆಗಳಿಲ್ಲ.',
    emgTitle: 'ತುರ್ತು ವೈದ್ಯಕೀಯ ಸಹಾಯ',
    emgDesc: 'ಎದೆನೋವು, ಉಸಿರಾಟದ ತೊಂದರೆ, ಸೆಳೆತ ಅಥವಾ ತೀವ್ರ ರಕ್ತಸ್ರಾವವಿದ್ದರೆ ತಕ್ಷಣ ಕರೆ ಮಾಡಿ.'
  },
  hi: {
    app: 'रूरलकेयर कनेक्ट', tag: 'AI संचालित स्मार्ट ग्रामीण स्वास्थ्य प्लेटफॉर्म',
    signIn: 'साइन इन', register: 'खाता बनाएं', dir: 'स्वास्थ्य केंद्र',
    emg: 'आपातकाल 108', logout: 'साइन आउट', password: 'पासवर्ड',
    tab_dashboard: 'डैशबोर्ड', tab_ai: 'AI सहायक', tab_appointments: 'अपॉइंटमेंट',
    tab_medicines: 'दवाइयां', tab_transfers: 'स्टॉक ट्रांसफर', tab_diagnostics: 'जांच / लैब',
    tab_referrals: 'रेफरल', tab_history: 'मेडिकल हिस्ट्री', tab_users: 'उपयोगकर्ता', tab_facilities: 'केंद्र',
    kpi_facilities: 'स्वास्थ्य केंद्र', kpi_labs: 'लैब बुकिंग', kpi_appointments: 'अपॉइंटमेंट', kpi_referrals: 'रेफरल',
    status_AVAILABLE: 'उपलब्ध', status_LOW_STOCK: 'कम स्टॉक', status_OUT_OF_STOCK: 'स्टॉक समाप्त',
    status_PENDING_CONFIRMATION: 'पुष्टि लंबित', status_CONFIRMED: 'पुष्ट', status_COMPLETED: 'पूर्ण',
    status_BOOKED: 'बुक किया गया', status_PROCESSING: 'प्रगति पर', status_REPORT_READY: 'रिपोर्ट तैयार',
    status_SENT: 'भेजा गया', status_ACCEPTED: 'स्वीकृत', status_PENDING: 'लंबित', status_REJECTED: 'अस्वीकृत',
    readOnly: '(केवल पढ़ें)', book: 'बुक करें', sendRef: 'रेफरल भेजें', accept: 'स्वीकार करें', complete: 'पूर्ण करें',
    confirm: 'पुष्टि करें', save: 'सहेजें', addMed: '+ दवा जोड़ें', noData: 'कोई रिकॉर्ड नहीं मिला।',
    emgTitle: 'आपातकालीन चिकित्सा सहायता',
    emgDesc: 'सीने में दर्द, सांस लेने में तकलीफ, दौरे या गंभीर रक्तस्राव में तुरंत कॉल करें।'
  }
};

// Seeded initial application state for rural hospitals, users, medicines, and bookings
const INITIAL_DB = {
  facilities: [
    { id: 'FAC-1', name: 'Nandi Rural Community Hospital', type: 'RURAL_HOSPITAL', district: 'Chikkaballapur', address: 'Main Road, Chikkaballapur', phone: '08156-272108', hours: '24x7 Emergency & OPD', services: ['Emergency', 'General Medicine', 'Maternity', 'Pediatrics', 'Laboratory', 'Pharmacy'], approval: 'APPROVED' },
    { id: 'FAC-2', name: 'Devanahalli Primary Health Centre', type: 'PHC', district: 'Bengaluru Rural', address: 'Station Road, Devanahalli', phone: '080-27682112', hours: '8:30 AM - 4:30 PM', services: ['OPD', 'ANC Checkups', 'Immunization', 'Pharmacy'], approval: 'APPROVED' },
    { id: 'FAC-3', name: 'Doddaballapur District Hospital', type: 'DISTRICT_HOSPITAL', district: 'Bengaluru Rural', address: 'TB Circle, Doddaballapur', phone: '080-27622345', hours: '24x7 Multi-Specialty', services: ['ICU', 'Cardiology', 'Obstetrics', 'Radiology'], approval: 'APPROVED' },
    { id: 'FAC-4', name: 'Arogya Jan Aushadhi Pharmacy', type: 'PHARMACY', district: 'Bengaluru Rural', address: 'Opp. Devanahalli PHC', phone: '9845011223', hours: '8:00 AM - 9:00 PM', services: ['Generic Medicines', 'Maternal Supplements'], approval: 'APPROVED' },
    { id: 'FAC-5', name: 'Kaveri Diagnostic Laboratory', type: 'DIAGNOSTIC_LAB', district: 'Chikkaballapur', address: 'Hospital Cross, Chikkaballapur', phone: '9845033445', hours: '7:00 AM - 7:00 PM', services: ['Blood Tests', 'HbA1c', 'ECG'], approval: 'APPROVED' },
    { id: 'FAC-6', name: 'Hassan Institute of Medical Sciences', type: 'DISTRICT_HOSPITAL', district: 'Hassan', address: 'Sri Chamarajendra Hospital Rd, Hassan', phone: '08172-231699', hours: '24x7 Tertiary Care', services: ['Emergency', 'Cardiology', 'Radiology', 'Pharmacy', 'Laboratory'], approval: 'APPROVED' },
    { id: 'FAC-7', name: 'Belur Taluk General Hospital', type: 'RURAL_HOSPITAL', district: 'Hassan', address: 'Temple Road, Belur, Hassan', phone: '08177-222108', hours: '24x7 Emergency & OPD', services: ['OPD', 'Maternity', 'Laboratory', 'Pharmacy'], approval: 'APPROVED' }
  ],
  users: [
    { id: 'USR-OWNER-1', code: 'RC-OWNER-001', name: 'Platform Owner', email: 'owner@ruralcare.org', mobile: '9845000001', password: 'ruralcare123', role: 'PLATFORM_OWNER', status: 'ACTIVE', mfa: '246810', facilityId: null },
    { id: 'USR-ADM-1', code: 'RC-ADM-001', name: 'Dr. Mohan Krishna', email: 'admin@ruralcare.org', mobile: '9845400001', password: 'ruralcare123', role: 'HOSPITAL_ADMIN', status: 'ACTIVE', facilityId: 'FAC-1' },
    { id: 'USR-DOC-1', code: 'RC-DOC-001', name: 'Dr. Ananya Sharma', email: 'doctor1@ruralcare.org', mobile: '9845200001', password: 'ruralcare123', role: 'DOCTOR', status: 'ACTIVE', specialty: 'General Medicine', facilityId: 'FAC-1', verified: true },
    { id: 'USR-DOC-2', code: 'RC-DOC-002', name: 'Dr. Priya Nair', email: 'doctor2@ruralcare.org', mobile: '9845200002', password: 'ruralcare123', role: 'DOCTOR', status: 'ACTIVE', specialty: 'Obstetrics & Gynecology', facilityId: 'FAC-3', verified: true },
    { id: 'USR-PAT-1', code: 'RC-PAT-101', name: 'Lakshmi Devi', email: 'patient1@ruralcare.org', mobile: '9845300010', password: 'ruralcare123', role: 'PATIENT', status: 'ACTIVE', facilityId: null, hasSmartphone: true, village: 'Chikkaballapur' },
    { id: 'USR-PAT-2', code: 'RC-PAT-102', name: 'Ramesh Gowda', email: 'patient2@ruralcare.org', mobile: '9845300011', password: 'ruralcare123', role: 'PATIENT', status: 'ACTIVE', facilityId: null, hasSmartphone: false, village: 'Hesaraghatta', assistedBy: 'USR-ASHA-1' },
    { id: 'USR-ASHA-1', code: 'RC-ASHA-001', name: 'Kavitha Gowda', email: 'asha1@ruralcare.org', mobile: '9845100001', password: 'ruralcare123', role: 'ASHA', status: 'ACTIVE', facilityId: 'FAC-1' },
    { id: 'USR-PHR-1', code: 'RC-PHR-001', name: 'Raghavendra Rao', email: 'pharmacy@ruralcare.org', mobile: '9845500001', password: 'ruralcare123', role: 'PHARMACY_STAFF', status: 'ACTIVE', facilityId: 'FAC-1' },
    { id: 'USR-LAB-1', code: 'RC-LAB-001', name: 'Shilpa Kulkarni', email: 'lab@ruralcare.org', mobile: '9845600001', password: 'ruralcare123', role: 'LAB_STAFF', status: 'ACTIVE', facilityId: 'FAC-1' }
  ],
  medicines: [
    { id: 'MED-1', name: 'Paracetamol 500mg', facilityId: 'FAC-1', qty: 180, minThreshold: 30, expiry: '2027-06-30' },
    { id: 'MED-2', name: 'Amoxicillin 500mg', facilityId: 'FAC-1', qty: 18, minThreshold: 25, expiry: '2027-04-15' },
    { id: 'MED-3', name: 'ORS Powder', facilityId: 'FAC-1', qty: 240, minThreshold: 40, expiry: '2027-11-01' },
    { id: 'MED-4', name: 'Metformin 500mg', facilityId: 'FAC-4', qty: 290, minThreshold: 40, expiry: '2027-09-01' },
    { id: 'MED-5', name: 'Paracetamol 500mg', facilityId: 'FAC-6', qty: 420, minThreshold: 50, expiry: '2027-10-20' },
    { id: 'MED-6', name: 'Amlodipine 5mg', facilityId: 'FAC-6', qty: 150, minThreshold: 30, expiry: '2027-08-15' },
    { id: 'MED-7', name: 'Iron & Folic Acid', facilityId: 'FAC-7', qty: 14, minThreshold: 30, expiry: '2027-05-10' }
  ],
  transfers: [
    { id: 'TRF-1', medicineName: 'Paracetamol 500mg', fromFacilityId: 'FAC-6', toFacilityId: 'FAC-1', qty: 50, status: 'PENDING', date: today(), requestedBy: 'Raghavendra Rao' }
  ],
  diagnosticsCatalog: [
    { id: 'DIAG-1', name: 'Complete Blood Count (CBC)', cost: 180 },
    { id: 'DIAG-2', name: 'Malaria Rapid Test', cost: 0 },
    { id: 'DIAG-3', name: 'Hemoglobin (Hb)', cost: 0 },
    { id: 'DIAG-4', name: 'HbA1c (3-Month Sugar)', cost: 380 },
    { id: 'DIAG-5', name: '12-Lead ECG', cost: 100 }
  ],
  appointments: [
    { id: 'APT-1', patientId: 'USR-PAT-1', doctorId: 'USR-DOC-1', facilityId: 'FAC-1', date: today(), slot: '10:30 AM', mode: 'VIDEO', status: 'CONFIRMED', reason: 'Follow-up consultation', bookedById: 'USR-PAT-1' }
  ],
  referrals: [
    { id: 'REF-1', patientId: 'USR-PAT-1', fromDoctorId: 'USR-DOC-1', toDoctorId: 'USR-DOC-2', fromFacilityId: 'FAC-1', toFacilityId: 'FAC-3', reason: 'Antenatal specialist evaluation', status: 'SENT', date: today() }
  ],
  testBookings: [
    { id: 'TBK-1', patientId: 'USR-PAT-1', facilityId: 'FAC-1', testName: 'Malaria Rapid Test', orderedById: 'USR-DOC-1', orderedBy: 'Dr. Ananya Sharma', status: 'REPORT_READY', date: today(), reportSummary: 'Negative for Plasmodium falciparum & vivax. Normal slide.' },
    { id: 'TBK-2', patientId: 'USR-PAT-2', facilityId: 'FAC-1', testName: 'Complete Blood Count (CBC)', orderedById: 'USR-PAT-2', orderedBy: 'Self', status: 'BOOKED', date: today(), reportSummary: '' }
  ],
  aiChats: {},
  securityEvents: []
};

const I18nContext = createContext({ lang: 'en', setLang: () => {}, t: (k) => k });
const useI18n = () => useContext(I18nContext);

// Compute stock availability label key based on quantity and threshold
const medStatus = (m) => (m.qty <= 0 ? 'OUT_OF_STOCK' : m.qty <= (m.minThreshold || 20) ? 'LOW_STOCK' : 'AVAILABLE');

// Hash passwords using Web Crypto SHA-256 with a deterministic fallback
const hashPassword = async (pw) => {
  const raw = String(pw || '');
  try {
    if (typeof crypto !== 'undefined' && crypto.subtle && typeof TextEncoder !== 'undefined') {
      const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(raw));
      return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, '0')).join('');
    }
  } catch {
    // fallback below
  }
  let h = 0;
  for (let i = 0; i < raw.length; i += 1) h = (h * 31 + raw.charCodeAt(i)) >>> 0;
  return String(h);
};

const evaluateAiTriage = (_txt, _lang, _historyLen) => ({ reply: null });

// Generate multilingual health & platform guidance for the AI assistant
function generateAiReply(txt, lang, doctors, getFac) {
  const q = txt.toLowerCase();
  const findDocBySpec = (kw) => doctors.find((d) => (d.specialty || '').toLowerCase().includes(kw)) || doctors[0];
  const emg = /(chest pain|breathing|difficulty breathing|can't breathe|unconscious|fainted|seizure|fitting|bleeding|stroke|ಎದೆನೋವು|ಉಸಿರಾಟ|ಪ್ರಜ್ಞೆ|ರಕ್ತಸ್ರಾವ|सीने में दर्द|सांस|बेहोश|रक्तस्राव)/i.test(txt);

  if (emg) {
    return lang === 'kn'
      ? 'ತುರ್ತು ಎಚ್ಚರಿಕೆ: ಈ ಲಕ್ಷಣಗಳು ಗಂಭೀರವಾಗಿರಬಹುದು. ತಕ್ಷಣ 108 ಆಂಬ್ಯುಲೆನ್ಸ್‌ಗೆ ಕರೆ ಮಾಡಿ ಅಥವಾ ಹತ್ತಿರದ ಆಸ್ಪತ್ರೆಗೆ ಭೇಟಿ ನೀಡಿ.'
      : lang === 'hi'
        ? 'आपातकालीन चेतावनी: ये लक्षण गंभीर हो सकते हैं। तुरंत 108 एम्बुलेंस को कॉल करें या नजदीकी अस्पताल जाएं।'
        : 'URGENT: These symptoms may be a medical emergency. Call 108 Ambulance immediately or go to the nearest emergency hospital.';
  }
  if (/^(hi|hello|hey|hai|namaste|namaskara|good morning|good afternoon|good evening|hlo|ಹಲೋ|ನಮಸ್ಕಾರ|नमस्ते|हेलो)\b/i.test(q) || q.includes('how are you')) {
    return lang === 'kn'
      ? 'ನಮಸ್ಕಾರ! ನಾನು ನಿಮ್ಮ ರೂರಲ್‌ಕೇರ್ AI ಆರೋಗ್ಯ ಸಹಾಯಕ. ಜ್ವರ, ಕೆಮ್ಮು, ತಲೆನೋವು, ಔಷಧಿಗಳು, ಯಾವ ವೈದ್ಯರನ್ನು ಭೇಟಿ ಮಾಡಬೇಕು ಅಥವಾ ಅಪಾಯಿಂಟ್‌ಮೆಂಟ್ ಬಗ್ಗೆ ಏನು ಬೇಕಾದರೂ ಕೇಳಿ.'
      : lang === 'hi'
        ? 'नमस्ते! मैं आपका रूरलकेयर AI स्वास्थ्य सहायक हूँ। बुखार, खांसी, सिरदर्द, दवाइयां, किस डॉक्टर को दिखाना है, या अपॉइंटमेंट के बारे में कुछ भी पूछें।'
        : 'Hello! I am ready to help. Ask me about symptoms (like fever, cough, headache), why they happen, which doctor to visit, medicines, diagnostic tests, or how to book an appointment.';
  }
  if (/(thank you|thanks|thank u|ಧನ್ಯವಾದ|धन्यवाद|bye|goodbye)/i.test(q)) {
    return lang === 'kn'
      ? 'ನಿಮಗೆ ಸ್ವಾಗತ! ಯಾವುದೇ ಆರೋಗ್ಯ ಪ್ರಶ್ನೆಗಳಿದ್ದರೆ ಮತ್ತೆ ಕೇಳಿ. ಆರೋಗ್ಯವಾಗಿರಿ!'
      : lang === 'hi'
        ? 'आपका स्वागत है! कोई भी स्वास्थ्य प्रश्न हो तो बेझिझक पूछें। स्वस्थ रहें!'
        : 'You are welcome! Feel free to ask anytime you have a health question. Take care and stay healthy!';
  }
  if (/(which doctor|what doctor|whom to consult|which specialist|doctor for|go to.*doctor|ಯಾವ ವೈದ್ಯ|किस डॉक्टर)/i.test(q)) {
    const d = /(pregnant|pregnancy|period|anc|women|gyne|ಗರ್ಭಿಣಿ|गर्भवती)/i.test(q) ? findDocBySpec('obstet') : findDocBySpec('general');
    if (lang === 'kn') {
      return `ನಿಮ್ಮ ಲಕ್ಷಣಗಳಿಗೆ ಸಾಮಾನ್ಯ ವೈದ್ಯರು (General Medicine) ಅಥವಾ ತಜ್ಞ ವೈದ್ಯರನ್ನು ಭೇಟಿ ಮಾಡಿ.${d ? ` ಲಭ್ಯ ವೈದ್ಯರು: ${d.name} (${getFac(d.facilityId)?.name || 'ಆಸ್ಪತ್ರೆ'}).` : ''}`;
    }
    if (lang === 'hi') {
      return `आपके लक्षणों के लिए सामान्य चिकित्सक या विशेषज्ञ डॉक्टर से मिलें।${d ? ` उपलब्ध डॉक्टर: ${d.name} (${getFac(d.facilityId)?.name || 'अस्पताल'})।` : ''}`;
    }
    return `For most common symptoms, start with a General Medicine doctor.${d ? ` You can book with ${d.name} (${d.specialty}) at ${getFac(d.facilityId)?.name || 'our hospital'}.` : ''}`;
  }
  if (/(fever|temperature|chills|high temp|ಜ್ವರ|बुखार)/i.test(q)) {
    if (lang === 'kn') {
      return 'ಜ್ವರವು ಸಾಮಾನ್ಯವಾಗಿ ವೈರಲ್ ಅಥವಾ ಬ್ಯಾಕ್ಟೀರಿಯಾ ಸೋಂಕಿನಿಂದ ಬರುತ್ತದೆ. ಸಾಕಷ್ಟು ನೀರು/ORS ಕುಡಿಯಿರಿ, ವಿಶ್ರಾಂತಿ ಪಡೆಯಿರಿ. 2–3 ದಿನಗಳಿಗಿಂತ ಹೆಚ್ಚು ಜ್ವರ ಇದ್ದರೆ ವೈದ್ಯರನ್ನು ಸಂಪರ್ಕಿಸಿ.';
    }
    if (lang === 'hi') {
      return 'बुखार आमतौर पर वायरल या बैक्टीरियल संक्रमण के कारण आता है। पर्याप्त पानी/ORS पिएं, आराम करें और 2–3 दिन से अधिक बुखार रहने पर डॉक्टर से दिखाएं।';
    }
    return 'For fever: rest well, drink plenty of fluids/ORS, and monitor your temperature. Consult a General Medicine doctor if it lasts more than 2–3 days or crosses 102°F (39°C).';
  }
  if (/(headache|head pain|migraine|ತಲೆನೋವು|सिरदर्द)/i.test(q)) {
    if (lang === 'kn') {
      return 'ತಲೆನೋವು ನಿರ್ಜಲೀಕರಣ, ನಿದ್ರೆಯ ಕೊರತೆ, ಒತ್ತಡ ಅಥವಾ ಜ್ವರದಿಂದ ಬರಬಹುದು. ನೀರು ಕುಡಿದು ಶಾಂತವಾಗಿ ವಿಶ್ರಾಂತಿ ಪಡೆಯಿರಿ; ತೀವ್ರವಾಗಿದ್ದರೆ ವೈದ್ಯರನ್ನು ಭೇಟಿ ಮಾಡಿ.';
    }
    if (lang === 'hi') {
      return 'सिरदर्द पानी की कमी, नींद की कमी, तनाव या बुखार के कारण हो सकता है। पानी पिएं और आराम करें; तेज दर्द होने पर डॉक्टर से संपर्क करें।';
    }
    return 'Headaches commonly happen due to dehydration, lack of sleep, stress, eye strain, or fever. Drink water, rest in a quiet dim room, and consult a doctor if severe or frequent.';
  }
  if (/(cough|cold|throat|sneeze|ಕೆಮ್ಮು|ಶೀತ|खांसी|जुकाम)/i.test(q)) {
    if (lang === 'kn') {
      return 'ಕೆಮ್ಮು ಮತ್ತು ಶೀತ ಸಾಮಾನ್ಯವಾಗಿ ವೈರಲ್ ಸೋಂಕು ಅಥವಾ ಹವಾಮಾನ ಬದಲಾವಣೆಯಿಂದ ಬರುತ್ತವೆ. ಬಿಸಿ ನೀರು, ಹಬೆ ತೆಗೆದುಕೊಳ್ಳುವುದು ಮತ್ತು ವಿಶ್ರಾಂತಿ ಸಹಾಯಕ. 1 ವಾರಕ್ಕಿಂತ ಹೆಚ್ಚು ಇದ್ದರೆ ವೈದ್ಯರನ್ನು ತೋರಿಸಿ.';
    }
    if (lang === 'hi') {
      return 'खांसी और जुकाम आमतौर पर वायरल संक्रमण या मौसम बदलने से होते हैं। गुनगुना पानी, भाप और आराम करें। 1 सप्ताह से अधिक रहने पर डॉक्टर से दिखाएं।';
    }
    return 'Cough and cold usually come from viral infections, weather changes, or dust/allergies. Warm fluids, steam inhalation, and rest help mild cases. See a doctor if it lasts over 1 week.';
  }
  if (/(stomach|abdomen|vomit|diarrhea|loose motion|gas|acidity|ಹೊಟ್ಟೆ|ವಾಂತಿ|पेट|उल्टी|दस्त)/i.test(q)) {
    if (lang === 'kn') {
      return 'ಹೊಟ್ಟೆ ನೋವು, ವಾಂತಿ ಅಥವಾ ಭೇದಿ ಕಲುಷಿತ ಆಹಾರ/ನೀರು ಅಥವಾ ಅಸಿಡಿಟಿಯಿಂದ ಬರಬಹುದು. ORS ಮತ್ತು ಕುದಿಸಿದ ನೀರು ಕುಡಿಯಿರಿ; ತೀವ್ರವಾಗಿದ್ದರೆ ವೈದ್ಯರನ್ನು ಸಂಪರ್ಕಿಸಿ.';
    }
    if (lang === 'hi') {
      return 'पेट दर्द, उल्टी या दस्त दूषित भोजन/पानी या एसिडिटी के कारण हो सकते हैं। ORS और उबला पानी पिएं; आराम न मिले तो डॉक्टर से मिलें।';
    }
    return 'Stomach pain, vomiting, or loose motions often come from contaminated food/water or acidity. Sip ORS frequently, eat light food, and consult a doctor if persistent.';
  }
  if (/(weak|fatigue|tired|dizzy|dizziness|ಸುಸ್ತು|ದೌರ್ಬಲ್ಯ|कमजोरी|चक्कर)/i.test(q)) {
    if (lang === 'kn') {
      return 'ಸುಸ್ತು ಅಥವಾ ತಲೆತಿರುಗುವಿಕೆ ನಿರ್ಜಲೀಕರಣ, ಕಡಿಮೆ ಹಿಮೋಗ್ಲೋಬಿನ್ (ರಕ್ತಹೀನತೆ) ಅಥವಾ ನಿದ್ರೆಯ ಕೊರತೆಯಿಂದ ಆಗಬಹುದು. ಪೌಷ್ಟಿಕ ಆಹಾರ ಮತ್ತು ORS ಸೇವಿಸಿ; ರಕ್ತ ಪರೀಕ್ಷೆ (Hb/CBC) ಮಾಡಿಸಿ.';
    }
    if (lang === 'hi') {
      return 'कमजोरी या चक्कर पानी की कमी, कम हीमोग्लोबिन या नींद की कमी से हो सकते हैं। संतुलित आहार और ORS लें तथा Hb/CBC जांच कराएं।';
    }
    return 'Weakness or dizziness can be caused by dehydration, low hemoglobin (anemia), or poor sleep. Eat balanced meals, drink water/ORS, and consider a Hemoglobin (Hb) or CBC test.';
  }
  if (/(appointment|book.*doctor|how to book|ಅಪಾಯಿಂಟ್|अपॉइंटमेंट)/i.test(q)) {
    if (lang === 'kn') return '"ಅಪಾಯಿಂಟ್‌ಮೆಂಟ್" ಟ್ಯಾಬ್ ತೆರೆದು ವೈದ್ಯರು, ದಿನಾಂಕ, ಸಮಯ ಮತ್ತು ವಿಧಾನವನ್ನು ಆಯ್ಕೆ ಮಾಡಿ ಬುಕ್ ಮಾಡಿ.';
    if (lang === 'hi') return '"अपॉइंटमेंट" टैब खोलें, डॉक्टर, तारीख, समय और माध्यम चुनकर बुक करें।';
    return 'Open the "Appointments" tab, choose a Doctor, Date, Time Slot, and Mode (Video or In Person), enter your reason, and click "Book".';
  }
  if (/(medicine|stock|pharmacy|tablet|ಔಷಧ|दवा)/i.test(q)) {
    if (lang === 'kn') return '"ಔಷಧಿಗಳು" ಟ್ಯಾಬ್‌ನಲ್ಲಿ ಔಷಧದ ಹೆಸರು ಅಥವಾ ಊರನ್ನು ಹುಡುಕಿ ವಿವಿಧ ಆಸ್ಪತ್ರೆಗಳ ದಾಸ್ತಾನು ನೋಡಬಹುದು.';
    if (lang === 'hi') return '"दवाइयां" टैब में दवा का नाम या क्षेत्र खोजकर विभिन्न अस्पतालों का स्टॉक देखें।';
    return 'Open the "Medicines" tab to search by medicine name or area (e.g., Hassan) and view stock quantities across hospitals.';
  }
  if (/(test|lab|blood|diagnosis|diagnostic|report|ಪರೀಕ್ಷೆ|जांच|रिपोर्ट)/i.test(q)) {
    if (lang === 'kn') return '"ಪರೀಕ್ಷೆಗಳು" ಟ್ಯಾಬ್ ಮೂಲಕ ಲ್ಯಾಬ್ ಪರೀಕ್ಷೆ ಬುಕ್ ಮಾಡಿ ಮತ್ತು ವರದಿ ಸಿದ್ಧವಾದಾಗ ಡೌನ್‌ಲೋಡ್ ಮಾಡಿ.';
    if (lang === 'hi') return '"जांच / लैब" टैब से लैब टेस्ट बुक करें और रिपोर्ट तैयार होने पर डाउनलोड करें।';
    return 'Open the "Diagnostics" tab to book lab tests. Once marked Report Ready, click "View / Download Report".';
  }

  if (lang === 'kn') {
    return `ನಿಮ್ಮ ಪ್ರಶ್ನೆ ("${txt}") ಅರ್ಥವಾಗಿದೆ. ಜ್ವರ, ಕೆಮ್ಮು, ತಲೆನೋವು ಅಥವಾ ಹೊಟ್ಟೆ ನೋವಿನಂತಹ ಲಕ್ಷಣಗಳನ್ನು ತಿಳಿಸಿ, ಅಥವಾ ಅಪಾಯಿಂಟ್‌ಮೆಂಟ್ ಟ್ಯಾಬ್ ಬಳಸಿ / 104 ಗೆ ಕರೆ ಮಾಡಿ.`;
  }
  if (lang === 'hi') {
    return `मैंने आपका प्रश्न ("${txt}") समझा। कृपया बुखार, खांसी, सिरदर्द या पेट दर्द जैसे लक्षण बताएं, या अपॉइंटमेंट टैब का उपयोग करें / 104 पर कॉल करें।`;
  }
  return `I understand you are asking about: "${txt}". For specific medical advice, share your main symptoms (like fever, cough, headache, or stomach pain) or book a consultation in the "Appointments" tab, or call 104.`;
}

// Language switcher pill component
function LangSwitcher() {
  const { lang, setLang } = useI18n();
  return (
    <div className="flex bg-black/15 p-0.5 rounded-lg text-[10px] font-bold">
      {[['en', 'EN'], ['kn', 'ಕನ್ನಡ'], ['hi', 'हिंदी']].map(([code, label]) => (
        <button
          key={code}
          type="button"
          onClick={() => setLang(code)}
          className={`px-2 py-1 rounded ${lang === code ? 'bg-white text-teal-900' : 'text-white/90'}`}
        >
          {label}
        </button>
      ))}
    </div>
  );
}

// Emergency helpline modal for 108 and 104
function EmergencyModal({ open, onClose }) {
  const { t } = useI18n();
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 bg-slate-900/70 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-sm w-full overflow-hidden shadow-2xl">
        <div className="bg-rose-600 text-white p-4 flex justify-between items-center">
          <h3 className="font-bold text-sm">{t('emgTitle')}</h3>
          <button type="button" onClick={onClose} className="font-bold">✕</button>
        </div>
        <div className="p-5 text-center space-y-3">
          <p className="text-xs text-slate-600">{t('emgDesc')}</p>
          <div className="grid grid-cols-2 gap-2">
            <a href="tel:108" className="py-3 bg-rose-600 text-white rounded-xl font-extrabold text-lg">108</a>
            <a href="tel:104" className="py-3 bg-teal-700 text-white rounded-xl font-extrabold text-lg">104</a>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const [db, setDb] = useState(() => {
    try {
      const s = localStorage.getItem('rc_react_db_v1');
      if (s) {
        const parsed = JSON.parse(s);
        if (parsed && Array.isArray(parsed.facilities)) {
          parsed.facilities = parsed.facilities.map((f) => ({
            ...f,
            approval: f.approval || 'APPROVED'
          }));
        }
        return parsed;
      }
    } catch {
      // ignore storage read error
    }
    return JSON.parse(JSON.stringify(INITIAL_DB));
  });
  const [lang, setLang] = useState(() => {
    try { return localStorage.getItem('rc_react_lang') || 'en'; } catch { return 'en'; }
  });
  const [userId, setUserId] = useState(() => {
    try { return sessionStorage.getItem('rc_react_uid') || null; } catch { return null; }
  });
  const [view, setView] = useState(() => (userId ? 'portal' : 'auth'));
  const [authMode, setAuthMode] = useState('login');
  const [activeTab, setActiveTab] = useState('dashboard');
  const [toast, setToast] = useState(null);

  // Filters & search
  const [facSearch, setFacSearch] = useState('');
  const [medSearch, setMedSearch] = useState('');
  const [medFacFilter, setMedFacFilter] = useState('ALL');
  const [ownerAptFacFilter, setOwnerAptFacFilter] = useState('ALL');
  const [ownerDiagFacFilter, setOwnerDiagFacFilter] = useState('ALL');
  const [ownerRefFacFilter, setOwnerRefFacFilter] = useState('ALL');
  const [historyPatId, setHistoryPatId] = useState('');

  // Modals & media
  const [selectedReport, setSelectedReport] = useState(null);
  const [reportEntryBooking, setReportEntryBooking] = useState(null);
  const [reportSummaryInput, setReportSummaryInput] = useState('');
  const [videoCallApt, setVideoCallApt] = useState(null);
  const [videoErr, setVideoErr] = useState('');
  const [videoMuted, setVideoMuted] = useState(false);
  const [videoCamOff, setVideoCamOff] = useState(false);
  const [remoteConnected, setRemoteConnected] = useState(false);
  const videoRef = useRef(null);
  const remoteVideoRef = useRef(null);
  const streamRef = useRef(null);
  const pcRef = useRef(null);

  // AI Mic
  const [aiInput, setAiInput] = useState('');
  const [aiMicStatus, setAiMicStatus] = useState('');
  const [aiListening, setAiListening] = useState(false);
  const recognitionRef = useRef(null);

  // Feedback / status messages
  const [err, setErr] = useState('');
  const [msg, setMsg] = useState('');
  const [emergencyOpen, setEmergencyOpen] = useState(false);

  // Auth form states
  const [loginId, setLoginId] = useState('');
  const [loginPw, setLoginPw] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [mfaUser, setMfaUser] = useState(null);
  const [mfaInput, setMfaInput] = useState('');
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regMobile, setRegMobile] = useState('');
  const [regRole, setRegRole] = useState('PATIENT');
  const [regFac, setRegFac] = useState('FAC-1');
  const [regNewFacName, setRegNewFacName] = useState('');
  const [regNewFacType, setRegNewFacType] = useState('RURAL_HOSPITAL');
  const [regNewFacDistrict, setRegNewFacDistrict] = useState('');
  const [regNewFacAddress, setRegNewFacAddress] = useState('');
  const [regNewFacPhone, setRegNewFacPhone] = useState('');
  const [regNewFacHours, setRegNewFacHours] = useState('24x7 Emergency & OPD');
  const [regNewFacServices, setRegNewFacServices] = useState('Emergency, General Medicine, Laboratory, Pharmacy');
  const [regPw, setRegPw] = useState('');
  const [regCpw, setRegCpw] = useState('');

  const [backendConnected, setBackendConnected] = useState(false);
  const hydratedFromServerRef = useRef(false);

  // Read optional runtime overrides safely
  const readEnvConfig = (key, fallback = '') => {
    try {
      if (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env[key]) {
        return String(import.meta.env[key]);
      }
      const g = typeof globalThis !== 'undefined' ? globalThis : {};
      if (g.__RURALCARE_ENV__ && g.__RURALCARE_ENV__[key]) return String(g.__RURALCARE_ENV__[key]);
      if (g.process && g.process.env && g.process.env[key]) return String(g.process.env[key]);
      if (typeof window !== 'undefined' && window.__RURALCARE_ENV__ && window.__RURALCARE_ENV__[key]) {
        return String(window.__RURALCARE_ENV__[key]);
      }
    } catch {
      // ignore lookup error
    }
    return fallback;
  };

  const isLocalHost =
    typeof window !== 'undefined' && /^(localhost|127\.0\.0\.1)$/i.test(window.location.hostname || '');
  const apiBaseUrl = readEnvConfig(
    'VITE_API_BASE_URL',
    isLocalHost ? 'http://localhost:4000/api' : ''
  ).replace(/\/$/, '');
  const webrtcSignalingUrl = readEnvConfig('VITE_WEBRTC_SIGNALING_URL', 'ws://localhost:4000');

  const wsRef = useRef(null);
  const [signalingStatus, setSignalingStatus] = useState('Disconnected');
  const [peerJoined, setPeerJoined] = useState(false);

  // Create and configure RTCPeerConnection for 2-way audio/video
  const ensurePeerConnection = (socket, localStream) => {
    if (pcRef.current) return pcRef.current;
    const pc = new RTCPeerConnection({
      iceServers: [{ urls: 'stun:stun.l.google.com:19302' }]
    });

    if (localStream) {
      localStream.getTracks().forEach((track) => {
        pc.addTrack(track, localStream);
      });
    }

    pc.ontrack = (event) => {
      const [remoteStream] = event.streams || [];
      if (remoteStream && remoteVideoRef.current) {
        remoteVideoRef.current.srcObject = remoteStream;
        remoteVideoRef.current.play().catch(() => {});
      } else if (event.track && remoteVideoRef.current) {
        const currentStream = remoteVideoRef.current.srcObject || new MediaStream();
        currentStream.addTrack(event.track);
        remoteVideoRef.current.srcObject = currentStream;
        remoteVideoRef.current.play().catch(() => {});
      }
      setRemoteConnected(true);
    };

    pc.onicecandidate = (event) => {
      if (event.candidate && socket && socket.readyState === 1) {
        socket.send(JSON.stringify({ type: 'ice-candidate', candidate: event.candidate }));
      }
    };

    pc.onconnectionstatechange = () => {
      if (pc.connectionState === 'connected') {
        setRemoteConnected(true);
      } else if (
        pc.connectionState === 'disconnected' ||
        pc.connectionState === 'failed' ||
        pc.connectionState === 'closed'
      ) {
        setRemoteConnected(false);
      }
    };

    pcRef.current = pc;
    return pc;
  };

  const actions = useMemo(
    () => ({
      addSecurityEvent: (type, actor, detail) => {
        setDb((prev) => ({
          ...prev,
          securityEvents: [
            { id: uid('SEC'), type, actor, detail, at: new Date().toISOString() },
            ...(prev.securityEvents || []).slice(0, 99)
          ]
        }));
      }
    }),
    []
  );

  // Hydrate persisted state from backend server if available
  useEffect(() => {
    if (!apiBaseUrl) return;
    let active = true;

    const pullFromServer = async () => {
      try {
        const res = await fetch(`${apiBaseUrl}/state`, { cache: 'no-store' });
        if (!res.ok) return;
        const data = await res.json().catch(() => ({}));
        if (!active) return;
        setBackendConnected(true);
        if (data && data.state && typeof data.state === 'object' && Array.isArray(data.state.users)) {
          hydratedFromServerRef.current = true;
          setDb((prev) => {
            const prevStr = JSON.stringify(prev);
            const next = { ...prev, ...data.state };
            return JSON.stringify(next) === prevStr ? prev : next;
          });
        } else {
          hydratedFromServerRef.current = true;
        }
      } catch {
        if (active) setBackendConnected(false);
      }
    };

    pullFromServer();
    const timer = setInterval(pullFromServer, 5000);
    window.addEventListener('focus', pullFromServer);

    return () => {
      active = false;
      clearInterval(timer);
      window.removeEventListener('focus', pullFromServer);
    };
  }, [apiBaseUrl]);
  // Persist to localStorage and sync updates to backend server
  useEffect(() => {
    try {
      localStorage.setItem('rc_react_db_v1', JSON.stringify(db));
    } catch {
      // ignore storage write error
    }
    if (!apiBaseUrl || !hydratedFromServerRef.current) return;
    const timer = setTimeout(() => {
      fetch(`${apiBaseUrl}/state`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ state: db })
      })
        .then((r) => {
          if (r.ok) setBackendConnected(true);
        })
        .catch(() => setBackendConnected(false));
    }, 250);
    return () => clearTimeout(timer);
  }, [db, apiBaseUrl]);

  useEffect(() => {
    try {
      localStorage.setItem('rc_react_lang', lang);
    } catch {
      // ignore error
    }
  }, [lang]);

  useEffect(() => {
    try {
      if (userId) sessionStorage.setItem('rc_react_uid', userId);
      else sessionStorage.removeItem('rc_react_uid');
    } catch {
      // ignore error
    }
  }, [userId]);

  const getUser = (id) => db.users.find((x) => x.id === id);
  const getFac = (id) => db.facilities.find((x) => x.id === id);
  const currentUser = useMemo(() => (userId ? db.users.find((x) => x.id === userId) || null : null), [db.users, userId]);
  const t = (k) => (I18N[lang] && I18N[lang][k]) || I18N.en[k] || k;
  const tStatus = (s) => t('status_' + s) || String(s || '').replace(/_/g, ' ');
  const notify = (text) => {
    setToast(text);
    setTimeout(() => setToast(null), 3500);
  };

  const getMyAiMessages = () => {
    const key = userId || 'guest';
    if (!db.aiChats) return [];
    return db.aiChats[key] || [
      { role: 'ai', text: 'Hello! I am your RuralCare AI Health Assistant. Tap the microphone to speak or type your symptoms in English, Kannada, or Hindi.' }
    ];
  };

  const clearAuthForms = () => {
    setLoginId('');
    setLoginPw('');
    setShowPw(false);
    setMfaUser(null);
    setMfaInput('');
    setRegName('');
    setRegEmail('');
    setRegMobile('');
    setRegRole('PATIENT');
    setRegFac('FAC-1');
    setRegNewFacName('');
    setRegNewFacType('RURAL_HOSPITAL');
    setRegNewFacDistrict('');
    setRegNewFacAddress('');
    setRegNewFacPhone('');
    setRegNewFacHours('24x7 Emergency & OPD');
    setRegNewFacServices('Emergency, General Medicine, Laboratory, Pharmacy');
    setRegPw('');
    setRegCpw('');
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setErr('');
    setMsg('');
    const id = loginId.trim().toLowerCase();
    const u = db.users.find(
      (x) =>
        (x.email && x.email.toLowerCase() === id) ||
        (x.mobile && x.mobile === id) ||
        (x.publicCode && x.publicCode.toLowerCase() === id) ||
        (x.code && x.code.toLowerCase() === id)
    );
    if (!u) {
      actions.addSecurityEvent('FAILED_LOGIN', loginId, 'Unknown account login attempt');
      return setErr('Invalid email, mobile number, or password.');
    }
    const inputHash = await hashPassword(loginPw);
    const matchesPassword = (u.passwordHash && u.passwordHash === inputHash) || (u.password && u.password === loginPw);
    if (!matchesPassword) {
      actions.addSecurityEvent('FAILED_LOGIN', u.email || u.publicCode || u.code, 'Wrong password');
      return setErr('Invalid email, mobile number, or password.');
    }
    if (u.role === 'PLATFORM_OWNER') {
      if (u.status !== 'ACTIVE') return setErr(`Account status is ${u.status}.`);
      setAuthMode('owner');
      setMfaUser(u);
      setErr('');
      setMsg('Enter your 6-digit MFA code to continue.');
      return;
    }
    if (u.status === 'PENDING_VERIFICATION') {
      return setErr('Your Doctor account is awaiting verification by a Hospital Administrator or Platform Owner.');
    }
    if (u.status === 'PENDING_APPROVAL') {
      return setErr('Your Hospital Admin account and hospital registration are awaiting Platform Owner approval.');
    }
    if (u.status !== 'ACTIVE') {
      return setErr(`Account status is ${u.status}.`);
    }
    clearAuthForms();
    setUserId(u.id);
    setView('portal');
    setActiveTab('dashboard');
    setErr('');
    setMsg('');
    actions.addSecurityEvent('LOGIN_SUCCESS', u.email || u.publicCode || u.code, `${u.role} signed in`);
    notify(`Signed in as ${u.fullName || u.name}.`);
  };

  const handleOwnerMfa = (e) => {
    e.preventDefault();
    setErr('');
    const expectedMfa = String(mfaUser?.mfaCode || mfaUser?.mfa || '246810');
    if (!mfaUser || mfaInput.trim() !== expectedMfa) {
      actions.addSecurityEvent('OWNER_MFA_FAILED', mfaUser?.email || 'owner', 'Invalid MFA code entered');
      return setErr('Invalid 6-digit MFA code.');
    }
    const owner = mfaUser;
    clearAuthForms();
    setUserId(owner.id);
    setView('portal');
    setActiveTab('dashboard');
    setErr('');
    setMsg('');
    actions.addSecurityEvent('OWNER_LOGIN_MFA_VERIFIED', owner.email, 'Platform Owner authenticated with MFA');
    notify(`Signed in as ${owner.fullName || owner.name}.`);
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setErr('');
    setMsg('');
    const digits = regMobile.replace(/\D/g, '').slice(-10);
    if (!regName.trim() || !regEmail.trim() || digits.length !== 10 || regPw.length < 6) {
      return setErr('Please fill all fields (valid 10-digit mobile and 6+ character password).');
    }
    if (!/^[a-z0-9._%+-]+@gmail\.com$/i.test(regEmail.trim())) {
      return setErr('Please enter a valid @gmail.com email address.');
    }
    if (regPw !== regCpw) return setErr('Passwords do not match.');

    const isNewHospitalAdmin = regRole === 'HOSPITAL_ADMIN' && regFac === 'NEW_HOSPITAL';
    if (isNewHospitalAdmin && (!regNewFacName.trim() || !regNewFacDistrict.trim())) {
      return setErr('Please enter the new hospital name and district to register the hospital.');
    }

    const pwHash = await hashPassword(regPw);
    const codeVal = `RC-${regRole.slice(0, 3)}-${Math.floor(1000 + Math.random() * 8999)}`;

    let assignedFacilityId = regRole === 'PATIENT' ? null : regFac;
    let newFacilityRecord = null;

    if (isNewHospitalAdmin) {
      assignedFacilityId = uid('FAC');
      newFacilityRecord = {
        id: assignedFacilityId,
        name: regNewFacName.trim(),
        type: regNewFacType || 'RURAL_HOSPITAL',
        district: regNewFacDistrict.trim(),
        address: regNewFacAddress.trim() || `${regNewFacDistrict.trim()} Main Road`,
        phone: regNewFacPhone.trim() || digits,
        hours: regNewFacHours.trim() || '24x7 Emergency & OPD',
        services: String(regNewFacServices || 'Emergency, General Medicine, Pharmacy')
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        approval: 'PENDING_APPROVAL'
      };
    }

    const initialStatus =
      regRole === 'DOCTOR'
        ? 'PENDING_VERIFICATION'
        : isNewHospitalAdmin
          ? 'PENDING_APPROVAL'
          : 'ACTIVE';

    const created = {
      id: uid('USR'),
      code: codeVal,
      publicCode: codeVal,
      name: regName.trim(),
      fullName: regName.trim(),
      email: regEmail.trim().toLowerCase(),
      mobile: digits,
      password: regPw,
      passwordHash: pwHash,
      role: regRole,
      status: initialStatus,
      facilityId: assignedFacilityId,
      verified: false,
      hasSmartphone: true
    };

    setDb((prev) => ({
      ...prev,
      facilities: newFacilityRecord ? [newFacilityRecord, ...prev.facilities] : prev.facilities,
      users: [created, ...prev.users]
    }));

    if (created.status === 'ACTIVE') {
      clearAuthForms();
      setUserId(created.id);
      setView('portal');
      setActiveTab('dashboard');
      setErr('');
      setMsg('');
    } else {
      clearAuthForms();
      setAuthMode('login');
      setErr('');
      setMsg(
        isNewHospitalAdmin
          ? `Hospital "${newFacilityRecord.name}" submitted! Awaiting Platform Owner approval before sign-in.`
          : 'Doctor account created! Awaiting Hospital Admin verification.'
      );
    }
  };

  const handleSendAi = (e) => {
    e.preventDefault();
    const txt = aiInput.trim();
    if (!txt) return;
    const key = userId || 'guest';
    const docs = db.users.filter((x) => x.role === 'DOCTOR' && x.status === 'ACTIVE');
    const triage = evaluateAiTriage(txt, lang, getMyAiMessages().length);
    const reply = triage.reply || generateAiReply(txt, lang, docs, getFac);
    setDb((prev) => {
      const existing = prev.aiChats?.[key] || getMyAiMessages();
      return {
        ...prev,
        aiChats: {
          ...(prev.aiChats || {}),
          [key]: [...existing, { role: 'user', text: txt }, { role: 'ai', text: reply }]
        }
      };
    });
    setAiInput('');
  };

  const openVideoCall = async (apt) => {
    setVideoCallApt(apt);
    setVideoErr('');
    setVideoMuted(false);
    setVideoCamOff(false);
    setPeerJoined(false);
    setRemoteConnected(false);

    let localStream = null;
    try {
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        localStream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
        streamRef.current = localStream;
        setTimeout(() => {
          if (videoRef.current) {
            videoRef.current.srcObject = localStream;
            videoRef.current.play().catch(() => {});
          }
        }, 50);
      } else {
        setVideoErr('Camera/mic API is unavailable in this browser. Open in Chrome/Edge on localhost or HTTPS.');
      }
    } catch {
      setVideoErr('Camera/microphone permission blocked or unavailable.');
    }

    try {
      if (wsRef.current) {
        try { wsRef.current.close(); } catch {}
        wsRef.current = null;
      }
      if (pcRef.current) {
        try { pcRef.current.close(); } catch {}
        pcRef.current = null;
      }
      if (typeof WebSocket !== 'undefined' && webrtcSignalingUrl) {
        setSignalingStatus('Connecting...');
        const socket = new WebSocket(webrtcSignalingUrl);
        wsRef.current = socket;
        socket.onopen = () => {
          setSignalingStatus('Connected');
          ensurePeerConnection(socket, localStream);
          socket.send(JSON.stringify({ type: 'join', roomId: apt.id, role: currentUser?.role || 'USER' }));
        };
        socket.onmessage = async (event) => {
          try {
            const payload = JSON.parse(String(event.data));
            if (payload.type === 'peer-joined') {
              setPeerJoined(true);
              const pc = ensurePeerConnection(socket, streamRef.current || localStream);
              const offer = await pc.createOffer();
              await pc.setLocalDescription(offer);
              if (socket.readyState === 1) {
                socket.send(JSON.stringify({ type: 'offer', sdp: pc.localDescription }));
              }
            } else if (payload.type === 'offer' && payload.sdp) {
              setPeerJoined(true);
              const pc = ensurePeerConnection(socket, streamRef.current || localStream);
              await pc.setRemoteDescription(new RTCSessionDescription(payload.sdp));
              const answer = await pc.createAnswer();
              await pc.setLocalDescription(answer);
              if (socket.readyState === 1) {
                socket.send(JSON.stringify({ type: 'answer', sdp: pc.localDescription }));
              }
            } else if (payload.type === 'answer' && payload.sdp && pcRef.current) {
              await pcRef.current.setRemoteDescription(new RTCSessionDescription(payload.sdp));
            } else if (payload.type === 'ice-candidate' && payload.candidate && pcRef.current) {
              try {
                await pcRef.current.addIceCandidate(new RTCIceCandidate(payload.candidate));
              } catch {
                // ignore candidate race before remote description
              }
            }
          } catch {}
        };
        socket.onerror = () => setSignalingStatus('Offline (Local Preview)');
        socket.onclose = () => setSignalingStatus('Disconnected');
      }
    } catch {
      setSignalingStatus('Offline (Local Preview)');
    }
  };

  const closeVideoCall = () => {
    if (pcRef.current) {
      try { pcRef.current.close(); } catch {}
      pcRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((tr) => tr.stop());
      streamRef.current = null;
    }
    if (wsRef.current) {
      try { wsRef.current.close(); } catch {}
      wsRef.current = null;
    }
    if (remoteVideoRef.current) {
      remoteVideoRef.current.srcObject = null;
    }
    setSignalingStatus('Disconnected');
    setPeerJoined(false);
    setRemoteConnected(false);
    setVideoCallApt(null);
    setVideoErr('');
  };

  const toggleVideoMute = () => {
    const next = !videoMuted;
    setVideoMuted(next);
    if (streamRef.current) streamRef.current.getAudioTracks().forEach((tr) => { tr.enabled = !next; });
  };

  const toggleVideoCam = () => {
    const next = !videoCamOff;
    setVideoCamOff(next);
    if (streamRef.current) streamRef.current.getVideoTracks().forEach((tr) => { tr.enabled = !next; });
  };

  const toggleAiMic = () => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) {
      setAiMicStatus('Voice input requires Chrome or Edge.');
      return;
    }
    if (aiListening && recognitionRef.current) {
      recognitionRef.current.stop();
      setAiListening(false);
      return;
    }
    try {
      const rec = new SR();
      recognitionRef.current = rec;
      rec.lang = lang === 'kn' ? 'kn-IN' : lang === 'hi' ? 'hi-IN' : 'en-IN';
      rec.onstart = () => { setAiListening(true); setAiMicStatus('Listening... speak now.'); };
      rec.onresult = (ev) => {
        if (ev.results[0]) setAiInput(ev.results[0][0].transcript);
        setAiMicStatus('Voice captured! Click Send.');
      };
      rec.onerror = () => { setAiListening(false); setAiMicStatus('Microphone permission blocked or unavailable.'); };
      rec.onend = () => { setAiListening(false); };
      rec.start();
    } catch {
      setAiMicStatus('Unable to start microphone in this browser.');
    }
  };

  const speakText = (text) => {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utt = new SpeechSynthesisUtterance(text);
    utt.lang = lang === 'kn' ? 'kn-IN' : lang === 'hi' ? 'hi-IN' : 'en-IN';
    window.speechSynthesis.speak(utt);
  };

  const downloadReport = (b) => {
    const txt = `RURALCARE CONNECT — DIAGNOSTIC REPORT\nTest: ${b.testName}\nPatient: ${getUser(b.patientId)?.name || getUser(b.patientId)?.fullName || 'Patient'}\nFacility: ${getFac(b.facilityId)?.name || '—'}\nOrdered By / Ref: ${b.orderedBy || 'Self'}\nDate: ${b.date}\nStatus: ${b.status}\n\nFindings:\n${b.reportSummary || 'Pending details.'}\n`;
    const blob = new Blob([txt], { type: 'text/plain;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Report_${b.id}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const downloadHistory = (patId) => {
    const pat = getUser(patId);
    if (!pat) return;
    const patName = pat.name || pat.fullName || 'Patient';
    const apts = db.appointments.filter((a) => a.patientId === patId);
    const diags = db.testBookings.filter((b) => b.patientId === patId);
    const refs = db.referrals.filter((r) => r.patientId === patId);
    const lines = [
      'RURALCARE CONNECT — MEDICAL HISTORY',
      `Patient: ${patName} (${pat.code || pat.publicCode || pat.id})`,
      `Village: ${pat.village || '—'}`,
      `Generated: ${today()}`,
      '',
      `APPOINTMENTS (${apts.length}):`,
      ...(apts.length ? apts.map((a) => `- ${a.date} ${a.slot || ''} | ${getUser(a.doctorId)?.name || getUser(a.doctorId)?.fullName || 'Doctor'} | ${a.reason} | ${a.status}`) : ['- None']),
      '',
      `DIAGNOSTICS (${diags.length}):`,
      ...(diags.length ? diags.map((b) => `- ${b.date} | ${b.testName} (${getFac(b.facilityId)?.name || '—'}) | ${b.status}${b.reportSummary ? '\n  Report: ' + b.reportSummary : ''}`) : ['- None']),
      '',
      `REFERRALS (${refs.length}):`,
      ...(refs.length ? refs.map((r) => `- ${r.date} | ${getFac(r.fromFacilityId)?.name || '—'} -> ${getFac(r.toFacilityId)?.name || '—'} | ${r.reason} | ${r.status}`) : ['- None'])
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Medical_History_${patName.replace(/\s+/g, '_')}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    if (currentUser) setMsg(`Downloaded medical history for ${patName}.`);
  };

  const renderAuth = () => (
    <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white border border-slate-200 rounded-2xl shadow-xl overflow-hidden">
        <div className={`${authMode === 'owner' ? 'bg-slate-900' : 'bg-teal-800'} text-white p-5`}>
          <h1 className="font-extrabold text-lg">{authMode === 'owner' ? 'Platform Owner (MFA)' : t('app')}</h1>
          <p className="text-[11px] opacity-80">{t('tag')}</p>
        </div>
        <div className="p-5 space-y-4">
          {authMode !== 'owner' && (
            <div className="grid grid-cols-2 gap-1 bg-slate-100 p-1 rounded-xl text-xs font-bold">
              <button type="button" onClick={() => { setAuthMode('login'); setErr(''); setMsg(''); }} className={`py-2 rounded-lg ${authMode === 'login' ? 'bg-white text-teal-800 shadow-sm' : 'text-slate-600'}`}>{t('signIn')}</button>
              <button type="button" onClick={() => { setAuthMode('register'); setErr(''); setMsg(''); }} className={`py-2 rounded-lg ${authMode === 'register' ? 'bg-white text-teal-800 shadow-sm' : 'text-slate-600'}`}>{t('register')}</button>
            </div>
          )}
          {err && <div className="p-3 bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold rounded-xl">{err}</div>}
          {msg && (
            <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold rounded-xl">{msg}</div>
          )}

          {authMode === 'login' && (
            <form onSubmit={handleLogin} className="space-y-3">
              <input
                value={loginId}
                onChange={(e) => setLoginId(e.target.value)}
                required
                placeholder="Email, Mobile, or User ID"
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl"
              />
              <div className="relative">
                <input
                  value={loginPw}
                  onChange={(e) => setLoginPw(e.target.value)}
                  required
                  type={showPw ? 'text' : 'password'}
                  placeholder={t('password')}
                  className="w-full px-3 py-2 pr-10 text-sm border border-slate-300 rounded-xl"
                />
                <button
                  type="button"
                  onClick={() => setShowPw(!showPw)}
                  className="absolute right-2.5 top-2.5 text-slate-400"
                >
                  {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              <button
                type="submit"
                className="w-full py-2.5 bg-teal-700 hover:bg-teal-800 text-white font-bold text-sm rounded-xl"
              >
                {t('signIn')}
              </button>
            </form>
          )}

          {authMode === 'owner' && mfaUser && (
            <form onSubmit={handleOwnerMfa} className="space-y-3">
              <p className="text-xs text-slate-600">Enter 6-digit MFA code for <strong>{mfaUser.email}</strong>:</p>
              <input value={mfaInput} onChange={(e) => setMfaInput(e.target.value)} required maxLength={6} placeholder="6-digit MFA Code" className="w-full px-3 py-2 text-center tracking-widest font-bold border border-slate-300 rounded-xl" />
              <button type="submit" className="w-full py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-sm rounded-xl">Verify MFA &amp; Enter</button>
              <button type="button" onClick={() => { setAuthMode('login'); setMfaUser(null); setMfaInput(''); }} className="w-full text-xs font-bold text-slate-600">Cancel</button>
            </form>
          )}

          {authMode === 'register' && (
            <form onSubmit={handleRegister} className="space-y-2.5">
              <input value={regName} onChange={(e) => setRegName(e.target.value)} required placeholder="Full Name" className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl" />
              <input value={regEmail} onChange={(e) => setRegEmail(e.target.value)} required type="email" placeholder="Gmail Address (name@gmail.com)" className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl" />
              <input value={regMobile} onChange={(e) => setRegMobile(e.target.value)} required placeholder="10-digit Mobile" className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl" />
              <select
                value={regRole}
                onChange={(e) => {
                  const nextRole = e.target.value;
                  setRegRole(nextRole);
                  if (nextRole !== 'HOSPITAL_ADMIN' && regFac === 'NEW_HOSPITAL') {
                    setRegFac('FAC-1');
                  }
                }}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl bg-white"
              >
                <option value="PATIENT">Patient</option>
                <option value="ASHA">ASHA Worker</option>
                <option value="DOCTOR">Doctor</option>
                <option value="HOSPITAL_ADMIN">Hospital Admin</option>
                <option value="PHARMACY_STAFF">Pharmacy Staff</option>
                <option value="LAB_STAFF">Lab Staff</option>
              </select>
              {regRole !== 'PATIENT' && (
                <select
                  value={regFac}
                  onChange={(e) => setRegFac(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl bg-white"
                >
                  {db.facilities
                    .filter((f) => f.approval !== 'REJECTED')
                    .map((f) => (
                      <option key={f.id} value={f.id}>
                        {f.name} ({f.district}){f.approval === 'PENDING_APPROVAL' ? ' • Pending' : ''}
                      </option>
                    ))}
                  {regRole === 'HOSPITAL_ADMIN' && (
                    <option value="NEW_HOSPITAL">+ Register a New Hospital / Facility</option>
                  )}
                </select>
              )}
              {regRole === 'HOSPITAL_ADMIN' && regFac === 'NEW_HOSPITAL' && (
                <div className="p-3 bg-teal-50 border border-teal-200 rounded-xl space-y-2 text-xs">
                  <p className="font-bold text-teal-900">New Hospital Registration Details</p>
                  <input
                    value={regNewFacName}
                    onChange={(e) => setRegNewFacName(e.target.value)}
                    required
                    placeholder="Hospital / Facility Name"
                    className="w-full px-3 py-1.5 border border-teal-300 rounded-lg bg-white"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <select
                      value={regNewFacType}
                      onChange={(e) => setRegNewFacType(e.target.value)}
                      className="px-3 py-1.5 border border-teal-300 rounded-lg bg-white"
                    >
                      <option value="RURAL_HOSPITAL">RURAL_HOSPITAL</option>
                      <option value="PHC">PHC</option>
                      <option value="DISTRICT_HOSPITAL">DISTRICT_HOSPITAL</option>
                      <option value="PHARMACY">PHARMACY</option>
                      <option value="DIAGNOSTIC_LAB">DIAGNOSTIC_LAB</option>
                    </select>
                    <input
                      value={regNewFacDistrict}
                      onChange={(e) => setRegNewFacDistrict(e.target.value)}
                      required
                      placeholder="District / Area"
                      className="px-3 py-1.5 border border-teal-300 rounded-lg bg-white"
                    />
                  </div>
                  <input
                    value={regNewFacAddress}
                    onChange={(e) => setRegNewFacAddress(e.target.value)}
                    placeholder="Street Address"
                    className="w-full px-3 py-1.5 border border-teal-300 rounded-lg bg-white"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      value={regNewFacPhone}
                      onChange={(e) => setRegNewFacPhone(e.target.value)}
                      placeholder="Hospital Phone"
                      className="px-3 py-1.5 border border-teal-300 rounded-lg bg-white"
                    />
                    <input
                      value={regNewFacHours}
                      onChange={(e) => setRegNewFacHours(e.target.value)}
                      placeholder="Operating Hours"
                      className="px-3 py-1.5 border border-teal-300 rounded-lg bg-white"
                    />
                  </div>
                  <input
                    value={regNewFacServices}
                    onChange={(e) => setRegNewFacServices(e.target.value)}
                    placeholder="Services (comma-separated)"
                    className="w-full px-3 py-1.5 border border-teal-300 rounded-lg bg-white"
                  />
                </div>
              )}
              <input value={regPw} onChange={(e) => setRegPw(e.target.value)} required type="password" placeholder="Password (min 6 chars)" className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl" />
              <input value={regCpw} onChange={(e) => setRegCpw(e.target.value)} required type="password" placeholder="Confirm Password" className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl" />
              <button type="submit" className="w-full py-2.5 bg-teal-700 text-white font-bold text-sm rounded-xl">Create Account</button>
            </form>
          )}

          <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
            <button type="button" onClick={() => setView('home')} className="font-bold text-slate-600 hover:text-teal-800">{t('dir')}</button>
            <button type="button" onClick={() => setEmergencyOpen(true)} className="font-bold text-rose-600 hover:underline">{t('emg')}</button>
          </div>
        </div>
      </div>
    </div>
  );

  const renderHome = () => {
    const q = facSearch.toLowerCase();
    const list = db.facilities.filter(
      (f) => f.approval === 'APPROVED' && `${f.name} ${f.district} ${f.type}`.toLowerCase().includes(q)
    );
    return (
      <div className="min-h-screen bg-slate-50">
        <header className="bg-white border-b border-slate-200 px-5 py-3 flex items-center justify-between">
          <span className="font-extrabold text-teal-800">{t('app')}</span>
          <div className="flex items-center gap-2">
            <div className="bg-teal-800 rounded-lg p-0.5"><LangSwitcher /></div>
            <button type="button" onClick={() => setEmergencyOpen(true)} className="px-3 py-2 bg-rose-600 text-white text-xs font-bold rounded-xl">{t('emg')}</button>
            {currentUser
              ? <button type="button" onClick={() => setView('portal')} className="px-4 py-2 bg-teal-700 text-white text-xs font-bold rounded-xl">Portal</button>
              : <button type="button" onClick={() => setView('auth')} className="px-4 py-2 bg-teal-700 text-white text-xs font-bold rounded-xl">{t('signIn')}</button>}
          </div>
        </header>
        <main className="max-w-5xl mx-auto p-5 space-y-4">
          <input value={facSearch} onChange={(e) => setFacSearch(e.target.value)} placeholder="Search hospital, PHC, pharmacy, Hassan..." className="w-full px-4 py-2.5 border border-slate-300 rounded-xl bg-white text-sm" />
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {list.map((f) => (
              <div key={f.id} className="bg-white border border-slate-200 rounded-2xl p-4 space-y-1.5">
                <span className="text-[10px] font-bold bg-teal-50 text-teal-800 px-2 py-0.5 rounded-full">{f.type}</span>
                <h3 className="font-bold text-slate-900">{f.name}</h3>
                <p className="text-xs text-slate-500">{f.address}</p>
                <p className="text-xs font-semibold text-teal-700">{f.phone}</p>
              </div>
            ))}
          </div>
        </main>
      </div>
    );
  };

  const renderPortal = () => {
    const u = currentUser;
    if (!u) return renderAuth();
    const isOwner = u.role === 'PLATFORM_OWNER';
    const isAdmin = u.role === 'HOSPITAL_ADMIN';
    const isPatient = u.role === 'PATIENT';
    const isDoctor = u.role === 'DOCTOR';
    const isAsha = u.role === 'ASHA';
    const isPharm = u.role === 'PHARMACY_STAFF';
    const isLab = u.role === 'LAB_STAFF';

    const doctors = db.users.filter((x) => x.role === 'DOCTOR' && x.status === 'ACTIVE');
    const patients = db.users.filter((x) => x.role === 'PATIENT');

    const myAppointments = db.appointments.filter((a) =>
      isOwner ? (ownerAptFacFilter === 'ALL' || a.facilityId === ownerAptFacFilter)
        : isPatient ? a.patientId === u.id
          : isDoctor ? a.doctorId === u.id
            : isAdmin ? a.facilityId === u.facilityId
              : isAsha ? a.bookedById === u.id : false
    );
    const aptCompleted = myAppointments.filter((a) => a.status === 'COMPLETED').length;

    const myReferrals = db.referrals.filter((r) =>
      isOwner ? (ownerRefFacFilter === 'ALL' || r.fromFacilityId === ownerRefFacFilter || r.toFacilityId === ownerRefFacFilter)
        : isPatient ? r.patientId === u.id
          : isDoctor ? (r.toDoctorId === u.id || r.fromDoctorId === u.id)
            : isAdmin ? (r.fromFacilityId === u.facilityId || r.toFacilityId === u.facilityId)
              : isAsha
    );

    const myTestBookings = db.testBookings.filter((b) =>
      isOwner ? (ownerDiagFacFilter === 'ALL' || b.facilityId === ownerDiagFacFilter)
        : isPatient ? b.patientId === u.id
          : isDoctor ? (b.orderedById === u.id || b.orderedBy === u.name)
            : (isAdmin || isLab) ? b.facilityId === u.facilityId
              : isAsha
    );
    const diagDone = myTestBookings.filter((b) => b.status === 'REPORT_READY').length;

    const medList = db.medicines.filter((m) => {
      if (medFacFilter !== 'ALL' && m.facilityId !== medFacFilter) return false;
      if (!medSearch.trim()) return true;
      const fac = getFac(m.facilityId);
      return `${m.name} ${fac?.name || ''} ${fac?.district || ''}`.toLowerCase().includes(medSearch.toLowerCase());
    });

    const myTransfers = db.transfers.filter((tr) => (isPharm ? (tr.fromFacilityId === u.facilityId || tr.toFacilityId === u.facilityId) : true));
    const effectiveHistPatId = isPatient ? u.id : (historyPatId || patients[0]?.id || '');
    const histPat = getUser(effectiveHistPatId);
    const histApts = db.appointments.filter((a) => a.patientId === effectiveHistPatId);
    const histDiags = db.testBookings.filter((b) => b.patientId === effectiveHistPatId);
    const histRefs = db.referrals.filter((r) => r.patientId === effectiveHistPatId);

    let tabs = ['dashboard'];
    if (isPharm) tabs = ['dashboard', 'medicines', 'transfers'];
    else if (isLab) tabs = ['dashboard', 'diagnostics', 'medicines'];
    else if (isAdmin || isOwner) tabs = ['dashboard', 'appointments', 'medicines', 'diagnostics', 'referrals', 'users', 'facilities'];
    else tabs = ['dashboard', 'ai', 'appointments', 'medicines', 'diagnostics', 'referrals', 'history'];

    const maxComp = Math.max(myAppointments.length, myTestBookings.length, myReferrals.length, 4);

    return (
      <div className="min-h-screen bg-slate-50 flex flex-col">
        <header className={`${isOwner ? 'bg-slate-900' : 'bg-teal-800'} text-white px-5 py-3 flex flex-wrap items-center justify-between gap-2`}>
          <div>
            <h1 className="font-bold text-sm">{t('app')}</h1>
            <p className="text-[11px] opacity-80">{u.name} • {u.role}{u.facilityId ? ` • ${getFac(u.facilityId)?.name || ''}` : ''}</p>
          </div>
          <div className="flex items-center gap-2">
            <LangSwitcher />
            <button type="button" onClick={() => setEmergencyOpen(true)} className="px-3 py-1.5 bg-rose-600 rounded-lg text-xs font-bold">108</button>
            <button type="button" onClick={() => setView('home')} className="px-3 py-1.5 bg-white/15 rounded-lg text-xs font-bold">{t('dir')}</button>
            <button type="button" onClick={() => { setUserId(null); setMsg(''); setErr(''); setView('auth'); setAuthMode('login'); setActiveTab('dashboard'); }} className="px-3 py-1.5 bg-slate-700 hover:bg-rose-700 rounded-lg text-xs font-bold">{t('logout')}</button>
          </div>
        </header>

        <main className="max-w-6xl w-full mx-auto p-5 space-y-5">
          {err && <div className="p-3 bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold rounded-xl">{err}</div>}
          {msg && <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold rounded-xl">{msg}</div>}

          <div className="flex flex-wrap gap-2">
            {tabs.map((tab) => (
              <button key={tab} type="button" onClick={() => { setActiveTab(tab); setErr(''); setMsg(''); }} className={`px-4 py-2 rounded-xl text-xs font-bold ${activeTab === tab ? 'bg-teal-700 text-white' : 'bg-white border border-slate-200 text-slate-700'}`}>
                {t('tab_' + tab)}
              </button>
            ))}
          </div>

          {activeTab === 'dashboard' && (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-white border border-slate-200 rounded-2xl p-4"><p className="text-xs text-slate-500">{t('kpi_facilities')}</p><p className="text-2xl font-extrabold">{db.facilities.length}</p></div>
              <div className="bg-white border border-slate-200 rounded-2xl p-4"><p className="text-xs text-slate-500">{t('kpi_labs')}</p><p className="text-2xl font-extrabold">{myTestBookings.length}</p></div>
              <div className="bg-white border border-slate-200 rounded-2xl p-4"><p className="text-xs text-slate-500">{t('kpi_appointments')}</p><p className="text-2xl font-extrabold">{myAppointments.length}</p></div>
              <div className="bg-white border border-slate-200 rounded-2xl p-4"><p className="text-xs text-slate-500">{t('kpi_referrals')}</p><p className="text-2xl font-extrabold">{myReferrals.length}</p></div>
            </div>
          )}

          {activeTab === 'ai' && (
            <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3 text-xs">
              <h2 className="font-bold text-sm">AI Health Assistant</h2>
              <div className="space-y-2 max-h-72 overflow-y-auto p-3 bg-slate-50 rounded-xl border border-slate-200">
                {getMyAiMessages().map((m, idx) => (
                  <div key={idx} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-[80%] p-3 rounded-xl ${m.role === 'user' ? 'bg-teal-700 text-white' : 'bg-white border border-slate-200 text-slate-800'}`}>
                      <p>{m.text}</p>
                      {m.role === 'ai' && <button type="button" onClick={() => speakText(m.text)} className="mt-1.5 text-[10px] font-bold text-teal-700">🔊 Listen</button>}
                    </div>
                  </div>
                ))}
              </div>
              <form onSubmit={handleSendAi} className="flex gap-2">
                <button type="button" onClick={toggleAiMic} className="px-3 py-2 bg-slate-100 border border-slate-300 rounded-xl font-bold">{aiListening ? '⏹ Stop' : '🎤 Speak'}</button>
                <input value={aiInput} onChange={(e) => setAiInput(e.target.value)} placeholder="Describe symptoms..." className="flex-1 px-3 py-2 border border-slate-300 rounded-xl" />
                <button type="submit" className="px-4 py-2 bg-teal-700 text-white font-bold rounded-xl">Send</button>
              </form>
              {aiMicStatus && <p className="text-[11px] text-slate-500">{aiMicStatus}</p>}
            </div>
          )}

          {activeTab === 'appointments' && (
            <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-bold text-sm">{t('tab_appointments')} ({myAppointments.length})</h2>
                {isOwner && (
                  <select value={ownerAptFacFilter} onChange={(e) => setOwnerAptFacFilter(e.target.value)} className="px-3 py-1.5 border border-slate-300 rounded-xl bg-white font-semibold">
                    <option value="ALL">All Hospitals / Facilities</option>
                    {db.facilities.map((f) => <option key={f.id} value={f.id}>{f.name}</option>)}
                  </select>
                )}
              </div>
              {isAsha && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    const fd = new FormData(e.target);
                    const name = String(fd.get('ashaPatName') || '').trim();
                    if (!name) return;
                    const newPat = {
                      id: uid('USR-PAT'),
                      code: `RC-PAT-${Math.floor(1000 + Math.random() * 8999)}`,
                      name,
                      email: `${name.toLowerCase().replace(/[^a-z0-9]/g, '')}${Math.floor(10 + Math.random() * 89)}@no-phone.ruralcare.local`,
                      mobile: String(fd.get('ashaPatMobile') || '0000000000').replace(/\D/g, '').slice(-10) || '0000000000',
                      password: 'ruralcare123',
                      role: 'PATIENT',
                      status: 'ACTIVE',
                      facilityId: u.facilityId || null,
                      hasSmartphone: false,
                      village: String(fd.get('ashaPatVillage') || 'Village').trim(),
                      assistedBy: u.id
                    };
                    setDb((prev) => ({ ...prev, users: [newPat, ...prev.users] }));
                    e.target.reset();
                    setMsg(`Added patient ${newPat.name} (${newPat.code} — No Smartphone).`);
                  }}
                  className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl flex flex-wrap gap-2 items-center"
                >
                  <span className="font-bold text-emerald-900">Add Patient (No Smartphone):</span>
                  <input name="ashaPatName" required placeholder="Patient full name..." className="flex-1 min-w-[140px] px-3 py-1.5 border border-emerald-300 rounded-lg bg-white" />
                  <input name="ashaPatVillage" placeholder="Village / Area" className="w-32 px-3 py-1.5 border border-emerald-300 rounded-lg bg-white" />
                  <input name="ashaPatMobile" placeholder="Mobile (optional)" className="w-32 px-3 py-1.5 border border-emerald-300 rounded-lg bg-white" />
                  <button type="submit" className="px-3 py-1.5 bg-emerald-700 text-white font-bold rounded-lg">+ Add Patient</button>
                </form>
              )}
              {isAdmin && (
                <div className="grid grid-cols-3 gap-3">
                  <div className="p-3 bg-teal-50 border border-teal-200 rounded-xl"><p className="text-[11px] text-teal-800 font-semibold">Total Booked</p><p className="text-xl font-extrabold text-teal-900">{myAppointments.length}</p></div>
                  <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl"><p className="text-[11px] text-emerald-800 font-semibold">Completed</p><p className="text-xl font-extrabold text-emerald-900">{aptCompleted}</p></div>
                  <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl"><p className="text-[11px] text-amber-800 font-semibold">Pending / Confirmed</p><p className="text-xl font-extrabold text-amber-900">{myAppointments.length - aptCompleted}</p></div>
                </div>
              )}
              {(isPatient || isAsha) && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    const fd = new FormData(e.target);
                    const docId = String(fd.get('aptDoc'));
                    const doc = getUser(docId);
                    const patientId = isPatient ? u.id : String(fd.get('aptPat') || 'USR-PAT-1');
                    const dateVal = String(fd.get('aptDate') || today());
                    const slotVal = String(fd.get('aptSlot') || '10:30 AM');
                    const newApt = {
                      id: uid('APT'),
                      patientId,
                      doctorId: docId,
                      facilityId: doc?.facilityId || 'FAC-1',
                      date: dateVal,
                      slot: slotVal,
                      mode: String(fd.get('aptMode') || 'VIDEO'),
                      status: 'PENDING_CONFIRMATION',
                      reason: String(fd.get('aptReason') || 'General consultation').trim(),
                      bookedById: u.id
                    };
                    setDb((prev) => ({ ...prev, appointments: [newApt, ...prev.appointments] }));
                    e.target.reset();
                    setMsg(`Appointment requested for ${getUser(patientId)?.name || 'Patient'} with ${doc?.name || 'Doctor'} on ${dateVal} at ${slotVal}.`);
                  }}
                  className="flex flex-wrap gap-2"
                >
                  {isAsha && (
                    <select name="aptPat" className="px-3 py-2 border border-slate-300 rounded-xl bg-white font-semibold">
                      {patients.map((p) => (
                        <option key={p.id} value={p.id}>
                          Patient: {p.name}{p.hasSmartphone === false ? ' (No Phone)' : ''}
                        </option>
                      ))}
                    </select>
                  )}
                  <select name="aptDoc" className="px-3 py-2 border border-slate-300 rounded-xl bg-white">
                    {doctors.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
                  </select>
                  <input name="aptDate" type="date" defaultValue={today()} className="px-3 py-2 border border-slate-300 rounded-xl bg-white" />
                  <select name="aptSlot" defaultValue="10:30 AM" className="px-3 py-2 border border-slate-300 rounded-xl bg-white">
                    <option>09:30 AM</option>
                    <option>10:30 AM</option>
                    <option>12:00 PM</option>
                    <option>03:00 PM</option>
                    <option>04:30 PM</option>
                  </select>
                  <input name="aptReason" placeholder="Reason for visit..." className="flex-1 min-w-[160px] px-3 py-2 border border-slate-300 rounded-xl" />
                  <select name="aptMode" className="px-3 py-2 border border-slate-300 rounded-xl bg-white">
                    <option value="VIDEO">Video</option>
                    <option value="IN_PERSON">In Person</option>
                  </select>
                  <button type="submit" className="px-4 py-2 bg-teal-700 text-white font-bold rounded-xl">{t('book')}</button>
                </form>
              )}
              <div className="space-y-2">
                {myAppointments.length === 0 ? (
                  <p className="text-slate-500 italic">{t('noData')}</p>
                ) : (
                  myAppointments.map((a) => (
                    <div key={a.id} className="p-3 bg-slate-50 border border-slate-200 rounded-xl flex flex-wrap justify-between items-center gap-2">
                      <div>
                        <strong>{getUser(a.patientId)?.name || 'Patient'}</strong> with {getUser(a.doctorId)?.name || 'Doctor'} ({a.mode}) — {a.reason}
                        <p className="text-[11px] text-slate-500">Scheduled: {a.date} • {a.slot || '10:00 AM'}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        {a.mode === 'VIDEO' && (isDoctor || isPatient || isAsha) && a.status === 'CONFIRMED' && (
                          <button type="button" onClick={() => openVideoCall(a)} className="px-2.5 py-1 bg-indigo-700 hover:bg-indigo-800 text-white rounded-lg font-bold">
                            📹 {isDoctor ? 'Start Video Call' : 'Join Video Call'}
                          </button>
                        )}
                        {isDoctor && a.status === 'PENDING_CONFIRMATION' && (
                          <button
                            type="button"
                            onClick={() => {
                              setDb((prev) => ({
                                ...prev,
                                appointments: prev.appointments.map((x) => (x.id === a.id ? { ...x, status: 'CONFIRMED' } : x))
                              }));
                              setMsg('Appointment marked as CONFIRMED.');
                            }}
                            className="px-2.5 py-1 bg-teal-700 text-white rounded-lg font-bold"
                          >
                            {t('confirm')}
                          </button>
                        )}
                        {isDoctor && a.status === 'CONFIRMED' && (
                          <button
                            type="button"
                            onClick={() => {
                              setDb((prev) => ({
                                ...prev,
                                appointments: prev.appointments.map((x) => (x.id === a.id ? { ...x, status: 'COMPLETED' } : x))
                              }));
                              setMsg('Appointment marked as COMPLETED.');
                            }}
                            className="px-2.5 py-1 bg-emerald-700 text-white rounded-lg font-bold"
                          >
                            {t('complete')}
                          </button>
                        )}
                        <span className="font-bold text-teal-800">{tStatus(a.status)}</span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {activeTab === 'medicines' && (
            <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-bold text-sm">{t('tab_medicines')} ({medList.length})</h2>
                <div className="flex flex-wrap gap-2">
                  <input value={medSearch} onChange={(e) => setMedSearch(e.target.value)} placeholder="Search medicine or area (e.g. Hassan)" className="px-3 py-1.5 border border-slate-300 rounded-xl" />
                  <select value={medFacFilter} onChange={(e) => setMedFacFilter(e.target.value)} className="px-3 py-1.5 border border-slate-300 rounded-xl bg-white">
                    <option value="ALL">All Hospitals / Pharmacies</option>
                    {db.facilities.map((f) => <option key={f.id} value={f.id}>{f.name} ({f.district})</option>)}
                  </select>
                </div>
              </div>
              {isPharm && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    const fd = new FormData(e.target);
                    const name = String(fd.get('newMedName') || '').trim();
                    const qty = Math.max(0, parseInt(String(fd.get('newMedQty') || '0'), 10) || 0);
                    const expiry = String(fd.get('newMedExp') || '2027-12-31');
                    if (!name) return;
                    setDb((prev) => ({
                      ...prev,
                      medicines: [{ id: uid('MED'), name, facilityId: u.facilityId, qty, minThreshold: 20, expiry }, ...prev.medicines]
                    }));
                    e.target.reset();
                    setMsg(`Added ${name} (${qty}) to ${getFac(u.facilityId)?.name}.`);
                  }}
                  className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl flex flex-wrap gap-2 items-center"
                >
                  <span className="font-bold text-emerald-900">Add to {getFac(u.facilityId)?.name}:</span>
                  <input name="newMedName" required placeholder="Medicine name..." className="flex-1 min-w-[140px] px-3 py-1.5 border border-emerald-300 rounded-lg bg-white" />
                  <input name="newMedQty" required type="number" min="0" placeholder="Qty" className="w-20 px-3 py-1.5 border border-emerald-300 rounded-lg bg-white" />
                  <input name="newMedExp" type="date" defaultValue="2027-12-31" className="px-3 py-1.5 border border-emerald-300 rounded-lg bg-white" />
                  <button type="submit" className="px-3 py-1.5 bg-teal-700 text-white font-bold rounded-lg">{t('addMed')}</button>
                </form>
              )}
              <div className="space-y-2">
                {medList.map((m) => {
                  const st = medStatus(m);
                  const canEdit = isPharm && m.facilityId === u.facilityId;
                  const badge = st === 'AVAILABLE' ? 'bg-emerald-100 text-emerald-800' : st === 'LOW_STOCK' ? 'bg-amber-100 text-amber-800' : 'bg-rose-100 text-rose-800';
                  return (
                    <div key={m.id} className="p-3 bg-slate-50 border border-slate-200 rounded-xl flex flex-wrap justify-between items-center gap-2">
                      <div>
                        <strong>{m.name}</strong>
                        <p className="text-[11px] text-slate-500">{getFac(m.facilityId)?.name || '—'} ({getFac(m.facilityId)?.district || ''}) • Expiry: {m.expiry}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${badge}`}>{tStatus(st)}</span>
                        {canEdit ? (
                          <>
                            <input
                              type="number"
                              min="0"
                              value={m.qty}
                              onChange={(e) => {
                                const val = Math.max(0, parseInt(e.target.value || '0', 10) || 0);
                                setDb((prev) => ({
                                  ...prev,
                                  medicines: prev.medicines.map((x) => (x.id === m.id ? { ...x, qty: val } : x))
                                }));
                              }}
                              className="w-16 px-2 py-1 border border-slate-300 rounded-lg bg-white text-center font-bold"
                            />
                            <button type="button" onClick={() => setMsg(`Updated ${m.name} stock to ${m.qty}.`)} className="px-3 py-1 bg-teal-700 text-white rounded-lg font-bold">{t('save')}</button>
                          </>
                        ) : (
                          <>
                            <span className="font-bold">Qty: {m.qty}</span>
                            <span className="text-[10px] text-slate-400">{t('readOnly')}</span>
                          </>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {activeTab === 'transfers' && isPharm && (
            <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4 text-xs">
              <h2 className="font-bold text-sm">Inter-Hospital Medicine Stock Transfers</h2>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const fd = new FormData(e.target);
                  const medicineName = String(fd.get('trfMed') || '').trim();
                  const fromFacilityId = String(fd.get('trfFrom') || '');
                  const qty = Math.max(1, parseInt(String(fd.get('trfQty') || '1'), 10) || 1);
                  if (!medicineName || fromFacilityId === u.facilityId) return setErr('Select a different source hospital and enter medicine name.');
                  const nextTrf = {
                    id: uid('TRF'),
                    medicineName,
                    fromFacilityId,
                    toFacilityId: u.facilityId,
                    qty,
                    status: 'PENDING',
                    date: today(),
                    requestedBy: u.name
                  };
                  setDb((prev) => ({ ...prev, transfers: [nextTrf, ...prev.transfers] }));
                  e.target.reset();
                  setErr('');
                  setMsg(`Transfer request sent to ${getFac(fromFacilityId)?.name}.`);
                }}
                className="p-3 bg-amber-50 border border-amber-200 rounded-xl flex flex-wrap gap-2"
              >
                <input name="trfMed" required placeholder="Medicine name..." className="flex-1 min-w-[140px] px-3 py-1.5 border border-amber-300 rounded-lg bg-white" />
                <select name="trfFrom" className="px-3 py-1.5 border border-amber-300 rounded-lg bg-white">
                  {db.facilities.filter((f) => f.id !== u.facilityId).map((f) => <option key={f.id} value={f.id}>From: {f.name}</option>)}
                </select>
                <input name="trfQty" required type="number" min="1" defaultValue="20" className="w-20 px-3 py-1.5 border border-amber-300 rounded-lg bg-white" />
                <button type="submit" className="px-4 py-1.5 bg-amber-700 text-white font-bold rounded-lg">Request Transfer</button>
              </form>
              <div className="space-y-2">
                {myTransfers.map((tr) => (
                  <div key={tr.id} className="p-3 bg-slate-50 border border-slate-200 rounded-xl flex flex-wrap justify-between items-center gap-2">
                    <div>
                      <strong>{tr.medicineName}</strong> (Qty: {tr.qty}) — {getFac(tr.fromFacilityId)?.name} → {getFac(tr.toFacilityId)?.name}
                      <p className="text-[11px] text-slate-500">Requested by {tr.requestedBy} • {tr.date}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      {tr.status === 'PENDING' && tr.fromFacilityId === u.facilityId && (
                        <>
                          <button
                            type="button"
                            onClick={() => {
                              setDb((prev) => {
                                const meds = [...prev.medicines];
                                const srcIdx = meds.findIndex((m) => m.facilityId === tr.fromFacilityId && m.name.toLowerCase() === tr.medicineName.toLowerCase());
                                if (srcIdx >= 0) meds[srcIdx] = { ...meds[srcIdx], qty: Math.max(0, meds[srcIdx].qty - tr.qty) };
                                const dstIdx = meds.findIndex((m) => m.facilityId === tr.toFacilityId && m.name.toLowerCase() === tr.medicineName.toLowerCase());
                                if (dstIdx >= 0) meds[dstIdx] = { ...meds[dstIdx], qty: meds[dstIdx].qty + tr.qty };
                                else meds.unshift({ id: uid('MED'), name: tr.medicineName, facilityId: tr.toFacilityId, qty: tr.qty, minThreshold: 20, expiry: '2027-12-31' });
                                return {
                                  ...prev,
                                  medicines: meds,
                                  transfers: prev.transfers.map((x) => (x.id === tr.id ? { ...x, status: 'ACCEPTED' } : x))
                                };
                              });
                              setMsg('Transfer request ACCEPTED.');
                            }}
                            className="px-2.5 py-1 bg-emerald-600 text-white rounded-lg font-bold"
                          >
                            {t('accept')}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setDb((prev) => ({
                                ...prev,
                                transfers: prev.transfers.map((x) => (x.id === tr.id ? { ...x, status: 'REJECTED' } : x))
                              }));
                              setMsg('Transfer request REJECTED.');
                            }}
                            className="px-2.5 py-1 bg-rose-600 text-white rounded-lg font-bold"
                          >
                            Reject
                          </button>
                        </>
                      )}
                      <span className="font-bold text-amber-800">{tStatus(tr.status)}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'diagnostics' && (
            <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-bold text-sm">{t('tab_diagnostics')} ({myTestBookings.length})</h2>
                {isOwner && (
                  <select value={ownerDiagFacFilter} onChange={(e) => setOwnerDiagFacFilter(e.target.value)} className="px-3 py-1.5 border border-slate-300 rounded-xl bg-white font-semibold">
                    <option value="ALL">All Hospitals / Labs</option>
                    {db.facilities.map((f) => <option key={f.id} value={f.id}>{f.name}</option>)}
                  </select>
                )}
              </div>
              {isAdmin && (
                <div className="grid grid-cols-3 gap-3">
                  <div className="p-3 bg-indigo-50 border border-indigo-200 rounded-xl"><p className="text-[11px] text-indigo-800 font-semibold">Total Booked</p><p className="text-xl font-extrabold text-indigo-900">{myTestBookings.length}</p></div>
                  <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl"><p className="text-[11px] text-emerald-800 font-semibold">Report Ready</p><p className="text-xl font-extrabold text-emerald-900">{diagDone}</p></div>
                  <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl"><p className="text-[11px] text-amber-800 font-semibold">Pending</p><p className="text-xl font-extrabold text-amber-900">{myTestBookings.length - diagDone}</p></div>
                </div>
              )}
              {(isPatient || isDoctor || isAsha) && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    const fd = new FormData(e.target);
                    const testName = String(fd.get('diagTest') || 'Complete Blood Count (CBC)');
                    const facilityId = String(fd.get('diagFac') || 'FAC-1');
                    const patientId = isPatient ? u.id : String(fd.get('diagPat') || 'USR-PAT-1');
                    const refNote = String(fd.get('diagRef') || '').trim();
                    const nextBooking = {
                      id: uid('TBK'),
                      patientId,
                      facilityId,
                      testName,
                      orderedById: u.id,
                      orderedBy: refNote || (isDoctor ? u.name : 'Self'),
                      status: 'BOOKED',
                      date: today(),
                      reportSummary: ''
                    };
                    setDb((prev) => ({ ...prev, testBookings: [nextBooking, ...prev.testBookings] }));
                    e.target.reset();
                    setMsg(`Booked ${testName} at ${getFac(facilityId)?.name}.`);
                  }}
                  className="p-3 bg-indigo-50 border border-indigo-200 rounded-xl flex flex-wrap gap-2"
                >
                  <select name="diagTest" className="px-3 py-2 border border-indigo-300 rounded-xl bg-white">
                    {db.diagnosticsCatalog.map((d) => <option key={d.id} value={d.name}>{d.name} ({d.cost === 0 ? 'Free' : '₹' + d.cost})</option>)}
                  </select>
                  <select name="diagFac" className="px-3 py-2 border border-indigo-300 rounded-xl bg-white">
                    {db.facilities.map((f) => <option key={f.id} value={f.id}>{f.name}</option>)}
                  </select>
                  {!isPatient && (
                    <select name="diagPat" className="px-3 py-2 border border-indigo-300 rounded-xl bg-white">
                      {patients.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
                    </select>
                  )}
                  <input name="diagRef" placeholder="Doctor reference (optional)" className="px-3 py-2 border border-indigo-300 rounded-xl bg-white" />
                  <button type="submit" className="px-4 py-2 bg-indigo-700 text-white font-bold rounded-xl">Book Test</button>
                </form>
              )}
              <div className="space-y-2">
                {myTestBookings.length === 0 ? (
                  <p className="text-slate-500 italic">{t('noData')}</p>
                ) : (
                  myTestBookings.map((b) => (
                    <div key={b.id} className="p-3 bg-slate-50 border border-slate-200 rounded-xl flex flex-wrap justify-between items-center gap-2">
                      <div>
                        <strong>{b.testName}</strong> — {getUser(b.patientId)?.name || 'Patient'} ({getFac(b.facilityId)?.name || '—'}) • Ref: {b.orderedBy || 'Self'}
                        <p className="text-[11px] text-slate-500">Date: {b.date}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        {(isLab || isAdmin) && b.status === 'BOOKED' && (
                          <button
                            type="button"
                            onClick={() => {
                              setDb((prev) => ({
                                ...prev,
                                testBookings: prev.testBookings.map((x) => (x.id === b.id ? { ...x, status: 'PROCESSING' } : x))
                              }));
                              setMsg('Diagnostic status updated to PROCESSING.');
                            }}
                            className="px-2.5 py-1 bg-amber-600 text-white rounded-lg font-bold"
                          >
                            Start Processing
                          </button>
                        )}
                        {(isLab || isAdmin) && b.status !== 'REPORT_READY' && (
                          <button
                            type="button"
                            onClick={() => {
                              setReportEntryBooking(b);
                              setReportSummaryInput(b.reportSummary || '');
                              setErr('');
                            }}
                            className="px-2.5 py-1 bg-indigo-700 text-white rounded-lg font-bold"
                          >
                            Mark Report Ready
                          </button>
                        )}
                        {b.status === 'REPORT_READY' && (
                          <button type="button" onClick={() => setSelectedReport(b)} className="px-2.5 py-1 bg-indigo-700 text-white rounded-lg font-bold">
                            View / Download Report
                          </button>
                        )}
                        <span className="font-bold text-indigo-800">{tStatus(b.status)}</span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {activeTab === 'referrals' && (
            <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-bold text-sm">{t('tab_referrals')} ({myReferrals.length})</h2>
                {isOwner && (
                  <select value={ownerRefFacFilter} onChange={(e) => setOwnerRefFacFilter(e.target.value)} className="px-3 py-1.5 border border-slate-300 rounded-xl bg-white font-semibold">
                    <option value="ALL">All Hospitals / Facilities</option>
                    {db.facilities.map((f) => <option key={f.id} value={f.id}>{f.name}</option>)}
                  </select>
                )}
              </div>
              {(isDoctor || isAsha) && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    const fd = new FormData(e.target);
                    const patientId = String(fd.get('refPat') || patients[0]?.id || 'USR-PAT-1');
                    const fromFacilityId = String(fd.get('refFrom') || u.facilityId || 'FAC-1');
                    const toFacilityId = String(fd.get('refTo') || 'FAC-3');
                    const toDoctorId = String(fd.get('refToDoc') || doctors[0]?.id || 'USR-DOC-2');
                    const reason = String(fd.get('refReason') || '').trim() || 'Specialist consultation';
                    const nextRef = {
                      id: uid('REF'),
                      patientId,
                      fromDoctorId: u.id,
                      toDoctorId,
                      fromFacilityId,
                      toFacilityId,
                      reason,
                      status: 'SENT',
                      date: today()
                    };
                    setDb((prev) => ({ ...prev, referrals: [nextRef, ...prev.referrals] }));
                    e.target.reset();
                    setMsg(`Referral sent to ${getUser(toDoctorId)?.name || 'Doctor'} at ${getFac(toFacilityId)?.name}.`);
                  }}
                  className="p-3 bg-amber-50 border border-amber-200 rounded-xl grid sm:grid-cols-2 gap-2"
                >
                  <select name="refPat" className="px-3 py-2 border border-amber-300 rounded-xl bg-white">
                    {patients.map((p) => <option key={p.id} value={p.id}>Patient: {p.name}</option>)}
                  </select>
                  <select name="refFrom" defaultValue={u.facilityId || 'FAC-1'} className="px-3 py-2 border border-amber-300 rounded-xl bg-white">
                    {db.facilities.map((f) => <option key={f.id} value={f.id}>From: {f.name}</option>)}
                  </select>
                  <select name="refTo" className="px-3 py-2 border border-amber-300 rounded-xl bg-white">
                    {db.facilities.map((f) => <option key={f.id} value={f.id}>To Hospital: {f.name}</option>)}
                  </select>
                  <select name="refToDoc" className="px-3 py-2 border border-amber-300 rounded-xl bg-white">
                    {doctors.map((d) => <option key={d.id} value={d.id}>To Doctor: {d.name}</option>)}
                  </select>
                  <input name="refReason" placeholder="Clinical reason..." className="px-3 py-2 border border-amber-300 rounded-xl bg-white" />
                  <button type="submit" className="px-4 py-2 bg-amber-700 text-white font-bold rounded-xl">{t('sendRef')}</button>
                </form>
              )}
              <div className="space-y-2">
                {myReferrals.length === 0 ? (
                  <p className="text-slate-500 italic">{t('noData')}</p>
                ) : (
                  myReferrals.map((r) => {
                    const isReceiver = (isDoctor && r.toDoctorId === u.id) || (isAdmin && r.toFacilityId === u.facilityId);
                    return (
                      <div key={r.id} className="p-3 bg-slate-50 border border-slate-200 rounded-xl flex flex-wrap justify-between items-center gap-2">
                        <div>
                          <strong>{getUser(r.patientId)?.name || 'Patient'}</strong>: {getFac(r.fromFacilityId)?.name} → {getFac(r.toFacilityId)?.name} ({r.reason})
                          <p className="text-[11px] text-slate-500">To Doctor: {getUser(r.toDoctorId)?.name || '—'} • {r.date} {isDoctor ? (r.toDoctorId === u.id ? '• Sent to you' : '• Sent by you') : ''}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          {isReceiver && r.status === 'SENT' && (
                            <button
                              type="button"
                              onClick={() => {
                                setDb((prev) => ({
                                  ...prev,
                                  referrals: prev.referrals.map((x) => (x.id === r.id ? { ...x, status: 'ACCEPTED' } : x))
                                }));
                                setMsg('Referral marked as ACCEPTED.');
                              }}
                              className="px-2.5 py-1 bg-amber-600 text-white rounded-lg font-bold"
                            >
                              {t('accept')}
                            </button>
                          )}
                          {isReceiver && r.status === 'ACCEPTED' && (
                            <button
                              type="button"
                              onClick={() => {
                                setDb((prev) => ({
                                  ...prev,
                                  referrals: prev.referrals.map((x) => (x.id === r.id ? { ...x, status: 'COMPLETED' } : x))
                                }));
                                setMsg('Referral marked as COMPLETED.');
                              }}
                              className="px-2.5 py-1 bg-emerald-700 text-white rounded-lg font-bold"
                            >
                              {t('complete')}
                            </button>
                          )}
                          <span className="font-bold text-amber-800">{tStatus(r.status)}</span>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          )}

          {activeTab === 'history' && (
            <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4 text-xs">
              <div className="flex flex-wrap justify-between items-center gap-2">
                <h2 className="font-bold text-sm">{t('tab_history')} — {histPat?.name || 'Patient'}</h2>
                <div className="flex gap-2">
                  {!isPatient && (
                    <select value={effectiveHistPatId} onChange={(e) => setHistoryPatId(e.target.value)} className="px-3 py-1.5 border border-slate-300 rounded-xl bg-white">
                      {patients.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
                    </select>
                  )}
                  <button type="button" onClick={() => downloadHistory(effectiveHistPatId)} className="px-3 py-1.5 bg-teal-700 text-white font-bold rounded-xl">Download History</button>
                </div>
              </div>
              <div className="space-y-2">
                <h3 className="font-bold text-teal-800">Appointments ({histApts.length})</h3>
                {histApts.map((a) => <div key={a.id} className="p-2.5 bg-slate-50 border border-slate-200 rounded-lg">{a.date} • {getUser(a.doctorId)?.name} — {a.reason} ({tStatus(a.status)})</div>)}
                {histApts.length === 0 && <p className="text-slate-500">{t('noData')}</p>}
                <h3 className="font-bold text-indigo-800 pt-2">Diagnostics ({histDiags.length})</h3>
                {histDiags.map((b) => <div key={b.id} className="p-2.5 bg-slate-50 border border-slate-200 rounded-lg">{b.date} • {b.testName} ({getFac(b.facilityId)?.name}) — {tStatus(b.status)}</div>)}
                {histDiags.length === 0 && <p className="text-slate-500">{t('noData')}</p>}
                <h3 className="font-bold text-amber-800 pt-2">Referrals ({histRefs.length})</h3>
                {histRefs.map((r) => <div key={r.id} className="p-2.5 bg-slate-50 border border-slate-200 rounded-lg">{r.date} • {getFac(r.fromFacilityId)?.name} → {getFac(r.toFacilityId)?.name}: {r.reason}</div>)}
                {histRefs.length === 0 && <p className="text-slate-500">{t('noData')}</p>}
              </div>
            </div>
          )}

          {activeTab === 'users' && (isOwner || isAdmin) && (
            <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4 text-xs">
              <h2 className="font-bold text-sm">{t('tab_users')}</h2>
              {isAdmin && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    const fd = new FormData(e.target);
                    const name = String(fd.get('docName') || '').trim();
                    const email = String(fd.get('docEmail') || '').trim().toLowerCase();
                    const spec = String(fd.get('docSpec') || '').trim() || 'General Medicine';
                    if (!name || !email) return;
                    if (!/^[a-z0-9._%+-]+@gmail\.com$/i.test(email)) {
                      return setErr('Please enter a valid @gmail.com email address for the doctor.');
                    }
                    const nextDoc = {
                      id: uid('USR-DOC'),
                      code: `RC-DOC-${Math.floor(1000 + Math.random() * 8999)}`,
                      name: name.startsWith('Dr.') ? name : 'Dr. ' + name,
                      email,
                      mobile: '9845200099',
                      password: 'ruralcare123',
                      role: 'DOCTOR',
                      status: 'ACTIVE',
                      specialty: spec,
                      facilityId: u.facilityId || 'FAC-1',
                      verified: true
                    };
                    setDb((prev) => ({ ...prev, users: [nextDoc, ...prev.users] }));
                    e.target.reset();
                    setErr('');
                    setMsg('Doctor added to your hospital.');
                  }}
                  className="p-3 bg-teal-50 border border-teal-200 rounded-xl flex flex-wrap gap-2"
                >
                  <input name="docName" required placeholder="Doctor name" className="flex-1 min-w-[140px] px-3 py-1.5 border border-teal-300 rounded-lg bg-white" />
                  <input name="docEmail" required type="email" placeholder="Doctor Gmail (name@gmail.com)" className="flex-1 min-w-[160px] px-3 py-1.5 border border-teal-300 rounded-lg bg-white" />
                  <input name="docSpec" placeholder="Specialty" className="w-36 px-3 py-1.5 border border-teal-300 rounded-lg bg-white" />
                  <button type="submit" className="px-3 py-1.5 bg-teal-700 text-white font-bold rounded-lg">+ Add Doctor</button>
                </form>
              )}
              {db.users.filter((x) => isOwner || x.facilityId === u.facilityId).map((x) => (
                <div key={x.id} className="p-3 bg-slate-50 border border-slate-200 rounded-xl flex justify-between items-center">
                  <span><strong>{x.name}</strong> ({x.role}) — {x.email}</span>
                  <div className="flex items-center gap-2">
                    {x.role === 'DOCTOR' && x.status !== 'ACTIVE' && (
                      <button
                        type="button"
                        onClick={() => {
                          setDb((prev) => ({
                            ...prev,
                            users: prev.users.map((usr) => (usr.id === x.id ? { ...usr, status: 'ACTIVE', verified: true } : usr))
                          }));
                          setMsg('Doctor verified.');
                        }}
                        className="px-2.5 py-1 bg-emerald-600 text-white rounded font-bold"
                      >
                        Verify
                      </button>
                    )}
                    <span className="font-bold text-emerald-700">{x.status}</span>
                  </div>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'facilities' && (isOwner || isAdmin) && (
            <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4 text-xs">
              <h2 className="font-bold text-sm">{t('tab_facilities')} &amp; Monthly Comparison</h2>
              {db.facilities.filter((f) => isOwner || f.id === u.facilityId).map((f) => {
                const badgeClass =
                  f.approval === 'APPROVED'
                    ? 'bg-emerald-100 text-emerald-800'
                    : f.approval === 'REJECTED'
                      ? 'bg-rose-100 text-rose-800'
                      : 'bg-amber-100 text-amber-800';
                return (
                  <div key={f.id} className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
                    <div className="flex flex-wrap justify-between items-center gap-2">
                      <strong>{f.name}</strong>
                      <div className="flex items-center gap-2">
                        {isOwner && f.approval === 'PENDING_APPROVAL' && (
                          <>
                            <button
                              type="button"
                              onClick={() => {
                                setDb((prev) => ({
                                  ...prev,
                                  facilities: prev.facilities.map((x) => (x.id === f.id ? { ...x, approval: 'APPROVED' } : x)),
                                  users: prev.users.map((usr) =>
                                    usr.facilityId === f.id && usr.status === 'PENDING_APPROVAL'
                                      ? { ...usr, status: 'ACTIVE' }
                                      : usr
                                  )
                                }));
                                setMsg(`Approved hospital "${f.name}" and activated its Hospital Admin account.`);
                              }}
                              className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-bold"
                            >
                              Approve
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setDb((prev) => ({
                                  ...prev,
                                  facilities: prev.facilities.map((x) => (x.id === f.id ? { ...x, approval: 'REJECTED' } : x)),
                                  users: prev.users.map((usr) =>
                                    usr.facilityId === f.id && usr.status === 'PENDING_APPROVAL'
                                      ? { ...usr, status: 'REJECTED' }
                                      : usr
                                  )
                                }));
                                setMsg(`Rejected hospital registration for "${f.name}".`);
                              }}
                              className="px-2.5 py-1 bg-rose-600 hover:bg-rose-700 text-white rounded-lg font-bold"
                            >
                              Reject
                            </button>
                          </>
                        )}
                        <span className={`px-2 py-0.5 rounded-full font-bold ${badgeClass}`}>{f.approval}</span>
                      </div>
                    </div>
                    <p className="text-slate-600">{f.address} • {f.hours} • {f.phone}</p>
                    <div className="flex flex-wrap gap-1.5">
                      {(f.services || []).map((s) => (
                        <span key={s} className="px-2 py-0.5 bg-teal-50 text-teal-800 border border-teal-200 rounded-lg font-semibold">{s}</span>
                      ))}
                    </div>
                  </div>
                );
              })}
              <div className="p-4 border border-slate-200 rounded-xl space-y-3">
                <h3 className="font-bold text-slate-800">Last Month vs. This Month</h3>
                {[
                  ['Appointments', Math.max(1, myAppointments.length - 1), myAppointments.length, 'bg-teal-600'],
                  ['Diagnostics', Math.max(1, myTestBookings.length - 1), myTestBookings.length, 'bg-indigo-600'],
                  ['Referrals', Math.max(1, myReferrals.length - 1), myReferrals.length, 'bg-amber-600']
                ].map(([lbl, prev, curr, clr]) => (
                  <div key={lbl} className="space-y-1">
                    <div className="flex justify-between font-semibold"><span>{lbl}</span><span>Last: {prev} • This: {curr}</span></div>
                    <div className="flex items-center gap-2"><span className="w-10 text-[10px] text-slate-500">Last</span><div className="h-2.5 bg-slate-300 rounded" style={{ width: `${Math.min(100, (prev / maxComp) * 100)}%` }} /></div>
                    <div className="flex items-center gap-2"><span className="w-10 text-[10px] text-slate-500">This</span><div className={`h-2.5 ${clr} rounded`} style={{ width: `${Math.min(100, (curr / maxComp) * 100)}%` }} /></div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </main>

        {selectedReport && (
          <div className="fixed inset-0 z-50 bg-slate-900/70 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl max-w-md w-full overflow-hidden shadow-2xl">
              <div className="bg-indigo-700 text-white p-4 flex justify-between items-center">
                <h3 className="font-bold text-sm">Diagnostic Report — {selectedReport.testName}</h3>
                <button type="button" onClick={() => setSelectedReport(null)} className="font-bold">✕</button>
              </div>
              <div className="p-5 space-y-3 text-xs">
                <p><strong>Patient:</strong> {getUser(selectedReport.patientId)?.name || 'Patient'}</p>
                <p><strong>Facility:</strong> {getFac(selectedReport.facilityId)?.name || '—'}</p>
                <p><strong>Ordered By / Ref:</strong> {selectedReport.orderedBy || 'Self'}</p>
                <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl whitespace-pre-wrap">{selectedReport.reportSummary || 'Report verified and ready.'}</div>
                <div className="flex gap-2 justify-end">
                  <button type="button" onClick={() => downloadReport(selectedReport)} className="px-4 py-2 bg-indigo-700 text-white font-bold rounded-xl">Download Report</button>
                </div>
              </div>
            </div>
          </div>
        )}

        {reportEntryBooking && (
          <div className="fixed inset-0 z-50 bg-slate-900/70 flex items-center justify-center p-4">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const summary = reportSummaryInput.trim();
                if (!summary) return setErr('Report findings are required before marking complete.');
                setDb((prev) => ({
                  ...prev,
                  testBookings: prev.testBookings.map((x) =>
                    x.id === reportEntryBooking.id ? { ...x, reportSummary: summary, status: 'REPORT_READY' } : x
                  )
                }));
                setReportEntryBooking(null);
                setReportSummaryInput('');
                setErr('');
                setMsg('Report saved and marked REPORT READY.');
              }}
              className="bg-white rounded-2xl max-w-md w-full overflow-hidden shadow-2xl"
            >
              <div className="bg-indigo-700 text-white p-4 flex justify-between items-center">
                <h3 className="font-bold text-sm">Enter Report — {reportEntryBooking.testName}</h3>
                <button type="button" onClick={() => { setReportEntryBooking(null); setErr(''); }} className="font-bold">✕</button>
              </div>
              <div className="p-5 space-y-3 text-xs">
                <textarea
                  value={reportSummaryInput}
                  onChange={(e) => setReportSummaryInput(e.target.value)}
                  required
                  rows="4"
                  placeholder="Enter required test results / clinical findings..."
                  className="w-full p-3 border border-slate-300 rounded-xl"
                />
                <div className="flex gap-2 justify-end">
                  <button type="button" onClick={() => { setReportEntryBooking(null); setErr(''); }} className="px-3 py-2 bg-slate-200 font-bold rounded-xl">Cancel</button>
                  <button type="submit" className="px-4 py-2 bg-indigo-700 text-white font-bold rounded-xl">Save &amp; Mark Complete</button>
                </div>
              </div>
            </form>
          </div>
        )}

        {videoCallApt && (
          <div className="fixed inset-0 z-50 bg-slate-950/85 flex items-center justify-center p-4">
            <div className="bg-slate-900 text-white rounded-2xl max-w-3xl w-full overflow-hidden shadow-2xl border border-slate-700">
              <div className="bg-slate-800 px-4 py-3 flex justify-between items-center">
                <div>
                  <h3 className="font-bold text-sm">Teleconsultation Video Room (2-Side)</h3>
                  <p className="text-[11px] text-slate-300">
                    {getUser(videoCallApt.patientId)?.name || 'Patient'} ↔ {getUser(videoCallApt.doctorId)?.name || 'Doctor'} • {videoCallApt.date} {videoCallApt.slot || ''}
                  </p>
                </div>
                <button type="button" onClick={closeVideoCall} className="px-2 py-1 text-slate-300 hover:text-white font-bold">✕</button>
              </div>
              <div className="p-4 space-y-3">
                {videoErr && <div className="p-3 bg-amber-900/60 border border-amber-500 text-amber-100 text-xs rounded-xl">{videoErr}</div>}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div className="relative bg-black rounded-xl overflow-hidden aspect-video flex items-center justify-center border border-slate-700">
                    <video ref={remoteVideoRef} autoPlay playsInline className="w-full h-full object-cover" />
                    {!remoteConnected && (
                      <p className="text-xs text-slate-400 px-3 text-center">
                        {peerJoined ? 'Connecting remote video/audio stream...' : 'Waiting for second participant to join this room...'}
                      </p>
                    )}
                    <span className="absolute bottom-2 left-2 px-2 py-0.5 bg-black/65 text-[10px] rounded font-semibold">
                      Remote Participant {remoteConnected ? '• Live' : ''}
                    </span>
                  </div>
                  <div className="relative bg-black rounded-xl overflow-hidden aspect-video flex items-center justify-center border border-slate-700">
                    <video ref={videoRef} autoPlay playsInline muted className={`w-full h-full object-cover ${videoCamOff ? 'hidden' : ''}`} />
                    {videoCamOff && <p className="text-xs text-slate-400">Camera is turned off</p>}
                    <span className="absolute bottom-2 left-2 px-2 py-0.5 bg-black/65 text-[10px] rounded font-semibold">Local Camera</span>
                  </div>
                </div>
                <p className="text-[11px] text-slate-400">
                  Signaling: <strong>{signalingStatus}</strong> • Peer: <strong>{remoteConnected ? 'Connected' : peerJoined ? 'Joined' : 'Waiting'}</strong> • Run <code>server/server.js</code> and open the same confirmed video appointment from two browser tabs/windows for 2-side video/audio.
                </p>
                <div className="flex flex-wrap justify-center gap-2">
                  <button type="button" onClick={toggleVideoMute} className={`px-4 py-2 rounded-xl text-xs font-bold ${videoMuted ? 'bg-amber-600' : 'bg-slate-700 hover:bg-slate-600'}`}>
                    {videoMuted ? '🔇 Unmute Mic' : '🎤 Mute Mic'}
                  </button>
                  <button type="button" onClick={toggleVideoCam} className={`px-4 py-2 rounded-xl text-xs font-bold ${videoCamOff ? 'bg-amber-600' : 'bg-slate-700 hover:bg-slate-600'}`}>
                    {videoCamOff ? '📷 Turn Camera On' : '🚫 Turn Camera Off'}
                  </button>
                  <button type="button" onClick={closeVideoCall} className="px-4 py-2 bg-rose-600 hover:bg-rose-700 rounded-xl text-xs font-bold">End Call</button>
                </div>
              </div>
            </div>
          </div>
        )}

        {toast && (
          <div className="fixed bottom-4 right-4 z-50 bg-slate-900 text-white text-xs font-semibold px-4 py-2.5 rounded-xl shadow-xl">
            {toast}
          </div>
        )}
      </div>
    );
  };

  return (
    <I18nContext.Provider value={{ lang, setLang, t }}>
      {view === 'home' ? renderHome() : view === 'portal' && currentUser ? renderPortal() : renderAuth()}
      <EmergencyModal open={emergencyOpen} onClose={() => setEmergencyOpen(false)} />
    </I18nContext.Provider>
  );
}