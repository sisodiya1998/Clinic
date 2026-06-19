/* =============================================
   MEDICARE CLINIC — script.js
   Homepage Logic & LocalStorage Data Layer
   ============================================= */

'use strict';

/* ---- Default Data Seeds ---- */
const DEFAULT_SETTINGS = {
  clinicName: 'MediCare Clinic',
  address: '123 Health Avenue, Agra, UP 282001',
  phone: '+91 98765 43210',
  whatsapp: '919876543210',
  email: 'info@medicareclinic.example.com',
  logo: ''
};

const DEFAULT_DOCTORS = [
  { id:'d1', name:'Dr. Rajesh Sharma', qual:'MBBS, MD (General Medicine)', spec:'General Physician', exp:'18 Years', avail:'Mon–Sat, 9AM–1PM', available:true, photo:'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=300&q=75' },
  { id:'d2', name:'Dr. Priya Verma',   qual:'MBBS, MS (Obstetrics & Gynae)', spec:'Gynecologist', exp:'14 Years', avail:'Mon, Wed, Fri 2–6PM', available:true, photo:'https://images.unsplash.com/photo-1594824476967-48c8b964273f?w=300&q=75' },
  { id:'d3', name:'Dr. Anil Kumar',    qual:'MBBS, MD (Pediatrics)', spec:'Child Specialist', exp:'12 Years', avail:'Tue, Thu, Sat 10AM–2PM', available:true, photo:'https://images.unsplash.com/photo-1537368910025-700350fe46c7?w=300&q=75' },
  { id:'d4', name:'Dr. Sunita Gupta',  qual:'MBBS, MS (Orthopedics)', spec:'Orthopedic Surgeon', exp:'16 Years', avail:'Mon–Fri, 2–6PM', available:false, photo:'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=300&q=75' }
];

const DEFAULT_SERVICES = [
  { id:'s1', icon:'🩺', name:'General Physician', desc:'Primary care, health check-ups, chronic disease management.' },
  { id:'s2', icon:'👶', name:'Child Specialist', desc:'Expert paediatric care from newborns to adolescents.' },
  { id:'s3', icon:'🤰', name:'Gynecology', desc:'Women\'s health, antenatal care & reproductive medicine.' },
  { id:'s4', icon:'🦴', name:'Orthopedic', desc:'Bone, joint & sports injury consultations and procedures.' },
  { id:'s5', icon:'👂', name:'ENT', desc:'Ear, nose & throat conditions treated by certified specialists.' },
  { id:'s6', icon:'🔬', name:'Pathology', desc:'Full-service diagnostic lab with same-day reports.' },
  { id:'s7', icon:'🚑', name:'Emergency Care', desc:'24/7 emergency treatment — we are always ready.' }
];

const DEFAULT_TIPS = [
  { id:'t1', icon:'💧', title:'Stay Hydrated', body:'Drink at least 8–10 glasses of water daily to support digestion, circulation, and energy levels throughout the day.' },
  { id:'t2', icon:'🏃', title:'Exercise Regularly', body:'Even 30 minutes of brisk walking five days a week significantly lowers risk of heart disease, diabetes, and obesity.' },
  { id:'t3', icon:'😴', title:'Prioritise Sleep', body:'Adults need 7–9 hours of quality sleep. Good sleep restores immunity, memory, and emotional resilience.' },
  { id:'t4', icon:'🥗', title:'Eat Balanced Meals', body:'Fill half your plate with vegetables and fruit. Limit processed foods, excess salt, and refined sugar.' },
  { id:'t5', icon:'🧘', title:'Manage Stress', body:'Chronic stress harms the heart and immunity. Try deep breathing, meditation, or a short walk to decompress.' },
  { id:'t6', icon:'🩺', title:'Regular Check-ups', body:'Annual health screenings catch problems early when they are easiest — and cheapest — to treat.' }
];

const DEFAULT_TESTIMONIALS = [
  { id:'te1', name:'Meena Agarwal', role:'Mother of 2', rating:5, text:'Dr. Anil diagnosed my daughter\'s condition accurately when two other doctors had missed it. The team is caring and thorough.' },
  { id:'te2', name:'Rahul Srivastava', role:'Patient', rating:5, text:'I booked online and was seen within 15 minutes of my slot. The clinic is clean, modern, and very well organised.' },
  { id:'te3', name:'Sunita Tiwari', role:'Patient', rating:5, text:'Dr. Priya handled my entire pregnancy with warmth and expertise. I cannot recommend MediCare highly enough.' }
];

const DEFAULT_GALLERY = [
  { id:'g1', url:'https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?w=400&q=70', alt:'Reception Area' },
  { id:'g2', url:'https://images.unsplash.com/photo-1586773860418-d37222d8fce3?w=400&q=70', alt:'Consultation Room' },
  { id:'g3', url:'https://images.unsplash.com/photo-1551076805-e1869033e561?w=400&q=70', alt:'Diagnostic Lab' },
  { id:'g4', url:'https://images.unsplash.com/photo-1538108149393-fbbd81895907?w=400&q=70', alt:'Patient Ward' },
  { id:'g5', url:'https://images.unsplash.com/photo-1516549655169-df83a0774514?w=400&q=70', alt:'Pharmacy' },
  { id:'g6', url:'https://images.unsplash.com/photo-1579684385127-1ef15d508118?w=400&q=70', alt:'Medical Equipment' }
];

const DEFAULT_FAQ = [
  { id:'f1', q:'What are your clinic hours?', a:'We are open Monday to Saturday, 9:00 AM – 8:00 PM. Emergency services are available 24/7. Sunday OPD by appointment only.' },
  { id:'f2', q:'Do I need an appointment or can I walk in?', a:'Walk-ins are welcome, but booking an appointment online guarantees your preferred time slot and avoids waiting.' },
  { id:'f3', q:'Do you accept health insurance?', a:'Yes. We accept most major insurance plans including Star Health, HDFC ERGO, and government Ayushman Bharat. Please bring your insurance card.' },
  { id:'f4', q:'How do I reschedule or cancel my appointment?', a:'Call us or WhatsApp at least 2 hours before your appointment to reschedule or cancel at no charge.' },
  { id:'f5', q:'Are online lab reports available?', a:'Yes. Lab reports are available digitally within 24 hours via WhatsApp or email once your test is processed.' },
  { id:'f6', q:'Is parking available at the clinic?', a:'Yes, we have ample free parking on the clinic premises for patients and visitors.' }
];

/* ---- Storage Helpers ---- */
function get(key, def) {
  try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : def; }
  catch { return def; }
}
function set(key, val) { try { localStorage.setItem(key, JSON.stringify(val)); } catch{} }

/* ---- Init defaults if missing ---- */
function initDefaults() {
  if (!localStorage.getItem('mc_settings'))    set('mc_settings', DEFAULT_SETTINGS);
  if (!localStorage.getItem('mc_doctors'))     set('mc_doctors', DEFAULT_DOCTORS);
  if (!localStorage.getItem('mc_services'))    set('mc_services', DEFAULT_SERVICES);
  if (!localStorage.getItem('mc_tips'))        set('mc_tips', DEFAULT_TIPS);
  if (!localStorage.getItem('mc_testimonials'))set('mc_testimonials', DEFAULT_TESTIMONIALS);
  if (!localStorage.getItem('mc_gallery'))     set('mc_gallery', DEFAULT_GALLERY);
  if (!localStorage.getItem('mc_faq'))         set('mc_faq', DEFAULT_FAQ);
  if (!localStorage.getItem('mc_appointments'))set('mc_appointments', []);
  if (!localStorage.getItem('mc_inquiries'))   set('mc_inquiries', []);
}

/* ---- Apply Clinic Settings to Page ---- */
function applySettings() {
  const s = get('mc_settings', DEFAULT_SETTINGS);
  const clinicName = s.clinicName || 'MediCare Clinic';
  document.querySelectorAll('#header-clinic-name,#footer-clinic-name,#footer-clinic-name2').forEach(el => el.textContent = clinicName);
  document.title = clinicName + ' — Your Trusted Health Partner';
  const phoneEl  = document.getElementById('ci-phone');
  const waEl     = document.getElementById('ci-wa');
  const addrEl   = document.getElementById('ci-addr');
  const emailEl  = document.getElementById('ci-email');
  const chipPhone= document.getElementById('chip-phone');
  const chipWa   = document.getElementById('chip-wa');
  const chipAddr = document.getElementById('chip-addr');
  if (phoneEl)   phoneEl.textContent = s.phone;
  if (emailEl)   emailEl.textContent = s.email;
  if (addrEl)    addrEl.textContent  = s.address;
  if (chipPhone) chipPhone.textContent = s.phone;
  if (chipAddr)  chipAddr.textContent  = s.address;
  if (chipWa)    chipWa.textContent = 'WhatsApp: ' + s.phone;
  const waNum = s.whatsapp || '919876543210';
  const floatWa = document.getElementById('float-wa');
  const heroWa  = document.getElementById('hero-wa-btn');
  if (floatWa) floatWa.href = 'https://wa.me/' + waNum;
  if (heroWa)  heroWa.href  = 'https://wa.me/' + waNum;
  const phone = s.phone.replace(/\s/g,'');
  const floatCall = document.getElementById('float-call');
  const heroCall  = document.getElementById('hero-call-btn');
  if (floatCall) floatCall.href = 'tel:' + phone;
  if (heroCall)  heroCall.href  = 'tel:' + phone;
  document.getElementById('footer-year').textContent = new Date().getFullYear();
}

/* ---- Render Doctors ---- */
function renderDoctors() {
  const grid = document.getElementById('doctors-grid');
  if (!grid) return;
  const docs = get('mc_doctors', DEFAULT_DOCTORS);
  if (!docs.length) { grid.innerHTML = '<div class="empty-state"><div class="icon">👨‍⚕️</div><p>No doctors added yet.</p></div>'; return; }
  grid.innerHTML = docs.map(d => `
    <article class="doctor-card fade-up">
      <div class="doctor-card-img">
        <img src="${d.photo||'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=300&q=75'}" alt="Photo of ${d.name}" loading="lazy" width="300" height="220"/>
        <span class="avail-badge ${d.available?'avail-yes':'avail-no'}">${d.available?'✓ Available':'Unavailable'}</span>
      </div>
      <div class="doctor-card-body">
        <h3>${d.name}</h3>
        <div class="spec">${d.spec}</div>
        <div class="doctor-card-meta">
          <span>${d.qual}</span>
          <span>${d.exp} Experience</span>
        </div>
        <div class="avail-days"><strong>Availability:</strong> ${d.avail}</div>
      </div>
    </article>`).join('');
  populateDoctorSelect(docs);
}

function populateDoctorSelect(docs) {
  const sel = document.getElementById('pt-doctor');
  if (!sel) return;
  sel.innerHTML = '<option value="">Choose a doctor</option>' +
    docs.map(d=>`<option value="${d.id}">${d.name} — ${d.spec}</option>`).join('');
}

/* ---- Render Services ---- */
function renderServices() {
  const grid = document.getElementById('services-grid');
  if (!grid) return;
  const svcs = get('mc_services', DEFAULT_SERVICES);
  grid.innerHTML = svcs.map(s=>`
    <div class="service-card fade-up">
      <div class="s-icon">${s.icon||'🏥'}</div>
      <h3>${s.name}</h3>
      <p>${s.desc}</p>
    </div>`).join('');
}

/* ---- Render Tips ---- */
function renderTips() {
  const grid = document.getElementById('tips-grid');
  if (!grid) return;
  const tips = get('mc_tips', DEFAULT_TIPS);
  grid.innerHTML = tips.map(t=>`
    <div class="tip-card fade-up">
      <div class="tip-card-head">
        <div class="tip-icon">${t.icon||'💡'}</div>
        <h3>${t.title}</h3>
      </div>
      <div class="tip-card-body"><p>${t.body}</p></div>
    </div>`).join('');
}

/* ---- Render Testimonials ---- */
function renderTestimonials() {
  const grid = document.getElementById('testi-grid');
  if (!grid) return;
  const testis = get('mc_testimonials', DEFAULT_TESTIMONIALS);
  if (!testis.length) { grid.innerHTML = '<div class="empty-state" style="grid-column:1/-1"><p>No reviews yet.</p></div>'; return; }
  grid.innerHTML = testis.map(t=>`
    <div class="testi-card fade-up">
      <div class="stars">${'★'.repeat(Math.min(5,t.rating||5))}${'☆'.repeat(5-Math.min(5,t.rating||5))}</div>
      <p>"${t.text}"</p>
      <div class="testi-author">
        <div class="testi-avatar">${t.name.charAt(0)}</div>
        <div class="testi-author-info"><strong>${t.name}</strong><span>${t.role||'Patient'}</span></div>
      </div>
    </div>`).join('');
}

/* ---- Render Gallery ---- */
function renderGallery() {
  const grid = document.getElementById('gallery-grid');
  if (!grid) return;
  const imgs = get('mc_gallery', DEFAULT_GALLERY);
  if (!imgs.length) { grid.innerHTML = '<div class="empty-state" style="grid-column:1/-1"><p>No gallery images yet.</p></div>'; return; }
  grid.innerHTML = imgs.map(g=>`
    <div class="gallery-item fade-up" data-src="${g.url}" data-alt="${g.alt||'Gallery image'}">
      <img src="${g.url}" alt="${g.alt||'Clinic Gallery'}" loading="lazy"/>
    </div>`).join('');
  // Lightbox
  grid.querySelectorAll('.gallery-item').forEach(item => {
    item.addEventListener('click', () => {
      const lb = document.getElementById('lightbox');
      const lbImg = document.getElementById('lightbox-img');
      lbImg.src = item.dataset.src;
      lbImg.alt = item.dataset.alt;
      lb.classList.add('show');
      document.body.style.overflow = 'hidden';
    });
  });
}

/* ---- Render FAQ ---- */
function renderFAQ() {
  const list = document.getElementById('faq-list');
  if (!list) return;
  const faqs = get('mc_faq', DEFAULT_FAQ);
  list.innerHTML = faqs.map(f=>`
    <div class="faq-item fade-up">
      <div class="faq-q" role="button" tabindex="0" aria-expanded="false">
        <span>${f.q}</span>
        <span class="arrow" aria-hidden="true">▼</span>
      </div>
      <div class="faq-a"><p>${f.a}</p></div>
    </div>`).join('');
  list.querySelectorAll('.faq-q').forEach(q => {
    const toggle = () => {
      const item = q.parentElement;
      const open = item.classList.toggle('open');
      q.setAttribute('aria-expanded', open);
    };
    q.addEventListener('click', toggle);
    q.addEventListener('keydown', e => { if (e.key==='Enter'||e.key===' ') { e.preventDefault(); toggle(); }});
  });
}

/* ---- Appointment Form ---- */
function initAppointmentForm() {
  // Set min date to today
  const dateInput = document.getElementById('pt-date');
  if (dateInput) {
    const today = new Date().toISOString().split('T')[0];
    dateInput.min = today;
    dateInput.value = today;
  }

  // Slot selection
  let selectedSlot = '';
  document.querySelectorAll('.slot-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.slot-btn').forEach(b => b.classList.remove('selected'));
      btn.classList.add('selected');
      selectedSlot = btn.dataset.slot;
      document.getElementById('pt-slot').value = selectedSlot;
    });
  });

  const form = document.getElementById('appt-form');
  const msgEl = document.getElementById('appt-msg');
  if (!form) return;

  form.addEventListener('submit', e => {
    e.preventDefault();
    msgEl.className = 'form-msg'; msgEl.style.display='none'; msgEl.textContent='';

    const name   = document.getElementById('pt-name').value.trim();
    const mobile = document.getElementById('pt-mobile').value.trim();
    const age    = document.getElementById('pt-age').value.trim();
    const gender = document.getElementById('pt-gender').value;
    const doctorId = document.getElementById('pt-doctor').value;
    const date   = document.getElementById('pt-date').value;
    const slot   = document.getElementById('pt-slot').value;

    if (!name||!mobile||!age||!gender||!doctorId||!date||!slot) {
      showMsg(msgEl, 'error', 'Please fill in all fields and select a time slot.');
      return;
    }
    if (!/^[+\d\s\-]{7,15}$/.test(mobile)) {
      showMsg(msgEl, 'error', 'Please enter a valid mobile number.'); return;
    }

    const doctors = get('mc_doctors', DEFAULT_DOCTORS);
    const doc = doctors.find(d=>d.id===doctorId);

    const appt = {
      id: 'A' + Date.now(),
      name, mobile, age, gender,
      doctorId, doctorName: doc?doc.name:'Unknown',
      date, slot,
      createdAt: new Date().toISOString(),
      status: 'Confirmed'
    };
    const appointments = get('mc_appointments', []);
    appointments.unshift(appt);
    set('mc_appointments', appointments);

    showMsg(msgEl, 'success', `✅ Appointment confirmed for ${name} with ${doc?doc.name:'Doctor'} on ${date} at ${slot}.`);
    form.reset();
    document.querySelectorAll('.slot-btn').forEach(b=>b.classList.remove('selected'));
    selectedSlot='';
    document.getElementById('pt-slot').value='';
    document.getElementById('pt-date').value = new Date().toISOString().split('T')[0];
  });
}

/* ---- Inquiry Form ---- */
function initInquiryForm() {
  const form = document.getElementById('inq-form');
  const msgEl = document.getElementById('inq-msg');
  if (!form) return;
  form.addEventListener('submit', e => {
    e.preventDefault();
    msgEl.className='form-msg'; msgEl.style.display='none';
    const name   = document.getElementById('inq-name').value.trim();
    const mobile = document.getElementById('inq-mobile').value.trim();
    const msg    = document.getElementById('inq-msg-field').value.trim();
    if (!name||!mobile||!msg) { showMsg(msgEl,'error','Please fill in all fields.'); return; }
    const inq = { id:'I'+Date.now(), name, mobile, msg, createdAt: new Date().toISOString() };
    const inqs = get('mc_inquiries',[]);
    inqs.unshift(inq);
    set('mc_inquiries', inqs);
    showMsg(msgEl,'success','✅ Your message has been sent. We\'ll reply within a few hours!');
    form.reset();
  });
}

function showMsg(el, type, text) {
  el.className = 'form-msg ' + type;
  el.textContent = text;
  el.style.display = 'block';
  setTimeout(() => { el.style.display='none'; }, 6000);
}

/* ---- Header Scroll ---- */
function initHeader() {
  const header = document.getElementById('site-header');
  const scrollTop = document.getElementById('scroll-top');
  const onScroll = () => {
    header.classList.toggle('scrolled', window.scrollY > 40);
    scrollTop.classList.toggle('show', window.scrollY > 300);
  };
  window.addEventListener('scroll', onScroll, { passive:true });
  scrollTop.addEventListener('click', () => window.scrollTo({top:0,behavior:'smooth'}));
}

/* ---- Active Nav Link ---- */
function initActiveNav() {
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.nav-links a');
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        navLinks.forEach(a => {
          a.classList.toggle('active', a.getAttribute('href') === '#' + entry.target.id);
        });
      }
    });
  }, { rootMargin:'-50% 0px -40% 0px' });
  sections.forEach(s => observer.observe(s));
}

/* ---- Mobile Nav ---- */
function initMobileNav() {
  const hamburger = document.getElementById('hamburger');
  const mobileNav = document.getElementById('mobile-nav');
  const toggle = () => {
    const open = mobileNav.classList.toggle('open');
    hamburger.setAttribute('aria-expanded', open);
    document.body.style.overflow = open ? 'hidden' : '';
  };
  hamburger.addEventListener('click', toggle);
  mobileNav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
    mobileNav.classList.remove('open');
    hamburger.setAttribute('aria-expanded','false');
    document.body.style.overflow = '';
  }));
}

/* ---- Lightbox ---- */
function initLightbox() {
  const lb = document.getElementById('lightbox');
  const close = document.getElementById('lightbox-close');
  const closeIt = () => { lb.classList.remove('show'); document.body.style.overflow=''; };
  close.addEventListener('click', closeIt);
  lb.addEventListener('click', e => { if (e.target===lb) closeIt(); });
  document.addEventListener('keydown', e => { if (e.key==='Escape') closeIt(); });
}

/* ---- Intersection Observer for Animations ---- */
function initAnimations() {
  const els = document.querySelectorAll('.fade-up, .fade-in');
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1 });
  els.forEach(el => observer.observe(el));
}

/* ---- PWA / Service Worker ---- */
let deferredPrompt = null;
function initPWA() {
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('service-worker.js').catch(()=>{});
  }
  const installBanner = document.getElementById('pwa-install');
  const installBtn    = document.getElementById('pwa-install-btn');
  const dismissBtn    = document.getElementById('pwa-dismiss');
  const heroInstall   = document.getElementById('install-btn');

  window.addEventListener('beforeinstallprompt', e => {
    e.preventDefault();
    deferredPrompt = e;
    setTimeout(() => installBanner.classList.add('show'), 3000);
    if (heroInstall) heroInstall.hidden = false;
  });

  const triggerInstall = async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      installBanner.classList.remove('show');
      if (heroInstall) heroInstall.hidden = true;
    }
    deferredPrompt = null;
  };

  if (installBtn) installBtn.addEventListener('click', triggerInstall);
  if (heroInstall) heroInstall.addEventListener('click', triggerInstall);
  if (dismissBtn) dismissBtn.addEventListener('click', () => installBanner.classList.remove('show'));

  window.addEventListener('appinstalled', () => {
    installBanner.classList.remove('show');
    if (heroInstall) heroInstall.hidden = true;
  });
}

/* ---- Boot ---- */
document.addEventListener('DOMContentLoaded', () => {
  initDefaults();
  applySettings();
  renderDoctors();
  renderServices();
  renderTips();
  renderTestimonials();
  renderGallery();
  renderFAQ();
  initAppointmentForm();
  initInquiryForm();
  initHeader();
  initActiveNav();
  initMobileNav();
  initLightbox();
  initAnimations();
  initPWA();

  // Re-run animations after render
  setTimeout(initAnimations, 100);
});
