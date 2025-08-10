// Wait for the DOM to be fully loaded
document.addEventListener('DOMContentLoaded', function() {
  console.log('DOM loaded, initializing navigation...');
  
  // Get all navigation links and sections
  const navLinks = document.querySelectorAll('.nav-link');
  const sections = document.querySelectorAll('.hero, .main-content');
  const mobileMenu = document.querySelector('.mobile-menu');
  const navMenu = document.querySelector('.nav-links');
  
  // Function to show a specific section and hide others
  function showSection(sectionId) {
      console.log('Showing section:', sectionId);
      
      // First, show all sections (this ensures sections are visible by default)
      sections.forEach(section => {
          section.style.display = 'block';
          section.style.opacity = '1';
          section.style.visibility = 'visible';
      });
      
      // Then hide all sections except the target one
      sections.forEach(section => {
          const isHero = section.classList.contains('hero');
          const currentId = '#' + section.id;
          
          if (currentId !== sectionId && !(sectionId === '#home' && isHero)) {
              section.style.display = 'none';
          } else {
              section.style.display = isHero ? 'flex' : 'block';
              section.style.opacity = '1';
              section.style.visibility = 'visible';
          }
      });
      
      // Update active navigation link
      navLinks.forEach(link => {
          const linkHref = link.getAttribute('href');
          link.classList.toggle('active', linkHref === sectionId);
      });
      
      // Update URL
      window.history.pushState({}, '', sectionId);
  }
  
  // Handle navigation clicks
  document.addEventListener('click', function(e) {
      const link = e.target.closest('a[href^="#"]');
      if (!link) return;
      
      const targetId = link.getAttribute('href');
      const targetSection = document.querySelector(targetId);
      
      if (targetSection) {
          e.preventDefault();
          showSection(targetId);
      }
      
      // Close mobile menu if open
      if (navMenu && navMenu.classList.contains('active')) {
          navMenu.classList.remove('active');
          mobileMenu?.classList.remove('active');
          document.body.style.overflow = '';
      }
  });
  
  // Handle back/forward navigation
  window.addEventListener('popstate', function() {
      const targetId = window.location.hash || '#home';
      showSection(targetId);
  });
  
  // Mobile menu toggle
  if (mobileMenu && navMenu) {
      mobileMenu.addEventListener('click', function(e) {
          e.stopPropagation();
          navMenu.classList.toggle('active');
          mobileMenu.classList.toggle('active');
          document.body.style.overflow = navMenu.classList.contains('active') ? 'hidden' : '';
      });
      
      // Close menu when clicking outside
      document.addEventListener('click', function(e) {
          if (navMenu.classList.contains('active') && 
              !e.target.closest('.nav-links') && 
              !e.target.closest('.mobile-menu')) {
              navMenu.classList.remove('active');
              mobileMenu.classList.remove('active');
              document.body.style.overflow = '';
          }
      });
  }
  
  // Language toggle functionality
  const langBtn = document.getElementById('langBtn');
  if (langBtn) {
      function toggleLanguage() {
          const currentLang = document.documentElement.lang || 'ar';
          const newLang = currentLang === 'ar' ? 'en' : 'ar';
          document.documentElement.lang = newLang;
          document.documentElement.dir = newLang === 'ar' ? 'rtl' : 'ltr';
          langBtn.textContent = newLang === 'ar' ? 'EN' : 'العربية';
          localStorage.setItem('preferred_lang', newLang);
      }
      
      langBtn.addEventListener('click', function(e) {
          e.preventDefault();
          e.stopPropagation();
          toggleLanguage();
      });
      
      // Set initial language
      const savedLang = localStorage.getItem('preferred_lang') || 'ar';
      if (savedLang) {
          document.documentElement.lang = savedLang;
          document.documentElement.dir = savedLang === 'ar' ? 'rtl' : 'ltr';
          langBtn.textContent = savedLang === 'ar' ? 'EN' : 'العربية';
      }
  }
  
  // Initialize the page - show home section by default
  const initialHash = window.location.hash || '#home';
  showSection(initialHash);
  
  console.log('Navigation initialized');
});


/* ====== Reveal animations: add .visible on intersection ====== */
const revealEls = document.querySelectorAll('.fade-in, .slide-in-left, .slide-in-right');
if (revealEls.length) {
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries, obs) => {
      entries.forEach(en => {
        if (en.isIntersecting) {
          en.target.classList.add('visible');
          obs.unobserve(en.target);
        }
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -10% 0px' });
    revealEls.forEach(el => io.observe(el));
  } else {
    revealEls.forEach(el => el.classList.add('visible'));
  }
}

/* ====== Contact form validation with toast ====== */
const form = document.querySelector('#contact form');
if (form) {
  const toast = (msg, success = false) => {
    let t = document.createElement('div');
    t.style.cssText = `
      position:fixed;inset-inline:50%;transform:translateX(-50%);bottom:24px;z-index:1000;
      background:${success ? 'rgba(16,185,129,.95)' : 'rgba(239,68,68,.95)'};
      color:#fff;padding:10px 14px;border-radius:12px;font-weight:700;
      box-shadow:0 10px 30px rgba(0,0,0,.3);transition:opacity .25s ease
    `;
    t.textContent = msg;
    document.body.appendChild(t);
    setTimeout(() => {
      t.style.opacity = '0';
      setTimeout(() => t.remove(), 300);
    }, 2500);
  };

  const nameInput = form.querySelector('#name');
  
  // Prevent numbers and special characters in name field
  if (nameInput) {
    nameInput.addEventListener('input', () => {
      nameInput.value = nameInput.value.replace(/[^a-zA-Z\u0600-\u06FF\s]/g, '');
    });
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const lang = document.documentElement.lang || 'ar';

    const name = nameInput?.value.trim() || '';
    const email = form.querySelector('#email')?.value.trim() || '';
    const subject = form.querySelector('#subject')?.value.trim() || '';
    const message = form.querySelector('#message')?.value.trim() || '';

    if (!name || !email || !subject || !message) {
      toast(lang === 'ar' ? 'يرجى ملء جميع الحقول.' : 'Please fill in all fields.');
      return;
    }

    // Final name validation
    const validName = /^[\u0600-\u06FFa-zA-Z\s]+$/.test(name);
    if (!validName) {
      toast(lang === 'ar' ? 'الاسم يجب أن يحتوي على حروف فقط.' : 'Name must contain only letters.');
      return;
    }

    const validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    if (!validEmail) {
      toast(lang === 'ar' ? 'تحقّق من البريد الإلكتروني.' : 'Please check your email.');
      return;
    }

    toast(lang === 'ar' ? 'تم إرسال رسالتك بنجاح.' : 'Message sent successfully.', true);
    form.reset();
  });
}