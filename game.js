// Prove Up: the screens. Rules and story are in game-story.js, pictures in game-art.js.
// Uses $, db, save, go, draw, toast and esc from app.js, which loads after this file.
const GAME=(()=>{const {FAMS,E,ENDS}=GS,{SC,block}=GA,KEYS=Object.keys(ENDS);
const quiet=matchMedia('(prefers-reduced-motion:reduce)'),still=()=>quiet.matches,calm=()=>document.documentElement.classList.toggle('mo',!still());calm();if(quiet.addEventListener)quiet.addEventListener('change',calm);
let mode='',sel=[],tm=0,frame=0,n=0,ends=0,at=null,sure=false;
const G=()=>{if(!db.game||!db.game.won)db.game={S:null,won:{}};return db.game;};
const wins=()=>KEYS.filter(k=>G().won[k]).length;
const NM={f:'food',w:'fuel',h:'health',s:'spirits',p:'friend'};
const chg=d=>{const l=Object.keys(d||{}).filter(k=>d[k]).sort((a,b)=>d[b]-d[a]);return l.length?`<div class="chg">${l.map(k=>{const v=d[k],g=v>0?'+':'−',m=Math.abs(v);return `<span${v<0?' class="dn"':''}>${k==='c'?g+'$'+m:g+m+' '+NM[k]+(k==='p'&&m>1?'s':'')}</span>`;}).join('')}</div>`:'';};
const stats=S=>`<div class="stats" aria-label="How you are doing">${[['f','Food'],['w','Fuel'],['h','Health'],['s','Spirits']].map(([k,t])=>`<div${S[k]<=(k==='f'||k==='w'?1:2)?' class="low"':''}><b>${S[k]}</b>${t}<i><u style="width:${S[k]*10}%"></u></i></div>`).join('')}<div><b>$${S.c}</b>Money</div></div>`;
const truth=e=>e.tie?`<aside class="truth"><h3>${e.tie[0]}</h3><p>${e.tie[1]}</p></aside>`:'';
const head=e=>`<div class="when"><span>${e.when}</span><button data-act="game" data-a="leave">Save and leave</button></div>`;
const page=(pic,body,foot='')=>`<div class="gm">${pic}<div class="gbody">${body}</div>${foot}</div>`;
const quilt=()=>`<div class="gquilt" role="img" aria-label="${wins()} of ${KEYS.length} quilt blocks found">${KEYS.map(k=>G().won[k]?`<div>${block(ENDS[k][2])}</div>`:'<div class="un">?</div>').join('')}</div>`;
const say=(t,S)=>t.replace('{kid}',FAMS[S.fam].kid).replace('{dog}',S.g.dog?'Biscuit':S.fam==='ingalls'?'good old Jack':'the dog you wish you had');
const btn=(a,t,c='')=>`<button class="btn ${c}" data-act="game" data-a="${a}">${t}</button>`;
const diary=S=>S.log.map(([w,d])=>w+': '+d).join('\n');
// ---------- screens
function title(){const S=G().S,fake={g:{},fam:'ingalls',it:{}},on=S&&!S.end;
 return page(SC('title',fake),`${back}<h1>Prove Up</h1><p>Cross the prairie. Claim 160 acres. Then make it through the winter that Laura wrote about in The Long Winter.</p><p>Be Laura and follow her real story, or go your own way. Every choice changes what happens later.</p>
 ${on?btn('resume','Keep playing')+btn('fresh',sure?'Tap again to start over':'Start over','plain'):btn('fam',wins()?'Play again':'Start')}
 <h2>Your game quilt</h2><p>Each ending earns a block. You have ${wins()} of ${KEYS.length}.</p>${quilt()}`);}
function pickFam(){return page('',`<button class="back" data-act="game" data-a="title">${BK}Back</button><h1>Who will you be?</h1><div class="fams">${Object.entries(FAMS).map(([k,f])=>`<button data-act="game" data-a="start" data-k="${k}"><svg viewBox="0 126 200 96" aria-hidden="true" preserveAspectRatio="xMidYMid slice"><path d="M-200 196h600v30h-600z" fill="#4F7048"/>${SC.fam({fam:k,g:{}},76,212,1.1)}</svg><span><strong>${f.n}</strong><small>${f.who}. ${f.d}</small><em>${f.skill}</em>${k==='ingalls'?'':`<small>Starts with $${f.c}</small>`}</span></button>`).join('')}</div><p class="src">The Ingalls family were real people. The other three families are made up, but what happens to them happened to somebody.</p>`);}
function finish(S){const e=ENDS[S.end],left=KEYS.filter(k=>!G().won[k]),own=S.fam==='ingalls';let last='';
 return page(SC('end',S),`<div class="when"><span>May 1881. The trains are running again.</span></div><div class="won">${block(e[2])}<h1>${e[0]}</h1></div><p class="out">${e[1]}</p>
 ${own?`<p><strong>You followed Laura’s story ${S.hit} times out of ${S.of}.</strong></p>`:S.end==='east'?'':`<p><strong>Friends made: ${S.p}.</strong> To keep your land in 1885 you need two witnesses who will swear you lived there. ${S.p>=2?'You have them.':'Time to meet people.'}</p>`}
 ${btn('fam','Play again, choose differently')}
 <h2>Your game quilt: ${wins()} of ${KEYS.length}</h2>${quilt()}${left.length?`<h3>Blocks still to find</h3><ul class="hint">${left.slice(0,3).map(k=>`<li>${ENDS[k][3]}</li>`).join('')}</ul>`:'<p>You found every ending there is.</p>'}
 <h2>Your diary</h2><p>The game wrote this from your choices.</p>${btn('keep',S.kept?'It is in your journal':'Put it in my journal','plain')}<div class="gdiary">${S.log.map(([w,d])=>{const h=w===last?'':`<b>${w}</b>`;last=w;return h+`<p>${d}</p>`;}).join('')}</div>${btn('title','Back to the start','plain')}`);}
function play(){const S=G().S;if(!S)return title();if(S.end)return finish(S);
 const e=GS.scene(S),pic=SC(e.pic,S,e.t);
 if(S.res)return page(S.res.a?`<div class="mwrap" id="mw">${SC(S.res.a,S,S.res.did)}</div><button class="again" data-act="game" data-a="again">${still()?'Watch it move':'Watch that again'}</button>`:pic,`${head(e)}<p class="did">${S.res.did}</p><p class="out">${say(S.res.o,S)}</p>${chg(S.res.d)}${S.res.real?'<p class="same">This is how it goes in Laura’s story.</p>':''}${btn('next',S.i===S.q.length-1?'See how it ends':'Go on')}${truth(e)}`,stats(S));
 if(mode==='ford')return ford(S,e,pic);if(mode==='hay')return hay(S,e,pic);if(PLAY[mode])return PLAY[mode](S,e);
 const txt=`${head(e)}<h1>${e.t}</h1>${S.note?`<p class="gnote">${S.note}</p>`:''}${e.x.map(x=>`<p>${x}</p>`).join('')}`;
 if(e.pick){const O=GS.list(S,e.pick),left=e.n-sel.length;return page(pic,`${txt}<div class="pick">${Object.entries(O).map(([k,o])=>`<button data-act="game" data-a="pick" data-k="${k}" aria-pressed="${sel.includes(k)}">${o[0]}<small>${o[1]}</small></button>`).join('')}</div><button class="btn" data-act="game" data-a="picked" ${left?'disabled':''}>${left?`Choose ${left} more`:e.go}</button>`,stats(S));}
 const C=GS.choices(S),miss=C.find(o=>o.miss),T=S.tickd;
 return page(pic,`${txt}<div class="ch">${C.filter(o=>!o.miss&&!o.poor).map(({c,i})=>{const tg=c.who&&c.who!=='ingalls'?`Only ${FAMS[c.who].n.replace('The','the')} can do this`:c.need?`You packed the ${GS.thing(S,c.need)}`:c.tag;return `<button data-act="game" data-a="ch" data-i="${i}">${tg?`<span class="tag">${tg}</span>`:''}${c.t}${c.h?`<small>${c.h}</small>`:''}</button>`;}).join('')}${miss?`<p class="no">There would be another way, if you had packed the ${GS.thing(S,miss.miss)}.</p>`:''}</div>${T&&(T.f||T.w)?`<p class="did">Since last time you used ${[['f','food'],['w','fuel']].filter(([k])=>T[k]).map(([k,t])=>-T[k]+' '+t).join(' and ')}.</p>`:''}`,stats(S));}
// Driving across: stop the red line over the pale, calm water
function ford(S,e,pic){after=()=>{const m=$('#mk'),t0=performance.now();let x=0;at=()=>x;const f=t=>{if(!m.isConnected)return;const p=Math.max(0,(t-t0)/1700)%2;x=p>1?2-p:p;m.style.left=x*100+'%';frame=requestAnimationFrame(f);};frame=requestAnimationFrame(f);};
 return page(pic,`${head(e)}<h1>Drive across</h1><p>The red line is your wagon. Press the button when it is over the pale strip of calm water.</p><div class="ford" aria-hidden="true"><i class="ok"></i><i class="calm"></i><b id="mk"></b></div>${btn('forded','Now!')}${btn('fordskip','Let someone else drive','plain')}`,stats(S));}
// Twisting hay: four taps make one stick, ten seconds from the first tap
function hay(S,e,pic){n=ends=0;return page(pic,`${head(e)}<h1>Twist!</h1><p>Four taps twist one stick of hay. You have ten seconds from your first tap.</p><div class="gbar"><i id="tb"></i></div><button class="twist" data-act="game" data-a="tw">Tap to twist</button><div class="sticks" id="st"></div>${btn('hayskip','Skip the tapping','plain')}`,stats(S));}
function tap(){if(!ends){ends=Date.now()+1e4;const bar=$('#tb');clearInterval(tm);tm=setInterval(()=>{if(!bar.isConnected)return clearInterval(tm);const l=ends-Date.now();bar.style.width=Math.max(0,l/100)+'%';if(l<=0){clearInterval(tm);done('hay',n>>2);}},80);}
 n++;if(n%4===0)$('#st').insertAdjacentHTML('beforeend','<i></i>');}
function done(k,v){GS.played(G().S,k,v);mode='';stop();save();draw();}
// ---------- hands-on games. Each ends with 0 (rough), 1 (good) or 2 (perfect). Every one can be skipped.
// q holds the game going on right now. run() draws every frame until the picture leaves the screen.
let q={};const K=SC.kit,sheet=(h,b,foot)=>page(h,b,foot),stop=()=>{clearTimeout(q.t);q={};};
const svg=i=>`<svg class="gplay" id="gp" viewBox="0 0 390 220" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${i}</svg>`;
const skip=t=>btn('gskip',t||'Skip this game','plain');
const run=f=>{const o=$('#gp');let l=0;cancelAnimationFrame(frame);const k=t=>{if(!o.isConnected)return;const d=l?Math.min(50,t-l)/1000:0;l=t;if(f(d)!==false)frame=requestAnimationFrame(k);};frame=requestAnimationFrame(k);};
const put=(el,x,y,more='')=>el.setAttribute('transform',`translate(${x} ${y})${more}`);
const score=(n,hi,mid)=>n>=hi?2:n>=mid?1:0;
const PLAY={
// Pony ride: jump the rocks
ride(S,e){q={k:'ride',y:0,v:0,hit:0,n:0,x:620,go:0};after=()=>{const me=$('#me'),rk=$('#rk'),gr=$('#gr'),m=$('#gmsg'),N=8;let gx=0,wob=0,was=0;run(d=>{if(!q.go)return;const sp=165+q.n*13;gx=(gx+sp*d)%390;put(gr,-gx,0);q.x-=sp*d;q.v-=760*d;q.y=Math.max(0,q.y+q.v*d);if(!q.y)q.v=0;wob=Math.max(0,wob-d);put(me,92,196-q.y,` rotate(${wob?Math.sin(wob*30)*12:q.y?-8:Math.sin(gx/12)*2})`);put(rk,q.x,198);
  if(!was&&Math.abs(q.x-96)<25&&q.y<20){was=1;q.hit++;wob=.6;m.textContent='Bump! Hold on!';}
  if(q.x<-40){if(!was)m.textContent=['Over it!','Clean jump!','You are flying!'][q.n%3];was=0;q.n++;if(q.n>=N){done('ride',q.hit===0?2:q.hit<=3?1:0);return false;}q.x=400+Math.random()*120;}});};
 return sheet(svg(K.sky('#F7CE74','#FDF0CC')+K.sun(300,54,'#fff')+K.plains(122)+`<g id="gr">${[0,390].map(x=>`<g transform="translate(${x} 0)">${K.tree(70,158,.7)+K.tree(280,154,.5)+K.grass(K.DG)+K.flow}</g>`).join('')}</g><g id="rk" transform="translate(620 198)"><path d="M-20 4q0-22 14-24 20-6 26 24z" fill="#7B88A3"/><path d="M-12-4q4-10 10-11" stroke="#fff" stroke-width="3" fill="none"/></g><g id="me" transform="translate(92 196)"><g class="run">${K.horse('#8A5A34')}</g>${K.person(0,-32,.8,K.R,0,'#6B4A33')}</g>`),
 `${head(e)}<h1>Hold on tight</h1><p id="gmsg" role="status">Tap the button to jump the rocks. Your first tap starts the pony.</p><button class="twist" data-act="game" data-a="jump">Jump!</button>${skip()}`);},
// Sod house: drop each strip so it lines up with the one below
sod(S,e){q={k:'sod',n:0,bad:0,px:195,t0:0};after=()=>{const b=$('#bk');run(d=>{q.t0+=d;if(q.fall)return;q.x=195+Math.sin(q.t0*(1.7+q.n*.14))*125;put(b,q.x,40);});};
 return sheet(svg(K.sky('#7FBDE4','#FDF3D2')+K.sun(336,44,K.G)+K.plains(124)+`<path d="M130 202h130" stroke="${K.DB}" stroke-width="5"/><g id="wall"></g><g id="bk" transform="translate(195 40)">${strip}</g>`),
 `${head(e)}<h1>Lay the sod</h1><p id="gmsg" role="status">Tap when the strip is right above the wall. Seven strips make a wall.</p><button class="twist" data-act="game" data-a="drop">Drop it</button>${skip('Let Pa do it'.replace('Pa',S.fam==='reed'?'Tom':S.fam==='dahl'?'Papa':'Pa'))}`);},
// Blizzard: remember where the lamp flashed
light(S,e){q={k:'light',n:0,ok:0,at:-1};after=()=>flash();
 return sheet(svg(K.sky('#0A1022','#1C2A4C')+K.hill(150,'#33446E',10)+K.hill(176,'#5A6F9A',6)+[70,195,320].map((x,i)=>`<g id="lt${i}" opacity="0"><circle cx="${x}" cy="118" r="38" fill="${K.G}" opacity=".3"/><path d="M${x-13} 104h26v28h-26z" fill="${K.G}"/><path d="M${x} 104v28M${x-13} 118h26" stroke="${K.DB}" stroke-width="3"/></g>`).join('')+`<g id="me" transform="translate(195 212)">${K.person(0,0,1,0)}</g>`+K.snow('fast')+K.wind),
 `${head(e)}<h1>Find the light</h1><p id="gmsg" role="status">The lamp shows for a moment, and then the snow hides it. Walk toward it.</p><div class="three">${['Left','Ahead','Right'].map((t,i)=>`<button data-act="game" data-a="walk" data-i="${i}">${t}</button>`).join('')}</div>${btn('peek','Wait for the light again','plain')}${skip()}`);},
// Fiddle: play back what you hear, one note longer each time
tune(S,e){q={k:'tune',seq:[],in:0,ok:0,miss:0,lock:1};
 return sheet(SC('m_dance',S,'People waiting to dance'),`${head(e)}<h1>Play it back</h1><p id="gmsg" role="status">Listen, and watch the keys. Then play the same notes.</p><div class="keys4">${['C','D','E','G'].map((k,i)=>`<button data-act="game" data-a="key" data-k="${k}" style="background:${['#F0B83C','#fff','#BFE0F2','#C9DDB8'][i]}" aria-label="Note ${k}">${k}</button>`).join('')}</div>${btn('hear','Start the tune')}${skip('Let somebody else play')}`);},
// Spelldown: pick the right spelling
spell(S,e){if(q.k!=='spell')q={k:'spell',n:0,ok:0,l:GS.sh(WORDS).slice(0,5)};const w=q.l[q.n];q.o=q.o||GS.sh(w.slice(1));
 return sheet(SC('school',S,'The spelldown'),`${head(e)}<h1>Word ${q.n+1} of 5</h1><p><strong>${w[0]}.</strong> Which one is spelled right?</p><div class="ch">${q.o.map((x,i)=>`<button data-act="game" data-a="word" data-i="${i}" ${q.pick===undefined?'':'disabled'} class="${q.pick===undefined?'':x===w[1]?'good':i===q.pick?'bad':''}">${x}</button>`).join('')}</div>${q.pick===undefined?skip('Sit down early'):`<p class="did" role="status">${q.o[q.pick]===w[1]?'Right!':`It is “${w[1]}.”`}</p>${btn('nextword',q.n===4?'Sit down':'Next word')}`}`);},
// Mittens: what color comes next?
knit(S,e){if(q.k!=='knit')q={k:'knit',n:0,ok:0,rows:[]};const c=YARN[q.n];q.row=q.row||GS.sh([0,1,2]);const seq=[...c[0]].map(x=>q.row[+x]);q.want=q.row[+c[1]];
 return sheet(mitten(q.rows),`${head(e)}<h1>Row ${q.n+1} of 6</h1><p id="gmsg" role="status">${q.msg||'Look at the pattern. Which color comes next?'}</p><div class="yrow" role="img" aria-label="Pattern: ${seq.map(x=>HUE[x][0]).join(', ')}, then what?">${seq.map(x=>`<i style="background:${HUE[x][1]}"></i>`).join('')}<i>?</i></div><div class="three">${HUE.map((h,i)=>`<button data-act="game" data-a="yarn" data-i="${i}" style="background:${h[1]};color:${i===2?'#1D2B4F':'#fff'}">${h[0]}</button>`).join('')}</div>${skip('Let Grandmother finish it')}`);}};
const strip=`<path d="M-62 0h124v20h-124z" fill="#6E5638"/><path d="M-62 0h124v6h-124z" fill="#4F7048"/><path d="M-62 20h124M-20 6v14M22 6v14" stroke="#4A3222" stroke-width="2"/>`;
const WORDS=[['Flat or rolling grassland','prairie','prarie','prairy'],['Something you cannot do without','necessary','neccesary','necesary'],['A snowstorm with terrible wind','blizzard','blizard','blizzerd'],['Someone who lives next door','neighbor','nieghbor','naybor'],['Dark, sticky syrup','molasses','mollasses','molases'],['Someone who measures land','surveyor','surveyer','servayor'],['The day after Tuesday','Wednesday','Wensday','Wednsday'],['Land you claim and live on','homestead','homested','homsted'],['Taken apart from the others','separate','seperate','seprate'],['A beat in music','rhythm','rythm','rhythem'],['A small tool for sewing','needle','needel','neadle'],['The covering on a wagon','canvas','canves','canvass'],['Cheap printed cotton cloth','calico','callico','calicoe'],['Three months of snow','winter','wintir','wintter'],['Brave','courageous','couragous','corageous']];
const HUE=[['Red','#A3292B'],['Blue','#1D2B4F'],['White','#fff']],YARN=[['010101','0'],['001001','0'],['012012','0'],['01100110','0'],['0121012','1'],['0012001','2']];
const mitten=r=>`<svg class="gplay" viewBox="0 0 390 220" preserveAspectRatio="xMidYMax slice" role="img" aria-label="Your mitten, ${r.length} rows done"><path d="M0 0h390v220H0z" fill="#8A6A48"/><path d="M0 176h390v44H0z" fill="#5A4028"/><clipPath id="mt"><path d="M150 210V90q0-60 45-60t45 60v24q12-22 28-14 14 10-2 30l-26 34v46z"/></clipPath><g clip-path="url(#mt)"><path d="M140 20h150v200H140z" fill="#B9A78A"/>${r.map((p,i)=>{const y=184-i*26;return `<path d="M140 ${y}h150v26H140z" fill="${HUE[p[0]][1]}"/>`+Array.from({length:8},(_,k)=>`<path d="M${146+k*18} ${y+13}l8-8 8 8-8 8z" fill="${HUE[p[1]][1]}"/>`).join('');}).join('')}</g><path d="M${120} ${196-r.length*26}l70 14M${280} ${196-r.length*26}l-70 14" stroke="#E4EDF4" stroke-width="6" stroke-linecap="round"/><circle cx="330" cy="196" r="16" fill="#A3292B"/><path d="M318 190q12 8 24 2M316 198q12 8 27 0" stroke="#7D1F21" stroke-width="2.5" fill="none"/></svg>`;
function flash(){if(!q.k||!$('#lt0'))return;const me=q;if(q.at<0)q.at=Math.random()*3|0;const o=$('#lt'+q.at);q.lit=1;clearTimeout(q.t);q.t=setTimeout(()=>{if(q!==me||!o.isConnected)return;o.setAttribute('opacity',1);q.t=setTimeout(()=>{o.setAttribute('opacity',0);q.lit=0;},Math.max(260,850-q.n*130));},550);}
function sing(){const me=q,b=k=>$(`.keys4 [data-k=${k}]`);q.lock=1;q.in=0;let i=0;const f=()=>{if(q!==me||!b('C'))return;if(i>=q.seq.length){q.lock=0;$('#gmsg').textContent='Your turn.';return;}const k=q.seq[i++],o=b(k);o.classList.add('on');note(k,.4);setTimeout(()=>o.classList.remove('on'),360);q.t=setTimeout(f,520);};$('#gmsg').textContent='Listen.';q.t=setTimeout(f,450);}
// ---------- taps
const now=()=>GS.scene(G().S);
const ACT={
title(){mode='';stop();sure=false;if(state.route==='game')draw();else go('game');},
leave(){mode='';stop();go('game');},resume(){go('game/play');},
fresh(){if(!sure){sure=true;draw(1);return;}sure=false;G().S=null;save();go('game/who');},
fam(){mode='';go('game/who');},
start(d){G().S=GS.newGame(d.k);sel=[];mode='';save();go('game/play');},
pick(d,b){const k=d.k,N=now().n;if(sel.includes(k))sel=sel.filter(x=>x!==k);else if(sel.length<N)sel.push(k);else{toast('That is all you have room for. Tap one to take it out.');return;}
 b.setAttribute('aria-pressed',sel.includes(k));const g=$('[data-a=picked]'),l=N-sel.length;g.disabled=!!l;g.textContent=l?`Choose ${l} more`:now().go;},
picked(){GS.picked(G().S,now().pick,sel);sel=[];save();draw();},
ch(d){const c=now().ch[+d.i];stop();if(c.game)mode=c.game;else GS.settle(G().S,c);save();draw();},
next(){const S=G().S;if(!S.res)return;GS.next(S);if(S.end)G().won[S.end]=1;save();draw();},
forded(){const d=Math.abs(at()-.5);done('ford',d<=.07?2:d<=.18?1:0);},fordskip(){done('ford',1);},
// Starts the picture over. If the phone is set to remove animations, pictures rest until she asks, then play for a while and stop
again(d,b){const w=$('#mw'),c=w.cloneNode(true),t=b.textContent;c.className='mwrap re mo';w.replaceWith(c);b.disabled=true;b.textContent='Playing';setTimeout(()=>{b.textContent=t;b.disabled=false;},1200);if(still())setTimeout(()=>c.classList.remove('mo'),9000);},
gskip(){done(mode,1);},
jump(){q.go=1;if(!q.y)q.v=310;},
drop(){if(q.fall)return;q.fall=1;const off=q.n?q.x-q.px:q.x-195,g=Math.abs(off),b=$('#bk'),y=182-q.n*20,x=g<7?q.px:q.x;let c=40;if(g>14)q.bad++;$('#gmsg').textContent=g<7?'Dead straight.':g<=14?'Close enough.':g<45?'A bit crooked.':'Oh dear. Pat it into place.';
 const me=q,lx=g>45?q.px+Math.sign(off)*30:x;run(d=>{c=Math.min(y,c+520*d);put(b,lx,c);if(c<y)return;$('#wall').insertAdjacentHTML('beforeend',`<g transform="translate(${lx} ${y})">${strip}</g>`);q.px=(q.px+lx)/2;q.n++;if(q.n>=7){b.remove();q.t=setTimeout(()=>{if(q===me)done('sod',q.bad===0?2:q.bad<=3?1:0);},900);return false;}q.fall=0;run(d=>{q.t0+=d;if(q.fall)return;q.x=195+Math.sin(q.t0*(1.7+q.n*.14))*125;put(b,q.x,40);});return false;});},
walk(d){if(q.at<0||q.lock)return;const ok=+d.i===q.at,o=$('#lt'+q.at),me=q;clearTimeout(q.t);[0,1,2].forEach(i=>$('#lt'+i).setAttribute('opacity',0));o.setAttribute('opacity',.9);q.lock=1;q.ok+=ok;q.n++;$('#gmsg').textContent=ok?['Yes. Keep going.','Yes! It is brighter.','Good. Do not stop.'][q.n%3]:'No, it was over there. Turn around.';put($('#me'),[70,195,320][+d.i],212-q.n*5,` scale(${1-q.n*.07})`);
 setTimeout(()=>{if(q!==me||!o.isConnected)return;o.setAttribute('opacity',0);if(q.n>=6)return done('light',score(q.ok,6,3));q.lock=0;q.at=-1;flash();},900);},
peek(){if(!q.lock&&!q.lit)flash();},
hear(d,b){if(q.ok===undefined)return;if(!q.seq.length)q.seq=GS.sh(['C','D','E','G']).slice(0,2);b.textContent='Hear it again';clearTimeout(q.t);sing();},
key(d,b){if(q.lock)return;note(d.k,.35);b.classList.add('on');setTimeout(()=>b.classList.remove('on'),180);
 if(d.k!==q.seq[q.in]){if(++q.miss>1)return done('tune',score(q.ok,4,2));$('#gmsg').textContent='Not quite. Listen once more.';q.lock=1;q.t=setTimeout(sing,900);return;}
 if(++q.in<q.seq.length)return;q.ok++;q.lock=1;if(q.ok>=4){const me=q;$('#gmsg').textContent='They are on their feet!';q.t=setTimeout(()=>{if(q===me)done('tune',2);},700);return;}$('#gmsg').textContent='That is it! Now one more note.';q.seq.push('CDEG'[Math.random()*4|0]);q.t=setTimeout(sing,900);},
word(d){q.pick=+d.i;if(q.o[q.pick]===q.l[q.n][1])q.ok++;draw(1);},
nextword(){q.n++;q.pick=q.o=undefined;if(q.n>4)done('spell',score(q.ok,5,3));else draw(1);},
yarn(d){const ok=+d.i===q.want;q.ok+=ok;q.rows.push([+d.i,(+d.i+1+q.n%2)%3]);q.n++;q.row=0;q.msg=ok?'Neat as anything. What comes next?':'Grandmother raises one eyebrow. Keep going.';if(q.n>5)done('knit',score(q.ok,6,4));else draw(1);},
tw:tap,hayskip(){clearInterval(tm);done('hay',5);},
keep(){const S=G().S;if(S.kept)return go('journal');db.entries.unshift({q:'My prairie game diary: '+ENDS[S.end][0],x:diary(S),t:Date.now()});S.kept=1;save();toast('Your diary is in your journal.');draw(1);}};
return {view(k){cancelAnimationFrame(frame);if(k!=='play')mode='';if(k!=='play')sel=[];return k==='play'?play():k==='who'?pickFam():title();},act(d,b){ACT[d.a](d,b);},
 merge(o){if(o&&o.won)for(const k of KEYS)if(o.won[k])G().won[k]=1;},on:()=>!!(db.game&&db.game.S&&!db.game.S.end)};})();
