(function(){
var jl=document.getElementById('jl'),uz=document.getElementById('uz'),go=document.getElementById('go'),bv=document.getElementById('bv');
if(!jl||!uz||!go)return;
var home;var box=document.createElement('div');box.id='jmap';var css=document.createElement('style');css.textContent='.jbox{grid-template-columns:minmax(0,1fr)}.jbox>*,.jbox .jf>*{min-width:0}.jbox .jr{justify-content:flex-start;overflow-wrap:anywhere}.jbox .jr ul{grid-template-columns:minmax(0,1fr)}.jbox .jr li{min-width:0}.jbox .jr .adr{flex-wrap:wrap}.jbox select{min-width:0}@media(max-width:600px){.jbox .jf,.jbox .jr{padding:18px}}'
+'#jgps{margin:16px 20px 0;min-height:48px}#jmsg{margin:6px 20px 0}#jmsg:empty{display:none}'
+'#jgps,#jmap button{font:inherit;font-weight:600;border:1px solid var(--line,#dbe3ee);border-radius:10px;background:var(--surface,#fff);color:var(--ink,#12223a);cursor:pointer;min-height:44px;padding:8px 14px}'
+'#jgps{background:var(--gold,#d99a00);border-color:var(--gold,#d99a00);color:#12223a}'
+'#jmap input{border:1px solid var(--line,#dbe3ee);border-radius:10px;background:var(--surface,#fff);color:var(--ink,#12223a);min-height:48px}'
+'#jmap button,#jgps{border-radius:14px;font-weight:700;box-shadow:0 2px 6px rgba(0,0,0,.18)}#jmap button:active,#jgps:active{transform:scale(.97)}'
+'#jmap #jm-sat{display:block;width:100%;margin:10px 0;min-height:50px;background:#ffd97a;border-color:#ffd97a;color:#12223a}'
+'#jmap details{border-radius:12px;margin:6px 0;padding:4px 12px;background:rgba(127,140,170,.12)}#jmap summary{padding:10px 0;font-weight:700;cursor:pointer}'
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
function leaflet(){if(window.L)return Promise.resolve();return new Promise(function(ok,no){var c=document.createElement('link');c.rel='stylesheet';c.href='https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css';document.head.appendChild(c);var j=document.createElement('script');j.src='https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js';j.onload=ok;j.onerror=function(){j.remove();no()};document.head.appendChild(j)})}
// প্রতিটি এলাকার নিজের রঙের সীমানা; পাশের রেখা ঢাকা না পড়ে তাই সামান্য ভেতরে আঁকা হয়
function zoneColor(i){return 'hsl('+Math.round((i*137.508+20)%360)+',100%,'+[60,72,50][i%3]+'%)'}
function zoneBorders(map,zones,weight){
  var group=L.featureGroup().addTo(map),items=zones.map(function(rings,i){
    var count={},segs=[];
    rings.forEach(function(r){var area=0;r.forEach(function(a,j){var b=r[(j+1)%r.length];area+=a[0]*b[1]-b[0]*a[1]});
      r.forEach(function(a,j){var b=r[(j+1)%r.length],A=a.join(),B=b.join();if(A===B)return;var k=A<B?A+' '+B:B+' '+A;count[k]=(count[k]||0)+1;segs.push([k,a,b,area>0?1:-1])})});
    return {segs:segs.filter(function(s){return count[s[0]]===1}),line:L.polyline([],{color:zoneColor(i),weight:weight,opacity:1,interactive:false,smoothFactor:0,lineCap:'round'}).addTo(group)}});
  function draw(){var px=360/(256*Math.pow(2,map.getZoom()))*weight/2;
    items.forEach(function(it){it.line.setLatLngs(it.segs.map(function(s){var a=s[1],b=s[2],c=Math.cos(a[1]*Math.PI/180),dx=(b[0]-a[0])*c,dy=b[1]-a[1],len=Math.sqrt(dx*dx+dy*dy)||1,ox=-dy/len*s[3]*px,oy=dx/len*s[3]*px*c;
      return [[a[1]+oy,a[0]+ox],[b[1]+oy,b[0]+ox]]}))})}
  map.on('zoomend',draw);map.whenReady(draw);
  return {group:group,draw:draw,bringToFront:function(){group.bringToFront()}};
}
function country(){uiStyle();Promise.all([leaflet(),fetch('bd-districts.json').then(function(r){if(!r.ok)throw 0;return r.json()}),names]).then(function(a){
  var w=document.createElement('div');w.className='jm-map';w.style.cssText='position:fixed;inset:0;z-index:2147483001;background:#0b1220';
  var m=add('div','',w);m.style.cssText='position:absolute;inset:0;background:#0b1220';document.body.appendChild(w);
  var map=L.map(m,{preferCanvas:true,zoomSnap:.25}),S=window.BP_SLUG,all=L.featureGroup().addTo(map);
  function close(){map.remove();w.remove()}
  var x=add('button','✕ বন্ধ',w);x.type='button';x.className='jm-btn jm-close';x.onclick=close;
  L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',{maxZoom:19,updateWhenZooming:false,keepBuffer:4,attribution:'Imagery © Esri, Maxar, Earthstar Geographics | সীমানা: BBS / OCHA (আনুমানিক)'}).addTo(map);
  add('style','.jm-d{background:none;border:0;box-shadow:none;padding:0;color:#fff;font-weight:800;font-size:10px;text-shadow:1px 1px 2px #000,-1px -1px 2px #000}.jm-d:before{display:none}.jm-far .jm-d{display:none}',w);
  a[1].forEach(function(d){var slug=d[0],name=Object.keys(S).filter(function(k){return S[k]===slug})[0],busy=false;
    var g=L.polygon(d[1].map(function(r){return [r.map(function(p){return [p[1],p[0]]})]}),{stroke:false,fillOpacity:0}).addTo(all),t=document.createElement('span');t.textContent=name;g.bindTooltip(t,{permanent:true,direction:'center',className:'jm-d'});
    g.on('click',function(){if(busy)return;busy=true;fetch('map-'+slug+'.json').then(function(r){if(!r.ok)throw 0;return r.json()}).then(function(j){close();satellite(j,slug,null,function(z,u){var v=NM&&NM.n[slug]&&(NM.n[slug].u[z]||{})[u];return v?v[0]:u})}).catch(function(){busy=false;alert('জেলার ম্যাপ লোড করা যায়নি।')})})});
  map.fitBounds(all.getBounds(),{animate:false});zoneBorders(map,a[1].map(function(d){return d[1]}),2);
  function size(){m.classList.toggle('jm-far',map.getZoom()<7)}
  map.fitBounds(all.getBounds(),{animate:false});map.on('zoomend',size);size();
}).catch(function(){alert('ম্যাপ লোড করা যায়নি। ইন্টারনেট দেখুন।')})}
var DIVS={'বরিশাল':'barguna barisal bhola jhalokati patuakhali pirojpur','চট্টগ্রাম':'bandarban brahmanbaria chandpur chittagong comilla coxsbazar feni khagrachari lakshmipur noakhali rangamati','ঢাকা':'dhaka faridpur gazipur gopalganj kishoreganj madaripur manikganj munshiganj narayanganj narsingdi rajbari shariatpur tangail','খুলনা':'bagerhat chuadanga jessore jhenaidah khulna kushtia magura meherpur narail satkhira','ময়মনসিংহ':'jamalpur mymensingh netrokona sherpur','রাজশাহী':'bogra joypurhat naogaon natore chapainawabganj pabna rajshahi sirajganj','রংপুর':'dinajpur gaibandha kurigram lalmonirhat dcnilphamari panchagarh rangpur thakurgaon','সিলেট':'habiganj moulvibazar sunamganj sylhet'};
function neighbours(u,slug,list){var mine={},box=[180,90,-180,-90];u[2].forEach(function(r){r.forEach(function(p){mine[p[0]+','+p[1]]=1;box=[Math.min(box[0],p[0]),Math.min(box[1],p[1]),Math.max(box[2],p[0]),Math.max(box[3],p[1])]})});
  function touch(o){var seen={},n=0;o[2].forEach(function(r){r.forEach(function(p){var k=p[0]+','+p[1];if(mine[k]&&!seen[k]){seen[k]=1;n++}})});return n>1}
  function from(j,s){return j.filter(function(o){return !(s===slug&&o[0]===u[0]&&o[1]===u[1])&&touch(o)}).map(function(o){return [o,s]})}
  var own=from(list,slug);
  return fetch('bd-districts.json').then(function(r){if(!r.ok)throw 0;return r.json()}).then(function(bd){
    var near=bd.filter(function(d){if(d[0]===slug)return false;var b=[180,90,-180,-90];d[1].forEach(function(r){r.forEach(function(p){b=[Math.min(b[0],p[0]),Math.min(b[1],p[1]),Math.max(b[2],p[0]),Math.max(b[3],p[1])]})});return b[0]<=box[2]+.02&&b[2]>=box[0]-.02&&b[1]<=box[3]+.02&&b[3]>=box[1]-.02});
    return Promise.all(near.map(function(d){return fetch('map-'+d[0]+'.json').then(function(r){if(!r.ok)throw 0;return r.json()}).then(function(j){return from(j,d[0])})}))
  }).then(function(a){return {list:own.concat([].concat.apply([],a)),full:true}}).catch(function(){return {list:own,full:false}})}
function satellite(list,slug,sel,nm){leaflet().then(function(){
  var w=document.createElement('div');w.className='jm-map';w.style.cssText='position:fixed;inset:0;z-index:2147483001;background:#000';
  var m=document.createElement('div');m.style.cssText='position:absolute;inset:0';w.appendChild(m);document.body.appendChild(w);
  var x=add('button','বন্ধ করুন',w);x.type='button';uiStyle();x.className='jm-btn jm-close';x.textContent='✕ বন্ধ';
  m.style.background='#0b1220';var map=L.map(m,{preferCanvas:true,zoomSnap:.5,zoomDelta:1,wheelPxPerZoomLevel:100});x.onclick=function(){map.remove();w.remove()};
  L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',{maxZoom:19,maxNativeZoom:18,updateWhenZooming:false,keepBuffer:4,attribution:'Imagery © Esri, Maxar, Earthstar Geographics | সীমানা: geoBoundaries (আনুমানিক)'}).addTo(map);
  var all=L.featureGroup().addTo(map),hit,found=[],shapes=[];
  var mz=window.BPMouza?window.BPMouza(map,w,list,slug,nm):null;
  function label(g){var t=document.createElement('span');t.textContent=g.jmName;g.bindTooltip(t,{permanent:true,direction:'center',className:'jm-lb'})}
  function popup(u,name){
    var d=document.createElement('div');add('b',name+' ইউনিয়ন',d);add('div','উপজেলা: '+u[0],d);
    [['Google ম্যাপে দেখুন','Union Parishad'],['ইউনিয়ন ভূমি অফিস','Union Land Office'],['উপজেলা ভূমি অফিস (এসি ল্যান্ড)','AC Land Office'],['সাব-রেজিস্ট্রি অফিস','Sub Registry Office'],['স্কুল','schools in'],['বাজার','bazar in'],['হাসপাতাল ও ক্লিনিক','hospital in']].forEach(function(q){var a=add('a',q[0],d);a.className='jm-link';a.target='_blank';a.rel='noopener';var where=u[1]+', '+u[0]+', Bangladesh';var up=/AC Land|Sub Registry/.test(q[1]);a.href='https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(up?q[1]+', '+u[0]+', Bangladesh':/ in$/.test(q[1])?q[1]+' '+where:u[1]+' '+q[1]+', '+u[0]+', Bangladesh')});
    return d}
  list.forEach(function(u){var on=sel===u,name=nm(u[0],u[1]);
    var g=L.polygon(u[2].map(function(r){return [r.map(function(p){return [p[1],p[0]]})]}),{color:on?'#ffd400':'#fff',weight:on?4:1.5,fillOpacity:0}).addTo(all);
    g.jmName=name;g.bindPopup(function(){return popup(u,name)},{maxHeight:300});label(g);found.push([name,u[1],u[0],g]);if(on)hit=g});
  var card=add('div','',w),asked=0;card.className='jm-info';card.style.display='none';card.setAttribute('aria-live','polite');
  function district(s){return Object.keys(window.BP_SLUG).filter(function(k){return window.BP_SLUG[k]===s})[0]||s}
  function info(u,name){var turn=++asked;card.textContent='';card.style.display='';
    var x=add('button','✕',card);x.type='button';x.className='jm-x';x.setAttribute('aria-label','তথ্য বন্ধ করুন');x.onclick=function(){card.style.display='none'};
    function line(t,v){var d=add('div','',card);add('span',t+': ',d);add('b',v,d)}
    line('বিভাগ',Object.keys(DIVS).filter(function(k){return DIVS[k].split(' ').indexOf(slug)>-1})[0]||'—');
    line('জেলা',district(slug));line('উপজেলা',(NM&&NM.n[slug]&&(NM.n[slug].z||{})[u[0]])||u[0]);line('ইউনিয়ন',name);
    if(mz)mz.offer(card,u);
    var nb=add('div','সীমানা লাগোয়া ইউনিয়ন খোঁজা হচ্ছে…',card);nb.className='jm-nb';
    neighbours(u,slug,list).then(function(res){if(turn!==asked)return;
      var names_=res.list.map(function(x){var o=x[0],s=x[1],v=NM&&NM.n[s]&&(NM.n[s].u[o[0]]||{})[o[1]];return (v?v[0]:o[1])+(s!==slug?' ('+district(s)+' জেলা)':o[0]!==u[0]?' ('+((NM&&NM.n[s]&&(NM.n[s].z||{})[o[0]])||o[0])+')':'')});
      nb.textContent='';add('span','সীমানা লাগোয়া'+(names_.length?' ('+names_.length+'টি)':'')+': ',nb);add('b',names_.join(', ')||'পাওয়া যায়নি',nb);
      if(!res.full)add('div','পাশের জেলার তথ্য লোড হয়নি।',nb)})}
  list.forEach(function(u){var g=found.filter(function(f){return f[1]===u[1]&&f[2]===u[0]})[0];if(g){g[3].on('click',function(){info(u,g[0])});g[3].jmInfo=function(){info(u,g[0])}}});
  var zones={};list.forEach(function(u){zones[u[0]]=(zones[u[0]]||[]).concat(u[2])});
  map.fitBounds(all.getBounds(),{animate:false});
  var borders=zoneBorders(map,Object.keys(zones).map(function(z){return zones[z]}),3.5);
  if(hit)hit.bringToFront();
  var st=add('style','.jm-lb{background:none;border:0;box-shadow:none;padding:0;color:#fff;font-weight:800;font-size:var(--jm-fs,10px);text-shadow:1px 1px 2px #000,-1px -1px 2px #000}.jm-far .jm-lb,.jm-off .jm-lb{display:none}.jm-lb:before{display:none}',w);
  var area=all.getBounds(),low=map.getBoundsZoom(area);
  function size(){var z=map.getZoom(),far=z<low;m.classList.toggle('jm-far',far);if(far)return;m.style.setProperty('--jm-fs',Math.max(8,Math.min(30,8+(z-10)*4))+'px');all.eachLayer(function(g){g.getTooltip().update()})}
  map.setMinZoom(Math.max(0,low-1));map.setMaxBounds(area.pad(.5));
  map.fitBounds(hit?hit.getBounds():area,{animate:false});map.on('zoomend',size);size();

  var bar=add('div','',w);bar.className='jm-bar';
  var res=add('div','',bar);res.className='jm-res';
  var q=add('input','',bar);q.type='search';q.className='jm-in';q.placeholder='ইউনিয়নের নাম লিখুন';q.setAttribute('aria-label',q.placeholder);
  var row=add('div','',bar);row.className='jm-row';
  if(mz)mz.searchBox(bar,row);
  function button(t,fn){var b=add('button',t,row);b.type='button';b.className='jm-btn';b.onclick=function(){fn(b)}}
  function show(f){res.textContent='';q.value='';q.blur();if(hit)hit.setStyle({color:'#fff',weight:1.5});hit=f[3];hit.setStyle({color:'#ffd400',weight:5});map.fitBounds(hit.getBounds(),{animate:false});borders.bringToFront();hit.bringToFront();hit.openPopup();hit.jmInfo();if(mz)mz.front()}
  q.addEventListener('input',function(){var v=q.value.trim().toLowerCase().normalize('NFC');res.textContent='';if(v.length<2)return;
    var list=found.filter(function(f){return f[0].normalize('NFC').indexOf(v)>-1||f[1].toLowerCase().indexOf(v)>-1});
    if(!list.length){var n=add('div','এই জেলায় এই নামে ইউনিয়ন পাওয়া যায়নি।',res);n.style.padding='4px 6px'}
    list.slice(0,4).forEach(function(f){var b=add('button',f[0]+' — '+f[2],res);b.type='button';b.className='jm-btn';b.onclick=function(){show(f)}})});
  var me;button('আমার অবস্থান',function(b){b.textContent='খোঁজা হচ্ছে…';map.locate({enableHighAccuracy:true,timeout:15000})});
  var loc=row.lastChild;
  map.on('locationfound',function(e){loc.textContent='আমার অবস্থান';if(me)me.remove();me=L.circleMarker(e.latlng,{radius:9,color:'#fff',weight:3,fillColor:'#1a73e8',fillOpacity:1}).addTo(map);map.setMaxBounds(area.extend(e.latlng).pad(.5));map.setView(e.latlng,mz&&mz.where(e,card)?18:15,{animate:false})});
  map.on('locationerror',function(){loc.textContent='আমার অবস্থান';alert('লোকেশন পাওয়া যায়নি। ব্রাউজারে অনুমতি দিন।')});
  button('নাম লুকান',function(b){b.textContent=m.classList.toggle('jm-off')?'নাম দেখান':'নাম লুকান';if(!m.classList.contains('jm-off'))size()});
}).catch(function(){alert('স্যাটেলাইট ম্যাপ লোড করা যায়নি। ইন্টারনেট দেখুন।')})}
function uiStyle(){if(document.getElementById('jm-ui'))return;var t=document.createElement('style');t.id='jm-ui';t.textContent=
'.jm-ov{position:fixed;inset:0;z-index:2147483001;background:rgba(3,10,24,.65);display:flex;align-items:flex-end;justify-content:center}'
+'.jm-sheet{width:100%;max-width:440px;box-sizing:border-box;background:#0f1c34;color:#fff;border:1px solid rgba(255,255,255,.12);border-radius:22px 22px 0 0;padding:22px 18px calc(18px + env(safe-area-inset-bottom,0px));text-align:center}'
+'.jm-sheet b{display:block;font-size:1.1rem;margin-bottom:6px}'
+'.jm-btn{display:block;width:100%;box-sizing:border-box;min-height:50px;margin-top:10px;padding:10px 14px;border:1px solid rgba(255,255,255,.2);border-radius:14px;background:rgba(255,255,255,.06);color:#fff;font:inherit;font-weight:700;cursor:pointer}'
+'.jm-gold{background:#ffd97a;border-color:#ffd97a;color:#12223a}.jm-plain{border:0;background:none;opacity:.75;min-height:44px}'
+'.jm-close{position:absolute;top:calc(12px + env(safe-area-inset-top,0px));right:12px;z-index:1000;width:auto;margin:0;min-height:44px;border-radius:22px;background:rgba(15,28,52,.9)}'
+'.jm-bar{position:absolute;left:10px;right:10px;bottom:calc(26px + env(safe-area-inset-bottom,0px));max-width:520px;margin:auto;z-index:1000;display:flex;flex-direction:column;gap:8px;padding:10px;border-radius:18px;background:rgba(15,28,52,.92);border:1px solid rgba(255,255,255,.12)}'
+'.jm-bar .jm-btn{margin:0;min-height:46px}.jm-res{display:flex;flex-direction:column;gap:6px;color:#fff}.jm-res .jm-btn{text-align:left}'
+'.jm-in{width:100%;box-sizing:border-box;min-height:48px;padding:10px 14px;border:0;border-radius:12px;background:#fff;color:#12223a;font:inherit}'
+'.jm-map .leaflet-control-zoom{border:0;box-shadow:0 4px 14px rgba(0,0,0,.4);margin:calc(12px + env(safe-area-inset-top,0px)) 0 0 12px;border-radius:14px;overflow:hidden}'
+'.jm-map .leaflet-control-zoom a{width:46px;height:46px;line-height:46px;background:rgba(15,28,52,.94);color:#ffd97a;border-color:rgba(255,255,255,.14);font-size:24px}'
+'.jm-map .leaflet-control-zoom a.leaflet-disabled{color:#6b7488}'
+'.jm-map .leaflet-popup-content-wrapper,.jm-map .leaflet-popup-tip{background:#0f1c34;color:#fff}.jm-map .leaflet-popup-content-wrapper{border-radius:18px}.jm-map .leaflet-popup-content{margin:14px;min-width:210px}'
+'.jm-map .leaflet-popup-content a.jm-link{display:block;margin-top:6px;padding:10px 12px;border-radius:10px;background:rgba(255,255,255,.08);color:#ffd97a;font-weight:700;text-decoration:none}'
+'.jm-map .leaflet-container a.leaflet-popup-close-button{color:#fff}'
+'.jm-map .leaflet-control-attribution{background:rgba(15,28,52,.75);color:#ccd;font-size:9px}.jm-map .leaflet-control-attribution a{color:#ffd97a}'
+'.jm-info{position:absolute;top:calc(66px + env(safe-area-inset-top,0px));right:10px;left:68px;max-width:360px;margin-left:auto;max-height:34%;overflow:auto;z-index:1000;box-sizing:border-box;padding:12px 40px 12px 14px;border-radius:14px;background:rgba(15,28,52,.94);color:#fff;border:1px solid rgba(255,255,255,.14);font-size:14px;line-height:1.6}'
+'.jm-info span{opacity:.7}.jm-nb{margin-top:6px;padding-top:6px;border-top:1px solid rgba(255,255,255,.15)}.jm-x{position:absolute;top:4px;right:4px;width:36px;height:36px;border:0;background:none;color:#fff;font:inherit;cursor:pointer}'
+'.jm-row{display:flex;gap:8px}.jm-row .jm-btn{flex:1}.jm-ov :focus-visible,.jm-bar :focus-visible,.jm-close:focus-visible{outline:3px solid #ffd400;outline-offset:2px}';
  document.head.appendChild(t)}
function choose(sel){uiStyle();var list=data,slug=cur,dist=Object.keys(window.BP_SLUG).filter(function(k){return window.BP_SLUG[k]===slug})[0];
  var w=document.createElement('div');w.className='jm-ov';document.body.appendChild(w);
  var c=add('div','',w);c.className='jm-sheet';c.setAttribute('role','dialog');c.setAttribute('aria-modal','true');
  add('b','কোন ম্যাপ দেখবেন?',c);add('div','স্যাটেলাইট ছবির ওপর ইউনিয়নের সীমানা',c).style.opacity='.75';
  function btn(t,fn,cls){var b=add('button',t,c);b.type='button';b.className='jm-btn'+(cls?' '+cls:'');b.onclick=function(){fn(b)};return b}
  btn('পুরো বাংলাদেশ (৬৪ জেলা)',function(){w.remove();country()});
  btn('শুধু '+dist+' জেলা',function(){w.remove();satellite(list,slug,sel,nm)},'jm-gold').focus();
  btn('বাতিল',function(){w.remove()},'jm-plain')}
function draw(){
  if(box.classList.contains('jm-full'))big(false);box.textContent='';
  var x0=180,x1=-180,y0=90,y1=-90;
  data.forEach(function(u){u[2].forEach(function(r){r.forEach(function(p){x0=Math.min(x0,p[0]);x1=Math.max(x1,p[0]);y0=Math.min(y0,p[1]);y1=Math.max(y1,p[1])})})});
  var k=Math.cos((y0+y1)/2*Math.PI/180),s=1000/((x1-x0)*k),h=(y1-y0)*s;
  function X(x){return (x-x0)*k*s}function Y(y){return (y1-y)*s}
  add('h4',jl.value+' জেলার মানচিত্র',box);
  var q=add('input','',box);q.type='search';q.placeholder='ইউনিয়নের নাম লিখুন';q.setAttribute('aria-label','ইউনিয়ন খুঁজুন');q.style.cssText='width:100%;box-sizing:border-box;padding:10px;font:inherit';
  var SR=window.SpeechRecognition||window.webkitSpeechRecognition;
  if(SR){var mic=add('button','বলে খুঁজুন',box);mic.type='button';mic.onclick=function(){var r=new SR();r.lang='bn-BD';mic.textContent='শুনছি…';r.onresult=function(e){q.value='';q.dispatchEvent(new CustomEvent('voice',{detail:e.results[0][0].transcript}))};r.onerror=function(){info.textContent='কথা বোঝা যায়নি। মাইকের অনুমতি দেখুন বা নাম লিখুন।'};r.onend=function(){mic.textContent='বলে খুঁজুন'};r.start()}}
  var sat=add('button','স্যাটেলাইট ম্যাপে দেখুন',box);sat.id='jm-sat';sat.type='button';sat.onclick=function(){choose(picked&&picked.u)};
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
    try{localStorage.setItem('bp_last',JSON.stringify({s:cur,k:it.z+'|'+it.u[1],n:nm(it.z,it.u[1])}))}catch(e){}
    add('span',' | ',info);var dr=add('a','অফিসে যাওয়ার রাস্তা',info);dr.href='https://www.google.com/maps/dir/?api=1&destination='+encodeURIComponent(it.u[1]+' Union Land Office, '+it.z+', Bangladesh');dr.target='_blank';dr.rel='noopener';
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
  var hint=document.createElement('div');hint.setAttribute('role','status');q.after(hint);
  function key(t){return String(t).toLowerCase().normalize('NFD').replace(/[\u09BC\u0981]/g,'').replace(/\u09C0/g,'\u09BF').replace(/\u09C2/g,'\u09C1').replace(/\u09A3/g,'\u09A8').replace(/[\u09B6\u09B7]/g,'\u09B8').replace(/[^a-z0-9\u0980-\u09FF]/g,'')}
  function dist(a,b){var d=[],i,j;for(j=0;j<=b.length;j++)d[j]=j;for(i=1;i<=a.length;i++){var prev=d[0];d[0]=i;for(j=1;j<=b.length;j++){var t=d[j];d[j]=Math.min(d[j]+1,d[j-1]+1,prev+(a[i-1]===b[j-1]?0:1));prev=t}}return d[b.length]}
  function search(text,spoken){var v=key(text);[key('ইউনিয়ন'),key('পরিষদ')].forEach(function(w){v=v.split(w).join('')});hint.textContent='';if(v.length<2)return;
    function ks(i){return [key(nm(i.z,i.u[1])),key(i.u[1])]}
    var it=items.filter(function(i){return ks(i).indexOf(v)>-1})[0]||items.filter(function(i){return ks(i).join(' ').indexOf(v)>-1})[0];
    if(!it&&v.length>=3){var best=0;items.forEach(function(i){ks(i).forEach(function(k){var m=1-dist(v,k)/Math.max(v.length,k.length);if(m>=.7&&m>best){best=m;it=i}})})}
    if(!it){hint.textContent='"'+text+'" নামে কোনো ইউনিয়ন পাওয়া যায়নি।';return}
    pick(it);focus(it.z);fit(bbox(it.u[2]));if(spoken)svg.scrollIntoView({block:'center'})}
  q.addEventListener('input',function(){search(q.value)});
  q.addEventListener('voice',function(e){search(e.detail,true)});
  var pts={};
  function at(x,y){var r=svg.getBoundingClientRect();return [view[0]+(x-r.left)/r.width*view[2],view[1]+(y-r.top)/r.height*view[3]]}
  svg.addEventListener('pointerdown',function(e){cancelAnimationFrame(anim);if(e.isPrimary){pts={};moved=false}pts[e.pointerId]=[e.clientX,e.clientY]});
  svg.addEventListener('pointermove',function(e){var o=pts[e.pointerId];if(!o)return;var n=[e.clientX,e.clientY],ids=Object.keys(pts);
    if(ids.length===2){var m=pts[ids[0]==e.pointerId?ids[1]:ids[0]],d0=Math.hypot(o[0]-m[0],o[1]-m[1]),d1=Math.hypot(n[0]-m[0],n[1]-m[1]),c=at((n[0]+m[0])/2,(n[1]+m[1])/2);moved=true;if(d1)zoom(d0/d1,c[0],c[1])}
    else{if(!moved&&Math.hypot(n[0]-o[0],n[1]-o[1])<6)return;moved=true;var r=svg.getBoundingClientRect();setView([view[0]-(n[0]-o[0])/r.width*view[2],view[1]-(n[1]-o[1])/r.height*view[3],view[2],view[3]])}
    pts[e.pointerId]=n});
  ['pointerup','pointercancel','pointerleave'].forEach(function(t){svg.addEventListener(t,function(e){delete pts[e.pointerId]})});
  setView(full);var sel=names.filter(function(z){return norm(z)===norm(uz.value)})[0];if(sel)focus(sel);
  if(want){var w=items.filter(function(i){return i.z+'|'+i.u[1]===want})[0];want=null;if(w){focus(w.z);pick(w);fit(bbox(w.u[2]));svg.scrollIntoView({block:'center'})}}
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
var wrap=document.createElement('div');wrap.style.cssText='margin:10px 20px 0';box.before(wrap);
function go_(slug,k){want=k;if(!open_(slug))want=null}
var all=add('input','',wrap);all.type='search';all.placeholder='সারা দেশে ইউনিয়ন খুঁজুন';all.setAttribute('aria-label',all.placeholder);all.style.cssText='width:100%;box-sizing:border-box;min-height:48px;padding:10px;font:inherit;border:1px solid var(--line,#dbe3ee);border-radius:10px;background:var(--surface,#fff);color:var(--ink,#12223a)';
var res=add('div','',wrap);
function row(t,p,fn){var b=add('button',t,p);b.type='button';b.style.cssText='display:block;width:100%;text-align:left;margin-top:6px;min-height:44px;padding:8px 12px;font:inherit;border:1px solid var(--line,#dbe3ee);border-radius:10px;background:var(--surface,#fff);color:var(--ink,#12223a);cursor:pointer';b.onclick=fn}
all.addEventListener('input',function(){names.then(function(){
  var v=all.value.trim().toLowerCase().normalize('NFC');res.textContent='';if(v.length<2||!NM)return;var found=[],S=window.BP_SLUG;
  Object.keys(NM.n).forEach(function(slug){var U=NM.n[slug].u||{};Object.keys(U).forEach(function(z){Object.keys(U[z]).forEach(function(u){var b=U[z][u][0];if(b.normalize('NFC').indexOf(v)>-1||u.toLowerCase().indexOf(v)>-1)found.push([slug,z,u,b])})})});
  if(!found.length){res.textContent='এই নামে কোনো ইউনিয়ন পাওয়া যায়নি।';return}
  found.slice(0,8).forEach(function(f){var d=Object.keys(S).filter(function(k){return S[k]===f[0]})[0];row(f[3]+' — '+((NM.n[f[0]].z||{})[f[1]]||f[1])+', '+d,res,function(){res.textContent='';all.value='';go_(f[0],f[1]+'|'+f[2])})});
  if(found.length>8)add('small','আরও '+(found.length-8)+'টি আছে, পুরো নাম লিখুন।',res)})});
try{var last=JSON.parse(localStorage.getItem('bp_last'));if(last)row('শেষ দেখা: '+last.n,wrap,function(){go_(last.s,last.k)})}catch(e){}
var P=new URLSearchParams(location.search);want=P.get('u');
if(!(P.get('map')&&open_(P.get('map'))))load();
})();
