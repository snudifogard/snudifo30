/* SNUDI-FO 30 V3.18 — bouton horizontal de l’accueil.
   Lecture publique autonome : les actualités, le calendrier et le bandeau restent inchangés. */
(() => {
  'use strict';
  const CONFIG_URL = './content/home-button.json';
  const APP_PAGES = new Set(['accueil','actualites','calendrier','outils','contact','adhesion','accompagnement','affichages','fiches','dossiers','modeles','menu']);
  const DEFAULT = Object.freeze({visible:false,text:'Information importante',url:'',background:'#C60020',color:'#FFFFFF'});
  let current = DEFAULT;
  let scheduled = false;

  function validColor(value, fallback) {
    return typeof value === 'string' && /^#[0-9a-f]{6}$/i.test(value) ? value : fallback;
  }
  function validTarget(value) {
    if(typeof value !== 'string') return null;
    const text = value.trim();
    const page = /^app:([a-z-]+)$/.exec(text);
    if(page) return APP_PAGES.has(page[1]) ? {type:'app',page:page[1]} : null;
    if(text.startsWith('./') && !/[\\\u0000-\u001f]/.test(text)) {
      try {
        const url = new URL(text, location.href);
        if(url.origin === location.origin && url.protocol === 'https:') return {type:'local',url:url.href};
      } catch(_) {}
      return null;
    }
    try {
      const url = new URL(text);
      if(url.protocol === 'https:' && url.username === '' && url.password === '') return {type:'external',url:url.href};
    } catch(_) {}
    return null;
  }
  function normalized(payload) {
    if(!payload || typeof payload !== 'object' || Array.isArray(payload)) return DEFAULT;
    const text = typeof payload.text === 'string' ? payload.text.trim().slice(0,140) : '';
    const target = validTarget(payload.url);
    return {
      visible: payload.visible === true && text.length > 0 && !!target,
      text: text || DEFAULT.text,
      url: target ? payload.url.trim() : '',
      target,
      background: validColor(payload.background,DEFAULT.background),
      color: validColor(payload.color,DEFAULT.color)
    };
  }
  function mount() {
    const app = document.getElementById('app');
    if(!app) return;
    const heads = app.querySelectorAll('.section-head h2');
    const quickHeader = [...heads].find(h => h.textContent.trim() === 'Accès rapides');
    const quickSection = quickHeader?.closest('section');
    if(!quickSection) return;
    const existing = app.querySelector('#snudi-home-button');
    if(!current.visible) { if(existing) existing.remove(); return; }
    if(existing && existing.dataset.url === current.url && existing.dataset.text === current.text && existing.dataset.bg === current.background && existing.dataset.fg === current.color) return;
    if(existing) existing.remove();
    const section = document.createElement('section');
    section.id = 'snudi-home-button';
    section.className = 'snudi-home-button-section';
    section.dataset.url = current.url;
    section.dataset.text = current.text;
    section.dataset.bg = current.background;
    section.dataset.fg = current.color;
    section.setAttribute('aria-label','Information mise en avant par le SNUDI-FO 30');
    let action;
    if(current.target.type === 'app') {
      action = document.createElement('button');
      action.type = 'button';
      action.setAttribute('data-action','nav');
      action.dataset.page = current.target.page;
    } else {
      action = document.createElement('a');
      action.href = current.target.url;
      if(current.target.type === 'external') {
        action.target = '_blank';
        action.rel = 'noopener noreferrer';
      }
    }
    action.className = 'snudi-home-button';
    action.style.backgroundColor = current.background;
    action.style.color = current.color;
    const label = document.createElement('span');
    label.textContent = current.text;
    const arrow = document.createElement('span');
    arrow.className = 'snudi-home-button-arrow';
    arrow.textContent = '↗';
    arrow.setAttribute('aria-hidden','true');
    action.append(label,arrow);
    section.append(action);
    quickSection.before(section);
  }
  function scheduleMount() {
    if(scheduled) return;
    scheduled = true;
    queueMicrotask(() => {scheduled=false;mount();});
  }
  async function refresh() {
    try {
      let res;
      try {
        res = await fetch(CONFIG_URL + '?_=' + Date.now(),{cache:'no-store'});
      } catch(_) {
        // Hors ligne, la version précachée du fichier peut encore être disponible.
        res = await fetch(CONFIG_URL);
      }
      if(res.status === 404) current = DEFAULT;
      else if(!res.ok) throw Error(`HTTP ${res.status}`);
      else current = normalized(await res.json());
      scheduleMount();
    } catch (error) {
      // En cas d'erreur réseau, conserver la dernière configuration fiable.
      console.warn('SNUDI-FO 30 : bouton d’accueil indisponible', error);
    }
  }
  function init() {
    const app = document.getElementById('app');
    if(!app) return;
    new MutationObserver(scheduleMount).observe(app,{childList:true,subtree:true});
    document.addEventListener('click',e=>{
      const action=e.target.closest?.('[data-action="refresh-content"]');
      if(action) refresh();
    },true);
    scheduleMount();
    refresh();
  }
  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded',init,{once:true});
  else init();
})();
