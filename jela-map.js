(function(){
var jl=document.getElementById('jl'),uz=document.getElementById('uz'),go=document.getElementById('go'),bv=document.getElementById('bv');
if(!jl||!uz||!go)return;
var home;var box=document.createElement('div');box.id='jmap';var css=document.createElement('style');css.textContent='.jbox{grid-template-columns:1fr}.jbox .jr{justify-content:flex-start}'
+'#jgps{margin:16px 20px 0;min-height:48px}#jmsg{margin:6px 20px 0}#jmsg:empty{display:none}'
+'#jgps,#jmap button{font:inherit;font-weight:600;border:1px solid var(--line,#dbe3ee);border-radius:10px;background:var(--surface,#fff);color:var(--ink,#12223a);cursor:pointer;min-height:44px;padding:8px 14px}'
+'#jgps{background:var(--gold,#d99a00);border-color:var(--gold,#d99a00);color:#12223a}'
+'#jmap input{border:1px solid var(--line,#dbe3ee);border-radius:10px;background:var(--surface,#fff);color:var(--ink,#12223a);min-height:48px}'
+'#jmap>a{display:block;margin:10px 0;text-decoration:underline}'
+'#jmap{grid-column:1/-1;padding:20px;min-width:0}'
+'#jmap svg{display:block;width:100%;max-height:80vh;-webkit-user-select:none;user-select:none;-webkit-tap-highlight-color:transparent}'
+'#jmap path{vector-effect:non-scaling-stroke;transition:filter .15s;outline:0;-webkit-tap-highlight-color:transparent}@media(hover:hover){#jmap path:hover{filter:brightness(1.2)}}'
+'#jmap button{width:auto;margin:0}'
+'#jmap.jm-full{position:fixed;inset:0;z-index:2147483000;display:flex;flex-direction:column;gap:6px;overflow:hidden;padding:10px;background:var(--surface,#fff);color:var(--ink,#12223a)}'
+'#jmap.jm-full svg{flex:1 1 0;min-height:0;height:0;max-height:none}#jmap.jm-full>*{flex:0 0 auto}#jmap.jm-full>svg{flex:1 1 0}#jmap.jm-full>h4,#jmap.jm-full>details,#jmap.jm-full>small{display:none}#jmap.jm-full>p{margin:0;max-height:22vh;overflow:auto}';document.head.appendChild(css);jl.closest('.jbox')?jl.closest('.jbox').appendChild(box):jl.closest('.jf').appendChild(box);
var NS='http://www.w3.org/2000/svg',data,cur,NM=null,want=null;
var names=fetch('map-names.json').then(function(r){return r.json()}).then(function(j){NM=j}).catch(function(){NM=null});
function nm(z,u){var x=NM&&NM.n[cur]&&(NM.n[cur].u[z]||{})[u];return x?x[0]:u}
function inside(p,r){var c=false;for(var i=0,j=r.length-1;i<r.length;j=i++){var a=r[i],b=r[j];if((a[1]>p[1])!==(b[1]>p[1])&&p[0]<(b[0]-a[0])*(p[1]-a[1])/(b[1]-a[1])+a[0])c=!c}return c}
function norm(s){return String(s).toLowerCase().replace(/upazila|thana|[^a-z]/g,'')}
function el(t,a,p){var e=document.createElementNS(NS,t);for(var k in a)e.setAttribute(k,a[k]);if(p)p.appendChild(e);return e}
function add(t,txt,p){var e=document.createElement(t);e.textContent=txt;p.appendChild(e);return e}
function bn(name){var x=NM&&NM.n[cur]&&NM.n[cur].z[name];if(x)return x;var o=[].find.call(uz.options,function(o){return norm(o.value)===norm(name)});return o?o.textContent:name}
function big(on){if(on){home=box.parentNode;document.body.appendChild(box)}else if(home)home.appendChild(box);box.classList.toggle('jm-full',on);document.body.style.overflow=on?'hidden':''}
function draw(){
  if(box.classList.contains('jm-full'))big(false);box.textContent='';
  var x0=180,x1=-180,y0=90,y1=-90;
  data.forEach(function(u){u[2].forEach(function(r){r.forEach(function(p){x0=Math.min(x0,p[0]);x1=Math.max(x1,p[0]);y0=Math.min(y0,p[1]);y1=Math.max(y1,p[1])})})});
  var k=Math.cos((y0+y1)/2*Math.PI/180),s=1000/((x1-x0)*k),h=(y1-y0)*s;
  function X(x){return (x-x0)*k*s}function Y(y){return (y1-y)*s}
  add('h4',jl.value+' জেলার মানচিত্র',box);
  var q=add('input','',box);q.type='search';q.placeholder='ইউনিয়নের নাম লিখুন';q.setAttribute('aria-label','ইউনিয়ন খুঁজুন');q.style.cssText='width:100%;box-sizing:border-box;padding:10px;font:inherit';
  var SR=window.SpeechRecognition||window.webkitSpeechRecognition;
  if(SR){var mic=add('button','বলে খুঁজুন',box);mic.type='button';mic.onclick=function(){var r=new SR();r.lang='bn-BD';mic.textContent='শুনছি…';r.onresult=function(e){q.value=e.results[0][0].transcript.replace(/ইউনিয়ন|[।.]/g,'').trim();q.dispatchEvent(new Event('input'))};r.onerror=function(){info.textContent='কথা বোঝা যায়নি। মাইকের অনুমতি দেখুন বা নাম লিখুন।'};r.onend=function(){mic.textContent='বলে খুঁজুন'};r.start()}}
  var tool=add('a','স্যাটেলাইট ম্যাপে জমি মাপুন',box);tool.href='jomi-map.html';
  var bar=add('div','',box);bar.style.cssText='display:flex;gap:6px;flex-wrap:wrap;margin:6px 0';
  var svg=el('svg',{viewBox:'0 0 1000 '+h,width:'100%',role:'img','aria-label':jl.value+' জেলার উপজেলা ও ইউনিয়ন মানচিত্র'},box);
  var info=add('p','ইউনিয়নের নাম দেখতে মানচিত্রে চাপ দিন।',box),groups={},items=[],upb={},names2,view,moved,picked;
  var focused=false,anim,still=matchMedia('(prefers-reduced-motion: reduce)').matches,full=[0,0,1000,h],ul=el('g',{'pointer-events':'none'});
  function bbox(rs){var b=[1e9,1e9,-1e9,-1e9];rs.forEach(function(r){r.forEach(function(p){var x=X(p[0]),y=Y(p[1]);b=[Math.min(b[0],x),Math.min(b[1],y),Math.max(b[2],x),Math.max(b[3],y)]})});return b}
  function setView(v){var w=Math.max(90,Math.min(1000,v[2])),k2=w/v[2],vh=v[3]*k2;view=[Math.max(0,Math.min(v[0],1000-w)),Math.max(0,Math.min(v[1],h-vh)),w,vh];if(w>=999)view=full.slice();svg.setAttribute('viewBox',view.join(' '));svg.style.touchAction=w<999?'none':'pan-y';labelsNow()}
  function labelsNow(){var f=view[2]/1000,g=Math.pow(f,.55),all=f<.5;
    if(all&&!ul.parentNode)names.forEach(unionText),svg.appendChild(ul),base('none');
    if(!all&&!focused&&ul.parentNode)ul.remove(),ul.textContent='',base('');
    var shown=[];svg.querySelectorAll('text').forEach(function(t){t.setAttribute('font-size',t.dataset.s*g);t.setAttribute('stroke-width',6*g);t.style.visibility='';if(t.style.display==='none')return;
      var b=t.getBBox();if(shown.some(function(o){return b.x<o.x+o.width&&o.x<b.x+b.width&&b.y<o.y+o.height*.8&&o.y<b.y+b.height*.8}))t.style.visibility='hidden';else shown.push(b)})}
  function unionText(z){groups[z].forEach(function(u){var b=bbox(u[2]);text((b[0]+b[2])/2,(b[1]+b[3])/2,nm(z,u[1]),24,ul)})}
  function glide(to){cancelAnimationFrame(anim);if(still||!view){setView(to);return}var from=view.slice(),t0=performance.now();
    (function step(t){var k=Math.min(1,Math.max(0,(t-t0)/450)),e=1-Math.pow(1-k,3);setView(from.map(function(v,i){return v+(to[i]-v)*e}));if(k<1)anim=requestAnimationFrame(step)})(t0)}
  function zoom(f,cx,cy,smooth){cx=cx===undefined?view[0]+view[2]/2:cx;cy=cy===undefined?view[1]+view[3]/2:cy;var w=Math.max(90,Math.min(1000,view[2]*f)),g=w/view[2];(smooth?glide:setView)([cx-(cx-view[0])*g,cy-(cy-view[1])*g,w,view[3]*g])}
  function fit(b){var w=Math.max(b[2]-b[0],(b[3]-b[1])*1000/h)*1.1,vh=w*h/1000;glide([(b[0]+b[2]-w)/2,(b[1]+b[3]-vh)/2,w,vh])}
  function text(x,y,t,size,p){var e=el('text',{x:x,y:y,'text-anchor':'middle','font-weight':700,fill:'#fff',stroke:'#000','paint-order':'stroke','pointer-events':'none'},p);e.dataset.s=size;e.textContent=t}
  function base(v){svg.querySelectorAll('svg>text').forEach(function(t){t.style.display=v})}
  function focus(z){focused=true;base('none');ul.textContent='';unionText(z);svg.appendChild(ul);fit(upb[z])}
  function mark(it){if(picked)picked.path.setAttribute('stroke-width',1),picked.path.setAttribute('stroke','#fff');picked=it;it.path.setAttribute('stroke','#000');it.path.setAttribute('stroke-width',3);if(!still&&it.path.animate)it.path.animate([{strokeWidth:'9px'},{strokeWidth:'3px'}],{duration:450,easing:'ease-out'});it.path.parentNode.insertBefore(it.path,ul.parentNode?ul:svg.querySelector('text'));}
  function pick(it){mark(it);info.textContent='ইউনিয়ন: '+nm(it.z,it.u[1])+((((NM&&NM.n[cur]&&NM.n[cur].u[it.z])||{})[it.u[1]]||[])[2]?' (আনুমানিক বানান: '+it.u[1]+')':'')+' | উপজেলা: '+bn(it.z)+' ';var a=add('a','ভূমি অফিস ম্যাপে খুঁজুন',info);a.href='https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(it.u[1]+' Union Land Office, '+it.z+', Bangladesh');a.target='_blank';a.rel='noopener';var x=NM&&NM.n[cur]&&(NM.n[cur].u[it.z]||{})[it.u[1]];if(x&&x[1]){add('span',' | ',info);var w=add('a','সরকারি পোর্টাল',info);w.href='https://'+x[1]+'/';w.target='_blank';w.rel='noopener'}
    var sh=add('button','লিংক শেয়ার',info);sh.type='button';sh.onclick=function(){var url=location.origin+location.pathname+'?map='+cur+'&u='+encodeURIComponent(it.z+'|'+it.u[1])+'#jela';if(navigator.share)navigator.share({url:url}).catch(function(){});else if(navigator.clipboard)navigator.clipboard.writeText(url).then(function(){sh.textContent='লিংক কপি হয়েছে'},function(){prompt('লিংক',url)});else prompt('লিংক',url)};
    var lk=add('div','এই এলাকার কাজ: ',info);[['নামজারি','namjari-online.html'],['খাজনা','khajna-payment.html'],['পর্চা','porcha-tola.html'],['জমি মাপুন','jomi-map.html']].forEach(function(g){var l=add('a',g[0],lk);l.href=g[1];l.style.marginRight='12px'});
    var er=add('a','নাম বা ম্যাপে ভুল? জানান',lk);er.target='_blank';er.rel='noopener';er.href='https://wa.me/8801827155816?text='+encodeURIComponent('ম্যাপে ভুল জানাচ্ছি\nজেলা: '+jl.value+'\nউপজেলা: '+bn(it.z)+'\nইউনিয়ন: '+nm(it.z,it.u[1])+' ('+it.u[1]+')\nসঠিক তথ্য: ');
    var b=add('button','শুধু এই উপজেলা দেখুন',info);b.type='button';b.onclick=function(){focus(it.z)}}
  data.forEach(function(u){(groups[u[0]]=groups[u[0]]||[]).push(u)});
  var names=Object.keys(groups).sort(),labels=[];
  names.forEach(function(z,i){
    var hue=Math.round(i*137.5)%360,sx=0,sy=0,n=0;
    var sel=norm(uz.value)===norm(z);
    groups[z].forEach(function(u){
      var d=u[2].map(function(r){return 'M'+r.map(function(p){sx+=X(p[0]);sy+=Y(p[1]);n++;return X(p[0]).toFixed(1)+' '+Y(p[1]).toFixed(1)}).join('L')+'Z'}).join('');
      var path=el('path',{d:d,fill:'hsl('+hue+' 40% '+(sel?62:45)+'%)',stroke:'#fff','stroke-width':1.5},svg);
      el('title',{},path).textContent=nm(z,u[1]);
      var it={u:u,z:z,path:path};items.push(it);path.addEventListener('click',function(){if(!moved)pick(it)});
    });
    var b=[1e9,-1e9];groups[z].forEach(function(u){u[2].forEach(function(r){r.forEach(function(p){b[0]=Math.min(b[0],X(p[0]));b[1]=Math.max(b[1],X(p[0]))})})});
    if(sel||b[1]-b[0]>90)labels.push([sx/n,sy/n,bn(z)]);
  });
  labels.forEach(function(l){text(l[0],l[1],l[2],40,svg)});
  names.forEach(function(z){upb[z]=bbox([].concat.apply([],groups[z].map(function(u){return u[2]})))});
  function btn(t,label,fn){var b=add('button',t,bar);b.type='button';b.setAttribute('aria-label',label);b.style.cssText='width:auto;flex:1;padding:8px';b.onclick=fn}
  btn('+','বড় করুন',function(){zoom(.6,undefined,undefined,true)});btn('−','ছোট করুন',function(){zoom(1.6,undefined,undefined,true)});
  btn('পুরো জেলা','পুরো জেলা দেখুন',function(){focused=false;ul.remove();ul.textContent='';base('');glide(full)});
  btn('ফুল স্ক্রিন','মানচিত্র পুরো পর্দায় দেখুন বা বন্ধ করুন',function(){var on=!box.classList.contains('jm-full');big(on);this.textContent=on?'বন্ধ করুন':'ফুল স্ক্রিন';setView(view)});
  svg.addEventListener('dblclick',function(e){var c=at(e.clientX,e.clientY);zoom(.5,c[0],c[1],true)});
  if(!still&&svg.animate)items.forEach(function(i,n){i.path.animate([{opacity:0},{opacity:1}],{duration:300,delay:Math.min(n*6,700),fill:'backwards'})});
  btn('ছবি সেভ','মানচিত্র ছবি হিসেবে সেভ করুন',function(){
    var c=svg.cloneNode(true);c.setAttribute('xmlns',NS);c.setAttribute('width',view[2]*2);c.setAttribute('height',view[3]*2);
    var im=new Image();im.onload=function(){var cv=document.createElement('canvas');cv.width=view[2]<300?1200:2000;cv.height=cv.width*view[3]/view[2];var g=cv.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,cv.width,cv.height);g.drawImage(im,0,0,cv.width,cv.height);var a=document.createElement('a');a.download='map-'+cur+'.png';a.href=cv.toDataURL('image/png');a.click()};
    im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(new XMLSerializer().serializeToString(c))});
  q.addEventListener('input',function(){var v=q.value.trim().toLowerCase().normalize('NFC');if(v.length<2)return;function k(i){return [i.u[1].toLowerCase(),nm(i.z,i.u[1]).normalize('NFC')]}var it=items.filter(function(i){return k(i).indexOf(v)>-1})[0]||items.filter(function(i){return k(i).join(' ').indexOf(v)>-1})[0];if(it){pick(it);focus(it.z)}else info.textContent='এই নামে কোনো ইউনিয়ন পাওয়া যায়নি।'});
  var pts={};
  function at(x,y){var r=svg.getBoundingClientRect();return [view[0]+(x-r.left)/r.width*view[2],view[1]+(y-r.top)/r.height*view[3]]}
  svg.addEventListener('pointerdown',function(e){cancelAnimationFrame(anim);if(e.isPrimary){pts={};moved=false}pts[e.pointerId]=[e.clientX,e.clientY]});
  svg.addEventListener('pointermove',function(e){var o=pts[e.pointerId];if(!o)return;var n=[e.clientX,e.clientY],ids=Object.keys(pts);
    if(ids.length===2){var m=pts[ids[0]==e.pointerId?ids[1]:ids[0]],d0=Math.hypot(o[0]-m[0],o[1]-m[1]),d1=Math.hypot(n[0]-m[0],n[1]-m[1]),c=at((n[0]+m[0])/2,(n[1]+m[1])/2);moved=true;if(d1)zoom(d0/d1,c[0],c[1])}
    else{if(!moved&&Math.hypot(n[0]-o[0],n[1]-o[1])<6)return;moved=true;var r=svg.getBoundingClientRect();setView([view[0]-(n[0]-o[0])/r.width*view[2],view[1]-(n[1]-o[1])/r.height*view[3],view[2],view[3]])}
    pts[e.pointerId]=n});
  ['pointerup','pointercancel','pointerleave'].forEach(function(t){svg.addEventListener(t,function(e){delete pts[e.pointerId]})});
  setView(full);var sel=names.filter(function(z){return norm(z)===norm(uz.value)})[0];if(sel)focus(sel);
  if(want){var w=items.filter(function(i){return i.z+'|'+i.u[1]===want})[0];want=null;if(w){focus(w.z);pick(w);box.scrollIntoView()}}
  names.forEach(function(z,i){
    var d=add('details','',box);if(norm(uz.value)===norm(z))d.open=true;
    var sm=add('summary',bn(z)+' ('+groups[z].length+')',d);sm.style.borderLeft='10px solid hsl('+Math.round(i*137.5)%360+' 55% 45%)';sm.style.paddingLeft='8px';
    add('p',groups[z].map(function(u){return nm(z,u[1])}).sort().join(', '),d);
  });
  add('small','সীমানা: geoBoundaries (আনুমানিক, আইনি সীমানা নয়)',box);
}
function load(){
  setTimeout(function(){
    var f=window.BP_SLUG&&window.BP_SLUG[jl.value];if(!f)return;
    if(f===cur){if(data&&want)draw();return}
    cur=f;data=null;box.textContent='মানচিত্র আসছে…';
    fetch('map-'+f+'.json').then(function(r){if(!r.ok)throw 0;return r.json()}).then(function(j){return names.then(function(){if(cur===f){data=j;draw()}})})
    .catch(function(){if(cur===f)cur=null,box.textContent='এই জেলার মানচিত্র লোড করা যায়নি।'});
  },0);
}
[bv,jl].forEach(function(e){e&&e.addEventListener('change',load)});
go.addEventListener('click',load);
uz.addEventListener('change',function(){if(data)draw()});
function open_(slug){var S=window.BP_SLUG,n=Object.keys(S).filter(function(k){return S[k]===slug})[0];if(!n)return false;
  [].some.call(bv.options,function(o){bv.value=o.value;bv.dispatchEvent(new Event('change'));return [].some.call(jl.options,function(x){return x.value===n})});
  jl.value=n;jl.dispatchEvent(new Event('change'));return true}
var gps=document.createElement('button'),msg=document.createElement('p');gps.type='button';gps.textContent='আমি কোন ইউনিয়নে আছি';msg.setAttribute('role','status');gps.id='jgps';msg.id='jmsg';box.before(gps,msg);
gps.onclick=function(){
  if(!navigator.geolocation){msg.textContent='এই ব্রাউজারে লোকেশন পাওয়া যায় না।';return}
  msg.textContent='লোকেশন খোঁজা হচ্ছে…';
  navigator.geolocation.getCurrentPosition(function(pos){var p=[pos.coords.longitude,pos.coords.latitude];
    names.then(function(){var c=NM?Object.keys(NM.box).filter(function(k){var b=NM.box[k];return p[0]>=b[0]&&p[0]<=b[2]&&p[1]>=b[1]&&p[1]<=b[3]}):[];
      return Promise.all(c.map(function(k){return fetch('map-'+k+'.json').then(function(r){return r.json()}).then(function(j){var h=j.filter(function(u){return u[2].some(function(r){return inside(p,r)})})[0];return h&&[k,h]})}))})
    .then(function(a){var f=a.filter(Boolean)[0];if(!f){msg.textContent='আপনার অবস্থান কোনো ইউনিয়নের ভেতরে পাওয়া যায়নি।';return}
      want=f[1][0]+'|'+f[1][1];msg.textContent='আনুমানিক অবস্থান অনুযায়ী দেখানো হলো।';open_(f[0])})
    .catch(function(){msg.textContent='মানচিত্র লোড করা যায়নি।'})},
  function(){msg.textContent='লোকেশন পাওয়া যায়নি। ব্রাউজারে অনুমতি দিন।'},{enableHighAccuracy:true,timeout:15000})};
var P=new URLSearchParams(location.search);want=P.get('u');
if(!(P.get('map')&&open_(P.get('map'))))load();
})();
