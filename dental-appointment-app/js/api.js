/**
 * Dental Care API & Local Data Store Service
 * Manages services, doctors, appointments, admin authentication, and availability persistence.
 */

const STORAGE_KEYS = {
  APPOINTMENTS: 'apex_dental_appointments_v1',
  BLOCKED_DATES: 'apex_dental_blocked_dates_v1',
  ADMIN_SESSION: 'apex_dental_admin_session_v1'
};

// Initial Services Seed Data
const INITIAL_SERVICES = [
  {
    id: 'srv-1',
    title: 'General Checkup & Cleaning',
    duration: '45 mins',
    price: '$95',
    desc: 'Comprehensive oral examination, digital X-rays, plaque scaling, and enamel polishing.',
    icon: '🩺'
  },
  {
    id: 'srv-2',
    title: 'Laser Teeth Whitening',
    duration: '60 mins',
    price: '$240',
    desc: 'In-office professional LED whitening system brightening teeth up to 8 shades lighter.',
    icon: '✨'
  },
  {
    id: 'srv-3',
    title: 'Orthodontics & Invisalign',
    duration: '30 mins',
    price: '$150',
    desc: 'Alignment consultation, 3D intraoral scanning, and custom clear aligner planning.',
    icon: '😁'
  },
  {
    id: 'srv-4',
    title: 'Cosmetic Veneers & Bonding',
    duration: '60 mins',
    price: '$350+',
    desc: 'Porcelain veneer consultation and composite resin smile restructuring.',
    icon: '💎'
  },
  {
    id: 'srv-5',
    title: 'Emergency Dental Care',
    duration: '30 mins',
    price: '$120',
    desc: 'Priority emergency relief for severe toothaches, chipped teeth, or lost crowns.',
    icon: '🚨'
  },
  {
    id: 'srv-6',
    title: 'Dental Implant Consultation',
    duration: '45 mins',
    price: '$200',
    desc: 'Permanent titanium post replacement consultation with 3D CBCT bone scan analysis.',
    icon: '🦷'
  }
];

// Initial Doctors Seed Data
const INITIAL_DOCTORS = [
  {
    id: 'doc-1',
    name: 'Dr. Sarah Jenkins, DDS',
    specialty: 'Lead General & Cosmetic Dentist',
    rating: '4.9 (140+ reviews)',
    avatar: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=400&q=80'
  },
  {
    id: 'doc-2',
    name: 'Dr. Marcus Vance, DMD',
    specialty: 'Specialist Orthodontist',
    rating: '4.95 (180+ reviews)',
    avatar: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&w=400&q=80'
  },
  {
    id: 'doc-3',
    name: 'Dr. Elena Rostova, DDS',
    specialty: 'Pediatric & Restorative Dentistry',
    rating: '4.88 (95+ reviews)',
    avatar: 'https://images.unsplash.com/photo-1594824813571-27a3f060ee06?auto=format&fit=crop&w=400&q=80'
  }
];

// Standard Time Slots (Mon - Sat)
const ALL_TIME_SLOTS = [
  '08:30 AM', '09:30 AM', '10:30 AM', '11:30 AM',
  '01:30 PM', '02:30 PM', '03:30 PM', '04:30 PM', '05:30 PM'
];

// Initial Appointments Seed Dataset
function getInitialAppointments() {
  const today = new Date().toISOString().split('T')[0];
  const tomorrow = new Date(Date.now() + 86400000).toISOString().split('T')[0];
  const dayAfter = new Date(Date.now() + 172800000).toISOString().split('T')[0];

  return [
    {
      id: 'app-101',
      bookingRef: 'DEN-2026-9812',
      patientName: 'Emma Watson',
      patientEmail: 'emma.w@example.com',
      patientPhone: '+1 (555) 234-5678',
      serviceId: 'srv-1',
      serviceTitle: 'General Checkup & Cleaning',
      doctorId: 'doc-1',
      doctorName: 'Dr. Sarah Jenkins, DDS',
      date: today,
      timeSlot: '09:30 AM',
      notes: 'Routine 6-month checkup, mild sensitive molar.',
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
      doctorName: 'Dr. Sarah Jenkins, DDS',
      date: today,
      timeSlot: '01:30 PM',
      notes: 'Getting whitening done before wedding next week.',
      status: 'pending',
      createdAt: new Date(Date.now() - 18000000).toISOString()
    },
    {
      id: 'app-103',
      bookingRef: 'DEN-2026-7731',
      patientName: 'Sophia Martinez',
      patientEmail: 'smartinez@example.com',
      patientPhone: '+1 (555) 345-6789',
      serviceId: 'srv-3',
      serviceTitle: 'Orthodontics & Invisalign',
      doctorId: 'doc-2',
      doctorName: 'Dr. Marcus Vance, DMD',
      date: tomorrow,
      timeSlot: '10:30 AM',
      notes: 'Consultation for Invisalign clear aligners.',
      status: 'confirmed',
      createdAt: new Date(Date.now() - 86400000).toISOString()
    },
    {
      id: 'app-104',
      bookingRef: 'DEN-2026-1190',
      patientName: 'David Kim',
      patientEmail: 'dkim@example.com',
      patientPhone: '+1 (555) 901-2345',
      serviceId: 'srv-5',
      serviceTitle: 'Emergency Dental Care',
      doctorId: 'doc-3',
      doctorName: 'Dr. Elena Rostova, DDS',
      date: dayAfter,
      timeSlot: '11:30 AM',
      notes: 'Chipped front tooth while playing basketball.',
      status: 'pending',
      createdAt: new Date(Date.now() - 7200000).toISOString()
    }
  ];
}

class DentalDataAPI {
  constructor() {
    this.initStorage();
  }

  initStorage() {
    if (!localStorage.getItem(STORAGE_KEYS.APPOINTMENTS)) {
      localStorage.setItem(STORAGE_KEYS.APPOINTMENTS, JSON.stringify(getInitialAppointments()));
    }
    if (!localStorage.getItem(STORAGE_KEYS.BLOCKED_DATES)) {
      localStorage.setItem(STORAGE_KEYS.BLOCKED_DATES, JSON.stringify([]));
    }
  }

  // Services & Doctors
  getServices() {
    return INITIAL_SERVICES;
  }

  getDoctors() {
    return INITIAL_DOCTORS;
  }

  // Availability calculation
  getAvailableSlots(dateString, doctorId = null) {
    const blockedDates = JSON.parse(localStorage.getItem(STORAGE_KEYS.BLOCKED_DATES) || '[]');
    if (blockedDates.includes(dateString)) {
      return []; // Clinic closed on blocked date
    }

    const appointments = JSON.parse(localStorage.getItem(STORAGE_KEYS.APPOINTMENTS) || '[]');
    // Filter booked slots on that date
    const bookedSlots = appointments
      .filter(app => app.date === dateString && app.status !== 'cancelled')
      .map(app => app.timeSlot);

    return ALL_TIME_SLOTS.map(slot => ({
      time: slot,
      isAvailable: !bookedSlots.includes(slot)
    }));
  }

  // Appointment CRUD operations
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

    // Sort newest created first
    return appointments.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }

  createAppointment(formData) {
    const appointments = JSON.parse(localStorage.getItem(STORAGE_KEYS.APPOINTMENTS) || '[]');
    
    // Generate unique booking ref: DEN-YEAR-XXXX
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
    return newAppointment;
  }

  updateAppointmentStatus(id, status, notes = null) {
    const appointments = JSON.parse(localStorage.getItem(STORAGE_KEYS.APPOINTMENTS) || '[]');
    const index = appointments.findIndex(a => a.id === id);
    if (index !== -1) {
      appointments[index].status = status;
      if (notes !== null) {
        appointments[index].notes = notes;
      }
      localStorage.setItem(STORAGE_KEYS.APPOINTMENTS, JSON.stringify(appointments));
      return appointments[index];
    }
    return null;
  }

  deleteAppointment(id) {
    let appointments = JSON.parse(localStorage.getItem(STORAGE_KEYS.APPOINTMENTS) || '[]');
    appointments = appointments.filter(a => a.id !== id);
    localStorage.setItem(STORAGE_KEYS.APPOINTMENTS, JSON.stringify(appointments));
    return true;
  }

  // Admin Authentication
  loginAdmin(username, password) {
    if (username === 'admin' && password === 'dental123') {
      const session = { loggedIn: true, user: 'Admin', token: 'jwt-apex-dental-' + Date.now() };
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

  // Blocked dates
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
}

// Global API instance
window.DentalAPI = new DentalDataAPI();
