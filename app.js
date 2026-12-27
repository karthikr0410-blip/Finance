const $ = s => document.querySelector(s);
let page = 'dashboard', tamil = false;

const get = k => {
  try {
    return JSON.parse(localStorage.getItem('sk_' + k) || '[]');
  } catch (error) {
    console.error('Storage error:', k, error);
    return [];
  }
};

const put = (k, v) =>
  localStorage.setItem('sk_' + k, JSON.stringify(v));

const money = n =>
  '₹' + Number(n || 0).toLocaleString('en-IN', {
    maximumFractionDigits: 2
  });

if (!$('#today') || !$('#content') || !$('#nav') || !$('#lang')) {
  document.body.innerHTML =
    '<h2>SK Finance: HTML element missing. Check index.html.</h2>';
  throw new Error('Required HTML element missing');
}

$('#today').textContent = new Date().toLocaleDateString('en-IN', {
  day: '2-digit',
  month: 'short',
  year: 'numeric'
});
