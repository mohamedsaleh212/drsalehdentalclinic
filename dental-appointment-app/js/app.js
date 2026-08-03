/**
 * Apex Dental Care - UI Application Controller
 * Handles interactions, step wizard, admin portal, calendar export, and dynamic DOM rendering.
 */

document.addEventListener('DOMContentLoaded', () => {
  // App State
  let currentStep = 1;
  let wizardData = {
    serviceId: null,
    doctorId: null,
    date: new Date().toISOString().split('T')[0],
    timeSlot: null,
    patientName: '',
    patientPhone: '',
    patientEmail: '',
    notes: ''
  };
  let activeAppointment = null;

  // Initializing App
  initServicesAndDoctors();
  initFaqAccordion();
  initBookingWizard();
  initAdminPortal();
  setMinBookingDate();

  // Toast System
  window.showToast = function(message, type = 'success') {
    const container = document.getElementById('toastContainer');
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `<span>${type === 'success' ? '✅' : '⚠️'}</span><span>${message}</span>`;
    container.appendChild(toast);
    setTimeout(() => {
      toast.style.opacity = '0';
      setTimeout(() => toast.remove(), 300);
    }, 4000);
  };

  // Set minimum date picker to today
  function setMinBookingDate() {
    const dateInput = document.getElementById('bookingDate');
    const today = new Date().toISOString().split('T')[0];
    dateInput.min = today;
    dateInput.value = today;
    wizardData.date = today;
  }

  // Render Services & Doctors Grid
  function initServicesAndDoctors() {
    const services = window.DentalAPI.getServices();
    const doctors = window.DentalAPI.getDoctors();

    // Render Public Services
    const servicesGrid = document.getElementById('servicesGrid');
    servicesGrid.innerHTML = services.map(s => `
      <div class="service-card glass-panel">
        <div>
          <div class="service-header">
            <div class="service-icon">${s.icon}</div>
            <span class="service-badge">⏱️ ${s.duration}</span>
          </div>
          <h3 class="service-title">${s.title}</h3>
          <p class="service-desc">${s.desc}</p>
        </div>
        <div class="service-footer">
          <div class="service-price">${s.price}</div>
          <button class="btn btn-outline btn-sm select-service-trigger" data-service-id="${s.id}">Select & Book</button>
        </div>
      </div>
    `).join('');

    // Render Public Doctors
    const doctorsGrid = document.getElementById('doctorsGrid');
    doctorsGrid.innerHTML = doctors.map(d => `
      <div class="doctor-card glass-panel">
        <div class="doctor-avatar">
          <img src="${d.avatar}" alt="${d.name}">
        </div>
        <div class="doctor-info">
          <div class="doctor-role">${d.specialty}</div>
          <h3>${d.name}</h3>
          <div class="doctor-rating">★ ${d.rating}</div>
        </div>
      </div>
    `).join('');

    // Attach click listeners to "Select & Book" buttons on cards
    document.querySelectorAll('.select-service-trigger').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const sId = e.currentTarget.dataset.serviceId;
        wizardData.serviceId = sId;
        openBookingModal();
      });
    });

    // Default wizard selection options
    wizardData.serviceId = services[0].id;
    wizardData.doctorId = doctors[0].id;
    renderWizardOptions();
  }

  // FAQ Accordion
  function initFaqAccordion() {
    document.querySelectorAll('.faq-question').forEach(q => {
      q.addEventListener('click', () => {
        const item = q.parentElement;
        item.classList.toggle('active');
      });
    });
  }

  // BOOKING WIZARD LOGIC
  function initBookingWizard() {
    const modal = document.getElementById('bookingModal');
    const openBtns = document.querySelectorAll('#openBookingBtn, .open-booking-trigger');
    const closeBtn = document.getElementById('closeBookingModal');
    const nextBtn = document.getElementById('nextStepBtn');
    const prevBtn = document.getElementById('prevStepBtn');
    const dateInput = document.getElementById('bookingDate');

    openBtns.forEach(btn => btn.addEventListener('click', openBookingModal));
    closeBtn.addEventListener('click', closeBookingModal);

    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeBookingModal();
    });

    dateInput.addEventListener('change', (e) => {
      wizardData.date = e.target.value;
      renderTimeSlots();
    });

    nextBtn.addEventListener('click', handleNextStep);
    prevBtn.addEventListener('click', handlePrevStep);
  }

  function openBookingModal() {
    document.getElementById('bookingModal').classList.add('active');
    renderWizardOptions();
    renderTimeSlots();
  }

  function closeBookingModal() {
    document.getElementById('bookingModal').classList.remove('active');
  }

  function renderWizardOptions() {
    const services = window.DentalAPI.getServices();
    const doctors = window.DentalAPI.getDoctors();

    // Render Wizard Services
    document.getElementById('wizardServiceOptions').innerHTML = services.map(s => `
      <label class="option-card ${wizardData.serviceId === s.id ? 'selected' : ''}">
        <input type="radio" name="wizService" value="${s.id}" ${wizardData.serviceId === s.id ? 'checked' : ''}>
        <div style="font-size:1.5rem; margin-bottom:8px;">${s.icon}</div>
        <strong style="display:block; font-size:0.95rem;">${s.title}</strong>
        <span style="font-size:0.8rem; color:var(--text-muted);">${s.duration} • ${s.price}</span>
      </label>
    `).join('');

    // Render Wizard Doctors
    document.getElementById('wizardDoctorOptions').innerHTML = doctors.map(d => `
      <label class="option-card ${wizardData.doctorId === d.id ? 'selected' : ''}">
        <input type="radio" name="wizDoctor" value="${d.id}" ${wizardData.doctorId === d.id ? 'checked' : ''}>
        <strong style="display:block; font-size:0.95rem; margin-bottom:4px;">${d.name}</strong>
        <span style="font-size:0.8rem; color:var(--text-muted);">${d.specialty}</span>
      </label>
    `).join('');

    // Radio change listeners
    document.querySelectorAll('input[name="wizService"]').forEach(radio => {
      radio.addEventListener('change', (e) => {
        wizardData.serviceId = e.target.value;
        renderWizardOptions();
      });
    });

    document.querySelectorAll('input[name="wizDoctor"]').forEach(radio => {
      radio.addEventListener('change', (e) => {
        wizardData.doctorId = e.target.value;
        renderWizardOptions();
      });
    });
  }

  function renderTimeSlots() {
    const slots = window.DentalAPI.getAvailableSlots(wizardData.date, wizardData.doctorId);
    const grid = document.getElementById('timeSlotsGrid');

    if (slots.length === 0) {
      grid.innerHTML = `<div style="grid-column:1/-1; padding:20px; text-align:center; background:#FEE2E2; color:#DC2626; border-radius:var(--radius-md);">🚫 Clinic is closed or all slots booked on this date. Please select another date.</div>`;
      return;
    }

    grid.innerHTML = slots.map(s => `
      <button type="button" class="slot-btn ${s.isAvailable ? '' : 'booked'} ${wizardData.timeSlot === s.time ? 'selected' : ''}" 
        ${s.isAvailable ? '' : 'disabled'} data-slot="${s.time}">
        ${s.time}
      </button>
    `).join('');

    document.querySelectorAll('.slot-btn:not(.booked)').forEach(btn => {
      btn.addEventListener('click', (e) => {
        document.querySelectorAll('.slot-btn').forEach(b => b.classList.remove('selected'));
        e.currentTarget.classList.add('selected');
        wizardData.timeSlot = e.currentTarget.dataset.slot;
      });
    });
  }

  function handleNextStep() {
    if (currentStep === 1) {
      if (!wizardData.serviceId || !wizardData.doctorId) {
        showToast('Please select a service and doctor', 'error');
        return;
      }
      goToStep(2);
      renderTimeSlots();
    } else if (currentStep === 2) {
      if (!wizardData.timeSlot) {
        showToast('Please select an available time slot', 'error');
        return;
      }
      goToStep(3);
    } else if (currentStep === 3) {
      const name = document.getElementById('patientName').value.trim();
      const phone = document.getElementById('patientPhone').value.trim();
      const email = document.getElementById('patientEmail').value.trim();
      const notes = document.getElementById('patientNotes').value.trim();

      if (!name || !phone || !email) {
        showToast('Please complete all required fields (*)', 'error');
        return;
      }

      wizardData.patientName = name;
      wizardData.patientPhone = phone;
      wizardData.patientEmail = email;
      wizardData.notes = notes;

      // Submit Appointment to API
      activeAppointment = window.DentalAPI.createAppointment(wizardData);
      showConfirmationScreen(activeAppointment);
      goToStep(4);

      // Refresh Admin Table if open
      renderAdminDashboard();
    } else if (currentStep === 4) {
      closeBookingModal();
      resetWizard();
    }
  }

  function handlePrevStep() {
    if (currentStep > 1 && currentStep < 4) {
      goToStep(currentStep - 1);
    }
  }

  function goToStep(step) {
    currentStep = step;
    
    // Update Indicators
    document.querySelectorAll('.step-item').forEach(item => {
      const itemStep = parseInt(item.dataset.step);
      item.classList.remove('active', 'completed');
      if (itemStep === step) item.classList.add('active');
      if (itemStep < step) item.classList.add('completed');
    });

    // Update Panels
    document.querySelectorAll('.wizard-step-panel').forEach(panel => panel.classList.remove('active'));
    document.getElementById(`stepPanel${step}`).classList.add('active');

    // Update Buttons
    const prevBtn = document.getElementById('prevStepBtn');
    const nextBtn = document.getElementById('nextStepBtn');

    if (step === 1) {
      prevBtn.style.display = 'none';
      nextBtn.textContent = 'Continue to Date & Time';
    } else if (step === 2) {
      prevBtn.style.display = 'block';
      nextBtn.textContent = 'Continue to Patient Info';
    } else if (step === 3) {
      prevBtn.style.display = 'block';
      nextBtn.textContent = 'Confirm Reservation';
    } else if (step === 4) {
      prevBtn.style.display = 'none';
      nextBtn.textContent = 'Done & Close';
    }
  }

  function showConfirmationScreen(app) {
    document.getElementById('confirmRef').textContent = app.bookingRef;
    document.getElementById('confirmService').textContent = app.serviceTitle;
    document.getElementById('confirmDoctor').textContent = app.doctorName;
    document.getElementById('confirmDate').textContent = app.date;
    document.getElementById('confirmTime').textContent = app.timeSlot;
    document.getElementById('confirmPatient').textContent = app.patientName;
    document.getElementById('confirmPhone').textContent = app.patientPhone;

    // Calendar Handlers
    document.getElementById('downloadIcsBtn').onclick = () => downloadIcsFile(app);
    document.getElementById('googleCalBtn').href = generateGoogleCalUrl(app);
  }

  function resetWizard() {
    currentStep = 1;
    wizardData.timeSlot = null;
    document.getElementById('patientInfoForm').reset();
    goToStep(1);
  }

  // Calendar Helpers (.ics & Google Calendar)
  function downloadIcsFile(app) {
    const icsContent = `BEGIN:VCALENDAR
VERSION:2.0
PRODID:-//Apex Dental Care//EN
BEGIN:VEVENT
SUMMARY:Dental Appointment - ${app.serviceTitle}
DESCRIPTION:Dental appointment with ${app.doctorName} at Apex Dental Care. Ref: ${app.bookingRef}
LOCATION:Apex Dental Care, Downtown Health Plaza, Suite 400
DTSTART:${app.date.replace(/-/g, '')}T090000Z
DTEND:${app.date.replace(/-/g, '')}T100000Z
STATUS:CONFIRMED
END:VEVENT
END:VCALENDAR`;

    const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
    const link = document.createElement('a');
    link.href = window.URL.createObjectURL(blob);
    link.setAttribute('download', `Dental-Appointment-${app.bookingRef}.ics`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  function generateGoogleCalUrl(app) {
    const text = encodeURIComponent(`Apex Dental Visit: ${app.serviceTitle}`);
    const details = encodeURIComponent(`Appointment with ${app.doctorName}. Booking Ref: ${app.bookingRef}`);
    const location = encodeURIComponent('Apex Dental Care, Downtown Health Plaza, Suite 400');
    const dateFormatted = app.date.replace(/-/g, '');
    return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${text}&details=${details}&location=${location}&dates=${dateFormatted}T130000Z/${dateFormatted}T140000Z`;
  }

  // ADMIN PORTAL & DASHBOARD LOGIC
  function initAdminPortal() {
    const openAdminBtn = document.getElementById('openAdminBtn');
    const loginModal = document.getElementById('adminLoginModal');
    const closeLoginBtn = document.getElementById('closeAdminLoginModal');
    const loginForm = document.getElementById('adminLoginForm');
    const adminLogoutBtn = document.getElementById('adminLogoutBtn');
    const exitAdminBtn = document.getElementById('exitAdminViewBtn');

    openAdminBtn.addEventListener('click', () => {
      if (window.DentalAPI.isAdminLoggedIn()) {
        showAdminView();
      } else {
        loginModal.classList.add('active');
      }
    });

    closeLoginBtn.addEventListener('click', () => loginModal.classList.remove('active'));

    loginForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const u = document.getElementById('adminUsername').value;
      const p = document.getElementById('adminPassword').value;
      const res = window.DentalAPI.loginAdmin(u, p);

      if (res.success) {
        loginModal.classList.remove('active');
        showToast('Admin authenticated successfully');
        showAdminView();
      } else {
        showToast(res.message, 'error');
      }
    });

    adminLogoutBtn.addEventListener('click', () => {
      window.DentalAPI.logoutAdmin();
      showToast('Admin logged out');
      hideAdminView();
    });

    exitAdminBtn.addEventListener('click', hideAdminView);

    // Filters & Search
    document.getElementById('adminSearchInput').addEventListener('input', renderAdminDashboard);
    document.getElementById('adminStatusFilter').addEventListener('change', renderAdminDashboard);

    // Block Date Trigger
    document.getElementById('toggleBlockDateBtn').addEventListener('click', () => {
      const dateStr = prompt('Enter date to Block out (YYYY-MM-DD):', new Date().toISOString().split('T')[0]);
      if (dateStr) {
        const blocked = window.DentalAPI.toggleBlockDate(dateStr);
        showToast(`Updated Blocked Dates: ${blocked.join(', ') || 'None'}`);
      }
    });

    // CSV Export
    document.getElementById('exportCsvBtn').addEventListener('click', exportCSV);
  }

  function showAdminView() {
    document.getElementById('patientView').style.display = 'none';
    document.getElementById('adminView').classList.add('active');
    renderAdminDashboard();
  }

  function hideAdminView() {
    document.getElementById('adminView').classList.remove('active');
    document.getElementById('patientView').style.display = 'block';
  }

  function renderAdminDashboard() {
    const search = document.getElementById('adminSearchInput').value;
    const status = document.getElementById('adminStatusFilter').value;

    const appointments = window.DentalAPI.getAppointments({ search, status });
    const allAppointments = window.DentalAPI.getAppointments();

    // Stats Calculation
    const today = new Date().toISOString().split('T')[0];
    const todayCount = allAppointments.filter(a => a.date === today).length;
    const pendingCount = allAppointments.filter(a => a.status === 'pending').length;
    const confirmedCount = allAppointments.filter(a => a.status === 'confirmed' || a.status === 'completed').length;
    const estRev = confirmedCount * 150; // Average visit estimate

    document.getElementById('statTodayBookings').textContent = todayCount;
    document.getElementById('statPendingCount').textContent = pendingCount;
    document.getElementById('statConfirmedCount').textContent = confirmedCount;
    document.getElementById('statTotalRevenue').textContent = `$${estRev}`;

    // Render Table
    const tbody = document.getElementById('adminTableBody');
    if (appointments.length === 0) {
      tbody.innerHTML = `<tr><td colspan="8" style="text-align:center; padding:32px; color:var(--text-muted);">No reservations matching your criteria.</td></tr>`;
      return;
    }

    tbody.innerHTML = appointments.map(a => `
      <tr>
        <td><strong style="color:var(--accent-teal);">${a.bookingRef}</strong></td>
        <td><strong>${a.patientName}</strong></td>
        <td>
          <div style="font-size:0.85rem;">${a.patientPhone}</div>
          <div style="font-size:0.78rem; color:var(--text-muted);">${a.patientEmail}</div>
        </td>
        <td>${a.serviceTitle}</td>
        <td>${a.doctorName.split(',')[0]}</td>
        <td>
          <div>📅 ${a.date}</div>
          <div style="font-size:0.8rem; color:var(--text-muted);">⏰ ${a.timeSlot}</div>
        </td>
        <td>
          <span class="status-badge status-${a.status}">${a.status}</span>
        </td>
        <td>
          <div style="display:flex; gap:6px;">
            ${a.status === 'pending' ? `
              <button class="btn btn-primary btn-sm update-status-btn" data-id="${a.id}" data-status="confirmed">Confirm</button>
            ` : ''}
            ${a.status === 'confirmed' ? `
              <button class="btn btn-secondary btn-sm update-status-btn" data-id="${a.id}" data-status="completed">Complete</button>
            ` : ''}
            ${a.status !== 'cancelled' ? `
              <button class="btn btn-danger btn-sm update-status-btn" data-id="${a.id}" data-status="cancelled">Cancel</button>
            ` : ''}
          </div>
        </td>
      </tr>
    `).join('');

    // Attach Status Update Handlers
    document.querySelectorAll('.update-status-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const id = e.currentTarget.dataset.id;
        const newStatus = e.currentTarget.dataset.status;
        window.DentalAPI.updateAppointmentStatus(id, newStatus);
        showToast(`Appointment status updated to ${newStatus}`);
        renderAdminDashboard();
      });
    });
  }

  function exportCSV() {
    const appointments = window.DentalAPI.getAppointments();
    if (appointments.length === 0) {
      showToast('No records to export', 'error');
      return;
    }

    const headers = ['Booking Ref', 'Patient Name', 'Phone', 'Email', 'Service', 'Doctor', 'Date', 'Time Slot', 'Status', 'Notes'];
    const rows = appointments.map(a => [
      a.bookingRef,
      `"${a.patientName}"`,
      `"${a.patientPhone}"`,
      `"${a.patientEmail}"`,
      `"${a.serviceTitle}"`,
      `"${a.doctorName}"`,
      a.date,
      a.timeSlot,
      a.status,
      `"${(a.notes || '').replace(/"/g, '""')}"`
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `Dental_Appointments_Export_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast('Exported reservations to CSV file');
  }
});
