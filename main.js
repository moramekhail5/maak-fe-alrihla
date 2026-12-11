(function () {
  'use strict';

  // --- 1. Utility & Storage ---
  const $ = (sel, parent = document) => parent.querySelector(sel);
  const $$ = (sel, parent = document) => [...parent.querySelectorAll(sel)];

  const storage = {
    get(key, fallback = []) {
      try {
        const raw = localStorage.getItem(key);
        return raw ? JSON.parse(raw) : fallback;
      } catch (e) { return fallback; }
    },
    set(key, value) {
      try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) {}
    },
    push(key, item) {
      const arr = storage.get(key);
      arr.push(item);
      storage.set(key, arr);
      return arr;
    }
  };

  // --- 2. Toast Notifications ---
  function showToast(message, type = 'success') {
    let toast = $('#appToast');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'appToast';
      toast.className = 'toast';
      document.body.appendChild(toast);
    }
    toast.textContent = message;
    toast.className = 'toast show ' + type;
    clearTimeout(toast._timer);
    toast._timer = setTimeout(() => toast.classList.remove('show'), 3000);
  }

  // --- 3. Scroll Reveal Animations ---
  function initScrollReveal() {
    const reveals = $$('.reveal');
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('active');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1, rootMargin: "0px 0px -50px 0px" });

    reveals.forEach(el => observer.observe(el));
  }

  // --- 4. Navbar Scroll Effect ---
  function initNavbarScroll() {
    const navbar = $('.navbar');
    if (!navbar) return;
    window.addEventListener('scroll', () => {
      if (window.scrollY > 20) navbar.classList.add('scrolled');
      else navbar.classList.remove('scrolled');
    });
  }

  // --- 5. Active Nav Link Highlighting ---
  function highlightActiveNav() {
    const current = location.pathname.split('/').pop() || 'index.html';
    $$('.nav-links a').forEach(a => {
      const href = a.getAttribute('href');
      if (href === current) a.classList.add('active');
    });
  }

  // --- 6. Dynamic Component Injection (Logo & Nav & Footer) ---
  // This keeps pages clean and avoids repetition.
  
const LOGO_SVG = `<img src="images/logo.png" alt="معاك في الرحلة" style="height: 75px; width: 75px; border-radius: 50%; object-fit: cover; object-position: top;">`;
 
function renderHeaderAndFooter() {
    const navContainer = $('#main-nav');
    if (navContainer) {
      navContainer.innerHTML = `
        <nav class="navbar">
          <a href="index.html" class="nav-brand">
            ${LOGO_SVG}
            <div class="brand-text">
              <h1>معاك في الرحلة</h1>
              <span>صحتك أمانة.. خليك في الطريق الصح</span>
            </div>
          </a>
          <div class="nav-links">
            <a href="index.html">الرئيسية</a>
            <a href="about.html">من نحن</a>
            <a href="library.html">المكتبة الطبية</a>
            <a href="mental-support.html">الدعم النفسي</a>
            <a href="contact.html">تواصل معنا</a>
          </div>
          <div class="nav-actions">
            <button class="search-btn" onclick="App.openSearch()">🔍</button>
            <a href="login.html" class="btn-login">تسجيل الدخول 👤</a>
          </div>
        </nav>
      `;
    }

    const footerContainer = $('#main-footer');
    if (footerContainer) {
      footerContainer.innerHTML = `
        <footer>
          <div class="footer-content">
            <div class="footer-logo">
              ${LOGO_SVG}
              <h2>معاك في الرحلة</h2>
            </div>
            <p>مشروع تعليمي متكامل للتوعية الصحية وإدارة الأمراض المزمنة.</p>
          </div>
          <div class="footer-text">
            © ${new Date().getFullYear()} جميع الحقوق محفوظة. صحتك مش تجربة.
          </div>
        </footer>
      `;
    }
  }

  // --- 7. Search Modal ---
  function openSearch() {
    let modal = $('#searchModal');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'searchModal';
      modal.className = 'modal-overlay';
      modal.innerHTML = `
        <div class="modal-content">
          <button class="modal-close" onclick="App.closeModal('searchModal')">✕</button>
          <h2 style="color:var(--petrol); margin-bottom:20px;">البحث في الموقع</h2>
          
          <div style="display:flex; gap:10px; margin-bottom:20px;">
            <input type="text" id="searchInput" class="form-control" placeholder="ابحث عن صفحة، مرض، دواء..." onkeyup="App.performSearch(event)" style="flex:1;">
            <button class="btn btn-primary" onclick="App.performSearch(event)" style="padding:10px 20px;">بحث</button>
          </div>
          
          <div id="searchResults" style="max-height: 300px; overflow-y: auto;">
            <p style="color:var(--misty); text-align:center;">اكتب كلمة للبحث...</p>
          </div>
          
        </div>
      `;
      document.body.appendChild(modal);
    }
    setTimeout(() => {
      modal.classList.add('active');
      $('#searchInput').focus(); // عشان المؤشر يروح للخانة أوتوماتيك
    }, 10);
  }

  function closeModal(id) {
    const modal = $('#' + id);
    if (modal) {
      modal.classList.remove('active');
    }
  }

  // --- 8. Forms Handler ---
  function initForms() {
    $$('form[data-storage]').forEach(form => {
      form.addEventListener('submit', e => {
        e.preventDefault();
        const key = form.dataset.storage;
        const formData = new FormData(form);
        const record = { savedAt: new Date().toISOString() };
        
        formData.forEach((value, name) => {
          if (value !== '') record[name] = value;
        });
        
        if (Object.keys(record).length <= 1) {
          showToast('يرجى ملء حقل واحد على الأقل.', 'error');
          return;
        }
        
        storage.push(key, record);
        
        // Add micro-interaction
        const btn = form.querySelector('button[type="submit"]');
        if (btn) {
           const originalText = btn.innerHTML;
           btn.innerHTML = 'تم الحفظ ✓';
           btn.style.background = '#2ecc71';
           setTimeout(() => { btn.innerHTML = originalText; btn.style.background = ''; }, 2000);
        }

        const listContainerId = form.dataset.list;
        if (listContainerId) renderList('#' + listContainerId, key);
        form.reset();
        showToast('تم الحفظ بنجاح (بيانات تجريبية).', 'success');
      });
    });
  }

  function renderList(containerSelector, storageKey) {
    const container = $(containerSelector);
    if (!container) return;
    const items = storage.get(storageKey);
    if (!items.length) {
      container.innerHTML = '<p style="text-align:center; color:var(--misty); padding:20px;">لا توجد سجلات بعد. ابدأ بإضافة بياناتك.</p>';
      return;
    }
    container.innerHTML = items.slice().reverse().map(item => {
      const { savedAt, ...fields } = item;
      const date = savedAt ? new Date(savedAt).toLocaleString('ar-EG') : '';
      const rows = Object.entries(fields)
        .map(([k, v]) => `<div><strong>${k}:</strong> ${v}</div>`)
        .join('');
      return `
        <div class="record-item">
          <span class="record-date">📅 ${date}</span>
          <div class="record-details">${rows}</div>
        </div>
      `;
    }).join('');
  }

  function initLists() {
    $$('[data-render-list]').forEach(el => {
      renderList(el, el.dataset.renderList);
    });
  }

  // --- 9. Initialization ---
  document.addEventListener('DOMContentLoaded', () => {
    renderHeaderAndFooter();
    highlightActiveNav();
    initScrollReveal();
    initNavbarScroll();
    initForms();
    initLists();
  });
  // --- 10. Search Engine Data ---
  const searchData = [
    { title: "الملف الصحي", keywords: "ملف صحي تاريخ مرضي فصيلة دم حساسية أمراض مزمنة", url: "health-profile.html" },
    { title: "الأدوية والتذكيرات", keywords: "دواء أدوية علاج جرعة تذكير مواعيد دواء", url: "medications.html" },
    { title: "التحاليل الطبية", keywords: "تحليل تحاليل سكر كوليسترول دم مصطلحات طبية", url: "lab-reports.html" },
    { title: "المتابعة اليومية", keywords: "أعراض عادات يومية ماء نوم متابعة تسجيل", url: "daily-tracking.html" },
    { title: "الدعم النفسي", keywords: "مزاج قلق نفسي ضغط توتر أسرة أمان", url: "mental-support.html" },
    { title: "متى تطلب المساعدة", keywords: "طوارئ خطر إسعاف علامات خطر مساعدة", url: "seek-help.html" },
    { title: "المكتبة الطبية", keywords: "مقالات أمراض خرافات سكري ضغط ربو توعية", url: "library.html" },
    { title: "المواعيد وتحضير الزيارة", keywords: "طبيب موعد زيارة أسئلة تحضير ملاحظات", url: "appointments.html" },
    { title: "الحملة التوعوية", keywords: "صحتك مش تجربة توعية معلومات خاطئة", url: "campaign.html" },
    { title: "لوحة التحكم", keywords: "إحصائيات تقدم لوحة تحكم رئيسية", url: "dashboard.html" },
    { title: "من نحن", keywords: "رسالتنا رؤيتنا فريق العمل", url: "about.html" },
    { title: "تواصل معنا", keywords: "اتصال رسالة دليل أطباء", url: "contact.html" }
  ];

  // --- 11. Search Functionality ---
  function performSearch(event) {
    // عشان يشتغل لما نضغط Enter أو ندوس على الزرار
    if (event && event.key !== 'Enter' && event.type !== 'click') return;
    
    const query = $('#searchInput').value.trim().toLowerCase();
    const resultsContainer = $('#searchResults');
    
    if (!query) {
      resultsContainer.innerHTML = '<p style="color:var(--misty); text-align:center;">اكتب كلمة للبحث...</p>';
      return;
    }

    // فلترة النتايج بناءً على العنوان أو الكلمات المفتاحية
    const results = searchData.filter(item => 
      item.title.toLowerCase().includes(query) || 
      item.keywords.toLowerCase().includes(query)
    );

    if (results.length === 0) {
      resultsContainer.innerHTML = '<p style="color:var(--coral); text-align:center; font-weight:bold;">لا توجد نتائج مطابقة لبحثك.</p>';
    } else {
      resultsContainer.innerHTML = results.map(item => `
        <a href="${item.url}" style="display:block; padding:12px 15px; border-bottom:1px solid var(--sage); text-decoration:none; color:var(--petrol); font-weight:bold; transition:var(--transition); border-radius:8px;" onmouseover="this.style.background='var(--offwhite)'" onmouseout="this.style.background='transparent'">
          📄 ${item.title}
        </a>
      `).join('');
    }
  }

  // Expose App to global scope for inline HTML events
  window.App = { showToast, storage, renderList, openSearch, closeModal, performSearch };
})();
