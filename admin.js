/* =============================================
   MEDICARE CLINIC — admin.js
   Full Admin Panel Logic
   ============================================= */

'use strict';

/* ---- Storage ---- */
const get  = (k, d) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch { return d; } };
const set  = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
const uid  = () => Date.now().toString(36) + Math.random().toString(36).slice(2);
const esc  = s => String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');

/* ---- Toast ---- */
function toast(msg, type='success') {
  const el = document.createElement('div');
  el.className = 'toast ' + type;
  el.textContent = msg;
  document.getElementById('toast-container').appendChild(el);
  setTimeout(() => el.remove(), 3500);
}

/* ---- Modal Helpers ---- */
function openModal(id)  { document.getElementById(id).classList.add('show'); }
function closeModal(id) { document.getElementById(id).classList.remove('show'); }
document.querySelectorAll('[data-close]').forEach(btn => {
  btn.addEventListener('click', () => closeModal(btn.dataset.close));
});
document.querySelectorAll('.modal-overlay').forEach(mo => {
  mo.addEventListener('click', e => { if (e.target === mo) mo.classList.remove('show'); });
});

/* ---- Login ---- */
const DEFAULT_CREDENTIALS = { user: 'admin', pass: 'admin123' };

function checkLogin() {
  return sessionStorage.getItem('mc_admin_logged') === 'yes';
}

document.getElementById('login-form').addEventListener('submit', e => {
  e.preventDefault();
  const user = document.getElementById('l-user').value.trim();
  const pass = document.getElementById('l-pass').value;
  const creds = get('mc_credentials', DEFAULT_CREDENTIALS);
  if (user === creds.user && pass === creds.pass) {
    sessionStorage.setItem('mc_admin_logged','yes');
    document.getElementById('login-page').style.display = 'none';
    document.getElementById('admin-app').style.display  = 'block';
    initAdmin();
  } else {
    document.getElementById('login-error').style.display = 'block';
  }
});

document.getElementById('logout-btn').addEventListener('click', () => {
  sessionStorage.removeItem('mc_admin_logged');
  location.reload();
});

/* ---- Panel Navigation ---- */
function navigate(panelName) {
  document.querySelectorAll('.panel').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.sidebar-nav a').forEach(a => a.classList.remove('active'));
  const panel = document.getElementById('panel-' + panelName);
  if (panel) panel.classList.add('active');
  const navLink = document.querySelector(`.sidebar-nav a[data-panel="${panelName}"]`);
  if (navLink) navLink.classList.add('active');
  const titles = {
    dashboard:'Dashboard', settings:'Clinic Settings', doctors:'Doctors', services:'Services',
    tips:'Health Tips', testimonials:'Testimonials', gallery:'Gallery',
    appointments:'Appointments', inquiries:'Inquiries', backup:'Backup & Restore', faq:'FAQ'
  };
  document.getElementById('topbar-title').textContent = titles[panelName] || panelName;
  // Refresh panel content
  refreshPanel(panelName);
  // Close mobile sidebar
  document.getElementById('admin-sidebar').classList.remove('open');
  document.getElementById('mob-overlay').classList.remove('show');
}

function refreshPanel(name) {
  switch(name) {
    case 'dashboard':    renderDashboard();    break;
    case 'doctors':      renderAdminDoctors(); break;
    case 'services':     renderAdminServices();break;
    case 'tips':         renderAdminTips();    break;
    case 'testimonials': renderAdminTestis();  break;
    case 'gallery':      renderAdminGallery(); break;
    case 'appointments': renderAdminAppts();   break;
    case 'inquiries':    renderAdminInqs();    break;
    case 'settings':     loadSettings();       break;
    case 'faq':          renderAdminFAQ();     break;
  }
}

document.querySelectorAll('.sidebar-nav a[data-panel]').forEach(a => {
  a.addEventListener('click', () => navigate(a.dataset.panel));
});
document.getElementById('dash-view-all').addEventListener('click', () => navigate('appointments'));

/* ---- Mobile sidebar ---- */
document.getElementById('admin-hamburger').addEventListener('click', () => {
  document.getElementById('admin-sidebar').classList.toggle('open');
  document.getElementById('mob-overlay').classList.toggle('show');
});
document.getElementById('mob-overlay').addEventListener('click', () => {
  document.getElementById('admin-sidebar').classList.remove('open');
  document.getElementById('mob-overlay').classList.remove('show');
});

/* ================= DASHBOARD ================= */
function renderDashboard() {
  const appts = get('mc_appointments',[]);
  const inqs  = get('mc_inquiries',[]);
  const docs  = get('mc_doctors',[]);
  const svcs  = get('mc_services',[]);
  document.getElementById('stat-appts').textContent = appts.length;
  document.getElementById('stat-inqs').textContent  = inqs.length;
  document.getElementById('stat-docs').textContent  = docs.length;
  document.getElementById('stat-svcs').textContent  = svcs.length;

  const apptTb = document.getElementById('dash-appts-table');
  if (!appts.length) { apptTb.innerHTML='<tr><td colspan="6" class="empty-row">No appointments yet.</td></tr>'; }
  else { apptTb.innerHTML = appts.slice(0,5).map((a,i)=>`<tr><td>${i+1}</td><td>${esc(a.name)}</td><td>${esc(a.doctorName)}</td><td>${a.date}</td><td>${esc(a.slot)}</td><td><span class="badge badge-green">${esc(a.status)}</span></td></tr>`).join(''); }

  const inqTb = document.getElementById('dash-inqs-table');
  if (!inqs.length) { inqTb.innerHTML='<tr><td colspan="4" class="empty-row">No inquiries yet.</td></tr>'; }
  else { inqTb.innerHTML = inqs.slice(0,5).map(i=>`<tr><td>${esc(i.name)}</td><td>${esc(i.mobile)}</td><td>${esc(i.msg.substring(0,60))}${i.msg.length>60?'…':''}</td><td>${new Date(i.createdAt).toLocaleDateString()}</td></tr>`).join(''); }
}

/* ================= SETTINGS ================= */
function loadSettings() {
  const s = get('mc_settings', {});
  document.getElementById('s-name').value  = s.clinicName||'';
  document.getElementById('s-phone').value = s.phone||'';
  document.getElementById('s-wa').value    = s.whatsapp||'';
  document.getElementById('s-email').value = s.email||'';
  document.getElementById('s-addr').value  = s.address||'';
  document.getElementById('s-pass').value  = '';
}
document.getElementById('save-settings').addEventListener('click', () => {
  const s = {
    clinicName: document.getElementById('s-name').value.trim(),
    phone:      document.getElementById('s-phone').value.trim(),
    whatsapp:   document.getElementById('s-wa').value.trim(),
    email:      document.getElementById('s-email').value.trim(),
    address:    document.getElementById('s-addr').value.trim()
  };
  if (!s.clinicName) { toast('Clinic name is required.','error'); return; }
  set('mc_settings', s);
  const newPass = document.getElementById('s-pass').value;
  if (newPass.trim()) {
    const creds = get('mc_credentials', { user:'admin', pass:'admin123' });
    creds.pass = newPass.trim();
    set('mc_credentials', creds);
  }
  document.getElementById('sb-clinic-name').textContent = s.clinicName;
  toast('Settings saved!');
});

/* ================= DOCTORS ================= */
function renderAdminDoctors() {
  const docs = get('mc_doctors',[]);
  const grid = document.getElementById('admin-doctors-grid');
  if (!docs.length) { grid.innerHTML='<p style="color:var(--gray-500);">No doctors yet. Add your first doctor.</p>'; return; }
  grid.innerHTML = docs.map(d=>`
    <div class="item-card">
      ${d.photo ? `<img src="${esc(d.photo)}" alt="${esc(d.name)}" loading="lazy"/>` : `<div class="item-placeholder">👨‍⚕️</div>`}
      <div class="item-card-body">
        <h4>${esc(d.name)}</h4>
        <p>${esc(d.spec)} • ${esc(d.exp||'')}</p>
        <p>${esc(d.qual)}</p>
        <div class="item-card-actions">
          <button class="btn btn-outline btn-sm" onclick="editDoctor('${d.id}')">✏️ Edit</button>
          <button class="btn btn-danger btn-sm"  onclick="deleteDoctor('${d.id}')">🗑</button>
        </div>
      </div>
    </div>`).join('');
}

document.getElementById('add-doctor-btn').addEventListener('click', () => {
  document.getElementById('doctor-modal-title').textContent = 'Add Doctor';
  ['d-id','d-name','d-spec','d-qual','d-exp','d-avail','d-photo'].forEach(id => document.getElementById(id).value='');
  document.getElementById('d-available').value = 'true';
  openModal('modal-doctor');
});

window.editDoctor = id => {
  const d = get('mc_doctors',[]).find(x=>x.id===id);
  if (!d) return;
  document.getElementById('doctor-modal-title').textContent = 'Edit Doctor';
  document.getElementById('d-id').value    = d.id;
  document.getElementById('d-name').value  = d.name;
  document.getElementById('d-spec').value  = d.spec;
  document.getElementById('d-qual').value  = d.qual;
  document.getElementById('d-exp').value   = d.exp||'';
  document.getElementById('d-avail').value = d.avail||'';
  document.getElementById('d-photo').value = d.photo||'';
  document.getElementById('d-available').value = String(d.available);
  openModal('modal-doctor');
};

document.getElementById('save-doctor').addEventListener('click', () => {
  const name = document.getElementById('d-name').value.trim();
  const spec = document.getElementById('d-spec').value.trim();
  const qual = document.getElementById('d-qual').value.trim();
  if (!name||!spec||!qual) { toast('Name, specialization & qualification are required.','error'); return; }
  const docs = get('mc_doctors',[]);
  const id = document.getElementById('d-id').value || uid();
  const doc = { id, name, spec, qual, exp: document.getElementById('d-exp').value.trim(), avail: document.getElementById('d-avail').value.trim(), photo: document.getElementById('d-photo').value.trim(), available: document.getElementById('d-available').value==='true' };
  const idx = docs.findIndex(d=>d.id===id);
  if (idx>=0) docs[idx]=doc; else docs.push(doc);
  set('mc_doctors', docs);
  closeModal('modal-doctor');
  renderAdminDoctors();
  toast('Doctor saved!');
});

window.deleteDoctor = id => {
  if (!confirm('Delete this doctor?')) return;
  set('mc_doctors', get('mc_doctors',[]).filter(d=>d.id!==id));
  renderAdminDoctors();
  toast('Doctor deleted.','error');
};

/* ================= SERVICES ================= */
function renderAdminServices() {
  const svcs = get('mc_services',[]);
  const grid = document.getElementById('admin-services-grid');
  if (!svcs.length) { grid.innerHTML='<p style="color:var(--gray-500);">No services yet.</p>'; return; }
  grid.innerHTML = svcs.map(s=>`
    <div class="item-card">
      <div class="item-placeholder" style="height:80px;font-size:2.5rem;">${s.icon||'🏥'}</div>
      <div class="item-card-body">
        <h4>${esc(s.name)}</h4>
        <p>${esc(s.desc||'')}</p>
        <div class="item-card-actions">
          <button class="btn btn-outline btn-sm" onclick="editService('${s.id}')">✏️ Edit</button>
          <button class="btn btn-danger btn-sm"  onclick="deleteService('${s.id}')">🗑</button>
        </div>
      </div>
    </div>`).join('');
}

document.getElementById('add-service-btn').addEventListener('click', () => {
  document.getElementById('service-modal-title').textContent='Add Service';
  ['sv-id','sv-name','sv-icon','sv-desc'].forEach(i=>document.getElementById(i).value='');
  openModal('modal-service');
});

window.editService = id => {
  const s = get('mc_services',[]).find(x=>x.id===id);
  if (!s) return;
  document.getElementById('service-modal-title').textContent='Edit Service';
  document.getElementById('sv-id').value   = s.id;
  document.getElementById('sv-name').value = s.name;
  document.getElementById('sv-icon').value = s.icon||'';
  document.getElementById('sv-desc').value = s.desc||'';
  openModal('modal-service');
};

document.getElementById('save-service').addEventListener('click', () => {
  const name = document.getElementById('sv-name').value.trim();
  if (!name) { toast('Service name is required.','error'); return; }
  const svcs = get('mc_services',[]);
  const id = document.getElementById('sv-id').value || uid();
  const svc = { id, name, icon: document.getElementById('sv-icon').value.trim()||'🏥', desc: document.getElementById('sv-desc').value.trim() };
  const idx = svcs.findIndex(s=>s.id===id);
  if (idx>=0) svcs[idx]=svc; else svcs.push(svc);
  set('mc_services', svcs);
  closeModal('modal-service');
  renderAdminServices();
  toast('Service saved!');
});

window.deleteService = id => {
  if (!confirm('Delete this service?')) return;
  set('mc_services', get('mc_services',[]).filter(s=>s.id!==id));
  renderAdminServices();
  toast('Service deleted.','error');
};

/* ================= HEALTH TIPS ================= */
function renderAdminTips() {
  const tips = get('mc_tips',[]);
  const tb = document.getElementById('admin-tips-table');
  if (!tips.length) { tb.innerHTML='<tr><td colspan="4" class="empty-row">No tips yet.</td></tr>'; return; }
  tb.innerHTML = tips.map(t=>`<tr>
    <td style="font-size:1.4rem">${t.icon||'💡'}</td>
    <td><strong>${esc(t.title)}</strong></td>
    <td>${esc(t.body.substring(0,80))}${t.body.length>80?'…':''}</td>
    <td><div style="display:flex;gap:6px;">
      <button class="btn btn-outline btn-sm" onclick="editTip('${t.id}')">✏️</button>
      <button class="btn btn-danger btn-sm"  onclick="deleteTip('${t.id}')">🗑</button>
    </div></td></tr>`).join('');
}

document.getElementById('add-tip-btn').addEventListener('click', () => {
  document.getElementById('tip-modal-title').textContent='Add Health Tip';
  ['tp-id','tp-title','tp-icon','tp-body'].forEach(i=>document.getElementById(i).value='');
  openModal('modal-tip');
});

window.editTip = id => {
  const t = get('mc_tips',[]).find(x=>x.id===id);
  if (!t) return;
  document.getElementById('tip-modal-title').textContent='Edit Tip';
  document.getElementById('tp-id').value    = t.id;
  document.getElementById('tp-title').value = t.title;
  document.getElementById('tp-icon').value  = t.icon||'';
  document.getElementById('tp-body').value  = t.body;
  openModal('modal-tip');
};

document.getElementById('save-tip').addEventListener('click', () => {
  const title = document.getElementById('tp-title').value.trim();
  const body  = document.getElementById('tp-body').value.trim();
  if (!title||!body) { toast('Title and body are required.','error'); return; }
  const tips = get('mc_tips',[]);
  const id = document.getElementById('tp-id').value || uid();
  const tip = { id, title, body, icon: document.getElementById('tp-icon').value.trim()||'💡' };
  const idx = tips.findIndex(t=>t.id===id);
  if (idx>=0) tips[idx]=tip; else tips.push(tip);
  set('mc_tips', tips);
  closeModal('modal-tip');
  renderAdminTips();
  toast('Tip saved!');
});

window.deleteTip = id => {
  if (!confirm('Delete this tip?')) return;
  set('mc_tips', get('mc_tips',[]).filter(t=>t.id!==id));
  renderAdminTips();
  toast('Tip deleted.','error');
};

/* ================= TESTIMONIALS ================= */
function renderAdminTestis() {
  const testis = get('mc_testimonials',[]);
  const tb = document.getElementById('admin-testis-table');
  if (!testis.length) { tb.innerHTML='<tr><td colspan="5" class="empty-row">No reviews yet.</td></tr>'; return; }
  tb.innerHTML = testis.map(t=>`<tr>
    <td><strong>${esc(t.name)}</strong></td>
    <td>${esc(t.role||'Patient')}</td>
    <td>${'★'.repeat(Math.min(5,t.rating||5))}</td>
    <td>${esc(t.text.substring(0,80))}${t.text.length>80?'…':''}</td>
    <td><div style="display:flex;gap:6px;">
      <button class="btn btn-outline btn-sm" onclick="editTesti('${t.id}')">✏️</button>
      <button class="btn btn-danger btn-sm"  onclick="deleteTesti('${t.id}')">🗑</button>
    </div></td></tr>`).join('');
}

document.getElementById('add-testi-btn').addEventListener('click', () => {
  document.getElementById('testi-modal-title').textContent='Add Review';
  ['te-id','te-name','te-role','te-text'].forEach(i=>document.getElementById(i).value='');
  document.getElementById('te-rating').value='5';
  openModal('modal-testi');
});

window.editTesti = id => {
  const t = get('mc_testimonials',[]).find(x=>x.id===id);
  if (!t) return;
  document.getElementById('testi-modal-title').textContent='Edit Review';
  document.getElementById('te-id').value     = t.id;
  document.getElementById('te-name').value   = t.name;
  document.getElementById('te-role').value   = t.role||'Patient';
  document.getElementById('te-rating').value = t.rating||5;
  document.getElementById('te-text').value   = t.text;
  openModal('modal-testi');
};

document.getElementById('save-testi').addEventListener('click', () => {
  const name = document.getElementById('te-name').value.trim();
  const text = document.getElementById('te-text').value.trim();
  if (!name||!text) { toast('Name and review text are required.','error'); return; }
  const testis = get('mc_testimonials',[]);
  const id = document.getElementById('te-id').value || uid();
  const te = { id, name, role: document.getElementById('te-role').value.trim()||'Patient', rating: parseInt(document.getElementById('te-rating').value)||5, text };
  const idx = testis.findIndex(t=>t.id===id);
  if (idx>=0) testis[idx]=te; else testis.push(te);
  set('mc_testimonials', testis);
  closeModal('modal-testi');
  renderAdminTestis();
  toast('Review saved!');
});

window.deleteTesti = id => {
  if (!confirm('Delete this review?')) return;
  set('mc_testimonials', get('mc_testimonials',[]).filter(t=>t.id!==id));
  renderAdminTestis();
  toast('Review deleted.','error');
};

/* ================= GALLERY ================= */
function renderAdminGallery() {
  const imgs = get('mc_gallery',[]);
  const grid = document.getElementById('admin-gallery-grid');
  if (!imgs.length) { grid.innerHTML='<p style="color:var(--gray-500);">No images yet. Add an image URL above.</p>'; return; }
  grid.innerHTML = imgs.map(g=>`
    <div class="gallery-admin-item">
      <img src="${esc(g.url)}" alt="${esc(g.alt||'Gallery')}" loading="lazy"/>
      <div class="del-overlay">
        <button class="btn btn-danger btn-sm" onclick="deleteGalleryImg('${g.id}')">🗑 Delete</button>
      </div>
    </div>`).join('');
}

document.getElementById('add-gallery-btn').addEventListener('click', () => {
  const url = document.getElementById('gallery-url-input').value.trim();
  const alt = document.getElementById('gallery-alt-input').value.trim();
  if (!url) { toast('Please enter an image URL.','error'); return; }
  const imgs = get('mc_gallery',[]);
  imgs.push({ id: uid(), url, alt: alt||'Gallery Image' });
  set('mc_gallery', imgs);
  document.getElementById('gallery-url-input').value='';
  document.getElementById('gallery-alt-input').value='';
  renderAdminGallery();
  toast('Image added!');
});

window.deleteGalleryImg = id => {
  if (!confirm('Delete this image?')) return;
  set('mc_gallery', get('mc_gallery',[]).filter(g=>g.id!==id));
  renderAdminGallery();
  toast('Image deleted.','error');
};

/* ================= APPOINTMENTS ================= */
function renderAdminAppts(filter='') {
  let appts = get('mc_appointments',[]);
  if (filter) {
    const f = filter.toLowerCase();
    appts = appts.filter(a =>
      a.name.toLowerCase().includes(f) ||
      a.mobile.toLowerCase().includes(f) ||
      (a.doctorName||'').toLowerCase().includes(f) ||
      a.date.includes(f) ||
      (a.slot||'').toLowerCase().includes(f)
    );
  }
  const tb = document.getElementById('admin-appts-table');
  if (!appts.length) { tb.innerHTML='<tr><td colspan="11" class="empty-row">No appointments found.</td></tr>'; return; }
  tb.innerHTML = appts.map((a,i)=>`<tr>
    <td>${i+1}</td>
    <td><strong>${esc(a.name)}</strong></td>
    <td>${esc(a.mobile)}</td>
    <td>${a.age||'-'}</td>
    <td>${esc(a.gender||'-')}</td>
    <td>${esc(a.doctorName||'-')}</td>
    <td>${a.date}</td>
    <td>${esc(a.slot)}</td>
    <td><span class="badge badge-green">${esc(a.status||'Confirmed')}</span></td>
    <td style="font-size:.75rem;color:var(--gray-500)">${new Date(a.createdAt).toLocaleDateString()}</td>
    <td><button class="btn btn-danger btn-sm" onclick="deleteAppt('${a.id}')">🗑</button></td></tr>`).join('');
}

document.getElementById('appt-search').addEventListener('input', function() { renderAdminAppts(this.value); });

window.deleteAppt = id => {
  if (!confirm('Delete this appointment?')) return;
  set('mc_appointments', get('mc_appointments',[]).filter(a=>a.id!==id));
  renderAdminAppts(document.getElementById('appt-search').value);
  renderDashboard();
  toast('Appointment deleted.','error');
};

document.getElementById('export-appts').addEventListener('click', () => {
  const appts = get('mc_appointments',[]);
  if (!appts.length) { toast('No appointments to export.','error'); return; }
  const headers = ['ID','Patient','Mobile','Age','Gender','Doctor','Date','Slot','Status','Booked On'];
  const rows = appts.map(a=>[a.id,a.name,a.mobile,a.age||'',a.gender||'',a.doctorName||'',a.date,a.slot,a.status||'Confirmed',new Date(a.createdAt).toLocaleString()]);
  downloadCSV('appointments.csv', [headers,...rows]);
  toast('Appointments exported!');
});

/* ================= INQUIRIES ================= */
function renderAdminInqs(filter='') {
  let inqs = get('mc_inquiries',[]);
  if (filter) {
    const f = filter.toLowerCase();
    inqs = inqs.filter(i => i.name.toLowerCase().includes(f)||i.mobile.includes(f)||i.msg.toLowerCase().includes(f));
  }
  const tb = document.getElementById('admin-inqs-table');
  if (!inqs.length) { tb.innerHTML='<tr><td colspan="5" class="empty-row">No inquiries found.</td></tr>'; return; }
  tb.innerHTML = inqs.map(i=>`<tr>
    <td><strong>${esc(i.name)}</strong></td>
    <td>${esc(i.mobile)}</td>
    <td>${esc(i.msg.substring(0,100))}${i.msg.length>100?'…':''}</td>
    <td style="font-size:.75rem;color:var(--gray-500)">${new Date(i.createdAt).toLocaleDateString()}</td>
    <td><button class="btn btn-danger btn-sm" onclick="deleteInq('${i.id}')">🗑</button></td></tr>`).join('');
}

document.getElementById('inq-search').addEventListener('input', function() { renderAdminInqs(this.value); });

window.deleteInq = id => {
  if (!confirm('Delete this inquiry?')) return;
  set('mc_inquiries', get('mc_inquiries',[]).filter(i=>i.id!==id));
  renderAdminInqs(document.getElementById('inq-search').value);
  toast('Inquiry deleted.','error');
};

document.getElementById('export-inqs').addEventListener('click', () => {
  const inqs = get('mc_inquiries',[]);
  if (!inqs.length) { toast('No inquiries to export.','error'); return; }
  const headers = ['Name','Mobile','Message','Date'];
  const rows = inqs.map(i=>[i.name,i.mobile,i.msg,new Date(i.createdAt).toLocaleString()]);
  downloadCSV('inquiries.csv', [headers,...rows]);
  toast('Inquiries exported!');
});

/* ================= FAQ ================= */
function renderAdminFAQ() {
  const faqs = get('mc_faq',[]);
  const tb = document.getElementById('admin-faq-table');
  if (!faqs.length) { tb.innerHTML='<tr><td colspan="3" class="empty-row">No FAQs yet.</td></tr>'; return; }
  tb.innerHTML = faqs.map(f=>`<tr>
    <td><strong>${esc(f.q)}</strong></td>
    <td>${esc(f.a.substring(0,100))}${f.a.length>100?'…':''}</td>
    <td><div style="display:flex;gap:6px;">
      <button class="btn btn-outline btn-sm" onclick="editFAQ('${f.id}')">✏️</button>
      <button class="btn btn-danger btn-sm"  onclick="deleteFAQ('${f.id}')">🗑</button>
    </div></td></tr>`).join('');
}

document.getElementById('add-faq-btn').addEventListener('click', () => {
  document.getElementById('faq-modal-title').textContent='Add FAQ';
  ['fq-id','fq-q','fq-a'].forEach(i=>document.getElementById(i).value='');
  openModal('modal-faq');
});

window.editFAQ = id => {
  const f = get('mc_faq',[]).find(x=>x.id===id);
  if (!f) return;
  document.getElementById('faq-modal-title').textContent='Edit FAQ';
  document.getElementById('fq-id').value = f.id;
  document.getElementById('fq-q').value  = f.q;
  document.getElementById('fq-a').value  = f.a;
  openModal('modal-faq');
};

document.getElementById('save-faq').addEventListener('click', () => {
  const q = document.getElementById('fq-q').value.trim();
  const a = document.getElementById('fq-a').value.trim();
  if (!q||!a) { toast('Question and answer are required.','error'); return; }
  const faqs = get('mc_faq',[]);
  const id = document.getElementById('fq-id').value || uid();
  const faq = { id, q, a };
  const idx = faqs.findIndex(f=>f.id===id);
  if (idx>=0) faqs[idx]=faq; else faqs.push(faq);
  set('mc_faq', faqs);
  closeModal('modal-faq');
  renderAdminFAQ();
  toast('FAQ saved!');
});

window.deleteFAQ = id => {
  if (!confirm('Delete this FAQ?')) return;
  set('mc_faq', get('mc_faq',[]).filter(f=>f.id!==id));
  renderAdminFAQ();
  toast('FAQ deleted.','error');
};

/* ================= BACKUP ================= */
document.getElementById('export-backup').addEventListener('click', () => {
  const data = {
    mc_settings:     get('mc_settings',{}),
    mc_doctors:      get('mc_doctors',[]),
    mc_services:     get('mc_services',[]),
    mc_tips:         get('mc_tips',[]),
    mc_testimonials: get('mc_testimonials',[]),
    mc_gallery:      get('mc_gallery',[]),
    mc_faq:          get('mc_faq',[]),
    mc_appointments: get('mc_appointments',[]),
    mc_inquiries:    get('mc_inquiries',[]),
    exportedAt:      new Date().toISOString()
  };
  const blob = new Blob([JSON.stringify(data,null,2)],{type:'application/json'});
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'medicare-backup-' + new Date().toISOString().split('T')[0] + '.json';
  a.click();
  toast('Backup exported!');
});

document.getElementById('import-backup').addEventListener('change', function() {
  const file = this.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = e => {
    try {
      const data = JSON.parse(e.target.result);
      const keys = ['mc_settings','mc_doctors','mc_services','mc_tips','mc_testimonials','mc_gallery','mc_faq','mc_appointments','mc_inquiries'];
      keys.forEach(k => { if (data[k] !== undefined) set(k, data[k]); });
      toast('Backup restored successfully!');
      renderDashboard();
      loadSettings();
    } catch {
      toast('Invalid backup file.','error');
    }
  };
  reader.readAsText(file);
  this.value='';
});

document.getElementById('reset-data').addEventListener('click', () => {
  if (!confirm('This will PERMANENTLY delete all data and restore defaults. Are you absolutely sure?')) return;
  if (!confirm('Second confirmation: ALL appointments, doctors, settings, etc. will be erased. Continue?')) return;
  const keys = ['mc_settings','mc_doctors','mc_services','mc_tips','mc_testimonials','mc_gallery','mc_faq','mc_appointments','mc_inquiries'];
  keys.forEach(k => localStorage.removeItem(k));
  toast('Data reset to defaults. Reloading...');
  setTimeout(() => location.reload(), 1500);
});

/* ================= CSV UTIL ================= */
function downloadCSV(filename, rows) {
  const csvContent = rows.map(r => r.map(cell => `"${String(cell||'').replace(/"/g,'""')}"`).join(',')).join('\n');
  const blob = new Blob(['\uFEFF'+csvContent],{type:'text/csv;charset=utf-8;'});
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  a.click();
}

/* ================= INIT ================= */
function initAdmin() {
  // Load clinic name in sidebar
  const s = get('mc_settings',{});
  document.getElementById('sb-clinic-name').textContent = (s.clinicName||'MediCare').split(' ')[0];
  navigate('dashboard');
}

// Auto-login if session exists
if (checkLogin()) {
  document.getElementById('login-page').style.display = 'none';
  document.getElementById('admin-app').style.display  = 'block';
  initAdmin();
}
