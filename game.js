// Prove Up: the screens. Rules and story are in game-story.js, pictures in game-art.js.
// Uses $, db, save, go, draw, toast and esc from app.js, which loads after this file.
const GAME=(()=>{const {FAMS,E,ENDS}=GS,{SC,block}=GA,KEYS=Object.keys(ENDS);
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
 if(S.res)return page(pic,`${head(e)}<p class="did">${S.res.did}</p><p class="out">${say(S.res.o,S)}</p>${chg(S.res.d)}${S.res.real?'<p class="same">This is how it goes in Laura’s story.</p>':''}${btn('next',S.i===S.q.length-1?'See how it ends':'Go on')}${truth(e)}`,stats(S));
 if(mode==='ford')return ford(S,e,pic);if(mode==='hay')return hay(S,e,pic);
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
function done(k,v){GS.played(G().S,k,v);mode='';save();draw();}
// ---------- taps
const now=()=>GS.scene(G().S);
const ACT={
title(){mode='';sure=false;if(state.route==='game')draw();else go('game');},
leave(){mode='';go('game');},resume(){go('game/play');},
fresh(){if(!sure){sure=true;draw(1);return;}sure=false;G().S=null;save();go('game/who');},
fam(){mode='';go('game/who');},
start(d){G().S=GS.newGame(d.k);sel=[];mode='';save();go('game/play');},
pick(d,b){const k=d.k,N=now().n;if(sel.includes(k))sel=sel.filter(x=>x!==k);else if(sel.length<N)sel.push(k);else{toast('That is all you have room for. Tap one to take it out.');return;}
 b.setAttribute('aria-pressed',sel.includes(k));const g=$('[data-a=picked]'),l=N-sel.length;g.disabled=!!l;g.textContent=l?`Choose ${l} more`:now().go;},
picked(){GS.picked(G().S,now().pick,sel);sel=[];save();draw();},
ch(d){const c=now().ch[+d.i];if(c.game)mode=c.game;else GS.settle(G().S,c);save();draw();},
next(){const S=G().S;if(!S.res)return;GS.next(S);if(S.end)G().won[S.end]=1;save();draw();},
forded(){const d=Math.abs(at()-.5);done('ford',d<=.07?2:d<=.18?1:0);},fordskip(){done('ford',1);},
tw:tap,hayskip(){clearInterval(tm);done('hay',5);},
keep(){const S=G().S;if(S.kept)return go('journal');db.entries.unshift({q:'My prairie game diary: '+ENDS[S.end][0],x:diary(S),t:Date.now()});S.kept=1;save();toast('Your diary is in your journal.');draw(1);}};
return {view(k){cancelAnimationFrame(frame);if(k!=='play')mode='';if(k!=='play')sel=[];return k==='play'?play():k==='who'?pickFam():title();},act(d,b){ACT[d.a](d,b);},
 merge(o){if(o&&o.won)for(const k of KEYS)if(o.won[k])G().won[k]=1;},on:()=>!!(db.game&&db.game.S&&!db.game.S.end)};})();
