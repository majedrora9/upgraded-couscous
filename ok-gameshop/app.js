const catLabels = {
  pc: "ألعاب PC",
  foreign: "مسلسلات أجنبية",
  turkish: "مسلسلات تركية",
  arabic: "مسلسلات عربية",
  movies: "أفلام وسلاسل",
  anime: "أنمي وكرتون",
  apps: "برامج وكورسات"
};

const catKeywords = {
  pc: "العاب pc كمبيوتر لعبه قيمنق",
  foreign: "مسلسل مسلسلات اجنبي اجنبيه انكليزي",
  turkish: "مسلسل مسلسلات تركي تركيه مدبلج",
  arabic: "مسلسل مسلسلات عربي عربيه سوري لبناني",
  movies: "فيلم افلام سلاسل سلسله سينما",
  anime: "انمي كرتون ياباني",
  apps: "برنامج برامج كورسات كورس تطبيقات"
};

const itemsDB = [
  { id: 1, title: "Black Myth: Wukong", cat: "pc", platforms: ["steam", "epic"], size: 128, price: 180, img: "https://cdn.cloudflare.steamstatic.com/steam/apps/2358720/library_600x900.jpg" },
  { id: 2, title: "God of War Ragnarök", cat: "pc", platforms: ["steam", "epic"], size: 145, price: 180, img: "https://cdn.cloudflare.steamstatic.com/steam/apps/2322010/library_600x900.jpg" },
  { id: 3, title: "Ghost of Tsushima", cat: "pc", platforms: ["steam", "epic"], size: 68, price: 120, img: "https://cdn.cloudflare.steamstatic.com/steam/apps/2215430/library_600x900.jpg" },
  { id: 4, title: "EA SPORTS FC 25", cat: "pc", platforms: ["steam", "epic"], size: 54, price: 100, img: "https://cdn.cloudflare.steamstatic.com/steam/apps/2669320/library_600x900.jpg" },
  { id: 5, title: "Horizon Forbidden West", cat: "pc", platforms: ["steam", "epic"], size: 115, price: 150, img: "https://cdn.cloudflare.steamstatic.com/steam/apps/2420110/library_600x900.jpg" },
  { id: 6, title: "Silent Hill 2 Remake", cat: "pc", platforms: ["steam"], size: 50, price: 100, img: "https://cdn.cloudflare.steamstatic.com/steam/apps/2124490/library_600x900.jpg" },
  { id: 7, title: "Red Dead Redemption 2", cat: "pc", platforms: ["steam", "epic"], size: 118, price: 150, img: "https://cdn.cloudflare.steamstatic.com/steam/apps/1174180/library_600x900.jpg" },
  { id: 8, title: "Grand Theft Auto V", cat: "pc", platforms: ["steam", "epic"], size: 108, price: 120, img: "https://cdn.cloudflare.steamstatic.com/steam/apps/271590/library_600x900.jpg" },
  { id: 9, title: "Cyberpunk 2077", cat: "pc", platforms: ["steam", "epic"], size: 86, price: 120, img: "https://cdn.cloudflare.steamstatic.com/steam/apps/1091500/library_600x900.jpg" },
  { id: 10, title: "Forza Horizon 5", cat: "pc", platforms: ["steam"], size: 132, price: 150, img: "https://cdn.cloudflare.steamstatic.com/steam/apps/1551360/library_600x900.jpg" },
  { id: 11, title: "Elden Ring", cat: "pc", platforms: ["steam"], size: 60, price: 100, img: "https://cdn.cloudflare.steamstatic.com/steam/apps/1245620/library_600x900.jpg" },
  { id: 12, title: "The Last of Us Part I", cat: "pc", platforms: ["steam", "epic"], size: 78, price: 120, img: "https://cdn.cloudflare.steamstatic.com/steam/apps/1888930/library_600x900.jpg" },
  { id: 13, title: "Hogwarts Legacy", cat: "pc", platforms: ["steam", "epic"], size: 85, price: 120, img: "https://cdn.cloudflare.steamstatic.com/steam/apps/990080/library_600x900.jpg" },
  { id: 14, title: "Resident Evil 4 Remake", cat: "pc", platforms: [], size: 62, price: 100, img: "https://cdn.cloudflare.steamstatic.com/steam/apps/2050650/library_600x900.jpg" }
];

let selectedSet = new Set();
let currentTab = 'all';
let usbType = 'usb3';
let hasDevicePassword = false;
let ticketCode = '';
let previewItemId = null;

let memDailyState = { date: '', seq: 0 };

const PAGE_STEP = 11;
let visibleLimit = PAGE_STEP;
let skeletonTimer = null;
let toastTimer = null;

let pressTimer = null;
let pressStartX = 0;
let pressStartY = 0;
let longPressTriggered = false;
let lastTouchTime = 0;

function fmt(n) { return n.toLocaleString('en-US'); }

function getLocalDateKey() {
  const d = new Date();
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

function generateDailyTicketCode() {
  const today = getLocalDateKey();
  const STORAGE_KEY = 'ok_gameshop_daily_seq';
  let state = { date: today, seq: 0 };

  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && parsed.date === today && Number.isFinite(Number(parsed.seq))) {
        state.seq = Number(parsed.seq);
      }
    }
  } catch (e) {
    if (memDailyState.date === today) {
      state.seq = memDailyState.seq;
    }
  }

  state.seq += 1;
  memDailyState = { date: today, seq: state.seq };

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (e) {}

  return `OK-${state.seq}`;
}

function showToast(message, type = 'info', customIcon = null) {
  const toast = document.getElementById('tacToast');
  const textEl = document.getElementById('toastText');
  const iconEl = document.getElementById('toastIcon');
  if (!toast || !textEl) return;

  const iconMap = {
    warning: 'warning',
    success: 'check_circle',
    error: 'error',
    info: 'info'
  };

  toast.classList.remove('toast-warning', 'toast-success', 'toast-error', 'toast-info', 'show');
  toast.classList.add(`toast-${type}`);

  textEl.textContent = message;
  if (iconEl) iconEl.textContent = customIcon || iconMap[type] || 'info';

  void toast.offsetWidth;
  toast.classList.add('show');

  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.classList.remove('show');
  }, 3000);
}

function normalizeText(str) {
  return (str || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[أإآ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .replace(/[ً-ٟ]/g, '')
    .trim();
}

function updateSearchPlaceholder() {
  const input = document.getElementById('searchInput');
  if (currentTab === 'all') {
    input.placeholder = 'ابحث عن لعبة، مسلسل، فيلم، أو أنمي...';
  } else {
    input.placeholder = `ابحث داخل قسم ${catLabels[currentTab]}...`;
  }
}

function resetHome(e) {
  if (e) e.preventDefault();
  currentTab = 'all';
  visibleLimit = PAGE_STEP;
  document.getElementById('searchInput').value = '';
  document.getElementById('clearSearchBtn').style.display = 'none';
  document.querySelectorAll('.tab-link').forEach((t, idx) => t.classList.toggle('active', idx === 0));
  updateSearchPlaceholder();
  triggerRenderWithSkeleton();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function showSkeletons(count = 12) {
  const main = document.getElementById('mainContent');
  const skelHTML = Array.from({ length: count }, () => `
    <div class="skeleton-card">
      <div class="skel-top">
        <div class="skel-pill"></div>
        <div class="skel-pill"></div>
      </div>
      <div class="skel-mid"></div>
      <div class="skel-bottom">
        <div class="skel-line-lg"></div>
        <div class="skel-line-sm"></div>
      </div>
    </div>
  `).join('');
  main.innerHTML = `<div class="grid-track">${skelHTML}</div>`;
}

function triggerRenderWithSkeleton() {
  clearTimeout(skeletonTimer);
  showSkeletons(12);
  skeletonTimer = setTimeout(() => {
    renderPage();
  }, 240);
}

function selectTab(tab, btn) {
  currentTab = tab;
  visibleLimit = PAGE_STEP;
  document.querySelectorAll('.tab-link').forEach(t => t.classList.remove('active'));
  if (btn) btn.classList.add('active');
  updateSearchPlaceholder();
  triggerRenderWithSkeleton();
}

function searchAllCategories() {
  const allBtn = document.querySelector('.tab-link[data-tab="all"]');
  selectTab('all', allBtn);
}

function handleSearch() {
  const val = document.getElementById('searchInput').value;
  document.getElementById('clearSearchBtn').style.display = val ? 'block' : 'none';
  visibleLimit = PAGE_STEP;
  triggerRenderWithSkeleton();
}

function clearSearch() {
  document.getElementById('searchInput').value = '';
  document.getElementById('clearSearchBtn').style.display = 'none';
  visibleLimit = PAGE_STEP;
  triggerRenderWithSkeleton();
}

function loadMoreItems() {
  visibleLimit += PAGE_STEP;
  renderPage();
}

function syncCardSelectionDOM(id, isNowSelected) {
  const cardEl = document.querySelector(`.media-card[data-id="${id}"]`);
  if (cardEl) {
    cardEl.classList.toggle('selected', isNowSelected);
    const hoverIcon = cardEl.querySelector('.hover-plain-text .material-symbols-rounded');
    const hoverTxt = cardEl.querySelector('.hover-plain-text span:last-child');
    if (hoverIcon) hoverIcon.textContent = isNowSelected ? 'remove' : 'add';
    if (hoverTxt) hoverTxt.textContent = isNowSelected ? 'اضغط للإزالة' : 'اضغط للإضافة';
  }
}

function toggleCard(id) {
  const isNowSelected = !selectedSet.has(id);
  if (isNowSelected) {
    selectedSet.add(id);
  } else {
    selectedSet.delete(id);
  }
  syncCardSelectionDOM(id, isNowSelected);
  updateBar();
}

function clearCart() {
  selectedSet.clear();
  document.querySelectorAll('.media-card.selected').forEach(card => {
    card.classList.remove('selected');
    const hoverIcon = card.querySelector('.hover-plain-text .material-symbols-rounded');
    const hoverTxt = card.querySelector('.hover-plain-text span:last-child');
    if (hoverIcon) hoverIcon.textContent = 'add';
    if (hoverTxt) hoverTxt.textContent = 'اضغط للإضافة';
  });
  updateBar();
}

function calcUsb2Fee(size) {
  if (size <= 35) return 5;
  if (size <= 80) return 10;
  if (size <= 120) return 15;
  return 20;
}

function getCartStats() {
  const items = itemsDB.filter(i => selectedSet.has(i.id));
  const totalGb = items.reduce((s, i) => s + i.size, 0);
  const base = items.reduce((s, i) => s + i.price, 0);
  const extra = usbType === 'usb2' ? items.reduce((s, i) => s + calcUsb2Fee(i.size), 0) : 0;
  return { items, count: items.length, totalGb, total: base + extra };
}

function updateBar() {
  const { count, totalGb, total } = getCartStats();
  const bar = document.getElementById('checkoutBar');
  const headerBadge = document.getElementById('headerBadge');

  if (count === 0) {
    bar.classList.remove('visible');
    headerBadge.classList.remove('show');
    return;
  }

  bar.classList.add('visible');
  headerBadge.classList.add('show');
  headerBadge.textContent = count;
  document.getElementById('barGbText').textContent = `${totalGb} GB`;
  document.getElementById('barPriceText').textContent = `${fmt(total)} ل.س`;
}

function buildRequestDashedCardHTML(prefill = '') {
  const safePrefill = prefill.replace(/'/g, "\'");
  return `
    <div class="request-dashed-card" onclick="openRequestModal('${safePrefill}')">
      <svg class="dashed-svg-frame" viewBox="0 0 210 280" preserveAspectRatio="none">
        <polygon class="dashed-svg-poly" points="1,1 195,1 209,15 209,279 1,279" />
      </svg>
      <div class="req-card-icon">
        <span class="material-symbols-rounded" style="font-size:28px;">add</span>
      </div>
      <h3>طلب إضافة</h3>
      <p>لم تجد لعبتك أو مسلسلك؟<br>اضغط لطلب توفيره في المكتبة</p>
    </div>
  `;
}

function syncDashedFrames() {
  document.querySelectorAll('.request-dashed-card').forEach(card => {
    const w = card.clientWidth;
    const h = card.clientHeight;
    const svg = card.querySelector('.dashed-svg-frame');
    const poly = card.querySelector('.dashed-svg-poly');
    if (!w || !h || !svg || !poly) return;
    const cut = 14;
    svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
    poly.setAttribute('points', `1,1 ${w - cut - 1},1 ${w - 1},${cut + 1} ${w - 1},${h - 1} 1,${h - 1}`);
  });
}

function buildPlatformBadgesHTML(platforms = []) {
  if (!platforms || platforms.length === 0) return '';
  return platforms.map(p => {
    if (p === 'steam') {
      return `
        <div class="platform-badge" title="Steam">
          <img src="steam.png" alt="Steam"
               onerror="this.style.display='none'; this.nextElementSibling.style.display='block';" />
          <svg class="platform-fallback-svg" viewBox="0 0 24 24">
            <path d="M11.979 0C5.678 0 .511 4.86.022 11.037l6.432 2.658a3.387 3.387 0 0 1 1.912-.59c.064 0 .127.003.19.008l2.861-4.142V8.91a4.528 4.528 0 0 1 4.524-4.524 4.528 4.528 0 0 1 4.524 4.524 4.528 4.528 0 0 1-4.524 4.525h-.105l-4.076 2.911c0 .052.004.105.004.159 0 1.875-1.515 3.396-3.39 3.396a3.406 3.406 0 0 1-3.332-2.724L.436 15.27C1.862 20.307 6.486 24 11.979 24c6.627 0 11.999-5.373 11.999-12S18.606 0 11.979 0zM7.54 18.21l-1.473-.61a2.54 2.54 0 0 0 4.872-.623 2.545 2.545 0 0 0-2.542-2.542c-.18 0-.354.02-.523.056l1.523.63a1.867 1.867 0 0 1 1.012 2.435 1.867 1.867 0 0 1-2.869.654zm11.415-9.3a3.019 3.019 0 0 0-3.015-3.015 3.019 3.019 0 0 0-3.015 3.015 3.019 3.019 0 0 0 3.015 3.015 3.019 3.019 0 0 0 3.015-3.015zm-5.273-.005c0-1.252 1.013-2.266 2.265-2.266 1.249 0 2.266 1.014 2.266 2.266a2.268 2.268 0 0 1-2.266 2.265 2.267 2.267 0 0 1-2.265-2.265z"/>
          </svg>
        </div>
      `;
    }
    if (p === 'epic') {
      return `
        <div class="platform-badge" title="Epic Games">
          <img src="epic.png" alt="Epic Games"
               onerror="this.style.display='none'; this.nextElementSibling.style.display='block';" />
          <svg class="platform-fallback-svg" viewBox="0 0 24 24">
            <path d="M3.537 0C2.165 0 1.66.506 1.66 1.879v16.416c0 .845.284 1.38.947 1.787l8.203 3.553c.414.234.812.365 1.19.365s.777-.131 1.19-.365l8.203-3.553c.663-.407.947-.942.947-1.787V1.879C22.34.506 21.835 0 20.463 0H3.537zm6.058 3.84h4.81v1.89h-2.583v2.52h2.29v1.89h-2.29v2.79h2.583v1.89h-4.81V3.84zm1.073 14.337h2.664v2.133l-1.332.683-1.332-.683v-2.133z"/>
          </svg>
        </div>
      `;
    }
    return '';
  }).join('');
}

function onPosterLoaded(imgEl) {
  const card = imgEl.closest('.media-card');
  if (card) card.classList.add('img-loaded');
}

function buildCardHTML(item) {
  const isSelected = selectedSet.has(item.id);
  return `
    <div class="media-card ${isSelected ? 'selected' : ''}" data-id="${item.id}">
      <img class="poster-img" src="${item.img}" alt="${item.title}" loading="lazy" draggable="false" onload="onPosterLoaded(this)" onerror="onPosterLoaded(this)" />

      <div class="hover-gray-tint"></div>

      <div class="hover-plain-text">
        <span class="material-symbols-rounded" style="font-size:18px;">
          ${isSelected ? 'remove' : 'add'}
        </span>
        <span>${isSelected ? 'اضغط للإزالة' : 'اضغط للإضافة'}</span>
      </div>

      <div class="selected-check">
        <span class="material-symbols-rounded" style="font-size:16px;">check</span>
      </div>

      <div class="card-top-badges">
        <div class="badges-left-group">
          <div class="pill-mini pill-disk">
            <span class="material-symbols-rounded">storage</span>
            <span>${item.size} GB</span>
          </div>
          ${buildPlatformBadgesHTML(item.platforms)}
        </div>
      </div>

      <div class="card-overlay">
        <div class="card-title">${item.title}</div>
        <div class="card-price">${fmt(item.price)} <small>ل.س</small></div>
      </div>
    </div>
  `;
}

function attachCardInteractions() {
  const HOLD_MS = 430;
  document.querySelectorAll('.media-card[data-id]').forEach(card => {
    const id = Number(card.dataset.id);

    const cancelHold = () => {
      clearTimeout(pressTimer);
      pressTimer = null;
      card.classList.remove('pressing');
    };

    const startHold = (x, y) => {
      cancelHold();
      longPressTriggered = false;
      pressStartX = x;
      pressStartY = y;
      card.classList.add('pressing');

      pressTimer = setTimeout(() => {
        longPressTriggered = true;
        card.classList.remove('pressing');
        openPreviewModal(id);
      }, HOLD_MS);
    };

    card.addEventListener('touchstart', (e) => {
      lastTouchTime = Date.now();
      if (e.touches.length !== 1) return;
      const t = e.touches[0];
      startHold(t.clientX, t.clientY);
    }, { passive: true });

    card.addEventListener('touchmove', (e) => {
      if (!pressTimer || e.touches.length !== 1) return;
      const t = e.touches[0];
      if (Math.abs(t.clientX - pressStartX) > 10 || Math.abs(t.clientY - pressStartY) > 10) {
        cancelHold();
      }
    }, { passive: true });

    card.addEventListener('touchend', cancelHold, { passive: true });
    card.addEventListener('touchcancel', cancelHold, { passive: true });

    card.addEventListener('mousedown', (e) => {
      if (Date.now() - lastTouchTime < 550) return;
      if (e.button !== 0) return;
      startHold(e.clientX, e.clientY);
    });

    card.addEventListener('mousemove', (e) => {
      if (!pressTimer) return;
      if (Math.abs(e.clientX - pressStartX) > 10 || Math.abs(e.clientY - pressStartY) > 10) {
        cancelHold();
      }
    });

    card.addEventListener('mouseup', cancelHold);
    card.addEventListener('mouseleave', cancelHold);
    card.addEventListener('contextmenu', (e) => e.preventDefault());

    card.addEventListener('click', (e) => {
      if (longPressTriggered) {
        e.preventDefault();
        e.stopPropagation();
        longPressTriggered = false;
        return;
      }
      toggleCard(id);
    });
  });
}

function renderPage() {
  const rawQuery = document.getElementById('searchInput').value.trim();
  const normQuery = normalizeText(rawQuery);
  const main = document.getElementById('mainContent');

  const filtered = itemsDB.filter(item => {
    const matchTab = currentTab === 'all' || item.cat === currentTab;
    if (!matchTab) return false;
    if (!normQuery) return true;

    const searchable = normalizeText(`${item.title} ${catLabels[item.cat]} ${catKeywords[item.cat] || ''}`);
    return searchable.includes(normQuery);
  });

  const sectionTitle = normQuery
    ? (currentTab === 'all' ? `نتائج البحث (${filtered.length})` : `نتائج البحث في ${catLabels[currentTab]} (${filtered.length})`)
    : (currentTab === 'all' ? `المكتبة الكاملة (${filtered.length})` : `${catLabels[currentTab]} (${filtered.length})`);

  if (filtered.length === 0) {
    main.innerHTML = `
      <div class="section-head">
        <h2>
          <span class="material-symbols-rounded">search_off</span>
          ${sectionTitle}
        </h2>
      </div>
      <div class="empty-state">
        <p>لم نجد "${rawQuery}" ${currentTab !== 'all' ? `داخل قسم ${catLabels[currentTab]}` : 'في المكتبة الحالية'}.</p>
        <div class="empty-actions">
          ${currentTab !== 'all' ? `
            <button class="btn-tac-ghost" onclick="searchAllCategories()">
              <span class="material-symbols-rounded" style="font-size:18px;">manage_search</span>
              <span>ابحث في كل الأقسام</span>
            </button>
          ` : ''}
          <button class="btn-tac" onclick="openRequestModal('${rawQuery.replace(/'/g, "\'")}')">
            <span class="material-symbols-rounded" style="font-size:18px;">add_box</span>
            <span>اطلب إضافة "${rawQuery}"</span>
          </button>
        </div>
      </div>
    `;
    return;
  }

  const visibleItems = filtered.slice(0, visibleLimit);
  const hasMore = filtered.length > visibleLimit;

  main.innerHTML = `
    <div class="section-head">
      <h2>
        <span class="material-symbols-rounded">apps</span>
        ${sectionTitle}
      </h2>
    </div>
    <div class="grid-track">
      ${buildRequestDashedCardHTML(rawQuery)}
      ${visibleItems.map(buildCardHTML).join('')}
    </div>
    ${hasMore ? `
      <div class="load-more-wrap">
        <button class="btn-tac-ghost" onclick="loadMoreItems()">
          <span class="material-symbols-rounded" style="font-size:19px;">expand_more</span>
          <span>رؤية المزيد (${filtered.length - visibleLimit} متبقي)</span>
        </button>
      </div>
    ` : ''}
  `;

  syncDashedFrames();
  attachCardInteractions();

  main.querySelectorAll('.media-card img.poster-img').forEach(img => {
    if (img.complete) onPosterLoaded(img);
  });
}

function lockPageScroll() {
  document.documentElement.classList.add('modal-open');
  document.body.classList.add('modal-open');
}

function unlockPageScroll() {
  document.documentElement.classList.remove('modal-open');
  document.body.classList.remove('modal-open');
}

function setPasswordMode(hasPass) {
  hasDevicePassword = hasPass;
  document.getElementById('passNoBtn').classList.toggle('active', !hasPass);
  document.getElementById('passYesBtn').classList.toggle('active', hasPass);
  const wrap = document.getElementById('devicePasswordWrap');
  wrap.classList.toggle('show', hasPass);
  if (hasPass) {
    setTimeout(() => document.getElementById('devicePasswordInput').focus(), 50);
  } else {
    document.getElementById('devicePasswordInput').value = '';
  }
}

function openCheckoutModal() {
  const { count } = getCartStats();
  if (count === 0) {
    showToast('قائمتك فارغة! اختر عنصراً واحداً على الأقل للمتابعة', 'warning');
    return;
  }

  document.getElementById('checkoutFormView').style.display = 'block';
  document.getElementById('checkoutSuccessView').style.display = 'none';
  setPasswordMode(false);

  updateCheckoutTotals();
  lockPageScroll();
  document.getElementById('overlayBg').classList.add('open');
  document.getElementById('checkoutModal').classList.add('open');
}

function openRequestModal(prefill = '') {
  document.getElementById('reqTitleInput').value = prefill;
  document.getElementById('reqNoteInput').value = '';
  lockPageScroll();
  document.getElementById('overlayBg').classList.add('open');
  document.getElementById('requestModal').classList.add('open');
}

function openPreviewModal(id) {
  const item = itemsDB.find(i => i.id === id);
  if (!item) return;

  previewItemId = id;
  document.getElementById('previewImg').src = item.img;
  document.getElementById('previewImg').alt = item.title;
  document.getElementById('previewTitle').textContent = item.title;

  document.getElementById('previewMeta').innerHTML = `
    <div class="pill-mini pill-disk">
      <span class="material-symbols-rounded">storage</span>
      <span>${item.size} GB</span>
    </div>
    ${buildPlatformBadgesHTML(item.platforms)}
    <div class="preview-price-pill">${fmt(item.price)} ل.س</div>
  `;

  syncPreviewActionButton();
  lockPageScroll();
  document.getElementById('overlayBg').classList.add('open');
  document.getElementById('previewModal').classList.add('open');
}

function syncPreviewActionButton() {
  if (previewItemId === null) return;
  const isSelected = selectedSet.has(previewItemId);
  document.getElementById('previewActionIcon').textContent = isSelected ? 'remove' : 'add';
  document.getElementById('previewActionText').textContent = isSelected ? 'إزالة من القائمة' : 'إضافة إلى القائمة';
}

function toggleFromPreview() {
  if (previewItemId === null) return;
  toggleCard(previewItemId);
  syncPreviewActionButton();
}

function closeAllModals() {
  document.getElementById('overlayBg').classList.remove('open');
  document.getElementById('checkoutModal').classList.remove('open');
  document.getElementById('requestModal').classList.remove('open');
  document.getElementById('previewModal').classList.remove('open');
  previewItemId = null;
  unlockPageScroll();
}

function setUsbMode(mode) {
  usbType = mode;
  document.getElementById('usb3Choice').classList.toggle('active', mode === 'usb3');
  document.getElementById('usb2Choice').classList.toggle('active', mode === 'usb2');
  updateBar();
  updateCheckoutTotals();
}

function updateCheckoutTotals() {
  const { totalGb, total } = getCartStats();
  document.getElementById('modalTotalGb').textContent = `${totalGb} GB`;
  document.getElementById('modalTotalPrice').textContent = `${fmt(total)} ل.س`;
}

function submitCheckoutOrder() {
  if (hasDevicePassword) {
    const passVal = document.getElementById('devicePasswordInput').value.trim();
    if (!passVal) {
      showToast('يرجى كتابة كلمة مرور جهازك أو اختيار "لا"', 'error');
      document.getElementById('devicePasswordInput').focus();
      return;
    }
  }

  ticketCode = generateDailyTicketCode();
  document.getElementById('checkoutFormView').style.display = 'none';
  document.getElementById('checkoutSuccessView').style.display = 'block';
  document.getElementById('successTicketCode').textContent = ticketCode;
  clearCart();
  showToast('تم إرسال طلبك بنجاح! احتفظ بالرقم المرجعي', 'success');
}

function submitGameRequest() {
  const title = document.getElementById('reqTitleInput').value.trim();
  const note = document.getElementById('reqNoteInput').value.trim();
  if (!title) {
    showToast('يرجى كتابة اسم اللعبة أو المسلسل المطلوب أولاً', 'error');
    document.getElementById('reqTitleInput').focus();
    return;
  }

  const msg = encodeURIComponent(`مرحباً OK Gameshop، أرجو إضافة:
• الاسم: ${title}${note ? `
• ملاحظات: ${note}` : ''}`);
  window.open(`https://t.me/+eqmkUEpaxWM2ZDY0?text=${msg}`, '_blank');
  closeAllModals();
  showToast('تم تحويل طلبك إلى تيليغرام بنجاح', 'success');
}

window.addEventListener('resize', syncDashedFrames);
window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeAllModals();
});

document.addEventListener('DOMContentLoaded', () => {
  updateSearchPlaceholder();
  triggerRenderWithSkeleton();
  updateBar();
});