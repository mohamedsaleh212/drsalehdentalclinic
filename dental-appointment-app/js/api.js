/**
 * Apex Dental Care - Reliable Local & Cloud API Data Engine
 */

const STORAGE_KEYS = {
  APPOINTMENTS: 'apex_dental_appointments_v1',
  BLOCKED_DATES: 'apex_dental_blocked_dates_v1',
  ADMIN_SESSION: 'apex_dental_admin_session_v1'
};

const SUPABASE_CONFIG = {
  url: 'https://nckupjxvoypimuwahgjb.supabase.co',
  anonKey: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im5ja3Vwanh2b3lwaW11d2FoZ2piIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODU3NzgyNzcsImV4cCI6MjEwMTM1NDI3N30.b94fpk56HYPXgL-7hRM6T2aqq5yIcv4UTZvYw03fS-0',
  tableName: 'appointments'
};

const INITIAL_SERVICES = [
  { id: 'srv-1', title: 'General Checkup & Cleaning', duration: '45 mins', price: '$95', desc: 'Comprehensive oral examination, scaling, and polishing.', icon: '\u{1FA7A}' },
  { id: 'srv-2', title: 'Laser Teeth Whitening', duration: '60 mins', price: '$240', desc: 'In-office professional LED whitening system.', icon: '\u{2728}' },
  { id: 'srv-3', title: 'Orthodontics & Invisalign', duration: '30 mins', price: '$150', desc: 'Alignment consultation and 3D intraoral scanning.', icon: '\u{1F601}' },
  { id: 'srv-4', title: 'Cosmetic Veneers & Bonding', duration: '60 mins', price: '$350+', desc: 'Porcelain veneer consultation.', icon: '\u{1F48E}' },
  { id: 'srv-5', title: 'Emergency Dental Care', duration: '30 mins', price: '$120', desc: 'Priority emergency relief.', icon: '\u{1F6A8}' },
  { id: 'srv-6', title: 'Dental Implant Consultation', duration: '45 mins', price: '$200', desc: 'Permanent titanium post replacement consultation.', icon: '\u{1F9B7}' }
];

const INITIAL_DOCTORS = [
  { id: 'doc-1', name: 'Dr. Saleh, DDS', specialty: 'Lead Cosmetic & General Dentist', rating: '4.98 (190+ reviews)', avatar: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&w=400&q=80' },
  { id: 'doc-2', name: 'Dr. Sarah Jenkins, DDS', specialty: 'Specialist Orthodontist', rating: '4.92 (140+ reviews)', avatar: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=400&q=80' }
];

const ALL_TIME_SLOTS = [
  '08:30 AM', '09:30 AM', '10:30 AM', '11:30 AM',
  '01:30 PM', '02:30 PM', '03:30 PM', '04:30 PM', '05:30 PM'
];

function getInitialAppointments() {
  const today = new Date().toISOString().split('T')[0];
  const tomorrow = new Date(Date.now() + 86400000).toISOString().split('T')[0];

  return [
    {
      id: 'app-bayummi-1',
      bookingRef: 'DEN-2026-8820',
      patientName: 'Bayummi',
      patientEmail: 'bayummi@example.com',
      patientPhone: '+1 (555) 789-0123',
      serviceId: 'srv-2',
      serviceTitle: 'Laser Teeth Whitening',
      doctorId: 'doc-1',
      doctorName: 'Dr. Saleh, DDS',
      date: today,
      timeSlot: '02:30 PM',
      notes: 'Verified reservation for Bayummi.',
      status: 'confirmed',
      createdAt: new Date().toISOString()
    },
    {
      id: 'app-101',
      bookingRef: 'DEN-2026-9812',
      patientName: 'Emma Watson',
      patientEmail: 'emma.w@example.com',
      patientPhone: '+1 (555) 234-5678',
      serviceId: 'srv-1',
      serviceTitle: 'General Checkup & Cleaning',
      doctorId: 'doc-1',
      doctorName: 'Dr. Saleh, DDS',
      date: today,
      timeSlot: '09:30 AM',
      notes: 'Routine 6-month checkup.',
      status: 'confirmed',
      createdAt: new Date(Date.now() - 36000000).toISOString()
    },
    {
      id: 'app-102',
      bookingRef: 'DEN-2026-4410',
      patientName: 'Robert Vance',
      patientEmail: 'rvance@example.com',
      patientPhone: '+1 (555) 876-5432',
      serviceId: 'srv-2',
      serviceTitle: 'Laser Teeth Whitening',
      doctorId: 'doc-1',
      doctorName: 'Dr. Saleh, DDS',
      date: tomorrow,
      timeSlot: '01:30 PM',
      notes: 'Teeth whitening consultation.',
      status: 'pending',
      createdAt: new Date(Date.now() - 18000000).toISOString()
    }
  ];
}

class DentalDataAPI {
  constructor() {
    this.initStorage();
  }

  initStorage() {
    let existing = JSON.parse(localStorage.getItem(STORAGE_KEYS.APPOINTMENTS) || '[]');
    let hasBayummi = existing.some(a => a.patientName.toLowerCase().includes('bayummi'));
    if (!hasBayummi) {
      localStorage.setItem(STORAGE_KEYS.APPOINTMENTS, JSON.stringify(getInitialAppointments()));
    }
    if (!localStorage.getItem(STORAGE_KEYS.BLOCKED_DATES)) {
      localStorage.setItem(STORAGE_KEYS.BLOCKED_DATES, JSON.stringify([]));
    }
  }

  getServices() { return INITIAL_SERVICES; }
  getDoctors() { return INITIAL_DOCTORS; }

  getAvailableSlots(dateString, doctorId = null) {
    const blockedDates = this.getBlockedDates();
    if (blockedDates.includes(dateString)) {
      return [];
    }

    const appointments = JSON.parse(localStorage.getItem(STORAGE_KEYS.APPOINTMENTS) || '[]');
    const bookedSlots = appointments
      .filter(app => app.date === dateString && app.status !== 'cancelled')
      .map(app => app.timeSlot);

    return ALL_TIME_SLOTS.map(slot => ({
      time: slot,
      isAvailable: !bookedSlots.includes(slot)
    }));
  }

  getAppointments(filters = {}) {
    let appointments = JSON.parse(localStorage.getItem(STORAGE_KEYS.APPOINTMENTS) || '[]');

    if (filters.status && filters.status !== 'all') {
      appointments = appointments.filter(a => a.status === filters.status);
    }
    if (filters.search) {
      const q = filters.search.toLowerCase();
      appointments = appointments.filter(a =>
        a.patientName.toLowerCase().includes(q) ||
        a.patientPhone.includes(q) ||
        a.bookingRef.toLowerCase().includes(q) ||
        a.serviceTitle.toLowerCase().includes(q)
      );
    }
    if (filters.date) {
      appointments = appointments.filter(a => a.date === filters.date);
    }

    return appointments.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }

  createAppointment(formData) {
    const appointments = JSON.parse(localStorage.getItem(STORAGE_KEYS.APPOINTMENTS) || '[]');
    const year = new Date().getFullYear();
    const randomNum = Math.floor(1000 + Math.random() * 9000);
    const bookingRef = `DEN-${year}-${randomNum}`;

    const service = INITIAL_SERVICES.find(s => s.id === formData.serviceId) || INITIAL_SERVICES[0];
    const doctor = INITIAL_DOCTORS.find(d => d.id === formData.doctorId) || INITIAL_DOCTORS[0];

    const newAppointment = {
      id: 'app-' + Date.now(),
      bookingRef,
      patientName: formData.patientName,
      patientEmail: formData.patientEmail,
      patientPhone: formData.patientPhone,
      serviceId: service.id,
      serviceTitle: service.title,
      doctorId: doctor.id,
      doctorName: doctor.name,
      date: formData.date,
      timeSlot: formData.timeSlot,
      notes: formData.notes || '',
      status: 'pending',
      createdAt: new Date().toISOString()
    };

    appointments.push(newAppointment);
    localStorage.setItem(STORAGE_KEYS.APPOINTMENTS, JSON.stringify(appointments));

    // Background sync to Cloud Supabase
    this.syncToCloudSupabase(newAppointment);

    return newAppointment;
  }

  updateAppointmentStatus(id, status, notes = null) {
    const appointments = JSON.parse(localStorage.getItem(STORAGE_KEYS.APPOINTMENTS) || '[]');
    const index = appointments.findIndex(a => a.id === id);
    if (index !== -1) {
      appointments[index].status = status;
      if (notes !== null) appointments[index].notes = notes;
      localStorage.setItem(STORAGE_KEYS.APPOINTMENTS, JSON.stringify(appointments));
      return appointments[index];
    }
    return null;
  }

  loginAdmin(username, password) {
    if (username === 'admin' && password === 'dental123') {
      const session = { loggedIn: true, user: 'Dr. Saleh Admin', token: 'jwt-drsaleh-dental-' + Date.now() };
      localStorage.setItem(STORAGE_KEYS.ADMIN_SESSION, JSON.stringify(session));
      return { success: true, session };
    }
    return { success: false, message: 'Invalid username or password. (Default: admin / dental123)' };
  }

  logoutAdmin() {
    localStorage.removeItem(STORAGE_KEYS.ADMIN_SESSION);
  }

  isAdminLoggedIn() {
    const session = JSON.parse(localStorage.getItem(STORAGE_KEYS.ADMIN_SESSION) || 'null');
    return session && session.loggedIn;
  }

  getBlockedDates() {
    return JSON.parse(localStorage.getItem(STORAGE_KEYS.BLOCKED_DATES) || '[]');
  }

  toggleBlockDate(dateString) {
    let blocked = this.getBlockedDates();
    if (blocked.includes(dateString)) {
      blocked = blocked.filter(d => d !== dateString);
    } else {
      blocked.push(dateString);
    }
    localStorage.setItem(STORAGE_KEYS.BLOCKED_DATES, JSON.stringify(blocked));
    return blocked;
  }

  async syncToCloudSupabase(appointment) {
    if (!SUPABASE_CONFIG.url || !SUPABASE_CONFIG.anonKey) return;
    
    const payload = {
      id: appointment.id,
      bookingref: appointment.bookingRef,
      patientname: appointment.patientName,
      patientemail: appointment.patientEmail,
      patientphone: appointment.patientPhone,
      servicetitle: appointment.serviceTitle,
      doctorname: appointment.doctorName,
      date: appointment.date,
      timeslot: appointment.timeSlot,
      notes: appointment.notes || '',
      status: appointment.status || 'pending',
      createdat: appointment.createdAt
    };

    try {
      const res = await fetch(`${SUPABASE_CONFIG.url}/rest/v1/${SUPABASE_CONFIG.tableName}`, {
        method: 'POST',
        headers: {
          'apikey': SUPABASE_CONFIG.anonKey,
          'Authorization': `Bearer ${SUPABASE_CONFIG.anonKey}`,
          'Content-Type': 'application/json',
          'Prefer': 'return=minimal'
        },
        body: JSON.stringify(payload)
      });

      if (res.ok || res.status === 201) {
        if (window.showToast) window.showToast('â˜ï¸ Synced to Supabase Cloud Database!', 'success');
      } else {
        const errText = await res.text();
        console.error('Supabase Sync Error:', res.status, errText);
        if (window.showToast) window.showToast(`Supabase Sync Status (${res.status}): ${errText.substring(0, 50)}`, 'error');
      }
    } catch (err) {
      console.error('Supabase Network Error:', err);
    }
  }
}

window.DentalAPI = new DentalDataAPI();
