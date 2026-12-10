(function(){
'use strict';
var d=document,W=window;
var S=JSON.parse(JSON.stringify(W.PORTFOLIO_CONTENT||{}));
var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
var touch=matchMedia('(hover: none)').matches;
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function url(u){u=String(u||'').trim();return /^(https:\/\/|mailto:|tel:|#|assets\/|\/api\/file\?p=uploads\/)/i.test(u)&&!/\.\./.test(u)?u:'#'}
function ext(u){return /^https:\/\//i.test(String(u||''))?' target="_blank" rel="noopener"':''}
function lines(a){return (a||[]).filter(function(x){return String(x).trim()})}
function $(s,r){return (r||d).querySelector(s)}
function $$(s,r){return [].slice.call((r||d).querySelectorAll(s))}
function store(k,v){try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){return null}}

// ---------- theme ----------
function applyTheme(){var t=store('pv-theme')||S.theme.default||'auto';
  if(t==='auto')t=matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';
  d.documentElement.dataset.theme=t;
  var r=d.documentElement.style;if(S.theme.p)r.setProperty('--p',S.theme.p);['y','b','g'].forEach(function(k){if(S.theme[k]&&t==='light')r.setProperty('--'+k,S.theme[k]);else r.removeProperty('--'+k)})}

// ---------- section renderers ----------
var SEC={
hero:function(h){return '<div class="hero" id="top"><div>'+
 (h.pill?'<a class="pill" href="#contact">'+esc(h.pill)+'</a>':'')+
 '<h1>'+esc(h.greeting)+' <mark class="nm" aria-label="'+esc(h.name)+'">'+Array.from(String(h.name||'')).map(function(ch,i){return '<span aria-hidden="true" style="--i:'+i+'">'+(ch===' '?'&nbsp;':esc(ch))+'</span>'}).join('')+'</mark></h1>'+
 '<div class="role">'+esc(h.rolePrefix)+' <b id="ty"></b><span class="cur"></span></div>'+
 '<p class="lead">'+esc(h.lead)+'</p><div class="btns">'+
 (h.buttons||[]).map(function(b,i){return '<a class="btn'+(i%2?' alt':'')+' burst" href="'+esc(url(b.url))+'"'+ext(b.url)+'>'+esc(b.label)+'</a>'}).join('')+
 '</div></div>'+
 (h.character!==false?'<div class="me"><div class="stage" id="char" role="img" aria-label="Illustrated portrait of '+esc(h.name)+' that follows your cursor"><canvas id="cv" width="400" height="655"></canvas><div class="bub" id="bub"></div></div>'+
 '</div>':'')+
 '</div>'},
words:function(){var w=lines(S.marquee);if(!w.length)return '';
 return '<div class="bw" id="bw" aria-hidden="true"><div class="bwt" id="bwt">'+w.concat(w).map(function(x){return '<span>'+esc(x)+'</span>'}).join('<i></i>')+'</div></div>'},
about:function(a){
 var cards=(a.cards||[]).map(function(c,ci){return '<article style="--d:'+(ci*90)+'ms" class="st-in tile c-'+esc(c.color||'y')+(c.wide?' wide':'')+' tilt"><span class="lab">'+esc(c.label)+'</span><h3>'+esc(c.title)+'</h3><p>'+esc(c.text)+'</p>'+
  (lines(c.chips).length?'<div class="mini">'+lines(c.chips).map(function(x){return '<i>'+esc(x)+'</i>'}).join('')+'</div>':'')+
  (c.note?'<p class="note">'+esc(c.note)+'</p>':'')+'</article>'}).join('');
 var ev=(a.every&&a.every.items&&a.every.items.length)?'<article class="tile every"><span class="lab">'+esc(a.every.label)+'</span><p class="evh">'+(touch?'Tap':'Hover over')+' a card to flip it ↓</p><div class="ev">'+a.every.items.map(function(x){return '<button class="fc" type="button" aria-label="'+esc(x.title)+': flip card"><span class="fi"><span class="ff"><b>'+esc(x.title)+'</b><span class="ft2">'+esc(x.text)+'</span><em>↻</em></span><span class="fb">'+(x.image?'<img src="'+esc(url(x.image))+'" alt="" loading="lazy">':'')+'<span class="fbt">'+esc(x.back||x.title)+'</span></span></span></button>'}).join('')+'</div></article>':'';
 return head(a)+'<div class="ab"><div class="tile intro"><div class="ava blurin">'+(a.portrait?'<img src="'+esc(url(a.portrait))+'" alt="Portrait of '+esc(S.hero.name)+'">':'')+
 '</div><p class="hi">'+esc(a.intro)+'</p>'+(a.scribble?'<p class="scr">'+esc(a.scribble)+'</p>':'')+'</div>'+cards+ev+'</div>'},
skills:function(s){var it=s.items||[];return head(s)+'<div class="sk"><ol class="skl" id="skl">'+it.map(function(c,i){return '<li style="--d:'+(i*60)+'ms" class="st-in'+(i===0?' on':'')+'"><button class="skr" data-i="'+i+'" type="button" aria-expanded="'+(i===0)+'"><span class="skn">'+(i<9?'0':'')+(i+1)+'</span><span class="skt">'+esc(c.title)+'</span><span class="ska" aria-hidden="true">→</span></button><div class="skm"><p>'+esc(c.text)+'</p>'+(lines(c.tools).length?'<div class="mini">'+lines(c.tools).map(function(t){return '<i>'+esc(t)+'</i>'}).join('')+'</div>':'')+'</div></li>'}).join('')+'</ol><div class="skp" id="skp" aria-live="polite"></div></div>'},
exp:function(e){return head(e)+'<div class="tl" id="tl"><i class="tlf" id="tlf"></i>'+(e.items||[]).map(function(it,ii){var has=lines(it.points).length;return '<div style="--d:'+(ii*120)+'ms" class="st-in it'+(ii===0&&has?' open':'')+'"><button class="ith" type="button"'+(has?' aria-expanded="'+(ii===0)+'"':' disabled')+'><span><span class="when">'+esc(it.when)+'</span><span class="itt">'+esc(it.title)+'</span></span>'+(has?'<i class="chev" aria-hidden="true"></i>':'')+'</button>'+
 (has?'<div class="itb"><ul>'+lines(it.points).map(function(p){return '<li>'+esc(p)+'</li>'}).join('')+'</ul></div>':'')+'</div>'}).join('')+'</div>'},
projects:function(p){if(!(p.items||[]).length)return '';return head(p)+'<div class="pjs">'+p.items.map(function(x){return '<a class="pj" href="'+esc(url(x.url))+'"'+ext(x.url)+'><div class="pjl" aria-hidden="true">'+(x.image?'<img src="'+esc(url(x.image))+'" alt="">':esc(x.emoji||'✨'))+'</div><div class="pjt"><small>'+esc(x.tag)+'</small><h3>'+esc(x.title)+'</h3><p>'+esc(x.text)+'</p><span class="pjb">'+esc(x.cta||'Visit →')+'</span></div></a>'}).join('')+'</div>'},
gallery:function(g){var G=g.items||[];if(!G.length)return head(g);
 if(g.layout!=='deck'){var R=[-5,3,-2,4,-3,5,-4,2],Y=[18,-10,26,-4,12,-16,8,20],W=[1,1.18,.92,1.1,.96,1.14,1.04,.9];
  return head(g)+'<div class="spread'+(g.auto!==false?' float':'')+'">'+G.map(function(x,i){return '<figure class="sp" tabindex="0" role="button" aria-label="Open photo: '+esc(x.caption||x.alt||'')+'" data-i="'+i+'" style="--r:'+R[i%8]+'deg;--y:'+Y[i%8]+'px;--w:'+W[i%8]+';--d:'+(i*.7)+'s"><span class="spi"><img src="'+esc(url(x.src))+'" alt="'+esc(x.alt||x.caption)+'" loading="lazy"></span>'+(x.caption?'<figcaption>'+esc(x.caption)+'</figcaption>':'')+'</figure>'}).join('')+'</div>'+(g.note?'<p class="sub dnote">'+esc(g.note)+'</p>':'')}
 return head(g)+'<div class="dwrap"><div class="deck" id="deck" tabindex="0" aria-label="Photo deck: swipe or use the buttons">'+G.map(function(x,i){return '<figure class="dc" data-i="'+i+'"><img src="'+esc(url(x.src))+'" alt="'+esc(x.alt||x.caption)+'" draggable="false" loading="lazy"><figcaption>'+esc(x.caption)+'</figcaption></figure>'}).join('')+'</div>'+
 '<div class="dctl"><button type="button" id="dprev" aria-label="Previous photo">←</button><span id="dcount" aria-live="polite"></span><button type="button" id="dnext" aria-label="Next photo">→</button><button type="button" class="dsh" id="dshuf">🔀 Shuffle</button><button type="button" class="dsh" id="dview">⤢ Full size</button></div></div>'+(g.note?'<p class="sub dnote">'+esc(g.note)+'</p>':'')},
contact:function(c){return '<div class="ct"><h2><span>'+esc(c.title)+'</span></h2><p>'+esc(c.text)+'</p><div class="btns">'+(c.buttons||[]).map(function(b,i){return '<a class="btn'+(i%2?' alt':'')+' burst" href="'+esc(url(b.url))+'"'+ext(b.url)+'>'+esc(b.label)+'</a>'}).join('')+'</div></div>'}
};
function custom(c){return head(c)+'<div class="cus'+(c.image?' wimg':'')+'">'+(c.image?'<img src="'+esc(url(c.image))+'" alt="'+esc(c.alt||'')+'" loading="lazy">':'')+'<div>'+(c.text?'<p class="cust">'+esc(c.text)+'</p>':'')+
 ((c.buttons||[]).length?'<div class="btns">'+c.buttons.map(function(b,i){return '<a class="btn'+(i%2?' alt':'')+'" href="'+esc(url(b.url))+'"'+ext(b.url)+'>'+esc(b.label)+'</a>'}).join('')+'</div>':'')+'</div></div>'}
function head(x){return '<h2>'+esc(x.title1)+' <span>'+esc(x.title2)+'</span></h2>'+(x.sub?'<p class="sub">'+esc(x.sub)+'</p>':'')}
var NAV={about:'About',skills:'Skills',exp:'Experience',projects:'Work',gallery:'Life',contact:'Contact'};

// ---------- render ----------
var timers=[];
function clearTimers(){timers.forEach(clearTimeout);timers=[]}
function render(){
 clearTimers();applyTheme();
 var app=d.getElementById('app');
 if(location.hash==='#mini'){d.title=(S.mini.title||S.meta.title);app.innerHTML=mini();bindCommon();return}
 d.title=S.meta.title;
 S.custom=S.custom||[];var CUS={},cids=S.custom.map(function(c){if(!c.id)c.id=Math.random().toString(36).slice(2,8);CUS['c-'+c.id]=c;return 'c-'+c.id});
 S.sections.order=S.sections.order.filter(function(k){return k.indexOf('c-')!==0||cids.indexOf(k)>=0});
 cids.forEach(function(k){if(S.sections.order.indexOf(k)<0){var ci=S.sections.order.indexOf('contact');S.sections.order.splice(ci<0?S.sections.order.length:ci,0,k)}});
 var vis=(S.sections.order||[]).filter(function(k){return !S.sections.hidden[k]&&(SEC[k]||CUS[k])&&!(k==='projects'&&!(S.projects.items||[]).length)});
 var main=vis.map(function(k){if(k==='hero')return SEC.hero(S.hero);if(k==='words')return SEC.words();if(CUS[k])return '<section id="'+k+'" class="rv">'+custom(CUS[k])+'</section>';return '<section id="'+k+'" class="rv">'+SEC[k](S[k])+'</section>'}).join('');
 app.innerHTML='<div id="prog"></div><header class="top"><div class="wrap"><a class="logo" href="#top">'+esc(S.brand.a)+'<i>.</i>'+esc(S.brand.b)+'</a><nav class="mn">'+
  vis.filter(function(k){return NAV[k]||(CUS[k]&&CUS[k].menu)}).map(function(k){return '<a href="#'+k+'" data-n="'+k+'">'+esc((S.sections.labels||{})[k]||NAV[k]||CUS[k].menu)+'</a>'}).join('')+
  '<button class="tbtn" id="theme" aria-label="Toggle dark mode">🌓</button></nav></div></header>'+
  '<main class="wrap">'+main+'</main><footer class="ft">'+esc(S.footer)+(S.mini.enabled!==false?' · <a href="#mini">mini card</a>':'')+'</footer>'+
  '<button class="totop" id="totop" aria-label="Back to top"><svg viewBox="0 0 44 44" aria-hidden="true"><circle cx="22" cy="22" r="20" pathLength="100"/></svg>↑</button>'+
  '<div class="lb" id="lb" role="dialog" aria-modal="true"><button class="x" aria-label="Close">✕</button><button class="pv" aria-label="Previous photo">‹</button><img id="li" alt=""><p id="lt"></p><button class="nx" aria-label="Next photo">›</button></div>';
 bindCommon();bindSite();
 if(d.body.classList.contains('adm'))$$('.rv').forEach(function(e){e.classList.add('in')});
}
function mini(){var m=S.mini;return '<div class="minip"><div class="mcard rv in">'+(S.about.portrait?'<img src="'+esc(url(S.about.portrait))+'" alt="'+esc(S.hero.name)+'">':'')+
 '<h1>'+esc(m.name||S.hero.name)+'</h1><p class="mh">'+esc(m.headline)+'</p><p class="mb">'+esc(m.bio)+'</p><div class="mlinks">'+
 (m.links||[]).map(function(l){return '<a class="burst" href="'+esc(url(l.url))+'"'+ext(l.url)+'>'+esc(l.label)+'</a>'}).join('')+
 '</div><p class="mfoot"><a href="#">See my full portfolio →</a></p></div><button class="tbtn" id="theme" style="position:fixed;top:14px;right:14px" aria-label="Toggle dark mode">🌓</button></div>'}

function bindCommon(){
 var th=$('#theme');if(th)th.onclick=function(){var t=d.documentElement.dataset.theme==='dark'?'light':'dark';store('pv-theme',t);applyTheme()};
 
}
function bindSite(){
 // typewriter
 var ty=$('#ty'),R=lines(S.hero.roles);
 if(ty&&R.length){var ri=0,ci=0,del=false;(function t(){var w=R[ri%R.length];ty.textContent=w.slice(0,ci);
  if(!del&&ci===w.length){del=true;timers.push(setTimeout(t,1400));return}
  if(del&&ci===0){del=false;ri++}ci+=del?-1:1;timers.push(setTimeout(t,del?40:80))})()}
 // character
 CH.mount();
 // stickers draggable
 $$('.st').forEach(drag);
 // skills filter
 // skills list + detail panel
 var skp=$('#skp'),SK=S.skills.items||[],TINT=['var(--y)','var(--b)','var(--g)','var(--k)'];
 function skill(i,toggle){var li=$$('#skl li');if(!li[i])return;var was=li[i].classList.contains('on');li.forEach(function(x,j){var on=j===i&&!(toggle&&was&&innerWidth<=760);x.classList.toggle('on',on);$('.skr',x).setAttribute('aria-expanded',on)});
  if(!skp)return;var c=SK[i];skp.textContent='';skp.style.setProperty('--tint',TINT[i%4]);var ic=el('div',c.icon,'skic'),h=el('h3',c.title),pp=el('p',c.text);skp.appendChild(ic);skp.appendChild(h);skp.appendChild(pp);
  if(lines(c.tools).length){var m=el('div',null,'mini');lines(c.tools).forEach(function(t){m.appendChild(el('i',t))});skp.appendChild(m)}
  skp.classList.remove('sw');void skp.offsetWidth;skp.classList.add('sw')}
 $$('#skl .skr').forEach(function(b){var i=+b.dataset.i;b.addEventListener('click',function(){skill(i,true)});if(!touch){b.addEventListener('mouseenter',function(){skill(i)});b.addEventListener('focus',function(){skill(i)})}});
 if(SK.length)skill(0);
 // gallery lightbox
 var lb=$('#lb'),gi=0,G=(S.gallery.items||[]);
 function show(i){if(!G.length)return;gi=(i+G.length)%G.length;$('#li').src=url(G[gi].src);$('#li').alt=G[gi].alt||G[gi].caption||'';$('#lt').textContent=G[gi].caption||'';lb.classList.add('on')}
 $$('.sp').forEach(function(f){function o(){show(+f.dataset.i)}f.onclick=o;f.onkeydown=function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();o()}}});
 // shuffle deck
 var deck=$('#deck');if(deck){var cards=$$('.dc',deck),order=cards.map(function(_,i){return i}),ang=cards.map(function(_,i){return [-4,3,-2,5,-5,2,-3,4][i%8]});
  function lay(){order.forEach(function(ci,k){var c=cards[ci];c.style.zIndex=cards.length-k;c.style.transform='translate('+(k*7)+'px,'+(k*5)+'px) rotate('+(k?ang[ci]:0)+'deg) scale('+(1-k*.035)+')';c.style.opacity=k<4?1:0;c.classList.toggle('top',k===0)});
   $('#dcount').textContent=(order[0]+1)+' / '+cards.length}
  function next(dir,fly){var top=cards[order[0]];if(dir<0){order.unshift(order.pop());lay();return}fly=fly||1;
   top.style.transition='transform .35s cubic-bezier(.4,0,.2,1),opacity .35s';top.style.transform='translate('+(fly*1.3*deck.offsetWidth)+'px,-30px) rotate('+(fly*18)+'deg)';
   setTimeout(function(){order.push(order.shift());top.style.transition='';lay()},reduce?0:260)}
  function shuffle(){cards.forEach(function(c){c.style.transform='translate('+((Math.random()-.5)*260)+'px,'+((Math.random()-.5)*120)+'px) rotate('+((Math.random()-.5)*40)+'deg)'});
   setTimeout(function(){for(var i=order.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=order[i];order[i]=order[j];order[j]=t}lay()},reduce?0:420)}
  var sx=0,sy=0,dx=0,dragging=false,moved=false;
  deck.addEventListener('pointerdown',function(e){var t=e.target.closest('.dc');if(!t||!t.classList.contains('top'))return;dragging=true;moved=false;sx=e.clientX;sy=e.clientY;dx=0;deck.setPointerCapture(e.pointerId);t.style.transition='none'});
  deck.addEventListener('pointermove',function(e){if(!dragging)return;dx=e.clientX-sx;var dy=e.clientY-sy;if(Math.abs(dx)>6)moved=true;cards[order[0]].style.transform='translate('+dx+'px,'+(dy*.3)+'px) rotate('+(dx/14)+'deg)'});
  deck.addEventListener('pointerup',function(){if(!dragging)return;dragging=false;var top=cards[order[0]];top.style.transition='';if(Math.abs(dx)>80)next(1,dx>0?1:-1);else if(!moved)next(1);else lay()});
  deck.addEventListener('keydown',function(e){if(e.key==='ArrowRight')next(1);if(e.key==='ArrowLeft')next(-1)});
  $('#dnext').onclick=function(){next(1)};$('#dprev').onclick=function(){next(-1)};$('#dshuf').onclick=shuffle;$('#dview').onclick=function(){show(order[0])};
  var hold=false,auto=S.gallery.auto!==false&&!reduce;deck.addEventListener('pointerenter',function(){hold=true});deck.addEventListener('pointerleave',function(){hold=false});deck.addEventListener('focusin',function(){hold=true});deck.addEventListener('focusout',function(){hold=false});
  if(auto){var at=setInterval(function(){if(!deck.isConnected){clearInterval(at);return}var r=deck.getBoundingClientRect();if(hold||dragging||d.hidden||r.bottom<0||r.top>innerHeight||$('#lb').classList.contains('on'))return;next(1)},(+S.gallery.speed||3.2)*1000)}
  lay()}
 if(lb){$('.x',lb).onclick=function(){lb.classList.remove('on')};$('.pv',lb).onclick=function(e){e.stopPropagation();show(gi-1)};$('.nx',lb).onclick=function(e){e.stopPropagation();show(gi+1)};
  lb.onclick=function(e){if(e.target===lb)lb.classList.remove('on')};
  var sx=null;lb.addEventListener('touchstart',function(e){sx=e.touches[0].clientX},{passive:true});lb.addEventListener('touchend',function(e){if(sx==null)return;var dx=e.changedTouches[0].clientX-sx;if(Math.abs(dx)>40)show(gi+(dx<0?1:-1));sx=null});
  W.onkeydown=function(e){if(!lb.classList.contains('on'))return;if(e.key==='Escape')lb.classList.remove('on');if(e.key==='ArrowLeft')show(gi-1);if(e.key==='ArrowRight')show(gi+1)}}
 // reveal + active nav
 var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:.1});
 $$('.rv').forEach(function(e){io.observe(e)});
 var no=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting)$$('nav.mn a').forEach(function(a){a.classList.toggle('on',a.dataset.n===e.target.id)})})},{rootMargin:'-45% 0px -50% 0px'});
 $$('main section').forEach(function(s){no.observe(s)});
 // tilt
 if(false)$$('.tilt').forEach(function(el){el.addEventListener('pointermove',function(e){var r=el.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;
  el.style.transform='perspective(700px) rotateY('+(x*8)+'deg) rotateX('+(-y*8)+'deg) translateY(-4px)'});el.addEventListener('pointerleave',function(){el.style.transform=''})});
 // name letters: bounce on hover / tap
 $$('.nm span').forEach(function(l){var go=function(){l.classList.remove('jump');void l.offsetWidth;l.classList.add('jump')};l.addEventListener('mouseenter',go);l.addEventListener('click',go)});
 // spotlight glow follows the pointer on cards
 if(!touch&&!reduce)$$('.tile,.card,.pj,.ff').forEach(function(c){c.classList.add('glow');c.addEventListener('pointermove',function(e){var r=c.getBoundingClientRect();c.style.setProperty('--mx',(e.clientX-r.left)+'px');c.style.setProperty('--my',(e.clientY-r.top)+'px')})});
 // timeline accordion
 $$('.tl .ith').forEach(function(b){b.onclick=function(){var it=b.parentNode,o=!it.classList.contains('open');it.classList.toggle('open',o);b.setAttribute('aria-expanded',o);setTimeout(onScroll,420)}});
 // scrolling words: highlight the hovered word
 var bwt=$('#bwt');if(bwt&&!touch){bwt.addEventListener('pointerover',function(e){if(e.target.tagName==='SPAN'){bwt.classList.add('hov');$$('span',bwt).forEach(function(x){x.classList.toggle('hl',x.textContent===e.target.textContent)})}});bwt.addEventListener('pointerleave',function(){bwt.classList.remove('hov')})}
 $$('.fc').forEach(function(c){c.addEventListener('click',function(){c.classList.toggle('flip')});if(!touch){c.addEventListener('mouseenter',function(){c.classList.add('flip')});c.addEventListener('mouseleave',function(){c.classList.remove('flip')})}});
 if(!touch&&!reduce)$$('.ct .btn,.hero .btn').forEach(function(b){b.addEventListener('pointermove',function(e){var r=b.getBoundingClientRect();b.style.translate=((e.clientX-r.left-r.width/2)*.25)+'px '+((e.clientY-r.top-r.height/2)*.35)+'px'});b.addEventListener('pointerleave',function(){b.style.translate=''})});
 var tt=$('#totop');if(tt)tt.onclick=function(){scrollTo({top:0,behavior:'smooth'})};
 onScroll();
}
function onScroll(){var h=d.documentElement,p=h.scrollTop/(h.scrollHeight-h.clientHeight||1),pr=$('#prog'),tt=$('#totop');if(pr)pr.style.width=(p*100)+'%';if(tt){tt.classList.toggle('on',h.scrollTop>700);tt.style.setProperty('--pg',(p*100).toFixed(1))}
 var bw=$('#bw'),bt=$('#bwt');if(bw&&bt&&!reduce){var r=bw.getBoundingClientRect(),q=(innerHeight-r.top)/(innerHeight+r.height);q=Math.max(0,Math.min(1,q));
  bt.style.transform='translate3d('+(-q*(bt.scrollWidth*.5))+'px,0,0)'}
 var tl=$('#tl'),tf=$('#tlf');if(tl&&tf){var r2=tl.getBoundingClientRect(),q2=Math.max(0,Math.min(1,(innerHeight*.7-r2.top)/r2.height));tf.style.height=(q2*100)+'%'}}
var sq=false;W.addEventListener('scroll',function(){if(sq)return;sq=true;requestAnimationFrame(function(){sq=false;onScroll()})},{passive:true});W.addEventListener('resize',onScroll);

// confetti-ish burst
function burst(x,y){if(reduce)return;var em=['💖','✨','⭐','💫','🌸'];for(var i=0;i<12;i++){var s=d.createElement('span');s.className='fx';s.textContent=em[i%em.length];s.style.left=x+'px';s.style.top=y+'px';d.body.appendChild(s);
 var a=Math.random()*Math.PI*2,r=60+Math.random()*90;s.animate([{transform:'translate(-50%,-50%) scale(.6)',opacity:1},{transform:'translate(calc(-50% + '+Math.round(Math.cos(a)*r)+'px),calc(-50% + '+Math.round(Math.sin(a)*r)+'px)) scale(1.15)',opacity:0}],{duration:800+Math.random()*400,easing:'cubic-bezier(.2,.8,.2,1)'}).onfinish=(function(s){return function(){s.remove()}})(s)}}
function drag(el){var sx,sy,ox=0,oy=0,on=false;el.addEventListener('pointerdown',function(e){on=true;el.setPointerCapture(e.pointerId);sx=e.clientX-ox;sy=e.clientY-oy;el.classList.add('drag')});
 el.addEventListener('pointermove',function(e){if(!on)return;ox=e.clientX-sx;oy=e.clientY-sy;el.style.transform='translate('+ox+'px,'+oy+'px) rotate(-4deg)'});
 el.addEventListener('pointerup',function(){on=false;el.classList.remove('drag')})}

// ---------- character ----------
var CH=(function(){
 var SQ={L:[0,1,2,3,8,9,10,11,12,13,14],R:[0,15,16,17,18,19,20,21,22,23,24,25,26],U:[0,27,28,29,30,31,32,33,34,35,36,37],D:[0,38,39,40,41,42,43,44,45,46,47,48]};
 var JUMP={R:3,L:3},FW=400,FH=655,COLS=10;
 var img=new Image(),ready=false,cv=null,gx=null,stage=null;
 var dir='L',f=0,v=0,tX=0,tY=0,goalDir='L',goalF=0,last=0,run=false,lastInput=0,idleT=0,idleI=0;
 var IDLE=[[-.85,0],[0,0],[.85,0],[0,0],[0,-.8],[0,0],[0,.75],[0,0]];
 img.onload=function(){ready=true;draw();kick()};
 function clamp(x,a,b){return x<a?a:x>b?b:x}
 function mount(){cv=$('#cv');stage=$('#char');if(!cv)return;gx=cv.getContext('2d');gx.imageSmoothingQuality='high';
  if(!img.src&&S.hero.sprite)img.src=url(S.hero.sprite);
  stage.addEventListener('pointerdown',function(e){look(e.clientX,e.clientY);say()});
  if(ready)draw()}
 function idleOn(){return false}
 function choose(){
  var ax=tX<0?-tX:0,ay=Math.abs(tY),h=(dir==='L'||dir==='R'),useH=h?!(ay>ax*1.25):(ax>ay*1.25);
  var nd=useH?(tX<0?'L':'R'):(tY<0?'U':'D'),m=useH?ax:ay;
  goalDir=nd;goalF=clamp((m-.05)/.8,0,1)*(SQ[nd].length-1);if(goalF<.02){goalF=0;goalDir=dir}}
 function frame(k,alpha){gx.globalAlpha=alpha;gx.drawImage(img,(k%COLS)*FW,Math.floor(k/COLS)*FH,FW,FH,0,0,cv.width,cv.height)}
 function draw(){if(!ready||!cv||!cv.isConnected)return;var sq=SQ[dir],n=sq.length-1,i=Math.min(Math.floor(f),n),a=f-i;
  if(JUMP[dir]===i){a=clamp((a-.3)/.4,0,1);a=a*a*(3-2*a)}
  frame(sq[i],1);if(a>.004&&i<n)frame(sq[i+1],a);gx.globalAlpha=1}
 function tick(now){if(!ready||!cv||!cv.isConnected){run=false;return}
  var dt=last?Math.min(.05,(now-last)/1000):.016;last=now;choose();
  var target=goalDir===dir?goalF:0,w=reduce?30:11;v+=(w*w*(target-f)-2*w*v)*dt;f+=v*dt;
  var n=SQ[dir].length-1;if(f<0){f=0;v=0}if(f>n){f=n;v=0}
  if(goalDir!==dir&&f<.04){dir=goalDir;f=0;v=Math.max(v,0)}
  draw();target=goalDir===dir?goalF:0;
  if(Math.abs(target-f)>.002||Math.abs(v)>.002||goalDir!==dir||idleOn())requestAnimationFrame(tick);else{run=false;last=0}}
 function kick(){if(!run&&ready&&cv){run=true;last=0;requestAnimationFrame(tick)}}
 function look(x,y){if(!stage||!stage.isConnected)return;var r=stage.getBoundingClientRect();
  var cx=r.left+r.width/2,dx=x-cx;tX=clamp(dx>0?dx/Math.max(140,(innerWidth-cx)*.8):dx/(innerWidth*.38),-1,1);tY=clamp((y-(r.top+r.height*.28))/(innerHeight*.38),-1,1);lastInput=performance.now();kick()}
 var bt=0;function say(){var F=lines(S.hero.facts),b=$('#bub');if(!F.length||!b)return;b.textContent=F[Math.floor(Math.random()*F.length)];b.classList.add('on');clearTimeout(bt);bt=setTimeout(function(){b.classList.remove('on')},2600)}
 W.addEventListener('pointermove',function(e){if(e.pointerType!=='touch'||e.buttons)look(e.clientX,e.clientY)},{passive:true});
 d.documentElement.addEventListener('mouseleave',function(){tX=0;tY=0;kick()});
 return{mount:mount};
})();

function loader(){var L=S.loader||{};if(L.enabled===false||reduce||location.hash==='#mini')return;
 var o=d.createElement('div');o.id='ld';o.innerHTML='<div class="ldc">'+(S.about.portrait?'<img src="'+esc(url(S.about.portrait))+'" alt="">':'')+'<b>'+esc(L.text||S.hero.name)+'</b></div><div class="ldn"><span id="ldn">0</span><sup>%</sup></div>';d.body.appendChild(o);
 var t0=performance.now(),n=0,done=false,minT=1400,maxT=4500;var spr=new Image();spr.onload=function(){done=true};spr.onerror=function(){done=true};if(S.hero.sprite)spr.src=url(S.hero.sprite);else done=true;
 (function step(now){var el2=now-t0,tgt=done?100:Math.min(92,el2/maxT*100);if(el2>maxT)tgt=100;n+=(Math.max(tgt*Math.min(1,el2/minT),n)-n)*.12+.15;if(n>100)n=100;$('#ldn').textContent=Math.floor(n);
  if(n>=100&&el2>minT){o.classList.add('out');setTimeout(function(){o.remove()},900);return}requestAnimationFrame(step)})(t0)}
loader();
W.addEventListener('hashchange',function(){var m=location.hash==='#mini',was=!!$('.minip');if(m!==was)render()});
render();

// ---------- admin ----------
var ART=null,ASSETS=null,dirty=false,tab='insights';

W.addEventListener('beforeunload',function(e){if(dirty){e.preventDefault();e.returnValue=''}});

var rq=0;function changed(){dirty=true;status('Unsaved changes. Press “Save & publish” to make them live.');clearTimeout(rq);rq=setTimeout(function(){var y=scrollY;render();scrollTo(0,y)},180)}
function status(t,c){var s=$('#adm .stt');if(s){s.textContent=t;s.className='stt'+(c?' '+c:'')}var b=$('#adm .sv');if(b)b.disabled=!dirty}

var DB=null,unlocked=false;
function ss(k,v){try{if(v===undefined)return sessionStorage.getItem(k);if(v===null)sessionStorage.removeItem(k);else sessionStorage.setItem(k,v)}catch(e){return null}}
function hex(b){return [].map.call(new Uint8Array(b),function(x){return ('0'+x.toString(16)).slice(-2)}).join('')}
function derive(pw,salt){var enc=new TextEncoder();return crypto.subtle.importKey('raw',enc.encode(pw),'PBKDF2',false,['deriveBits']).then(function(k){return crypto.subtle.deriveBits({name:'PBKDF2',salt:enc.encode(salt),iterations:150000,hash:'SHA-256'},k,256)}).then(hex)}
function gate(){if($('#adm')||$('#gate'))return;
 if(unlocked||ss('pv-admin')==='1'){unlocked=true;return openAdmin()}
 var g=d.createElement('div');g.id='gate';g.innerHTML='<form class="gbox"><b>🔒 Admin</b><p class="gm">Checking…</p><input type="password" id="gp" autocomplete="current-password" placeholder="Password" hidden><input type="password" id="gp2" autocomplete="new-password" placeholder="Type it again" hidden><div class="gb"><button type="button" class="gx">Cancel</button><button type="submit" class="go" disabled>Unlock</button></div></form>';d.body.appendChild(g);
 var f=$('form',g),m=$('.gm',g),p1=$('#gp'),p2=$('#gp2'),go=$('.go',g),rec=null;$('.gx',g).onclick=function(){g.remove()};
 if(!(W.crypto&&crypto.subtle)){m.textContent='This browser cannot check passwords here. Open the page over https.';return}
 W.claude.use('db').then(function(db){DB=db;if(!db)throw 0;return db.doc('private/admin').get()}).then(function(sn){rec=sn.exists?sn.data():null;p1.hidden=false;go.disabled=false;
  if(rec){m.textContent='Enter your admin password.';go.textContent='Unlock'}else{p2.hidden=false;m.textContent='Create an admin password (at least 6 characters). You will need it every time you open the admin.';go.textContent='Set password'}p1.focus()})
 .catch(function(){m.textContent='The private password store is not available right now. Try again in a moment.'});
 f.onsubmit=function(e){e.preventDefault();var pw=p1.value;if(!rec){if(pw.length<6){m.textContent='Use at least 6 characters.';return}if(pw!==p2.value){m.textContent='The two passwords do not match.';return}
   var salt=hex(crypto.getRandomValues(new Uint8Array(16)));go.disabled=true;derive(pw,salt).then(function(h){return DB.doc('private/admin').set({salt:salt,hash:h,at:Date.now()})}).then(function(){ok()}).catch(function(){go.disabled=false;m.textContent='Could not save the password. Try again.'});return}
  go.disabled=true;derive(pw,rec.salt).then(function(h){if(h===rec.hash)ok();else{go.disabled=false;p1.value='';m.textContent='Wrong password. Try again.';g.classList.remove('shake');void g.offsetWidth;g.classList.add('shake')}})};
 function ok(){unlocked=true;ss('pv-admin','1');g.remove();openAdmin()}}
function lockAdmin(){unlocked=false;ss('pv-admin',null);if(dirty){status('Save or discard your changes before locking.','err');return}var a=$('#adm');if(a)a.remove();d.body.classList.remove('adm')}
function openAdmin(){if($('#adm'))return;if(!unlocked)return gate();d.body.classList.add('adm');
 var a=d.createElement('div');a.id='adm';a.innerHTML='<div class="ah"><b>✎ Site admin</b><button class="cl admtog" title="Show the page">👁</button><button class="lk" title="Lock the admin">🔒</button><button class="sv" disabled>💾 Save &amp; publish</button><button class="cl" title="Close">✕</button></div><div class="stt">Edit anything. The page updates as you type.</div><div class="tabs"></div><div class="bd"></div>';
 d.body.appendChild(a);
 $('.sv',a).onclick=publish;$('.lk',a).onclick=lockAdmin;$$('.cl',a)[1].onclick=closeAdmin;$('.admtog',a).onclick=function(){a.classList.toggle('peek')};
 var T={insights:'📈 Insights',general:'General',hero:'Hero',about:'About',skills:'Skills',exp:'Experience',projects:'Projects',gallery:'Gallery',custom:'＋ Sections',contact:'Contact',mini:'Mini card',backup:'Backup'};
 Object.keys(T).forEach(function(k){var b=el('button',T[k]);b.onclick=function(){tab=k;drawTab()};$('.tabs',a).appendChild(b)});
 drawTab();status('Edit anything. The page updates as you type.')}
function closeAdmin(){if(dirty&&!confirmClose())return;var a=$('#adm');if(a)a.remove();d.body.classList.remove('adm');if(dirty){S=JSON.parse(JSON.stringify(W.PORTFOLIO_CONTENT||{}));dirty=false;render()}}
function confirmClose(){var b=$('#adm .stt');if(b&&b.dataset.warn){return true}if(b){b.dataset.warn=1;status('You have unsaved changes. Press ✕ again to discard them, or Save & publish.','err')}return false}

function publish(){if(!ART){status('Publishing is not available here.','err');return}
 var btn=$('#adm .sv');btn.disabled=true;status('Publishing…');
 var html=buildDoc();
 ART.publish(html).then(function(){dirty=false;status('Published ✓ Everyone now sees the new version.','ok')}).catch(function(e){var m=String(e&&(e.code||e.message)||e);
  btn.disabled=false;status(/conflict/i.test(m)?'Someone saved a newer version. The page will reload to it.':(/not_writer|not_granted/i.test(m)?'Only the site owner can publish.':'Could not publish: '+m),'err')})}
function buildDoc(){return '';var css=d.getElementById('css').textContent,js=d.getElementById('appjs').textContent,json=JSON.stringify(S).replace(/</g,'\\u003c');
 return '<!DOCTYPE html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n<title>'+esc(S.meta.title)+'</title>\n<meta name="description" content="'+esc(S.meta.description)+'">\n<style id="css">'+css+'</style>\n<script id="content" type="application/json">'+json+'<\/script>\n</head>\n<body>\n<div id="app"></div>\n<script id="appjs">'+js+'<\/script>\n</body>\n</html>\n'}

// --- insights (SEO health, worked out from the page itself) ---
function insights(P){var tl=(S.meta.title||'').length,dl=(S.meta.description||'').length;
 var imgs=[];if(S.about.portrait)imgs.push({alt:'portrait'});(S.gallery.items||[]).forEach(function(x){imgs.push({alt:x.alt})});(S.custom||[]).forEach(function(c){if(c.image)imgs.push({alt:c.alt})});
 var withAlt=imgs.filter(function(x){return x.alt&&String(x.alt).trim()}).length;
 var secs={'Hero':[S.hero.lead,S.hero.name].join(' '),'About':[S.about.intro].concat((S.about.cards||[]).map(function(c){return c.title+' '+c.text})).concat((S.about.every.items||[]).map(function(x){return x.title+' '+x.text})).join(' '),
  'What I do':(S.skills.items||[]).map(function(c){return c.title+' '+c.text}).join(' '),'Experience':(S.exp.items||[]).map(function(x){return x.title+' '+lines(x.points).join(' ')}).join(' '),
  'Projects':(S.projects.items||[]).map(function(x){return x.title+' '+x.text}).join(' '),'Snapshots':(S.gallery.items||[]).map(function(x){return x.caption}).join(' '),'Contact':S.contact.text};
 (S.custom||[]).forEach(function(c){secs[(c.title1+' '+c.title2).trim()]=c.text});
 var wc={},total=0;Object.keys(secs).forEach(function(k){var n=String(secs[k]||'').split(/\s+/).filter(Boolean).length;wc[k]=n;total+=n});
 var links=[].concat(S.hero.buttons||[],S.contact.buttons||[],(S.projects.items||[]).map(function(x){return{url:x.url}}));var ext=links.filter(function(l){return /^https:\/\//.test(l.url||'')}).length;
 var checks=[
  ['Title is 30–60 characters',tl>=30&&tl<=60,'Now '+tl+'. Edit it in General → Browser tab title.'],
  ['Description is 70–160 characters',dl>=70&&dl<=160,'Now '+dl+'. Edit it in General → Search description.'],
  ['Every photo has a description',imgs.length===0||withAlt===imgs.length,withAlt+' of '+imgs.length+' photos described. Add them in Gallery.'],
  ['At least 300 words of content',total>=300,total+' words on the page.'],
  ['Your name appears in the title',new RegExp((S.hero.name||'').replace(/[^a-z]/gi,'').slice(0,5),'i').test(S.meta.title||''),'Search engines match people by name.'],
  ['Links to your profiles',ext>=2,ext+' outside links (LinkedIn, Instagram, projects).'],
  ['Shows at least one project',(S.projects.items||[]).length>0,'Add a project in the Projects tab.'],
  ['Works on phones and in dark mode',true,'Built in.']];
 var pass=checks.filter(function(c){return c[1]}).length,score=Math.round(pass/checks.length*100);
 P.appendChild(el('h4','SEO health'));
 var top=el('div',null,'ins');P.appendChild(top);
 var ring=svg('svg',{viewBox:'0 0 120 120',width:120,height:120,role:'img','aria-label':'SEO score '+score+' out of 100'});ring.appendChild(svg('circle',{cx:60,cy:60,r:50,fill:'none',stroke:'#ece7f3','stroke-width':12}));
 ring.appendChild(svg('circle',{cx:60,cy:60,r:50,fill:'none',stroke:score>=75?'#2fb37a':score>=50?'#f2a33a':'#e5484d','stroke-width':12,'stroke-linecap':'round','stroke-dasharray':(score*3.1416).toFixed(1)+' 400',transform:'rotate(-90 60 60)'}));
 var tx=svg('text',{x:60,y:66,'text-anchor':'middle','font-size':28,'font-weight':800,fill:'#231942'});tx.textContent=score;ring.appendChild(tx);top.appendChild(ring);
 var sm=el('div');sm.appendChild(el('b',pass+' of '+checks.length+' checks passed'));sm.appendChild(el('p',score>=75?'Looking good for search.':'A few quick fixes will help people find you.','hint2'));top.appendChild(sm);
 var ul=el('div',null,'chk');checks.forEach(function(c){var r=el('div',null,'ck '+(c[1]?'ok':'no'));r.appendChild(el('span',c[1]?'✓':'✕','ci'));var t=el('div');t.appendChild(el('b',c[0]));if(!c[1])t.appendChild(el('small',c[2]));r.appendChild(t);ul.appendChild(r)});P.appendChild(ul);
 P.appendChild(el('h4','How it looks on Google'));var gp=el('div',null,'gprev');gp.appendChild(el('small','claude.ai › your-portfolio'));gp.appendChild(el('b',S.meta.title||''));gp.appendChild(el('p',(S.meta.description||'').slice(0,160)));P.appendChild(gp);
 P.appendChild(el('h4','Words per section'));var mx=Math.max.apply(null,Object.keys(wc).map(function(k){return wc[k]}).concat([1]));
 var bars=el('div',null,'bars');Object.keys(wc).forEach(function(k){var r=el('div',null,'bar');r.appendChild(el('span',k));var tr=el('i');var fi=el('em');fi.style.width=(wc[k]/mx*100)+'%';tr.appendChild(fi);r.appendChild(tr);r.appendChild(el('b',String(wc[k])));bars.appendChild(r)});P.appendChild(bars);
 P.appendChild(el('h4','What’s on your site'));var st=el('div',null,'stats');[['Sections',(S.sections.order||[]).filter(function(k){return !S.sections.hidden[k]}).length],['Photos',imgs.length],['Skills',(S.skills.items||[]).length],['Projects',(S.projects.items||[]).length],['Links',links.length],['Words',total]].forEach(function(x){var c=el('div');c.appendChild(el('b',String(x[1])));c.appendChild(el('span',x[0]));st.appendChild(c)});P.appendChild(st);
 P.appendChild(el('h4','Clicks and visitors'));P.appendChild(el('p','This page is hosted on claude.ai, where public visitors cannot record anything, so visitor clicks cannot be counted here. When you move the site to your own domain (for example on Vercel), add free analytics there (Vercel Analytics or Google Analytics) and Google Search Console for real click and search graphs.','hint2'))}
function svg(t,a){var e=d.createElementNS('http://www.w3.org/2000/svg',t);Object.keys(a||{}).forEach(function(k){e.setAttribute(k,a[k])});return e}
// --- tiny form builder (values set as properties, never as markup) ---
function el(t,txt,cls){var e=d.createElement(t);if(txt!=null)e.textContent=txt;if(cls)e.className=cls;return e}
function txt(p,label,o,k,opt){opt=opt||{};var l=el('label',null,'f');l.appendChild(el('span',label));var i=opt.multi?el('textarea'):el('input');if(!opt.multi)i.type='text';i.value=o[k]==null?'':o[k];
 i.oninput=function(){o[k]=i.value;changed();if(opt.onchange)opt.onchange()};l.appendChild(i);p.appendChild(l);if(opt.hint)p.appendChild(el('p',opt.hint,'hint2'));return i}
function ln(p,label,o,k,hint){var l=el('label',null,'f');l.appendChild(el('span',label+' (one per line)'));var i=el('textarea');i.value=(o[k]||[]).join('\n');
 i.oninput=function(){o[k]=i.value.split('\n');changed()};l.appendChild(i);p.appendChild(l);if(hint)p.appendChild(el('p',hint,'hint2'))}
function sel(p,label,o,k,opts){var l=el('label',null,'f');l.appendChild(el('span',label));var s=el('select');opts.forEach(function(x){var op=el('option',x[1]);op.value=x[0];s.appendChild(op)});s.value=o[k]||opts[0][0];
 s.onchange=function(){o[k]=s.value;changed()};l.appendChild(s);p.appendChild(l)}
function tog(p,label,o,k,offByDefault){var l=el('label',null,'tog'),c=el('input');c.type='checkbox';c.checked=offByDefault?!!o[k]:o[k]!==false;c.onchange=function(){o[k]=c.checked;changed()};l.appendChild(c);l.appendChild(el('span',label));p.appendChild(l)}
function col(p,label,o,k){var l=el('label',null,'f');l.appendChild(el('span',label));var r=el('div',null,'row'),c=el('input'),t=el('input');c.type='color';t.type='text';c.value=t.value=o[k]||'#000000';
 c.oninput=function(){t.value=c.value;o[k]=c.value;changed()};t.oninput=function(){if(/^#[0-9a-f]{6}$/i.test(t.value)){c.value=t.value;o[k]=t.value;changed()}};r.appendChild(c);r.appendChild(t);l.appendChild(r);p.appendChild(l)}
function image(p,label,o,k){var w=el('div',null,'img'),im=el('img'),c=el('div',null,'c');im.alt='';im.src=o[k]?url(o[k]):'';w.appendChild(im);
 var l=el('label',null,'f');l.appendChild(el('span',label));var i=el('input');i.type='text';i.placeholder='https://… or upload';i.value=o[k]||'';i.oninput=function(){o[k]=i.value;im.src=url(i.value);changed()};l.appendChild(i);c.appendChild(l);
 var u=el('button','⬆ Upload photo','up');u.type='button';u.onclick=function(){pick(function(src){o[k]=src;i.value=src;im.src=src;changed()})};c.appendChild(u);w.appendChild(c);p.appendChild(w)}
function pick(cb){if(!ASSETS){status('Photo upload is not available here. Paste an https:// image link instead.','err');return}var f=el('input');f.type='file';f.accept='image/*';
 f.onchange=function(){var file=f.files[0];if(!file)return;status('Uploading '+file.name+'…');ASSETS.upload(file).then(function(r){cb(r.url||('/_blob/'+r.id));status('Uploaded ✓ Remember to Save & publish.')}).catch(function(e){status('Upload failed: '+(e&&e.message||e),'err')})};f.click()}
function list(p,label,arr,titleOf,fields,blank){p.appendChild(el('h4',label));var box=el('div');p.appendChild(box);
 function draw(){box.textContent='';arr.forEach(function(it,i){var li=el('div',null,'li'),h=el('div',null,'lh'),b=el('div',null,'lb2');var t=el('b',titleOf(it)||'(untitled)');h.appendChild(t);
  [['↑',function(){if(i>0){arr.splice(i-1,0,arr.splice(i,1)[0]);changed();draw()}}],['↓',function(){if(i<arr.length-1){arr.splice(i+1,0,arr.splice(i,1)[0]);changed();draw()}}],['✕',function(){arr.splice(i,1);changed();draw()},'del']].forEach(function(x){var bb=el('button',x[0],'ib'+(x[2]?' del':''));bb.type='button';bb.onclick=function(e){e.stopPropagation();x[1]()};h.appendChild(bb)});
  h.onclick=function(){li.classList.toggle('open')};fields(b,it,function(){t.textContent=titleOf(it)||'(untitled)'});li.appendChild(h);li.appendChild(b);box.appendChild(li)});
  var ad=el('button','+ Add','add');ad.type='button';ad.onclick=function(){arr.push(JSON.parse(JSON.stringify(blank)));changed();draw();var ls=$$('.li',box);ls[ls.length-1].classList.add('open')};box.appendChild(ad)}
 draw()}
function heads(p,o){txt(p,'Heading (plain part)',o,'title1');txt(p,'Heading (highlighted part)',o,'title2');txt(p,'Subtitle',o,'sub')}

function drawTab(){var bd=$('#adm .bd');bd.textContent='';bd.scrollTop=0;$$('#adm .tabs button').forEach(function(b,i){b.classList.toggle('on',['insights','general','hero','about','skills','exp','projects','gallery','custom','contact','mini','backup'][i]===tab)});
 var P=bd;
 if(tab==='general'){
  P.appendChild(el('h4','Site'));txt(P,'Browser tab title',S.meta,'title');txt(P,'Search description',S.meta,'description',{multi:1});
  var br=el('div',null,'row');P.appendChild(br);txt(br,'Logo first part',S.brand,'a');txt(br,'Logo second part',S.brand,'b');
  txt(P,'Footer text',S,'footer');
  P.appendChild(el('h4','Colours & theme'));sel(P,'Default theme for visitors',S.theme,'default',[['auto','Follow their device'],['light','Light'],['dark','Dark']]);
  col(P,'Accent colour',S.theme,'p');col(P,'Soft tint 1 (light mode)',S.theme,'y');col(P,'Soft tint 2 (light mode)',S.theme,'b');col(P,'Soft tint 3 (light mode)',S.theme,'g');
  P.appendChild(el('h4','Sections: order, visibility & menu names'));
  var sb=el('div');P.appendChild(sb);var NM={hero:'Hero',words:'Scrolling words',about:'About',skills:'What I do',exp:'Experience',projects:'Projects',gallery:'Snapshots',contact:'Contact'};(S.custom||[]).forEach(function(c){NM['c-'+c.id]='＋ '+(c.title1+' '+c.title2).trim()});
  (function drawS(){sb.textContent='';S.sections.labels=S.sections.labels||{};S.sections.order.forEach(function(k,i){var r=el('div',null,'sec'),c=el('input');c.type='checkbox';c.checked=!S.sections.hidden[k];c.title='Show this section';
   c.onchange=function(){S.sections.hidden[k]=!c.checked;changed()};r.appendChild(c);r.appendChild(el('span',NM[k]||k));
   if(NAV[k]){var n=el('input');n.type='text';n.style.maxWidth='120px';n.placeholder=NAV[k];n.value=S.sections.labels[k]||'';n.title='Menu name';n.oninput=function(){S.sections.labels[k]=n.value;changed()};r.appendChild(n)}
   [['↑',-1],['↓',1]].forEach(function(x){var b=el('button',x[0],'ib');b.type='button';b.onclick=function(){var j=i+x[1];if(j<0||j>=S.sections.order.length)return;var o=S.sections.order;o.splice(j,0,o.splice(i,1)[0]);changed();drawS()};r.appendChild(b)});sb.appendChild(r)})})();
  
  P.appendChild(el('h4','Loading screen'));S.loader=S.loader||{};tog(P,'Show the loading screen',S.loader,'enabled');txt(P,'Name on the loading screen',S.loader,'text');
  P.appendChild(el('h4','Giant scrolling words'));ln(P,'Words that slide across as visitors scroll',S,'marquee','They glide sideways as visitors scroll. Leave empty to hide.');
 }
 if(tab==='hero'){var h=S.hero;txt(P,'Small pill',h,'pill');var r=el('div',null,'row');P.appendChild(r);txt(r,'Greeting',h,'greeting');txt(r,'Highlighted name',h,'name');
  txt(P,'Before the typing roles',h,'rolePrefix');ln(P,'Typing roles',h,'roles');txt(P,'Intro paragraph',h,'lead',{multi:1});
  list(P,'Buttons',h.buttons,function(b){return b.label},function(b,it,re){txt(b,'Label',it,'label',{onchange:re});txt(b,'Link',it,'url',{hint:'A section like #about, or a full https:// link'})},{label:'New button',url:'#contact'});
  P.appendChild(el('h4','Animated character'));tog(P,'Show the character',h,'character');ln(P,'Speech bubble lines when she is tapped',h,'facts');
  }
 if(tab==='about'){var a=S.about;heads(P,a);image(P,'Portrait photo',a,'portrait');txt(P,'Intro line',a,'intro',{multi:1});txt(P,'Handwritten note',a,'scribble');
  list(P,'Cards',a.cards,function(c){return c.label+' · '+c.title},function(b,it,re){txt(b,'Small label',it,'label',{onchange:re});txt(b,'Title',it,'title',{onchange:re});txt(b,'Text',it,'text',{multi:1});ln(b,'Chips',it,'chips');txt(b,'Sticky note (optional)',it,'note');
   sel(b,'Colour',it,'color',[['w','Plain'],['y','Lavender'],['b','Mint'],['g','Butter'],['k','Blush']]);tog(b,'Wide card',it,'wide',true)},{label:'New',title:'Card title',text:'',chips:[],color:'y'});
  P.appendChild(el('h4','“A little bit of everything” strip'));txt(P,'Label',a.every,'label');
  list(P,'Flip cards',a.every.items,function(x){return x.title},function(b,it,re){txt(b,'Front title (emoji welcome)',it,'title',{onchange:re});txt(b,'Front text',it,'text',{multi:1});image(b,'Back photo (optional)',it,'image');txt(b,'Back text',it,'back')},{title:'✨ New thing',text:'',image:'',back:''})}
 if(tab==='skills'){var s=S.skills;heads(P,s);
  list(P,'Skills (numbered list)',s.items,function(c){return c.icon+' '+c.title},function(b,it,re){txt(b,'Icon (emoji)',it,'icon',{onchange:re});txt(b,'Title',it,'title',{onchange:re});txt(b,'Text',it,'text',{multi:1});ln(b,'Tags shown in the detail panel',it,'tools')},{icon:'⭐',title:'New skill',text:'',tools:[]})}
 if(tab==='exp'){var e=S.exp;heads(P,e);list(P,'Timeline',e.items,function(x){return x.when+' · '+x.title},function(b,it,re){txt(b,'When',it,'when',{onchange:re});txt(b,'Title',it,'title',{onchange:re});ln(b,'Bullet points',it,'points')},{when:'2026',title:'New role',points:[]})}
 if(tab==='projects'){var pr=S.projects;heads(P,pr);P.appendChild(el('p','The Projects section only appears when it has at least one project.','hint2'));
  list(P,'Projects',pr.items,function(x){return x.title},function(b,it,re){txt(b,'Small tag',it,'tag');txt(b,'Title',it,'title',{onchange:re});txt(b,'Description',it,'text',{multi:1});txt(b,'Link',it,'url');txt(b,'Button text',it,'cta');txt(b,'Emoji',it,'emoji');image(b,'Cover image (optional)',it,'image')},{tag:'LIVE WEBSITE',title:'New project',text:'',url:'https://',cta:'Visit live site →',emoji:'✨',image:''})}
 if(tab==='gallery'){var g=S.gallery;heads(P,g);txt(P,'Note under the photos',g,'note');sel(P,'Layout',g,'layout',[['spread','Spread out like a gallery'],['deck','Card deck (swipe / shuffle)']]);tog(P,'Gently float the photos / auto-play the deck',g,'auto');sel(P,'Deck: seconds per photo',g,'speed',[['3.2','3 seconds'],['2','2 seconds'],['5','5 seconds'],['8','8 seconds']]);
  var ab=el('button','⬆ Upload a new photo','up');ab.type='button';ab.onclick=function(){pick(function(src){g.items.push({src:src,caption:'new photo',alt:''});changed();drawTab()})};P.appendChild(ab);
  list(P,'Photos',g.items,function(x){return x.caption},function(b,it,re){image(b,'Photo',it,'src');txt(b,'Caption',it,'caption',{onchange:re});txt(b,'Description for screen readers',it,'alt')},{src:'',caption:'new photo',alt:''})}
 if(tab==='contact'){var c=S.contact;txt(P,'Heading',c,'title');txt(P,'Text',c,'text',{multi:1});list(P,'Buttons',c.buttons,function(b){return b.label},function(b,it,re){txt(b,'Label',it,'label',{onchange:re});txt(b,'Link',it,'url',{hint:'https://…, mailto:you@example.com or tel:+91…'})},{label:'New link',url:'https://'})}
 if(tab==='mini'){var m=S.mini;P.appendChild(el('p','A one-screen link-in-bio card, at this page’s address with #mini on the end. It uses your About portrait.','hint2'));
  tog(P,'Show a link to it in the footer',m,'enabled');txt(P,'Name',m,'name');txt(P,'Headline',m,'headline');txt(P,'Short bio',m,'bio',{multi:1});
  list(P,'Links',m.links,function(l){return l.label},function(b,it,re){txt(b,'Label',it,'label',{onchange:re});txt(b,'Link',it,'url')},{label:'New link',url:'https://'});
  var pv=el('button','👁 Preview the mini card','up');pv.type='button';pv.onclick=function(){location.hash=location.hash==='#mini'?'':'#mini';pv.textContent=location.hash==='#mini'?'← Back to the full site':'👁 Preview the mini card'};P.appendChild(pv)}
 if(tab==='custom'){S.custom=S.custom||[];P.appendChild(el('p','Add your own sections (text, a photo and buttons). New sections go just above Contact. Show, hide or reorder them in General → Sections.','hint2'));
  list(P,'Your sections',S.custom,function(c){return (c.title1+' '+c.title2).trim()||'(untitled)'},function(b,it,re){var r=el('div',null,'row');b.appendChild(r);txt(r,'Heading',it,'title1',{onchange:re});txt(r,'Highlighted word',it,'title2',{onchange:re});txt(b,'Subtitle',it,'sub');txt(b,'Text',it,'text',{multi:1});image(b,'Photo (optional)',it,'image');txt(b,'Photo description',it,'alt');txt(b,'Menu name (leave empty to keep it out of the menu)',it,'menu');
   it.buttons=it.buttons||[];list(b,'Buttons',it.buttons,function(x){return x.label},function(bb,x,re2){txt(bb,'Label',x,'label',{onchange:re2});txt(bb,'Link',x,'url')},{label:'Button',url:'https://'})},
   {id:'',title1:'New',title2:'section',sub:'',text:'',image:'',alt:'',menu:'',buttons:[]});
  }
 if(tab==='insights'){insights(P)}
 if(tab==='backup'){P.appendChild(el('p','Download everything as a file to keep a backup, or load a backup back in (then Save & publish).','hint2'));
  var dl=el('button','⬇ Download backup (.json)','up');dl.type='button';dl.onclick=function(){W.claude.use('downloads').then(function(D){if(!D){status('Downloads are not available here.','err');return}return D.save({filename:'portfolio-content.json',data:JSON.stringify(S,null,2)}).then(function(){status('Backup saved ✓','ok')})}).catch(function(e){status('Backup not saved: '+(e&&e.message||e),'err')})};P.appendChild(dl);
  P.appendChild(el('br'));var ul=el('button','⬆ Load a backup','up');ul.type='button';ul.onclick=function(){var f=el('input');f.type='file';f.accept='.json,application/json';f.onchange=function(){f.files[0].text().then(function(t){try{var o=JSON.parse(t);if(!o.hero||!o.sections)throw 0;S=o;changed();drawTab();status('Backup loaded. Check it, then Save & publish.')}catch(e){status('That file is not a portfolio backup.','err')}})};f.click()};P.appendChild(ul)}
}

var KEY='';
function api(path,body){return fetch(path,{method:'POST',headers:{'content-type':'application/json','x-admin-key':KEY},body:JSON.stringify(body||{})}).then(function(r){return r.json().catch(function(){return {}}).then(function(j){j.status=r.status;if(r.status===401){ss('pv-key',null);KEY=''}return j})})}
function gate(){if($('#adm')||$('#gate'))return;
 var saved=ss('pv-key');if(saved){KEY=saved;unlocked=true;return openAdmin()}
 var g=d.createElement('div');g.id='gate';g.innerHTML='<form class="gbox"><b>🔒 Admin</b><p class="gm">Enter your admin password.</p><input type="password" id="gp" autocomplete="current-password" placeholder="Password"><div class="gb"><a class="gx" href="/">Back to site</a><button type="submit" class="go">Unlock</button></div></form>';d.body.appendChild(g);
 var f=$('form',g),m=$('.gm',g),p1=$('#gp'),go=$('.go',g);p1.focus();
 f.onsubmit=function(e){e.preventDefault();if(!p1.value)return;go.disabled=true;m.textContent='Checking…';KEY=p1.value;
  api('/api/login').then(function(j){go.disabled=false;
   if(j.ok){ss('pv-key',KEY);unlocked=true;g.remove();openAdmin();if(!j.storage)setTimeout(function(){status('Storage is not connected yet: in Vercel open Storage → Create → Blob, connect it to this project, then redeploy. Until then Save will not work.','err')},50);return}
   KEY='';p1.value='';
   if(j.error==='no-password-set')m.textContent='No admin password is set yet. In Vercel: Settings → Environment Variables → add ADMIN_PASSWORD, then redeploy.';
   else if(j.status===401){m.textContent='Wrong password. Try again.';g.classList.remove('shake');void g.offsetWidth;g.classList.add('shake')}
   else m.textContent='The admin service is not running yet. Make sure the whole folder (with the api folder) was deployed.'}).catch(function(){go.disabled=false;KEY='';m.textContent='Could not reach the admin service. Check your internet and try again.'})}}
function lockAdmin(){if(dirty&&!confirm('You have unsaved changes. Lock anyway?'))return;ss('pv-key',null);KEY='';unlocked=false;dirty=false;location.href='/'}
ART={publish:function(){return api('/api/save',S).then(function(j){if(!j.ok)throw new Error(j.status===401?'wrong password: please unlock again':(j.error==='storage-not-connected'?'storage is not connected (Vercel → Storage → Blob)':(j.error||'error')));W.PORTFOLIO_CONTENT=JSON.parse(JSON.stringify(S))})}};
function shrink(file){if(!/^image\/(jpeg|png|webp)$/.test(file.type)||!W.createImageBitmap)return file.arrayBuffer().then(function(b){return {type:file.type,buf:b}});
 return createImageBitmap(file).then(function(bm){var m=1800,sc=Math.min(1,m/Math.max(bm.width,bm.height)),c=d.createElement('canvas');c.width=Math.round(bm.width*sc);c.height=Math.round(bm.height*sc);var x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(bm,0,0,c.width,c.height);
  return new Promise(function(res){c.toBlob(res,'image/jpeg',.86)})}).then(function(b){return b.arrayBuffer().then(function(buf){return {type:'image/jpeg',buf:buf}})})}
function b64(buf){var a=new Uint8Array(buf),s='',i,ch=0x8000;for(i=0;i<a.length;i+=ch)s+=String.fromCharCode.apply(null,a.subarray(i,i+ch));return btoa(s)}
ASSETS={upload:function(file){return shrink(file).then(function(r){if(r.buf.byteLength>3900000)throw new Error('photo is too big (max about 4 MB)');return api('/api/upload',{name:file.name,type:r.type,data:b64(r.buf)})}).then(function(j){if(!j.ok)throw new Error(j.status===401?'wrong password: please unlock again':(j.error||'upload failed'));return {url:j.url}})}};
W.claude={use:function(n){return Promise.resolve(n==='downloads'?{save:function(o){var a=d.createElement('a');a.href=URL.createObjectURL(new Blob([o.data],{type:'application/json'}));a.download=o.filename;d.body.appendChild(a);a.click();setTimeout(function(){a.remove()},1000);return Promise.resolve()}}:null)}};
d.addEventListener('click',function(e){if(e.detail===3&&e.target.closest&&e.target.closest('.logo')){e.preventDefault();gate()}});
setTimeout(gate,200);
})();
