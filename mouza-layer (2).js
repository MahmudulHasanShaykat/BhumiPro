/* মৌজা ম্যাপ স্তর: স্যাটেলাইটের ওপর প্লট, দাগ নম্বর এবং "আমি কোথায়" */
(function(){
var index=null,files={};
function get(url){return fetch(url).then(function(r){if(!r.ok)throw 0;return r.json()})}
function ready(){return index||(index=get('mouza-index.json').catch(function(){index=null;return []}))}
function file(m){return files[m.id]||(files[m.id]=get(m.file).catch(function(e){delete files[m.id];throw e}))}
function inside(x,y,r){var c=false;for(var i=0,j=r.length-1;i<r.length;j=i++){var a=r[i],b=r[j];if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])c=!c}return c}
function unionAt(list,x,y){return list.filter(function(u){return u[2].some(function(r){return inside(x,y,r)})})[0]||null}
function plotAt(data,x,y){return data.plots.filter(function(p){return inside(x,y,p[1])})[0]||null}
function dagText(d){return !d?'লেখা হয়নি':d.indexOf('?')>-1?d.replace(/\?/g,'')+' (নিশ্চিত নয়)':d}
function node(tag,text,parent){var e=document.createElement(tag);e.textContent=text;parent.appendChild(e);return e}
function dagDigits(s){return String(s).replace(/[0-9]/g,function(d){return '০১২৩৪৫৬৭৮৯'[d]}).replace(/[^০-৯]/g,'')}
function hasDag(text,num){return String(text).split(',').some(function(x){return dagDigits(x)===num})}
var NOTE='আনুমানিক, পরীক্ষামূলক। জমির সীমানা বা মালিকানার প্রমাণ নয়।';
window.BPMouza=function(map,w,list,slug,nm){
  var order=[];ready().then(function(a){order=a.map(function(m){return m.id})});
  function colorOf(id){return ['#ff3b30','#00e5ff','#7cff4f','#ff4fd8','#ffe600','#b388ff'][Math.max(0,order.indexOf(id))%6]}
  var shown={},labels=L.layerGroup().addTo(map),asked=0;
  function here(u){return ready().then(function(a){return a.filter(function(m){return m.district===slug&&(!u||(m.upazila===u[0]&&m.union===u[1]))})})}
  function front(){Object.keys(shown).forEach(function(k){shown[k].group.eachLayer(function(g){g.bringToFront()})})}
  function relabel(){labels.clearLayers();if(map.getZoom()<18)return;var view=map.getBounds();
    Object.keys(shown).forEach(function(k){shown[k].data.plots.forEach(function(p){if(!p[0])return;var x=0,y=0;p[1].forEach(function(q){x+=q[0]/p[1].length;y+=q[1]/p[1].length});if(!view.contains([y,x]))return;
      L.marker([y,x],{interactive:false,icon:L.divIcon({className:'',iconSize:[0,0],html:'<span style="display:inline-block;transform:translate(-50%,-50%);white-space:nowrap;font:700 11px sans-serif;color:#ffe680;text-shadow:0 0 3px #000,0 0 3px #000">'+p[0].replace(/[^০-৯,?]/g,'')+'</span>'})}).addTo(labels)})})}
  map.on('moveend',relabel);
  function show(m,zoom){return file(m).then(function(data){
    if(!shown[m.id]){var group=L.featureGroup().addTo(map);
      data.plots.forEach(function(p){var g=L.polygon(p[1].map(function(q){return [q[1],q[0]]}),{color:colorOf(m.id),weight:1.5,fillOpacity:0}).addTo(group);
        g.bindPopup(function(){var d=document.createElement('div');node('b',m.name+' মৌজা (জে.এল. '+m.jl+')',d);node('div','দাগ নং: '+dagText(p[0]),d);node('small',NOTE,d);return d})});
      shown[m.id]={group:group,data:data}}
    front();if(zoom)map.fitBounds(shown[m.id].group.getBounds(),{animate:false});relabel();return data})}
  function fail(){alert('মৌজা ম্যাপ লোড করা যায়নি। ইন্টারনেট দেখুন।')}
  function offer(card,u){var box=node('div','',card);here(u).then(function(a){a.forEach(function(m){
    node('div','এই ইউনিয়নে যোগ করা মৌজা: '+m.name+' (জে.এল. '+m.jl+')',box);
    var b=node('button',shown[m.id]?m.name+' মৌজা সরান':m.name+' মৌজা ম্যাপ যোগ করুন',box);b.type='button';b.className='jm-btn jm-gold';
    b.onclick=function(){if(shown[m.id]){map.removeLayer(shown[m.id].group);delete shown[m.id];marked.forEach(function(g){map.removeLayer(g)});marked=[];relabel();b.textContent=m.name+' মৌজা ম্যাপ যোগ করুন';return}
      show(m,true).then(function(){b.textContent=m.name+' মৌজা সরান'},fail)}})})}
  function where(e,card){var x=e.latlng.lng,y=e.latlng.lat,u=unionAt(list,x,y),turn=++asked,acc=Math.round(e.accuracy||0);
    card.textContent='';card.style.display='';
    var close=node('button','✕',card);close.type='button';close.className='jm-x';close.setAttribute('aria-label','তথ্য বন্ধ করুন');close.onclick=function(){card.style.display='none'};
    node('b','আপনি এখন',card);
    if(!u){node('div','এই জেলার কোনো ইউনিয়নের ভেতরে নেই।',card);return false}
    node('div','ইউনিয়ন: '+nm(u[0],u[1]),card);node('div','উপজেলা: '+u[0],card);
    var out=node('div','মৌজা ও দাগ খোঁজা হচ্ছে…',card);
    here(u).then(function(a){return Promise.all(a.map(function(m){return file(m).then(function(d){return {m:m,p:plotAt(d,x,y)}})}))}).then(function(res){
      if(turn!==asked)return;var f=res.filter(function(r){return r.p})[0];out.textContent='';
      if(!f){node('div',res.length?'আপনার জায়গা যোগ করা মৌজার কোনো প্লটের ভেতরে পড়েনি।':'এই ইউনিয়নের কোনো মৌজা ম্যাপ এখনও যোগ করা হয়নি।',out);return}
      node('div','মৌজা: '+f.m.name+' (জে.এল. '+f.m.jl+')',out);node('b','দাগ নং: '+dagText(f.p[0]),out);
      show(f.m,false).catch(fail)}).catch(function(){out.textContent='মৌজার তথ্য লোড করা যায়নি।'});
    node('div','GPS ভুল হতে পারে প্রায় '+acc+' মিটার'+(acc>10?'; পাশের দাগও দেখাতে পারে':'')+'।',card);node('small',NOTE,card);
    return true}
  // দাগ নম্বর দিয়ে খোঁজা
  var marked=[];
  function searchBox(bar,before){here().then(function(a){if(!a.length)return;
    var res=document.createElement('div');res.className='jm-res';res.style.cssText='max-height:28vh;overflow:auto';res.setAttribute('aria-live','polite');
    var q=document.createElement('input');q.type='search';q.className='jm-in';q.inputMode='numeric';q.placeholder='দাগ নম্বর লিখুন';q.setAttribute('aria-label',q.placeholder);
    bar.insertBefore(res,before);bar.insertBefore(q,before);var turn=0;
    q.addEventListener('input',function(){var t=++turn,num=dagDigits(q.value);res.textContent='';if(!num)return;
      Promise.all(a.map(function(m){return file(m).then(function(d){return {m:m,p:d.plots.filter(function(p){return hasDag(p[0],num)})}})})).then(function(all){
        if(t!==turn)return;res.textContent='';var found=all.filter(function(r){return r.p.length});
        if(!found.length){node('div','যোগ করা মৌজায় দাগ '+num+' পাওয়া যায়নি। কিছু দাগের নম্বর এখনও লেখা হয়নি।',res);return}
        found.forEach(function(r){var unsure=r.p.every(function(p){return p[0].indexOf('?')>-1});
          var b=node('button','দাগ '+num+' — '+r.m.name+' মৌজা'+(r.p.length>1?' ('+r.p.length+'টি প্লট)':'')+(unsure?' (নিশ্চিত নয়)':''),res);b.type='button';b.className='jm-btn';
          b.onclick=function(){res.textContent='';q.blur();go(r.m,r.p)}})
      }).catch(function(){if(t===turn){res.textContent='';node('div','মৌজার তথ্য লোড করা যায়নি।',res)}})})})}
  function go(m,plots){show(m,false).then(function(){
    marked.forEach(function(g){map.removeLayer(g)});
    marked=plots.map(function(p){return L.polygon(p[1].map(function(q){return [q[1],q[0]]}),{color:'#fff',weight:4,fillColor:'#ffd400',fillOpacity:.45,interactive:false}).addTo(map)});
    map.fitBounds(L.featureGroup(marked).getBounds(),{animate:false,maxZoom:18,paddingTopLeft:[30,80],paddingBottomRight:[30,220]})},fail)}
  return {offer:offer,where:where,front:front,searchBox:searchBox}};
window.BPMouza.hasDag=hasDag;window.BPMouza.dagDigits=dagDigits;
window.BPMouza.unionAt=unionAt;window.BPMouza.plotAt=plotAt;
})();
