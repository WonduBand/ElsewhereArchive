'use strict';
const $=id=>document.getElementById(id);
const limit=(n,min,max)=>Math.min(max,Math.max(min,n)),lerp=(a,b,t)=>a+(b-a)*t;
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const atlas=$('atlas'), canvas=$('earth'), panel=$('panel'), viewer=$('viewer'),preview=$('preview');
let active=1, mode='atlas', frame=0, slide=0, playing=false, autoTimer, busy=false, token=0;
let dragging=null, moved=false, free=false, drift=0, drawEarth=null, flight=null;
const imgPath=id=>'photos/'+id+'.jpg';
const warm=id=>{const img=new Image();img.src=imgPath(id);return img};
function preset(i){
 const p=visits[i];
 return {lat:Math.min(79,p.lat+8),lon:p.lon+15,zoom:1};
}
let position=preset(active);
const stops=[],pins=[];
visits.forEach((v,i)=>{
 const b=document.createElement('button');b.className='stop';
 b.innerHTML='<small>'+v.short+'</small><span>'+v.name+'<svg><use href="#launch"/></svg></span>';
 $('stops').prepend(b);stops.push(b);
 const pin=document.createElement('button');pin.className='pin';pin.title=v.name;pin.setAttribute('aria-label',v.name);
 $('pins').append(pin);pins.push(pin);
 b.onclick=pin.onclick=()=>i===active&&!free?openVisit(i):choose(i);
});
function labels(){
 const v=visits[active];
 stops.forEach((b,i)=>{
  if(i===active)b.setAttribute('aria-current','true');else b.removeAttribute('aria-current');
  pins[i].classList.toggle('active',i===active);
 });
 $('mini').src='photos/'+v.cover+'-small.jpg';
 preview.setAttribute('aria-label','View '+v.name+' journey');
 const coord=(d,a,b)=>Math.abs(d).toFixed(4)+'° '+(d<0?b:a);
 $('coords').textContent=coord(v.lat,'N','S')+'   ·   '+coord(v.lon,'E','W');
 const b=stops[active],box=$('stops');
 if(b.offsetTop<box.scrollTop||b.offsetTop+b.offsetHeight>box.scrollTop+box.clientHeight)
  box.scrollTop=b.offsetTop-(box.clientHeight-b.offsetHeight)/2;
}
function camera(){
 let w=$('map').clientWidth,h=$('map').clientHeight,mobile=h<atlas.clientHeight*.8;
 const r=(mobile?Math.min(.62*w,.54*h):Math.min(.445*w,.765*h))*position.zoom;
 return {...position,lon:position.lon+drift,w,h,mobile,x:w*(mobile?.51:.716),y:h*(mobile?.6:.565),r};
}
function paint(moving=false){
 if(mode!=='atlas')return;
 const c=camera(),w=c.w,h=c.h;
 if(!w||!h)return;
 if(drawEarth)drawEarth(c,moving);
 let points=visits.map(v=>project(v,c));
 points.forEach(([x,y,z],i)=>{
  let p=pins[i];p.hidden=z<.025||x<0||x>w||y<0||y>h;
  p.style.left=x+'px';p.style.top=y+'px';
 });
 const [x,y,z]=points[active];
 const show=!busy&&!dragging&&!moving&&z>.1&&x>w*(c.mobile?.07:.36)&&x<w*.93&&y>h*.17&&y<h*.86;
 preview.hidden=!show;
 let line='';
 if(show){
  const pw=preview.offsetWidth,ph=preview.offsetHeight;
  const right=x+pw+w*.055<w*.96;
  const px=right?Math.min(w*(c.mobile?.95:.943)-pw,x+w*.148):Math.max(w*.04,x-pw-w*.12);
  const py=limit(y-ph-h*.095,h*.194,h*.78-ph);
  preview.style.left=px+'px';preview.style.top=py+'px';
  let endX=right?px:px+pw,endY=py+ph*.76;
  const d=Math.hypot(endX-x,endY-y)||1;
  line='M'+(x+(endX-x)*12/d)+' '+(y+(endY-y)*12/d)+' L'+endX+' '+endY;
 }
 $('leader').setAttribute('d',line);
 let path='';
 if(flight){
  let [start,end,t]=flight,visible=false;
  for(let j=0;j<=60;j++){
   let f=j/60*t;
   let [px,py,depth]=project({lon:lerp(start.lon,end.lon,f),lat:lerp(start.lat,end.lat,f)+Math.sin(f*Math.PI)*Math.min(12,Math.abs(start.lon-end.lon)*.16+1.4)},c);
   if(depth>0)path+=(visible?'L':'M')+px+' '+py+' ';
   visible=depth>0;
  }
 }
 $('flight').setAttribute('d',path);
 $('more').disabled=position.zoom>=2.6;$('less').disabled=position.zoom<=.57;
}
function cancel(){
 token++;cancelAnimationFrame(frame);busy=false;flight=null;atlas.classList.remove('flying');$('travel').textContent='';
}
function animate(target,time,finish,from){
 cancel();position.lon+=drift;drift=0;
 const source={...position},start=performance.now(),id=token;
 const distance=((target.lon-source.lon)%360+540)%360-180;
 const route=from!==undefined;
 if(route){
  atlas.classList.add('flying');
  $('travel').textContent=visits[from].name+'   /   '+visits[active].name;
 }
 busy=true;
 function tick(now){
  if(id!==token)return;
  const t=reduced.matches?1:limit((now-start)/time,0,1),e=t*t*(3-2*t);
  position={lat:lerp(source.lat,target.lat,e),lon:source.lon+distance*e,zoom:lerp(source.zoom,target.zoom,e)};
  if(route){
   const near=Math.abs(distance)<20;
   position.zoom+=Math.sin(t*Math.PI)*(near?1.38:-.28);
   if(near){position.lat-=6*Math.sin(t*Math.PI);position.lon-=10*Math.sin(t*Math.PI)}
   flight=[visits[from],visits[active],Math.min(1,e*1.17)];
  }
  if(t<1){paint(true);frame=requestAnimationFrame(tick)}
  else{position={...target};paint();busy=false;if(finish)finish();else paint()}
 }
 tick(start);
}
function choose(i){
 if(atlas.classList.contains('flying'))return;
 active=limit(i,0,visits.length-1);labels();free=false;
 animate(preset(active),870);
}
function openVisit(i){
 if(busy&&atlas.classList.contains('flying'))return;
 active=i;labels();warm(visits[i].cover);
 const v=visits[i];free=false;
 animate({lat:v.lat+3,lon:v.lon+5,zoom:1.55},630,()=>navigate(v.id));
}
preview.onclick=()=>openVisit(active);
$('reset').onclick=()=>choose(active);
function zoom(amount){
 if(atlas.classList.contains('flying'))return;
 const target={...position,zoom:limit(position.zoom*amount,.57,2.6)};
 animate(target,230);
}
$('less').onclick=()=>zoom(.8);$('more').onclick=()=>zoom(1.25);
canvas.onpointerdown=e=>{
 if(atlas.classList.contains('flying')||dragging)return;
 cancel();position.lon+=drift;drift=0;
 canvas.setPointerCapture(e.pointerId);dragging={x:e.clientX,y:e.clientY,id:e.pointerId,...position};moved=false;
};
canvas.onpointermove=e=>{
 const d=dragging;if(!d||d.id!==e.pointerId)return;
 const x=e.clientX-d.x,y=e.clientY-d.y;
 if(Math.hypot(x,y)<4&&!moved)return;
 free=moved=true;
 const scale=66/camera().r;
 position.lon=d.lon-x*scale;position.lat=limit(d.lat+y*scale,-86,86);paint(true);
};
canvas.onlostpointercapture=canvas.onpointercancel=canvas.onpointerup=e=>{
 if(dragging&&dragging.id===e.pointerId){dragging=null;paint()}
};
let wheeled=0;
atlas.onwheel=e=>{
 if(e.ctrlKey||mode!=='atlas'||Math.abs(e.deltaY)<3)return;
 e.preventDefault();
 if(performance.now()-wheeled>420){choose(active-Math.sign(e.deltaY));wheeled=performance.now()}
};
function swipe(el,onMove,onTap){
 let start;
 el.addEventListener('pointerdown',e=>{start=[e.clientX,e.clientY]});
 el.addEventListener('pointercancel',()=>start=null);
 el.addEventListener('pointerup',e=>{
  if(!start)return;
  const dx=e.clientX-start[0],dy=e.clientY-start[1];start=null;
  if(Math.max(Math.abs(dx),Math.abs(dy))>34)onMove(Math.abs(dx)>Math.abs(dy)?-Math.sign(dx):-Math.sign(dy));
  else if(onTap)onTap();
 });
}
swipe($('stops'),dir=>choose(active-dir));
swipe($('stage'),dir=>step(dir),()=>viewer.classList.toggle('quiet'));
const texture=new Image();
function initGlobe(){
 try{drawEarth=createEarth(canvas,texture)}
 catch(error){
  console.warn(error);
  const replacement=document.createElement('canvas');
  replacement.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none';
  canvas.after(replacement);drawEarth=cpuEarth(replacement,texture);
 }
 paint();
}
texture.onload=initGlobe;texture.src='globe.jpg';
canvas.addEventListener('webglcontextlost',e=>e.preventDefault());
canvas.addEventListener('webglcontextrestored',initGlobe);
window.addEventListener('resize',()=>paint());
setInterval(()=>{
 if(!document.hidden&&mode==='atlas'&&!busy&&!dragging&&!free&&!panel.open&&!reduced.matches&&drawEarth&&canvas.getContext('webgl')){
  drift=2.3*Math.sin(performance.now()/20500);paint();
 }
},150);
function navigate(path,replace=false){
 const hash='#'+path;
 if(location.hash!==hash)history[replace?'replaceState':'pushState'](null,'',hash);
 render();
}
function render(){
 cancel();
 if(panel.open)panel.close();
 const parts=location.hash.slice(1).split('/'),i=visits.findIndex(v=>v.id===parts[0]);
 const old=mode,prior=active;
 if(i>=0)active=i;
 const v=visits[active];
 mode=i<0?'atlas':parts[1]?'viewer':'cover';
 if(mode!=='viewer'||prior!==active)play(false);
 $('cover').hidden=mode!=='cover';viewer.hidden=mode!=='viewer';
 atlas.inert=mode!=='atlas';
 atlas.style.transitionDelay=mode==='cover'?'700ms':'0s';
 atlas.style.visibility=mode==='atlas'?'visible':'hidden';
 document.title=mode==='atlas'?'Elsewhere — A photographic atlas':v.name+' · Elsewhere';
 if(mode==='atlas'){
  if(old!=='atlas'){free=false;position=preset(active);drift=0}
  labels();paint();
  if(parts[0]==='journeys'||parts[0]==='about')showPanel(parts[0]);
  return;
 }
 if(mode==='cover'){
  $('period').textContent=v.date;$('place').textContent=v.name;
  $('coverPhoto').src=imgPath(v.cover);
  $('coverPhoto').alt=v.photos.find(p=>p[0]===v.cover)[2];
  warm(v.photos[0][0]);return;
 }
 slide=limit((parseInt(parts[1],10)||1)-1,0,v.photos.length-1);
 const [id,title,alt]=v.photos[slide];
 const img=warm(id);img.alt=alt;img.draggable=false;
 const stage=$('stage');
 if(prior!==active||old!=='viewer')stage.replaceChildren();
 const oldPhoto=stage.lastElementChild;
 stage.append(img);
 if(oldPhoto){
  const retire=()=>setTimeout(()=>oldPhoto.remove(),500);
  if(img.complete)retire();else img.addEventListener('load',retire,{once:true});
 }
 viewer.classList.remove('quiet');
 $('scene').textContent=title;
 $('count').textContent=String(slide+1).padStart(2,'0')+' / '+String(v.photos.length).padStart(2,'0');
 const last=slide===v.photos.length-1;
 $('continue').hidden=!last;
 $('continue').textContent=visits[active+1]?.name||'Atlas';
 $('nextPhoto').setAttribute('aria-label',last?(visits[active+1]?'Continue to '+visits[active+1].name:'Return to atlas'):'Next photograph');
 if(!last)warm(v.photos[slide+1][0]);
 else if(visits[active+1])warm(visits[active+1].cover);
 if(playing)play(true);
}
function step(dir){
 const v=visits[active];
 if(mode!=='viewer')return;
 const n=slide+dir;
 if(n<0){navigate(v.id,true);return}
 if(n<v.photos.length){navigate(v.id+'/'+(n+1),true);return}
 play(false);
 if(!visits[active+1]){navigate('atlas',true);return}
 const from=active;
 navigate('atlas',true);active++;labels();
 animate(preset(active),2450,()=>navigate(visits[active].id,true),from);
}
function play(on){
 clearTimeout(autoTimer);playing=on;
 $('auto').setAttribute('aria-label',on?'Pause slideshow':'Play slideshow');
 $('auto').firstElementChild.firstElementChild.setAttribute('href',on?'#pause':'#play');
 if(on)autoTimer=setTimeout(()=>step(1),5000);
}
$('enter').onclick=()=>navigate(visits[active].id+'/1');
$('prevPhoto').onclick=()=>step(-1);$('nextPhoto').onclick=()=>step(1);
$('auto').onclick=()=>play(!playing);
$('expand').hidden=!document.fullscreenEnabled;
$('expand').onclick=async()=>{
 try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}
 catch{viewer.classList.toggle('quiet')}
};
document.addEventListener('fullscreenchange',()=>{
 $('expand').firstElementChild.firstElementChild.setAttribute('href',document.fullscreenElement?'#collapse':'#full');
 $('expand').setAttribute('aria-label',document.fullscreenElement?'Exit full screen':'Full screen');
});
function showPanel(which){
 play(false);
 const content=$('contents'),v=visits[active];
 $('heading').textContent=which==='about'?'About Elsewhere':which==='journeys'?'Journeys':v.name;
 content.replaceChildren();content.className='';
 if(which==='about'){
  content.innerHTML='<p>Elsewhere is Patryk Stachowiak’s photographic atlas. Explore cities, landscapes and landmarks by spinning the globe or moving through the timeline.</p><p>This preview uses sample dates and photographs by Unsplash contributors. The pins represent destinations. The arcs illustrate connections between visits.</p><p>Choose a place, then open its photograph. Swipe through a journey or use the arrow keys. Tap a photo to hide the controls.</p><details><summary>Photography and map credits</summary></details>';
  const details=content.querySelector('details');
  visits.forEach(t=>{
   const list=document.createElement('ul');
   list.innerHTML=t.photos.map(([id,name])=>{
    const [url,user]=sources[id];return '<li>'+name+' · <a target="_blank" rel="noopener" href="https://unsplash.com'+url+'">@'+user+'</a></li>';
   }).join('');
   details.append(t.name,list);
  });
  details.insertAdjacentHTML('beforeend','<p>Earth imagery adapted from NASA Blue Marble and nighttime imagery via <a href="https://github.com/vasturiano/three-globe/tree/master/example/img">three-globe</a>, with additional cloud and light textures from <a href="https://threejs.org/examples/textures/planets/">three.js</a>.</p>');
 }else{
  const grid=which==='photos';
  content.className=grid?'tiles thumbs':'tiles';
  const items=grid?v.photos:visits.slice().reverse();
  items.forEach((item,i)=>{
   const b=document.createElement('button');b.className='tile';
   b.innerHTML='<img alt="" src="'+imgPath(grid?item[0]:item.cover+'-small')+'">'+(grid?item[1]:'<small>'+item.short+'</small>'+item.name);
   b.onclick=()=>{
    panel.close();
    if(grid)navigate(v.id+'/'+(i+1),true);
    else{navigate('atlas',true);openVisit(visits.indexOf(item))}
   };
   content.append(b);
  });
 }
 panel.showModal();panel.scrollTop=0;
}
$('grid').onclick=()=>showPanel('photos');
function closePanel(){if(mode==='atlas')navigate('atlas',true);else panel.close()}
$('close').onclick=closePanel;
panel.oncancel=e=>{e.preventDefault();closePanel()};
panel.onclick=e=>{const r=panel.getBoundingClientRect();if(e.target===panel&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))closePanel()};
window.addEventListener('hashchange',render);
window.addEventListener('keydown',e=>{
 if(panel.open||e.altKey||e.ctrlKey||e.metaKey)return;
 const dir=['ArrowRight','ArrowDown'].includes(e.key)?1:['ArrowLeft','ArrowUp'].includes(e.key)?-1:0;
 if(dir){
  e.preventDefault();
  if(mode==='atlas')choose(active-dir);
  else if(mode==='cover')navigate(dir>0?visits[active].id+'/1':'atlas');
  else step(dir);
 }else if(e.key==='Escape')navigate('atlas');
 else if(e.key==='Enter'&&e.target===document.body){
  if(mode==='atlas')openVisit(active);else if(mode==='cover')$('enter').click();
 }else if(e.key===' '&&mode==='viewer'&&e.target===document.body){e.preventDefault();play(!playing)}
});
document.addEventListener('visibilitychange',()=>{if(document.hidden)play(false)});
render();
