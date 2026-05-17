// 1. CHUYỂN TAB
function setTab(btn) {
  document.querySelectorAll('.tab, .form-panel').forEach(el => el.classList.remove('active'));
  btn.classList.add('active');
  document.getElementById(`panel-${btn.dataset.tab}`).classList.add('active');
}

// 2. MỘT CHIỀU / KHỨ HỒI
function handleTripType(type, radio) {
  const isRound = radio.value === 'round';
  const ret = document.getElementById(`${type}-return`);
  document.getElementById(`${type}-return-wrap`).style.opacity = isRound ? '1' : '0.38';
  ret.disabled = !isRound;
  if (!isRound) ret.value = '';
}

// 3. ĐẢO CHIỀU
function swapLocations(type) {
  const o = document.getElementById(`${type}-origin`);
  const d = document.getElementById(`${type}-dest`);
  [o.value, d.value] = [d.value, o.value];
}

// 4. NGÀY VỀ TỐI THIỂU
function updateReturnMin(type) {
  const dep = document.getElementById(`${type}-depart`).value;
  const ret = document.getElementById(`${type}-return`);
  if (!dep) return;
  ret.min = dep;
  if (ret.value && ret.value < dep) ret.value = '';
}

// 5. POPUP HÀNH KHÁCH
function togglePopup(id) {
  const popup = document.getElementById(id);
  const wasOpen = popup.classList.contains('show');
  document.querySelectorAll('.dropdown-popup.show').forEach(p => p.classList.remove('show'));
  if (!wasOpen) popup.classList.add('show');
}

document.addEventListener('click', e => {
  if (!e.target.closest('.wrap-rel'))
    document.querySelectorAll('.dropdown-popup.show').forEach(p => p.classList.remove('show'));
});

// 6. HÀNH KHÁCH
const paxData = {
  bus:    { adult: 1 },
  flight: { adult: 1, child: 0, infant: 0 },
  train:  { adult: 1, child: 0, senior: 0, student: 0, policy: 0 }
};

const trainPaxLabels = {
  adult: 'Người lớn', child: 'Trẻ em',
  senior: 'Người cao tuổi', student: 'Sinh viên', policy: 'ĐVCĐ'
};

function changePax(type, cat, delta) {
  const data = paxData[type];
  const min = cat === 'adult' ? 1 : 0;
  const next = data[cat] + delta;
  if (next < min) return;
  data[cat] = next;
  document.getElementById(`${type}-${cat}-val`).textContent = next;
  const minus = document.getElementById(`${type}-${cat}-minus`);
  if (minus) minus.disabled = next === min;
  updatePaxLabel(type);
}

function updatePaxLabel(type) {
  const data = paxData[type];
  const total = Object.values(data).reduce((s, v) => s + v, 0);
  const lbl = document.getElementById(`${type}-pax-label`);
  if (lbl) lbl.textContent = `${total} Hành khách`;
  if (type === 'train') {
    const summary = document.getElementById('train-pax-summary');
    if (summary) summary.innerHTML = Object.entries(data)
      .filter(([, v]) => v > 0)
      .map(([k, v]) => `<span class="pax-tag">👤 ${v} ${trainPaxLabels[k]}</span>`)
      .join('');
  }
}

// 7. VALIDATE + TÌM VÉ
function setFieldError(el, on) {
  if (!el) return;
  el.style.borderColor = on ? '#EF4444' : '';
  el.style.boxShadow   = on ? '0 0 0 3px rgba(239,68,68,0.12)' : '';
}

function showSearchError(el, msg) {
  setFieldError(el, true);
  let err = el.parentElement.querySelector('.search-field-err');
  if (!err) {
    err = document.createElement('div');
    err.className = 'search-field-err';
    err.style.cssText = 'font-size:11px;color:#EF4444;margin-top:4px;';
    el.parentElement.appendChild(err);
  }
  err.textContent = msg;
  el.addEventListener('input', () => { setFieldError(el, false); err.textContent = ''; }, { once: true });
}

function doSearch(type) {
  const [originEl, destEl, departEl] = ['origin', 'dest', 'depart']
    .map(f => document.getElementById(`${type}-${f}`));

  [originEl, destEl, departEl].forEach(el => setFieldError(el, false));
  document.querySelectorAll('.search-field-err').forEach(e => e.textContent = '');

  const origin = originEl.value.trim();
  const dest   = destEl.value.trim();
  let valid = true;

  if (!origin) { showSearchError(originEl, 'Vui lòng chọn điểm đi'); valid = false; }
  if (!dest)   { showSearchError(destEl,   'Vui lòng chọn điểm đến'); valid = false; }
  if (!departEl.value) { showSearchError(departEl, 'Vui lòng chọn ngày đi'); valid = false; }
  if (origin && dest && origin.toLowerCase() === dest.toLowerCase()) {
    showSearchError(destEl, 'Điểm đến phải khác điểm đi'); valid = false;
  }
  if (!valid) return;

  const btn = document.querySelector(`#panel-${type} .search-btn`);
  const origHTML = btn.innerHTML;
  btn.disabled = true; btn.innerHTML = '⏳ Đang tìm...'; btn.style.opacity = '0.75';

  setTimeout(() => {
    btn.disabled = false; btn.innerHTML = origHTML; btn.style.opacity = '';

    const params = new URLSearchParams({ origin, dest, date: departEl.value });
    const ret = document.getElementById(`${type}-return`);
    if (ret?.value) params.set('return', ret.value);

    // Dùng paxData thay vì query lại DOM
    const data = paxData[type];
    if (type === 'flight') {
      Object.entries(data).forEach(([k, v]) => params.set(k, v));
      params.set('seat', document.getElementById('flight-seat-class')?.value || 'eco');
    }
    if (type === 'train') {
      Object.entries(data).forEach(([k, v]) => params.set(k, v));
    }

    const pageMap = { bus: 'results_bus.html', flight: 'results_flight.html', train: 'results_train.html' };
    window.location.href = `${pageMap[type]}?${params}`;
  }, 900);
}

// 8. KHỞI TẠO NGÀY
function initDates() {
  const today    = new Date().toISOString().split('T')[0];
  const tomorrow = new Date(Date.now() + 86400000).toISOString().split('T')[0];
  ['bus', 'flight', 'train'].forEach(type => {
    const dep = document.getElementById(`${type}-depart`);
    const ret = document.getElementById(`${type}-return`);
    if (dep) { dep.min = today; dep.value = today; }
    if (ret) ret.min = tomorrow;
  });
}

// 9. AUTOCOMPLETE TỈNH THÀNH
const cities = [
  'Hà Nội', 'TP. Hồ Chí Minh', 'Đà Nẵng', 'Hải Phòng', 'Cần Thơ',
  'An Giang', 'Bà Rịa - Vũng Tàu', 'Bắc Giang', 'Bắc Kạn', 'Bạc Liêu',
  'Bắc Ninh', 'Bến Tre', 'Bình Định', 'Bình Dương', 'Bình Phước',
  'Bình Thuận', 'Cà Mau', 'Cao Bằng', 'Đắk Lắk', 'Đắk Nông',
  'Điện Biên', 'Đồng Nai', 'Đồng Tháp', 'Gia Lai', 'Hà Giang',
  'Hà Nam', 'Hà Tĩnh', 'Hải Dương', 'Hậu Giang', 'Hòa Bình',
  'Hưng Yên', 'Khánh Hòa', 'Kiên Giang', 'Kon Tum', 'Lai Châu',
  'Lâm Đồng', 'Lạng Sơn', 'Lào Cai', 'Long An', 'Nam Định',
  'Nghệ An', 'Ninh Bình', 'Ninh Thuận', 'Phú Thọ', 'Phú Yên',
  'Quảng Bình', 'Quảng Nam', 'Quảng Ngãi', 'Quảng Ninh', 'Quảng Trị',
  'Sóc Trăng', 'Sơn La', 'Tây Ninh', 'Thái Bình', 'Thái Nguyên',
  'Thanh Hóa', 'Thừa Thiên Huế', 'Tiền Giang', 'Trà Vinh',
  'Tuyên Quang', 'Vĩnh Long', 'Vĩnh Phúc', 'Yên Bái',
  'Đà Lạt', 'Nha Trang', 'Sa Pa', 'Phú Quốc'
];

const removeAccents = str =>
  str.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D');

const filterCities = val =>
  val ? cities.filter(c => removeAccents(c.toLowerCase()).includes(removeAccents(val.toLowerCase()))) : cities;

['bus', 'flight', 'train'].flatMap(t => [`${t}-origin`, `${t}-dest`]).forEach(id => {
  const input = document.getElementById(id);
  if (!input) return;

  const wrap = input.parentElement;
  input.classList.add('has-arrow');

  const arrow = document.createElement('span');
  arrow.className = 'dropdown-arrow-icon';
  arrow.innerHTML = '▼';
  wrap.appendChild(arrow);

  const list = document.createElement('ul');
  list.className = 'suggestion-list';
  wrap.appendChild(list);

  const showList = items => {
    if (!items.length) {
      list.classList.remove('show'); wrap.classList.remove('open'); return;
    }
    list.innerHTML = '';
    items.forEach(item => {
      const li = document.createElement('li');
      li.className = 'suggestion-item';
      li.textContent = item;
      li.onmousedown = e => {
        e.preventDefault();
        input.value = item;
        setFieldError(input, false);
        const err = wrap.querySelector('.search-field-err');
        if (err) err.textContent = '';
        list.classList.remove('show'); wrap.classList.remove('open');
      };
      list.appendChild(li);
    });
    list.classList.add('show'); wrap.classList.add('open');
  };

  // Gộp input + click vào một handler
  input.addEventListener('input', function() { showList(filterCities(this.value.trim())); });
  input.addEventListener('click', function() { showList(filterCities(this.value.trim())); });
  input.addEventListener('blur',  () => setTimeout(() => {
    list.classList.remove('show'); wrap.classList.remove('open');
  }, 150));
});

// 10. CAROUSEL
let currentPage = 0, track, dotsContainer;

const getCardsPerPage = () => window.innerWidth <= 640 ? 1 : window.innerWidth <= 1024 ? 2 : 4;

function updateCarousel() {
  if (!track) return;
  const cpp = getCardsPerPage();
  const cards = document.querySelectorAll('.route-card');
  const total = Math.ceil(cards.length / cpp);
  currentPage = Math.min(Math.max(currentPage, 0), total - 1);
  track.style.transform = `translateX(-${currentPage * cpp * (cards[0].offsetWidth + 20)}px)`;
  renderDots(total);
}

function renderDots(total) {
  dotsContainer.innerHTML = '';
  for (let i = 0; i < total; i++) {
    const dot = document.createElement('div');
    dot.className = `dot${i === currentPage ? ' active' : ''}`;
    dot.onclick = () => { currentPage = i; updateCarousel(); };
    dotsContainer.appendChild(dot);
  }
}

function movePage(step) { currentPage += step; updateCarousel(); }

window.addEventListener('resize', updateCarousel);

// KHỞI TẠO
document.addEventListener('DOMContentLoaded', () => {
  document.body.classList.add('js-ready');
  initDates();

  const observer = new IntersectionObserver(
    entries => entries.forEach(e => e.isIntersecting && e.target.classList.add('visible')),
    { threshold: 0.1 }
  );
  document.querySelectorAll('.fade-up').forEach(el => observer.observe(el));

  track = document.getElementById('routeTrack');
  dotsContainer = document.getElementById('carouselDots');
  updateCarousel();
});
//  tìm kiếm
document.addEventListener('click', function(e) {
  // Tìm xem người dùng có đang bấm vào một nút Button nào không
  const btn = e.target.closest('button');
  
  // Nếu đó là nút Tìm kiếm (chứa chữ "Tìm" hoặc class "search")
  if (btn && (btn.innerText.includes('Tìm') || btn.className.includes('search'))) {
    
    // Tìm khu vực chứa nút đó (form hoặc panel)
    const container = btn.closest('.form-panel') || btn.closest('form') || document;
    
    // Gom tất cả các ô nhập chữ (input type="text") trong khu vực đó
    const inputs = container.querySelectorAll('input[type="text"]');
    
    // Nếu có ô Nơi đi và Nơi đến, lưu ngay vào trình duyệt!
    if (inputs.length >= 2 && inputs[0].value && inputs[1].value) {
      localStorage.setItem('search_origin', inputs[0].value);
      localStorage.setItem('search_dest', inputs[1].value);
    }
  }
});
