// Mountain Cross Pharmacy
const WA = 'https://wa.me/237650304701?text=';
const wa = text => WA + encodeURIComponent(text);

// Plain WhatsApp links
document.querySelectorAll('[data-wa]').forEach(a => {
  a.href = wa(a.dataset.wa); a.target = '_blank'; a.rel = 'noopener';
});

// ---- My list: the box, the chips and the shelf labels all add to one slip
const list = [];
const slip = document.querySelector('[data-slip]');
const items = document.querySelector('[data-items]');
const count = document.querySelector('[data-count]');
const send = document.querySelector('[data-send]');
const input = document.querySelector('#med');
const key = s => s.trim().toLowerCase();

function render() {
  items.innerHTML = '';
  list.forEach((name, i) => {
    const li = document.createElement('li');
    const span = document.createElement('span'); span.textContent = name;
    const rm = document.createElement('button');
    rm.type = 'button'; rm.setAttribute('aria-label', 'Remove ' + name);
    rm.innerHTML = '<svg class="ic"><use href="#i-x"/></svg>';
    rm.onclick = () => { list.splice(i, 1); render(); };
    li.append(span, rm); items.append(li);
  });
  count.textContent = list.length + (list.length === 1 ? ' item' : ' items');
  slip.classList.toggle('has-items', list.length > 0);
  const on = new Set(list.map(key));
  document.querySelectorAll('[data-add]').forEach(b => b.classList.toggle('is-on', on.has(key(b.dataset.add))));
  const lines = list.map((n, i) => `${i + 1}. ${n}`).join('\n');
  send.href = list.length
    ? wa(`Hello Mountain Cross, do you have these in stock, and what is the price?\n${lines}`)
    : wa('Hello Mountain Cross, I would like to ask about a medicine.');
}

function add(name) {
  name = name.trim().replace(/\s+/g, ' ');
  if (!name) return false;
  const i = list.findIndex(n => key(n) === key(name));
  if (i === -1) list.push(name); else list.splice(i, 1);   // tapping again takes it off
  render(); return true;
}

document.querySelector('[data-finder]').addEventListener('submit', e => {
  e.preventDefault();
  if (add(input.value)) input.value = '';
  input.focus();
});
document.querySelectorAll('[data-add]').forEach(b => b.addEventListener('click', () => {
  add(b.dataset.add);
  if (b.classList.contains('label') && list.some(n => key(n) === key(b.dataset.add)) && window.innerWidth < 960) {
    b.animate([{ transform: 'scale(.96)' }, { transform: 'none' }], { duration: 220 });
  }
}));
send.target = '_blank'; send.rel = 'noopener';
send.addEventListener('click', () => { if (input.value.trim()) { add(input.value); input.value = ''; } });
render();

// ---- Open or closed, in Buea time (Mon to Sat 7:30 to 21:00, Sunday 10:00 to 18:00)
const HOURS = { 0: [10, 18], 1: [7.5, 21], 2: [7.5, 21], 3: [7.5, 21], 4: [7.5, 21], 5: [7.5, 21], 6: [7.5, 21] };
const fmt = h => { const H = Math.floor(h), m = Math.round((h - H) * 60), ap = H >= 12 ? 'pm' : 'am';
  return `${((H + 11) % 12) + 1}${m ? ':' + String(m).padStart(2, '0') : ''} ${ap}`; };
function bueaNow() {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: 'Africa/Douala', weekday: 'short',
    hour: 'numeric', minute: 'numeric', hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric' })
    .formatToParts(new Date()).map(x => [x.type, x.value]));
  const day = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(p.weekday);
  return { day, h: +p.hour + +p.minute / 60, date: new Date(Date.UTC(+p.year, +p.month - 1, +p.day)) };
}

// Duty rota: every fourth week, counted from Monday 5 January 2026 (an example rota)
const ANCHOR = Date.UTC(2026, 0, 5), WEEK = 7 * 864e5, EVERY = 4;
const now = bueaNow();
const weekIdx = Math.floor((now.date - ANCHOR) / WEEK);
const onDuty = ((weekIdx % EVERY) + EVERY) % EVERY === 0;

const status = document.querySelector('[data-status]');
const statusText = document.querySelector('[data-status-text]');
const [o, c] = HOURS[now.day];
if (now.h >= o && now.h < c) statusText.textContent = `Open now · closes ${fmt(c)}`;
else if (onDuty) statusText.textContent = 'On night duty · ring the bell';
else {
  status.classList.add('is-closed');
  statusText.textContent = now.h < o ? `Closed · opens ${fmt(o)}` : `Closed · opens tomorrow ${fmt(HOURS[(now.day + 1) % 7][0])}`;
}

const nightNow = document.querySelector('[data-night-now]');
nightNow.textContent = onDuty ? 'This week we are on duty: the bell is answered all night.' : 'This week another pharmacy is on duty. Call us and we will tell you which one.';

const dShort = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' });
const rota = document.querySelector('[data-rota]');
let first = weekIdx - (((weekIdx % EVERY) + EVERY) % EVERY);
if (!onDuty) first += EVERY;
for (let k = 0; k < 4; k++) {
  const start = new Date(ANCHOR + (first + k * EVERY) * WEEK), end = new Date(+start + 6 * 864e5);
  const li = document.createElement('li');
  li.innerHTML = `<span>${dShort.format(start)} to ${dShort.format(end)}</span><span>${k === 0 && onDuty ? 'this week' : 'Mon to Sun'}</span>`;
  if (k === 0 && onDuty) li.classList.add('is-now');
  rota.append(li);
}
