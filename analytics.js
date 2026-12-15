(() => {
  const id = 'G-Y1WVHMSXFV';
  const key = 'h4l_analytics';
  const lifetime = 180 * 86400;
  const panel = document.getElementById('cookies');
  const settings = document.getElementById('cookie-settings');
  const choice = () => document.cookie.match(/(?:^|; )h4l_analytics=(yes|no)(?:;|$)/)?.[1];
  let active = false;
  let usedCalculator = false;
  function tag() { window.dataLayer.push(arguments); }

  function start() {
    if (active || choice() !== 'yes') return;
    active = true;
    window.dataLayer = window.dataLayer || [];
    tag('consent','default',{analytics_storage:'granted',ad_storage:'denied',
      ad_user_data:'denied',ad_personalization:'denied'});
    tag('js',new Date());
    // Preserve marketing attribution without collecting arbitrary URL parameters.
    const page = new URL(location.pathname, location.origin);
    const query = new URLSearchParams(location.search);
    for (const name of ['utm_source','utm_medium','utm_campaign','utm_content','utm_term']) {
      const value = query.get(name);
      if (value && /^[a-z0-9 _.-]{1,90}$/i.test(value)) page.searchParams.set(name,value);
    }
    tag('config',id,{allow_google_signals:false,allow_ad_personalization_signals:false,
      cookie_expires:lifetime,cookie_update:false,page_location:page.href,
      page_referrer:document.referrer ? new URL(document.referrer).origin : ''});
    const script = document.createElement('script');
    script.async = true;
    script.src = 'https://www.googletagmanager.com/gtag/js?id=' + id;
    document.head.append(script);
  }

  function stop() {
    window['ga-disable-' + id] = true;
    for (const name of ['_ga','_ga_' + id.slice(2)]) {
      for (const domain of ['', '; Domain=home4letting.com']) {
        document.cookie = name + '=; Max-Age=0; Path=/' + domain;
      }
    }
    if (active) location.reload();
  }
  function decide(value) {
    document.cookie = key + '=' + value + '; Path=/; Max-Age=' + lifetime + '; Secure; SameSite=Lax';
    panel.hidden = true;
    if (value === 'yes') {
      window['ga-disable-' + id] = false;
      start();
    } else stop();
  }
  settings.hidden = false;
  settings.onclick = () => {
    panel.hidden = false;
    panel.querySelector('summary').focus();
  };
  document.getElementById('cookie-no').onclick = () => decide('no');
  document.getElementById('cookie-yes').onclick = () => decide('yes');
  function sync() {
    panel.hidden = !!choice();
    if (active && choice() !== 'yes') stop();
    else if (!active && choice() === 'yes') start();
  }
  sync();
  window.addEventListener('pageshow',sync);
  document.addEventListener('visibilitychange',()=>{ if (!document.hidden) sync(); });

  function track(name, params = {}) {
    if (active && choice() === 'yes') tag('event',name,params);
  }
  function calculator() {
    if (active && !usedCalculator) {
      usedCalculator = true;
      track('calculator_used');
    }
  }
  document.addEventListener('input',e=>{
    if (e.target.matches('#rent,#slider,#rate')) calculator();
  });
  document.addEventListener('click',e=>{
    const item = e.target.closest('button,a');
    if (!item || item.closest('#cookies')) return;
    if (item.closest('#period')) calculator();
    if (item.matches('.town')) track('map_click',{town:item.textContent.trim()});
    if (item.closest('#projects,#gallery,#pair') || item.id === 'air') track('project_click');
    if (item.protocol === 'tel:') track('phone_click',{section:item.closest('#tenants')?'tenants':'contact'});
    if (item.protocol === 'mailto:') track(item.closest('#tenants')?'repair_email_click':'landlord_email_click');
    if (item.hostname === 'wa.me') track('whatsapp_click',{section:item.id==='localEnquiry'?'map':'contact'});
    if (item.pathname?.endsWith('.pdf')) track('certificate_click',{certificate:item.pathname.includes('cmp')?'CMP':'TPO'});
  },true);
  const milestones = [25,50,75,90];
  window.addEventListener('scroll',()=>{
    if (!active) return;
    const depth = 100 * (scrollY + innerHeight) / document.documentElement.scrollHeight;
    while (milestones.length && depth >= milestones[0]) track('scroll_' + milestones.shift());
  },{passive:true});
})();
