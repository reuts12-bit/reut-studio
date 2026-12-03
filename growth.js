/* In-app browser notice, post-recording call to action, sharing the tool, and optional analytics. */
(()=>{'use strict';
/* ===== Settings to fill in ===== */
const GA_ID='G-E3DGS63Q8M';                                   /* Google Analytics 4 ID, e.g. G-XXXXXXXXXX. Empty = no tracking */
const INSTAGRAM='reutcohen.agili';
const TOOL_URL=location.origin+'/';
/* =============================== */

const $=id=>document.getElementById(id);

/* ---- Analytics (only when GA_ID is set) ---- */
window.track=(name,params={})=>{try{window.gtag?.('event',name,params)}catch{}};
if(GA_ID){
  const s=document.createElement('script');s.async=true;s.src='https://www.googletagmanager.com/gtag/js?id='+GA_ID;document.head.append(s);
  window.dataLayer=window.dataLayer||[];window.gtag=function(){dataLayer.push(arguments)};
  gtag('js',new Date());gtag('config',GA_ID,{anonymize_ip:true});
}
$('camera')?.addEventListener('click',()=>track('camera_open'));
$('record')?.addEventListener('click',()=>track('record_click'));
$('download')?.addEventListener('click',()=>track('video_save'));
$('rehearse')?.addEventListener('click',()=>track('rehearse'));

/* ---- In-app browser notice (Instagram, Facebook, TikTok etc.) ---- */
const ua=navigator.userAgent||'';
const inApp=/Instagram|FBAN|FBAV|FB_IAB|TikTok|musical_ly|BytedanceWebview|Line\//i.test(ua);
if(inApp){
  const ios=/iPhone|iPad|iPod/i.test(ua);
  const bar=$('inAppNotice');
  $('inAppHow').textContent=ios
    ?'לחצי על שלוש הנקודות למעלה ובחרי ״פתיחה בדפדפן החיצוני״, או העתיקי את הקישור ופתחי ב־Safari.'
    :'לחצי על שלוש הנקודות למעלה ובחרי ״פתיחה ב־Chrome״, או העתיקי את הקישור ופתחי בדפדפן.';
  bar.hidden=false;
  $('inAppCopy').onclick=async()=>{
    try{await navigator.clipboard.writeText(TOOL_URL);$('inAppCopy').textContent='✓ הקישור הועתק'}
    catch{$('inAppCopy').textContent=TOOL_URL}
  };
  $('inAppClose').onclick=()=>bar.hidden=true;
  track('in_app_browser',{app:(ua.match(/Instagram|FBAN|FBAV|TikTok|musical_ly|Line/i)||['other'])[0]});
}

/* ---- After recording: tag + share the tool ---- */
$('igLink').href='https://www.instagram.com/'+INSTAGRAM+'/';
$('igHandle').textContent='@'+INSTAGRAM;
$('igLink').addEventListener('click',()=>track('instagram_click'));
$('shareTool').onclick=async()=>{
  const data={title:'Reut Studio',text:'סטודיו וידאו חינמי בטלפון: טלפרומפטר, ריטוש עדין וצילום לרילס. ',url:TOOL_URL};
  track('share_tool');
  try{
    if(navigator.share){await navigator.share(data);return}
    await navigator.clipboard.writeText(TOOL_URL);$('shareTool').textContent='✓ הקישור הועתק';
  }catch{}
};
})();
