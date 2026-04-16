// ── STATE ──
var RES = {
  calYear: 0, calMonth: 0,
  selectedDate: null, selectedTime: null,
  adults: 2, children: 0
};

var today = new Date();
RES.calYear  = today.getFullYear();
RES.calMonth = today.getMonth();

var TIMES = [
  { t: '12:00', label: 'Noon'     },
  { t: '12:30', label: '12:30 pm' },
  { t: '13:00', label: '1:00 pm'  },
  { t: '13:30', label: '1:30 pm'  },
  { t: '17:30', label: '5:30 pm'  },
  { t: '18:00', label: '6:00 pm'  },
  { t: '18:30', label: '6:30 pm'  },
  { t: '19:00', label: '7:00 pm'  },
  { t: '19:30', label: '7:30 pm'  },
  { t: '20:00', label: '8:00 pm'  },
  { t: '20:30', label: '8:30 pm'  },
  { t: '21:00', label: '9:00 pm'  }
];

var FULL_SLOTS = ['12:30', '19:00', '20:30'];

var MONTHS = [
  'January','February','March','April','May','June',
  'July','August','September','October','November','December'
];
var DAYS = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];

// ── PAGE NAVIGATION ──
function showPage(p) {
  document.getElementById('home-page').classList.toggle('active', p === 'home');
  document.getElementById('reservation-page').classList.toggle('active', p === 'reservation');
  window.scrollTo(0, 0);

  if (p === 'reservation') {
    // Reset reservation to step 1
    goStep(1);
    document.getElementById('steps-bar').style.display = 'flex';
    renderCal();
  }
}

function scrollToSection(id) {
  var el = document.getElementById(id);
  if (el) el.scrollIntoView({ behavior: 'smooth' });
}

// ── MOBILE NAV ──
function toggleMobileNav() {
  document.getElementById('nav-links').classList.toggle('open');
}

// ── CALENDAR ──
function renderCal() {
  document.getElementById('cal-month-label').textContent =
    MONTHS[RES.calMonth] + ' ' + RES.calYear;

  var grid = document.getElementById('cal-grid');
  grid.innerHTML = '';

  // Day headers
  ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].forEach(function(d) {
    var el = document.createElement('div');
    el.className = 'cal-day-label';
    el.textContent = d;
    grid.appendChild(el);
  });

  // Leading blanks (Mon = 0)
  var firstDay = new Date(RES.calYear, RES.calMonth, 1).getDay();
  var offset = firstDay === 0 ? 6 : firstDay - 1;
  for (var i = 0; i < offset; i++) {
    var blank = document.createElement('div');
    blank.className = 'cal-day empty';
    grid.appendChild(blank);
  }

  // Day cells
  var daysInMonth = new Date(RES.calYear, RES.calMonth + 1, 0).getDate();
  var todayStr = new Date(today.getFullYear(), today.getMonth(), today.getDate()).getTime();

  for (var d = 1; d <= daysInMonth; d++) {
    var el = document.createElement('div');
    el.className = 'cal-day';
    el.textContent = d;

    var thisDate = new Date(RES.calYear, RES.calMonth, d);
    var thisTime = thisDate.getTime();
    var isToday  = thisTime === todayStr;
    var isPast   = thisTime < todayStr;

    if (isPast) {
      el.classList.add('past');
    } else {
      if (isToday) el.classList.add('today');
      if (RES.selectedDate && RES.selectedDate.getTime() === thisTime) {
        el.classList.add('selected');
      }
      (function(date, elem) {
        elem.addEventListener('click', function() { selectDate(date, elem); });
      })(new Date(RES.calYear, RES.calMonth, d), el);
    }

    grid.appendChild(el);
  }

  renderTimeSlots();
}

function selectDate(date, el) {
  RES.selectedDate = date;
  RES.selectedTime = null;
  document.querySelectorAll('#cal-grid .cal-day.selected').forEach(function(e) {
    e.classList.remove('selected');
  });
  el.classList.add('selected');
  renderTimeSlots();
}

function renderTimeSlots() {
  var container = document.getElementById('time-slots');
  var heading   = document.getElementById('time-heading');
  container.innerHTML = '';

  if (!RES.selectedDate) {
    heading.style.display = 'none';
    return;
  }
  heading.style.display = 'block';

  TIMES.forEach(function(item) {
    var el = document.createElement('div');
    el.className = 'time-slot';
    el.textContent = item.label;

    if (FULL_SLOTS.indexOf(item.t) !== -1) {
      el.classList.add('full');
      el.title = 'Fully booked';
    } else {
      if (RES.selectedTime === item.t) el.classList.add('selected');
      (function(t, elem) {
        elem.addEventListener('click', function() {
          RES.selectedTime = t;
          document.querySelectorAll('.time-slot').forEach(function(e) {
            e.classList.remove('selected');
          });
          elem.classList.add('selected');
        });
      })(item.t, el);
    }

    container.appendChild(el);
  });
}

function changeMonth(dir) {
  RES.calMonth += dir;
  if (RES.calMonth < 0)  { RES.calMonth = 11; RES.calYear--; }
  if (RES.calMonth > 11) { RES.calMonth = 0;  RES.calYear++; }
  renderCal();
}

// ── STEP NAVIGATION ──
function goStep(n) {
  document.querySelectorAll('.form-section').forEach(function(s) {
    s.classList.remove('active');
  });
  var target = document.getElementById('fs-' + n);
  if (target) target.classList.add('active');

  document.querySelectorAll('.step').forEach(function(s, i) {
    s.classList.toggle('active', i + 1 === n);
    s.classList.toggle('done',   i + 1 < n);
  });

  // Scroll reservation body into view
  var body = document.querySelector('.res-body');
  if (body) {
    setTimeout(function() {
      body.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 50);
  }
}

function step1Next() {
  if (!RES.selectedDate) { alert('Please select a date.'); return; }
  if (!RES.selectedTime) { alert('Please select a time slot.'); return; }
  goStep(2);
}

function step3Next() {
  var fname = document.getElementById('fname').value.trim();
  var email = document.getElementById('email').value.trim();
  if (!fname) { alert('Please enter your first name.'); return; }
  if (!email || email.indexOf('@') === -1) { alert('Please enter a valid email address.'); return; }
  buildSummary();
  goStep(4);
}

// ── GUESTS ──
function changeGuest(type, dir) {
  if (type === 'adults') {
    RES.adults = Math.max(1, Math.min(10, RES.adults + dir));
    document.getElementById('adults-count').textContent = RES.adults;
  } else {
    RES.children = Math.max(0, Math.min(8, RES.children + dir));
    document.getElementById('children-count').textContent = RES.children;
  }
}

// ── PILLS ──
function selectPill(el, groupId) {
  document.querySelectorAll('#' + groupId + ' .pill').forEach(function(p) {
    p.classList.remove('on');
  });
  el.classList.add('on');
}

// ── SUMMARY ──
function buildSummary() {
  var dateStr = DAYS[RES.selectedDate.getDay()] + ', ' +
    RES.selectedDate.getDate() + ' ' +
    MONTHS[RES.selectedDate.getMonth()] + ' ' +
    RES.selectedDate.getFullYear();

  var timeObj = null;
  for (var i = 0; i < TIMES.length; i++) {
    if (TIMES[i].t === RES.selectedTime) { timeObj = TIMES[i]; break; }
  }

  var fname   = document.getElementById('fname').value   || '—';
  var lname   = document.getElementById('lname').value   || '—';
  var email   = document.getElementById('email').value   || '—';
  var phone   = document.getElementById('phone').value   || '—';
  var notes   = document.getElementById('notes').value   || 'None';
  var pairing = document.getElementById('pairing').value || 'None';

  var occasion = document.querySelector('#occasion-pills .pill.on');
  var seating  = document.querySelector('#seating-pills .pill.on');
  var menu     = document.querySelector('#menu-pills .pill.on');

  var dietary = [];
  document.querySelectorAll('#dietary-pills .pill.on').forEach(function(p) {
    dietary.push(p.textContent);
  });

  var guestStr = RES.adults + ' adult' + (RES.adults > 1 ? 's' : '');
  if (RES.children > 0) {
    guestStr += ', ' + RES.children + ' child' + (RES.children > 1 ? 'ren' : '');
  }

  var rows = [
    ['Date',             dateStr],
    ['Time',             timeObj ? timeObj.label : RES.selectedTime],
    ['Guests',           guestStr],
    ['Name',             fname + ' ' + lname],
    ['Email',            email],
    ['Phone',            phone],
    ['Occasion',         occasion ? occasion.textContent : '—'],
    ['Seating',          seating  ? seating.textContent  : 'No preference'],
    ['Menu',             menu     ? menu.textContent      : '—'],
    ['Dietary',          dietary.length ? dietary.join(', ') : 'None'],
    ['Pairing',          pairing],
    ['Special Requests', notes]
  ];

  document.getElementById('summary-content').innerHTML = rows.map(function(r) {
    return '<div class="summary-row"><span>' + r[0] + '</span><span>' + r[1] + '</span></div>';
  }).join('');
}

// ── CONFIRM ──
function confirmBooking() {
  var ref = 'SMI-' + Date.now().toString().slice(-6);
  document.getElementById('ref-num').textContent = 'Reference: ' + ref;
  document.querySelectorAll('.form-section').forEach(function(s) {
    s.classList.remove('active');
  });
  document.getElementById('fs-success').classList.add('active');
  document.getElementById('steps-bar').style.display = 'none';
}

// ── INIT ──
renderCal();
