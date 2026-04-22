// ── STATE ──
const state = {
  users: 500, admins: 3, rate: 65,
  hours: 2.5, comp: 18, inc: 2,
  sox: true, gdpr: false, hipaa: false, soc2: false
};

// ── FORMAT CURRENCY ──
function fmt(n) {
  if (n >= 1000000) return '$' + (n / 1000000).toFixed(2) + 'M';
  if (n >= 1000)    return '$' + Math.round(n).toLocaleString();
  return '$' + Math.round(n);
}

// ── ANIMATE NUMBER ──
function animateNum(el, newVal, isCurrency) {
  const duration = 550;
  const start    = Date.now();
  const from     = parseFloat(el.dataset.raw || '0');
  el.dataset.raw = newVal;
  function tick() {
    const p = Math.min((Date.now() - start) / duration, 1);
    const e = 1 - Math.pow(1 - p, 3);
    const v = from + (newVal - from) * e;
    el.textContent = isCurrency ? fmt(v) : Math.round(v).toLocaleString();
    if (p < 1) requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}

// ── SLIDER SETUP ──
function setupSlider(id, labelId, format) {
  const slider = document.getElementById(id);
  const label  = document.getElementById(labelId);
  if (!slider || !label) return;

  function refresh() {
    const v = parseFloat(slider.value);
    state[id] = v;
    label.textContent = format(v);
    // Fill gradient
    const pct = ((v - slider.min) / (slider.max - slider.min)) * 100;
    slider.style.background = `linear-gradient(90deg, #0057FF ${pct}%, #dde3f0 ${pct}%)`;
    calculate();
  }

  slider.addEventListener('input', refresh);
  // Init
  const pct = ((slider.value - slider.min) / (slider.max - slider.min)) * 100;
  slider.style.background = `linear-gradient(90deg, #0057FF ${pct}%, #dde3f0 ${pct}%)`;
}

// ── COMPLIANCE TOGGLE ──
window.toggleComp = function(key, el) {
  state[key] = !state[key];
  el.classList.toggle('active');
  calculate();
};

// ── API CALL ──
async function calculate() {
  try {
    const res  = await fetch('/api/calculate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        users: state.users, admins: state.admins, rate: state.rate,
        hoursPerDay: state.hours, complianceDays: state.comp,
        incidents: state.inc,
        sox: state.sox, gdpr: state.gdpr, hipaa: state.hipaa, soc2: state.soc2
      })
    });
    const d = await res.json();
    updateUI(d);
  } catch (e) {
    console.error(e);
  }
}

// ── UPDATE RESULTS UI ──
function updateUI(d) {
  // Big number
  const totalEl = document.getElementById('r-total');
  animateNum(totalEl, d.savings, true);

  // Quality badge
  const qEl = document.getElementById('r-quality');
  if (d.savings > 500000)      { qEl.textContent = 'Exceptional ROI'; qEl.style.cssText = 'display:inline-block;margin-top:14px;padding:5px 16px;border-radius:100px;font-size:11px;font-weight:700;background:rgba(0,200,83,.2);color:#00c853;border:1px solid rgba(0,200,83,.35);position:relative;'; }
  else if (d.savings > 100000) { qEl.textContent = 'Strong ROI';      qEl.style.cssText = 'display:inline-block;margin-top:14px;padding:5px 16px;border-radius:100px;font-size:11px;font-weight:700;background:rgba(0,200,255,.15);color:#00c8ff;border:1px solid rgba(0,200,255,.3);position:relative;'; }
  else if (d.savings > 50000)  { qEl.textContent = 'Good ROI';        qEl.style.cssText = 'display:inline-block;margin-top:14px;padding:5px 16px;border-radius:100px;font-size:11px;font-weight:700;background:rgba(245,158,11,.2);color:#f59e0b;border:1px solid rgba(245,158,11,.35);position:relative;'; }
  else                         { qEl.textContent = 'Positive ROI';    qEl.style.cssText = 'display:inline-block;margin-top:14px;padding:5px 16px;border-radius:100px;font-size:11px;font-weight:700;background:rgba(255,255,255,.1);color:rgba(255,255,255,.6);border:1px solid rgba(255,255,255,.15);position:relative;'; }

  // Stats grid
  document.getElementById('r-hours').textContent   = d.hoursSaved.toLocaleString() + ' hrs';
  document.getElementById('r-current').textContent = fmt(d.currentCost);
  document.getElementById('r-after').textContent   = fmt(d.afterCost);
  document.getElementById('r-3yr').textContent     = fmt(d.threeYear);

  // ROI bar
  document.getElementById('r-roi').textContent      = d.roi.toLocaleString() + '%';
  document.getElementById('r-roi-bar').style.width  = Math.min(d.roi / 5, 100) + '%';

  // Payback
  document.getElementById('r-payback').textContent = d.payback;

  // Productivity
  document.getElementById('r-prod').textContent       = d.productivity + '%';
  document.getElementById('r-prod-bar').style.width   = Math.min(d.productivity, 100) + '%';

  // Breakdown
  const bd = d.breakdown;
  document.getElementById('bt-q-b').textContent = fmt(bd.query.before);
  document.getElementById('bt-q-a').textContent = fmt(bd.query.after);
  document.getElementById('bt-q-s').textContent = fmt(bd.query.before - bd.query.after);

  document.getElementById('bt-c-b').textContent = fmt(bd.comp.before);
  document.getElementById('bt-c-a').textContent = fmt(bd.comp.after);
  document.getElementById('bt-c-s').textContent = fmt(bd.comp.before - bd.comp.after);

  document.getElementById('bt-i-b').textContent = fmt(bd.incident.before);
  document.getElementById('bt-i-a').textContent = fmt(bd.incident.after);
  document.getElementById('bt-i-s').textContent = fmt(bd.incident.before - bd.incident.after);

  document.getElementById('bt-p-b').textContent = fmt(bd.prov.before);
  document.getElementById('bt-p-a').textContent = fmt(bd.prov.after);
  document.getElementById('bt-p-s').textContent = fmt(bd.prov.before - bd.prov.after);
}

// ── SCROLL REVEAL ──
function initScrollReveal() {
  const obs = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('visible');
        obs.unobserve(e.target);
      }
    });
  }, { threshold: 0.1 });
  document.querySelectorAll('.rv').forEach(el => obs.observe(el));
}

// ── INIT ──
document.addEventListener('DOMContentLoaded', () => {
  // Setup sliders
  setupSlider('users', 'v-users', v => v >= 1000 ? (v/1000).toFixed(1) + 'K' : String(Math.round(v)));
  setupSlider('admins', 'v-admins', v => String(Math.round(v)));
  setupSlider('rate', 'v-rate', v => '$' + Math.round(v));
  setupSlider('hours', 'v-hours', v => v.toFixed(1) + ' hrs');
  setupSlider('comp', 'v-comp', v => Math.round(v) + ' days');
  setupSlider('inc', 'v-inc', v => String(Math.round(v)));

  // Scroll reveal
  initScrollReveal();

  // First calculation
  calculate();
});
