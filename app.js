
const $ = s => document.querySelector(s);
let page = 'dashboard', tamil = false;

const get = k => JSON.parse(localStorage.getItem('sk_' + k) || '[]');
const put = (k, v) => localStorage.setItem('sk_' + k, JSON.stringify(v));
const money = n => '₹' + Number(n || 0).toLocaleString('en-IN', { maximumFractionDigits: 2 });

$('#today').textContent = new Date().toLocaleDateString('en-IN', {
  day: '2-digit', month: 'short', year: 'numeric'
});

const names = {
  dashboard: 'Dashboard',
  customers: 'Customers',
  loans: 'Loans',
  collect: 'Collections',
  expenses: 'Expenses',
  reports: 'Reports',
  settings: 'Settings'
};

function toast(s) {
  $('#toast').textContent = s;
  $('#toast').style.display = 'block';
  setTimeout(() => $('#toast').style.display = 'none', 2200);
}

$('#nav').addEventListener('click', e => {
  let b = e.target.closest('button[data-page]');
  if (b) show(b.dataset.page);
});

$('#lang').onclick = () => {
  tamil = !tamil;
  $('#lang').textContent = tamil ? 'English' : 'தமிழ்';
  toast(tamil ? 'மொழி மாற்றம் MVP-ல் பகுதியளவு மட்டுமே' : 'Language set to English');
};

function show(p) {
  page = p;
  $('#heading').textContent = names[p];
  document.querySelectorAll('nav button').forEach(b =>
    b.classList.toggle('active', b.dataset.page === p)
  );
  render();
}

function table(headers, rows) {
  return `<div class="tablewrap"><table>
    <thead><tr>${headers.map(x => `<th>${x}</th>`).join('')}</tr></thead>
    <tbody>${rows.length ? rows.join('') :
      `<tr><td colspan="${headers.length}" class="empty">No records yet</td></tr>`}
    </tbody>
  </table></div>`;
}

function render() {
  let c = $('#content');
  let cs = get('customers');
  let ls = get('loans');
  let ps = get('payments');
  let es = get('expenses');
  let paid = ps.reduce((a, x) => a + Number(x.amount), 0);
  let out = ls.reduce((a, x) =>
    a + Math.max(0, Number(x.repay) -
      ps.filter(y => y.loanId === x.id)
        .reduce((z, y) => z + Number(y.amount), 0)), 0);

  if (page === 'dashboard') c.innerHTML = `
    <div class="grid">
      <div class="card metric"><small>Total customers</small><strong>${cs.length}</strong><em>Registered customers</em></div>
      <div class="card metric"><small>Active loans</small><strong>${ls.length}</strong><em>Loans recorded</em></div>
      <div class="card metric"><small>Collected</small><strong>${money(paid)}</strong><em>Payments received</em></div>
      <div class="card metric"><small>Outstanding balance</small><strong>${money(out)}</strong><em>Estimated balance</em></div>
    </div>
    <div class="card">
      <h2 class="section-title">Quick actions</h2>
      <div class="actions">
        <button class="primary" onclick="show('customers')">+ Add customer</button>
        <button class="secondary" onclick="show('loans')">+ Create loan</button>
        <button class="secondary" onclick="show('collect')">₹ Record collection</button>
      </div>
    </div>
    <div class="card">
      <h2 class="section-title">Recent collections</h2>
      ${table(['Date', 'Customer', 'Amount', 'Note'],
        ps.slice(-6).reverse().map(x =>
          `<tr><td>${x.date}</td><td>${x.customer}</td><td>${money(x.amount)}</td><td>${x.note || '—'}</td></tr>`
        ))}
    </div>`;

  if (page === 'customers') c.innerHTML = `
    <div class="card">
      <h2 class="section-title">Add customer</h2>
      <form id="customerForm">
        <div class="formgrid">
          <div><label>Customer name *</label><input name="name" required></div>
          <div><label>Phone</label><input name="phone" inputmode="tel"></div>
          <div><label>Address</label><input name="address"></div>
          <div><label>Staff assigned</label><input name="staff"></div>
        </div>
        <button class="primary">Save customer</button>
      </form>
    </div>
    <div class="card">
      <h2 class="section-title">Customer list</h2>
      ${table(['Name', 'Phone', 'Address', 'Staff'],
        cs.map(x =>
          `<tr><td>${x.name}</td><td>${x.phone || '—'}</td><td>${x.address || '—'}</td><td>${x.staff || '—'}</td></tr>`
        ))}
    </div>`;

  if (page === 'loans') c.innerHTML = `
    <div class="card">
      <h2 class="section-title">Create loan</h2>
      <form id="loanForm">
        <div class="formgrid">
          <div><label>Customer *</label>
            <select name="customer" required>
              ${cs.map(x => `<option>${x.name}</option>`).join('')}
            </select>
          </div>
          <div><label>Repayment amount (₹) *</label><input name="repay" type="number" min="1" required></div>
          <div><label>Upfront deduction (₹)</label><input name="deduction" type="number" min="0" value="0"></div>
          <div><label>Installment count</label><input name="count" type="number" min="1" value="10"></div>
          <div><label>Frequency</label>
            <select name="freq">
              <option>Weekly</option><option>Daily</option><option>Monthly</option><option>Flexible</option>
            </select>
          </div>
          <div><label>Start date</label><input name="start" type="date" value="${new Date().toISOString().slice(0, 10)}"></div>
        </div>
        <p class="muted">Actual disbursement = repayment amount − upfront deduction.</p>
        <button class="primary">Save loan</button>
      </form>
    </div>
    <div class="card">
      <h2 class="section-title">Loans</h2>
      ${table(['Customer', 'Repayment', 'Deduction', 'Disbursed', 'Installments', 'Frequency'],
        ls.map(x =>
          `<tr><td>${x.customer}</td><td>${money(x.repay)}</td><td>${money(x.deduction)}</td><td>${money(x.repay - x.deduction)}</td><td>${x.count}</td><td>${x.freq}</td></tr>`
        ))}
    </div>`;

  if (page === 'collect') c.innerHTML = `
    <div class="card">
      <h2 class="section-title">Record collection</h2>
      <form id="payForm">
        <div class="formgrid">
          <div><label>Loan *</label>
            <select name="loanId" required>
              ${ls.map(x => `<option value="${x.id}">${x.customer} — ${money(x.repay)}</option>`).join('')}
            </select>
          </div>
          <div><label>Amount received (₹) *</label><input name="amount" type="number" min="1" required></div>
          <div><label>Date</label><input name="date" type="date" value="${new Date().toISOString().slice(0, 10)}"></div>
          <div><label>Note / receipt no.</label><input name="note"></div>
        </div>
        <button class="primary">Save payment</button>
      </form>
    </div>
    <div class="card">
      <h2 class="section-title">Payment history</h2>
      ${table(['Date', 'Customer', 'Amount', 'Note'],
        ps.slice().reverse().map(x =>
          `<tr><td>${x.date}</td><td>${x.customer}</td><td>${money(x.amount)}</td><td>${x.note || '—'}</td></tr>`
        ))}
    </div>`;

  if (page === 'expenses') c.innerHTML = `
    <div class="card">
      <h2 class="section-title">Add expense</h2>
      <form id="expenseForm">
        <div class="formgrid">
          <div><label>Description *</label><input name="desc" required></div>
          <div><label>Amount (₹) *</label><input name="amount" type="number" min="1" required></div>
          <div><label>Date</label><input name="date" type="date" value="${new Date().toISOString().slice(0, 10)}"></div>
        </div>
        <button class="primary">Save expense</button>
      </form>
    </div>
    <div class="card">
      <h2 class="section-title">Expenses</h2>
      ${table(['Date', 'Description', 'Amount'],
        es.map(x =>
          `<tr><td>${x.date}</td><td>${x.desc}</td><td>${money(x.amount)}</td></tr>`
        ))}
    </div>`;

  if (page === 'reports') c.innerHTML = `
    <div class="grid">
      <div class="card metric"><small>Customers</small><strong>${cs.length}</strong></div>
      <div class="card metric"><small>Loans</small><strong>${ls.length}</strong></div>
      <div class="card metric"><small>Collections</small><strong>${money(paid)}</strong></div>
      <div class="card metric"><small>Expenses</small><strong>${money(es.reduce((a, x) => a + Number(x.amount), 0))}</strong></div>
    </div>
    <div class="card">
      <h2 class="section-title">Data backup</h2>
      <p class="muted">Download a copy of your records. Keep it private and secure.</p>
      <button class="primary" id="backup">Download backup JSON</button>
      <button class="secondary" id="csv">Export payments CSV</button>
    </div>`;

  if (page === 'settings') c.innerHTML = `
    <div class="card">
      <h2 class="section-title">Settings & data</h2>
      <p>SK Finance MVP stores records on this browser/device using local storage.</p>
      <p class="muted">This version does not yet sync staff devices or provide cloud backup. Export backups regularly.</p>
      <button class="secondary" id="backup">Download backup JSON</button>
      <button class="secondary" id="clear">Clear all local data</button>
    </div>`;

  bind();
}

function bind() {
  let f = $('#customerForm');
  if (f) f.onsubmit = e => {
    e.preventDefault();
    let d = Object.fromEntries(new FormData(f));
    put('customers', [...get('customers'), d]);
    render();
    toast('Customer saved');
  };

  f = $('#loanForm');
  if (f) f.onsubmit = e => {
    e.preventDefault();
    let d = Object.fromEntries(new FormData(f));
    d.id = Date.now().toString();
    ['repay', 'deduction', 'count'].forEach(k => d[k] = +d[k]);
    if (d.deduction > d.repay) return toast('Deduction cannot exceed repayment');
    put('loans', [...get('loans'), d]);
    render();
    toast('Loan saved');
  };

  f = $('#payForm');
  if (f) f.onsubmit = e => {
    e.preventDefault();
    let d = Object.fromEntries(new FormData(f));
    let l = get('loans').find(x => x.id === d.loanId);
    d.amount = +d.amount;
    d.customer = l?.customer || 'Unknown';
    put('payments', [...get('payments'), d]);
    render();
    toast('Payment saved');
  };

  f = $('#expenseForm');
  if (f) f.onsubmit = e => {
    e.preventDefault();
    let d = Object.fromEntries(new FormData(f));
    d.amount = +d.amount;
    put('expenses', [...get('expenses'), d]);
    render();
    toast('Expense saved');
  };

  let b = $('#backup');
  if (b) b.onclick = () => download(
    'sk-finance-backup.json',
    JSON.stringify({
      customers: get('customers'),
      loans: get('loans'),
      payments: get('payments'),
      expenses: get('expenses')
    }, null, 2),
    'application/json'
  );

  b = $('#csv');
  if (b) b.onclick = () => download(
    'sk-finance-payments.csv',
    'Date,Customer,Amount,Note\n' +
    get('payments').map(x =>
      [x.date, x.customer, x.amount, x.note]
        .map(v => '"' + String(v || '').replaceAll('"', '""') + '"')
        .join(',')
    ).join('\n'),
    'text/csv'
  );

  b = $('#clear');
  if (b) b.onclick = () => {
    if (confirm('Delete all SK Finance records from this browser?')) {
      ['customers', 'loans', 'payments', 'expenses'].forEach(k =>
        localStorage.removeItem('sk_' + k)
      );
      render();
      toast('Local data cleared');
    }
  };
}

function download(n, s, t) {
  let a = document.createElement('a');
  let u = URL.createObjectURL(new Blob([s], { type: t }));
  a.href = u;
  a.download = n;
  a.click();
  URL.revokeObjectURL(u);
}

render();

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () =>
    navigator.serviceWorker.register('./sw.js').catch(() => {})
  );
}
