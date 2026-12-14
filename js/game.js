const icon=id=>'<svg aria-hidden="true"><use href="#'+id+'"/></svg>';
const defaults={mode:'check',speed:'1',speech:true,sfx:true,ambient:!matchMedia('(prefers-reduced-motion: reduce)').matches,highlight:false};
const key='guru.soda.v1';
let saved={};
try {saved=JSON.parse(localStorage.getItem(key))||{}} catch{}
const prefs={...defaults,...saved.prefs};
let medals=saved.medals||{},level=0,items=[],historyList=[],custom=[],wonBefore=false,screen='home';
const complete=()=>LEVELS.every((_,i)=>medals[i]);
let customPage=0;
const current=()=>LEVELS[level]||{title:'Custom Level'+(custom.length>18?' · '+(customPage+1)+' / '+Math.ceil(custom.length/18):''),words:custom.slice(customPage*18,customPage*18+18)};
function save(){try{localStorage.setItem(key,JSON.stringify({medals,prefs}))}catch{}}
function shuffle(a){
  for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
  return a;
}
function show(next){
  screen=next;sound.stop();
  for(const name of ['home','choose','game','master'])$(name).hidden=name!==next;
  $('actors').hidden=!['game','master'].includes(next);
  stage.classList.toggle('champion',next==='master');
  stage.classList.toggle('cover',next==='home');
  $('backBtn').hidden=next==='home';
  $('backBtn').querySelector('span').textContent=next==='choose'?'Home':'Levels';
  pose(0);
  layout();
}
function choose(){
  show('choose');
  $('machines').replaceChildren();
  LEVELS.forEach(({title,hint},i)=>{
    const card=document.createElement('button');
    card.className='machineCard';
    card.innerHTML='<img alt="" src="assets/vending-machines/'+i+'.webp"><span>Level '+(i+1)+'</span><strong>'+title+'</strong><small>'+hint+'</small>'+(medals[i]?icon('star'):'');
    if(medals[i])card.setAttribute('aria-label',title+' completed');
    card.onclick=()=>begin(i);
    $('machines').append(card);
  });
}
function begin(i) {
  if(moving)return;
  level=i;wonBefore=!!medals[level];historyList=[];
  const words=shuffle([...current().words]);
  let designs=[];
  while(designs.length<words.length)designs.push(...shuffle(Array.from({length:12},(_,i)=>i)));
  items=words.map((word,j)=>({word,id:designs[j],taken:false}));
  show('game');
  $('machine').dataset.level=level;
  $('title').textContent=(level<LEVELS.length?'Level '+(level+1)+' · ':'')+current().title;
  $('party').hidden=true;
  draw();
  sound.effect('tap');
}
function highlight(word){
  if(!prefs.highlight)return word;
  if(level===2)return word.replace(/([aeiou])([^aeiou])e$/,'<mark>$1</mark>$2<mark>e</mark>');
  return word.replace(level===0?/[aeiou]/g:level===1?/sh|ch|th/g:level===3?/ph|ou|ow|ee|ai|oo|oi|oy/g:/sh|ch|th|ph|ou|ow|ee|ai|oo|oi|oy/g,'<mark>$&</mark>');
}
function makeDrink(item,mini=false) {
  const obj=document.createElement('span');
  obj.className='drink'+(item.id>=4&&item.id<8?' bottle':'');
  obj.innerHTML='<img draggable="false" alt="" src="assets/drinks/'+item.id+'.webp"><span class="word">'+(mini?item.word:highlight(item.word))+'</span>';
  return obj;
}
function fit(root){
  for(const label of root.querySelectorAll('.word')){
    const w=label.parentElement.offsetWidth*.88;
    label.style.fontSize='';
    if(label.offsetWidth>w)label.style.fontSize=(parseFloat(getComputedStyle(label).fontSize)*w/label.offsetWidth)+'px';
  }
}
function mini(parent,item){
  const tile=document.createElement('div');tile.className='mini';
  if(item)tile.append(makeDrink(item,true));
  parent.append(tile);
}
function draw(){
  const rack=$('rack'),n=items.length;
  const cols=tall?(n===16?4:3):compact?(n>16?5:4):(n===16?4:n>15?6:5);
  const rows=Math.ceil(n/cols);
  rack.replaceChildren();
  rack.style.gridTemplateRows='repeat('+rows+',minmax(0,1fr))';
  let cw=Math.min(182,rack.clientWidth/cols-9),ch=Math.min(184,rack.clientHeight/rows-19,cw*1.35);
  cw=Math.min(cw,ch*1.17);
  rack.style.setProperty('--cw',cw+'px');
  rack.style.setProperty('--ch',ch+'px');
  rack.style.setProperty('--word',Math.min(ch*.27,cw*.34,49)+'px');
  let row;
  items.forEach((item,j)=>{
    if(j%cols===0){
      row=document.createElement('div');row.className='row';
      row.style.setProperty('--cols',Math.min(cols,n-j));rack.append(row);
    }
    const place=document.createElement('div');place.className='place';row.append(place);
    if(item.taken)return;
    const take=document.createElement('button');take.className='take';take.setAttribute('aria-label',item.word);
    take.append(makeDrink(item));take.onclick=()=>collect(item,place,j);place.append(take);
    if(prefs.mode==='practice'&&prefs.speech&&RECORDED.has(item.word)){
      const listen=document.createElement('button');listen.className='hear';listen.innerHTML=icon('sound');
      listen.setAttribute('aria-label','Listen to '+item.word);
      listen.onclick=()=>{if(!moving){sound.stop();sound.word(item.word)}};
      place.append(listen);
    }
  });
  fit(rack);progress();
}
function progress(){
  const count=historyList.length,total=items.length;
  $('progress').innerHTML='Drinks collected <b>'+count+' / '+total+'</b>';
  $('display').textContent=count===total?'SOLD OUT!':'READY';
  $('undoBtn').disabled=!count||moving;
  $('collection').replaceChildren();
  for(let i=0;i<total;i++)mini($('collection'),historyList[i]);
  fit($('collection'));
  $('voice').innerHTML=icon(prefs.speech && prefs.mode!=='silent'?'sound':'mute')+' '+(prefs.speech?prefs.mode:'silent');
}
function lock(value){
  moving=value;
  for(const el of document.querySelectorAll('#rack button,#backBtn,#settings,#undoBtn,#voice'))el.disabled=value;
}
async function collect(item,place,index){
  if(moving||item.taken||screen!=='game')return;
  lock(true);
  sound.stop();sound.effect('tap');
  if(prefs.mode==='check')sound.word(item.word);
  $('display').textContent='GO!';$('display').classList.add('active');
  const light=$('lights').children[index%12];light.classList.add('on');
  place.querySelector('.hear')?.remove();
  const oldLayout=stage.className;
  if(+prefs.speed){
    await fly(place.querySelector('.drink'),+prefs.speed);
  }
  place.replaceChildren();
  item.taken=true;historyList.push(item);
  light.classList.remove('on');$('display').classList.remove('active');
  lock(false);layout();
  if(oldLayout===stage.className)progress();else draw();
  const target=bounds($('collection').children[historyList.length-1]);
  sparks(target.x+target.w/2,target.y+target.h/2);
  if(historyList.length===items.length)win();
  else sound.effect('got');
}
function win(){
  if(level<LEVELS.length){medals[level]=current().words.map(word=>items.find(x=>x.word===word).id);save()}
  $('party').hidden=false;
  $('score').textContent=items.length+' / '+items.length+' words read';
  $('next').textContent=level>=LEVELS.length-1||complete()?'Finish':'Next level';
  if(level===LEVELS.length && custom.length>(customPage+1)*18)$('next').textContent='Next set';
  sound.effect('win');sound.praise(level%PRAISE.length);cheer();
}
function master(){
  show('master');$('allDrinks').replaceChildren();
  LEVELS.forEach(({words},i)=>words.forEach((word,j)=>mini($('allDrinks'),{word,id:medals[i][j]})));
  fit($('allDrinks'));cheer();sound.effect('win');sound.praise(4);
}
$('start').onclick=()=>{choose();sound.effect('tap')};
$('backBtn').onclick=()=>screen==='choose'?show('home'):choose();
$('undoBtn').onclick=()=>{
  if(moving||!historyList.length)return;
  sound.stop();sound.effect('tap');
  if(!$('party').hidden&&!wonBefore){delete medals[level];save()}
  $('party').hidden=true;pose(0);
  historyList.pop().taken=false;draw();
};
$('next').onclick=()=>{
  if(level===LEVELS.length && custom.length>(customPage+1)*18){customPage++;begin(level)}
  else if(level<LEVELS.length && complete())master();
  else if(level<LEVELS.length-1)begin(level+1);
  else choose();
};
$('again').onclick=()=>begin(level);
$('levels').onclick=$('finish').onclick=choose;
$('lights').innerHTML='<i></i>'.repeat(12);
const modal=$('teacher');
function apply(){
  stage.classList.toggle('still',!prefs.ambient);
  save();
  if(screen==='game')draw();
}
$('voice').onclick=()=>{
  sound.stop();
  const modes=['check','practice','silent'];
  prefs.mode=prefs.speech?modes[(modes.indexOf(prefs.mode)+1)%3]:'check';prefs.speech=true;apply();
};
$('settings').onclick=()=>{
  if(moving)return;
  sound.stop();
  for(let k in defaults){
    if(typeof defaults[k]==='boolean')$(k).checked=prefs[k];else $(k).value=prefs[k];
  }
  $('pick').innerHTML='<option value="">Choose level</option>'+LEVELS.map((a,i)=>'<option value="'+i+'">'+(i+1)+'. '+a.title+'</option>').join('');
  $('restart').disabled=screen!=='game';
  $('shuffle').disabled=screen!=='game'||!$('party').hidden;
  $('notice').textContent='Separate words with commas or new lines. New words play silently.';
  $('reset').textContent='Reset progress';modal.showModal();
};
for(const key of Object.keys(defaults))$(key).onchange=()=>{
  prefs[key]=typeof defaults[key]==='boolean'?$(key).checked:$(key).value;apply();
};
$('done').onclick=()=>modal.close();
$('pick').onchange=()=>{if($('pick').value!==''){modal.close();begin(+$('pick').value)}};
$('restart').onclick=()=>{modal.close();begin(level)};
$('shuffle').onclick=()=>{modal.close();shuffle(items);draw()};
$('reset').onclick=()=>{
  if($('reset').textContent==='Reset progress'){$('reset').textContent='Confirm reset';return}
  medals={};save();modal.close();choose();
};
$('customStart').onclick=()=>{
  const words=$('custom').value.toLowerCase().split(/[,\n]+/).map(x=>x.trim()).filter(Boolean);
  if(!words.length||words.some(w=>!(/^[a-z]+(?:['-][a-z]+)*$/).test(w))){
    $('notice').textContent='Enter English words separated by commas or new lines.';return;
  }
  custom=words;customPage=0;modal.close();begin(LEVELS.length);
};
$('fullBtn').onclick=async()=>{
  try{
    if(document.fullscreenElement)await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
  }catch{$('fullBtn').title='Use browser full screen';}
};
show('home');stage.classList.toggle('still',!prefs.ambient);blinkGirl();
window.addEventListener('load',preloadMotion,{once:true});
document.fonts.ready.then(()=>{if(screen==='game'&&!moving)draw()});
