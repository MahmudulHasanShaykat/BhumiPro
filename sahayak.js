/* "আমার সমস্যা কী?" সহায়ক ও "ভুল জানান" */
(function(){
var WA='8801827155816',MAIL='mahmudul.hasan.official88@gmail.com';
var TREE=[
 ['জমি কিনব বা বিক্রি করব',[['বায়না করব','bayna-chukti.html'],['দলিল রেজিস্ট্রি','dolil-registration.html'],['রেজিস্ট্রির খরচ','dolil-fee-calculator.html'],['ফ্ল্যাট বা প্লট কিনব','flat-plot-kena.html'],['প্রতারণা থেকে বাঁচব','protarona-v2.html'],['বিক্রির কর','jomi-bikri-kor.html'],['বাড়ি বানানোর অনুমোদন','bari-nirman-onumodon.html']]],
 ['কাগজ, খতিয়ান বা রেকর্ড',[['পর্চা তুলব','porcha-tola.html'],['নামজারি করব','namjari-online.html'],['নামজারি বাতিল হয়েছে','namjari-batil.html'],['রেকর্ডে ভুল','bhul-record-songshodhon.html'],['চরের জমির জরিপ','diara-jorip.html'],['দলিল হারিয়েছে','harano-dolil.html'],['জাল দলিল','jal-dolil.html']]],
 ['ওয়ারিশ বা পরিবারের সম্পত্তি',[['কে কত অংশ পাবে','warish-share-v5.html'],['ওয়ারিশ সনদ','warish-sonod.html'],['বণ্টন বা হেবা','bonton-heba.html'],['উইল বা নাবালকের সম্পত্তি','wosiyot-v2.html'],['নারীর অধিকার','narir-odhikar.html']]],
 ['দখল, বিরোধ বা মামলা',[['জমি বেদখল','dokhol-bedokhol.html'],['রাস্তা বন্ধ','rasta-v2.html'],['মামলার খোঁজ ও খরচ','mamla-khoj.html'],['ঘুষ বা হয়রানি','obhijog-v2.html'],['বিনামূল্যে আইনি সহায়তা','aini-sohayota.html']]],
 ['খাজনা বা কর',[['অনলাইনে খাজনা দেব','khajna-payment.html'],['কর হিসাব','bhumi-khajna.html'],['মওকুফ ও বকেয়া','kor_2.html']]]
];
var css=document.createElement('style');
css.textContent='.sh-bar{position:fixed;left:12px;bottom:calc(12px + env(safe-area-inset-bottom,0px));z-index:900;display:flex;gap:8px;flex-wrap:wrap}'
+'.sh-btn{font:inherit;font-size:14px;font-weight:700;min-height:44px;padding:8px 14px;border-radius:999px;border:1px solid #d99a00;background:#ffd97a;color:#12223a;cursor:pointer}'
+'.sh-back{position:fixed;inset:0;z-index:1000;background:rgba(0,0,0,.6);display:flex;align-items:flex-end;justify-content:center}'
+'.sh-box{box-sizing:border-box;width:100%;max-width:440px;max-height:85vh;overflow:auto;background:#0f1c34;color:#fff;border-radius:20px 20px 0 0;padding:18px}'
+'.sh-box h3{margin:0 0 10px;font-size:18px}'
+'.sh-item{display:block;box-sizing:border-box;width:100%;margin-top:8px;min-height:48px;padding:12px;border-radius:12px;border:1px solid rgba(255,255,255,.2);background:rgba(255,255,255,.07);color:#fff;font:inherit;font-weight:600;text-align:left;text-decoration:none;cursor:pointer}'
+'.sh-box textarea{box-sizing:border-box;width:100%;min-height:110px;margin-top:8px;padding:10px;border-radius:12px;font:inherit}';
document.head.appendChild(css);
function el(tag,cls,text,p){var e=document.createElement(tag);if(cls)e.className=cls;if(text)e.textContent=text;p.appendChild(e);return e}
var back;
function close(){if(back){back.remove();back=null}}
function sheet(title){close();back=el('div','sh-back','',document.body);back.onclick=function(e){if(e.target===back)close()};
  var box=el('div','sh-box','',back);box.setAttribute('role','dialog');box.setAttribute('aria-label',title);el('h3','',title,box);return box}
function btn(box,text,fn){var b=el('button','sh-item',text,box);b.type='button';b.onclick=fn;return b}
function link(box,text,url){var a=el('a','sh-item',text,box);a.href=url;return a}
function start(){var box=sheet('আপনার সমস্যা কী নিয়ে?');
  TREE.forEach(function(t){btn(box,t[0],function(){var b=sheet(t[0]);t[1].forEach(function(x){link(b,x[0],x[1])});btn(b,'← পেছনে',start)})});
  btn(box,'বন্ধ করুন',close)}
function report(){var box=sheet('ভুল জানান');
  el('div','','কোন page বা জায়গায় কী ভুল দেখলেন, লিখুন। জাতীয় পরিচয়পত্র বা ব্যক্তিগত কাগজের তথ্য দেবেন না।',box);
  var t=el('textarea','','',box);t.setAttribute('aria-label','ভুলের বিবরণ');
  function msg(){var v=t.value.trim();if(!v){t.focus();t.placeholder='আগে ভুলটা লিখুন';return null}return encodeURIComponent('ভূমি সহায়ক — ভুল রিপোর্ট\n'+v)}
  btn(box,'WhatsApp-এ পাঠান',function(){var m=msg();if(m)window.open('https://wa.me/'+WA+'?text='+m,'_blank','noopener')});
  btn(box,'ইমেইলে পাঠান',function(){var m=msg();if(m)location.href='mailto:'+MAIL+'?subject='+encodeURIComponent('ভুল রিপোর্ট')+'&body='+m});
  btn(box,'বন্ধ করুন',close)}
var bar=el('div','sh-bar','',document.body);
[['আমার সমস্যা কী?',start],['ভুল জানান',report]].forEach(function(x){var b=el('button','sh-btn',x[0],bar);b.type='button';b.onclick=x[1]});
document.addEventListener('keydown',function(e){if(e.key==='Escape')close()});
})();
