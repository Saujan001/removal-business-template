/* ============================================================
   AAMA Removal & Cleaning — script.js
   ============================================================ */

/* ---- Supabase config — fill these in before deploying ---- */
const SUPABASE_URL = 'https://secdyckujpuwrhylfzqn.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InNlY2R5Y2t1anB1d3JoeWxmenFuIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzkzOTE4MDYsImV4cCI6MjA5NDk2NzgwNn0.OUO_FgVxPsK9MzL0g5yUAjFIRk2x8dd_SxTZ457xCjc';
console.log('Supabase URL:', SUPABASE_URL);
console.log('Supabase KEY length:', SUPABASE_ANON_KEY ? SUPABASE_ANON_KEY.length : 'MISSING');

/* ---- Business data ---- */
const SERVICES = [
  { id: 'home',      name: 'Home Removing',         desc: 'Full house moves done with care — from studio flats to four-bedroom homes across Sydney.', icon: 'homeremove' },
  { id: 'pickup',    name: 'Pickup & Delivery',      desc: 'Local and interstate runs. One item or a full load — we\'ll get it there on time.', icon: 'truck' },
  { id: 'furniture', name: 'Furniture Removing',     desc: 'Heavy lifting, tight stairwells, fragile pieces — handled by experienced movers.', icon: 'sofa' },
  { id: 'piano',     name: 'Piano Removing',         desc: 'Uprights, grands and electric. Specialist equipment and proper technique, every time.', icon: 'piano' },
  { id: 'office',    name: 'Office Moving',          desc: 'After-hours and weekend office relocations so your business never skips a beat.', icon: 'office' },
  { id: 'assemble',  name: 'Assemble Furniture',     desc: 'Flat-pack, IKEA, custom builds — assembled correctly, screws and all, on the spot.', icon: 'wrench' },
  { id: 'rubbish',   name: 'Rubbish Removals',       desc: 'Old furniture, renovation waste, deceased estates. Hauled away and disposed of properly.', icon: 'trash' },
  { id: 'packing',   name: 'Packing & Unpacking',    desc: 'Materials supplied. Everything wrapped, labelled and ready to settle in straight away.', icon: 'box' },
  { id: 'endlease',  name: 'End of Lease Cleaning',  desc: 'Bond-back guaranteed cleans. Real-estate ready, top to bottom, no corners cut.', icon: 'broom' },
  { id: 'carpet',    name: 'Special Carpet Cleaning', desc: 'Deep steam extraction for carpets and rugs. Stains lifted, fibres restored, dry fast.', icon: 'carpet' },
];


/* ---- SVG icon paths ---- */
const ICONS = {
  homeremove: '<path d="M3 11.5 12 4l9 7.5V20a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z"/><path d="M9 21v-6h6v6"/><path d="M14 11h3"/>',
  truck:      '<path d="M2 7h11v10H2z"/><path d="M13 10h4l4 4v3h-8"/><circle cx="6" cy="18" r="2"/><circle cx="17" cy="18" r="2"/>',
  sofa:       '<path d="M3 14V9a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v5"/><path d="M2 14a2 2 0 0 1 2 2v3h16v-3a2 2 0 0 1 2-2"/><path d="M6 14h12"/>',
  piano:      '<rect x="3" y="6" width="18" height="12"/><path d="M7 6v6m4-6v6m4-6v6m-8 0h12v6H7zM9 12v3m6-3v3"/>',
  office:     '<rect x="3" y="3" width="18" height="18"/><path d="M3 9h18M3 15h18M9 3v18M15 3v18"/>',
  wrench:     '<path d="M14.7 6.3a4 4 0 0 0-5.7 5.7L3 18l3 3 6-6a4 4 0 0 0 5.7-5.7l-2.4 2.4-2-2z"/>',
  trash:      '<path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14M10 11v5M14 11v5"/>',
  box:        '<path d="M3 7l9-4 9 4-9 4-9-4z"/><path d="M3 7v10l9 4 9-4V7"/><path d="M12 11v10"/>',
  broom:      '<path d="M15 4l5 5-4 4-5-5z"/><path d="M11 8 4 15v5h5l7-7"/><path d="M4 20l3-3M7 17l3 3"/>',
  carpet:     '<rect x="3" y="6" width="18" height="12"/><path d="M3 10h18M3 14h18M7 6v12M12 6v12M17 6v12"/>',
  zoom:       '<circle cx="11" cy="11" r="7"/><path d="M11 8v6M8 11h6M20 20l-4-4"/>',
  arrowdr:    '<path d="M7 17 17 7M9 7h8v8"/>',
};

function iconSvg(name, size) {
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name]}</svg>`;
}


/* ============================================================
   Render services grid
   ============================================================ */
function renderServices() {
  const grid = document.getElementById('servicesGrid');
  if (!grid) return;
  grid.innerHTML = SERVICES.map((s, i) => `
    <div class="service-card reveal" data-delay="${(i % 3) + 1}">
      <div class="service-num">Service / ${String(i + 1).padStart(2, '0')}</div>
      <div class="service-icon">${iconSvg(s.icon, 26)}</div>
      <h3 class="service-name">${s.name}</h3>
      <p class="service-desc">${s.desc}</p>
      <button type="button" class="service-cta open-quote-trigger">
        Request quote ${iconSvg('arrowdr', 12)}
      </button>
    </div>
  `).join('');
}

/* ============================================================
   Gallery filter tabs
   ============================================================ */
function initGalleryTabs() {
  document.querySelectorAll('.gallery-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.gallery-tab').forEach(t => {
        t.classList.remove('active');
        t.setAttribute('aria-selected', 'false');
      });
      tab.classList.add('active');
      tab.setAttribute('aria-selected', 'true');
      const filter = tab.getAttribute('data-filter');
      document.querySelectorAll('#galleryGrid .gallery-item').forEach(item => {
        item.style.display = (filter === 'All' || item.getAttribute('data-filter') === filter) ? '' : 'none';
      });
      observeReveal();
    });
  });
}

/* ============================================================
   Lightbox
   ============================================================ */

/* Lightbox for dynamic Supabase photos — tracks items by DOM order */
let dynamicLightboxItems = [];
let dynamicLightboxIndex = -1;

function openLightboxSrc(src, caption) {
  const lb = document.getElementById('lightbox');
  const inner = document.getElementById('lightboxInner');
  const label = document.getElementById('lightboxLabel');
  const meta = document.getElementById('lightboxMeta');

  const prevImg = inner.querySelector('img');
  if (prevImg) prevImg.remove();

  const img = document.createElement('img');
  img.src = src;
  img.alt = caption;
  inner.insertBefore(img, label);

  label.textContent = '';
  meta.innerHTML = `<strong>${caption}</strong>`;

  lb.classList.add('open');
  lb.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
  document.getElementById('lightboxClose').focus();
}

function lightboxNavDynamic(dir) {
  if (dynamicLightboxItems.length === 0) return;
  dynamicLightboxIndex = (dynamicLightboxIndex + dir + dynamicLightboxItems.length) % dynamicLightboxItems.length;
  const item = dynamicLightboxItems[dynamicLightboxIndex];
  const fullSrc = item.getAttribute('data-full-src');
  openLightboxSrc(fullSrc, item.querySelector('.gallery-item-cat')?.textContent || '');
}

function closeLightbox() {
  const lb = document.getElementById('lightbox');
  lb.classList.remove('open');
  lb.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
  currentLightboxId = null;
}

function lightboxNav(dir) {
  lightboxNavDynamic(dir);
}

function initLightbox() {
  document.getElementById('lightboxClose').addEventListener('click', closeLightbox);
  document.getElementById('lightboxPrev').addEventListener('click', () => lightboxNav(-1));
  document.getElementById('lightboxNext').addEventListener('click', () => lightboxNav(1));
  document.getElementById('lightbox').addEventListener('click', e => {
    if (e.target === e.currentTarget) closeLightbox();
  });
  document.addEventListener('keydown', e => {
    if (!document.getElementById('lightbox').classList.contains('open')) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowLeft') lightboxNav(-1);
    if (e.key === 'ArrowRight') lightboxNav(1);
  });

  /* Event delegation for dynamically rendered Supabase gallery items */
  const galleryGrid = document.getElementById('galleryGrid');
  if (galleryGrid) {
    galleryGrid.addEventListener('click', e => {
      const item = e.target.closest('.gallery-item');
      if (!item) return;
      const fullSrc = item.getAttribute('data-full-src');
      if (!fullSrc) return;
      dynamicLightboxItems = Array.from(galleryGrid.querySelectorAll('.gallery-item'));
      dynamicLightboxIndex = dynamicLightboxItems.indexOf(item);
      openLightboxSrc(fullSrc, item.querySelector('.gallery-item-cat')?.textContent || '');
    });
  }
}

/* ============================================================
   Quote modal
   ============================================================ */
function openQuoteModal() {
  const modal = document.getElementById('quoteModal');
  modal.classList.add('open');
  modal.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
  setTimeout(() => document.getElementById('mf-name').focus(), 320);
}

function closeQuoteModal() {
  const modal = document.getElementById('quoteModal');
  modal.classList.remove('open');
  modal.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
}

function initQuoteModal() {
  /* Open triggers */
  ['openQuoteBtn', 'openQuoteBtnMobile', 'heroQuoteBtn', 'reviewsQuoteBtn'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.addEventListener('click', openQuoteModal);
  });

  /* Service card quote triggers (delegated) */
  document.addEventListener('click', e => {
    if (e.target.closest('.open-quote-trigger')) openQuoteModal();
  });

  /* Close */
  document.getElementById('closeQuoteModal').addEventListener('click', closeQuoteModal);
  document.getElementById('quoteModal').addEventListener('click', e => {
    if (e.target === e.currentTarget) closeQuoteModal();
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && document.getElementById('quoteModal').classList.contains('open')) {
      closeQuoteModal();
    }
  });
}

/* ============================================================
   Form validation & submission
   ============================================================ */
function validateForm(prefix) {
  const get = id => document.getElementById(`${prefix}-${id}`);
  const fields = {
    name:    { el: get('name'),    err: get('name-err') },
    phone:   { el: get('phone'),   err: get('phone-err') },
    email:   { el: get('email'),   err: get('email-err') },
    service: { el: get('service'), err: get('service-err') },
    from:    { el: get('from'),    err: get('from-err') },
    to:      { el: get('to'),      err: get('to-err') },
    date:    { el: get('date'),    err: get('date-err') },
  };

  let valid = true;

  const setErr = (key, msg) => {
    const f = fields[key];
    f.err.textContent = msg;
    f.el.closest('.field').classList.toggle('error', !!msg);
    if (msg) valid = false;
  };

  setErr('name',    fields.name.el.value.trim()    ? '' : 'Required');
  setErr('service', fields.service.el.value         ? '' : 'Please select a service');
  setErr('from',    fields.from.el.value.trim()    ? '' : 'Required');
  setErr('to',      fields.to.el.value.trim()      ? '' : 'Required');
  setErr('date',    fields.date.el.value            ? '' : 'Required');

  const phone = fields.phone.el.value.trim();
  if (!phone) {
    setErr('phone', 'Required');
  } else if (!/^[0-9\s+()\-]{7,}$/.test(phone)) {
    setErr('phone', 'Invalid phone number');
  } else {
    setErr('phone', '');
  }

  const email = fields.email.el.value.trim();
  if (!email) {
    setErr('email', 'Required');
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    setErr('email', 'Invalid email address');
  } else {
    setErr('email', '');
  }

  return valid ? {
    name:           fields.name.el.value.trim(),
    phone:          phone,
    email:          email,
    service:        fields.service.el.value,
    moving_from:    fields.from.el.value.trim(),
    moving_to:      fields.to.el.value.trim(),
    preferred_date: fields.date.el.value,
    message:        document.getElementById(`${prefix}-message`) ? document.getElementById(`${prefix}-message`).value.trim() : '',
  } : null;
}

async function submitQuote(data, formId, successId) {
  const submitBtn = document.querySelector(`#${formId} [type="submit"]`);
  const originalText = submitBtn.innerHTML;
  submitBtn.disabled = true;
  submitBtn.innerHTML = 'Sending…';

  try {
    /* 1. Save to Supabase */
    const res = await fetch(SUPABASE_URL + '/rest/v1/quote_submissions', {
      method: 'POST',
      headers: {
        'apikey': SUPABASE_ANON_KEY,
        'Authorization': 'Bearer ' + SUPABASE_ANON_KEY,
        'Content-Type': 'application/json',
        'Prefer': 'return=minimal'
      },
      body: JSON.stringify({
        name: data.name,
        phone: data.phone,
        email: data.email,
        service: data.service,
        moving_from: data.moving_from,
        moving_to: data.moving_to,
        preferred_date: data.preferred_date || null,
        message: data.message || ''
      })
    });
    if (!res.ok) { const err = await res.text(); console.error('Supabase error:', err); }

    /* 2. Send email notification via /api/notify */
    try {
      await fetch('/api/notify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
    } catch (e) {
      /* Non-fatal — Supabase is the source of truth */
      console.warn('Notify API error (non-fatal):', e);
    }

    /* Show success */
    const successEl = document.getElementById(successId);
    if (successEl) {
      successEl.style.display = 'flex';
      successEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }

    /* Reset form fields */
    document.getElementById(formId).reset();

    /* Auto-hide success and close modal */
    setTimeout(() => {
      if (successEl) successEl.style.display = 'none';
      if (formId === 'modalQuoteForm') closeQuoteModal();
    }, 6000);

  } catch (err) {
    console.error('Submission error:', err);
    alert('Something went wrong. Please call us directly on 0433 703 066.');
  } finally {
    submitBtn.disabled = false;
    submitBtn.innerHTML = originalText;
  }
}

function initForms() {
  /* Section form */
  document.getElementById('sectionQuoteForm').addEventListener('submit', async e => {
    e.preventDefault();
    const data = validateForm('sf');
    if (data) await submitQuote(data, 'sectionQuoteForm', 'sectionSuccessMsg');
  });

  /* Modal form */
  document.getElementById('modalQuoteForm').addEventListener('submit', async e => {
    e.preventDefault();
    const data = validateForm('mf');
    if (data) await submitQuote(data, 'modalQuoteForm', 'modalSuccessMsg');
  });

  /* Set min date to today */
  const today = new Date().toISOString().split('T')[0];
  ['sf-date', 'mf-date'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.min = today;
  });
}

/* ============================================================
   Hamburger menu
   ============================================================ */
function initHamburger() {
  const burger = document.getElementById('navBurger');
  const mobile = document.getElementById('navMobile');

  burger.addEventListener('click', () => {
    const isOpen = mobile.classList.toggle('open');
    burger.classList.toggle('open', isOpen);
    burger.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    mobile.setAttribute('aria-hidden', isOpen ? 'false' : 'true');
  });

  /* Close mobile nav on any link click */
  mobile.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      mobile.classList.remove('open');
      burger.classList.remove('open');
      burger.setAttribute('aria-expanded', 'false');
      mobile.setAttribute('aria-hidden', 'true');
    });
  });

  /* Close on outside click */
  document.addEventListener('click', e => {
    if (!burger.contains(e.target) && !mobile.contains(e.target)) {
      mobile.classList.remove('open');
      burger.classList.remove('open');
      burger.setAttribute('aria-expanded', 'false');
      mobile.setAttribute('aria-hidden', 'true');
    }
  });
}

/* ============================================================
   Active nav link tracking (scroll spy)
   ============================================================ */
function initScrollSpy() {
  const sections = ['home', 'services', 'about', 'gallery', 'quote', 'contact']
    .map(id => document.getElementById(id))
    .filter(Boolean);

  const links = document.querySelectorAll('.nav-links a');

  const update = () => {
    const y = window.scrollY + 100;
    let active = sections[0];
    for (const s of sections) {
      if (s.offsetTop <= y) active = s;
    }
    links.forEach(l => {
      const matches = l.getAttribute('href') === `#${active.id}`;
      l.classList.toggle('active', matches);
    });
  };

  window.addEventListener('scroll', update, { passive: true });
  update();
}

/* ============================================================
   IntersectionObserver — scroll-triggered fade-in
   ============================================================ */
let revealObserver = null;

function observeReveal() {
  if (!('IntersectionObserver' in window)) {
    document.querySelectorAll('.reveal:not(.in)').forEach(el => el.classList.add('in'));
    return;
  }
  if (revealObserver) revealObserver.disconnect();
  revealObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

  document.querySelectorAll('.reveal:not(.in)').forEach(el => revealObserver.observe(el));
}

const SUPA_HEADERS = {
  'apikey': SUPABASE_ANON_KEY,
  'Authorization': 'Bearer ' + SUPABASE_ANON_KEY,
  'Content-Type': 'application/json'
};

function formatPhone(phone) {
  if (!phone) return '';
  const clean = phone.replace(/\s/g, '');
  if (clean.length === 10) return clean.slice(0,4) + ' ' + clean.slice(4,7) + ' ' + clean.slice(7);
  return phone;
}

async function loadSiteSettings() {
  try {
    const res = await fetch(SUPABASE_URL + '/rest/v1/site_settings?select=*&limit=1', { headers: SUPA_HEADERS });
    const data = await res.json();
    console.log('Settings raw result:', data);
    if (!data || data.length === 0) return;
    const s = data[0];
    if (s.primary_phone) {
      const raw = s.primary_phone.replace(/\s/g, '');
      const formatted = formatPhone(s.primary_phone);
      document.querySelectorAll('.primary-phone').forEach(el => {
        if (el.tagName === 'A') {
          el.href = 'tel:' + raw;
          const target = el.querySelector('.phone-text');
          if (target) target.textContent = 'Call ' + formatted;
          else if (!el.querySelector('svg')) el.textContent = formatted;
        } else {
          el.textContent = formatted;
        }
      });
    }
    if (s.secondary_phone) {
      const raw = s.secondary_phone.replace(/\s/g, '');
      const formatted = formatPhone(s.secondary_phone);
      document.querySelectorAll('.secondary-phone').forEach(el => {
        if (el.tagName === 'A') {
          el.href = 'tel:' + raw;
          const target = el.querySelector('.phone-text');
          if (target) target.textContent = formatted;
          else if (!el.querySelector('svg')) el.textContent = formatted;
        } else {
          el.textContent = formatted;
        }
      });
    }
    if (s.email) {
      document.querySelectorAll('.contact-email').forEach(el => {
        if (el.tagName === 'A') {
          el.href = 'mailto:' + s.email;
          const target = el.querySelector('.phone-text, .footer-contact-val');
          if (target) target.textContent = s.email;
          else if (!el.querySelector('svg')) el.textContent = s.email;
        } else {
          el.textContent = s.email;
        }
      });
    }
    if (s.whatsapp_phone) {
      let waNumber = s.whatsapp_phone.replace(/\s/g, '').replace(/[^0-9]/g, '');
      if (waNumber.startsWith('0')) waNumber = '61' + waNumber.slice(1);
      document.querySelectorAll('.whatsapp-link').forEach(el => { el.href = 'https://wa.me/' + waNumber; });
    }
    if (s.facebook_url) document.querySelectorAll('.facebook-link').forEach(el => el.href = s.facebook_url);
    if (s.instagram_url) document.querySelectorAll('.instagram-link').forEach(el => el.href = s.instagram_url);
    if (s.tiktok_url) document.querySelectorAll('.tiktok-link').forEach(el => el.href = s.tiktok_url);
    if (s.abn) { const el = document.getElementById('footerAbn'); if (el) el.textContent = 'ABN: ' + s.abn; }
    if (s.logo_url) {
      document.querySelectorAll('.site-logo').forEach(el => {
        el.src = s.logo_url;
      });
    }
    console.log('Settings applied successfully');
  } catch(err) {
    console.error('loadSiteSettings error:', err);
  }
}

async function loadGalleryFromSupabase() {
  try {
    const res = await fetch(SUPABASE_URL + '/rest/v1/photos?category=neq.hero&order=created_at.desc&limit=30', { headers: SUPA_HEADERS });
    const data = await res.json();
    console.log('Gallery raw result:', data);
    if (!data || data.length === 0) {
      const grid = document.getElementById('galleryGrid');
      if (grid) grid.innerHTML = '<p style="text-align:center;color:#888;padding:40px">No photos yet.</p>';
      return;
    }
    const photos = data.filter(p => ['removals','cleaning','packing'].includes(p.category));
    if (photos.length === 0) {
      const grid = document.getElementById('galleryGrid');
      if (grid) grid.innerHTML = '<p style="text-align:center;color:#888;padding:40px">No photos yet.</p>';
      return;
    }
    const grid = document.getElementById('galleryGrid');
    if (!grid) { console.error('galleryGrid not found'); return; }
    grid.innerHTML = '';
    photos.forEach((photo, i) => {
      const cat = photo.category.charAt(0).toUpperCase() + photo.category.slice(1);
      const div = document.createElement('div');

      let sizeClass = '';
      if (i % 5 === 0) sizeClass = 'size-lg';
      else if (i % 5 === 3) sizeClass = 'size-w';

      div.className = 'gallery-item ' + sizeClass + ' reveal';
      div.setAttribute('data-filter', cat);
      div.setAttribute('data-delay', (i % 4) + 1);
      div.setAttribute('data-full-src', photo.url);
      div.innerHTML = `
        <img class="gallery-item-bg" src="${photo.url}" alt="${cat}" loading="lazy">
        <div class="gallery-item-zoom">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7"></circle><path d="M11 8v6M8 11h6M20 20l-4-4"></path></svg>
        </div>
        <div class="gallery-item-overlay">
          <div class="gallery-item-cat">${cat}</div>
        </div>
      `;
      grid.appendChild(div);
    });

    const fmt = n => String(n).padStart(2, '0');
    const allCount = photos.length;
    const removalsCount = photos.filter(p => p.category === 'removals').length;
    const cleaningCount = photos.filter(p => p.category === 'cleaning').length;
    const packingCount = photos.filter(p => p.category === 'packing').length;

    const countAll = document.getElementById('countAll');
    const countRemovals = document.getElementById('countRemovals');
    const countCleaning = document.getElementById('countCleaning');
    const countPacking = document.getElementById('countPacking');

    if (countAll) countAll.textContent = fmt(allCount);
    if (countRemovals) countRemovals.textContent = fmt(removalsCount);
    if (countCleaning) countCleaning.textContent = fmt(cleaningCount);
    if (countPacking) countPacking.textContent = fmt(packingCount);

    console.log('Gallery rendered:', photos.length, 'photos');
  } catch(err) {
    console.error('loadGalleryFromSupabase error:', err);
  }
}

/* ============================================================
   Boot
   ============================================================ */
async function loadHeroPhoto() {
  try {
    const res = await fetch(
      SUPABASE_URL + '/rest/v1/photos?category=eq.hero&limit=1&order=created_at.desc',
      { headers: SUPA_HEADERS }
    );
    const data = await res.json();
    if (!data || data.length === 0) return;
    const heroUrl = data[0].url;
    console.log('Hero photo URL:', heroUrl);
    const heroImg = document.querySelector('.hero-photo-img');
    console.log('Hero img:', heroImg);
    if (heroImg) {
      heroImg.onerror = null;
      heroImg.removeAttribute('style');
      heroImg.src = heroUrl;
      heroImg.style.display = 'block';
    }
  } catch(err) {
    console.error('loadHeroPhoto error:', err);
  }
}

document.addEventListener('DOMContentLoaded', async () => {
  try {
    await loadSiteSettings();
    await loadHeroPhoto();
    await loadGalleryFromSupabase();

    renderServices();
    initGalleryTabs();
    initLightbox();
    initQuoteModal();
    initForms();
    initHamburger();
    initScrollSpy();
    observeReveal();
  } catch(err) {
    console.error('DOMContentLoaded error:', err);
  }
});
