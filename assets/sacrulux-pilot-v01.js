/* Local-only test storefront. No checkout, account, personal data, persistence or network requests. */
(() => {
  'use strict';
  const prices = Object.freeze({
    ke: Object.freeze({ label: 'Kenya', currency: 'KSh', zero: 'KSh 0', monthly: 'KSh 500', yearly: 'KSh 4,800', lifetime: 'KSh 9,900' }),
    global: Object.freeze({ label: 'Global', currency: 'USD', zero: 'USD 0', monthly: 'USD 9', yearly: 'USD 79', lifetime: 'USD 179' })
  });
  const labels = Object.freeze({ monthly: 'Monthly', yearly: 'Yearly', lifetime: 'Lifetime' });
  const current = () => {
    const region = document.querySelector('input[name="pilot-region"]:checked')?.value;
    const plan = document.querySelector('input[name="pilot-plan"]:checked')?.value;
    if (!Object.hasOwn(prices, region) || !Object.hasOwn(labels, plan)) return null;
    return { region, plan, name: labels[plan], price: prices[region][plan], zero: prices[region].zero, regionName: prices[region].label };
  };
  const $ = id => document.getElementById(id);
  let reviewed = null;
  const status = msg => { $('pilot-status').textContent = msg; };
  function update() {
    const c = current();
    if (!c) return;
    for (const plan of Object.keys(labels)) {
      document.querySelector('[data-price-for="'+plan+'"]').textContent = prices[c.region][plan];
    }
    $('pilot-summary-region').textContent = c.regionName;
    $('pilot-summary-plan').textContent = c.name;
    $('pilot-summary-price').textContent = c.price;
    $('pilot-summary-zero').textContent = c.zero;
    reviewed = null;
    $('pilot-review-state').hidden = true;
    $('pilot-complete-state').hidden = true;
    $('pilot-download').removeAttribute('href');
    status('Select a plan and review the simulated order.');
  }
  function bringSummary() {
    if (window.matchMedia('(max-width:1023px)').matches) {
      document.querySelector('.pilot-summary').scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth', block:'start' });
    }
  }
  function init() {
    document.querySelectorAll('input[name="pilot-region"],input[name="pilot-plan"]').forEach(el => el.addEventListener('change', update));
    $('pilot-review').addEventListener('click', () => {
      const c=current(); if (!c) return;
      reviewed = c.region+':'+c.plan;
      $('pilot-complete-state').hidden = true;
      $('pilot-download').removeAttribute('href');
      $('pilot-review-state').hidden = false;
      status('Review '+c.name+' for '+c.regionName+' — illustrative '+c.price+', actual charge '+c.zero+'. No purchase or authorization.');
      bringSummary();
    });
    $('pilot-complete').addEventListener('click', () => {
      const c=current(); if (!c || reviewed!==c.region+':'+c.plan) return;
      $('pilot-review-state').hidden = true;
      $('pilot-complete-state').hidden = false;
      const link='assets/sacrulux-pilot-samples/sample-'+c.region+'-'+c.plan+'.zip';
      $('pilot-download').setAttribute('href',link);
      $('pilot-download').setAttribute('download','Sacrulux-TEST-'+c.region+'-'+c.plan+'.zip');
      status('Demo completed. Actual charge '+c.zero+'. Sample package only; no license, payment or account created.');
      bringSummary();
    });
    $('pilot-reset').addEventListener('click', () => {
      document.querySelector('input[name="pilot-plan"][value="lifetime"]').checked = true;
      update();
      document.getElementById('plans').scrollIntoView({behavior:'instant',block:'start'});
    });
    update();
  }
  if (document.readyState==='loading') document.addEventListener('DOMContentLoaded',init,{once:true});
  else init();
})();
