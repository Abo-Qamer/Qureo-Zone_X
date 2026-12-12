/* ============================================================
   الإعدادات — عدّل من هنا بس
   ============================================================ */
var CONFIG = {
  imgbbKey: '4282f4b5d3667539aefde3c4b0d82b70',
  whatsappNumber: '201035936160',
  price: '50 جنيه'
};

/* الأقسام والمواد والفصول.
   chapters: عدد الفصول. غيّر الرقم ده بس لو الفصول مختلفة. */
var DATA = {
  stages: [
    {
      id: 'b1', name: 'أولى بكالوريا', desc: 'السنة التمهيدية',
      icon: 'fa-user-graduate',
      subjects: [
        { name: 'JavaScript', chapters: 42 }
      ]
    },
    {
      id: 'b2', name: 'ثانية بكالوريا', desc: 'سنة الشهادة — اختار مسارك',
      icon: 'fa-user-tie', tracks: true,
      tracks: [
        { name: 'مسار الهندسة وعلوم الحاسب', subjects: [
          { name: 'Python', chapters: 25 },
          { name: 'JavaScript', chapters: 42 },
          { name: 'الثقافة المالية', whole: true }
        ]},
        { name: 'مسار الطب وعلوم الحياة', subjects: [
          { name: 'الثقافة المالية', whole: true }
        ]},
        { name: 'مسار الأعمال', subjects: [
          { name: 'الثقافة المالية', whole: true }
        ]},
        { name: 'مسار الآداب والفنون', subjects: [
          { name: 'الثقافة المالية', whole: true }
        ]}
      ]
    },
    {
      id: 'az1', name: 'أولى ثانوي أزهر', desc: 'الأزهر الشريف',
      icon: 'fa-book-open',
      subjects: [
        { name: 'JavaScript', chapters: 42 }
      ]
    },
    {
      id: 'az2', name: 'تانية ثانوي أزهر', desc: 'الأزهر الشريف',
      icon: 'fa-book',
      subjects: [
        { name: 'JavaScript', chapters: 42 },
        { name: 'Python', chapters: 25 }
      ]
    }
  ]
};

var state = { type: '', typeName: '', stage: '', stageName: '', subject: '', chapters: 0, chapter: '', order: null };
var $ = function (id) { return document.getElementById(id); };
var countTimer = null;
var pendingWin = null;

/* ============ الخطوات ============ */
function goStep(n) {
  document.querySelectorAll('.panel').forEach(function (p) { p.classList.remove('is-active'); });
  var panel = $('step-' + n);
  if (panel) panel.classList.add('is-active');

  document.querySelectorAll('.step-item').forEach(function (s) {
    var i = Number(s.dataset.step);
    s.classList.toggle('is-active', i === Math.min(n, 5));
    s.classList.toggle('is-done', i < n);
  });

  if (panel) {
    var box = panel.getBoundingClientRect();
    if (box.top < 70 || box.top > window.innerHeight * 0.55) {
      panel.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }
}

/* ============ 1) النوع ============ */
document.querySelectorAll('[data-type]').forEach(function (b) {
  b.addEventListener('click', function () {
    state.type = b.dataset.type;
    state.typeName = b.dataset.type === 'gov' ? 'حكومي' : 'لغات';
    renderStages();
    goStep(2);
  });
});

/* ============ 2) السنة ============ */
function renderStages() {
  var box = $('stages');
  box.innerHTML = '';
  DATA.stages.forEach(function (st) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'choice';
    b.innerHTML = '<span class="choice-ico"><i class="fas ' + st.icon + '"></i></span>' +
      '<span class="choice-name">' + st.name + '</span>' +
      '<span class="choice-desc">' + st.desc + '</span>';
    b.addEventListener('click', function () {
      state.stage = st.id;
      state.stageName = st.name;
      if (st.tracks) { renderTracks(st); goStep(3); }
      else { renderSubjects(st.subjects); goStep(3); }
    });
    box.appendChild(b);
  });
}

/* ============ 3) المسار / المادة ============ */
function renderTracks(st) {
  $('step3-title').textContent = 'اختار مسارك';
  $('step3-sub').textContent = 'اختار المسار عشان نظبطلك المواد';
  var box = $('subjects');
  box.innerHTML = '';
  var wrap = document.createElement('div');
  wrap.className = 'path';
  var chips = document.createElement('div');
  chips.className = 'chips';
  st.tracks.forEach(function (tr) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'chip';
    b.textContent = tr.name;
    b.addEventListener('click', function () {
      renderSubjects(tr.subjects, tr.name);
    });
    chips.appendChild(b);
  });
  wrap.appendChild(chips);
  box.appendChild(wrap);
}

function subLabel(sub) {
  return sub.whole ? (sub.name + ' كامل') : (sub.name + ' ' + sub.chapters + ' فصل');
}

function renderSubjects(subjects, trackName) {
  $('step3-title').textContent = 'اختار المادة';
  $('step3-sub').textContent = trackName ? trackName : 'دوس على المادة اللي محتاجها';
  var box = $('subjects');
  box.innerHTML = '';

  if (subjects.length > 1) {
    var all = document.createElement('button');
    all.type = 'button';
    all.className = 'btn btn-primary btn-block';
    all.innerHTML = '<i class="fas fa-layer-group"></i> اختيار الكل — ' + subjects.length + ' مواد';
    all.addEventListener('click', function () {
      state.subject = 'كل المواد';
      state.chapter = subjects.map(subLabel).join(' + ');
      fillSummary();
      goStep(4);
    });
    box.appendChild(all);

    var or = document.createElement('p');
    or.className = 'or-line';
    or.innerHTML = '<span>أو اختار مادة واحدة</span>';
    box.appendChild(or);
  }

  var wrap = document.createElement('div');
  wrap.className = 'path';
  var chips = document.createElement('div');
  chips.className = 'chips';
  subjects.forEach(function (sub) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'chip';
    b.textContent = sub.whole ? (sub.name + ' — المنهج كامل') : (sub.name + ' — ' + sub.chapters + ' فصل');
    b.addEventListener('click', function () {
      state.subject = sub.name;
      state.chapter = sub.whole ? 'المنهج كامل' : ('المنهج كامل (' + sub.chapters + ' فصل)');
      fillSummary();
      goStep(4);
    });
    chips.appendChild(b);
  });
  wrap.appendChild(chips);
  box.appendChild(wrap);
}

/* ============ 5) الملخص ============ */
function fillSummary() {
  $('sum-type').textContent = state.typeName;
  $('sum-stage').textContent = state.stageName;
  $('sum-subject').textContent = state.subject;
  $('sum-chapter').textContent = state.chapter;
  $('sum-price').textContent = CONFIG.price;
}

/* ============ رجوع ============ */
document.querySelectorAll('[data-back]').forEach(function (b) {
  b.addEventListener('click', function () { goStep(Number(b.dataset.back)); });
});

/* ============ رفع الصورة ============ */
$('shot').addEventListener('change', function () {
  var f = this.files[0];
  $('file-hint').textContent = f ? 'تم اختيار: ' + f.name : 'دوس لاختيار الصورة';
});

/* ============ شاشة التحميل في التاب الجديد ============ */
function loadingPage() {
  return '<!DOCTYPE html><html lang="ar" dir="rtl"><head><meta charset="utf-8">' +
    '<meta name="viewport" content="width=device-width,initial-scale=1"><title>بنجهّز طلبك…</title>' +
    '<link href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;700;900&display=swap" rel="stylesheet">' +
    '<style>body{margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;' +
    'background:linear-gradient(165deg,#0f172a,#1e293b);color:#fff;font-family:Cairo,sans-serif;text-align:center;padding:24px}' +
    '.b{max-width:320px}.m{width:64px;height:64px;border-radius:20px;margin:0 auto 18px;display:flex;align-items:center;' +
    'justify-content:center;background:linear-gradient(140deg,#6366f1,#4f46e5);color:#fff;font-size:20px;font-weight:900;letter-spacing:.5px}' +
    'h1{font-size:20px;margin:0 0 8px}p{color:#b9c6dd;font-size:14px;line-height:1.8;margin:0}' +
    '.s{width:44px;height:44px;margin:22px auto 0;border:4px solid rgba(255,255,255,.16);' +
    'border-top-color:#67e8f9;border-radius:50%;animation:sp 1s linear infinite}' +
    '@keyframes sp{to{transform:rotate(360deg)}}</style></head><body><div class="b">' +
    '<div class="m">QZ</div><h1>بنجهّز طلبك…</h1>' +
    '<p>بترفع صورة التحويل. ثواني وهيتفتح واتساب بالطلب جاهز.</p><div class="s"></div>' +
    '</div></body></html>';
}

/* ============ تأكيد الطلب ============ */
$('confirm').addEventListener('click', async function () {
  var btn = this;
  var phone = $('phone').value.trim();
  var file = $('shot').files[0];

  if (!/^01[0-9]{9}$/.test(phone)) {
    alert('اكتب رقم موبايل صحيح، 11 رقم ويبدأ بـ 01.');
    $('phone').focus();
    return;
  }
  if (!file) {
    alert('ارفع صورة سكرين التحويل الأول.');
    return;
  }

  var waWin = null;
  try { waWin = window.open('', '_blank'); } catch (e) { waWin = null; }
  pendingWin = waWin;
  if (waWin && waWin.document) {
    waWin.document.open();
    waWin.document.write(loadingPage());
    waWin.document.close();
  }

  btn.disabled = true;
  btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> بنجهّز طلبك...';
  $('bar').hidden = false;
  $('load-hint').hidden = false;
  $('bar-fill').style.width = '35%';

  var shotUrl = '';
  var failed = false;
  try {
    var fd = new FormData();
    fd.append('image', file);
    var res = await fetch('https://api.imgbb.com/1/upload?key=' + CONFIG.imgbbKey, { method: 'POST', body: fd });
    var json = await res.json();
    if (!json.success) throw new Error('upload failed');
    shotUrl = json.data.url;
  } catch (e) {
    console.error(e);
    failed = true;
  }
  $('bar-fill').style.width = '100%';

  state.order = {
    id: 'QZ-' + Math.floor(100000 + Math.random() * 900000),
    phone: phone,
    type: state.typeName,
    stage: state.stageName,
    subject: state.subject,
    chapter: state.chapter,
    shotUrl: shotUrl,
    failed: failed,
    price: CONFIG.price,
    date: new Date().toISOString()
  };
  saveOrder(state.order);
  fillDone(state.order);

  btn.disabled = false;
  btn.innerHTML = '<i class="fas fa-check-circle"></i> تأكيد الطلب';
  $('bar').hidden = true;
  $('load-hint').hidden = true;

  goStep(5);
  startCountdown(waWin);
});

/* ============ صفحة التأكيد ============ */
function fillDone(o) {
  $('out-id').textContent = o.id;
  $('out-type').textContent = o.type;
  $('out-stage').textContent = o.stage;
  $('out-subject').textContent = o.subject;
  $('out-chapter').textContent = o.chapter;
  $('out-phone').textContent = o.phone;
  $('out-shot').textContent = o.failed ? 'مش اترفع، ابعته في الواتساب' : 'تم الرفع';
  $('out-price').textContent = o.price;
}

/* ============ واتساب ============ */
function waUrl(o) {
  var shot = o.shotUrl ? ('🖼️ *سكرين التحويل:*\n' + o.shotUrl) : '🖼️ *سكرين التحويل:* (هبعته في الشات)';
  var msg =
'🔔 *طلب جديد — Qureo Zone X*\n\n' +
'📋 *رقم الطلب:* ' + o.id + '\n' +
'🏫 *النوع:* ' + o.type + '\n' +
'🎓 *السنة:* ' + o.stage + '\n' +
'📚 *المادة:* ' + o.subject + '\n' +
'📖 *الفصل:* ' + o.chapter + '\n' +
'💰 *السعر:* ' + o.price + '\n' +
'📱 *هاتف التحويل:* ' + o.phone + '\n\n' +
shot + '\n\n' +
'✅ يرجى متابعة الطلب.';
  return 'https://wa.me/' + CONFIG.whatsappNumber + '?text=' + encodeURIComponent(msg);
}

function startCountdown(waWin) {
  var box = $('count');
  var num = $('count-n');
  var unit = $('count-u');
  var left = 3;
  box.hidden = false;
  num.textContent = left;
  unit.textContent = 'ثواني';
  $('wa-hint').textContent = 'لو حبيت تبعته بنفسك، دوس الزرار تحت.';

  clearInterval(countTimer);
  countTimer = setInterval(function () {
    left -= 1;
    if (left <= 0) {
      clearInterval(countTimer);
      box.hidden = true;
      if (!state.order) return;
      var url = waUrl(state.order);
      if (waWin && !waWin.closed) {
        waWin.location.href = url;
        $('wa-hint').textContent = 'واتساب فتح في تاب تاني. الصفحة دي زي ما هي لو احتجت ترجع.';
      } else {
        window.location.href = url;
      }
      return;
    }
    num.textContent = left;
    unit.textContent = left === 1 ? 'ثانية' : (left === 2 ? 'ثانيتين' : 'ثواني');
  }, 1000);
}

function killPendingWin() {
  clearInterval(countTimer);
  $('count').hidden = true;
  if (pendingWin && !pendingWin.closed) { try { pendingWin.close(); } catch (e) {} }
  pendingWin = null;
}

$('count-stop').addEventListener('click', function () {
  killPendingWin();
  $('wa-hint').textContent = 'الطلب محفوظ. دوس الزرار عشان يتبعت. مش بيوصلنا غير لما تبعته.';
});

$('send-wa').addEventListener('click', function (e) {
  if (!state.order) { e.preventDefault(); return; }
  this.href = waUrl(state.order);
  this.target = '_blank';
  killPendingWin();
});

/* ============ طلب جديد ============ */
$('again').addEventListener('click', function () {
  killPendingWin();
  state = { type: '', typeName: '', stage: '', stageName: '', subject: '', chapters: 0, chapter: '', order: null };
  $('phone').value = '';
  $('shot').value = '';
  $('file-hint').textContent = 'دوس لاختيار الصورة';
  goStep(1);
});

/* ============ الحفظ ============ */
function saveOrder(o) {
  try {
    var list = JSON.parse(localStorage.getItem('kuriozone_orders') || '[]');
    list.push(o);
    localStorage.setItem('kuriozone_orders', JSON.stringify(list));
  } catch (e) { console.error(e); }
}

/* ============ الهيدر ============ */
(function () {
  var nav = $('nav');
  var onScroll = function () { nav.classList.toggle('scrolled', window.scrollY > 10); };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
})();

/* ============ الأسئلة ============ */
(function () {
  var qs = document.querySelectorAll('.faq-q');
  qs.forEach(function (q) {
    q.addEventListener('click', function () {
      var a = q.nextElementSibling;
      var open = q.classList.contains('open');
      qs.forEach(function (other) {
        if (other !== q) { other.classList.remove('open'); other.nextElementSibling.style.maxHeight = null; }
      });
      if (open) { q.classList.remove('open'); a.style.maxHeight = null; }
      else { q.classList.add('open'); a.style.maxHeight = a.scrollHeight + 'px'; }
    });
  });
})();

$('year').textContent = new Date().getFullYear();
