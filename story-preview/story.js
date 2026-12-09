/* ================= STORY MODE (preview) =================
   Act I of "The Long Night", built on the arcade engine: Hearthvale and the Hearthvale Undercroft.
   Everything story-only lives in STORY; the engine calls in through a few guarded hooks (STORY.on). */
var STORY={on:false,map:'village',gold:0,state:'intro',flags:{},Q:{},npcs:[],dlg:null,queue:[],ended:false,lantern:false,medallion:false,ore:false,vote:null,
 NAMES:['Korrin','Brynja','Aldous','Elowen'],FULL:['Korrin Ashmane','Brynja Stormward','Aldous Wren','Elowen Thornwhisper'],
 CLS:['Barbarian','Shieldmaiden','Wizard','Wood Elf'],SKILL:['smash walls, lift boulders','force gates, guard others','light, read old script, dispel','track, spot secrets, pick locks']};
{const S=STORY,TC=(x,y)=>[x*T+8,y*T+8],idx=(x,y)=>x+y*MW;
 // ---------- looks for the villagers, built from the heroes' own figures ----------
 const strip=o=>{for(const k of ['bow','staff','club','shield','scythe','orb','weapon','beard','locks'])delete o[k];return o};
 const NL={
  maren:Object.assign(strip({...LOOK.wizard}),{top:'#5a5a72',arm:'#4a4a62',belt:'#c08030',hair:'#e8e8ee',acc:'hood',staff:'#6a4a2a',orb:'#ffb040',weapon:'staff',ft:{brow:-.2,browT:1.5,droop:1,nose:'long',wrinkles:1,iris:'#8a8aa0'}}),
  greaves:Object.assign(strip({...LOOK.wizard}),{top:'#a8603a',arm:'#e8c09a',belt:'#f0e0c0',hair:'#8a7a6a',acc:'none',boots:'#3a2a1a',ft:{brow:0,browT:1,nose:'button',mouth:'smile',cheek:1,iris:'#6a4a2a'}}),
  hale:Object.assign(strip({...LOOK.valkyrie}),{locks:'#4a3a2a',top:'#4a5a7a',legs:'#3a3a4a',hair:'#4a3a2a',beard:'#4a3a2a',shield:'#7a6a4a',weapon:'sword',ft:{brow:.6,browT:1.1,nose:'broken',scar:1,iris:'#5a6a7a'}}),
  wenna:Object.assign(strip({...LOOK.elf}),{top:'#c8803a',arm:'#a8602a',legs:'#6a4a2a',hair:'#c8582a',acc:'none',belt:'#ffd070',ft:{brow:0,browT:.8,nose:'button',mouth:'smile',freckles:1,iris:'#6a8a3a'}}),
  brann:Object.assign(strip({...LOOK.warrior}),{top:'#4a3a30',legs:'#3a3028',belt:'#8a8a9a',hair:'#2a2a2a',beard:'#3a3a3a',club:'#8a8a9a'}),
  osric:Object.assign(strip({...LOOK.wizard}),{top:'#e8e4d8',arm:'#d8d4c8',belt:'#d0a030',hair:'#8a5a2a',acc:'none',boots:'#6a5a4a',ft:{brow:-.1,browT:.9,nose:'fine',mouth:'smile',iris:'#4a6a9a'}})};
 for(const k in NL){const key='npc_'+k;LOOK[key]=NL[k];MON[key]={hp:1,spd:0,score:0,col:'#ffd070'};try{IMG[key+'2']=buildChar(key,1)}catch(e){console.warn('npc look',k,e)}}
 STHEME.village={wl:'#6e6250',hi:'#a8987a',lo:'#3a3224',mo:'#58503e',face:'#4c4434',fl:'#34452a',f2:'#3e5230',gr:'#18200f',hi2:'#56693c',fs:'rock',ws:'rock',pit:'abyss',water:'#1e4a6a'};
 DECW.village={dirt:3,moss:3,roots:2};
 const NPCDEF={maren:['Old Maren',13,26,'#e8e0c8'],greaves:['Mother Greaves',12,25.4,'#e0a060'],hale:['Captain Hale',32.5,20,'#a8b0c8'],wenna:['Wenna',31,17.5,'#ffc070'],brann:['Brann Coldhand',27,11.5,'#c08060'],osric:['Brother Osric',28,17.5,'#e8e8f0']};
 S.npc=k=>S.npcs.find(n=>n.k===k);
 const mkNpc=(k,id)=>{const d=NPCDEF[k],p=TC(d[1],d[2]);return{k,name:d[0],col:d[3],t:'npc_'+k,lvl:2,x:p[0],y:p[1],fx:0,fy:1,mv:false,dead:false,flash:0,inv:false,id:3900+id,hp:1,maxhp:1,seen:0,map:'village',hidden:false}};
 S.npcs=Object.keys(NPCDEF).map(mkNpc);S.npc('maren').hidden=true;

 // ---------- maps ----------
 const fill=(x0,y0,x1,y1,v,ro)=>{for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){if(x<1||y<1||x>=MW-1||y>=MH-1)continue;tiles[idx(x,y)]=v;if(ro!==undefined)roomOf[idx(x,y)]=ro}};
 const begin=()=>{tilesVer++;partyXKey=false;dark=new Uint8Array(MW*MH);sconces=[];gore=[];tiles=new Uint8Array(MW*MH).fill(1);roomOf=new Int16Array(MW*MH).fill(-1);gmap=new Uint8Array(MW*MH);
  items=new Map();gens=[];mons=[];shots=[];parts=[];LINKS={};traps=[];deathWarned=false;EXR=null};
 const wallLamps=(x0,y0,x1,y1)=>{const c=[];for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const t=idx(x,y);if(tiles[t]===1&&tiles[t+MW]===0)c.push(t)}return c};
 S.genVillage=()=>{begin();STY={k:'village',theme:STHEME.village};theme=STY.theme;
  for(let y=1;y<MH-1;y++)for(let x=1;x<MW-1;x++){const v=((x-21)/15.5)**2+((y-20)/17)**2;if(v<1){tiles[idx(x,y)]=0;roomOf[idx(x,y)]=0}}
  fill(33,19,39,20,0,0);fill(38,5,46,24,0,1);fill(42,24,43,28,0,1);fill(38,28,46,37,0,2);fill(41,32,45,37,1);fill(42,33,44,36,0,2);
  fill(1,13,4,27,0,3);for(const [x,y] of [[2,14],[3,16],[1,18],[3,22],[2,24],[4,26],[1,15],[4,15],[1,25]])fill(x,y,x,y,1);fill(4,20,7,20,0,3);
  fill(20,1,22,3,0,0);
  if(!S.flags.northOpen)fill(20,3,22,3,6);
  for(const [x0,y0,x1,y1] of [[13,9,14,10],[10,22,15,24],[26,9,28,10],[26,14,30,16],[15,30,16,31],[8,15,9,16],[31,24,32,25],[23,27,24,28],[7,27,8,28],[28,30,29,31],[17,15,18,16],[37,9,37,9],[40,12,40,12],[44,14,44,14],[39,18,39,18],[45,8,45,8],[41,21,41,21]])fill(x0,y0,x1,y1,1);
  const stream=[[5,29],[9,30],[13,31],[17,32],[19,34],[20,36],[21,38]];for(let i=0;i<stream.length-1;i++){const [a,b]=[stream[i],stream[i+1]];for(let k=0;k<=12;k++){const x=Math.round(a[0]+(b[0]-a[0])*k/12),y=Math.round(a[1]+(b[1]-a[1])*k/12);for(const [dx,dy] of [[0,0],[1,0]]){const t=idx(x+dx,y+dy);if(tiles[t]===0)tiles[t]=7}}}
  for(let y=30;y<=36;y++)for(let x=10;x<=12;x++)if(tiles[idx(x,y)]===7)tiles[idx(x,y)]=9;
  if(!S.flags.boulder)fill(43,32,43,32,1);
  S.boulderT=idx(43,32);S.thicketT=idx(2,20);S.northT=[idx(20,3),idx(21,3),idx(22,3)];
  // lanterns: the Dawnfire on the tower, the four wall lanterns by the East Gate, six village lanterns for Wenna's round
  sconces.push({t:idx(13,10),lit:true,dawn:1},{t:idx(14,10),lit:true,dawn:1});
  const gateC=wallLamps(26,10,34,30).sort((a,b)=>Math.hypot(a%MW-34,(a/MW|0)-19.5)-Math.hypot(b%MW-34,(b/MW|0)-19.5));
  S.gateLamps=[];for(const t of gateC){if(S.gateLamps.length>=4)break;if(S.gateLamps.every(u=>Math.hypot(u%MW-t%MW,(u/MW|0)-(t/MW|0))>3))S.gateLamps.push(t)}
  S.gateLamps.forEach(t=>sconces.push({t,lit:!!S.flags.gateLit,gate:1}));
  const all=wallLamps(5,4,33,36).filter(t=>!S.gateLamps.includes(t));S.roundLamps=[];const want=[[21,6],[8,12],[6,24],[14,35],[27,34],[32,12]];
  for(const [wx,wy] of want){let b=-1,bd=1e9;for(const t of all){const d=Math.hypot(t%MW-wx,(t/MW|0)-wy);if(d<bd&&!S.roundLamps.includes(t)){bd=d;b=t}}if(b>=0)S.roundLamps.push(b)}
  S.roundLamps.forEach(t=>sconces.push({t,lit:!!(S.flags.round&&S.flags.round[t]),round:1}));
  for(const t of [idx(12,21),idx(27,13),idx(29,13)])if(tiles[t]===1&&tiles[t+MW]===0)sconces.push({t,lit:true});
  if(!S.flags.villageItems){S.flags.villageItems=1;for(const [x,y,k] of [[18,25,'food'],[30,28,'treasure'],[6,25,'treasure'],[25,33,'food'],[44,6,'treasure'],[9,19,'cider'],[35,30,'potion']])items.set(idx(x,y),k)}
  else for(const [t,k] of S.keepItems.village||[])items.set(t,k);
  startRoom={x:12,y:26,w:4,h:2,cx:13,cy:27};exitIdx=-MW*400;renderMap();drawTraps()};
 S.genUnder=()=>{begin();STY={k:'crypt',theme:THEMES[4]};theme=STY.theme;
  const rooms=[[2,2,9,8],[13,2,21,8],[2,12,9,17],[13,11,20,16],[25,2,45,14]].map(([x0,y0,x1,y1],i)=>{fill(x0,y0,x1,y1,0,i);return{x:x0,y:y0,w:x1-x0+1,h:y1-y0+1,cx:(x0+x1)>>1,cy:(y0+y1)>>1,dark:false}});
  for(let y=20;y<39;y++)for(let x=8;x<27;x++)if(Math.hypot(x-17,(y-29)*1.05)<8.6){tiles[idx(x,y)]=0;roomOf[idx(x,y)]=5}rooms.push({x:9,y:21,w:17,h:16,cx:17,cy:29,dark:false});
  fill(10,5,12,6,0);fill(5,9,6,11,0);fill(22,4,24,5,0);fill(35,15,36,24,0);fill(22,24,36,25,0);
  for(const [x,y] of [[29,5],[29,11],[34,5],[34,11],[39,5],[39,11],[44,8]])fill(x,y,x,y,1);
  S.doorT=[idx(11,5),idx(11,6)];if(!S.flags.door)S.doorT.forEach(t=>tiles[t]=2);
  S.crackT=[idx(17,9),idx(17,10)];if(S.flags.crack)S.crackT.forEach(t=>tiles[t]=0);
  S.muralT=idx(31,1);
  S.boneT=[idx(35,15),idx(36,15)];if(!S.flags.bone)S.boneT.forEach(t=>tiles[t]=6);
  S.seal1=[idx(35,20),idx(36,20)];if(!S.flags.seal1)S.seal1.forEach(t=>tiles[t]=6);
  S.seal2=[idx(29,24),idx(29,25)];if(!S.flags.seal2)S.seal2.forEach(t=>tiles[t]=6);
  S.rootsP=TC(17,29);S.upP=TC(3,3);
  placeSconces(rooms);sconces.push({t:S.muralT,lit:true});
  if(!S.flags.underItems){S.flags.underItems=1;for(const [x,y,k] of [[6,16,'key'],[18,14,'treasure'],[15,13,'treasure'],[19,15,'food'],[42,12,'potion'],[27,3,'food']])items.set(idx(x,y),k)}
  else for(const [t,k] of S.keepItems.under||[])items.set(t,k);
  startRoom={x:3,y:3,w:5,h:4,cx:5,cy:5};exitIdx=-MW*400;renderMap();drawTraps()};
 S.keepItems={};
 S.gen=()=>{S.map==='under'?S.genUnder():S.genVillage()};
 S.go=(map,tx,ty)=>{if(items)S.keepItems[S.map]=[...items];S.tip('',1);S.map=map;genLevel(level);
  for(const p of players)if(p.alive){const s=freeSpot(tx,ty);p.x=s[0];p.y=s[1];p.swing=null;p.dodge=null}updateCam();hud()};
 const openT=list=>{for(const t of list)tiles[t]=0;tilesVer++;renderMap()};

 // ---------- people, dialogue and quests ----------
 const UI=document.createElement('div');UI.id='story';UI.innerHTML=`<div id="stObj"></div><div id="stTip"></div><div id="stPrompt"></div><div id="stDlg" hidden><div id="stWho"></div><div id="stTxt"></div><div id="stCh"></div><div id="stMore">▼</div></div><div id="stLog" hidden></div><div id="stBtns"><button type="button" id="stUse">TALK</button><button type="button" id="stJ">LOG</button></div><div id="stCard"><div id="stCardIn"><h1 id="stCT"></h1><div id="stCB"></div><button type="button" id="stGo" class="big">Continue</button></div></div>`;
 ($('screen')||document.body).append(UI);if($('screen'))$('screen').style.position='relative';
 const css=document.createElement('style');css.textContent=`#story{font-family:"Press Start 2P",monospace;color:#ffe9b0}
 #story #stObj{position:absolute;top:70px;right:10px;z-index:40;background:#000c;border:2px solid #ffd23b;padding:7px 12px;font-size:11px;line-height:1.6;max-width:min(46%,420px);text-align:center;pointer-events:none}
 #story #stObj:empty{display:none}#story #stObj .m{color:#ffd23b}#story #stObj .m:before{content:'> ';}#story #stObj .s{color:#7ef0ff;margin-top:6px;font-size:.85em}#story #stObj .s:before{content:'+ '}#story #stObj .h{color:#c8b890;margin-top:6px;font-size:.8em}
 body.touch #story #stObj{top:114px;right:auto;left:50%;transform:translateX(-50%);max-width:92%}body.touch #story #stPrompt{bottom:auto;top:176px}body.touch #story #stTip{top:38%}
 #story #stTip{position:absolute;top:auto;bottom:150px;left:50%;transform:translateX(-50%);z-index:40;background:#000b;padding:8px 12px;font-size:10px;line-height:1.7;max-width:min(92%,640px);text-align:center;pointer-events:none;color:#e8dcc0}
 #story #stTip:empty{display:none}
 #story #stPrompt{position:absolute;bottom:52px;left:50%;transform:translateX(-50%);z-index:40;background:#000d;border:2px solid #a08050;padding:8px 14px;font-size:11px;pointer-events:none}
 #story #stPrompt:empty{display:none}
 #story #stDlg{position:absolute;left:50%;bottom:8px;transform:translateX(-50%);width:min(94vw,720px);z-index:60;background:#0a0806f2;border:3px solid #ffd23b;padding:12px 14px 22px;box-sizing:border-box}
 #story #stWho{font-size:12px;margin-bottom:10px;color:#ffd23b}#story #stTxt{font-size:12px;line-height:1.9;color:#f3e6c4}
 #story #stCh button{display:block;width:100%;margin-top:7px;text-align:left;font:inherit;font-size:11px;background:#2a1e0e;color:#ffe9b0;border:2px solid #7a5a30;padding:7px;cursor:pointer}
 #story #stMore{position:absolute;right:10px;bottom:6px;font-size:8px;color:#a08050}
 #story #stLog{position:absolute;inset:6% 6%;z-index:70;background:#0a0806f4;border:3px solid #ffd23b;padding:14px;overflow:auto;font-size:9px;line-height:1.8}
 #story #stLog h2{font-size:11px;color:#ffd23b;margin:0 0 10px}#story #stLog .q{margin-bottom:10px}#story #stLog .d{color:#8a8070}
 #story #stBtns{position:absolute;right:8px;top:30%;z-index:45;display:none;flex-direction:column;gap:8px}
 body.touch #story #stBtns{display:flex}#story #stBtns button{font:inherit;font-size:8px;background:#000c;color:#ffe9b0;border:2px solid #ffd23b;padding:10px 8px}
 #stCard{font-family:"Press Start 2P",monospace;position:fixed;inset:0;z-index:80;background:#07050a;display:flex;align-items:center;justify-content:center;text-align:center}
 #stCard[hidden]{display:none}#stCardIn{max-width:640px;padding:20px}
 #stCT{font-size:18px;color:#ff5a2a;margin:0 0 20px;line-height:1.5}#stCB{font-size:10px;line-height:2;color:#e8dcc0;white-space:pre-line;margin-bottom:24px}
 #stGo{font:inherit;font-size:11px;background:#ffd23b;color:#000;border:0;padding:12px 18px;cursor:pointer}`;
 document.head.append(css);
 const $s=id=>document.getElementById(id);document.body.append($s('stCard'));
 let tipT=0;S.tip=(t,n=360)=>{$s('stTip').textContent=t;tipT=n};
 const lead=()=>myHero()||players.find(p=>p.alive&&!p.ai)||players[0];
 const hid=p=>p?p.cls:0;
 // dialogue
 S.say=(lines,done)=>{S.queue.push({lines,i:0,done});if(!S.dlg){S.dlg=S.queue.shift();showLine()}};
 const showLine=()=>{const D=S.dlg;$s('stObj').style.visibility=$s('stPrompt').style.visibility=$s('stTip').style.visibility=D?'hidden':'';if(!D){$s('stDlg').hidden=true;return}const L=D.lines[D.i];$s('stDlg').hidden=false;
  const hi=S.NAMES.findIndex(n=>L.who.startsWith(n));$s('stWho').textContent=L.who;$s('stWho').style.color=hi>=0?HEROES[hi].col:L.who.startsWith('The Lich')?'#c070ff':'#ffd23b';
  $s('stTxt').textContent=L.text;if(S.voice)S.voice(L.who,L.text);S.chSel=0;const ch=$s('stCh');ch.innerHTML='';$s('stMore').hidden=false;{const pad=pads.some(Boolean),tch=document.body.classList.contains('touch');$s('stMore').textContent=L.choices?(pad?'Up/down to choose · A to pick':tch?'Tap an answer':'Press 1-'+L.choices.length+' or click'):(pad?'A / Y ▶':tch?'Tap ▶':'Space / R ▶')}
  if(L.choices)L.choices.forEach((c,k)=>{const b=document.createElement('button');b.type='button';b.textContent=(k+1)+'. '+c;b.onclick=e=>{e.stopPropagation();next(k)};ch.append(b)});if(L.choices&&S.hlCh)S.hlCh()};
 const next=c=>{const D=S.dlg;if(!D)return;const L=D.lines[D.i];if(L.choices){if(c==null)return;L.on&&L.on(c)}D.i++;
  if(D.i>=D.lines.length){S.dlg=S.queue.shift()||null;showLine();D.done&&D.done()}else showLine()};
 $s('stDlg').addEventListener('pointerdown',e=>{e.stopPropagation();if(!S.dlg)return;if(!S.dlg.lines[S.dlg.i].choices)next()});
 // quests
 const quest=(id,title,type,steps)=>{S.Q[id]={id,title,type,steps,step:0,done:false};say('New quest: '+title,2,false)};
 const qstep=(id,n)=>{const q=S.Q[id];if(!q)return;q.step=n;if(n>=q.steps.length&&!q.done){q.done=true;say('Quest complete: '+q.title,2,false);jingle(['C5','E5','G5','C6'],.07)}};
 const objective=()=>{const m=Object.values(S.Q).find(q=>q.type==='main'&&!q.done);if(!m)return'';return S.objFix?S.objFix(m):m.steps[m.step]};
 const drawLog=()=>{let h='<h2>JOURNAL</h2>';for(const q of Object.values(S.Q)){h+=`<div class="q${q.done?' d':''}">${q.type==='main'?'MAIN':'SIDE'} · ${q.title}${q.done?' (DONE)':''}<br>`;q.steps.forEach((s,i)=>{if(i<=q.step&&!(q.done&&i>=q.steps.length))h+=`${i<q.step||q.done?'✓':'›'} ${s}<br>`});h+='</div>'}
  h+='<h2>THE FELLOWSHIP</h2>'+S.NAMES.map((n,i)=>`<span style="color:${HEROES[i].col}">${S.FULL[i]}</span> · ${S.CLS[i]} · ${S.SKILL[i]}`).join('<br>');
  h+='<br><br>R or TALK: talk and use · Tab: switch hero · J or LOG: this journal';$s('stLog').innerHTML=h};
 S.toggleLog=()=>{const L=$s('stLog');L.hidden=!L.hidden;if(!L.hidden)drawLog()};

 // ---------- the cards: intro and ending ----------
 const INTRO=[['DARKBARROW','STORY MODE · ACT I · HEARTHVALE\n\nA playable preview of the Long Night,\nbuilt on the arcade engine.'],
  ['THE LONG NIGHT','On the night of the first frost the sun did not rise.\nAcross Aldermere the old beacons guttered, and where the dark lay longest, the graves began to open.\nIn Hearthvale, the last lit village in the south, an old woman sent four letters sealed with a sigil no one had used in a hundred years.'],
  ['KORRIN ASHMANE','The Barbarian came down from the Ironspine with an axe and a lie about an avalanche.\nThe letter named the Ashmane barrow. Someone knew the truth.'],
  ['BRYNJA STORMWARD','The Shieldmaiden walked the coast road from Saltmere, where her father\'s lighthouse had gone dark.\nThe letter called her "keeper\'s daughter".'],
  ['ALDOUS WREN','The Wizard came by cart from Kingsreach with a burned page hidden in his sleeve.\nThe letter said: bring what you found in the ledger.'],
  ['ELOWEN THORNWHISPER','The ranger slipped out of the Hollow Copse, an exile from the Whisperwood.\nThe letter promised the Dawnfire could heal her forest.']];
 let card=0;const showCard=()=>{$s('stCT').textContent=INTRO[card][0];$s('stCB').textContent=INTRO[card][1];$s('stGo').textContent=card===0?'Begin':'Continue';if(card>0&&S.voice)S.voice('Narrator',INTRO[card][0].replace(/^[A-Z ]+$/,t=>t.toLowerCase())+'. '+INTRO[card][1])};
 const cardGo=()=>{if(S.ended){location.reload();return}card++;if(card>=INTRO.length){$s('stCard').hidden=true;S.start();return}showCard()};
 $s('stGo').onclick=e=>{e.stopPropagation();cardGo()};showCard();
 const ending=()=>{S.ended=true;const side=['round','iron','aurel'].filter(k=>S.Q[k]&&S.Q[k].done).length;$s('stCT').textContent='END OF THE HEARTHVALE PREVIEW';
  $s('stCB').textContent=`The fellowship sets out for ${S.vote||'the north'}.\n\nSide quests completed: ${side} of 3\nGold found: ${S.gold}\n\nAct II, the open kingdom, comes in a later build.`;$s('stGo').textContent='Play again';$s('stCard').hidden=false};

 // ---------- starting ----------
 S.start=()=>{S.on=true;S.map='village';
  players.forEach((p,i)=>{p.joined=true;p.ai=i!==0;p.src=i;setClass(i,i)});
  startGame(1);
  players.forEach((p,i)=>{p.nick=S.NAMES[i];p.hp=800});hud();
  S.state='arrive';S.cp={map:'village',x:13,y:27};
  quest('night','The First Night','main',['Meet the others at the Lantern Inn: talk to Mother Greaves','Reach the East Gate','Hold the East Gate with Captain Hale','Protect Wenna while she relights the gate lanterns (0/4)','Destroy the grave nests in the old graveyard','Defeat the Grave Knight','Meet Maren on Beacon Hill']);
  S.tip(document.body.classList.contains('touch')?'Walk to Mother Greaves outside the inn and tap TALK.':'Walk to Mother Greaves outside the inn and press R (or Y on a controller) to talk. Tab switches hero, J opens the journal.',600)};

 // ---------- talking ----------
 const talk=n=>{const L=lead(),me=S.NAMES[hid(L)];n.fx=(L.x-n.x);n.fy=(L.y-n.y);const m=Math.hypot(n.fx,n.fy)||1;n.fx/=m;n.fy/=m;
  const ready=S.state==='free';
  if(n.k==='greaves'){
   if(S.state==='arrive'){S.say([{who:'Mother Greaves',text:'Four strangers, four of those old letters. Come in out of the dark. She said you would come.'},
     {who:'Korrin',text:'Who said? I came for the gold the letter promised.'},{who:'Elowen',text:'There was no gold in mine. Only a promise.'},
     {who:'Aldous',text:'The seal is the Order of the Ember. Nobody has used it since... well. Since before any of us were born.'},
     {who:'Brynja',text:'Then whoever wrote these knows more than we do. I would like to meet her.'},
     {who:'Old Maren',text:'And so you shall. I am Maren, the last keeper of Hearthvale\'s Dawnfire. I called you because the light is failing, and I cannot hold it alone.'},
     {who:'Old Maren',text:'Choose who leads. The others will follow and help, but the choices are the leader\'s to make.',choices:S.FULL.map((f,i)=>f+' · '+S.CLS[i]),on:c=>{if(c!==hid(lead()))swapTo(c)}},
     {who:'Narrator',text:'Beyond the East Gate, a bell begins to ring.'},{who:'Captain Hale (far off)',text:'THE GRAVEYARD! To the East Gate! Every spear to the gate!'}],
     ()=>{S.npc('maren').hidden=false;S.state='toGate';qstep('night',1);S.tip('Head east along the road to the East Gate. Your companions follow and fight beside you.')})}
   else if(ready)S.say([{who:'Mother Greaves',text:'Stew is hot and keeps a body going in the dark. Ten gold a bowl.',choices:['Buy stew (10 gold)','Not now'],on:c=>{if(c===0){if(S.gold>=10){S.gold-=10;const t=freeSpot(n.x/T|0,(n.y/T|0)+1);items.set(tAt(t[0],t[1]),'food');say('Stew is served',1,false)}else S.tip('Not enough gold.')}}}]);
   else S.say([{who:'Mother Greaves',text:S.state==='toHill'?'Maren is waiting on Beacon Hill, by the tower.':'Go! The gate needs you more than my stew does.'}]);return}
  if(n.k==='maren'){
   if(S.state==='toHill')S.say([{who:'Old Maren',text:'You held the gate. Good. But look at the tower: the Dawnfire is guttering. Something below is smothering it.'},
     {who:'Old Maren',text:'Under this tower lies the Undercroft, and under that, older things. Go down. Find what chokes the flame.'},
     {who:'Old Maren',text:'Take Wenna\'s hooded lantern. Down there, fire opens doors that iron cannot.'},
     {who:'Aldous',text:'Older things? You mean the Dark Barrow. That is a story for frightening apprentices.'},{who:'Old Maren',text:'Then be frightened, apprentice. It is a true story.'}],
     ()=>{qstep('night',7);S.lantern=true;S.state='under';quest('under','The Hearthvale Undercroft','main',['Take the stairs down at the foot of the Dawnfire Tower','Find a way through the Keepers\' Cellars','Open the bone gate in the Ossuary','Melt the frozen seals with fire (0/2)','Defeat the Warden beneath the tower','Relight the Dawnfire']);say('Received Wenna\'s lantern',2,false);S.tip('The stairs are at the foot of the tower. Stand by them and press R (Y on a controller, or TALK).')});
   else if(ready)S.say([{who:'Old Maren',text:'The roads north can wait a little. Help the village if you wish. When you are ready, the gate opens.',choices:['We are ready to leave Hearthvale','Not yet'],on:c=>{if(c===0)S.state='sendoff'}}],()=>{if(S.state==='sendoff')sendOff()});
   else S.say([{who:'Old Maren',text:S.state==='under'?'The stairs are at the foot of the tower. Go carefully.':'Hold the gate first. We talk after.'}]);return}
  if(n.k==='hale'){if(S.state==='toGate'){gateFight();return}S.say([{who:'Captain Hale',text:ready?'The watch will hold Hearthvale while you are gone. Bring the sun back.':'Stay sharp.'}]);return}
  if(n.k==='wenna'){if(ready&&!S.Q.round)S.say([{who:'Wenna',text:'Half the lanterns in the village blew out in the attack. Will you help me relight them? Six of them, all over the village.'}],()=>{quest('round','The Lamplighter\'s Round','side',['Relight six village lanterns (0/6)','Return to Wenna']);S.tip('Unlit lanterns hang on walls around the village. Stand under one and press R.')});
   else if(S.Q.round&&S.Q.round.step===1)S.say([{who:'Wenna',text:'Look at that. Hearthvale shines again. Take this, it is all I have saved.'}],()=>{qstep('round',2);const t=freeSpot(n.x/T|0,(n.y/T|0)+1);items.set(tAt(t[0],t[1]),'treasure');items.set(tAt(t[0]+16,t[1]),'potion')});
   else S.say([{who:'Wenna',text:S.Q.round&&S.Q.round.done?'The lanterns are holding. Thank you.':'Keep the light close.'}]);return}
  if(n.k==='brann'){if(ready&&!S.Q.iron)S.say([{who:'Brann Coldhand',text:'The watch needs better steel and I have no iron. There is ore in the old quarry, south of the graveyard, but a boulder blocks the cave.'},{who:'Korrin',text:'A boulder? Leave that to me.'}],()=>quest('iron','Iron for the Watch','side',['Break the boulder at the quarry cave (Korrin)','Take the iron ore','Bring the ore to Brann']));
   else if(S.Q.iron&&S.Q.iron.step===2&&S.ore)S.say([{who:'Brann Coldhand',text:'Good ore. Here, I had this crossbow waiting for a decent bolt-head. Whoever carries it will thank me.'}],()=>{S.ore=false;qstep('iron',3);const t=freeSpot(n.x/T|0,(n.y/T|0)+1);items.set(tAt(t[0],t[1]),'w_xbow')});
   else S.say([{who:'Brann Coldhand',text:'That sigil on your letter. I forged for the Order once, when I was young. Strange folk. Never asked what they burned.'}]);return}
  if(n.k==='osric'){if(ready&&!S.Q.aurel)S.say([{who:'Brother Osric',text:'Our chapel window shows Saint Aurel, father of the Dawn. His relic was hidden at the old shrine in the Hollow Copse, through the west postern. Will you bring it home?'}],()=>quest('aurel','Saint Aurel\'s Window','side',['Find the relic in the Hollow Copse (Elowen can spot it)','Return the relic to Brother Osric']));
   else if(S.Q.aurel&&S.Q.aurel.step===1&&S.medallion)S.say([{who:'Brother Osric',text:'This is it! But... it is scorched black. Like the medallion from your Warden. Why would a saint\'s relic look like a dead keeper\'s badge?'},{who:'Aldous',text:'(quietly) Why indeed.'}],()=>{qstep('aurel',2);players.forEach(p=>{if(p.alive)p.hp=Math.max(p.hp,1000)});say('Blessing of the Ember',2,false)});
   else S.say([{who:'Brother Osric',text:'May the Dawn keep you.'}])}};

 // ---------- the first night ----------
 const spawnAt=(t,x0,y0,x1,y1,lvl=1)=>{for(let k=0;k<40;k++){const x=x0+rnd(x1-x0+1),y=y0+rnd(y1-y0+1),i=idx(x,y);if(tiles[i]===0&&!gmap[i]){mons.push(newMon(t,x*T+8,y*T+8,lvl));puff(x*T+8,y*T+8,'#9a8ac0',6);return}}};
 const gateFight=()=>{if(S.state!=='toGate')return;S.state='gateTalk';S.say([{who:'Captain Hale',text:'You came! Good. They are coming over the graves. Hold here with me!'}],()=>{S.state='gate';qstep('night',2);S.cp={map:'village',x:31,y:20};S.wave=0;nextWave()})};
 const nextWave=()=>{S.wave++;for(let i=0;i<(S.wave===1?5:7);i++)spawnAt(i%3===2?'ghost':'skeleton',36,12,39,27,S.wave);say('Wave '+S.wave+' of 2',2,false)};
 const startEscort=()=>{S.state='escort';qstep('night',3);const w=S.npc('wenna');w.lamp=0;w.work=0;say('Protect Wenna!',2,false);
  for(let i=0;i<3;i++)spawnAt('skeleton',36,12,39,27,1)};
 const startNests=()=>{S.state='nests';qstep('night',4);for(const [x,y] of [[41,9],[44,16],[40,22]]){const t=idx(x,y);gens.push({x,y,type:'skeleton',hp:6,cd:60+rnd(60)});gmap[t]=1}S.tip('Grave nests keep raising the dead until you break them.')};
 const makeStoryBoss=(k,nm,x,y,mul)=>{const m=makeBoss(1,x*T+8,y*T+8),i=BOSSES.findIndex(B=>B.k===k);m.bt=i;m.tier=0;m.nm=nm;const B=BOSSES[i],heroes=players.filter(p=>p.alive).length;m.hp=m.maxhp=Math.round(B.hp*mul*(1+.22*(heroes-1))*DF().bh);m.r=B.r;mons.push(m);return m};
 const startKnight=()=>{S.state='knight';qstep('night',5);makeStoryBoss('colossus','GRAVE KNIGHT',43,14,.8);S.say([{who:'Narrator',text:'The largest tomb splits open. Something huge climbs out of the earth, dragging a blade as long as a man.'}])};
 const nightDone=()=>{S.state='toHill';qstep('night',6);const m=S.npc('maren'),p=TC(17,12);m.x=p[0];m.y=p[1];
  S.say([{who:'Captain Hale',text:'They are breaking! Hearthvale stands... for tonight.'},{who:'Wenna',text:'Look at the tower. The Dawnfire is shrinking.'}],()=>S.tip('Beacon Hill is the tower in the north-west of the village.'))};
 S.bossDown=m=>{flashT=12;SFX.boom();if(m.nm==='GRAVE KNIGHT'){S.gold+=60;nightDone()}else{S.flags.keeper=1;qstep('under',5);S.gold+=100;
   S.say([{who:'Narrator',text:'The Hollow Keeper crumbles. Among the bones lies a scorched medallion with the Order\'s sigil.'},{who:'Korrin',text:'One less dead thing. How many more of these are there?'},{who:'Aldous',text:'If the stories are true? One under every beacon in the kingdom.'}],()=>S.tip('Stand at the centre of the vault, where light leaks down from above, and press R.'))}};
 S.wipe=()=>{S.say([{who:'Narrator',text:'The fellowship falls... but not for good. They wake where they last found shelter.'}],()=>{const c=S.cp;if(c.map!==S.map)S.go(c.map,c.x,c.y);
  players.forEach(p=>{if(!p.joined)return;const s=freeSpot(c.x,c.y);Object.assign(p,{alive:true,down:false,rv:0,hp:800,x:s[0],y:s[1],swing:null,dodge:null,fall:null,flash:60})});gameOverPending=false;hud()})};

 // ---------- the send-off ----------
 const sendOff=()=>{S.state='leaving';const R2=['Whisperwood','Saltmere','Kingsreach','Goldfield','Ironspine','Fenmoor'];
  const com={Whisperwood:['Elowen','Home. Or what is left of it. Thank you.'],Saltmere:['Brynja','The lighthouse. Whatever waits there, I face it first.'],Kingsreach:['Aldous','The archive. Gods help me, yes. I need to know.'],
   Goldfield:['Brynja','The refugees need us more than any beacon. Good choice.'],Ironspine:['Korrin','The mountains. ...Aye. Let us get it over with.'],Fenmoor:['Korrin','The swamp? Witches and mud. Fine, but you are carrying me across.']};
  S.say([{who:'Old Maren',text:'Come up to the top of the tower, all of you. See it with your own eyes.'},
   {who:'Narrator',text:'From the tower top the whole kingdom lies in the dark. Far to the north a tiny beacon flickers, gutters, and goes out.'},
   {who:'Old Maren',text:'That is the Dark Tide. Every land you leave unlit sinks deeper into night. Here: four Embers. All the Order has left.'},
   {who:'Old Maren',text:'Six lands and four Embers. You cannot save them all. I am sorry. That choice will be yours, leader.'},
   {who:'Elowen',text:'Whisperwood is dying. I would go there first.'},{who:'Brynja',text:'Saltmere is closest by the coast road. The drowned dead will not wait.'},
   {who:'Aldous',text:'Kingsreach holds the Order\'s archive. Answers first, then beacons.'},{who:'Korrin',text:'I go where the leader goes. Just not the mountains. Not yet.'},
   {who:S.NAMES[hid(lead())]+' (leader)',text:'Where does the fellowship go first?',choices:R2,on:c=>{S.vote=R2[c]}}],
   ()=>{const r=com[S.vote];S.say([{who:r[0],text:r[1]},{who:'Captain Hale',text:'Open the North Gate!'}],()=>{S.flags.northOpen=1;openT(S.northT);S.state='out';SFX.boom();
     quest('north','The Road North','main',['Leave Hearthvale through the North Gate']);S.tip('The North Gate is open. Walk out of the village to the north.')})})};

 // ---------- using things ----------
 const near=(px,py,r=26)=>{const L=lead();return L&&Math.hypot(L.x-px,L.y-py)<r};
 const nearT=(t,r=26)=>near((t%MW)*T+8,(t/MW|0)*T+8,r);
 const needs=(i,why)=>S.tip(why+' Switch to '+S.NAMES[i]+' with Tab ('+S.CLS[i]+').');
 const usable=()=>{const L=lead();if(!L||!L.alive)return null;const h=hid(L);
  if(S.map==='village'){if(S.state==='under'&&near((13.5)*T+8,11*T+8,24))return{label:'Take the stairs down into the Undercroft',go:()=>{S.go('under',5,5);if(S.Q.under.step===0)qstep('under',1);S.cp={map:'under',x:5,y:5}}};
   for(const n of S.npcs)if(!n.hidden&&near(n.x,n.y,30))return{label:'Talk to '+n.name,go:()=>talk(n)};
   if(S.Q.round&&S.Q.round.step===0)for(const s of sconces)if(s.round&&!s.lit&&nearT(s.t,30))return{label:'Light the lantern',go:()=>{s.lit=true;S.flags.round=S.flags.round||{};S.flags.round[s.t]=1;tone(660,.1,'triangle',.05,990);const n=sconces.filter(q=>q.round&&q.lit).length;S.Q.round.steps[0]='Relight six village lanterns ('+n+'/6)';if(n>=6)qstep('round',1)}};
   if(S.Q.iron&&!S.flags.boulder&&nearT(S.boulderT,30))return{label:h===0?'Smash the boulder (Korrin)':'Cracked boulder',go:()=>{if(h!==0)return needs(0,'The boulder is cracked but huge.');S.flags.boulder=1;openT([S.boulderT]);SFX.boom();flashT=6;qstep('iron',1);items.set(idx(43,35),'hoard');S.oreT=idx(43,35);for(let i=0;i<3;i++)spawnAt('grunt',39,28,46,31,1)}};
   if(S.Q.aurel&&!S.medallion&&nearT(S.thicketT,30))return{label:h===3?'Search the roots (Elowen)':'Tangled roots',go:()=>{if(h!==3)return needs(3,'Something may be hidden here, but you cannot see it.');S.medallion=true;qstep('aurel',1);S.say([{who:'Elowen',text:'Fresh marks in the roots. Someone hid this in a hurry. There: a medallion.'},{who:'Aldous',text:'Scorched black. The same sigil as on our letters.'}])}};
   if(S.state==='free'&&near(13.5*T+8,11*T+8,34))return{label:'Talk to Maren about leaving',go:()=>talk(S.npc('maren'))};
  }else{
   if(nearT(idx(3,3),30))return{label:'Climb back up to Hearthvale',go:()=>{S.go('village',13,12)}};
   if(!S.flags.door&&S.doorT.some(t=>nearT(t,28))){const kp=players.find(p=>p.alive&&(p.keys|0)>0);if(kp)return{label:'Unlock the door with the cellar key',go:()=>{kp.keys--;S.flags.door=1;openDoor(S.doorT[0]);say('The key turns. The door opens.',1,false);hud()}};
    return{label:h===3?'Pick the lock (Elowen)':'Locked door',go:()=>{if(h!==3)return needs(3,'Locked. The key is in the store room to the south, or a nimble hand could pick it.');S.flags.door=1;openDoor(S.doorT[0]);say('Elowen picks the lock',1,false)}}}
   if(!S.flags.crack&&S.crackT.some(t=>nearT(t,28)))return{label:h===0?'Smash the cracked wall (Korrin)':'Cracked wall',go:()=>{if(h!==0)return needs(0,'The wall is cracked. Someone strong could break it.');S.flags.crack=1;openT(S.crackT);SFX.boom();flashT=6}};
   if(nearT(S.muralT,30))return{label:h===2?'Read the mural (Aldous)':'Faded mural',go:()=>{if(h!==2)return needs(2,'The mural is covered in old script.');S.say([{who:'Aldous',text:'Order script. "Here the Father of the Dawn sealed the door, and here his children keep the flame." Children...'},{who:'Aldous',text:'And underneath, scratched much later: "only fire opens the deep doors. Carry the flame down."'},{who:'Elowen',text:'Whoever scratched that was afraid of something.'}])}};
   if(!S.flags.bone&&S.boneT.some(t=>nearT(t,28)))return{label:h===1?'Force the bone gate (Brynja)':'Bone gate',go:()=>{if(h!==1)return needs(1,'The bone gate is jammed. It needs shield and shoulder.');S.flags.bone=1;openT(S.boneT);SFX.boom();qstep('under',3);say('Brynja forces the gate',1,false);for(let i=0;i<3;i++)spawnAt('ghost',34,26,37,30,1)}};
   for(const [f,L2] of [['seal1',S.seal1],['seal2',S.seal2]])if(!S.flags[f]&&L2.some(t=>nearT(t,28)))return{label:h===2?'Melt the seal with light (Aldous)':'Melt the seal with the lantern',go:()=>{S.flags[f]=1;openT(L2);tone(300,.4,'sine',.05,900);const n=(S.flags.seal1?1:0)+(S.flags.seal2?1:0);S.Q.under.steps[3]='Melt the frozen seals with fire ('+n+'/2)';if(n>=2)qstep('under',4);say(h===2?'Aldous calls up the light':'The lantern flame melts the ice',1,false)}};
   if(S.flags.keeper&&!S.flags.relit&&near(S.rootsP[0],S.rootsP[1],40))return{label:'Relight the Dawnfire',go:relight};
  }return null};
 const relight=()=>{S.flags.relit=1;S.say([{who:'Old Maren (from above)',text:'Now! Put the Ember in the roots!'},{who:'Narrator',text:'Light pours up through the stone like water rising in a well. Above you, the Dawnfire roars back to life.'}],()=>{
  qstep('under',6);S.go('village',15,12);S.state='free';S.cp={map:'village',x:15,y:12};flashT=16;jingle(['D4','A4','D5','F5','A5','D6'],.08,1,2.2);
  S.say([{who:'Old Maren',text:'You did it. Hearthvale has light again. Rest, help the villagers if you wish, and come back to me when you are ready to leave.'}]);
  quest('ready','Ready the Fellowship','main',['Help the villagers if you wish, then talk to Maren on Beacon Hill']);
  const w=S.npc('wenna'),p=TC(22,20);w.x=p[0];w.y=p[1];S.tip('Wenna, Brann and Brother Osric have work for you. Talk to them, or to Maren when you are ready.')})};
 S.use=()=>{if(S.dlg){next();return}const u=usable();if(u)u.go()};

 // ---------- the per-frame story tick ----------
 S.hold=()=>{if(S.pad)S.pad();return !!S.dlg||!$s('stLog').hidden||S.ended};
 S.tick=()=>{const L=lead();
  if(tipT>0&&--tipT===0)$s('stTip').textContent='';
  S.objUI();
  const u=usable();$s('stPrompt').textContent=u?(document.body.classList.contains('touch')?'TALK: ':pads.some(Boolean)?'Y / R · ':'R · ')+u.label:'';$s('stUse').textContent=u&&/^Talk/.test(u.label)?'TALK':'USE';
  if(!L)return;
  const alive=()=>mons.filter(m=>!m.dead).length;
  if(S.map==='village'){
   if(DISC&&DISCT===tiles&&!DISC.all){DISC.fill(1);DISC.all=1;discDirty=true}
   if(S.state==='toGate'&&Math.hypot(L.x-S.npc('hale').x,L.y-S.npc('hale').y)<70)gateFight();
   if(S.state==='gate'&&!alive()){if(S.wave<2)nextWave();else startEscort()}
   if(S.state==='escort'){const w=S.npc('wenna');if(w.lamp<4){const s=sconces.find(q=>q.t===S.gateLamps[w.lamp]);const tx=(s.t%MW)*T+8,ty=((s.t/MW)|0)*T+8+16,dx=tx-w.x,dy=ty-w.y,d=Math.hypot(dx,dy);
     const scared=mons.some(m=>!m.dead&&Math.hypot(m.x-w.x,m.y-w.y)<26);w.mv=false;
     if(d>4&&!scared){w.x+=dx/d*Math.min(d,.9);w.y+=dy/d*Math.min(d,.9);w.fx=dx/d;w.fy=dy/d;w.mv=true}
     else if(!scared&&++w.work>150){s.lit=true;w.work=0;w.lamp++;tone(660,.1,'triangle',.05,990);S.Q.night.steps[3]='Protect Wenna while she relights the gate lanterns ('+w.lamp+'/4)';if(w.lamp<4&&w.lamp%2===0)for(let i=0;i<3;i++)spawnAt('skeleton',36,12,39,27,1)}
     if(scared&&frame%90===0)S.tip('Wenna cannot work with the dead on her! Keep them off her.',120)}
    else if(!alive()){S.flags.gateLit=1;startNests()}}
   if(S.state==='nests'&&!gens.length&&!alive())startKnight();
   if(S.state==='out'&&L.y<3*T){S.state='end';ending()}
   if(S.Q.iron&&S.Q.iron.step===1&&S.oreT!=null&&!items.has(S.oreT)){S.ore=true;qstep('iron',2);say('Iron ore found',1,false)}
  }else{
   const tx=L.x/T,ty=L.y/T;
   if(!S.flags.door&&tiles[S.doorT[0]]!==2)S.flags.door=1;
   if(!S.flags.underIntro){S.flags.underIntro=1;S.say([{who:'Narrator',text:'The stairs end in the Keepers\' Cellars. Cold air, old bones, and a heavy door to the east.'},{who:'Old Maren (from above)',text:'That door will be locked. The keepers kept a spare key in the store room, south of where you stand. Or let Elowen try her picks.'},{who:'Elowen',text:'Locks are only puzzles with a keyhole. Switch to me if you want it open.'}])}
   if(!S.flags.u1&&tx>=13&&ty<=9){S.flags.u1=1;for(let i=0;i<3;i++)spawnAt('skeleton',14,3,20,7,1);if(S.Q.under.step<1)qstep('under',1)}
   if(!S.flags.u2&&tx>=25&&ty<=14){S.flags.u2=1;qstep('under',Math.max(S.Q.under.step,2));gens.push({x:41,y:8,type:'skeleton',hp:6,cd:60});gmap[idx(41,8)]=1;for(let i=0;i<3;i++)spawnAt('skeleton',30,3,44,13,1)}
   if(!S.flags.u3&&Math.hypot(tx-17,ty-29)<9){S.flags.u3=1;const k=makeStoryBoss('lich','THE HOLLOW KEEPER',17,27,1.3);k.awake=true;S.keeper=k;
    S.say([{who:'Narrator',text:'In the vault beneath the tower a dead keeper stands holding a burnt-out lantern, as if it has been waiting a very long time.'}])}
   const k=S.keeper;if(k&&!k.dead&&!S.flags.ph2&&k.hp<k.maxhp/2){S.flags.ph2=1;S.say([{who:'The Hollow Keeper',text:'(its eyes go black, and another voice speaks through it)'},{who:'The Lich-Father',text:'So the last keeper sends travellers into my house. Go home. Sleep. The night is kinder than the fire you serve.'},{who:'Aldous',text:'It knows Maren. How does it know Maren?'}])}
  }
  // villagers face whoever is close
  for(const n of S.npcs)if(!n.mv&&Math.hypot(L.x-n.x,L.y-n.y)<60){const dx=L.x-n.x,dy=L.y-n.y,m=Math.hypot(dx,dy)||1;n.fx=dx/m;n.fy=dy/m}};

 // ---------- drawing: villagers join the monster list only while the frame is drawn ----------
 S.render=()=>{const vis=S.map==='village'?S.npcs.filter(n=>!n.hidden):[];const n0=mons.length;for(const n of vis)mons.push(n);try{render()}finally{mons.length=n0}};

 // ---------- input ----------
 addEventListener('keydown',e=>{if(!S.on&&!$s('stCard').hidden){if(e.code==='Space'||e.code==='Enter'){e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)cardGo()}return}
  if(S.ended){if(e.code==='Space'||e.code==='Enter'){e.preventDefault();e.stopImmediatePropagation()}return}
  if(!S.on||state!=='play')return;
  if(S.dlg){const L=S.dlg.lines[S.dlg.i];if(L.choices){const k=+e.code.replace('Digit','')-1;if(k>=0&&k<L.choices.length){next(k)}}else if(['Space','Enter','KeyR','KeyE'].includes(e.code)&&!e.repeat)next();
   if(!['Tab','KeyP','Escape','KeyV'].includes(e.code)){e.preventDefault();e.stopImmediatePropagation()}return}
  if(e.code==='KeyJ'){e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)S.toggleLog();return}
  if(!$s('stLog').hidden&&(e.code==='Escape'||e.code==='Space')){e.preventDefault();e.stopImmediatePropagation();S.toggleLog();return}
  if(e.code==='KeyR'){e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)S.use()}},true);
 $s('stUse').addEventListener('pointerdown',e=>{e.stopPropagation();e.preventDefault();S.use()});
 $s('stJ').addEventListener('pointerdown',e=>{e.stopPropagation();e.preventDefault();S.toggleLog()});
 $s('stLog').addEventListener('pointerdown',e=>{e.stopPropagation();S.toggleLog()});

 // ================= guidance, voices, controller, buildings and sky =================
 const hasKey=()=>players.some(p=>p.alive&&(p.keys|0)>0);
 const itemAt=k=>{for(const [t,v] of items)if(v===k)return t;return -1};
 const TT=t=>[(t%MW)*T+8,((t/MW)|0)*T+8];
 const NP=k=>{const n=S.npc(k);return n&&!n.hidden?[n.x,n.y,1]:null};
 const foe=()=>{const L=lead();let b=null,bd=1e9;if(!L)return null;for(const m of mons){if(m.dead||(m.t&&String(m.t).startsWith('npc_')))continue;const d=Math.hypot(m.x-L.x,m.y-L.y);if(d<bd){bd=d;b=m}}return b};
 const BTN=()=>document.body.classList.contains('touch')?'TALK':pads.some(Boolean)?'Y':'R';
 S.objFix=m=>{const s=m.steps[m.step];
  if(m.id==='under'&&S.map==='village'&&m.step===0)return'Take the stairs at the foot of the Dawnfire Tower, north of the square';
  if(m.id==='under'&&S.map==='under'&&!S.flags.door)return hasKey()?'You have the key: unlock the cellar door to the east ('+BTN()+' at the door)':'Find the cellar key in the store room to the south, or switch to Elowen to pick the lock';
  if(m.id==='under'&&S.flags.keeper&&!S.flags.relit)return'Stand in the light at the centre of the vault and relight the Dawnfire';
  if(m.id==='ready')return'When you are ready, talk to Maren by the Dawnfire Tower';
  return s};
 // where the main quest wants you now: {p:[x,y,isPerson],l:label}
 S.target=()=>{const st=S.state,P=(x,y)=>[x*T+8,y*T+8];
  if(S.map==='village'){
   if(st==='arrive')return{p:NP('greaves'),l:'MOTHER GREAVES'};
   if(st==='toGate'||st==='gateTalk')return{p:NP('hale'),l:'EAST GATE'};
   if(st==='gate'){const m=foe();return m?{p:[m.x,m.y],l:'THE DEAD'}:{p:NP('hale'),l:'EAST GATE'}}
   if(st==='escort'){const m=foe(),w=S.npc('wenna');return m&&Math.hypot(m.x-w.x,m.y-w.y)<120?{p:[m.x,m.y],l:'PROTECT WENNA'}:{p:NP('wenna'),l:'WENNA'}}
   if(st==='nests'){const L=lead();let b=null,bd=1e9;for(const g of gens){const d=Math.hypot(g.x*T+8-L.x,g.y*T+8-L.y);if(d<bd){bd=d;b=g}}if(b)return{p:P(b.x,b.y),l:'GRAVE NEST'};const m=foe();return m?{p:[m.x,m.y],l:'THE DEAD'}:null}
   if(st==='knight'){const k=mons.find(m=>!m.dead&&m.nm==='GRAVE KNIGHT');return k?{p:[k.x,k.y],l:'GRAVE KNIGHT'}:null}
   if(st==='toHill')return{p:NP('maren'),l:'MAREN'};
   if(st==='under')return{p:P(13.5,11),l:'STAIRS DOWN'};
   if(st==='free')return{p:NP('maren'),l:'MAREN · WHEN READY'};
   if(st==='out')return{p:P(21,2),l:'NORTH GATE'};
   return null}
  if(S.state!=='under')return{p:P(3,3),l:'STAIRS UP'};
  if(!S.flags.door){const k=itemAt('key');if(!hasKey()&&k>=0)return{p:TT(k),l:'CELLAR KEY'};return{p:P(11,5.5),l:'LOCKED DOOR'}}
  if(!S.flags.u2)return{p:P(24,4.5),l:'OSSUARY'};
  if(!S.flags.bone)return{p:P(35.5,15),l:'BONE GATE · BRYNJA'};
  if(!S.flags.seal1)return{p:P(35.5,20),l:'FROZEN SEAL'};
  if(!S.flags.seal2)return{p:P(29,24.5),l:'FROZEN SEAL'};
  if(!S.flags.keeper){const k=S.keeper&&!S.keeper.dead?S.keeper:null;return k?{p:[k.x,k.y],l:'THE HOLLOW KEEPER'}:{p:P(17,29),l:'THE VAULT'}}
  if(!S.flags.relit)return{p:S.rootsP,l:'RELIGHT THE DAWNFIRE'};
  return null};
 S.sideTargets=()=>{const out=[],Q=S.Q;if(S.map!=='village')return out;const L=lead();
  if(Q.round&&!Q.round.done){if(Q.round.step===0){let b=null,bd=1e9;for(const s of sconces)if(s.round&&!s.lit){const [x,y]=TT(s.t),d=L?Math.hypot(x-L.x,y-L.y):0;if(d<bd){bd=d;b=s}}if(b)out.push({p:TT(b.t),l:'LANTERN'})}else out.push({p:NP('wenna'),l:'WENNA'})}
  if(Q.iron&&!Q.iron.done)out.push(Q.iron.step===0?{p:TT(S.boulderT),l:'QUARRY · KORRIN'}:Q.iron.step===1?{p:TT(S.oreT),l:'IRON ORE'}:{p:NP('brann'),l:'BRANN'});
  if(Q.aurel&&!Q.aurel.done)out.push(Q.aurel.step===0?{p:TT(S.thicketT),l:'ROOTS · ELOWEN'}:{p:NP('osric'),l:'BROTHER OSRIC'});
  return out.filter(t=>t.p)};
 // ! has something for you, ? is waiting for something you carry
 S.mark=n=>{const st=S.state,Q=S.Q,f=st==='free';
  if(n.k==='greaves')return st==='arrive'?'!':'';
  if(n.k==='hale')return st==='toGate'?'!':'';
  if(n.k==='maren')return st==='toHill'||f?'!':'';
  if(n.k==='wenna')return f&&!Q.round?'!':Q.round&&!Q.round.done&&Q.round.step===1?'?':'';
  if(n.k==='brann')return f&&!Q.iron?'!':Q.iron&&!Q.iron.done&&Q.iron.step===2&&S.ore?'?':'';
  if(n.k==='osric')return f&&!Q.aurel?'!':Q.aurel&&!Q.aurel.done&&Q.aurel.step===1&&S.medallion?'?':'';
  return''};
 const scr=(x,y,h,cx,cy)=>{if(V3.proj){const e=V3.eye;if(!e)return null;if((x-e[0])*Math.sin(V3.yaw)-(y-e[2])*Math.cos(V3.yaw)<=4)return null;return V3.proj(x,y,h)}const q=SP(x,y,cx,cy);return[q[0],q[1]-h*.8]};
 const lbl=(t,x,y,col,sz=7)=>{ctx.font=sz+'px "Press Start 2P",monospace';ctx.textAlign='center';const w=ctx.measureText(t).width;x=clamp(x,w/2+4,VW-w/2-4);ctx.fillStyle='#000c';ctx.fillRect(x-w/2-3,y-sz-2,w+6,sz+5);ctx.fillStyle=col;ctx.fillText(t,x,y)};
 const pin=(x,y,col,label)=>{const b=Math.sin(frame/7)*3;ctx.fillStyle='#000';ctx.beginPath();ctx.moveTo(x-8,y-17+b);ctx.lineTo(x+8,y-17+b);ctx.lineTo(x,y-4+b);ctx.closePath();ctx.fill();
  ctx.fillStyle=col;ctx.beginPath();ctx.moveTo(x-6,y-16+b);ctx.lineTo(x+6,y-16+b);ctx.lineTo(x,y-6+b);ctx.closePath();ctx.fill();if(label)lbl(label,x,y-21+b,col,6)};
 const bigArrow=(tx,ty,col,label)=>{const mx=VW/2,my=VH/2;let dx=tx-mx,dy=ty-my;const m=Math.hypot(dx,dy)||1;dx/=m;dy/=m;
  const k=Math.min((VW/2-22)/Math.abs(dx||1e-6),(VH/2-24)/Math.abs(dy||1e-6)),ax=mx+dx*k,ay=my+dy*k,a=Math.atan2(dy,dx),pu=1+.16*Math.sin(frame/5);
  ctx.save();ctx.translate(ax,ay);ctx.rotate(a);ctx.scale(pu,pu);ctx.fillStyle='#000';ctx.beginPath();ctx.moveTo(14,0);ctx.lineTo(-9,-12);ctx.lineTo(-4,0);ctx.lineTo(-9,12);ctx.closePath();ctx.fill();
  ctx.fillStyle=col;ctx.beginPath();ctx.moveTo(11,0);ctx.lineTo(-7,-9);ctx.lineTo(-2.5,0);ctx.lineTo(-7,9);ctx.closePath();ctx.fill();ctx.restore();
  if(label)lbl(label,ax-dx*34,clamp(ay-dy*26+3,14,VH-6),col,6)};
 // which way a world point lies, as a far-off screen point for the edge arrows
 const dirPt=(x,y,cx,cy)=>{if(V3.proj){const fx=V3.fol?V3.fol.x:V3.fx,fz=V3.fol?V3.fol.y:V3.fz;const a=wrapA(Math.atan2(x-fx,-(y-fz))-V3.yaw);return[VW/2+Math.sin(a)*4000,VH/2-Math.cos(a)*4000]}return SP(x,y,cx,cy)};
 S.guide=(cx,cy)=>{if(S.dlg||S.ended||!S.on)return;ctx.save();try{ctx.globalAlpha=1;
  if(S.map==='village'&&!V3.proj){const q=SP(14*T,10*T,cx,cy),f=S.flags.relit?1:.5,r=(5+Math.sin(frame/4))*f;ctx.fillStyle='rgba(255,140,40,.35)';ctx.beginPath();ctx.arc(q[0],q[1],r*2.2,0,7);ctx.fill();ctx.fillStyle='#ffb040';ctx.beginPath();ctx.arc(q[0],q[1],r,0,7);ctx.fill();ctx.fillStyle='#fff0a0';ctx.beginPath();ctx.arc(q[0],q[1],r*.45,0,7);ctx.fill()}
  const L=lead();
  if(S.map==='village')for(const n of S.npcs){if(n.hidden)continue;const mk=S.mark(n),close=L&&Math.hypot(L.x-n.x,L.y-n.y)<90;if(!mk&&!close)continue;const q=scr(n.x,n.y,V3.proj?23:14,cx,cy);if(!q||q[0]<0||q[0]>VW||q[1]<0||q[1]>VH)continue;
   if(close)lbl(n.name,q[0],q[1],'#ffe9b0',6);
   if(mk){const b=Math.sin(frame/8)*2,y=q[1]-(close?13:2)+b;ctx.font='12px "Press Start 2P",monospace';ctx.textAlign='center';ctx.fillStyle='#000';ctx.fillText(mk,q[0]+1,y+1);ctx.fillStyle=mk==='!'?'#ffd23b':'#7ef0ff';ctx.fillText(mk,q[0],y)}}
  const show=(t,col,big)=>{if(!t||!t.p)return;const [x,y]=t.p,person=!!t.p[2];if(L&&Math.hypot(L.x-x,L.y-y)<(person?34:22))return;const q=scr(x,y,person?23:8,cx,cy);
   if(q&&q[0]>12&&q[0]<VW-12&&q[1]>30&&q[1]<VH-12){if(!(person&&S.map==='village'&&big))pin(q[0],q[1]-(person?16:0),col,big?t.l:'');return}
   const d=dirPt(x,y,cx,cy);if(big)bigArrow(d[0],d[1],col,t.l);else edgeArrow(d[0],d[1],col,t.l)};
  for(const t of S.sideTargets())show(t,'#7ef0ff',false);
  show(S.target(),'#ffd23b',true)}catch(e){}ctx.restore()};
 S.mapMark=(c,ox,oy,sc,cs)=>{try{const pu=.5+.5*Math.sin(frame/6),r=Math.max(5,cs*1.4),font=s=>c.font=s+'px "Press Start 2P",monospace';
  const ring=(x,y,col,l,big)=>{const X=ox+x*sc,Y=oy+y*sc;c.strokeStyle=col;c.lineWidth=big?2:1.5;c.globalAlpha=.55+.45*pu;c.beginPath();c.arc(X,Y,r*(big?1.2:.9)+pu*r*.5,0,7);c.stroke();c.globalAlpha=1;
   if(big){c.fillStyle=col;c.beginPath();for(let i=0;i<10;i++){const a=i*Math.PI/5-Math.PI/2,rr=i%2?r*.36:r*.85;c.lineTo(X+Math.cos(a)*rr,Y+Math.sin(a)*rr)}c.closePath();c.fill();c.strokeStyle='#000';c.lineWidth=.8;c.stroke()}
   if(l){const fs=Math.max(6,Math.round(cs*.85));font(fs);c.textAlign='center';const w=c.measureText(l).width;c.fillStyle='#000c';c.fillRect(X-w/2-2,Y-r*2.1-fs-1,w+4,fs+4);c.fillStyle=col;c.fillText(l,X,Y-r*2.1+1)}};
  if(S.map==='village')for(const n of S.npcs){if(n.hidden)continue;const mk=S.mark(n),X=ox+n.x*sc,Y=oy+n.y*sc;c.fillStyle='#ffe9b0';c.fillRect(X-1.5,Y-1.5,3,3);
   if(mk){const fs=Math.max(8,Math.round(cs*1.3));font(fs);c.textAlign='center';c.fillStyle='#000';c.fillText(mk,X+1,Y-3);c.fillStyle=mk==='!'?'#ffd23b':'#7ef0ff';c.fillText(mk,X,Y-4)}}
  for(const t of S.sideTargets())ring(t.p[0],t.p[1],'#7ef0ff',t.l,false);
  const m=S.target();if(m&&m.p)ring(m.p[0],m.p[1],'#ffd23b',m.l,true);
  const o=objective();if(o){const fs=Math.max(6,Math.round(cs*.95)),mw=MW*T*sc,mh=MH*T*sc;font(fs);c.textAlign='center';const w=Math.min(mw,c.measureText(o).width+12);c.fillStyle='#000d';c.fillRect(ox+mw/2-w/2,oy+mh-fs-9,w,fs+9);c.fillStyle='#ffd23b';c.fillText(o,ox+mw/2,oy+mh-6,mw-12)}
 }catch(e){}};
 // the objective box: the main goal, any side quests under way, and a nudge when villagers have work
 const esc=t=>String(t).replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
 let objHtml='',objLast='';
 S.objUI=()=>{const main=objective(),sides=Object.values(S.Q).filter(q=>q.type==='side'&&!q.done).map(q=>q.steps[q.step]);
  let h=main?`<div class="m">${esc(main)}</div>`:'';for(const s of sides)h+=`<div class="s">${esc(s)}</div>`;
  if(S.state==='free'&&S.map==='village'&&S.npcs.some(n=>n.k!=='maren'&&S.mark(n)==='!'))h+=`<div class="h">Optional: villagers marked ! have work for you</div>`;
  if(h!==objHtml){objHtml=h;$s('stObj').innerHTML=h}
  if(main&&main!==objLast){objLast=main;S.voice('Narrator','New objective. '+main,false)}};

 // ---------- voices: every line is spoken, each character with their own voice ----------
 const VO={Narrator:['m',.82,.9],'Old Maren':['f',.8,.85],'Mother Greaves':['f',1.05,.95],'Captain Hale':['m',.72,1],Wenna:['f',1.35,1.05],'Brann Coldhand':['m',.55,.88],'Brother Osric':['m',1,.92],
  Korrin:['m',.62,.95],Brynja:['f',.92,.98],Aldous:['m',1.12,1.02],Elowen:['f',1.22,.95],'The Hollow Keeper':['m',.3,.78],'The Lich-Father':['m',.25,.72]};
 const FEM=/female|zira|samantha|victoria|karen|moira|tessa|fiona|susan|hazel|libby|sonia|serena|kate|allison|ava|joanna|salli|kimberly|emma|amy|aria|jenny|michelle|natasha|clara|catherine|martha|nicky|veena|maisie|abbi|bella|hollie|olivia/i,
  MAL=/\bmale\b|david|daniel|alex|george|ryan|thomas|arthur|oliver|fred|mark|guy|james|brian|matthew|joey|justin|christopher|eric|roger|william|liam|aaron|rishi|gordon|lee|alfie|elliot|ethan|noah|oscar|ralph|reed|rocko|grandpa/i;
 S.voice=(who,text,cut=true)=>{try{if(muted||!text)return;const base=String(who).replace(/\s*\(.*\)\s*$/,'');const v=VO[base]||VO.Narrator,say=String(text).replace(/^\((.*)\)$/,'$1').replace(/\n+/g,'. ');
  if('speechSynthesis' in window&&voiceMode!=='__arcade'){const all=speechSynthesis.getVoices().filter(x=>/^en/i.test(x.lang));
   if(all.length){const g=v[0]==='f'?FEM:MAL,bad=v[0]==='f'?/\bmale\b/i:/female/i,pool=all.filter(x=>g.test(x.name)&&!bad.test(x.name)).sort((a,b)=>/GB/i.test(b.lang)-/GB/i.test(a.lang));
    const P=pool.length?pool:all,k=Math.max(0,Object.keys(VO).indexOf(base)),pick=P[k%P.length];
    if(cut)speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(say);u.voice=pick;u.lang=pick.lang;u.pitch=v[1];u.rate=v[2];u.volume=1;speechSynthesis.speak(u);return}}
  if(typeof ttsSentence==='function')ttsSentence(say,cut?3:1)}catch(e){}};
 try{speechSynthesis.getVoices()}catch(e){}

 // ---------- controller: Y talks and uses, A or Y moves the conversation on, up and down pick an answer ----------
 // the controller. Talk/use (Y unless remapped in the controls menu) speaks to people and uses things, and moves a
 // conversation on, as does A. Up/down on the stick or d-pad picks an answer, A or Talk chooses it, B also closes the journal.
 // Story journal is its own control (set it in the controls menu) and is also in the pause menu.
 let pp={};const padNow=()=>{const r={a:false,y:false,b:false,j:false,up:false,dn:false};for(let q=0;q<4;q++){const d=pads[q];if(!d)continue;
   r.a=r.a||!!d.fire;r.y=r.y||!!(d.talk!==undefined?d.talk:d.wsw);r.b=r.b||!!d.dg;r.j=r.j||!!d.journal;r.up=r.up||d.dy<-.55||!!d.zin||!!(d.dp&&d.dp[2]);r.dn=r.dn||d.dy>.55||!!d.zout||!!(d.dp&&d.dp[3])}return r};
 S.hlCh=()=>{[...$s('stCh').children].forEach((b,k)=>{const on=k===S.chSel;b.style.borderColor=on?'#ffd23b':'';b.style.background=on?'#5a3e14':''})};
 S.pad=()=>{const r=padNow(),pv=pp,e=k=>r[k]&&!pv[k];pp=r;
  if(S.dlg){const L=S.dlg.lines[S.dlg.i];
   if(L.choices){const n=L.choices.length;if(e('up')){S.chSel=(S.chSel+n-1)%n;S.hlCh();tone(660,.04,'square',.03)}if(e('dn')){S.chSel=(S.chSel+1)%n;S.hlCh();tone(660,.04,'square',.03)}if(e('a')||e('y'))next(S.chSel)}
   else if(e('a')||e('y'))next();
   if(r.a)S.supA=1;if(r.y)S.supY=1;if(r.b)S.supB=1}
  else if(!$s('stLog').hidden){if(e('a')||e('b')||e('j'))S.toggleLog();else if(e('y')&&S.eat)S.eat();S.supA=r.a?1:0;if(r.y)S.supY=1;if(r.b)S.supB=1}
  else if(state==='play'){if(e('j')){S.toggleLog();S.supA=r.a?1:0}else if(e('y')){const u=usable();if(u){S.supY=1;u.go()}}}
  if(!r.a)S.supA=0;if(!r.y)S.supY=0;if(!r.b)S.supB=0;
  for(let q=0;q<4;q++){const d=pads[q];if(!d)continue;if(S.supA)d.fire=false;if(S.supY){d.wsw=false;d.talk=false}if(S.supB)d.dg=false}};
 // the intro cards also move on with A
 {let cp=false;const cardPad=()=>{requestAnimationFrame(cardPad);if(S.on&&!S.ended)return;const a=pads.some(d=>d&&d.fire);if(a&&!cp&&!$s('stCard').hidden)cardGo();cp=a};requestAnimationFrame(cardPad)}

 // ---------- the village in 3D: proper houses over the wall blocks, the Dawnfire Tower, and a sky ----------
 S.outdoor=()=>S.map==='village';
 // outdoors the camera tilts a little lower than in the crypts, so a strip of sky shows above the rooftops
 {const cam0=g3cam;g3cam=function(){const c=cam0();if(STORY.on&&STORY.outdoor()){c.pitch=clamp(c.fov/2-7*Math.PI/180,12*Math.PI/180,c.pitch);c.far*=1.5}return c}}
 const HOUSES=[[10,22,15,24,'inn'],[26,9,28,10,'forge'],[26,14,30,16,'chapel'],[15,30,16,31],[8,15,9,16],[31,24,32,25],[23,27,24,28],[7,27,8,28],[28,30,29,31],[17,15,18,16]];
 const ROOFC=['#8a3a2a','#9a7a3a','#7a4a2a','#a0763c','#6a3426','#8a6a3a','#7a3a30'];
 const roofOf=(h,i)=>h[4]==='chapel'?'#4a5464':h[4]==='inn'?'#7a3a26':h[4]==='forge'?'#3e3a40':ROOFC[i%ROOFC.length];
 const yUp=()=>{const k=mkModel(),sw=a=>[a[0],a[2],a[1]];return{M:k.M,B:(x,y,z,rx,ry,rz,c,em)=>k.B(x,z,y,rx,rz,ry,c,em),E:(x,y,z,rx,ry,rz,c,em)=>k.E(x,z,y,rx,rz,ry,c,em),PS:(pts,th,c,em)=>k.M.push(partS(pts.map(sw),th,c,em)),F:(a,b,r0,r1,c,em)=>k.M.push(partF(sw(a),sw(b),r0,r1,c,em))}};
 // scale: a hero stands about 20 units tall, so a storey is 23, a door 23 high and 12 wide
 const houseModel=(w,d,kind,rc,n)=>{const {M,B,E,PS,F}=yUp();
  const hx=w/2,hz=d/2,SH=23,H=kind==='chapel'?40:n*SH+1,rh=Math.min(24,d*.68),o=3,pl=kind==='forge'?'#9a8e7a':'#dccfb0',tb='#4a3018',gl=kind==='chapel'?'#8ac0ff':'#ffcf70';
  B(0,H/2,hz+.25,hx,H/2,.3,pl);B(0,H/2,-hz-.25,hx,H/2,.3,pl);B(hx+.25,H/2,0,.3,H/2,hz,pl);B(-hx-.25,H/2,0,.3,H/2,hz,pl);
  B(0,1.5,hz+.5,hx+.6,1.5,.5,'#6a6050');B(0,1.5,-hz-.5,hx+.6,1.5,.5,'#6a6050');B(hx+.5,1.5,0,.5,1.5,hz+.6,'#6a6050');B(-hx-.5,1.5,0,.5,1.5,hz+.6,'#6a6050');
  const lv=kind==='chapel'?[H-.7]:[...Array(n).keys()].map(k=>(k+1)*SH);
  for(const s of [1,-1]){for(const y of [3.4,...lv]){B(0,y,s*(hz+.6),hx+.7,.8,.4,tb);B(s*(hx+.6),y,0,.4,.8,hz+.7,tb)}
   const nx=Math.max(1,Math.round(w/14)),nz=Math.max(1,Math.round(d/14));for(let k=0;k<=nx;k++)B(-hx+w*k/nx,H/2,s*(hz+.6),.7,H/2,.4,tb);for(let k=0;k<=nz;k++)B(s*(hx+.6),H/2,-hz+d*k/nz,.4,H/2,.7,tb);
   const floors=kind==='chapel'?[]:[...Array(n).keys()];
   for(const f of floors)for(let k=0;k<nx;k++){const x=-hx+w*(k+.5)/nx,y=f*SH+13;if(f===0&&s>0&&Math.abs(x)<10)continue;B(x,y,s*(hz+.75),2.8,3.6,.3,gl,1);B(x,y-4.1,s*(hz+1),3.4,.5,.4,tb);B(x,y,s*(hz+.95),.35,3.6,.3,tb)}}
  B(0,11.5,hz+.9,6,11.5,.45,'#5a3418');B(0,23.4,hz+1.1,7,.9,.5,tb);E(3.6,11,hz+1.5,.7,.7,.7,'#d8b050');
  PS([[-hx-o,H-.5,hz+o],[hx+o,H-.5,hz+o],[hx+o,H+rh,0],[-hx-o,H+rh,0]],1,rc);PS([[-hx-o,H-.5,-hz-o],[hx+o,H-.5,-hz-o],[hx+o,H+rh,0],[-hx-o,H+rh,0]],1,rc);
  for(const s of [1,-1])PS([[s*hx,H,hz],[s*hx,H,-hz],[s*hx,H+rh-.6,0]],.5,pl);
  F([-hx-o,H+rh+.5,0],[hx+o,H+rh+.5,0],1.1,1.1,'#3a2414');
  if(kind==='chapel'){const sx=-hx+8;B(sx,H+rh+9,0,6,12,6,pl);F([sx,H+rh+20,0],[sx,H+rh+48,0],7.5,.4,rc);B(sx,H+rh+10,6.3,2,4,.3,'#ffcf70',1);
   E(0,22,hz+.9,6,11,.4,'#6aa8ff',1);E(0,22,hz+1.1,3.4,6.6,.4,'#ffb070',1);for(const x of [-hx*.6,hx*.6])if(Math.abs(x)>9)E(x,24,hz+.9,2.4,8,.4,'#6aa8ff',1)}
  else{const big=kind==='forge',cx=big?hx*.45:hx*.55;B(cx,H+rh*.6+6,-hz*.3,big?4.5:3,rh*.4+6,big?4.5:3,'#6a5a4a');if(big)E(cx,H+rh+12,-hz*.3,3,1.5,3,'#ff7a28',1)}
  if(kind==='inn'){const sx=hx*.55;F([sx,28,hz+.8],[sx,28,hz+9],.6,.6,tb);B(sx,23.5,hz+8.5,6,4,.5,'#a87a3a');B(sx,23.5,hz+9.05,4.6,2.6,.2,'#ffd070',1)}
  if(kind==='forge'){B(-hx*.45,9,hz+.95,6,6,.3,'#ff6a20',1);B(-hx*.45,15.5,hz+1.1,7,.8,.5,tb)}
  return M};
 // the Dawnfire Tower: a square stone plinth (the wall block) under a round tower about six heroes tall
 const towerModel=(lv,fr)=>{const {M,B,E,F}=yUp(),st='#8e8574',dk='#5a5248',TOP=122;
  B(0,12,16.4,6,12,.5,'#3a2414');B(0,24.6,16.6,7.5,1,.6,dk);
  F([0,22,0],[0,TOP,0],14,12,st);for(const y of [24,58,92,TOP-2])F([0,y-1.5,0],[0,y+1.5,0],15-y*.02,15-y*.02,dk);
  F([0,TOP,0],[0,TOP+4,0],16.5,16.5,dk);for(let k=0;k<10;k++){const a=k/10*Math.PI*2;B(Math.cos(a)*15,TOP+8,Math.sin(a)*15,2.6,4,2.6,st)}
  for(const [y,a] of [[40,.3],[54,2.4],[72,4.4],[86,1.3],[104,3.3],[64,5.3]])B(Math.cos(a)*13,y,Math.sin(a)*13,2,4,2,'#ffc860',1);
  F([0,TOP+4,0],[0,TOP+9,0],5.5,8,'#3a3430');
  const f=(lv?1:.42)*(fr?1.08:.94);E(0,TOP+12+4*f,0,6*f,9.5*f,6*f,'#ff8a2a',1);E(0,TOP+13+5*f,0,3.4*f,6.8*f,3.4*f,'#ffe070',1);if(lv)E(0,TOP+10,0,9,2.8,9,'#ff6a20',1);
  return M};
 const solidOf=(x0,y0,x1,y1)=>{let a=1;for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)a=Math.min(a,wallSolid(idx(x,y)));return a};
 S.models=(add,inR)=>{try{if(!S.outdoor())return;
  HOUSES.forEach((h,i)=>{const [x0,y0,x1,y1,k]=h,w=(x1-x0+1)*T,d=(y1-y0+1)*T,X=(x0+x1+1)*T/2,Z=(y0+y1+1)*T/2;if(!inR(X,Z,Math.max(w,d)/2+50))return;const a=solidOf(x0,y0,x1,y1);if(a<.06)return;
   const rot=d>w,rc=roofOf(h,i);const fl=k==='inn'?2:k?1:(i%2?2:1);add('hs:'+i+'h',()=>rot?houseModel(d,w,k,rc,fl):houseModel(w,d,k,rc,fl),X,Z,{f:rot?[1,0]:[0,1],a})});
  const X=14*T,Z=10*T;if(inR(X,Z,90)){const a=solidOf(13,9,14,10);if(a>=.06){const lv=S.flags.relit?1:0,fr=(frame>>3)&1;add('tw:'+lv+fr+'t',()=>towerModel(lv,fr),X,Z,{f:[0,1],a})}}
 }catch(e){}};
 // roofs in the flat view
 S.paint2D=()=>{if(S.map!=='village')return;const g=mg;g.save();
  HOUSES.forEach((h,i)=>{const [x0,y0,x1,y1]=h,X=x0*T,Y=y0*T,W=(x1-x0+1)*T,H=(y1-y0+1)*T,hor=W>=H;g.fillStyle='#1a120a';g.fillRect(X,Y,W,H);g.fillStyle=roofOf(h,i);g.fillRect(X+1,Y+1,W-2,H-2);
   g.fillStyle='rgba(0,0,0,.3)';if(hor)g.fillRect(X+1,Y+H/2,W-2,H/2-1);else g.fillRect(X+W/2,Y+1,W/2-1,H-2);
   g.strokeStyle='rgba(0,0,0,.3)';g.lineWidth=1;for(let k=4;k<(hor?H:W);k+=4){g.beginPath();if(hor){g.moveTo(X+1,Y+k+.5);g.lineTo(X+W-1,Y+k+.5)}else{g.moveTo(X+k+.5,Y+1);g.lineTo(X+k+.5,Y+H-1)}g.stroke()}
   g.fillStyle='#2a1a10';if(hor)g.fillRect(X,Y+H/2-1,W,2);else g.fillRect(X+W/2-1,Y,2,H);g.fillStyle='#5a4a3a';g.fillRect(X+W*.7,Y+H*.2,4,4)});
  const cx=14*T,cy=10*T;g.fillStyle='#2a2620';g.beginPath();g.arc(cx,cy,15.5,0,7);g.fill();g.fillStyle='#8e8574';g.beginPath();g.arc(cx,cy,13.5,0,7);g.fill();
  for(let i=0;i<10;i++){const a=i/10*Math.PI*2;g.fillStyle='#5a5248';g.fillRect(cx+Math.cos(a)*12-1.5,cy+Math.sin(a)*12-1.5,3,3)}g.fillStyle='#3a3430';g.beginPath();g.arc(cx,cy,6,0,7);g.fill();g.restore()};
 // the sky: drawn as bands behind everything else in the 3D frame
 const STARS=[];for(let i=0;i<120;i++){const u=Math.abs(Math.sin(i*12.9898)*43758.5453)%1,v=Math.abs(Math.sin(i*78.233)*12543.13)%1;STARS.push([u*Math.PI*2,.05+v*v*1.25,i%9===0?2:1])}
 const hex=c=>[parseInt(c.slice(1,3),16)/255,parseInt(c.slice(3,5),16)/255,parseInt(c.slice(5,7),16)/255],mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
 S.sky=gl=>{try{if(!S.outdoor()||VS.on||!V3.proj||!V3.eye)return;const W=glc.width,H=glc.height,ky=H/VH,kx=W/VW,e=V3.eye,yw=V3.yaw,fx=Math.sin(yw),fz=-Math.cos(yw),dawn=!!S.flags.relit;
  const top=hex(dawn?'#1e2c5c':'#02030a'),mid=hex(dawn?'#7a5a86':'#0b1030'),hor=hex(dawn?'#f4a868':'#28324f'),gnd=mix(hex(dawn?'#f4a868':'#28324f'),[0,0,0],.62);
  const hp=V3.proj(e[0]+fx*1e5,e[2]+fz*1e5,e[1]);let hy=hp&&isFinite(hp[1])?hp[1]:-1;
  gl.enable(gl.SCISSOR_TEST);const rect=(x0,y0,x1,y1,c)=>{const a=Math.max(0,Math.round(y0*ky)),b=Math.min(H,Math.round(y1*ky)),l=Math.max(0,Math.round(x0*kx)),r=Math.min(W,Math.round(x1*kx));if(b<=a||r<=l)return;gl.scissor(l,H-b,r-l,b-a);gl.clearColor(c[0],c[1],c[2],1);gl.clear(gl.COLOR_BUFFER_BIT)};
  rect(0,Math.max(0,hy),VW,VH,gnd);
  if(hy>0){const step=VH/48;for(let y1=hy;y1>0;y1-=step){const t=clamp((hy-y1)/(VH*.85),0,1);rect(0,y1-step,VW,y1,t<.22?mix(hor,mid,t/.22):mix(mid,top,(t-.22)/.78))}
   const P=(az,el,R)=>{const d=[Math.cos(el)*Math.sin(az),Math.sin(el),-Math.cos(el)*Math.cos(az)];if(d[0]*fx+d[2]*fz<.15)return null;const q=V3.proj(e[0]+d[0]*R,e[2]+d[2]*R,e[1]+d[1]*R);return q&&isFinite(q[0])&&q[1]<hy?q:null};
   STARS.forEach((s,i)=>{if(dawn&&s[1]<.7)return;const q=P(s[0],s[1],9000);if(!q)return;const b=(dawn?.45:.75)+.25*Math.sin(frame*.05+i*1.7),z=s[2]*.55;rect(q[0]-z,q[1]-z,q[0]+z,q[1]+z,[b,b,b*1.05])});
   const disc=(q,R,c)=>{for(let y=-R;y<=R;y+=.5){const w=Math.sqrt(Math.max(0,R*R-y*y));rect(q[0]-w,q[1]+y,q[0]+w,q[1]+y+.5,c)}};
   if(!dawn){const q=P(2.3,.55,9000);if(q){disc(q,9,[.3,.3,.34]);disc(q,7.5,[.9,.88,.8]);disc([q[0]-2.5,q[1]-1.5],1.6,[.72,.7,.64]);disc([q[0]+2,q[1]+2.5],1.2,[.72,.7,.64])}}
   else{const q=P(Math.PI/2,.05,9000);if(q){disc(q,22,[.98,.72,.45]);disc(q,13,[1,.86,.6]);disc(q,8,[1,.96,.8])}}}
  gl.clearColor(0,0,0,1);g3vp(gl)}catch(e){try{g3vp(gl)}catch(_){}}};

 window.__story={S,usable,talk,next,get G(){return{items,players,mons,pads,padTo}},get lead(){return lead()}};
}
