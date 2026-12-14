const $ = id => document.getElementById(id);
const stage = $('stage');
let compact = false, tall = false, scale = 1, moving = false;
function layout() {
  if (!moving) {
    compact = innerWidth / innerHeight < 1.12;
    tall = innerWidth / innerHeight < .589;
  }
  const [w,h] = compact ? [1000,tall?1920:1440] : [1600,900];
  scale = Math.min(innerWidth/w,innerHeight/h);
  stage.classList.toggle('portrait',compact);
  stage.classList.toggle('tall',tall);
  stage.style.transform = 'scale('+scale+')';
}
const strips=[],actor=$('girl').getContext('2d');
let currentPose=-1,requestedPose=0;
function loadStrip(n){
  if(strips[n])return strips[n].ready;
  const img=strips[n]=new Image();
  img.src='assets/characters/girl/strip'+n+'.webp';
  img.ready=img.decode().then(()=>{img.loaded=true;pose(requestedPose)}).catch(()=>{img.failed=true});
  return img.ready;
}
function pose(index) {
  requestedPose=index;
  if(index===currentPose)return;
  const n=Math.floor(index/7);
  if(!strips[n]?.loaded){loadStrip(n);return}
  actor.clearRect(0,0,448,600);
  actor.drawImage(strips[n],index%7*448,0,448,600,0,0,448,600);
  currentPose=index;
}
async function preloadMotion(){
  for(let n=0;n<9;n++)await loadStrip(n);
}
function bounds(el) {
  const box=el.getBoundingClientRect(), parent=stage.getBoundingClientRect();
  return {x:(box.left-parent.left)/scale,y:(box.top-parent.top)/scale,w:box.width/scale,h:box.height/scale};
}
function sparks(x,y,celebrate=false) {
  if (!prefs.ambient) return;
  for(let i=0;i<(celebrate?62:9);i++){
    const bit=document.createElement('span'), a=i*2.4;
    bit.style.cssText='position:absolute;z-index:11;pointer-events:none;left:'+x+'px;top:'+y+'px';
    if(celebrate) bit.style.cssText+=';width:14px;height:26px;border-radius:4px;background:'+['#ffb721','#e43235','#139aab','#8555d9'][i%4];
    else bit.innerHTML=icon('star');
    stage.append(bit);
    const dx=Math.cos(a)*(celebrate?200+Math.random()*580:95);
    const dy=celebrate?300+Math.random()*670:Math.sin(a)*97;
    bit.animate([{transform:'scale(.3)'},{transform:'translate('+dx*.65+'px,'+(celebrate?-Math.random()*310:dy*.56)+'px) rotate(140deg)',offset:.33},{transform:'translate('+dx+'px,'+dy+'px) rotate(350deg)',opacity:0}],{duration:celebrate?1660:560,easing:'ease-out'}).onfinish=()=>bit.remove();
  }
}
function cheer() {
  pose(2);
  if(prefs.ambient) $('cat').animate([{translate:'0'},{translate:'0 -64px',offset:.3},{translate:'0'},{translate:'0 -28px',offset:.77},{translate:'0'}],{duration:780});
  sparks(compact?500:800,compact?410:240,true);
}
function blinkGirl(){
  if(!moving && prefs.ambient && !$('actors').hidden && !$('game').hidden && $('party').hidden && !document.hidden){
    pose(1);
    setTimeout(()=>{if(!moving && $('party').hidden && $('master').hidden)pose(0)},117);
  }
  setTimeout(blinkGirl,3400+Math.random()*3000);
}
function fly(drink,rate) {
  const start=bounds(drink), glass=bounds($('glass')), girl=bounds($('girl')), size=girl.w/560;
  const catHead=$('cat').querySelector('.head');
  const front=document.createElement('canvas');
  front.width=448;front.height=600;
  const fingers=front.getContext('2d');
  front.id='girlFront'; front.style.zIndex=8;
  const cx=start.x+start.w/2,cy=start.y+start.h/2;
  const landingX=girl.x+448*size,landingY=girl.y+656*size;
  const edge=glass.y+glass.h;
  const label=drink.querySelector('.word');
  label.style.fontSize=getComputedStyle(label).fontSize;
  drink.style.cssText='z-index:7;width:'+start.w+'px;height:'+start.h+'px';
  stage.append(drink);
  const dur=2950;
  let previous=0,last=performance.now(),time=0,frontFrame=-1;
  function paint(x,y,s,r=0,clip='none'){
    drink.style.transform='translate(-50%,-50%) scale('+s+') rotate('+r+'deg)';
    drink.style.left=x+'px'; drink.style.top=y+'px';drink.style.clipPath=clip;
  }
  return new Promise(resolve=>{
    function tick(now){
      let dt=now-last;last=now;
      if(!document.hidden && !$('teacher').open)time+=Math.min(130,Math.max(0,dt))*rate;
      const t=time,frame=t<600?0:Math.min(62,3+Math.round((t-600)/40));
      pose(frame);
      const [x,y]=GRIP[frame];
      const factor=size*74/start.h;
      if(previous<230 && t>=230) sound.effect('vend');
      if(previous<960 && t>=960) {
        sound.effect('drop');
        $('cat').animate([{translate:'0'},{translate:'0 -19px'},{translate:'0'}],{duration:280/rate});
      }
      if(prefs.ambient && t<1850){
        catHead.style.animation='none';
        catHead.style.transform='rotate('+Math.min(37,Math.max(0,(t-300)*.052))+'deg)';
      }else catHead.style.cssText='';
      if(t<236){
        drink.style.filter='drop-shadow(0 0 15px #fff278)';
        paint(cx,cy-7,1+.11*Math.sin(t/236*Math.PI));
      }else if(t<810){
        const u=(t-236)/574, s=1-.28*u;
        const yy=cy+(edge+start.h*.55-cy)*u*u;
        const hidden=Math.max(0,(yy+start.h*s/2-edge)/s);
        drink.style.filter='none';
        paint(cx+(landingX-cx)*u*u*.35,yy,s,Math.sin(u*Math.PI)*15,'inset(0 0 '+hidden+'px 0)');
      }else if(t<1530){
        const u=Math.min(1,(t-810)/150), bounce=Math.max(0,(t-960)/260);
        const yy=landingY-58*size*(1-u*u)-(bounce<1?Math.abs(Math.sin(bounce*Math.PI*2))*(1-bounce)*17*size:0);
        paint(landingX,yy,factor,0,'inset('+Math.max(0,(landingY-yy)/factor-3)+'px 0 0)');
      }else if(t<2580){
        const into=Math.min(1,Math.max(0,(t-2390)/170));
        const dx=30-30*Math.min(1,(t-1530)/760);
        const xx=girl.x+(x+dx)*size, yy=girl.y+(y-69)*size;
        paint(xx,yy,factor*(1-.23*into),0,'inset(0 0 '+(into*100)+'% 0)');
        if(frontFrame!==frame){
          fingers.clearRect(0,0,448,600);
          const fx=x*.8-17,fy=(y-100)*.8-17;
          fingers.drawImage($('girl'),fx,fy,34,34,fx,fy,34,34);
          front.style.clipPath='circle(18px at '+x+'px '+(y-100)+'px)';
          frontFrame=frame;
        }
        if(!front.isConnected)stage.append(front);
      }else{
        front.remove(); drink.style.visibility='hidden';
        if(previous<2580)sparks(girl.x+145*size,girl.y+490*size);
      }
      previous=t;
      if(t<dur)requestAnimationFrame(tick);
      else{drink.remove();front.remove();drink.style.cssText='';label.style.fontSize='';pose(0);resolve()}
    }
    requestAnimationFrame(tick);
  });
}
document.addEventListener('visibilitychange',()=>stage.classList.toggle('paused',document.hidden));
window.addEventListener('resize',()=>{layout();if(!moving && !$('game').hidden)draw()});
