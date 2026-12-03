/**
 * CampusPay V5 — Client-side State, School Portal SSO Handoff & Mock API
 * Mirrors the TypeScript API contracts (api.ts, format.ts, types.ts) while
 * supporting seamless School Portal SSO handoff, separate Student & Admin logins,
 * and persistent demo records in localStorage.
 */
(function (global) {
  'use strict';

  const STORAGE_KEYS = {
    SESSION: 'campuspay_v5_session',
    PAYMENTS: 'campuspay_v5_payments',
    RECEIPTS: 'campuspay_v5_receipts',
    AUDIT: 'campuspay_v5_audit'
  };

  const FEE_CATALOG = [
    {
      id: 'fee-tuition-2026',
      code: 'TUI-2026-S2',
      title: 'Undergraduate Tuition Fee (2025/2026 Second Semester)',
      session: '2025/2026',
      amount_kobo: 12500000, // NGN 125,000.00
      currency: 'NGN',
      description: 'Core semester tuition and academic registration charge.'
    },
    {
      id: 'fee-acceptance-2026',
      code: 'ACC-2026-01',
      title: 'Admission Acceptance & Matriculation Fee',
      session: '2025/2026',
      amount_kobo: 3500000, // NGN 35,000.00
      currency: 'NGN',
      description: 'One-time acceptance fee for newly admitted students.'
    },
    {
      id: 'fee-ict-lib-2026',
      code: 'ICT-2026-S2',
      title: 'ICT, E-Library & Laboratory Maintenance Levy',
      session: '2025/2026',
      amount_kobo: 1850000, // NGN 18,500.00
      currency: 'NGN',
      description: 'Campus Wi-Fi, digital library database access, and studio/lab upkeep.'
    },
    {
      id: 'fee-hostel-2026',
      code: 'HST-2026-A',
      title: 'On-Campus Hostel Accommodation Fee',
      session: '2025/2026',
      amount_kobo: 4500000, // NGN 45,000.00
      currency: 'NGN',
      description: 'Bed-space allocation for the academic session.'
    },
    {
      id: 'fee-transcript-2026',
      code: 'TRN-2026-09',
      title: 'Official Academic Transcript Processing',
      session: '2025/2026',
      amount_kobo: 1500000, // NGN 15,000.00
      currency: 'NGN',
      description: 'Official stamped transcript dispatch (local or digital verification).'
    }
  ];

  const DEFAULT_STUDENT = {
    id: 'stu-0142',
    role: 'student',
    full_name: 'Amaka Okafor',
    matric_number: 'S/2023/0142',
    email: 'amaka.okafor@student.university.edu.ng',
    department: 'Fine and Applied Arts',
    level: '300 Level',
    auth_source: 'University Student Portal SSO'
  };

  const DEFAULT_ADMIN = {
    id: 'adm-001',
    role: 'admin',
    full_name: 'Chinedu Eze (Senior Bursary Officer)',
    staff_id: 'BUR/STF/019',
    email: 'bursar@university.edu.ng',
    department: 'Bursary & Student Accounts',
    auth_source: 'University Staff Identity'
  };

  const SEED_PAYMENTS = [
    {
      id: 'pay-9001',
      reference: 'CP-2026-884120',
      fee_id: 'fee-tuition-2026',
      fee_title: 'Undergraduate Tuition Fee (2025/2026 Second Semester)',
      amount_kobo: 12500000,
      currency: 'NGN',
      status: 'paid',
      gateway: 'Paystack',
      student_name: 'Amaka Okafor',
      matric_number: 'S/2023/0142',
      created_at: '2026-09-14T10:22:00Z',
      paid_at: '2026-09-14T10:23:15Z',
      receipt_id: 'rcp-9001',
      receipt_number: 'RCP-2026-00419'
    },
    {
      id: 'pay-9002',
      reference: 'CP-2026-884599',
      fee_id: 'fee-ict-lib-2026',
      fee_title: 'ICT, E-Library & Laboratory Maintenance Levy',
      amount_kobo: 1850000,
      currency: 'NGN',
      status: 'paid',
      gateway: 'Flutterwave',
      student_name: 'Amaka Okafor',
      matric_number: 'S/2023/0142',
      created_at: '2026-09-18T14:05:00Z',
      paid_at: '2026-09-18T14:06:10Z',
      receipt_id: 'rcp-9002',
      receipt_number: 'RCP-2026-00482'
    },
    {
      id: 'pay-9003',
      reference: 'CP-2026-885104',
      fee_id: 'fee-hostel-2026',
      fee_title: 'On-Campus Hostel Accommodation Fee',
      amount_kobo: 4500000,
      currency: 'NGN',
      status: 'paid',
      gateway: 'Remita',
      student_name: 'Tunde Bakare',
      matric_number: 'S/2022/0891',
      created_at: '2026-09-20T09:15:00Z',
      paid_at: '2026-09-20T09:17:02Z',
      receipt_id: 'rcp-9003',
      receipt_number: 'RCP-2026-00511'
    }
  ];

  const SEED_RECEIPTS = [
    {
      id: 'rcp-9001',
      receipt_number: 'RCP-2026-00419',
      payment_id: 'pay-9001',
      reference: 'CP-2026-884120',
      fee_title: 'Undergraduate Tuition Fee (2025/2026 Second Semester)',
      amount_kobo: 12500000,
      currency: 'NGN',
      student_name: 'Amaka Okafor',
      matric_number: 'S/2023/0142',
      department: 'Fine and Applied Arts',
      issued_at: '2026-09-14T10:23:15Z',
      status: 'valid',
      used_at: null,
      used_by: null,
      used_purpose: null
    },
    {
      id: 'rcp-9002',
      receipt_number: 'RCP-2026-00482',
      payment_id: 'pay-9002',
      reference: 'CP-2026-884599',
      fee_title: 'ICT, E-Library & Laboratory Maintenance Levy',
      amount_kobo: 1850000,
      currency: 'NGN',
      student_name: 'Amaka Okafor',
      matric_number: 'S/2023/0142',
      department: 'Fine and Applied Arts',
      issued_at: '2026-09-18T14:06:10Z',
      status: 'used',
      used_at: '2026-09-21T11:40:00Z',
      used_by: 'Chinedu Eze (BUR/STF/019)',
      used_purpose: 'Faculty ICT Clearance & Smart ID Card Issuance'
    },
    {
      id: 'rcp-9003',
      receipt_number: 'RCP-2026-00511',
      payment_id: 'pay-9003',
      reference: 'CP-2026-885104',
      fee_title: 'On-Campus Hostel Accommodation Fee',
      amount_kobo: 4500000,
      currency: 'NGN',
      student_name: 'Tunde Bakare',
      matric_number: 'S/2022/0891',
      department: 'Computer Science',
      issued_at: '2026-09-20T09:17:02Z',
      status: 'valid',
      used_at: null,
      used_by: null,
      used_purpose: null
    }
  ];

  function ensureSeedData() {
    if (!localStorage.getItem(STORAGE_KEYS.PAYMENTS)) {
      localStorage.setItem(STORAGE_KEYS.PAYMENTS, JSON.stringify(SEED_PAYMENTS));
    }
    if (!localStorage.getItem(STORAGE_KEYS.RECEIPTS)) {
      localStorage.setItem(STORAGE_KEYS.RECEIPTS, JSON.stringify(SEED_RECEIPTS));
    }
    if (!localStorage.getItem(STORAGE_KEYS.AUDIT)) {
      localStorage.setItem(STORAGE_KEYS.AUDIT, JSON.stringify([]));
    }
  }

  function getPayments() {
    ensureSeedData();
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEYS.PAYMENTS)) || [];
    } catch {
      return [];
    }
  }

  function savePayments(list) {
    localStorage.setItem(STORAGE_KEYS.PAYMENTS, JSON.stringify(list));
  }

  function getReceipts() {
    ensureSeedData();
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEYS.RECEIPTS)) || [];
    } catch {
      return [];
    }
  }

  function saveReceipts(list) {
    localStorage.setItem(STORAGE_KEYS.RECEIPTS, JSON.stringify(list));
  }

  function appendAudit(entry) {
    ensureSeedData();
    try {
      const log = JSON.parse(localStorage.getItem(STORAGE_KEYS.AUDIT)) || [];
      log.unshift({ ...entry, timestamp: new Date().toISOString() });
      localStorage.setItem(STORAGE_KEYS.AUDIT, JSON.stringify(log.slice(0, 100)));
    } catch {
      // ignore storage errors
    }
  }

  // Formatting utilities (matching lib/format.ts)
  function formatMoney(amountKobo, currency) {
    const code = currency || 'NGN';
    const major = (Number(amountKobo) || 0) / 100;
    try {
      return new Intl.NumberFormat('en-NG', {
        style: 'currency',
        currency: code,
        minimumFractionDigits: 2
      }).format(major);
    } catch {
      return code + ' ' + major.toFixed(2);
    }
  }

  function formatDateTime(iso) {
    if (!iso) return '—';
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return iso;
    return d.toLocaleString('en-GB', {
      year: 'numeric',
      month: 'short',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  // Session & School Portal SSO Handoff
  function getSession() {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.SESSION);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  function setSession(userObj) {
    localStorage.setItem(STORAGE_KEYS.SESSION, JSON.stringify(userObj));
    return userObj;
  }

  function signOut() {
    localStorage.removeItem(STORAGE_KEYS.SESSION);
  }

  /**
   * Checks if the user arrived via the University Student Portal "Pay via CampusPay" button.
   * Supports query parameters like:
   *   ?portal_sso=1&matric=S/2023/0142&name=Amaka+Okafor&dept=Fine+and+Applied+Arts&level=300+Level
   * Automatically establishes a student session so the student never needs a second login!
   */
  function processPortalHandoff() {
    const params = new URLSearchParams(window.location.search);
    const hasPortalHandoff =
      params.get('portal_sso') === '1' ||
      params.has('portal_token') ||
      (params.has('matric') && params.has('name'));

    if (!hasPortalHandoff) return null;

    const matric = (params.get('matric') || DEFAULT_STUDENT.matric_number).trim();
    const name = (params.get('name') || DEFAULT_STUDENT.full_name).trim();
    const dept = (params.get('dept') || DEFAULT_STUDENT.department).trim();
    const level = (params.get('level') || DEFAULT_STUDENT.level).trim();
    const email = (
      params.get('email') ||
      name.toLowerCase().replace(/[^a-z0-9]+/g, '.') + '@student.university.edu.ng'
    ).trim();

    const studentSession = setSession({
      id: 'stu-' + matric.replace(/[^a-zA-Z0-9]/g, ''),
      role: 'student',
      full_name: name,
      matric_number: matric,
      email: email,
      department: dept,
      level: level,
      auth_source: 'University Student Portal SSO'
    });

    return studentSession;
  }

  function signInStudent(identifier, fullName, department) {
    const cleanId = (identifier || '').trim() || DEFAULT_STUDENT.matric_number;
    const isEmail = cleanId.includes('@');
    return setSession({
      id: 'stu-' + cleanId.replace(/[^a-zA-Z0-9]/g, ''),
      role: 'student',
      full_name: (fullName || '').trim() || DEFAULT_STUDENT.full_name,
      matric_number: isEmail ? DEFAULT_STUDENT.matric_number : cleanId,
      email: isEmail ? cleanId : DEFAULT_STUDENT.email,
      department: (department || '').trim() || DEFAULT_STUDENT.department,
      level: DEFAULT_STUDENT.level,
      auth_source: 'Direct Student Sign-In'
    });
  }

  function signInAdmin(emailOrStaffId, fullName) {
    const clean = (emailOrStaffId || '').trim() || DEFAULT_ADMIN.email;
    return setSession({
      id: DEFAULT_ADMIN.id,
      role: 'admin',
      full_name: (fullName || '').trim() || DEFAULT_ADMIN.full_name,
      staff_id: DEFAULT_ADMIN.staff_id,
      email: clean,
      department: DEFAULT_ADMIN.department,
      auth_source: 'University Staff Sign-In'
    });
  }

  // Payment & Receipt Operations (matching lib/api.ts)
  function createPayment(feeId, gateway, customStudent) {
    const fee = FEE_CATALOG.find(function (f) { return f.id === feeId; }) || FEE_CATALOG[0];
    const session = getSession();
    const student = customStudent || (session && session.role === 'student' ? session : DEFAULT_STUDENT);

    const now = new Date().toISOString();
    const rand = Math.floor(100000 + Math.random() * 900000);
    const rcpRand = String(Math.floor(10000 + Math.random() * 90000));
    const payId = 'pay-' + rand;
    const rcpId = 'rcp-' + rand;
    const reference = 'CP-2026-' + rand;
    const receiptNumber = 'RCP-2026-' + rcpRand;

    const payment = {
      id: payId,
      reference: reference,
      fee_id: fee.id,
      fee_title: fee.title,
      amount_kobo: fee.amount_kobo,
      currency: fee.currency,
      status: 'paid',
      gateway: gateway || 'Paystack',
      student_name: student.full_name,
      matric_number: student.matric_number,
      created_at: now,
      paid_at: now,
      receipt_id: rcpId,
      receipt_number: receiptNumber
    };

    const receipt = {
      id: rcpId,
      receipt_number: receiptNumber,
      payment_id: payId,
      reference: reference,
      fee_title: fee.title,
      amount_kobo: fee.amount_kobo,
      currency: fee.currency,
      student_name: student.full_name,
      matric_number: student.matric_number,
      department: student.department || DEFAULT_STUDENT.department,
      issued_at: now,
      status: 'valid',
      used_at: null,
      used_by: null,
      used_purpose: null
    };

    const payments = getPayments();
    payments.unshift(payment);
    savePayments(payments);

    const receipts = getReceipts();
    receipts.unshift(receipt);
    saveReceipts(receipts);

    return { payment: payment, receipt: receipt };
  }

  // Admin API equivalents from Admin.tsx
  function adminSearch(query) {
    const q = (query || '').trim().toLowerCase();
    const payments = getPayments();
    const receipts = getReceipts();

    const rows = payments.map(function (p) {
      const r = receipts.find(function (item) {
        return item.payment_id === p.id || item.receipt_number === p.receipt_number;
      }) || {};
      return {
        payment_id: p.id,
        reference: p.reference,
        fee_title: p.fee_title,
        amount_kobo: p.amount_kobo,
        currency: p.currency,
        payment_status: p.status,
        paid_at: p.paid_at || p.created_at,
        student_name: p.student_name,
        matric_number: p.matric_number,
        receipt_id: r.id || p.receipt_id || null,
        receipt_number: r.receipt_number || p.receipt_number || null,
        receipt_status: r.status || 'valid',
        used_at: r.used_at || null,
        used_by: r.used_by || null,
        used_purpose: r.used_purpose || null
      };
    });

    if (!q) return rows;
    return rows.filter(function (row) {
      return (
        (row.reference && row.reference.toLowerCase().includes(q)) ||
        (row.receipt_number && row.receipt_number.toLowerCase().includes(q)) ||
        (row.student_name && row.student_name.toLowerCase().includes(q)) ||
        (row.matric_number && row.matric_number.toLowerCase().includes(q)) ||
        (row.fee_title && row.fee_title.toLowerCase().includes(q))
      );
    });
  }

  function verifyReceipt(receiptNumber) {
    const clean = (receiptNumber || '').trim().toUpperCase();
    const receipts = getReceipts();
    const found = receipts.find(function (r) {
      return r.receipt_number.toUpperCase() === clean || r.reference.toUpperCase() === clean;
    });

    if (!found) {
      return {
        found: false,
        receipt_number: clean
      };
    }

    return {
      found: true,
      receipt_id: found.id,
      receipt_number: found.receipt_number,
      reference: found.reference,
      fee_title: found.fee_title,
      amount_kobo: found.amount_kobo,
      currency: found.currency,
      student_name: found.student_name,
      matric_number: found.matric_number,
      department: found.department,
      issued_at: found.issued_at,
      status: found.status,
      used_at: found.used_at,
      used_by: found.used_by,
      used_purpose: found.used_purpose
    };
  }

  function markReceiptUsed(receiptId, purpose) {
    const trimmedPurpose = (purpose || '').trim();
    if (trimmedPurpose.length < 3 || trimmedPurpose.length > 500) {
      throw new Error('Purpose must be between 3 and 500 characters.');
    }

    const session = getSession();
    const actor = session && session.role === 'admin'
      ? session.full_name + ' (' + (session.staff_id || session.email) + ')'
      : DEFAULT_ADMIN.full_name;

    const receipts = getReceipts();
    const idx = receipts.findIndex(function (r) { return r.id === receiptId; });
    if (idx === -1) {
      return { outcome: 'not_found' };
    }

    const target = receipts[idx];
    if (target.status === 'used') {
      appendAudit({
        action: 'mark_used_rejected_already_used',
        receipt_number: target.receipt_number,
        actor: actor,
        purpose: trimmedPurpose
      });
      return {
        outcome: 'already_used',
        receipt_number: target.receipt_number,
        used_at: target.used_at,
        used_by: target.used_by,
        used_purpose: target.used_purpose
      };
    }

    const now = new Date().toISOString();
    target.status = 'used';
    target.used_at = now;
    target.used_by = actor;
    target.used_purpose = trimmedPurpose;
    receipts[idx] = target;
    saveReceipts(receipts);

    appendAudit({
      action: 'mark_used_ok',
      receipt_number: target.receipt_number,
      actor: actor,
      purpose: trimmedPurpose
    });

    return {
      outcome: 'used',
      receipt_number: target.receipt_number,
      used_at: now
    };
  }

  // Shared Navigation Header Renderer
  function renderHeader(activePage) {
    processPortalHandoff();
    const session = getSession();
    const headerEl = document.getElementById('site-header');
    if (!headerEl) return;

    let linksHtml = '';
    if (session && session.role === 'admin') {
      linksHtml =
        '<a href="index.html" class="' + (activePage === 'index' ? 'active' : '') + '">Home</a>' +
        '<a href="bursar.html" class="' + (activePage === 'bursar' ? 'active' : '') + '">Admin &amp; Bursary</a>' +
        '<a href="verify.html" class="' + (activePage === 'verify' ? 'active' : '') + '">Public Verify</a>' +
        '<span class="user-pill">Staff: ' + escapeHtml(session.full_name.split('(')[0].trim()) + '</span>' +
        '<button type="button" class="nav-btn" id="nav-signout-btn">Sign out</button>';
    } else if (session && session.role === 'student') {
      linksHtml =
        '<a href="index.html" class="' + (activePage === 'index' ? 'active' : '') + '">Home</a>' +
        '<a href="profile.html" class="' + (activePage === 'profile' ? 'active' : '') + '">My Profile</a>' +
        '<a href="pay.html" class="' + (activePage === 'pay' ? 'active' : '') + '">Make Payment</a>' +
        '<a href="payments.html" class="' + (activePage === 'payments' ? 'active' : '') + '">Receipts &amp; History</a>' +
        '<a href="verify.html" class="' + (activePage === 'verify' ? 'active' : '') + '">Verify Receipt</a>' +
        '<span class="user-pill">' + escapeHtml(session.matric_number) + '</span>' +
        '<button type="button" class="nav-btn" id="nav-signout-btn">Sign out</button>';
    } else {
      linksHtml =
        '<a href="index.html" class="' + (activePage === 'index' ? 'active' : '') + '">Home</a>' +
        '<a href="verify.html" class="' + (activePage === 'verify' ? 'active' : '') + '">Verify Receipt</a>' +
        '<a href="login.html" class="' + (activePage === 'login' ? 'active' : '') + '">Student Sign In</a>' +
        '<a href="admin-login.html" class="' + (activePage === 'admin-login' ? 'active' : '') + '">Staff / Admin Login</a>';
    }

    headerEl.innerHTML =
      '<div class="topbar">' +
      '  <div class="topbar-inner">' +
      '    <a class="brand" href="index.html">' +
      '      <span class="brand-badge">CP</span>' +
      '      <span>CampusPay</span>' +
      '    </a>' +
      '    <nav class="nav-links" aria-label="Primary navigation">' + linksHtml + '</nav>' +
      '  </div>' +
      '</div>';

    const signOutBtn = document.getElementById('nav-signout-btn');
    if (signOutBtn) {
      signOutBtn.addEventListener('click', function () {
        signOut();
        window.location.href = 'index.html';
      });
    }
  }

  ensureSeedData();

  global.CampusPay = {
    FEE_CATALOG: FEE_CATALOG,
    DEFAULT_STUDENT: DEFAULT_STUDENT,
    DEFAULT_ADMIN: DEFAULT_ADMIN,
    formatMoney: formatMoney,
    formatDateTime: formatDateTime,
    escapeHtml: escapeHtml,
    getSession: getSession,
    setSession: setSession,
    signOut: signOut,
    processPortalHandoff: processPortalHandoff,
    signInStudent: signInStudent,
    signInAdmin: signInAdmin,
    getPayments: getPayments,
    getReceipts: getReceipts,
    createPayment: createPayment,
    adminSearch: adminSearch,
    verifyReceipt: verifyReceipt,
    markReceiptUsed: markReceiptUsed,
    renderHeader: renderHeader
  };
})(window);
