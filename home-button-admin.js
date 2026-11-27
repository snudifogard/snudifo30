/* SNUDI-FO 30 V3.18 — configuration du bouton horizontal.
 * Réutilise l'authentification GitHub déjà établie dans admin.js.
 * Enregistre UNIQUEMENT content/home-button.json (jamais home.json). */
(() => {
 'use strict';
 const PATH='content/home-button.json';
 const DEFAULT={visible:false,text:'Information importante',url:'',background:'#C60020',color:'#FFFFFF'};
 const APP_PAGES=new Set(['accueil','actualites','calendrier','outils','contact','adhesion','accompagnement','affichages','fiches','dossiers','modeles','menu']);
 const $cta=id=>document.getElementById(id);
 let sha='';
 let saved={...DEFAULT};
 let dirty=false;
 let loadedFor='';
 let loading=false;

 function safeColor(value,fallback){return typeof value==='string' && /^#[0-9a-f]{6}$/i.test(value)?value:fallback;}
 function safeRecord(value){if(!value||typeof value!=='object'||Array.isArray(value))return {...DEFAULT};return {
   visible:value.visible===true,
   text:typeof value.text==='string'?value.text.slice(0,140):DEFAULT.text,
   url:typeof value.url==='string'?value.url.slice(0,2048):'',
   background:safeColor(value.background,DEFAULT.background),
   color:safeColor(value.color,DEFAULT.color)
 };}
 function validUrl(value){
   if(!value) return false;
   if(/^app:([a-z-]+)$/.test(value))return APP_PAGES.has(value.slice(4));
   if(value.startsWith('./') && !/[\\\u0000-\u001f]/.test(value)) {
     try {const u=new URL(value,location.href);return u.origin===location.origin && u.protocol==='https:';}catch {return false;}
   }
   try {const u=new URL(value);return u.protocol==='https:'&&!u.username&&!u.password;}catch{return false;}
 }
 function setFeedback(text,err=false){const el=$cta('snudi-cta-feedback');if(!el)return;el.textContent=text;el.style.color=err?'#b00020':'#216c39';}
 function formValue(){return {
   visible:$cta('snudi-cta-visible').checked,
   text:$cta('snudi-cta-text').value.trim(),
   url:$cta('snudi-cta-url').value.trim(),
   background:$cta('snudi-cta-background').value,
   color:$cta('snudi-cta-color').value
 };}
 function paintForm(value){
   const rec=safeRecord(value);
   $cta('snudi-cta-visible').checked=rec.visible;
   $cta('snudi-cta-text').value=rec.text;
   $cta('snudi-cta-url').value=rec.url;
   $cta('snudi-cta-background').value=rec.background;
   $cta('snudi-cta-color').value=rec.color;
   dirty=false;
   updatePreview();
 }
 function updatePreview(){
   const rec=formValue(), preview=$cta('snudi-cta-preview');
   preview.textContent='';
   preview.hidden=false;
   const mock=document.createElement('div');mock.className='snudi-home-button';
   mock.style.backgroundColor=rec.background;mock.style.color=rec.color;
   const span=document.createElement('span');span.textContent=rec.text||'Texte du bouton';
   const arrow=document.createElement('span');arrow.className='snudi-home-button-arrow';arrow.textContent='↗';arrow.setAttribute('aria-hidden','true');
   mock.append(span,arrow);preview.append(mock);
   $cta('snudi-cta-preview-status').textContent=rec.visible?'Ce bouton sera visible sur l’accueil.':'Bouton masqué dans l’application publique.';
   $cta('snudi-cta-save').disabled=loading||!dirty||Boolean(state.busy);
 }
 async function remote(){
   const {response,result}=await api(PATH);
   if(response.status===404)return {record:{...DEFAULT},sha:''};
   if(!response.ok)throw Error(`Impossible de charger le bouton (HTTP ${response.status}) : ${result.message||'vérifie les accès GitHub'}`);
   if(typeof result.content!=='string'||!result.sha)throw Error('Réponse GitHub incomplète.');
   let data;
   try{data=JSON.parse(decode64(result.content));}catch{throw Error('Le fichier home-button.json est invalide.');}
   return {record:safeRecord(data),sha:result.sha};
 }
 async function load(force=false){
   if(!state.token || loading)return;
   const key=`${state.owner}/${state.repo}/${state.branch}`;
   if(!force && loadedFor===key)return;
   if(dirty && !confirm('Les modifications du bouton ne sont pas publiées. Les abandonner ?'))return;
   loading=true;
   $cta('snudi-cta-save').disabled=true;
   setFeedback('Chargement du bouton depuis GitHub…');
   try{
     const fresh=await remote();
     sha=fresh.sha;saved=fresh.record;loadedFor=key;paintForm(saved);setFeedback('Configuration du bouton chargée.');
   }catch(error){setFeedback(error.message,true);}finally{loading=false;updatePreview();}
 }
 async function save(event){
   event.preventDefault();
   if(!state.token){setFeedback('Connecte-toi au dépôt GitHub.',true);return;}
   if(state.busy||loading)return;
   const rec=formValue();
   if(rec.text.length>140){setFeedback('Texte trop long (140 caractères maximum).',true);return;}
   if(rec.visible && !rec.text){setFeedback('Le texte est obligatoire pour afficher le bouton.',true);return;}
   if(rec.visible && !validUrl(rec.url)){setFeedback('Indique un lien HTTPS valide, un chemin ./interne ou app:actualites.',true);return;}
   if(rec.url && !validUrl(rec.url)){setFeedback('Adresse invalide. Utilise https://, ./… ou app:actualites.',true);return;}
   if(!confirm('Publier les réglages du bouton sur GitHub ?'))return;
   loading=true;setBusy(true);setFeedback('Enregistrement sur GitHub…');
   try {
     const live=await remote();
     if(live.sha!==sha)throw Error('La configuration a changé sur GitHub depuis son chargement. Recharge avant de publier.');
     const content=encode64(JSON.stringify(rec,null,2)+'\n');
     const body={message:'SNUDI FO 30 : personnalisation du bouton d’accueil',branch:state.branch,content};
     if(sha)body.sha=sha;
     const {response,result}=await api(PATH,'PUT',body);
     if(!response.ok)throw Error(`Publication impossible (HTTP ${response.status}) : ${result.message||'réessaie plus tard'}`);
     const nextSha=result.content?.sha;
     if(!nextSha)throw Error('Publication envoyée mais réponse GitHub incomplète : recharge les données avant toute nouvelle modification.');
     sha=nextSha;saved={...rec};dirty=false;setFeedback('Bouton publié. Il apparaîtra après le déploiement GitHub Pages et l’actualisation de l’application.');
   } catch(error){setFeedback(error.message,true);} finally {loading=false;setBusy(false);updatePreview();}
 }
 function attach(){
   const home=$cta('homeBannerAdmin');if(!home)return;
   const panel=document.createElement('section');panel.className='snudi-home-button-admin';
   panel.innerHTML=`
     <div class="eyebrow">Page d’accueil · Bouton personnalisable</div>
     <h2>Bouton sous le bandeau</h2>
     <p class="muted">Le bouton apparaît entre l’image du bandeau et les accès rapides. Sa configuration est enregistrée séparément de celle du bandeau.</p>
     <form id="snudi-cta-form" class="home-admin-form">
       <label class="cta-check"><input id="snudi-cta-visible" type="checkbox"> Afficher le bouton sur l’accueil</label>
       <div class="cta-grid">
         <label class="form-control wide">Texte du bouton
           <input id="snudi-cta-text" class="input" maxlength="140" placeholder="Ex. Élections professionnelles : comment voter ?">
         </label>
         <label class="form-control wide">Lien de destination
           <input id="snudi-cta-url" class="input" maxlength="2048" inputmode="url" autocomplete="off" placeholder="https://… ou app:actualites">
           <span class="field-hint">Lien externe HTTPS, page interne (ex. <code>app:actualites</code>, <code>app:contact</code>) ou chemin <code>./installer.html</code>.</span>
         </label>
         <label class="form-control">Couleur du fond
           <input id="snudi-cta-background" class="input" type="color" value="#C60020">
         </label>
         <label class="form-control">Couleur du texte
           <input id="snudi-cta-color" class="input" type="color" value="#FFFFFF">
         </label>
       </div>
       <div class="form-control"><label>Aperçu</label><div id="snudi-cta-preview" class="cta-preview" aria-live="polite"></div><p id="snudi-cta-preview-status" class="field-hint"></p></div>
       <div class="flex-wrap"><button id="snudi-cta-save" class="btn btn-primary" type="submit" disabled>Publier le bouton sur GitHub</button><button id="snudi-cta-undo" class="btn btn-neutral" type="button">Annuler les modifications</button></div>
       <p id="snudi-cta-feedback" class="cta-feedback" role="status" aria-live="polite"></p>
     </form>`;
   home.append(panel);
   const form=$cta('snudi-cta-form');
   form.addEventListener('input',()=>{dirty=true;updatePreview();});
   form.addEventListener('change',()=>{dirty=true;updatePreview();});
   form.addEventListener('submit',save);
   $cta('snudi-cta-undo').addEventListener('click',()=>{paintForm(saved);setFeedback('Modifications locales annulées.');});
   $cta('tabHome').addEventListener('click',()=>{if(state.token)load();});
   $cta('reloadButton').addEventListener('click',()=>{if(state.token && state.view==='home')load(true);});
   $cta('disconnectButton').addEventListener('click',()=>{
     queueMicrotask(()=>{
       if(!state.token){loadedFor='';sha='';saved={...DEFAULT};dirty=false;paintForm(saved);}
     });
   });
   ['tabNews','tabEvents','tabTools'].forEach(id=>$cta(id).addEventListener('click',e=>{
     if(dirty && !confirm('Le bouton d’accueil a des modifications non publiées. Quitter sans publier ?')){e.preventDefault();e.stopImmediatePropagation();}
   },true));
   window.addEventListener('beforeunload',event=>{if(dirty){event.preventDefault();event.returnValue='';}});
   paintForm(DEFAULT);
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',attach,{once:true});else attach();
})();
