const siteHeader = document.getElementById('siteHeader');
window.addEventListener('scroll', () => {
  siteHeader.classList.toggle('scrolled', window.scrollY > 420);
});

const menuToggle = document.getElementById('menuToggle');
const mobileDrawer = document.getElementById('mobileDrawer');
const iconOpen = document.getElementById('menuIconOpen');
const iconClose = document.getElementById('menuIconClose');

function closeDrawer() {
  mobileDrawer.classList.remove('open');
  menuToggle.setAttribute('aria-expanded', 'false');
  iconOpen.style.display = 'block';
  iconClose.style.display = 'none';
}

menuToggle.addEventListener('click', () => {
  const isOpen = mobileDrawer.classList.toggle('open');
  menuToggle.setAttribute('aria-expanded', String(isOpen));
  iconOpen.style.display = isOpen ? 'none' : 'block';
  iconClose.style.display = isOpen ? 'block' : 'none';
});

mobileDrawer.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', closeDrawer);
});

const slides = document.querySelectorAll('.hardware-slide');
const pills = document.querySelectorAll('.slider-pill');
let currentSlide = 0;
let slideTimer;

function goToSlide(index) {
  slides[currentSlide].classList.remove('active');
  pills[currentSlide].classList.remove('active');
  currentSlide = index;
  slides[currentSlide].classList.add('active');
  void pills[currentSlide].offsetWidth;
  pills[currentSlide].classList.add('active');
}

function startSlider() {
  clearInterval(slideTimer);
  slideTimer = setInterval(() => {
    goToSlide((currentSlide + 1) % slides.length);
  }, 3800);
}

pills.forEach(pill => {
  pill.addEventListener('click', () => {
    goToSlide(Number(pill.dataset.index));
    startSlider();
  });
});

startSlider();

const camTilt = document.getElementById('camTilt');
window.addEventListener('mousemove', (e) => {
  if (window.innerWidth <= 1024 || !camTilt) return;
  const x = (e.clientX / window.innerWidth - 0.5) * 20;
  const y = (e.clientY / window.innerHeight - 0.5) * -20;
  camTilt.style.transform = `rotateY(${x}deg) rotateX(${y}deg)`;
});

const langCache = {};
const langWrapper = document.getElementById('langWrapper');
const langBtn = document.getElementById('langBtn');
const langOptions = document.querySelectorAll('.lang-option');
const activeFlag = document.getElementById('activeFlag');
const activeLangLabel = document.getElementById('activeLangLabel');

langBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  const isOpen = langWrapper.classList.toggle('open');
  langBtn.setAttribute('aria-expanded', String(isOpen));
});

document.addEventListener('click', (e) => {
  if (!langWrapper.contains(e.target)) {
    langWrapper.classList.remove('open');
    langBtn.setAttribute('aria-expanded', 'false');
  }
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    langWrapper.classList.remove('open');
    langBtn.setAttribute('aria-expanded', 'false');
  }
});

async function loadLanguageFile(lang) {
  if (langCache[lang]) return langCache[lang];
  const res = await fetch(`locales/${lang}.json`, { cache: 'no-cache' });
  if (!res.ok) throw new Error(`Failed to load locales/${lang}.json`);
  const data = await res.json();
  langCache[lang] = data;
  return data;
}

async function applyLanguage(lang) {
  try {
    const dict = await loadLanguageFile(lang);

    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';

    activeFlag.src = lang === 'ar' ? 'images/sy.png' : 'images/us.png';
    activeFlag.alt = lang === 'ar' ? 'Arabic' : 'English';
    activeLangLabel.textContent = lang === 'ar' ? 'العربية' : 'English';

    langOptions.forEach(opt => {
      const isSelected = opt.dataset.lang === lang;
      opt.classList.toggle('selected', isSelected);
      opt.setAttribute('aria-selected', String(isSelected));
    });

    document.querySelectorAll('[data-i18n]').forEach(el => {
      const key = el.getAttribute('data-i18n');
      if (dict[key] !== undefined) el.textContent = dict[key];
    });

    document.querySelectorAll('[data-i18n-html]').forEach(el => {
      const key = el.getAttribute('data-i18n-html');
      if (dict[key] !== undefined) el.innerHTML = dict[key];
    });

    try {
      localStorage.setItem('sentrix_lang', lang);
    } catch (e) {}
  } catch (err) {
    console.error(err);
  }
}

langOptions.forEach(opt => {
  opt.addEventListener('click', () => {
    applyLanguage(opt.dataset.lang);
    langWrapper.classList.remove('open');
    langBtn.setAttribute('aria-expanded', 'false');
  });
});

const pageLoader = document.getElementById('pageLoader');
function hideLoader() {
  if (!pageLoader || pageLoader.classList.contains('hidden')) return;
  pageLoader.classList.add('hidden');
  document.body.classList.remove('is-loading');
}

const windowLoaded = new Promise(resolve => {
  if (document.readyState === 'complete') {
    resolve();
  } else {
    window.addEventListener('load', resolve, { once: true });
  }
});

const fontsLoaded = document.fonts ? document.fonts.ready : Promise.resolve();

let savedLang = null;
try {
  savedLang = localStorage.getItem('sentrix_lang');
} catch (e) {}

const langLoaded = (savedLang === 'en' || savedLang === 'ar')
  ? applyLanguage(savedLang)
  : Promise.resolve();

Promise.race([
  Promise.all([windowLoaded, fontsLoaded, langLoaded]),
  new Promise(resolve => setTimeout(resolve, 6000))
]).then(() => {
  requestAnimationFrame(hideLoader);
});