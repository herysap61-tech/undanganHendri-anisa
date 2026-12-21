/* =========================================================
   PENGATURAN — ubah data mempelai & tanggal di sini
   Jam, alamat, dan nama orang tua ada di index.html
   ========================================================= */
const CONFIG = {
  pria: 'Hendri',
  wanita: 'Anisa',
  priaLengkap: 'Hendri Ardiansah',
  wanitaLengkap: 'Anisa Najwa Luthfiah, S.Pd.',
  inisialPria: 'H',
  inisialWanita: 'A',
  waktuAkad: '2026-12-26T09:00:00+07:00', // format: TAHUN-BULAN-TANGGALTJAM (WIB)
  whatsapp: '62895332230500' // contoh: '6281234567890'; kosong = tidak dikirim
};

/* ===== Isi data ke halaman ===== */
const tanggal = new Intl.DateTimeFormat('id-ID',{weekday:'long',day:'numeric',month:'long',year:'numeric',timeZone:'Asia/Jakarta'}).format(new Date(CONFIG.waktuAkad));
const data = {...CONFIG, i1:CONFIG.inisialPria, i2:CONFIG.inisialWanita, tanggal};
document.querySelectorAll('[data-k]').forEach(e=>e.textContent=data[e.dataset.k]);
document.title = `Undangan Pernikahan ${CONFIG.pria} & ${CONFIG.wanita}`;

/* ===== Persiapan & nama tamu (?to=Nama) ===== */
const $=s=>document.querySelector(s), g=window.gsap;
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
const to=new URLSearchParams(location.search).get('to'); if(to) $('#guest').textContent=to;
document.body.style.overflow='hidden'; $('main').inert=true;

/* ===== Piringan berputar: kecepatan tetap, mulai & berhenti halus ===== */
const disc = g && !calm ? g.to('#disc',{rotation:360,duration:6,repeat:-1,ease:'none',paused:true}) : null;
function spin(play){ if(!disc) return; if(play) disc.play();
  g.to(disc,{timeScale:play?1:0,duration:1.2,ease:'sine.inOut',overwrite:true,onComplete:()=>{if(!play)disc.pause()}}); }

/* ===== Musik ===== */
// pakai assets/music.mp3; bila tidak ada, denting lembut sintetis
const song=$('#song'); let ctx, timer, on=false;
let master;
function chime(){const n=[523,659,784,880,659][Math.random()*5|0],o=ctx.createOscillator(),v=ctx.createGain(),t=ctx.currentTime;
  o.frequency.value=n;v.gain.setValueAtTime(.001,t);v.gain.exponentialRampToValueAtTime(.05,t+.3);v.gain.exponentialRampToValueAtTime(.001,t+3);o.connect(v).connect(master);o.start();o.stop(t+3)}
function fade(to,dur,end){const t=ctx.currentTime;master.gain.cancelScheduledValues(t);master.gain.setValueAtTime(master.gain.value,t);master.gain.setTargetAtTime(to,t,dur/3);
  if(g){g.killTweensOf(song);g.to(song,{volume:to*.8,duration:dur,ease:'sine.inOut',onComplete:end})}else{song.volume=to*.8;end&&end()}}
function music(play){on=play;$('#music').setAttribute('aria-pressed',play);spin(play);clearInterval(timer);
  if(!ctx){ctx=new (window.AudioContext||window.webkitAudioContext)();master=ctx.createGain();master.gain.value=0;master.connect(ctx.destination);song.volume=0}
  ctx.resume();
  if(!play){fade(0,1.2,()=>song.pause());return}
  song.play().catch(()=>{if(on){clearInterval(timer);timer=setInterval(chime,900)}});fade(1,4)}
$('#music').onclick=()=>music(!on);

/* ===== Kelopak jatuh ===== */
function petals(){if(calm||!g)return;for(let i=0;i<9;i++){const p=new Image();p.src=`./assets/petal-${i%3+1}.webp`;p.alt='';p.className='pointer-events-none select-none';
  p.style.cssText=`position:fixed;top:-60px;left:${Math.random()*100}%;width:${18+Math.random()*16}px;z-index:35;pointer-events:none`;$('#card').append(p);
  g.to(p,{y:innerHeight+100,x:Math.random()*100-50,rotation:360,duration:7+Math.random()*4,delay:1+i*.45,ease:'sine.inOut',onComplete:()=>p.remove()})}}

/* ===== Buka undangan ===== */
$('#open').onclick=()=>{music(true);$('#music').classList.remove('hidden');document.body.style.overflow='';$('main').inert=false;
  const done=()=>{$('#cover').remove();window.ScrollTrigger&&ScrollTrigger.refresh()};
  if(g&&!calm){g.to('#cover',{yPercent:-100,duration:1.8,ease:'power4.inOut',onComplete:done});intro.delay(.8).play()}else done();petals()};

/* ===== Animasi Hero, parallax & scroll ===== */
let intro;
if(g&&!calm){g.registerPlugin(ScrollTrigger);g.defaults({ease:'power3.out'});
  intro=g.timeline({paused:true})
    .from('#hero .arch',{scale:.95,autoAlpha:0,duration:1.6})
    .from('#hero .mono',{scale:.95,autoAlpha:0,duration:1.4,stagger:.18},'-=1.1')
    .from('#hero .bloom, #hero .deco>img',{autoAlpha:0,duration:1.6,stagger:.25},'-=1')
    .from('#hero>p, #hero>h1',{y:18,autoAlpha:0,duration:1.2,stagger:.18},'-=1.2');
  g.utils.toArray('.px').forEach((e,i)=>{const d=14+i%3*9;
    g.fromTo(e,{y:d},{y:-d,ease:'sine.inOut',scrollTrigger:{trigger:e.closest('section'),start:'top bottom',end:'bottom top',scrub:1.5}})});
  g.utils.toArray('.reveal').forEach(e=>g.from(e,{autoAlpha:0,y:20,duration:1.3,scrollTrigger:{trigger:e,start:'top 85%'}}));
  g.utils.toArray('.div').forEach(e=>g.from(e,{scaleX:.3,autoAlpha:0,duration:1.5,scrollTrigger:{trigger:e,start:'top 90%'}}));
}

/* ===== Hitung mundur real-time ===== */
const target = new Date(CONFIG.waktuAkad);
$('#count').className='grid grid-cols-4 gap-2';
$('#count').innerHTML=['Hari','Jam','Menit','Detik'].map(l=>`<div class="box"><b class="block font-serif font-medium text-4xl">00</b>${l}</div>`).join('');
const angka=[...document.querySelectorAll('#count b')];
function tick(){ const s=Math.max(0,Math.floor((target-Date.now())/1000));
  [s/86400,s/3600%24,s/60%60,s%60].forEach((v,i)=>angka[i].textContent=String(Math.floor(v)).padStart(2,'0'));
  if(!s) $('#count').innerHTML='<p class="col-span-4">Hari bahagia telah tiba.</p>', clearInterval(jam); }
const jam=setInterval(tick,1000); tick();

/* ===== RSVP & ucapan ===== */
let list=[];try{list=JSON.parse(localStorage.getItem('wishes'))||[]}catch(e){}
function draw(){$('#wishes').replaceChildren(...list.map(w=>{const li=document.createElement('li'),b=document.createElement('b'),p=document.createElement('p');
  li.className='border-b border-rose/30 pb-3';b.textContent=`${w.nama} (${w.hadir})`;p.textContent=w.ucapan;li.append(b,p);return li}))}
draw();
$('#rsvp').onsubmit=e=>{e.preventDefault();const d=Object.fromEntries(new FormData(e.target));list.unshift(d);
  if(CONFIG.whatsapp) window.open(`https://wa.me/${CONFIG.whatsapp}?text=`+encodeURIComponent(`Nama: ${d.nama}\nKehadiran: ${d.hadir}\nJumlah: ${d.jumlah}\nUcapan: ${d.ucapan}`),'_blank');try{localStorage.setItem('wishes',JSON.stringify(list))}catch(x){}
  draw();e.target.reset();$('#status').textContent=CONFIG.whatsapp?'Lanjutkan dengan menekan kirim di WhatsApp.':'Ucapan tersimpan di perangkat ini.'};
