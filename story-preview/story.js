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
 const NPCDEF={maren:['Old Maren',15.6,28.9,'#e8e0c8'],greaves:['Mother Greaves',13.5,28.9,'#e0a060'],hale:['Captain Hale',32.5,20,'#a8b0c8'],wenna:['Wenna',32.2,17.5,'#ffc070'],brann:['Brann Coldhand',29.6,11.6,'#c08060'],osric:['Brother Osric',26.5,21,'#e8e8f0']};
 S.npc=k=>S.npcs.find(n=>n.k===k);
 const mkNpc=(k,id)=>{const d=NPCDEF[k],p=TC(d[1],d[2]);return{k,name:d[0],col:d[3],t:'npc_'+k,lvl:2,x:p[0],y:p[1],fx:0,fy:1,mv:false,dead:false,flash:0,inv:false,id:3900+id,hp:1,maxhp:1,seen:0,map:'village',hidden:false}};
 S.npcs=Object.keys(NPCDEF).map(mkNpc);S.npc('maren').hidden=true;

 // ---------- maps ----------
 const fill=(x0,y0,x1,y1,v,ro)=>{for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){if(x<1||y<1||x>=MW-1||y>=MH-1)continue;tiles[idx(x,y)]=v;if(ro!==undefined)roomOf[idx(x,y)]=ro}};
 const begin=()=>{tilesVer++;partyXKey=false;dark=new Uint8Array(MW*MH);sconces=[];gore=[];tiles=new Uint8Array(MW*MH).fill(1);roomOf=new Int16Array(MW*MH).fill(-1);gmap=new Uint8Array(MW*MH);
  items=new Map();gens=[];mons=[];shots=[];parts=[];LINKS={};traps=[];deathWarned=false;EXR=null};
 const wallLamps=(x0,y0,x1,y1)=>{const c=[];for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const t=idx(x,y);if(tiles[t]===1&&tiles[t+MW]===0)c.push(t)}return c};
 S.genVillage=()=>{begin();STY={k:'village',theme:S.flags.relit?{...STHEME.village,amb:.26}:STHEME.village};theme=STY.theme;
  for(let y=1;y<MH-1;y++)for(let x=1;x<MW-1;x++){const v=((x-21)/15.5)**2+((y-20)/17)**2;if(v<1){tiles[idx(x,y)]=0;roomOf[idx(x,y)]=0}}
  fill(33,19,39,20,0,0);fill(38,5,46,24,0,1);fill(42,24,43,28,0,1);fill(38,28,46,37,0,2);fill(41,32,45,37,1);fill(42,33,44,36,0,2);
  fill(1,13,4,27,0,3);fill(4,20,7,20,0,3);
  fill(20,1,22,3,0,0);
  if(!S.flags.northOpen)fill(20,3,22,3,6);
  for(let y=6;y<=13;y++)for(let x=10;x<=18;x++)if((x+.5-14)**2+(y+.5-10)**2<=9.2)fill(x,y,x,y,1);
  for(const [x0,y0,x1,y1] of [[34,17,34,17],[34,22,34,22],[31,22,31,22],[31,16,31,16],[37,9,37,9],[40,12,40,12],[44,14,44,14],[39,18,39,18],[45,8,45,8],[41,21,41,21]])fill(x0,y0,x1,y1,1);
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
  startRoom={x:20,y:33,w:3,h:2,cx:21,cy:34};exitIdx=-MW*400;renderMap();drawTraps()};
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
 S.gen=()=>{S.map==='under'?S.genUnder():S.map==='inside'?S.genInside():S.map==='region'?S.genRegion():S.genVillage();if(S.afterGen){S.afterGen();renderMap()}if(S.afterMap)S.afterMap()};
 S.go=(map,tx,ty,grp)=>{if(items)S.keepItems[S.map==='inside'?'inside:'+S.inGrp:S.map==='region'?'r:'+S.rgn[0]+','+S.rgn[1]:S.map]=[...items];S.tip('',1);S.map=map;if(grp){if(map==='region')S.rgn=grp;else S.inGrp=grp}genLevel(level);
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
 #story #stLog h2{font-size:11px;color:#ffd23b;margin:0 0 10px}#story #stLog .q{margin-bottom:10px}#story #stLog button{font:inherit;font-size:9px;background:#5a3e14;color:#ffd23b;border:2px solid #ffd23b;padding:4px 8px;margin:4px 6px 4px 0;cursor:pointer}#story #stLog .d{color:#8a8070}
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
  $s('stTxt').textContent=L.text;if(S.voice&&!S.dlgQuiet)S.voice(L.who,L.text);S.chSel=0;const ch=$s('stCh');ch.innerHTML='';$s('stMore').hidden=false;{const pad=pads.some(Boolean),tch=document.body.classList.contains('touch');$s('stMore').textContent=L.choices?(pad?'Up/down to choose · A to pick':tch?'Tap an answer':'Press 1-'+L.choices.length+' or click'):(pad?'A / Y ▶':tch?'Tap ▶':'Space / R ▶')}
  if(L.choices)L.choices.forEach((c,k)=>{const b=document.createElement('button');b.type='button';b.textContent=(k+1)+'. '+c;b.onclick=e=>{e.stopPropagation();next(k)};ch.append(b)});if(L.choices&&S.hlCh)S.hlCh()};
 const next=c=>{const D=S.dlg;if(!D)return;const L=D.lines[D.i];if(L.choices){if(c==null)return;L.on&&L.on(c)}D.i++;
  if(D.i>=D.lines.length){S.dlg=S.queue.shift()||null;showLine();D.done&&D.done()}else showLine()};
 $s('stDlg').addEventListener('pointerdown',e=>{e.stopPropagation();if(!S.dlg)return;if(!S.dlg.lines[S.dlg.i].choices)next()});
 S.dlgNext=quiet=>{if(quiet)S.dlgQuiet=1;try{next()}finally{S.dlgQuiet=0}};
 // quests
 const quest=(id,title,type,steps)=>{S.Q[id]={id,title,type,steps,step:0,done:false};say('New quest: '+title,2,false)};
 const qstep=(id,n)=>{const q=S.Q[id];if(!q)return;q.step=n;if(n>=q.steps.length&&!q.done){q.done=true;say('Quest complete: '+q.title,2,false);jingle(['C5','E5','G5','C6'],.07)}};
 const objective=()=>{const pri=['kingdom','road'].map(k=>S.Q[k]).find(q=>q&&!q.done);const m=pri||Object.values(S.Q).find(q=>q.type==='main'&&!q.done);if(!m)return'';return S.objFix?S.objFix(m):m.steps[m.step]};
 const drawLog=()=>{let h='<h2>JOURNAL</h2>';for(const q of Object.values(S.Q)){h+=`<div class="q${q.done?' d':''}">${q.type==='main'?'MAIN':'SIDE'} · ${q.title}${q.done?' (DONE)':''}<br>`;q.steps.forEach((s,i)=>{if(i<=q.step&&!(q.done&&i>=q.steps.length))h+=`${i<q.step||q.done?'✓':'›'} ${s}<br>`});h+='</div>'}
  h+='<h2>THE FELLOWSHIP</h2>'+S.NAMES.map((n,i)=>`<span style="color:${HEROES[i].col}">${S.FULL[i]}</span> · ${S.CLS[i]} · ${S.SKILL[i]}`).join('<br>');
  h+=`<h2>LARDER</h2>${S.larder||0} caught game. ${S.larder?'<button id="stEat" type="button">Eat one (E / Y)</button> Heals the whole party.':'Hunt rabbits, birds, frogs and rats: they are quick and wary. Creep up slowly, or use arrows and spells.'}`;
  h+='<br><br>Keyboard: R talk/use · Tab switch hero · J journal. Controller: Y talk/use · A next · up/down choose · B close. Touch: TALK and LOG.';$s('stLog').innerHTML=h};
 S.toggleLog=()=>{const L=$s('stLog');L.hidden=!L.hidden;if(!L.hidden)drawLog()};

 // ---------- the cards: intro and ending ----------
 const INTRO=[['DARKBARROW','STORY MODE · ACT I · HEARTHVALE\n\nA playable preview of the Long Night,\nbuilt on the arcade engine.'],
  ['THE LONG NIGHT','On the night of the first frost the sun did not rise.\nAcross Aldermere the old beacons guttered, and where the dark lay longest, the graves began to open.\nIn Hearthvale, the last lit village in the south, an old woman sent four letters sealed with a sigil no one had used in a hundred years.'],
  ['KORRIN ASHMANE','The Barbarian came down from the Ironspine with an axe and a lie about an avalanche.\nThe letter named the Ashmane barrow. Someone knew the truth.'],
  ['BRYNJA STORMWARD','The Shieldmaiden walked the coast road from Saltmere, where her father\'s lighthouse had gone dark.\nThe letter called her "keeper\'s daughter".'],
  ['ALDOUS WREN','The Wizard came by cart from Kingsreach with a burned page hidden in his sleeve.\nThe letter said: bring what you found in the ledger.'],
  ['ELOWEN THORNWHISPER','The ranger slipped out of the Hollow Copse, an exile from the Whisperwood.\nThe letter promised the Dawnfire could heal her forest.']];
 S.INTRO=INTRO; let card=0;const showCard=()=>{$s('stCT').textContent=INTRO[card][0];$s('stCB').textContent=INTRO[card][1];$s('stGo').textContent=card===0?'Begin':'Continue';if(card>0&&S.voice)S.voice('Narrator',INTRO[card][0].replace(/^[A-Z ]+$/,t=>t.toLowerCase())+'. '+INTRO[card][1])};
 const cardGo=()=>{try{unlockAudio()}catch(e){}if(S.musOpening)S.musOpening();if(S.ended){location.reload();return}if(card===0&&S.playIntro){card=INTRO.length;$s('stCard').hidden=true;S.start();S.playIntro();return}card++;if(card>=INTRO.length){$s('stCard').hidden=true;S.start();return}showCard()};
 $s('stGo').onclick=e=>{e.stopPropagation();cardGo()};showCard();
 const ending=()=>{S.ended=true;const side=['round','iron','aurel'].filter(k=>S.Q[k]&&S.Q[k].done).length;$s('stCT').textContent='END OF THE HEARTHVALE PREVIEW';
  $s('stCB').textContent=`The fellowship sets out for ${S.vote||'the north'}.\n\nSide quests completed: ${side} of 3\nGold found: ${S.gold}\n\nAct II, the open kingdom, comes in a later build.`;$s('stGo').textContent='Play again';$s('stCard').hidden=false};

 // ---------- starting ----------
 S.start=()=>{S.on=true;S.map='village';
  players.forEach((p,i)=>{p.joined=true;p.ai=i!==0;p.src=i;setClass(i,i)});
  startGame(1);
  players.forEach((p,i)=>{p.nick=S.NAMES[i];p.hp=800});hud();S.heroLoad();
  S.state='arrive';S.cp={map:'village',x:21,y:34};if(!V3.on)try{set3D(true)}catch(e){}
  quest('night','The First Night','main',['Meet the others at the Lantern Inn: talk to Mother Greaves','Reach the East Gate','Hold the East Gate with Captain Hale','Protect Wenna while she relights the gate lanterns (0/4)','Destroy the grave nests in the old graveyard','Defeat the Grave Knight','Meet Maren on Beacon Hill']);
  S.tip(document.body.classList.contains('touch')?'Walk to Mother Greaves outside the inn and tap TALK.':'Walk to Mother Greaves outside the inn and press R (or Y on a controller) to talk. Tab switches hero, J opens the journal.',600)};

 // ---------- talking ----------
 const talk=n=>{const L=lead(),me=S.NAMES[hid(L)];S.dlgNpc=n;n.fx=(L.x-n.x);n.fy=(L.y-n.y);const m=Math.hypot(n.fx,n.fy)||1;n.fx/=m;n.fy/=m;if(S.talkRoad&&S.talkRoad(n))return;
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
     ()=>{qstep('night',7);S.lantern=true;S.state='under';quest('under','The Hearthvale Undercroft','main',['Go into the Dawnfire Tower and down through the trapdoor','Find a way through the Keepers\' Cellars','Open the bone gate in the Ossuary','Melt the frozen seals with fire (0/2)','Defeat the Warden beneath the tower','Relight the Dawnfire']);say('Received Wenna\'s lantern',2,false);S.tip('The way down is a trapdoor inside the Dawnfire Tower. Go in by the door at its foot, then press R (Y on a controller, or TALK) by the trapdoor.')});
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
 S.wipe=()=>{S.say([{who:'Narrator',text:'The fellowship falls... but not for good. They wake where they last found shelter.'}],()=>{const c=S.cp;if(c.map!==S.map||c.rgn)S.go(c.map,c.x,c.y,c.rgn);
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
  if(S.map==='inside')return S.useWorld(h);
  if(S.map==='region'&&S.ropeAt){const R2=S.ropeAt();if(R2)return{label:R2.up?'Climb the rope':'Climb down the rope',go:()=>S.startRope(R2)}}
  if(S.map==='village'){
   for(const n of S.npcs)if(S.npcVis(n)&&near(n.x,n.y,30))return{label:'Talk to '+n.name,go:()=>talk(n)};
   if(S.Q.round&&S.Q.round.step===0)for(const s of sconces)if(s.round&&!s.lit&&nearT(s.t,30))return{label:'Light the lantern',go:()=>{s.lit=true;S.flags.round=S.flags.round||{};S.flags.round[s.t]=1;tone(660,.1,'triangle',.05,990);const n=sconces.filter(q=>q.round&&q.lit).length;S.Q.round.steps[0]='Relight six village lanterns ('+n+'/6)';if(n>=6)qstep('round',1)}};
   if(S.Q.iron&&!S.flags.boulder&&nearT(S.boulderT,30))return{label:h===0?'Smash the boulder (Korrin)':'Cracked boulder',go:()=>{if(h!==0)return needs(0,'The boulder is cracked but huge.');S.flags.boulder=1;openT([S.boulderT]);SFX.boom();flashT=6;qstep('iron',1);items.set(idx(43,35),'hoard');S.oreT=idx(43,35);for(let i=0;i<3;i++)spawnAt('grunt',39,28,46,31,1)}};
   if(S.Q.aurel&&!S.medallion&&nearT(S.thicketT,30))return{label:h===3?'Search the roots (Elowen)':'Tangled roots',go:()=>{if(h!==3)return needs(3,'Something may be hidden here, but you cannot see it.');S.medallion=true;qstep('aurel',1);S.say([{who:'Elowen',text:'Fresh marks in the roots. Someone hid this in a hurry. There: a medallion.'},{who:'Aldous',text:'Scorched black. The same sigil as on our letters.'}])}};
   {const u=S.useWorld(h);if(u)return u}
   if(S.state==='free'&&near(13.5*T+8,11*T+8,34))return{label:'Talk to Maren about leaving',go:()=>talk(S.npc('maren'))};
  }else if(S.map==='region'){
   for(const n of S.npcs)if(S.npcVis(n)&&near(n.x,n.y,30))return{label:'Talk to '+n.name,go:()=>talk(n)};
   {const u=S.useRoad&&S.useRoad();if(u)return u}
  }else if(S.map==='under'){
   if(nearT(idx(3,3),30))return{label:'Climb back up into the tower',go:()=>{S.go('inside',26,7,'tower')}};
   if(!S.flags.door&&S.doorT.some(t=>nearT(t,28))){const kp=players.find(p=>p.alive&&(p.keys|0)>0);if(kp)return{label:'Unlock the door with the cellar key',go:()=>{kp.keys--;S.flags.door=1;openDoor(S.doorT[0]);say('The key turns. The door opens.',1,false);hud()}};
    return{label:h===3?'Pick the lock (Elowen)':'Locked door',go:()=>{if(h!==3)return needs(3,'Locked. The key is in the store room to the south, or a nimble hand could pick it.');S.flags.door=1;openDoor(S.doorT[0]);say('Elowen picks the lock',1,false)}}}
   if(!S.flags.crack&&S.crackT.some(t=>nearT(t,28)))return{label:h===0?'Smash the cracked wall (Korrin)':'Cracked wall',go:()=>{if(h!==0)return needs(0,'The wall is cracked. Someone strong could break it.');S.flags.crack=1;openT(S.crackT);SFX.boom();flashT=6}};
   if(nearT(S.muralT,30))return{label:h===2?'Read the mural (Aldous)':'Faded mural',go:()=>{if(h!==2)return needs(2,'The mural is covered in old script.');S.say([{who:'Aldous',text:'Order script. "Here the Father of the Dawn sealed the door, and here his children keep the flame." Children...'},{who:'Aldous',text:'And underneath, scratched much later: "only fire opens the deep doors. Carry the flame down."'},{who:'Elowen',text:'Whoever scratched that was afraid of something.'}])}};
   if(!S.flags.bone&&S.boneT.some(t=>nearT(t,28)))return{label:h===1?'Force the bone gate (Brynja)':'Bone gate',go:()=>{if(h!==1)return needs(1,'The bone gate is jammed. It needs shield and shoulder.');S.flags.bone=1;openT(S.boneT);SFX.boom();qstep('under',3);say('Brynja forces the gate',1,false);for(let i=0;i<3;i++)spawnAt('ghost',34,26,37,30,1)}};
   for(const [f,L2] of [['seal1',S.seal1],['seal2',S.seal2]])if(!S.flags[f]&&L2.some(t=>nearT(t,28)))return{label:h===2?'Melt the seal with light (Aldous)':'Melt the seal with the lantern',go:()=>{S.flags[f]=1;openT(L2);tone(300,.4,'sine',.05,900);const n=(S.flags.seal1?1:0)+(S.flags.seal2?1:0);S.Q.under.steps[3]='Melt the frozen seals with fire ('+n+'/2)';if(n>=2)qstep('under',4);say(h===2?'Aldous calls up the light':'The lantern flame melts the ice',1,false)}};
   if(S.flags.keeper&&!S.flags.relit&&near(S.rootsP[0],S.rootsP[1],40))return{label:'Relight the Dawnfire',go:relight};
  }return null};
 const relight=()=>{S.flags.relit=1;S.say([{who:'Old Maren (from above)',text:'Now! Put the Ember in the roots!'}],()=>{
  qstep('under',6);S.flags.northOpen=1;S.go('village',15,13);S.state='free';S.cp={map:'village',x:15,y:12};S.relightScene(()=>{
  S.say([{who:'Old Maren',text:'You did it. Hearthvale has light again. Rest, help the villagers if you wish, and come back to me when you are ready to leave.'}]);
  quest('ready','Ready the Fellowship','main',['Help the villagers if you wish, then talk to Maren on Beacon Hill']);
  const w=S.npc('wenna'),p=TC(22,20);w.x=p[0];w.y=p[1];S.tip('Wenna, Brann and Brother Osric have work for you. The North Gate is open if you want to see the land beyond. Talk to Maren when you are ready to leave.')})})};
 S.use=()=>{if(S.dlg){next();return}const u=usable();if(u)u.go()};

 // ---------- the per-frame story tick ----------
 S.hold=()=>{if(S.pad)S.pad();return (!!S.dlg&&(!S.dlgFreeze||S.dlgFreeze()))||!$s('stLog').hidden||S.ended};
 S.tick=()=>{const L=lead();if(S.world)S.world();if(S.dlgCamTick)S.dlgCamTick();if(S.cineTick&&S.cineTick())return;if(S.act2Tick)S.act2Tick();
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
   if(S.state==='out'&&L.y<3*T){S.startAct2()}
   if(S.Q.iron&&S.Q.iron.step===1&&S.oreT!=null&&!items.has(S.oreT)){S.ore=true;qstep('iron',2);say('Iron ore found',1,false)}
  }else if(S.map==='under'){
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
 S.render=()=>{const vis=S.npcs.filter(n=>S.npcVis?S.npcVis(n):(!n.hidden&&S.map==='village'));const n0=mons.length;for(const n of vis)mons.push(n);try{render()}finally{mons.length=n0}};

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
  if(m.id==='under'&&S.map==='village'&&m.step===0)return'Go into the Dawnfire Tower (the door at its foot) and open the trapdoor in its floor';
  if(m.id==='under'&&S.map==='inside'&&m.step===0)return'Open the trapdoor in the tower floor and climb down into the Undercroft';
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
   if(st==='under')return{p:[14*T,11*T+6],l:'DAWNFIRE TOWER'};
   if(st==='free')return{p:NP('maren'),l:'MAREN · WHEN READY'};
   if(st==='out')return{p:P(21,2),l:'NORTH GATE'};
   if(st==='act2'||st==='kingdom')return S.act2Target();
   return null}
  if(S.map==='region'){const a=S.act2Target&&S.act2Target();if(a)return a;const h=S.homeDir();return{p:[h[0],h[1]],l:'HEARTHVALE'}}
  if(S.map==='inside'){const L=lead(),rk=L&&S.roomAt(L.x,L.y);if(!rk)return null;
   if(S.state==='under'){if(rk==='tw1')return{p:[25.97*T,7.69*T],l:'TRAPDOOR DOWN'};if(rk==='tw2')return{p:[6.62*T,32.1*T],l:'LADDER DOWN'};if(rk==='tw3')return{p:[38.61*T,31.74*T],l:'WAY DOWN'}}
   const back={inn2:[42.5*T,30.4*T],tw2:[6.62*T,32.1*T],tw3:[38.61*T,31.74*T]}[rk];if(back)return{p:back,l:'WAY DOWN'};const e=S.exitOf(rk);return e?{p:[e[0],e[1]-8],l:'WAY OUT'}:null}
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
  if(n.k==='joss'||n.k==='hilde')return S.flags.refMet?'':'!';if(n.k==='ada')return S.Q.road&&S.Q.road.step>=4&&!S.flags.adaTalk?'!':'';if(n.k==='tamsin')return'';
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
 S.guide=(cx,cy)=>{if(S.introOn)return;if(!S.on)return;ctx.save();try{ctx.globalAlpha=1;if(S.drawWorld)S.drawWorld(cx,cy);if(S.dlg||S.ended){ctx.restore();return}
  if(S.map==='village'&&!V3.proj){const q=SP(14*T,10*T,cx,cy),f=S.flags.relit?1:.5,r=(5+Math.sin(frame/4))*f;ctx.fillStyle='rgba(255,140,40,.35)';ctx.beginPath();ctx.arc(q[0],q[1],r*2.2,0,7);ctx.fill();ctx.fillStyle='#ffb040';ctx.beginPath();ctx.arc(q[0],q[1],r,0,7);ctx.fill();ctx.fillStyle='#fff0a0';ctx.beginPath();ctx.arc(q[0],q[1],r*.45,0,7);ctx.fill()}
  const L=lead();
  for(const n of S.npcs){if(!S.npcVis(n))continue;const mk=S.mark(n),close=L&&Math.hypot(L.x-n.x,L.y-n.y)<90;if(!mk&&!close)continue;const q=scr(n.x,n.y,V3.proj?23:14,cx,cy);if(!q||q[0]<0||q[0]>VW||q[1]<0||q[1]>VH)continue;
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
  for(const n of S.npcs){if(!S.npcVis(n))continue;const mk=S.mark(n),X=ox+n.x*sc,Y=oy+n.y*sc;c.fillStyle='#ffe9b0';c.fillRect(X-1.5,Y-1.5,3,3);
   if(mk){const fs=Math.max(8,Math.round(cs*1.3));font(fs);c.textAlign='center';c.fillStyle='#000';c.fillText(mk,X+1,Y-3);c.fillStyle=mk==='!'?'#ffd23b':'#7ef0ff';c.fillText(mk,X,Y-4)}}
  for(const t of S.sideTargets())ring(t.p[0],t.p[1],'#7ef0ff',t.l,false);
  const m=S.target();if(m&&m.p)ring(m.p[0],m.p[1],'#ffd23b',m.l,true);
  if(S.worldInset&&S.map!=='under'&&S.map!=='inside'){const W=Math.min(VW*.3,240),H=W*.72;S.worldInset(c,VW-W-14,64,W,H)}
  const o=objective();if(o){const fs=Math.max(6,Math.round(cs*.95)),mw=MW*T*sc,mh=MH*T*sc;font(fs);c.textAlign='center';const w=Math.min(mw,c.measureText(o).width+12);c.fillStyle='#000d';c.fillRect(ox+mw/2-w/2,oy+mh-fs-9,w,fs+9);c.fillStyle='#ffd23b';c.fillText(o,ox+mw/2,oy+mh-6,mw-12)}
 }catch(e){}};
 // the objective box: the main goal, any side quests under way, and a nudge when villagers have work
 const esc=t=>String(t).replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
 let objHtml='',objLast='';
 S.objUI=()=>{const main=objective(),sides=Object.values(S.Q).filter(q=>q.type==='side'&&!q.done).map(q=>q.steps[q.step]);
  let h=main?`<div class="m">${esc(main)}</div>`:'';for(const s of sides)h+=`<div class="s">${esc(s)}</div>`;
  if(S.state==='free'&&S.map==='village'&&S.npcs.some(n=>n.k!=='maren'&&S.mark(n)==='!'))h+=`<div class="h">Optional: villagers marked ! have work for you</div>`;
  if(h!==objHtml){objHtml=h;$s('stObj').innerHTML=h}
  // the narrator announces each new objective once: counts ticking down and wording that changes as you go in and out are not new;
  // a new one that comes hard on the heels of another waits a few seconds rather than talking over it
  if(main){objLast=main;const base=main.replace(/\d+(\s*(\/|of)\s*\d+)?/g,'#').replace(/\s+/g,' ').trim().toLowerCase();S.objSaid=S.objSaid||{};
   if(!S.objSaid[base]&&frame-(S.objSaidF||-9999)>480&&!(S.speaking&&S.speaking())){S.objSaid[base]=1;S.objSaidF=frame;S.voice('Narrator','New objective. '+S.objSay(main),false)}}};

 // what the narrator says for an objective: without its running count, which changes as you go
 S.objSay=t=>String(t).replace(/\s*\(\s*\d+\s*\/\s*\d+\s*\)/g,'').replace(/\s+/g,' ').trim();
 // ---------- voices: every line is spoken, each character with their own voice ----------
 const VO={Narrator:['m',.82,.9],'Old Maren':['f',.8,.85],'Mother Greaves':['f',1.05,.95],'Captain Hale':['m',.72,1],Wenna:['f',1.35,1.05],'Brann Coldhand':['m',.55,.88],'Brother Osric':['m',1,.92],
  Korrin:['m',.62,.95],Brynja:['f',.92,.98],Aldous:['m',1.12,1.02],Elowen:['f',1.22,.95],'The Hollow Keeper':['m',.3,.78],'The Lich-Father':['m',.25,.72]};
 const FEM=/female|zira|samantha|victoria|karen|moira|tessa|fiona|susan|hazel|libby|sonia|serena|kate|allison|ava|joanna|salli|kimberly|emma|amy|aria|jenny|michelle|natasha|clara|catherine|martha|nicky|veena|maisie|abbi|bella|hollie|olivia/i,
  MAL=/\bmale\b|david|daniel|alex|george|ryan|thomas|arthur|oliver|fred|mark|guy|james|brian|matthew|joey|justin|christopher|eric|roger|william|liam|aaron|rishi|gordon|lee|alfie|elliot|ethan|noah|oscar|ralph|reed|rocko|grandpa/i;
 S.voice=(who,text,cut=true)=>{try{if(muted||!text)return;const base=String(who).replace(/\s*\(.*\)\s*$/,'');const v=VO[base]||VO.Narrator,say=String(text).replace(/^\((.*)\)$/,'$1').replace(/\n+/g,'. ');S.talkUntil=frame+Math.min(900,say.length*4+30);
  {const f=S.vman&&S.vman[S.vkey(base,say)];if(f){S.playRec(f,cut);return}if(S.vman)return}
  if('speechSynthesis' in window&&voiceMode!=='__arcade'){const all=speechSynthesis.getVoices().filter(x=>/^en/i.test(x.lang));
   if(all.length){const g=v[0]==='f'?FEM:MAL,bad=v[0]==='f'?/\bmale\b/i:/female/i,q=x=>(/premium|enhanced|natural|neural|online/i.test(x.name)?4:0)+(/google uk|daniel|serena|kate|arthur|martha|oliver|libby|sonia|ryan|thomas/i.test(x.name)?2:0)+(/GB|IE|AU/i.test(x.lang)?1:0)-(x.localService===false&&!/natural|online|google/i.test(x.name)?1:0),pool=all.filter(x=>g.test(x.name)&&!bad.test(x.name)).sort((a,b)=>q(b)-q(a));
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
  else if(state==='play'){const po=S.padOrders?S.padOrders(r,pv):false;if(po===true){S.supY=1}else if(e('j')){S.toggleLog();S.supA=r.a?1:0}else if(e('y')){const u=usable();if(u){S.supY=1;S.yUsed=1;u.go()}}else if(po==='tap'&&!S.yUsed){}if(!r.y)S.yUsed=0}
  if(!r.a)S.supA=0;if(!r.y)S.supY=0;if(!r.b)S.supB=0;
  for(let q=0;q<4;q++){const d=pads[q];if(!d)continue;if(S.supA)d.fire=false;if(S.supY){d.wsw=false;d.talk=false}if(S.supB)d.dg=false}};
 // the intro cards also move on with A
 {let cp=false;const cardPad=()=>{requestAnimationFrame(cardPad);if(S.on&&!S.ended)return;const a=pads.some(d=>d&&d.fire),y=pads.some(d=>d&&(d.talk||d.wsw));if(a&&!cp&&!$s('stCard').hidden)cardGo();if(y&&!cp&&!$s('stCard').hidden&&$s('stCont'))$s('stCont').click();cp=a||y};requestAnimationFrame(cardPad)}

 // ---------- the village in 3D: proper houses over the wall blocks, the Dawnfire Tower, and a sky ----------
 S.outdoor=()=>S.outdoorW?S.outdoorW():S.map==='village';
 // outdoors the camera tilts a little lower than in the crypts, so a strip of sky shows above the rooftops
 {const cam0=g3cam;g3cam=function(){const c=cam0();if(STORY.on&&STORY.outdoor()){const lo=clamp(c.fov/2-7*Math.PI/180,12*Math.PI/180,c.pitch),t=clamp((V3.z-.2)/.55,0,1);c.pitch=lo+(c.pitch-lo)*t*t*(3-2*t);c.far*=1.5}if(STORY.on&&STORY.camOv){c.pitch=STORY.camOv.pitch;c.zoom=STORY.camOv.zoom;c.aheadF=0}return c}}
 const HOUSES=[],OLDHOUSES=[[10,22,15,24,'inn'],[26,9,28,10,'forge'],[26,14,30,16,'chapel'],[15,30,16,31],[8,15,9,16],[31,24,32,25],[23,27,24,28],[7,27,8,28],[28,30,29,31],[17,15,18,16]];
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
 // the Dawnfire Tower: a round stone keep, exactly as wide as its rooms inside (radius 3 tiles), three storeys and a
 // crenellated roof where the Dawnfire burns
 S.TW={x:14*T,z:10*T,R:48,TOP:96};
 const towerModel=(lv,fr,noFire)=>{const {M,B,E,F}=yUp(),st='#8e8574',dk='#5a5248',R=S.TW.R,TOP=S.TW.TOP;
  F([0,0,0],[0,5,0],R+3,R+2,dk);F([0,0,0],[0,TOP,0],R,R-1.5,st);
  for(const y of [32,64])F([0,y-1.2,0],[0,y+1.2,0],R+1.2,R+1.2,dk);
  // the door on the south face
  B(0,12,R+.4,7.5,12,.8,'#3a2414');B(0,24.6,R+.6,9,1.2,1,dk);for(const x of [-8.4,8.4])B(x,12,R+.6,1,12.6,1,dk);
  // windows: slits low down, wider ones in Maren's study
  for(const [y,a] of [[20,1.1],[20,-1.9],[48,.5],[48,2.6],[48,-1.3],[78,0],[78,2.1],[78,-2.2]]){const c=Math.cos(a),n=Math.sin(a);B(n*(R-.2),y,c*(R-.2),2.2,4.5,2.2,'#ffc860',1)}
  // the roof: a parapet with merlons round the edge
  F([0,TOP,0],[0,TOP+4,0],R+1.5,R+1.5,dk);F([0,TOP+4,0],[0,TOP+7,0],R+1.2,R+1.2,st);
  for(let k=0;k<18;k++){const a=k/18*Math.PI*2;B(Math.cos(a)*(R-.2),TOP+11,Math.sin(a)*(R-.2),5,4,2.4,st)}
  if(!noFire){const f=(lv?1:.42)*(fr?1.08:.94);F([0,TOP+4,0],[0,TOP+12,0],6,9,'#3a3430');E(0,TOP+16+4*f,0,6*f,9.5*f,6*f,'#ff8a2a',1);E(0,TOP+17+5*f,0,3.4*f,6.8*f,3.4*f,'#ffe070',1);if(lv)E(0,TOP+14,0,9,2.8,9,'#ff6a20',1)}
  return M};
 const solidOf=(x0,y0,x1,y1)=>{let a=1;for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)a=Math.min(a,wallSolid(idx(x,y)));return a};
 // on the tower roof: the tower itself below you and the real village far beneath, placed so the room sits on top
 // of the tower where it stands in the world (houses and trees, dimly lit at night)
 S.roofView=add=>{if(S.map!=='inside'||S.inGrp!=='tower')return;const L=lead();if(!L||S.roomAt(L.x,L.y)!=='tw3')return;
  const TW=S.TW,ox=40.5*T-TW.x,oz=30.5*T-TW.z,H=TW.TOP+7,lv=S.flags.relit?1:0;
  const sh=(o,x,z)=>Object.assign({f:[0,1],noGh:1},o||{},{lift:((o&&o.lift)||0)-H,lx:40.5*T,lz:30.5*T});
  add('twroof:'+lv+'t',()=>towerModel(lv,0,true),TW.x+ox,TW.z+oz,sh());
  const sm=S.map,sb=S.inB;S.map='village';S.inB=null;
  try{S.hbModels((k,mk,x,z,o)=>add(k,mk,x+ox,z+oz,sh(o)),()=>true)}catch(e){}finally{S.map=sm;S.inB=sb}
  for(const [x,y] of [...XTREES,...COPSE]){const v=h32(x,y,1)<.45?0:h32(x,y,1)<.75?1:2;add('tree'+v+'w',()=>treeModel(v),x*T+8+ox,y*T+8+oz,sh({sc:.9+h32(x,y,3)*.25}))}};
 S.models=(add,inR)=>{if(S.gfx===0&&V3.q>0)V3.q=0;try{if(S.roofView)S.roofView(add);if(S.farTrees)S.farTrees(add);if(S.hbModels)S.hbModels(add,inR);if(S.fxModels)S.fxModels(add);if(S.roadModels)S.roadModels(add,inR);if(S.worldModels)S.worldModels(add,inR);if(S.map!=='village'&&S.map!=='region')return;
  (S.houses||HOUSES).forEach((h,i)=>{const [x0,y0,x1,y1,k]=h,w=(x1-x0+1)*T,d=(y1-y0+1)*T,X=(x0+x1+1)*T/2,Z=(y0+y1+1)*T/2;if(!inR(X,Z,Math.max(w,d)/2+50))return;const a=solidOf(x0,y0,x1,y1);if(a<.06)return;
   const rot=d>w,rc=roofOf(h,i);const fl=k==='inn'?2:k?1:(i%2?2:1),key='hs:'+S.mapKey()+i+'h',mk=()=>rot?houseModel(d,w,k,rc,fl):houseModel(w,d,k,rc,fl);if(!meshReady(key,mk))return;add(key,mk,X,Z,{f:rot?[1,0]:[0,1],a:occluding(X,Z,Math.max(w,d)/2+10)?Math.min(a,.12):a})});
  const X=14*T,Z=10*T;if(S.map==='village'&&inR(X,Z,140)){const a=solidOf(14,10,14,10);if(a>=.06){const lv=S.flags.relit?1:0,fr=(frame>>3)&1,key='tw:'+lv+fr+'t',mk=()=>towerModel(lv,fr);if(meshReady(key,mk))add(key,mk,X,Z,{f:[0,1],a:!S.cine&&occluding(X,Z,S.TW.R+6)?Math.min(a,.2):a})}}
 }catch(e){}};
 // roofs in the flat view
 S.paint2D=()=>{if(S.paintWorld)S.paintWorld();if(S.paintLand)S.paintLand();if(S.hbPaint)S.hbPaint(mg);if(S.map!=='village'&&S.map!=='region')return;const g=mg;g.save();
  (S.houses||HOUSES).forEach((h,i)=>{const [x0,y0,x1,y1]=h,X=x0*T,Y=y0*T,W=(x1-x0+1)*T,H=(y1-y0+1)*T,hor=W>=H;g.fillStyle='#1a120a';g.fillRect(X,Y,W,H);g.fillStyle=roofOf(h,i);g.fillRect(X+1,Y+1,W-2,H-2);
   g.fillStyle='rgba(0,0,0,.3)';if(hor)g.fillRect(X+1,Y+H/2,W-2,H/2-1);else g.fillRect(X+W/2,Y+1,W/2-1,H-2);
   g.strokeStyle='rgba(0,0,0,.3)';g.lineWidth=1;for(let k=4;k<(hor?H:W);k+=4){g.beginPath();if(hor){g.moveTo(X+1,Y+k+.5);g.lineTo(X+W-1,Y+k+.5)}else{g.moveTo(X+k+.5,Y+1);g.lineTo(X+k+.5,Y+H-1)}g.stroke()}
   g.fillStyle='#2a1a10';if(hor)g.fillRect(X,Y+H/2-1,W,2);else g.fillRect(X+W/2-1,Y,2,H);g.fillStyle='#5a4a3a';g.fillRect(X+W*.7,Y+H*.2,4,4)});
  if(S.map!=='village'){g.restore();return}const cx=14*T,cy=10*T;g.fillStyle='#2a2620';g.beginPath();g.arc(cx,cy,15.5,0,7);g.fill();g.fillStyle='#8e8574';g.beginPath();g.arc(cx,cy,13.5,0,7);g.fill();
  for(let i=0;i<10;i++){const a=i/10*Math.PI*2;g.fillStyle='#5a5248';g.fillRect(cx+Math.cos(a)*12-1.5,cy+Math.sin(a)*12-1.5,3,3)}g.fillStyle='#3a3430';g.beginPath();g.arc(cx,cy,6,0,7);g.fill();g.restore()};
 // the sky: drawn as bands behind everything else in the 3D frame
 const STARS=[];for(let i=0;i<120;i++){const u=Math.abs(Math.sin(i*12.9898)*43758.5453)%1,v=Math.abs(Math.sin(i*78.233)*12543.13)%1;STARS.push([u*Math.PI*2,.05+v*v*1.25,i%9===0?2:1])}
 const hex=c=>[parseInt(c.slice(1,3),16)/255,parseInt(c.slice(3,5),16)/255,parseInt(c.slice(5,7),16)/255],mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
 // clouds: a band of them all round the sky, drifting slowly with the wind; more of them show as the cover thickens
 const CLOUDS=[];for(let i=0;i<46;i++){const r=k=>((Math.sin(i*127.1+k*311.7)*43758.5453)%1+1)%1;CLOUDS.push({az:r(1)*Math.PI*2,el:.04+r(2)*.42,w:.12+r(3)*.22,h:.35+r(4)*.35,n:3+Math.floor(r(5)*4),o:r(6),seed:i})}
 S.cloudDrift=()=>{const v=.00004+.00012*(S.wind?S.wind.s:.5);for(const c of CLOUDS)c.az+=v*(1+c.el)};
 S.drawClouds=(g,w,h)=>{const L=S.cloudScr,cc=S.cloud||0;if(!L||cc<.02||!(S.skyHY>0))return;const kx=w/VW,ky=h/VH,hy=S.skyHY*ky,dk=S.dawnF?S.dawnF():0;
  g.save();g.beginPath();g.rect(0,0,w,hy+2);g.clip();
  // an overcast haze that hides the stars, thickest when the sky is full
  g.fillStyle=`rgba(${Math.round(18+40*dk)},${Math.round(20+30*dk)},${Math.round(30+30*dk)},${(cc*.78).toFixed(3)})`;g.fillRect(0,0,w,hy+2);
  for(const [x,y,R,c] of L){const vis=clamp((cc*1.1-c.o*.9)*3,0,1);if(vis<=0)continue;const X=x*kx,Y=y*ky,RW=R*kx;
   for(let k=0;k<c.n;k++){const px=X+(k-(c.n-1)/2)*RW*.42+Math.sin(c.seed+k*2.1)*RW*.12,py=Y+Math.sin(c.seed*3+k)*RW*.08,rr=RW*(.45+.25*Math.sin(c.seed+k*1.7+1)**2);
    const gr=g.createRadialGradient(px,py-rr*.25,rr*.1,px,py,rr);const lit=`${Math.round(70+60*dk)},${Math.round(74+40*dk)},${Math.round(92+30*dk)}`,body=`${Math.round(30+40*dk)},${Math.round(33+28*dk)},${Math.round(46+24*dk)}`;
    gr.addColorStop(0,`rgba(${lit},${(.85*vis).toFixed(3)})`);gr.addColorStop(.55,`rgba(${body},${(.8*vis).toFixed(3)})`);gr.addColorStop(1,`rgba(${body},0)`);g.fillStyle=gr;g.beginPath();g.ellipse(px,py,rr,rr*c.h*1.1,0,0,7);g.fill()}}
  g.restore()};
 S.sky=gl=>{try{if(!S.outdoor()||VS.on||!V3.proj||!V3.eye)return;const W=glc.width,H=glc.height,ky=H/VH,kx=W/VW,e=V3.eye,yw=V3.yaw,fx=Math.sin(yw),fz=-Math.cos(yw),dk=S.dawnF?S.dawnF():(S.flags.relit?1:0),dawn=dk>.5;
  const cc0=S.cloud||0,ov=c=>mix(c,mix(hex('#1a1d26'),hex('#5a5a66'),dk),cc0*.85);
  const top=ov(mix(hex('#02030a'),hex('#1e2c5c'),dk)),mid=ov(mix(hex('#0b1030'),hex('#7a5a86'),dk)),hor=ov(mix(hex('#28324f'),hex('#f4a868'),dk)),gnd=mix(hex(dawn?'#f4a868':'#28324f'),[0,0,0],.62);
  const hp=V3.proj(e[0]+fx*1e5,e[2]+fz*1e5,e[1]);let hy=hp&&isFinite(hp[1])?hp[1]:-1;
  gl.enable(gl.SCISSOR_TEST);const rect=(x0,y0,x1,y1,c)=>{const a=Math.max(0,Math.round(y0*ky)),b=Math.min(H,Math.round(y1*ky)),l=Math.max(0,Math.round(x0*kx)),r=Math.min(W,Math.round(x1*kx));if(b<=a||r<=l)return;gl.scissor(l,H-b,r-l,b-a);gl.clearColor(c[0],c[1],c[2],1);gl.clear(gl.COLOR_BUFFER_BIT)};
  rect(0,Math.max(0,hy),VW,VH,gnd);
  if(hy>0){const step=VH/48;for(let y1=hy;y1>0;y1-=step){const t=clamp((hy-y1)/(VH*.85),0,1);rect(0,y1-step,VW,y1,t<.22?mix(hor,mid,t/.22):mix(mid,top,(t-.22)/.78))}
   const P=(az,el,R)=>{const d=[Math.cos(el)*Math.sin(az),Math.sin(el),-Math.cos(el)*Math.cos(az)];if(d[0]*fx+d[2]*fz<.15)return null;const q=V3.proj(e[0]+d[0]*R,e[2]+d[2]*R,e[1]+d[1]*R);return q&&isFinite(q[0])&&q[1]<hy?q:null};
   const cc=S.cloud||0;S.skyHY=hy;S.cloudScr=[];
   for(const c of CLOUDS){const q=P(c.az,c.el,9000),q2=P(c.az+c.w,c.el,9000);if(!q||!q2)continue;S.cloudScr.push([q[0],q[1],Math.abs(q2[0]-q[0])+4,c])}
   STARS.forEach((s,i)=>{if(dawn&&s[1]<.7)return;if(h32(i,7)<cc*1.15)return;const q=P(s[0],s[1],9000);if(!q)return;const b=(dawn?.45:.75)+.25*Math.sin(frame*.05+i*1.7),z=s[2]*.55;rect(q[0]-z,q[1]-z,q[0]+z,q[1]+z,[b,b,b*1.05])});
   const disc=(q,R,c)=>{for(let y=-R;y<=R;y+=.5){const w=Math.sqrt(Math.max(0,R*R-y*y));rect(q[0]-w,q[1]+y,q[0]+w,q[1]+y+.5,c)}};
   if(!dawn&&cc<.6){const q=P(2.3,.55,9000);if(q){disc(q,9,[.3,.3,.34]);disc(q,7.5,[.9,.88,.8]);disc([q[0]-2.5,q[1]-1.5],1.6,[.72,.7,.64]);disc([q[0]+2,q[1]+2.5],1.2,[.72,.7,.64])}}
   else{const q=P(Math.PI/2,.05,9000);if(q){disc(q,22,[.98,.72,.45]);disc(q,13,[1,.86,.6]);disc(q,8,[1,.96,.8])}}
   if(cc>.02){const body=mix(hex('#1c1f2a'),hex('#6a5a6a'),dk),lit=mix(hex('#3a4052'),hex('#c8a088'),dk),skyc=mid;
    const blob=(cx,cy,rx,ry,c)=>{const st=Math.max(1.5,ry/7);for(let y=-ry;y<=ry;y+=st){const w=rx*Math.sqrt(Math.max(0,1-(y/ry)**2));if(w<.5)continue;rect(cx-w,cy+y,cx+w,cy+y+st,c)}};
    for(const [x,y,R,c] of S.cloudScr){const vis=clamp((cc*1.1-c.o*.9)*3,0,1);if(vis<=0||y>hy)continue;const bc=mix(skyc,body,vis),lc=mix(skyc,lit,vis*.9);
     for(let k=0;k<c.n;k++){const px=x+(k-(c.n-1)/2)*R*.42+Math.sin(c.seed+k*2.1)*R*.12,py=y+Math.sin(c.seed*3+k)*R*.08,rr=R*(.45+.25*Math.sin(c.seed+k*1.7+1)**2);
      blob(px,py,rr,rr*c.h,bc);blob(px-rr*.12,py-rr*c.h*.35,rr*.7,rr*c.h*.45,lc)}}}}
  gl.clearColor(0,0,0,1);g3vp(gl)}catch(e){try{g3vp(gl)}catch(_){}}};


 // ================= the living world: trees, grass, fences, wind, flags, smoke, small creatures, interiors =================
 const MR=Math.random,TAU=Math.PI*2;
 const h32=(x,y,k=0)=>{let h=Math.imul(x*73856093^y*19349663^k*83492791,2654435761)>>>0;h^=h>>>13;return(Math.imul(h,1274126177)>>>0)/4294967296};
 const floorAt=(x,y,water)=>{const t=tAt(x,y);if(t<0)return false;const v=tiles[t];return v===0||v===9||(water&&v===7)};
 const tileFloor=(tx,ty)=>tx>0&&ty>0&&tx<MW-1&&ty<MH-1&&tiles[idx(tx,ty)]===0;

 // ---------- wind: a slowly turning direction and a strength that gusts ----------
 S.wind={a:.6,s:.5};
 const stepWind=()=>{const w=S.wind,f=frame;w.a+=Math.sin(f/1300)*.0009+Math.sin(f/377)*.0004;w.s=clamp(.48+.22*Math.sin(f/520)+.16*Math.sin(f/131+1.3)+.08*Math.sin(f/37),.08,1)};
 let wnd=null;
 const windSound=()=>{try{if(!ac)return;const on=S.on&&state==='play'&&!paused&&!muted&&S.outdoor();
   if(!wnd){if(!on)return;const n=ac.createBufferSource(),b=ac.createBuffer(1,ac.sampleRate*3,ac.sampleRate),d=b.getChannelData(0);let l=0;for(let i=0;i<d.length;i++){l=(l+.03*(Math.random()*2-1))/1.03;d[i]=l*3}
    n.buffer=b;n.loop=true;const f=ac.createBiquadFilter();f.type='bandpass';f.Q.value=.7;f.frequency.value=500;const g=ac.createGain();g.gain.value=0;n.connect(f);f.connect(g);g.connect(ac.destination);n.start();wnd={n,f,g}}
   const v=on?.02+.07*S.wind.s*S.wind.s:0;wnd.g.gain.setTargetAtTime(v,ac.currentTime,.4);wnd.f.frequency.setTargetAtTime(260+700*S.wind.s,ac.currentTime,.5)}catch(e){}};
 {const lp=()=>{requestAnimationFrame(lp);windSound()};requestAnimationFrame(lp)}

 // ---------- things that block: trees, fences, furniture (circles the heroes, monsters and creatures are pushed out of) ----------
 S.cols=[];const addCol=(x,y,r)=>S.cols.push([x,y,r]);
 const pushOut=(e,er)=>{const air=e.jmp&&e.jmp.ph==='air'&&(e.rz||0)>4,elf=e.h&&e.h.id==='elf';for(const c of S.cols){if(air&&c[2]<=3.6)continue;if(elf&&(c[2]===3.2||c[2]===3.4))continue;const dx=e.x-c[0],dy=e.y-c[1],rr=c[2]+er;if(dx>rr||dx<-rr||dy>rr||dy<-rr)continue;const d=Math.hypot(dx,dy);if(d<rr){const k=d>.01?(rr-d)/d:1,nx=e.x+(d>.01?dx:1)*k,ny=e.y+(d>.01?dy:0)*k;if(floorAt(nx,ny,true)){e.x=nx;e.y=ny}}}};

 // ---------- the village outdoors ----------
 S.trees=[];S.grassT=[];S.fences=[];S.flags2=[];S.smoke=[];S.chim=[];
 const COPSE=[[2,14],[3,16],[1,18],[3,22],[2,24],[4,26],[1,15],[4,15],[1,25]];
 const XTREES=[[6,9],[9,5],[30,5],[35,8],[5,31],[33,33],[17,37],[27,37],[36,26],[8,20],[16,26],[25,23],[19,8],[11,35],[31,36],[39,27],[44,30],[40,8],[46,20]];
 // THE RULE FOR TREES: a tree always stands on open ground. Never inside or against a building or the tower, never on a
 // wall or in water, never hanging over a drop. Checked when trees are drawn, so it holds however a tree was placed.
 // a tree's crown spreads about a tile and a half, so its trunk keeps that far from any building (otherwise it seems to float over the roof)
 const TREE_CLEAR=26,TREE_RING=[[0,0],...[0,1,2,3,4,5,6,7].map(k=>[Math.cos(k*.785)*TREE_CLEAR,Math.sin(k*.785)*TREE_CLEAR]),...[0,1,2,3].map(k=>[Math.cos(k*1.571+.785)*13,Math.sin(k*1.571+.785)*13])];
 S.treeNearBld=(x,y)=>{if(S.map!=='village')return false;if(S.hbAt)for(const [a,b] of TREE_RING)if(S.hbAt(x+a,y+b))return true;return!!(S.TW&&Math.hypot(x-S.TW.x,y-S.TW.z)<S.TW.R+TREE_CLEAR)};
 S.treeBad=(x,y)=>{if(S.map==="village"&&S.treeNearBld(x,y))return true;
  const t=tAt(x,y);if(t<0)return false;const v=tiles[t];if(S.map==='village'&&v!==0)return true;if(S.map==='region'&&S.nearDrop&&S.nearDrop(x,y))return true;return false};
 const treeOK=(x,y,r=1)=>{if(S.map==='village'&&S.hbTile&&S.hbTile(x,y,1))return false;for(let dy=-r;dy<=r;dy++)for(let dx=-r;dx<=r;dx++){const xx=x+dx,yy=y+dy;if(xx<1||yy<1||xx>=MW-1||yy>=MH-1)return false;const t=xx+yy*MW,v=tiles[t];if(v!==0&&v!==7)return false;if(S.rB&&S.map==='region'){const b=S.rB[t];if(b==='road'||b==='bridge'||b==='hamlet'||b==='town')return false}}
  if(S.map==='village'){const spots=[[13,26],[17,12],[22,20],[7.3,25.9],[32.5,20],[31,17.5],[29.6,11.6],[25.2,17.6],[15,12]].concat(S.npcs.map(n=>[(n.x-8)/T,(n.y-8)/T]));for(const q of spots)if(Math.hypot(x-q[0],y-q[1])<3.6)return false;for(const k in S.BLD){const p=S.BLD[k].p;if(Math.hypot(x*T+8-p[0],y*T+8-p[1])<3*T)return false}if(x>=31&&x<=40&&y>=17&&y<=22)return false;if(x>=18&&x<=24&&y<=6)return false}
  return true};
 const villageWorld=()=>{S.trees=[];S.cols=[];S.fences=[];S.flags2=[];S.chim=[];S.smoke=[];
  for(const [x,y] of COPSE){if(!treeOK(x,y,0)||isCutT(x,y))continue;S.trees.push({x:x*T+8,y:y*T+8,v:h32(x,y)<.5?1:0,sd:h32(x,y,2)*9,sc:.95+h32(x,y,3)*.2,tx:x,ty:y});addCol(x*T+8,y*T+8,3.4)}
  for(const [x,y] of XTREES)if(tileFloor(x,y)&&treeOK(x,y)&&!isCutT(x,y)){const v=h32(x,y,1);S.trees.push({x:x*T+8,y:y*T+8,v:v<.45?0:v<.75?1:2,sd:h32(x,y,2)*9,sc:.9+h32(x,y,3)*.25,tx:x,ty:y});addCol(x*T+8,y*T+8,3.4)}
  // the woodland trunks are solid (Elowen slips between them; an axe fells them)
  for(const t of S.ftiles){const x=t%MW,y=t/MW|0;if((x>=18&&x<=24&&y<=6)||(x>=31&&y>=16&&y<=23)||!treeOK(x,y,-1))continue;const tr=S.villageWoodAt&&S.villageWoodAt(x,y);if(tr)addCol(tr.x,tr.y,3.2)}
  // the forest beyond the village wall
  for(let y=0;y<MH;y++)for(let x=0;x<MW;x++){if(tiles[idx(x,y)]!==1)continue;const v=((x-21)/15.5)**2+((y-20)/17)**2;let edge=false;for(let dy=-2;dy<=2&&!edge;dy++)for(let dx=-2;dx<=2;dx++){const xx=x+dx,yy=y+dy;if(xx>0&&yy>0&&xx<MW&&yy<MH&&tiles[idx(xx,yy)]!==1){edge=true;break}}
   }
  // fences: garden pens, checked tile by tile so they never stand in a wall
  const runs=[['h',12,4,8],['v',4,9,11],['h',33,29,34],['v',34,30,32],['h',7,25,30],['h',36,5,8],['v',9,33,35]];
  for(const [d,a,b0,b1] of runs)for(let b=b0;b<=b1;b++){const x=d==='h'?b:a,y=d==='h'?a:b;if(!tileFloor(x,y))continue;S.fences.push({x:x*T+8,y:y*T+8,d});for(const o of [-6,0,6])addCol(x*T+8+(d==='h'?o:0),y*T+8+(d==='v'?o:0),2.5)}
  // flags: by the East Gate, by the North Gate, and on top of the Dawnfire Tower
  for(const [x,y] of [[34,18.2],[34,21.8],[19.2,4.6],[22.8,4.6]])if(tileFloor(x|0,y|0)){S.flags2.push({x:x*T,y:y*T,lift:0,pole:40});addCol(x*T,y*T,2)}
  S.flags2.push({x:14*T+10,y:10*T-8,lift:126,pole:18});
  // chimneys, worked out from the same numbers the house models use
  (S.houses||HOUSES).forEach((h,i)=>{const [x0,y0,x1,y1,k]=h;if(k==='chapel')return;const w=(x1-x0+1)*T,d=(y1-y0+1)*T,X=(x0+x1+1)*T/2,Z=(y0+y1+1)*T/2,n=k==='inn'?2:k?1:(i%2?2:1),H=n*23+1,rh=Math.min(24,d*.68),big=k==='forge';
   S.chim.push({x:X+(big?w/2*.45:w/2*.55),y:Z-d/2*.3,h:H+rh+12,dark:big})})};

 // ---------- inside the buildings ----------
 STHEME.inside={...STHEME.village,wl:'#8a7458',hi:'#b89c74',lo:'#4a3a28',mo:'#6a5640',face:'#5a4630',fl:'#5a3c22',f2:'#6a4a2a',gr:'#2a1a0e',hi2:'#7a5a36',fs:'wood'};
 DECW.inside={dirt:1};
 // r: a rectangle of floor tiles; c: a round room [cx,cy,radius]. out: back outside (village tile); up/down: ladders and stairs
 S.IR={
  inn1:{name:'the Lantern Inn',r:[2,2,15,9],out:[13,25],g:'inn'},
  inn2:{name:'the inn, upstairs',r:[30,28,43,34],g:'inn'},
  tw1:{name:'the Dawnfire Tower',c:[24,6,3],out:[14,14],g:'tower'},
  tw2:{name:"Maren's study",c:[8,30,3],g:'tower'},
  tw3:{name:'the top of the Dawnfire Tower',c:[40,30,3],open:1,g:'tower'},
  chapel:{name:'the chapel of Saint Aurel',r:[30,2,41,8],out:[28,17],g:'chapel'},
  forge:{name:"Brann's forge",r:[30,12,37,17],out:[27,11],g:'forge'},
  cot:{name:'a cottage',r:[30,21,36,26],out:[32,26],g:'cot'}};
 S.IRK=Object.keys(S.IR);
 // the doors in the village (world position of the door, the room it leads to)
 S.BLD={tower:{p:[14*T+8,13*T+6],room:'tw1'}};
 // stairs, ladders and trapdoors: where they are (tile units), where they lead
 S.LINKS=[
  {room:'inn1',at:[14.5,4.4],to:'inn2',arrive:[41,30],label:'Go upstairs',m:'stairsUp',mp:[14.5,2.8],f:[0,1],col:[[13.2,2.2,15.8,3.6]]},
  {room:'inn2',at:[42.5,30.4],to:'inn1',arrive:[13,5],label:'Go downstairs',m:'stairsDown',mp:[42.5,28.9],f:[0,1],col:[[41.4,28.3,43.6,29.4]]},
  {room:'tw1',at:[24.5,4.2],to:'tw2',arrive:[8.15,28.76],label:'Climb the ladder',m:'ladder',mp:[24.5,3.43],f:[0,1]},
  {room:'tw2',at:[8.5,28.2],to:'tw3',arrive:[40.17,28.87],label:'Climb the ladder to the beacon',m:'ladder',mp:[8.5,27.43],f:[0,1]},
  {room:'tw2',at:[6.62,32.1],to:'tw1',arrive:[24.15,4.76],label:'Climb down the ladder',m:'hatch',mp:[6.62,32.1],f:[0,1]},
  {room:'tw3',at:[38.61,31.74],to:'tw2',arrive:[8.15,28.76],label:'Climb down from the roof',m:'hatch',mp:[38.61,31.74],f:[0,1]},
  {room:'tw1',at:[25.97,7.69],under:1,label:'Open the trapdoor to the Undercroft',m:'hatch',mp:[25.97,7.69],f:[0,1]}];
 // furniture: kind, x, y (tile units), facing, and how big it is to bump into
 const FURNG={
  inn1:[['bar',7,3.2,[0,1],0],['barrel',3,2.7],['barrel',11.2,2.7],['hearth',2.35,6,[1,0]],['table',6,6.4],['table',10.5,6.4],['table',6.5,8.6,[0,1],1],['stool',4.6,6.4],['stool',7.4,6.4],['stool',9.1,6.4],['stool',11.9,6.4],['shelf',14.6,8.2,[-1,0]]],
  inn2:[['bed',31.6,29.3],['bed',31.6,33.4,[0,-1]],['bed',38.6,29.3],['bed',40.4,33.4,[0,-1]],['crate',34.6,28.7],['table',39.5,31.4,[0,1],1]],
  tw1:[['crate',22.41,5.45],['crate',22.97,4.9,[0,1],1],['barrel',26.38,5.45],['barrel',22.76,7.83]],
  tw2:[['desk',6.48,29.73,[1,0]],['shelf',5.64,31.13,[1,0]],['bed',10.38,31.27],['crate',10.1,28.76]],
  tw3:[['brazier',40.5,30.5]],
  chapel:[['altar',35.5,2.9,[0,1]],['pew',33,5],['pew',38,5],['pew',33,7.2],['pew',38,7.2]],
  forge:[['forgeH',31.2,12.9,[0,1]],['anvil',34,14.5],['barrel',36.6,16.5],['rack',36.8,12.6,[0,1]]],
  cot:[['bed',31.2,21.9],['table',34,24],['stool',32.6,24],['stool',35.4,24],['hearth',36.65,22.4,[-1,0]],['shelf',30.4,25.6,[1,0]]]};
 const FURN=[];for(const k in FURNG)for(const f of FURNG[k]){f.room=k;FURN.push(f)}
 const myF=f=>S.IR[f.room].g===S.inGrp;
 const FR={bar:[[-6,0],[-3,0],[0,0],[3,0],[6,0]],table:9,bed:9,shelf:6,hearth:9,barrel:5,crate:6,stool:3,desk:8,altar:10,pew:[[-1.5,0],[0,0],[1.5,0]],forgeH:11,anvil:6,rack:5,brazier:8};
 S.roomAt=(x,y)=>{const t=tAt(x,y);if(t<0)return null;const r=roomOf[t];return r>=0?S.IRK[r]:null};
 S.exitOf=k=>{const r=S.IR[k];if(!r)return null;if(r.r){const [x0,,x1,y1]=r.r;return[(x0+x1+1)/2*T,(y1+1)*T]}const [cx,cy,rad]=r.c;return[(cx+.5)*T,(cy+Math.floor(rad-.01)+1)*T]};
 S.inGrp='inn';
 const inGrp=t=>{if(t<0)return false;const r=roomOf[t];return r>=0&&S.IR[S.IRK[r]].g===S.inGrp};
 S.genInside=()=>{begin();STY={k:'inside',theme:STHEME.inside};theme=STY.theme;const rooms=[];
  S.IRK.forEach((k,i)=>{const r=S.IR[k];if(r.g!==S.inGrp){rooms.push({x:0,y:0,w:0,h:0,cx:0,cy:0,dark:false});return}
   if(r.r){const [x0,y0,x1,y1]=r.r;fill(x0,y0,x1,y1,0,i);rooms.push({x:x0,y:y0,w:x1-x0+1,h:y1-y0+1,cx:(x0+x1)>>1,cy:(y0+y1)>>1,dark:false})}
   else{const [cx,cy,rad]=r.c;for(let y=cy-6;y<=cy+6;y++)for(let x=cx-6;x<=cx+6;x++)if(Math.hypot(x-cx,y-cy)<rad){tiles[idx(x,y)]=0;roomOf[idx(x,y)]=i}rooms.push({x:cx-4,y:cy-4,w:9,h:9,cx,cy,dark:false})}});
  if(S.inGrp==='inn'){fill(36,28,36,34,1);fill(36,30,36,31,0,S.IRK.indexOf('inn2'))}
  placeSconces(rooms);S.cols=[];
  for(const f of FURN){const [k,x,y,fc,small]=f,r=FR[k],X=x*T,Y=y*T;if(!myF(f))continue;if(Array.isArray(r)){const hz=!fc||fc[0]===0;for(const [a] of r)addCol(X+(hz?a*T*.6:0),Y+(hz?0:a*T*.6),k==='bar'?6:5)}else addCol(X,Y,small?r*.6:r)}
  for(const L of S.LINKS)if(L.col&&S.IR[L.room].g===S.inGrp)for(const [x0,y0,x1,y1] of L.col)for(let x=x0;x<=x1;x+=.5)for(let y=y0;y<=y1;y+=.5)addCol(x*T,y*T,5);
  const ik='inside:'+S.inGrp;
  if(!S.flags['items_'+ik]){S.flags['items_'+ik]=1;for(const [x,y,k,rm] of [[9,4.6,'cider','inn1'],[12,8.4,'food','inn1'],[34.2,33.2,'treasure','inn2'],[39.4,29.2,'potion','inn2'],[27,7,'food','tw1'],[10.6,32.2,'treasure','tw2'],[35,21.8,'food','cot'],[34.6,22.6,'food','cot'],[33,16.4,'treasure','forge']]){const t=idx(x|0,y|0);if(tiles[t]===0&&S.IR[rm].g===S.inGrp)items.set(t,k)}}
  else for(const [t,k] of S.keepItems[ik]||[])items.set(t,k);
  startRoom={x:5,y:5,w:4,h:3,cx:9,cy:8};exitIdx=-MW*400;renderMap();drawTraps()};
 S.hop=(tx,ty)=>{const f=$s('stFade');if(f){f.style.transition='none';f.style.opacity=1;requestAnimationFrame(()=>{f.style.transition='opacity .45s';f.style.opacity=0})}
  for(const p of players)if(p.alive){const s=freeSpot(tx,ty);p.x=s[0];p.y=s[1];p.swing=null;p.dodge=null}updateCam();tone(220,.08,'triangle',.03,330)};
 const fightOn=()=>['gate','gateTalk','escort','nests','knight'].includes(S.state);
 // what can be used here (called from usable())
 S.useWorld=(h)=>{const L=lead();
  if(S.map==='village'){{const u=S.hbUse&&S.hbUse();if(u)return u}for(const k in S.BLD){const b=S.BLD[k];if(!near(b.p[0],b.p[1]+4,22))continue;const r=S.IR[b.room];
    if(fightOn())return{label:'The door is barred',go:()=>S.tip('Every door is barred while the dead are in the village. Drive them off first.')};
    return{label:'Go into '+r.name,go:()=>S.enterBld(k)}}
   return null}
  {const R2=S.ropeAt&&S.ropeAt();if(R2)return{label:R2.up?'Climb the rope':'Climb down the rope',go:()=>S.startRope(R2)}}
  if(S.map!=='inside')return null;
  const rk=S.roomAt(L.x,L.y);if(!rk)return null;
  for(const Ln of S.LINKS)if(Ln.room===rk&&near(Ln.at[0]*T,Ln.at[1]*T,22)){
   if(Ln.under){if(!S.Q.under)return{label:'Trapdoor (bolted from below)',go:()=>S.tip('The trapdoor is bolted. Old Maren keeps the way down shut.')};
    return{label:Ln.label,go:()=>S.startClimb(Ln)}}
   return{label:Ln.label,go:()=>S.startClimb(Ln)}}
  const r=S.IR[rk];if(r.out){const e=S.exitOf(rk);if(near(e[0],e[1]-8,22))return{label:'Leave '+r.name,go:()=>S.leaveBld(rk)}}
  if(rk==='tw2'&&near(5.6*T,29.4*T,26))return{label:"Read Maren's journal",go:()=>S.say([{who:'Narrator',text:'A thick book in a careful old hand. Most pages are lists of oil, wicks and weather.'},{who:'Old Maren (her journal)',text:'"Forty years I have watched the flame. Forty years it has burned steady. This winter it gutters, and the Wardens under the hill grow restless."'},{who:'Old Maren (her journal)',text:'"The Order is gone. If the fire fails, it falls to whoever is left. Gods help them."'},{who:'Aldous',text:'She has known for a long time that this was coming.'}])};
  if(rk==='chapel'&&near(35.5*T,2.9*T+12,30))return{label:'Pray at the altar',go:()=>{if(S.prayed)return S.tip('You have already prayed. Come back another time.');S.prayed=1;for(const p of players)if(p.alive)p.hp=Math.max(p.hp,800);jingle(['C5','E5','G5','C6'],.1,1,1.6);S.say([{who:'Narrator',text:'A warm stillness settles over the four of you. Wounds close and tired arms feel strong again.'}])}};
  if(rk==='forge'&&near(34*T,14.5*T,24))return{label:"Look at Brann's anvil",go:()=>S.say([{who:'Korrin',text:'Good iron, well hammered. Brann knows his trade.'},{who:'Narrator',text:'Notches in the anvil count the swords made for the Watch. The newest ones are deep and hurried.'}])};
  return null};
 S.enterLine=k=>({inn1:'The Lantern Inn: low beams, a warm hearth, and the smell of stew. Stairs in the corner lead up to the rooms.',tw1:'Inside the Dawnfire Tower. Crates of oil, a ladder up to the study, and a trapdoor in the floor.',chapel:'The chapel of Saint Aurel. Candles burn on the altar. It is very quiet in here.',forge:'Brann\'s forge. The fire is banked low, and the air smells of iron and coal.',cot:'A small cottage. Someone keeps a well-stocked larder.'})[k]||'';
 if(!$s('stFade')){const f=document.createElement('div');f.id='stFade';f.style.cssText='position:absolute;inset:0;background:#000;opacity:0;pointer-events:none;z-index:40';($s('stCard')&&false?document.body:document.getElementById('screen')||document.body).append(f)}
 S.outdoorW=()=>S.map==='village'||S.map==='region'||(S.map==='inside'&&(()=>{const L=lead();return L&&S.roomAt(L.x,L.y)==='tw3'})());

 // ---------- small creatures ----------
 // they notice you and run or fly off; sneaking (standing still or creeping up) gets you closer. Arrows and spells hit them
 // on the ground; a bird in the air is out of reach. Each one caught goes into the larder (eat from the journal).
 const CR={rabbit:{spd:2.5,see:78,sc:.55,name:'a rabbit',hop:1},rat:{spd:2.2,see:58,sc:.55,name:'a rat'},frog:{spd:1.8,see:46,sc:.5,name:'a frog',hop:1,water:1},
  crow:{spd:.45,see:70,sc:.7,name:'a crow',fly:1,col:'#26262c',dk:'#141418'},pigeon:{spd:.45,see:60,sc:.7,name:'a pigeon',fly:1,col:'#8a8a98',dk:'#62626e'}};
 S.cr=[];S.drops=[];S.larder=0;
 const spawnCr=(k,far)=>{const D=CR[k];for(let tries=0;tries<60;tries++){const tx=1+(MR()*(MW-2)|0),ty=1+(MR()*(MH-2)|0),t=idx(tx,ty);
   if(D.water){if(tiles[t]!==0||![1,-1,MW,-MW].some(o=>tiles[t+o]===7))continue}else if(tiles[t]!==0)continue;
   if(S.map==='village'&&k!=='crow'&&k!=='pigeon'&&((tx-21)/15.5)**2+((ty-20)/17)**2<.25)continue;
   const x=tx*T+8,y=ty*T+8;if(players.some(p=>p.alive&&Math.hypot(p.x-x,p.y-y)<(far||120)))continue;
   S.cr.push({k,x,y,a:MR()*TAU,st:'idle',t:MR()*200|0,h:0,alert:0,react:6+MR()*14|0,ft:0});return}};
 const WANT={village:{rabbit:6,rat:2,frog:3,crow:4,pigeon:4},inside:{rat:3},under:{rat:3},region:{rabbit:5,crow:4,pigeon:2,frog:2}};
 S.spawnAll=()=>{S.cr=[];S.drops=[];const w=WANT[S.map]||{};for(const k in w)for(let i=0;i<w[k];i++)spawnCr(k,90)};
 const crMove=(c,s,water)=>{const nx=c.x+Math.cos(c.a)*s,ny=c.y+Math.sin(c.a)*s;if(floorAt(nx,ny,water)){c.x=nx;c.y=ny;return true}c.a+=Math.PI*(.5+MR());return false};
 const killCr=c=>{c.dead=true;puff(c.x,c.y,'#9a1c1c',6);tone(900,.06,'square',.03,300);S.drops.push({x:c.x,y:c.y,k:c.k,t:0})};
 const stepCr=()=>{
  for(const c of S.cr){if(c.dead)continue;const D=CR[c.k];c.t++;
   let th=null,td=1e9;for(const p of players)if(p.alive){const d=Math.hypot(p.x-c.x,p.y-c.y);if(d<td){td=d;th=p}}
   const see=D.see*(th&&!th.mv?.5:1);
   if(c.st==='fly'){c.ft++;c.h=Math.min(c.tgtH,c.h+1.1);const sp=2.1+Math.sin(c.t/9)*.3;c.x+=Math.cos(c.a)*sp;c.y+=Math.sin(c.a)*sp;c.a+=Math.sin(c.t/40+c.react)*.03;
    const cx=21*T,cy=20*T;if(Math.hypot(c.x-cx,c.y-cy)>17*T)c.a+=wrapA(Math.atan2(cy-c.y,cx-c.x)-c.a)*.06;
    if(c.ft>220&&td>150){c.st='land';}
    continue}
   if(c.st==='land'){c.h=Math.max(0,c.h-.7);c.x+=Math.cos(c.a)*1.3;c.y+=Math.sin(c.a)*1.3;if(c.h<=0){if(floorAt(c.x,c.y)){c.st='idle';c.h=0;c.alert=0}else{c.st='fly';c.ft=150;c.tgtH=40}}continue}
   if(th&&td<see){if(++c.alert>c.react){if(D.fly){c.st='fly';c.ft=0;c.tgtH=36+MR()*30;c.a=Math.atan2(c.y-th.y,c.x-th.x)+(MR()-.5);tone(1400,.05,'triangle',.02,2200)}
     else if(c.st!=='flee'){c.st='flee';c.ft=50+MR()*50|0;c.a=Math.atan2(c.y-th.y,c.x-th.x)}}}
   else c.alert=Math.max(0,c.alert-1);
   if(c.st==='flee'){c.ft--;if(c.t%11===0)c.a+=(MR()-.5)*1.3;if(th)c.a+=wrapA(Math.atan2(c.y-th.y,c.x-th.x)-c.a)*.12;
    crMove(c,D.spd*(D.hop?.55+.9*Math.abs(Math.sin(c.t/5)):1),D.water);c.h=D.hop?Math.abs(Math.sin(c.t/5))*3:0;if(c.ft<=0&&td>see)c.st='idle'}
   else{c.h=0;if(c.t%90===0&&MR()<.6)c.a+=(MR()-.5)*2.6;if(c.t%170<45){crMove(c,D.spd*.16,D.water);if(D.hop)c.h=Math.abs(Math.sin(c.t/4))*1.5}}}
  // hits: arrows, spells and thrown things on the ground; a weapon swing that catches one before it runs
  for(const s of shots){if(!s.o||!s.o.h||!(s.life>0))continue;for(const c of S.cr){if(c.dead||c.h>14)continue;if(Math.abs(s.x-c.x)<6&&Math.abs(s.y-c.y)<6){killCr(c);s.life=0;break}}}
  for(const p of players){const sw=p.swing;if(!p.alive||!sw||sw.crk||sw.t<sw.dur*.25)continue;sw.crk=1;const reach=(p.h.reach||20)+3;
   for(const c of S.cr){if(c.dead||c.h>10)continue;const dx=c.x-p.x,dy=c.y-p.y,d=Math.hypot(dx,dy);if(d<reach&&(sw.heavy==='spin'||(dx*p.fx+dy*p.fy)/(d||1)>.2))killCr(c)}}
  // picking up what was caught
  for(const d of S.drops){d.t++;if(d.got)continue;for(const p of players)if(p.alive&&Math.hypot(p.x-d.x,p.y-d.y)<13){d.got=1;S.larder++;SFX.food();say('+1 '+CR[d.k].name.replace(/^an? /,'').toUpperCase()+' FOR THE LARDER ('+S.larder+')',1,false);
    if(!S.flags.larderTip){S.flags.larderTip=1;S.tip('Caught game goes into the larder. Open the journal (J, or Story journal in the pause menu) and press E or Y to eat when you need it.',600)}break}}
  S.cr=S.cr.filter(c=>!c.dead);S.drops=S.drops.filter(d=>!d.got&&d.t<60*240);
  if(frame%240===0){const w=WANT[S.map]||{};for(const k in w)if(S.cr.filter(c=>c.k===k).length<w[k])spawnCr(k,200)}};
 S.eat=()=>{if(!S.larder){S.tip('The larder is empty. Hunt rabbits, birds and other small game in the village.');return}S.larder--;for(const p of players)if(p.alive&&p.hp<800)p.hp=Math.min(800,p.hp+150);SFX.food();say('THE PARTY SHARES A MEAL',1,false);if(!$s('stLog').hidden)drawLog()};
 addEventListener('keydown',e=>{if(!STORY.on||$s('stLog').hidden||e.code!=='KeyE')return;e.preventDefault();e.stopImmediatePropagation();S.eat()},true);
 $s('stLog').addEventListener('click',e=>{if(e.target&&e.target.id==='stEat')S.eat()});

 // ---------- chimney smoke ----------
 const stepSmoke=()=>{if(S.map!=='village'){S.smoke.length=0;return}const L=lead(),w=S.wind,wx=Math.cos(w.a)*w.s,wy=Math.sin(w.a)*w.s;
  if(S.detail()>0&&frame%(S.detail()>=2?13:26)===0&&L)for(const c of S.chim)if(Math.hypot(c.x-L.x,c.y-L.y)<420)S.smoke.push({x:c.x+(MR()-.5)*2,y:c.y+(MR()-.5)*2,h:c.h,r:2,t:0,max:110+MR()*50|0,dark:c.dark});
  for(const p of S.smoke){p.t++;p.h+=.3;p.x+=wx*.45+(MR()-.5)*.2;p.y+=wy*.45+(MR()-.5)*.2;p.r+=.06}S.smoke=S.smoke.filter(p=>p.t<p.max)};

 // ---------- the per-frame world step ----------
 // pick-ups are always where you can reach them: anything under a table, a bed or a tree goes to the nearest open floor
 S.itemFix=()=>{if(!items||!S.cols||!S.cols.length)return;const blocked=(x,y)=>S.cols.some(q=>Math.hypot(q[0]-x,q[1]-y)<q[2]+5);const moves=[];
  for(const [t,k] of items){const x=(t%MW)*T+8,y=((t/MW)|0)*T+8;if(!blocked(x,y))continue;let best=null;
   for(let r=1;r<=5&&!best;r++)for(let dy=-r;dy<=r&&!best;dy++)for(let dx=-r;dx<=r;dx++){if(Math.max(Math.abs(dx),Math.abs(dy))!==r)continue;const tx=(t%MW)+dx,ty=((t/MW)|0)+dy;if(tx<1||ty<1||tx>=MW-1||ty>=MH-1)continue;const u=tx+ty*MW;
    if(tiles[u]!==0||items.has(u)||blocked(tx*T+8,ty*T+8))continue;if(S.map==='village'&&S.hbAt&&!!S.hbAt(x,y)!==!!S.hbAt(tx*T+8,ty*T+8))continue;best=u;break}
   if(best!=null)moves.push([t,best,k])}
  for(const [a,b,k] of moves){items.delete(a);items.set(b,k)}};
 S.world=()=>{if(frame%30===7&&S.itemFix)S.itemFix();stepWind();if(S.hbTick)S.hbTick();if(S.sepTick)S.sepTick();if(S.forestTick)S.forestTick();if(S.foeTick)S.foeTick();if(S.swimFx)S.swimFx();if(S.trailTick)S.trailTick();if(S.jumpTick)S.jumpTick();if(S.padJump)S.padJump();if(S.wxTick)S.wxTick();if(S.snowTick)S.snowTick();if((S.trTick&&S.trTick())||(S.climbTick&&S.climbTick()))return;if(S.test){const b=$s('stTestB');if(b&&b.style.display!=='block')b.style.display='block';if(S.fast){const L=lead();if(L&&L.pw)L.pw.speed=Math.max(L.pw.speed||0,30)}}if(S.saveTick)S.saveTick();if(S.edgeGo)S.edgeGo();if(S.compTick){S.compTick();if(frame%20===0)S.orderUI()}try{for(const p of players)if(p.alive)pushOut(p,5);for(const m of mons)if(!m.dead&&!m.boss)pushOut(m,Math.min(8,m.r||6))}catch(e){}
  stepCr();stepSmoke()};
 S.afterGen=()=>{S.deep=false;S.houses=S.map==='village'?HOUSES:S.map==='region'?S.houses:[];if(S.map==='village'){villageLand();villageWorld();S.hbBuildWalls();S.hbCols();S.hbItems();for(const b of S.HB)if(b.chim)S.chim.push({x:b.R.X0+b.chim[0]*T,y:b.R.Y0+b.chim[1]*T,h:S.hbChimTop(b),dark:b.k==='forge'})}else if(S.map==='region')landWorld();else if(S.map!=='inside'){S.cols=[];S.ftiles=[];S.rocks=[];S.reeds=[];S.bushes=[]}
  if(S.map==='village'||S.map==='region')buildBlocks(S.blockItems());else S.blocks=[];S.prayed=0;S.spawnAll();if(S.placeRoad)S.placeRoad();S.foeGroup=null;S.falls2=[];S.fires=[];S.chips=[];S.chopQ=[];S.notch={};if(S.forestFoes)S.forestFoes()};

 // ---------- 3D models: trees, grass, fences, flags, smoke, creatures, furniture ----------
 const treeModel=v=>{const {M,E,F}=yUp();
  if(v===1){F([0,-4,0],[0,52,0],2.6,1.4,'#4a3020');F([0,12,0],[0,32,0],15,5,'#1e4a2a');F([0,24,0],[0,46,0],12,3.4,'#22522e');F([0,36,0],[0,64,0],9,.5,'#285a32');return M}
  if(v===2){F([0,-4,0],[0,44,0],1.9,1.2,'#d8d4c8');for(const y of [10,19,27,36])F([0,y,0],[0,y+.8,0],2,2,'#3a3634');E(0,42,0,10,12,10,'#6a9a3a');E(-5,36,3,7,7,7,'#7aa84a');E(5,47,-2,6,6,6,'#5a8a30');return M}
  F([0,-4,0],[0,38,0],3.4,2.1,'#5a4028');F([0,24,0],[-9,36,3],1.5,.8,'#5a4028');F([0,26,0],[8,38,-2],1.5,.8,'#5a4028');
  E(0,44,0,16,12,15,'#2e5a2a');E(-9,38,4,10,9,10,'#386a30');E(9,40,-5,11,9,11,'#2a5226');E(2,52,2,10,8,10,'#3e7234');E(-3,46,-7,8,7,8,'#335f2c');return M};
 const grassModel=v=>{const {M,E,F}=yUp(),c=['#3e6a2a','#4a7a30','#567e34'];for(let k=0;k<6;k++){const a=k*1.1+v,r=1.2+(k%3)*.7;F([Math.cos(a)*r,0,Math.sin(a)*r],[Math.cos(a)*(r+1.5),4.5+(k%3)*1.6,Math.sin(a)*(r+1.5)],.55,.05,c[k%3])}
  if(v===2){E(1.5,6,0,.9,.9,.9,'#e8d860');E(-1.2,5,1,.8,.8,.8,'#f0f0f0')}if(v===3){E(0,6.5,0,1,1,1,'#c84a6a')}return M};
 const fenceModel=()=>{const {M,B,F}=yUp(),c='#6a4a2a';for(const x of [-8,0])F([x,0,0],[x,12,0],.9,.75,c);B(0,5,0,8,.55,.35,'#7a5a34');B(0,9.5,0,8,.55,.35,'#7a5a34');return M};
 const flagModel=(ph,ab,pole)=>{const {M,E}=mkModel(),P=pole;M.push(partF([0,0,0],[0,0,P],.75,.55,'#4a3a28'));E(0,0,P+.9,1.1,1.1,1.1,'#d8b050');
  const amp=[1.2,2.4,3.4][ab],lift=[.25,.6,.95][ab],N=10,L=16,H=9,ta=ph/16*TAU,pt=[];
  for(let i=0;i<=N;i++){const u=i/N,wv=Math.sin(ta-u*4.2)*amp*Math.pow(u,1.1),sag=(1-lift)*Math.pow(u,1.4)*9,x=u*L*(.75+.25*lift)+.4-Math.abs(wv)*.12,z=P-1.2-sag+Math.sin(ta*.5-u*3)*.5*u;pt.push([x,wv,z,u])}
  for(let i=0;i<N;i++){const a=pt[i],b=pt[i+1],h0=H*(1-.15*a[3]),h1=H*(1-.15*b[3]);
   M.push(partS([[a[0],a[1],a[2]],[b[0],b[1],b[2]],[b[0],b[1],b[2]-h1/2],[a[0],a[1],a[2]-h0/2]],.22,i%2?'#b02c26':'#b8302a'));
   M.push(partS([[a[0],a[1],a[2]-h0/2],[b[0],b[1],b[2]-h1/2],[b[0],b[1],b[2]-h1],[a[0],a[1],a[2]-h0]],.22,i%2?'#d8b030':'#e8c040'))}
  return M};
 const smokeModel=r=>{const {M,E}=mkModel();E(0,0,0,r,r,r*.85,'#8a8a90');return M};
 const crModel=(k,fr)=>{const {M,E}=mkModel(),D=CR[k];
  if(k==='rabbit'){const c='#8a6a4a';E(0,0,4,3,4.6,3.2,c);E(0,4.2,6.6,2.3,2.6,2.3,c);E(-.9,3.4,10,.6,.7,2.6,'#7a5a3a');E(.9,3.4,10,.6,.7,2.6,'#7a5a3a');E(-1.2,5.6,7.2,.45,.45,.45,'#111');E(1.2,5.6,7.2,.45,.45,.45,'#111');E(0,-4.7,5,1.4,1.4,1.4,'#e8e0d0');E(-1.7,1.6,.9,1,2.2,.9,c);E(1.7,1.6,.9,1,2.2,.9,c)}
  else if(k==='rat'){const c='#4a4038';E(0,0,2.2,2,4,2,c);E(0,4,2.4,1.3,2.2,1.3,'#5a4a40');E(-1,3,3.6,.8,.3,.8,'#a07a70');E(1,3,3.6,.8,.3,.8,'#a07a70');for(let i=0;i<5;i++)E(Math.sin(i*.9+fr)*.6,-4.5-i*1.3,1,.35,.8,.35,'#a07a70')}
  else if(k==='frog'){E(0,0,1.8,2.6,2.8,1.6,'#4a8a3a');E(-1.2,1.8,3.2,.8,.8,.8,'#e8e870');E(1.2,1.8,3.2,.8,.8,.8,'#e8e870');E(-1.3,2.3,3.4,.35,.35,.35,'#111');E(1.3,2.3,3.4,.35,.35,.35,'#111');E(-2.4,-1.4,.8,1.2,2.2,.8,'#3a7a2a');E(2.4,-1.4,.8,1.2,2.2,.8,'#3a7a2a')}
  else{const c=D.col,dk=D.dk;E(0,0,0,1.6,3.2,1.7,c);E(0,3,1.3,1.3,1.3,1.3,c);E(0,4.3,1.1,.4,1,.35,'#d8a030');E(-.7,3.6,1.8,.3,.3,.3,'#eee');E(.7,3.6,1.8,.3,.3,.3,'#eee');E(0,-3.8,.3,1.1,1.8,.3,c);
   if(fr===0){E(-1.5,-.2,.6,.5,2.6,1.1,dk);E(1.5,-.2,.6,.5,2.6,1.1,dk);E(-.6,0,-2,.25,.25,1.2,'#d8a030');E(.6,0,-2,.25,.25,1.2,'#d8a030')}
   else{const z=fr===1?2.4:-1.2;E(-3.6,0,z,3.4,1.7,.35,dk);E(3.6,0,z,3.4,1.7,.35,dk)}}
  return M};
 const furnModel=(k)=>{const {M,B,E,F}=yUp(),wd='#6a4626',wd2='#7a5430',dk='#3a2414';
  if(k==='table'){B(0,11,0,9,1,6,wd2);for(const [x,z] of [[-7,-4],[7,-4],[-7,4],[7,4]])F([x,0,z],[x,10,z],.9,.9,wd);E(-3,13,1,1.2,1.4,1.2,'#a8a8a8');E(4,12.6,-2,2,.6,2,'#e8e0c8')}
  else if(k==='stool'){F([0,0,0],[0,6,0],2.4,2,wd);B(0,6.5,0,3,.6,3,wd2)}
  else if(k==='bar'){B(0,6,0,30,6,4,'#5a3a1e');B(0,12.4,0,31,.8,4.8,wd2);for(const x of [-18,-6,7,20])F([x,13,0],[x,16,0],1.2,1.1,'#a8a8a8')}
  else if(k==='barrel'){F([0,0,0],[0,14,0],5,5,wd);for(const y of [2.5,11])F([0,y,0],[0,y+.8,0],5.3,5.3,'#2a2a2a')}
  else if(k==='crate'){B(0,6,0,6,6,6,'#8a6a3a');B(0,6,6.1,6.2,.6,.2,dk);B(0,6,-6.1,6.2,.6,.2,dk)}
  else if(k==='hearth'){B(0,12,0,12,12,4,'#6a6258');B(0,7,4.2,7,6,.4,'#1a0a04');E(0,4,4.3,5,3.5,.5,'#ff7a28',1);E(0,3,4.5,3,2,.5,'#ffd070',1);B(0,24.5,0,13,1,5,'#5a5248')}
  else if(k==='bed'){B(0,4,0,7,4,11,wd);B(0,8.6,1.5,7.2,.8,9,'#7a2a2a');E(0,9.4,-8,5,1.5,2.5,'#e8e0d0');B(0,9,-11.2,7.5,9,.8,wd)}
  else if(k==='shelf'){B(0,16,0,3,16,10,'#5a3a1e');for(const y of [6,14,22,30])for(let i=0;i<6;i++)B(2.6,y+2.4,-8+i*3.2,.6,2.4,1.3,['#8a2a2a','#2a4a7a','#6a5a2a','#3a6a3a'][(i+y)%4])}
  else if(k==='desk'){B(0,11,0,6,1,10,wd2);for(const [x,z] of [[-5,-8],[5,-8],[-5,8],[5,8]])F([x,0,z],[x,10,z],.9,.9,wd);B(0,12.6,0,3.4,.6,4.4,'#8a2a2a');B(0,13.2,0,3,.2,4,'#e8e0c8');F([2,12,-7],[2,16,-7],.5,.5,'#e8e0c8');E(2,17,-7,.6,.6,1,'#ffd070',1)}
  else if(k==='pew'){B(0,6,0,22,.8,3.6,wd2);B(0,10,-3.4,22,4.5,.6,wd);for(const x of [-20,0,20])B(x,3,0,.8,3,3,wd)}
  else if(k==='altar'){B(0,8,0,12,8,5,'#d8d0c0');B(0,16.3,0,12.5,.3,5.5,'#8a1a2a');for(const x of [-8,8]){F([x,16.6,0],[x,22,0],.6,.6,'#e8e0c8');E(x,23,0,.7,.7,1.2,'#ffd070',1)}B(0,24,-5.5,4,8,.5,'#d8b050')}
  else if(k==='forgeH'){B(0,8,0,12,8,9,'#6a4034');B(0,16.3,0,9,.6,6,'#ff6a20',1);F([0,17,0],[0,30,0],10,3,'#3a3430')}
  else if(k==='anvil'){B(0,3,0,3,3,2.4,'#3a3a3a');B(0,7,0,7,1.6,2.8,'#4a4a50');F([7,7,0],[11,7,0],1.6,.2,'#4a4a50')}
  else if(k==='rack'){B(0,12,0,10,12,.8,wd);for(const x of [-6,-2,2,6])F([x,4,1],[x,22,1],.5,.3,'#b8b8c0')}
  else if(k==='brazier'){F([0,0,0],[0,10,0],4,10,'#3a3430');const lit=S.flags.relit?1:.45;E(0,14+4*lit,0,7*lit,11*lit,7*lit,'#ff8a2a',1);E(0,15+5*lit,0,4*lit,7*lit,4*lit,'#ffe070',1)}
  else if(k==='stairsUp'){for(let i=0;i<8;i++)B(0,(i+1)*1.5,13-(i+.5)*3.2,20,(i+1)*1.5,1.6,i%2?wd2:wd);B(21,13,0,1,13,13,dk)}
  else if(k==='stairsDown'){B(0,.15,0,20,.15,12,'#050403');for(let i=0;i<4;i++)B(0,.3-i*.01,-10+i*5,19,.1,1.2,'#2a1a0e');for(const x of [-20,20])F([x,0,12],[x,12,12],.8,.8,wd);B(0,12,12,20,.6,.6,wd2)}
  else if(k==='ladder'){for(const x of [-4.5,4.5])F([x,0,2],[x,50,.3],.7,.7,wd2);for(let y=3;y<49;y+=3.6)F([-4.5,y,2-y*.034],[4.5,y,2-y*.034],.45,.45,wd);B(0,49.6,-1,8,.4,8,'#050403');B(0,49.4,-1,9.5,.3,.8,wd2)}
  else if(k==='hatch'){B(0,.12,0,7.4,.12,7.4,'#030202');for(const x of [-3,3])F([x,-4,4.5],[x,10,5.5],.55,.55,wd2);for(const y of [2,6])F([-3,y,4.8],[3,y,5],.4,.4,wd);B(0,.3,0,8.4,.3,.7,dk);B(0,.3,0,.7,.3,8.4,dk);B(0,6.5,-8.4,7,6.5,.35,wd);for(const y of [2,6.5,11])B(0,y,-8.9,6.6,.4,.12,dk);E(0,9,-9.1,.8,.8,.8,'#a8a8a8')}
  else if(k==='dframe'){B(0,23.6,-.7,7.4,1,.7,dk);for(const x of [-6.6,6.6])B(x,11.5,-.7,.8,11.5,.7,dk);B(0,11.5,.4,6,11.5,.3,'#050302')}
  else if(k==='dleaf'){B(6,11.5,-.5,6,11.5,.5,'#5a3418');for(const y of [5,17])B(6,y,-1.05,5.6,.5,.12,'#3a2010');E(9.6,11,-1.1,.7,.7,.7,'#d8b050')}
  else if(k==='dhole'){B(0,11.5,.6,6.2,11.6,.4,'#050302')}
  else if(k==='door'){B(0,11.5,-.5,6,11.5,.5,'#5a3418');B(0,23.6,-.7,7.4,1,.7,dk);for(const x of [-6.6,6.6])B(x,11.5,-.7,.8,11.5,.7,dk);E(3.6,11,-1.1,.7,.7,.7,'#d8b050')}
  return M};
 S.worldModels=(add,inR)=>{try{if(S.forestModels)S.forestModels(add,inR);if(S.snowModels)S.snowModels(add,inR);if(S.ropeModels)S.ropeModels(add,inR);if(S.vistaModels)S.vistaModels(add);if(S.landModels)S.landModels(add,inR);
  const w=S.wind,F=[-Math.cos(w.a),-Math.sin(w.a)],FL=[Math.sin(w.a),-Math.cos(w.a)];
  const ey=V3.eye,eD=(x,y)=>ey?Math.hypot(x-ey[0],y-ey[2]):999;
  if(S.map==='village'||S.map==='region'){
   const Ld=lead(),occ=(x,y)=>{if(!ey||!Ld)return 99;const ax=ey[0],az=ey[2],bx=Ld.x-ax,bz=Ld.y-az,L2=bx*bx+bz*bz||1,u=((x-ax)*bx+(y-az)*bz)/L2;if(u<0||u>1.05)return 99;return Math.hypot(ax+bx*u-x,az+bz*u-y)};
   for(const t of S.trees){if(S.map==='region'||t.wall||!inR(t.x,t.y,60)||S.treeBad(t.x,t.y))continue;if(S.blocksView(t.x,t.y,t.sc))continue;const a=1;add('tree'+t.v+'w',()=>treeModel(t.v),t.x,t.y,{f:F,sc:t.sc,tilt:w.s*(.02+.025*Math.sin(frame/50+t.sd)),a})}
   const fc=V3.fol||{x:V3.fx,y:V3.fz},cx=fc.x/T|0,cy=fc.y/T|0;
   if(S.detail()>=1)for(let y=cy-7;y<=cy+7;y++)for(let x=cx-9;x<=cx+9;x++){if(!tileFloor(x,y)||gmap[idx(x,y)]||(S.map==='village'&&S.hbTile(x,y)))continue;const hv=h32(x,y,5);if(hv>(S.map==='region'?.15:.13)*(S.detail()>=2?1:.5))continue;if(S.rB){const bb=S.rB[idx(x,y)];if(bb==='road'||bb==='beach')continue}const X=x*T+4+h32(x,y,6)*8,Y=y*T+4+h32(x,y,7)*8;if(!inR(X,Y,8)||eD(X,Y)<46)continue;const v=hv<.03?2:hv<.05?3:hv<.12?0:1;
    add('grs'+v+'g',()=>grassModel(v),X,Y,{f:F,tilt:w.s*(.1+.1*Math.sin(frame/22+hv*40)),sc:.9})}
   for(const f of S.fences){if(S.map==='region'||!inR(f.x,f.y,14))continue;if(f.st)add('swall',wallModel,f.x,f.y,{f:f.d==='h'?[0,1]:[1,0]});else add('fence'+'p',()=>fenceModel(),f.x+(f.d==='h'?4:0),f.y+(f.d==='v'?4:0),{f:f.d==='h'?[0,1]:[1,0]})}
   S.flagT=(S.flagT||0)+.0;const ph=(Math.floor(frame*(.18+.32*w.s))%16+16)%16,ab=w.s<.38?0:w.s<.68?1:2;
   for(const f of S.flags2){if(!inR(f.x,f.y,30))continue;add('flg'+ph+'_'+ab+'_'+f.pole+'f',()=>flagModel(ph,ab,f.pole),f.x,f.y,{f:FL,lift:f.lift})}
   for(const p of S.smoke){if(!inR(p.x,p.y,12))continue;const r=Math.min(7,2+(p.r|0)),a=(p.dark?.7:.55)*Math.min(1,p.t/12)*(1-p.t/p.max);add('smk'+r+'s',()=>smokeModel(r),p.x,p.y,{lift:p.h,a})}}
  if(S.map==='inside'){
   for(const f of FURN){const [k,x,y,fc]=f;if(k==='brazier'||!myF(f)||!inR(x*T,y*T,30))continue;add('fn'+k+'f',()=>furnModel(k),x*T,y*T,{f:fc||[0,1]})}
   for(const L of S.LINKS){if(S.IR[L.room].g!==S.inGrp||!inR(L.mp[0]*T,L.mp[1]*T,40))continue;add('fn'+L.m+'f',()=>furnModel(L.m),L.mp[0]*T,L.mp[1]*T,{f:L.f})}
   for(const k of S.IRK){const r=S.IR[k];if(!r.out||r.g!==S.inGrp)continue;const e=S.exitOf(k);if(!inR(e[0],e[1],20))continue;const a=S.doorA['i:'+k]||0;if(!a){add('fndoorf',()=>furnModel('door'),e[0],e[1],{f:[0,1]});continue}add('fndframef',()=>furnModel('dframe'),e[0],e[1],{f:[0,1]});add('fndleaff',()=>furnModel('dleaf'),e[0]-6,e[1],{f:[Math.sin(a),Math.cos(a)]})}
   for(const k in S.BLD){const a=S.doorA['v:'+k]||0;if(!a||S.map!=='village')continue;const b=S.BLD[k];add('fndholef',()=>furnModel('dhole'),b.p[0],b.p[1],{f:[0,1]});add('fndleaff',()=>furnModel('dleaf'),b.p[0]-6,b.p[1]+1,{f:[-Math.sin(a),Math.cos(a)]})}
   if(S.inGrp==='tower'&&S.beaconModels)S.beaconModels(add,inR);
   S.flagT=(S.flagT||0)+.0;const ph=(Math.floor(frame*(.18+.32*w.s))%16+16)%16,ab=w.s<.38?0:w.s<.68?1:2;if(S.inGrp==='tower'&&inR(43*T,27.6*T,30))add('flg'+ph+'_'+ab+'_40f',()=>flagModel(ph,ab,40),43*T,27.6*T,{f:FL})}
  for(const c of S.cr){if(!inR(c.x,c.y,10))continue;const D=CR[c.k],fr=D.fly?(c.st==='fly'||c.st==='land'?1+((c.t>>2)&1):0):((c.t>>3)&1);add('cr'+c.k+fr+'c',()=>crModel(c.k,fr),c.x,c.y,{f:[Math.cos(c.a),Math.sin(c.a)],sc:D.sc,lift:c.h+(D.fly?3.2*D.sc:0)})}
  for(const d of S.drops){if(!inR(d.x,d.y,10))continue;const D=CR[d.k];add('cr'+d.k+'0c',()=>crModel(d.k,0),d.x,d.y,{f:[1,0],sc:D.sc,tilt:1.5,lift:1})}
 }catch(e){}};

 // ---------- the flat view: grass and flowers painted into the map, furniture from above; creatures, smoke and leaves drawn live ----------
 S.paintWorld=()=>{const g=mg;g.save();
  if(S.map==='village'||S.map==='region'){for(let y=1;y<MH-1;y++)for(let x=1;x<MW-1;x++){if(tiles[idx(x,y)]!==0)continue;if(S.map==='region'){const pv=S.vnW(x,y);if(pv>.62||pv<.3){mg.fillStyle=pv>.62?'rgba(80,110,50,.18)':'rgba(30,40,20,.22)';mg.fillRect(x*T,y*T,T,T)}}for(let k=0;k<5;k++){const q=h32(x,y,20+k);if(q>.55)continue;const X=x*T+h32(x,y,40+k)*15,Y=y*T+h32(x,y,60+k)*15;g.fillStyle=q<.04?(k%2?'#e8d860':'#e8e8f0'):q<.3?'rgba(70,120,48,.55)':'rgba(40,80,30,.5)';g.fillRect(X,Y,1,q<.04?1:2)}}
   for(const f of S.fences){g.fillStyle='#5a3e22';if(f.d==='h')g.fillRect(f.x-8,f.y-1,16,2);else g.fillRect(f.x-1,f.y-8,2,16);g.fillStyle='#3a2414';g.fillRect(f.x-1.5,f.y-1.5,3,3)}}
  if(S.map==='inside'){const C={table:['#7a5430',18,12],stool:['#6a4626',5,5],bar:['#5a3a1e',60,8],barrel:['#6a4626',10,10],crate:['#8a6a3a',12,12],hearth:['#6a6258',24,8],bed:['#7a2a2a',14,22],shelf:['#5a3a1e',20,6],desk:['#7a5430',12,20],pew:['#7a5430',44,7],altar:['#d8d0c0',24,10],forgeH:['#a04a24',24,18],anvil:['#4a4a50',14,6],rack:['#6a4626',20,2],brazier:['#3a3430',18,18]};
   for(const f of FURN){const [k,x,y,fc]=f,c=C[k];if(!c||!myF(f))continue;const rot=fc&&fc[0]!==0,w=rot?c[2]:c[1],d=rot?c[1]:c[2];g.fillStyle='#1a0e06';g.fillRect(x*T-w/2-1,y*T-d/2-1,w+2,d+2);g.fillStyle=c[0];g.fillRect(x*T-w/2,y*T-d/2,w,d);
    if(k==='bed'){g.fillStyle='#e8e0d0';g.fillRect(x*T-w/2+2,y*T-d/2+2,w-4,4)}if(k==='hearth'||k==='forgeH'||k==='brazier'){g.fillStyle='#ff7a28';g.fillRect(x*T-4,y*T-3,8,6)}}
   for(const L of S.LINKS){if(S.IR[L.room].g!==S.inGrp)continue;const X=L.mp[0]*T,Y=L.mp[1]*T;if(L.m==='stairsUp'||L.m==='stairsDown'){for(let i=0;i<6;i++){g.fillStyle=i%2?'#7a5430':'#5a3a1e';g.fillRect(X-20,Y-12+i*4,40,4)}}else if(L.m==='ladder'){g.fillStyle='#7a5430';g.fillRect(X-5,Y-2,2,10);g.fillRect(X+3,Y-2,2,10);for(let i=0;i<3;i++)g.fillRect(X-5,Y+i*3,10,1)}else{g.fillStyle='#3a2414';g.fillRect(X-8,Y-8,16,16);g.fillStyle='#6a4626';g.fillRect(X-7,Y-7,14,14)}}
   for(const k of S.IRK){const r=S.IR[k];if(!r.out||r.g!==S.inGrp)continue;const e=S.exitOf(k);g.fillStyle='#5a3418';g.fillRect(e[0]-6,e[1]-3,12,3)}}
  g.restore()};
 const leaves=[];for(let i=0;i<34;i++)leaves.push({x:MR()*400,y:MR()*300,r:MR()*TAU,c:['#8a6a2a','#6a7a2a','#a8783a','#5a4a2a','#9a9a8a'][i%5],s:.6+MR()*.8});
 S.drawWorld=(cx,cy)=>{try{const out=S.outdoorW(),is3=!!V3.proj;
  if(!is3){ // creatures, catches and smoke in the flat view
   for(const d of S.drops){const q=SP(d.x,d.y,cx,cy);ctx.fillStyle='#5a3a2a';ctx.fillRect(q[0]-3,q[1]-1,6,3);ctx.fillStyle='#9a1c1c';ctx.fillRect(q[0]-1,q[1],2,1)}
   for(const c of S.cr){const q=SP(c.x,c.y,cx,cy),D=CR[c.k];if(q[0]<-10||q[1]<-10||q[0]>VW+10||q[1]>VH+10)continue;const y=q[1]-c.h*.8;
    if(c.h>4){ctx.fillStyle='rgba(0,0,0,.25)';ctx.fillRect(q[0]-2,q[1]-1,4,2)}
    if(D.fly){ctx.fillStyle=D.col;if(c.st==='fly'||c.st==='land'){const f=(c.t>>2)&1;ctx.fillRect(q[0]-1,y-1,3,2);ctx.fillRect(q[0]-4,y-(f?3:0),3,1);ctx.fillRect(q[0]+2,y-(f?3:0),3,1)}else{ctx.fillRect(q[0]-2,y-2,4,3);ctx.fillStyle='#d8a030';ctx.fillRect(q[0]+Math.sign(Math.cos(c.a))*2,y-2,1,1)}}
    else if(c.k==='rabbit'){ctx.fillStyle='#8a6a4a';ctx.fillRect(q[0]-3,y-2,6,4);ctx.fillRect(q[0]-1,y-5,1,3);ctx.fillRect(q[0]+1,y-5,1,3);ctx.fillStyle='#e8e0d0';ctx.fillRect(q[0]-3-Math.sign(Math.cos(c.a)),y-1,1,1)}
    else if(c.k==='rat'){ctx.fillStyle='#4a4038';ctx.fillRect(q[0]-2,y-1,5,3);ctx.fillStyle='#a07a70';ctx.fillRect(q[0]-5,y,3,1)}
    else{ctx.fillStyle='#4a8a3a';ctx.fillRect(q[0]-2,y-2,5,4);ctx.fillStyle='#e8e870';ctx.fillRect(q[0]-1,y-2,1,1);ctx.fillRect(q[0]+1,y-2,1,1)}}
   for(const p of S.smoke){const q=SP(p.x,p.y-p.h*.8,cx,cy);ctx.fillStyle=p.dark?`rgba(60,60,64,${.45*(1-p.t/p.max)})`:`rgba(150,150,156,${.35*(1-p.t/p.max)})`;ctx.beginPath();ctx.arc(q[0],q[1],p.r*1.2,0,TAU);ctx.fill()}}
  if(out){ // leaves and dust blowing through the air
   const w=S.wind;let wx=Math.cos(w.a),wy=Math.sin(w.a);if(is3){const y=V3.yaw,rx=Math.cos(y),ry=Math.sin(y),fx=Math.sin(y),fy=-Math.cos(y);const a=wx*rx+wy*ry,b=-(wx*fx+wy*fy);wx=a;wy=b*.5}
   const n=Math.round(leaves.length*Math.min(1,.2+w.s)*[0,.5,1][S.detail()]);for(let i=0;i<n;i++){const l=leaves[i],sp=(1.2+w.s*3.2)*l.s;l.x+=wx*sp+Math.sin(frame/13+i)*.4;l.y+=wy*sp+Math.cos(frame/17+i)*.5+.15;l.r+=.08*l.s;
    if(l.x<-6)l.x=VW+5;if(l.x>VW+6)l.x=-5;if(l.y<-6)l.y=VH+5;if(l.y>VH+6)l.y=-5;ctx.save();ctx.translate(l.x,l.y);ctx.rotate(l.r);ctx.fillStyle=l.c;ctx.fillRect(-1.5,-.7,3,1.4);ctx.restore()}}
 }catch(e){}};


 // ================= the map of Aldermere: the whiteboard's map drawing, run again, keeping what it places =================
 // Same seed and the same sequence of random draws as the drawing on the world-map whiteboard, so the world matches it.
 const MAPGEN=()=>{
  var s=7;function R(){s|=0;s=s+0x6D2B79F5|0;var t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}
  function U(a,b){return a+(b-a)*R()}function n(v){return Math.round(v)}
  var PA='#ecdcb2',INK='#4a3220',RED='#a8281e',SEA='#dfd5b4',o=[];
  var K={mts:[],hills:[],trees:[],marsh:[],fields:[],rivers:[],roads:[],red:[],villages:[],towers:[],ruins:[],lakes:[],isles:[]};
  function P(d,a){o.push("<path d='"+d+"' "+(a||'')+"/>")}
  function pl(p,c){var d='M'+n(p[0][0])+' '+n(p[0][1]);for(var i=1;i<p.length;i++)d+='L'+n(p[i][0])+' '+n(p[i][1]);return d+(c?'Z':'')}
  function noisy(p,a,st){var r=[];for(var i=0;i<p.length-1;i++){var x1=p[i][0],y1=p[i][1],x2=p[i+1][0],y2=p[i+1][1],k=Math.max(1,Math.floor(Math.hypot(x2-x1,y2-y1)/st));for(var q=0;q<k;q++){var t=q/k;r.push([x1+(x2-x1)*t+U(-a,a),y1+(y2-y1)*t+U(-a,a)])}}r.push(p[p.length-1]);return r}
  function sc(cx,cy,rx,ry,k,av){var r=[],g=0;av=av||[];while(r.length<k&&g<k*20){g++;var a=U(0,6.283),d=Math.sqrt(R()),x=cx+rx*d*Math.cos(a),y=cy+ry*d*Math.sin(a),ok=1;for(var j=0;j<av.length;j++)if(Math.hypot(x-av[j][0],y-av[j][1])<av[j][2])ok=0;if(ok)r.push([x,y])}return r.sort(function(a,b){return a[1]-b[1]})}
  function blob(cx,cy,rx,ry,j){var p=[];for(var a=0;a<360;a+=20){var t=a*Math.PI/180,m=U(1-j,1+j);p.push([cx+rx*m*Math.cos(t),cy+ry*m*Math.sin(t)])}return p}
  o.push("<rect x='0' y='0' width='1800' height='1300' fill='"+PA+"' stroke='none'/>");
  for(var i=0;i<40;i++){var b=sc(900,650,880,640,1);o.push("<ellipse cx='"+n(b[0][0])+"' cy='"+n(b[0][1])+"' rx='"+n(U(30,120))+"' ry='"+n(U(20,70))+"' fill='#d9c48f' fill-opacity='"+U(.05,.14).toFixed(2)+"' stroke='none'/>")}
  var coast=noisy([[330,30],[360,140],[300,260],[340,380],[280,470],[330,560],[300,660],[250,760],[310,840],[270,930],[330,1030],[300,1120],[380,1200],[420,1272]],8,14);K.coast=coast;
  P(pl([[30,30]].concat(coast,[[30,1270]]),1),"fill='"+SEA+"' stroke='none'");
  var w='';sc(150,640,115,600,140,[[170,1140,105],[205,540,55],[150,700,60],[190,980,45],[210,420,40],[120,860,30],[110,300,26],[230,1210,30],[150,620,90]]).forEach(function(p){if(p[0]<270)w+='M'+n(p[0])+' '+n(p[1])+'q5 -5 10 0t10 0'});P(w,"stroke-width='1.1'");
  P(pl(coast),"stroke-width='3'");
  [[8,1.3],[17,1],[27,.7],[38,.5]].forEach(function(r){P(pl(coast.filter(function(_,i){return i%2==0}).map(function(p){return[p[0]-r[0],p[1]]})),"stroke-width='"+r[1]+"'")});
  [[150,700,42],[190,980,28],[120,860,16],[210,420,22],[110,300,14],[230,1210,18],[85,520,12],[250,1080,10]].forEach(function(c){var p=blob(c[0],c[1],c[2],c[2]*.7,.22);K.isles.push(c);P(pl(p,1),"fill='"+PA+"' stroke-width='2.2'");P(pl(p.map(function(q){return[c[0]+(q[0]-c[0])*1.35,c[1]+(q[1]-c[1])*1.35]}),1),"stroke-width='.8'");P(pl(p.map(function(q){return[c[0]+(q[0]-c[0])*1.7,c[1]+(q[1]-c[1])*1.7]}),1),"stroke-width='.5'");if(c[2]>20){sc(c[0],c[1],c[2]*.5,c[2]*.3,3).forEach(function(t){P('M'+n(t[0]-6)+' '+n(t[1])+'q6 -8 12 0',"stroke-width='1.2'")})}});
  [[1160,760,48,22],[470,560,28,14],[1380,1150,30,14]].forEach(function(c){var p=blob(c[0],c[1],c[2],c[3],.12);K.lakes.push(c);P(pl(p,1),"fill='"+SEA+"' stroke-width='2'");P(pl(p.map(function(q){return[c[0]+(q[0]-c[0])*.72,c[1]+(q[1]-c[1])*.72]}).slice(1,8)),"stroke-width='.7'")});
  var d='';sc(900,165,540,115,160,[[900,150,150]]).forEach(function(p){d+='M'+n(p[0])+' '+n(p[1])+'l'+n(U(7,15))+' '+n(U(-3,3))+'l'+n(U(3,7))+' '+n(U(2,5))});P(d,"stroke-width='1'");
  d='';sc(900,175,500,95,50,[[900,150,170]]).forEach(function(p){d+='M'+n(p[0])+' '+n(p[1])+'v-15m0 6l-6 -5m6 1l5 -6m-5 -2l-3 -3'});P(d,"stroke-width='1.4'");
  d='';sc(900,160,520,100,90,[[900,150,160]]).forEach(function(p){d+='M'+n(p[0])+' '+n(p[1])+'h1'});P(d,"stroke-width='2.2'");
  [[92,1.3],[118,1],[146,.7],[176,.5],[210,.4]].forEach(function(r){var p=[];for(var a=0;a<360;a+=12){var t=a*Math.PI/180;p.push([900+r[0]*1.45*Math.cos(t)+U(-7,7),150+r[0]*.72*Math.sin(t)+U(-5,5)])}P(pl(p,1),"stroke-width='"+r[1]+"' stroke-dasharray='6 5'")});
  var mts=[];function chain(c,k,h0,h1,j){var seg=[],tot=0;for(var i=0;i<c.length-1;i++){var L=Math.hypot(c[i+1][0]-c[i][0],c[i+1][1]-c[i][1]);seg.push(L);tot+=L}for(var q=0;q<k;q++){var t=U(0,tot),acc=0,x,y;for(var i=0;i<seg.length;i++){if(acc+seg[i]>=t){var u=(t-acc)/seg[i];x=c[i][0]+(c[i+1][0]-c[i][0])*u;y=c[i][1]+(c[i+1][1]-c[i][1])*u;break}acc+=seg[i]}var h=U(h0,h1);mts.push([x+U(-j,j),y+U(-j,j),h,h*U(1.2,1.6)])}}
  chain([[1120,330],[1300,300],[1480,330],[1620,420],[1680,560],[1650,720]],110,40,82,40);
  chain([[1160,380],[1330,400],[1520,470],[1580,620]],40,24,44,18);
  chain([[460,300],[700,288],[835,305]],40,22,46,16);chain([[965,305],[1100,318]],18,22,44,14);
  chain([[1560,850],[1690,990]],22,20,36,18);chain([[1180,420],[1260,500]],12,16,28,12);chain([[400,1180],[560,1220]],12,16,28,10);
  mts=mts.filter(function(m){return!(m[0]>1370&&m[0]<1470&&m[1]>335&&m[1]<435)}).sort(function(a,b){return a[1]-b[1]});K.mts=mts;
  mts.forEach(function(m){var x=m[0],y=m[1],h=m[2],wd=m[3],lx=U(-.08,.08)*wd,px=x+lx,py=y-h,dd='M'+n(x-wd/2)+' '+n(y)+'L'+n(px)+' '+n(py)+'L'+n(x+wd/2)+' '+n(y),k=wd>55?4:wd>35?3:2,sh='M'+n(px)+' '+n(py)+'L'+n(x+wd/2)+' '+n(y)+'L'+n(px+wd*.06)+' '+n(y)+'Z';for(var i=1;i<=k;i++){var t=i/(k+1),sx=px+(x+wd/2-px)*t,sy=py+(y-py)*t;dd+='M'+n(sx)+' '+n(sy)+'l'+n(-wd*.1-(sx-px)*.2)+' '+n((y-sy)*.8)}dd+='M'+n(px)+' '+n(py)+'l'+n(-wd*.1)+' '+n(h*.3)+'l'+n(wd*.05)+' '+n(h*.15);o.push("<path d='"+dd.split('M').slice(0,2).join('M')+"Z' fill='"+PA+"' stroke='none'/>");P(sh,"fill='#d8c493' stroke='none'");P(dd,"stroke-width='1.5'");if(h>60)P('M'+n(px-5)+' '+n(py+9)+'l5 -9l6 10',"fill='#f7f0dc' stroke-width='1'")});
  d='';[[1000,1150,210,65,26],[600,860,130,75,22],[1260,760,130,85,20],[1200,480,90,42,10],[560,1080,100,55,14],[1500,1180,130,50,16],[760,640,70,40,8],[1080,920,90,40,10]].forEach(function(c){sc(c[0],c[1],c[2],c[3],c[4],[[930,1180,42],[1160,760,62],[850,1000,50]]).forEach(function(p){var ww=U(18,30);K.hills.push([p[0]+ww/2,p[1],ww]);d+='M'+n(p[0])+' '+n(p[1])+'q'+n(ww/2)+' '+n(-ww*.6)+' '+n(ww)+' 0m'+n(-ww*.35)+' '+n(-ww*.15)+'l3 4m-'+n(ww*.3)+' -'+n(ww*.1)+'l2 4'})});P(d,"stroke-width='1.4'");
  function trees(cx,cy,rx,ry,k,av,big){var d='';sc(cx,cy,rx,ry,k,av).forEach(function(p){var r=n(U(5,7.5)*(big||1)),tk=n(r*.8);K.trees.push([p[0],p[1],r]);d+='M'+n(p[0])+' '+n(p[1]+r+tk)+'v-'+tk+'a'+r+' '+r+' 0 1 1 0 -'+2*r+'a'+r+' '+r+' 0 1 1 0 '+2*r});return d}
  var WW=[[560,470,42],[470,560,34]];for(var bnd=0;bnd<8;bnd++)P(trees(560,300+bnd*44+22,250,22,48,WW,1.1),"fill='"+PA+"' stroke-width='1.2'");
  [[1180,1000,90,48,60],[700,1170,75,38,40],[1250,580,65,30,30],[1560,1060,55,26,24],[820,820,45,24,16],[1080,830,40,20,12],[380,700,30,40,14],[1330,1220,60,22,20]].forEach(function(c){P(trees(c[0],c[1],c[2],c[3],c[4],[[850,1000,52],[1160,760,62]]),"fill='"+PA+"' stroke-width='1.2'")});
  P(pl(blob(560,470,268,184,.04),1),"stroke-width='.9' stroke-dasharray='3 4'");
  d='';sc(1450,960,250,145,140,[[1450,960,46]]).forEach(function(p){K.marsh.push(p);d+='M'+n(p[0])+' '+n(p[1])+'l-4 -8m4 8v-10m0 10l4 -8m-12 9h20'});P(d,"stroke-width='1.1'");
  d='';sc(1450,960,230,125,34,[[1450,960,52]]).forEach(function(p){var ww=n(U(14,30));K.marsh.push([p[0]+ww/2,p[1],1]);d+='M'+n(p[0])+' '+n(p[1])+'h'+ww+'m-6 5h-'+(ww-12)});P(d,"stroke-width='1.6'");
  d='';for(var gx=0;gx<7;gx++)for(var gy=0;gy<3;gy++){var x0=630+gx*66+U(-6,6),y0=950+gy*48+U(-5,5);if(Math.hypot(x0+29-850,y0+20-1000)<48)continue;K.fields.push([x0,y0,(gx+gy)%2]);d+='M'+n(x0)+' '+n(y0)+'h58v40h-58z';if((gx+gy)%2==0)for(var q=1;q<6;q++)d+='M'+n(x0+q*58/6)+' '+n(y0+4)+'v32';else for(var q=1;q<4;q++)d+='M'+n(x0+4)+' '+n(y0+q*10)+'h50'}P(d,"stroke-width='1'");
  var ald=noisy([[1400,450],[1300,520],[1150,600],[1000,640],[930,650],[820,690],[680,720],[520,760],[400,820],[300,858]],6,14);K.rivers.push({p:ald,w:2.6,name:'the Aldwater'});P(pl(ald),"stroke-width='3.6'");
  [[[640,600],[660,660],[700,715]],[[1640,760],[1560,840],[1480,920],[1450,960]],[[1080,1180],[1000,1090],[930,1000],[900,880],[930,650]],[[1160,760],[1100,700],[1030,645]],[[520,330],[470,420],[470,545]],[[1600,600],[1480,560],[1400,450]],[[1380,1150],[1300,1100],[1200,1080],[1080,1180]],[[1700,340],[1560,420],[1400,450]]].forEach(function(r){var q=noisy(r,4,12);K.rivers.push({p:q,w:1.1});P(pl(q),"stroke-width='1.7'")});
  d='';[[[930,1180],[900,1080],[850,1000]],[[850,1000],[880,820],[930,650]],[[850,1000],[620,960],[450,900],[330,830]],[[850,1000],[1100,1010],[1300,980],[1450,960]],[[930,650],[800,580],[640,520],[560,470]],[[930,650],[1100,560],[1300,450],[1420,380]],[[560,470],[430,620],[330,830]],[[1450,960],[1560,760],[1500,560],[1420,380]],[[330,830],[300,1000],[380,1180]]].forEach(function(r){var q=noisy(r,3,22);K.roads.push(q);d+=pl(q)});P(d,"stroke-width='1.6' stroke-dasharray='2 6'");
  d='';[[[930,650],[910,480],[900,330],[900,150]],[[1420,380],[1250,260],[1060,190],[900,150]]].forEach(function(r){var q=noisy(r,3,22);K.red.push(q);d+=pl(q)});P(d,"stroke='"+RED+"' stroke-width='2.4' stroke-dasharray='8 6'");
  [[905,664],[1135,606],[520,760]].forEach(function(b){P('M'+(b[0]-8)+' '+(b[1]-7)+'l16 0m-16 14l16 0',"stroke-width='1.6'")});
  d='';[[1040,700],[780,720],[470,880],[620,1000],[1120,1050],[1300,690],[700,420],[1180,860],[1000,880],[560,760],[1350,1080],[1250,1150],[760,1110],[420,980],[1500,820],[1090,470],[680,880],[1210,980]].forEach(function(p){K.villages.push(p);d+='M'+p[0]+' '+p[1]+'h10v-8l-5 -5l-5 5z';if(R()<.5)d+='M'+(p[0]+13)+' '+(p[1])+'h8v-6l-4 -4l-4 4z'});P(d,"fill='"+PA+"' stroke-width='1.4'");
  d='';[[380,540],[1560,620],[760,300],[1020,1160],[1100,290],[300,700],[1700,780],[640,1220]].forEach(function(p){K.towers.push(p);d+='M'+p[0]+' '+p[1]+'h8v-16h-8zm-1 -16h10l-2 -4h-6z'});P(d,"fill='"+PA+"' stroke-width='1.4'");
  d='';[[1250,200],[620,180],[1700,880],[500,1150],[1300,880],[680,560],[1550,300],[440,420]].forEach(function(p){K.ruins.push(p);d+='M'+p[0]+' '+p[1]+'v-10l3 3l2 -4l3 5v6m4 0v-6l3 2v4'});P(d,"stroke-width='1.4'");
  var kr=[];for(var a=0;a<360;a+=30){var t=a*Math.PI/180;kr.push([930+58*Math.cos(t),650+38*Math.sin(t)])}P(pl(kr,1),"fill='#e4d3a6' stroke-width='2.6'");d='';kr.forEach(function(p){d+='M'+n(p[0]-3)+' '+n(p[1]-3)+'h6v6h-6z'});P(d,"fill='"+PA+"' stroke-width='1.4'");
  d='';for(var i=0;i<14;i++){var p=sc(930,650,44,26,1)[0];d+='M'+n(p[0])+' '+n(p[1])+'h7v-6l-3.5 -4l-3.5 4z'}P(d,"fill='"+PA+"' stroke-width='1'");
  o.push("<rect x='10' y='10' width='1780' height='1280' stroke-width='6'/><rect x='24' y='24' width='1752' height='1252' stroke-width='1.5'/>");
  function beacon(x,y){o.push("<circle cx='"+x+"' cy='"+(y-18)+"' r='13' fill='#f2c46b' fill-opacity='.45' stroke='none'/><path d='M"+(x-9)+" "+(y+28)+"h18l-3 -31h-12z' fill='"+PA+"'/><path d='M"+x+" "+(y-29)+"c6 6 8 11 5 16c-1 2 -9 2 -10 0c-3 -5 0 -9 5 -16z' fill='#b8321f'/>")}
  K.beacons=[[560,470,'Whisperwood'],[340,830,'Saltmere'],[850,1000,'Goldfield'],[1420,380,'Ironspine'],[930,650,'Kingsreach'],[1450,960,'Fenmoor'],[930,1180,'Hearthvale']];K.beacons.forEach(function(b){beacon(b[0],b[1])});
  o.push("<g transform='translate(852 102)'><circle cx='48' cy='20' r='16' fill='#f2b632' fill-opacity='.6' stroke='none'/><circle cx='48' cy='20' r='11' fill='#111111' stroke='#c99a2e'/><path d='M18 88v-34l6 -10l6 10v8h8v-26l10 -16l10 16v26h8v-8l6 -10l6 10v34z' fill='#222222' stroke='#111111'/></g>");
  function T2(x,y,t,sz,c,it,ls){o.push("<text x='"+x+"' y='"+y+"' font-family='Georgia, Times New Roman, serif' font-size='"+sz+"' fill='"+c+"' stroke='"+PA+"' stroke-width='4' paint-order='stroke' letter-spacing='"+(ls||0)+"'"+(it?" font-style='italic'":'')+">"+t+"</text>")}
  K.labels=[[962,150,'VAEL KHOR',32,RED,0,5],[1190,70,'The Blight Wastes',30,INK,1,2],[500,205,'The Grey Teeth',26,INK,1,2],[600,482,'WHISPERWOOD',30,RED,0,5],[380,896,'SALTMERE',30,RED,0,5],[996,662,'KINGSREACH',30,RED,0,5],[680,1134,'GOLDFIELD',30,RED,0,5],[1462,400,'IRONSPINE',30,RED,0,5],[1488,1002,'FENMOOR',30,RED,0,5],[968,1196,'HEARTHVALE',30,RED,0,5],[48,640,'The Shroud Sea',30,INK,1,2],[650,700,'the Aldwater',20,INK,1,2],[1462,428,'Khaz Durrim',18,INK,1,1],[1300,1250,'The Southern Downs',20,INK,1,2]];
  K.labels.forEach(function(l){T2(l[0],l[1],l[2],l[3],l[4],l[5],l[6])});
  K.svg="<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1800 1300' width='1800' height='1300' fill='none' stroke='"+INK+"' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'>"+o.join('')+"</svg>";
  return K};

 // ================= the overworld: regions generated from the map of Aldermere, and the far view =================
 // One region is 24 x 20 map pixels and is played as a 48 x 40 tile map (half a map pixel per tile). One map pixel is
 // 32 world units. Only the region you stand in is loaded; walking off an edge loads the next one.
 const K=MAPGEN(),RX=24,RY=20,PXU=32,HV=[38,59];
 S.K=K;
 // spatial buckets so a map point can be looked up quickly
 const bucket=(list,f,cs=16)=>{const g=new Map();for(const it of list){const [x,y]=f(it),k=(x/cs|0)+','+(y/cs|0);if(!g.has(k))g.set(k,[]);g.get(k).push(it)}return(x,y,r)=>{const out=[],a=Math.floor((x-r)/cs),b=Math.floor((x+r)/cs),c=Math.floor((y-r)/cs),d=Math.floor((y+r)/cs);for(let i=a;i<=b;i++)for(let j=c;j<=d;j++){const L=g.get(i+','+j);if(L)for(const it of L)out.push(it)}return out}};
 const gM=bucket(K.mts,m=>[m[0],m[1]-m[2]*.35],32),gT=bucket(K.trees,t=>[t[0],t[1]]),gH=bucket(K.hills,h=>[h[0],h[1]]),gMa=bucket(K.marsh,p=>[p[0],p[1]]);
 const segs=(lines,w)=>{const S2=[];for(const L of lines){const p=L.p||L,ww=L.w||w;for(let i=0;i<p.length-1;i++)S2.push([p[i][0],p[i][1],p[i+1][0],p[i+1][1],ww])}return S2};
 const RIV=segs(K.rivers,1.1),ROAD=segs(K.roads,.62).concat(segs(K.red,.8));
 const segD=(x,y,s)=>{const dx=s[2]-s[0],dy=s[3]-s[1],L=dx*dx+dy*dy||1,u=clamp(((x-s[0])*dx+(y-s[1])*dy)/L,0,1);return Math.hypot(s[0]+dx*u-x,s[1]+dy*u-y)};
 const segNear=(list,x,y,pad)=>list.filter(s=>Math.min(s[0],s[2])-pad<x&&Math.max(s[0],s[2])+pad>x&&Math.min(s[1],s[3])-pad<y&&Math.max(s[1],s[3])+pad>y);
 const coastX=y=>{const c=K.coast;for(let i=0;i<c.length-1;i++){const a=c[i],b=c[i+1];if((y>=a[1]&&y<=b[1])||(y<=a[1]&&y>=b[1])){const u=(y-a[1])/((b[1]-a[1])||1);return a[0]+(b[0]-a[0])*u}}return y<c[0][1]?c[0][0]:c[c.length-1][0]};
 const vn=(x,y)=>{const xi=Math.floor(x),yi=Math.floor(y),fx=x-xi,fy=y-yi,s1=fx*fx*(3-2*fx),s2=fy*fy*(3-2*fy),h=(a,b)=>h32(a,b,77);return(h(xi,yi)*(1-s1)+h(xi+1,yi)*s1)*(1-s2)+(h(xi,yi+1)*(1-s1)+h(xi+1,yi+1)*s1)*s2};
 const inEll=(x,y,cx,cy,rx,ry)=>((x-cx)/rx)**2+((y-cy)/ry)**2<1;
 // what the land is at a map point. segR / segW: road and river pieces near the area (prefiltered for speed)
 // the map features near an area, cut down once so each tile only looks at a handful
 const ctxFor=(x0,y0,x1,y1)=>{const p=8,inb=(x,y,q)=>x>x0-q&&x<x1+q&&y>y0-q&&y<y1+q;return{
  mts:K.mts.filter(m=>inb(m[0],m[1]-m[2]*.35,m[3]*.6+p)),trees:K.trees.filter(t=>inb(t[0],t[1],20)),hills:K.hills.filter(h=>inb(h[0],h[1],h[2])),marsh:K.marsh.filter(m=>inb(m[0],m[1],10)),
  fields:K.fields.filter(f=>f[0]<x1+2&&f[0]+58>x0-2&&f[1]<y1+2&&f[1]+40>y0-2),vil:K.villages.filter(v=>inb(v[0]+8,v[1]-5,8)),lakes:K.lakes.filter(c=>inb(c[0],c[1],c[2]+4)),isles:K.isles.filter(c=>inb(c[0],c[1],c[2]+4)),
  segR:segNear(ROAD,(x0+x1)/2,(y0+y1)/2,Math.max(x1-x0,y1-y0)/2+4),segW:segNear(RIV,(x0+x1)/2,(y0+y1)/2,Math.max(x1-x0,y1-y0)/2+5),
  cmin:Math.min(...K.coast.filter(c=>c[1]>y0-30&&c[1]<y1+30).map(c=>c[0]),9999),cmax:Math.max(...K.coast.filter(c=>c[1]>y0-30&&c[1]<y1+30).map(c=>c[0]),-1)}};
 const biome=(x,y,C)=>{
  if(x<24||y<24||x>1776||y>1276)return'wild';
  if(!C)C=ctxFor(x-1,y-1,x+1,y+1);
  let cx=-1;if(x<C.cmax+4){cx=coastX(y)+(vn(x*.35,y*.35)-.5)*2.2;if(x<cx){for(const c of C.isles)if(inEll(x,y,c[0],c[1],c[2]*1.05,c[2]*.75))return inEll(x,y,c[0],c[1],c[2]*.85,c[2]*.6)?'meadow':'beach';return'sea'}}
  let road=false;for(const s of C.segR)if(segD(x,y,s)<s[4]){road=true;break}
  let riv=false;for(const s of C.segW)if(segD(x,y,s)<s[4]*(.85+.3*vn(x*.6,y*.6))){riv=true;break}
  if(riv)return road?'bridge':'river';
  for(const c of C.lakes)if(inEll(x,y,c[0],c[1],c[2]*(.9+.15*vn(x*.3,y*.3)),c[3]*(.9+.15*vn(y*.3,x*.3))))return'water';
  if(road)return'road';
  if(cx>0&&x<cx+1.6)return'beach';
  if(inEll(x,y,930,650,58,38))return'town';
  for(const v of C.vil)if(Math.hypot(x-(v[0]+8),y-(v[1]-5))<7)return'hamlet';
  for(const m of C.mts){const ex=(x-m[0])/(m[3]*.42),ey=(y-(m[1]-m[2]*.35))/(m[2]*.4),e=ex*ex+ey*ey+(vn(x*.5,y*.5)-.5)*.5;if(e<.55)return'mount';if(e<1.25)return'foot'}
  if(inEll(x,y,1450,960,250*.92,145*.92)){for(const p of C.marsh)if(Math.hypot(x-p[0],y-p[1])<8)return'marsh';if(vn(x*.2,y*.2)>.45)return'marsh'}
  let tb=99;for(const t of C.trees){const d=Math.hypot(x-t[0],y-t[1])/t[2];if(d<tb)tb=d}
  const ww=inEll(x,y,560,470,268,184)&&(y>290&&y<660);
  if(tb<1.25+(vn(x*.4,y*.4)-.5)*.5||(ww&&vn(x*.25,y*.25)>.35))return'forest';
  if(tb<2.1||ww)return'woods';
  for(const f of C.fields)if(x>f[0]&&x<f[0]+58&&y>f[1]&&y<f[1]+40)return f[2]?'fieldA':'fieldB';
  for(const h of C.hills)if(inEll(x,y,h[0],h[1]-h[2]*.18,h[2]*.6,h[2]*.32))return'hill';
  return vn(x*.15+9,y*.15)>.72?'woods':'meadow'};
 const BLOCK=new Set(['forest','wild','mount']),WET=new Set(['sea','water','river']);
 S.biome=biome;
 const placeName=(mx,my)=>{let best=null,bd=1e9;for(const l of K.labels){const d=Math.hypot(l[0]+l[2].length*7-mx,l[1]-10-my);if(d<bd){bd=d;best=l}}const nm=best[2].replace(/^the /,'The ');return bd<190?nm:null};
 const BNAME={meadow:'open meadows',woods:'the wooded edge',forest:'deep forest',hill:'rolling hills',foot:'stony foothills',road:'the road',marsh:'the fens',fieldA:'farmland',fieldB:'farmland',hamlet:'a hamlet',town:'the city',beach:'the shore',river:'the riverbank',bridge:'the bridge'};

 // ---------- one region as a playable map ----------
 S.rgn=[HV[0],HV[1]-1];
 const regionB=(rx,ry)=>{const x0=rx*RX,y0=ry*RY,C=ctxFor(x0,y0,x0+RX,y0+RY),B=new Array(MW*MH);
  for(let y=0;y<MH;y++)for(let x=0;x<MW;x++)B[x+y*MW]=biome(x0+(x+.5)*.5,y0+(y+.5)*.5,C);return B};
 // the tiles, houses and landmarks of a region, worked out from the map alone (used for the region you are in and for its neighbours)
 const regionTiles=(rx,ry,B)=>{const tl=new Uint8Array(MW*MH),ro=new Int16Array(MW*MH).fill(-1),gm=new Uint8Array(MW*MH),houses=[],marks=[];
  for(let t=0;t<MW*MH;t++){const b=B[t],x=t%MW,y=t/MW|0;let v=0;
   if(WET.has(b))v=7;else if(b==='bridge')v=9;else if(b==='mount')v=1;else if(b==='marsh'&&vn(x*.45+rx*21,y*.45+ry*17)>.6)v=7;
   tl[t]=v;ro[t]=v===0||v===9?0:-1}
  // houses in hamlets and in the city: wall blocks with house models over them, kept off roads and water
  const rnd2=(k)=>h32(rx*977+k,ry*331+k,91);let k=0;
  for(let y=2;y<MH-4;y++)for(let x=2;x<MW-5;x++){const b=B[x+y*MW];if(b!=='hamlet'&&b!=='town')continue;const dens=b==='town'?.34:.16;if(rnd2(++k)>dens)continue;
   const w=2+(rnd2(k+3)*2|0),h=2,ok=()=>{for(let yy=y-1;yy<=y+h;yy++)for(let xx=x-1;xx<=x+w;xx++){const t=xx+yy*MW;if(tl[t]!==0||gm[t]||B[t]==='road')return false}return true};
   if(!ok())continue;for(let yy=y;yy<y+h;yy++)for(let xx=x;xx<x+w;xx++){tl[xx+yy*MW]=1;ro[xx+yy*MW]=-1}houses.push([x,y,x+w-1,y+h-1,rnd2(k+5)<.15?'forge':''])}
  // a ruined watchtower or old ruins where the map marks one
  for(const [list,kd] of [[K.towers,'tower'],[K.ruins,'ruin'],[K.beacons,'beacon']])for(const p of list){const tx=Math.round((p[0]-rx*RX)*2),ty=Math.round((p[1]-ry*RY)*2);if(tx>3&&ty>3&&tx<MW-4&&ty<MH-4){marks.push({k:kd,x:tx,y:ty,name:p[2]||''});if(kd!=='ruin')for(let yy=ty-1;yy<=ty;yy++)for(let xx=tx-1;xx<=tx;xx++){tl[xx+yy*MW]=1;gm[xx+yy*MW]=0}else for(let i=0;i<6;i++){const xx=tx-3+(rnd2(40+i)*7|0),yy=ty-2+(rnd2(50+i)*5|0);if(tl[xx+yy*MW]===0)tl[xx+yy*MW]=1}}}
  // the road out of Hearthvale's North Gate always joins up
  if(rx===HV[0]+1&&ry===HV[1])for(let x=0;x<=14;x++)for(let y=19;y<=21;y++){const t=x+y*MW;tl[t]=tl[t]===7?9:0;gm[t]=0;B[t]=B[t]==='river'?'bridge':'road'}
  if(rx===HV[0]-1&&ry===HV[1])for(let x=MW-15;x<MW;x++)for(let y=19;y<=21;y++){const t=x+y*MW;tl[t]=tl[t]===7?9:0;gm[t]=0;B[t]=B[t]==='river'?'bridge':'road'}
  if(rx===HV[0]&&ry===HV[1]-1)for(let y=MH-1;y>=MH-14;y--)for(let x=20;x<=22;x++){const t=x+y*MW;tl[t]=tl[t]===7?9:0;gm[t]=0;B[t]=B[t]==='river'?'bridge':'road'}
  const LV=S.levelsFor(rx,ry,tl,gm,B);for(let t=0;t<MW*MH;t++)ro[t]=tl[t]===0||tl[t]===9?0:-1;
  // the woods: forest tiles, the thickest parts, and old paths through them
  const fT=new Uint8Array(MW*MH),thick=new Uint8Array(MW*MH),fpath=new Uint8Array(MW*MH);
  for(let t=0;t<MW*MH;t++){const b=B[t];if(tl[t]!==0||!(b==='forest'||b==='wild'))continue;const x=t%MW,y=t/MW|0,wx=rx*MW+x,wy=ry*MH+y;
   if(Math.abs(vn(wx*.045+2,wy*.045+5)-.5)<.03||Math.abs(vn(wx*.03+7,wy*.03+1)-.5)<.022){fpath[t]=1;continue}
   fT[t]=1;if(b==='wild'||vn(wx*.09+3,wy*.09+9)>.7)thick[t]=1}
  return{tl,ro,gm,houses,marks,B,lv:LV.lv,rp:LV.rp,lvm:LV.lvm,bridges:LV.bridges,ropes:LV.ropes,fT,thick,fpath}};
 S.regionTiles=regionTiles;S.regionB=regionB;
 S.genRegion=()=>{begin();STY={k:'village',theme:{...STHEME.village,amb:S.flags.relit?.14:.3}};theme=STY.theme;const [rx,ry]=S.rgn,RT=regionTiles(rx,ry,(S.nbTake&&S.nbTake(rx,ry))||regionB(rx,ry)),B=RT.B;
  tiles.set(RT.tl);roomOf.set(RT.ro);gmap.set(RT.gm);S.rB=B;S.houses=RT.houses;S.marks=RT.marks;S.lv=RT.lv;S.rp=RT.rp;S.lvm=RT.lvm;S.ropes=RT.ropes;S.rbr=RT.bridges;S.forestT=RT.fT;S.thick=S.keepCut(RT.thick);S.fpath=RT.fpath;const rnd2=(k)=>h32(rx*977+k,ry*331+k,91);
  // a little to find on the first visit
  const ik='r:'+rx+','+ry;if(!S.flags['items_'+ik]){S.flags['items_'+ik]=1;for(let i=0;i<3;i++){const r=rnd2(200+i);if(r>.45)continue;const t=idx(4+(rnd2(210+i)*40|0),4+(rnd2(220+i)*32|0));if(tiles[t]===0&&!gmap[t])items.set(t,r<.12?'treasure':r<.3?'food':'cider')}}
  else for(const [t,kk] of S.keepItems[ik]||[])items.set(t,kk);
  sconces=[];startRoom={x:22,y:18,w:4,h:3,cx:24,cy:20};exitIdx=-MW*400;renderMap();drawTraps()};

 // ---------- walking off the edge of a region ----------
 const villageOpen=(tx,ty)=>ty<=1&&tx>=20&&tx<=22&&S.flags.northOpen;
 S.place=(nm)=>{let t=nm;if(!t){const [rx,ry]=S.rgn,mx=rx*RX+RX/2,my=ry*RY+RY/2;const pn=placeName(mx,my);const B=S.rB,c={};for(const b of B)c[b]=(c[b]||0)+1;let top='meadow',n=0;for(const k in c)if(!WET.has(k)&&k!=='mount'&&c[k]>n){n=c[k];top=k}t=(pn?pn+' · ':'')+(BNAME[top]||'')}banner={t:t.toUpperCase(),n:150}};

 // ---------- what is on the land: trees in blocks, rocks, reeds, fences round fields ----------
 S.ftiles=[];S.rocks=[];S.reeds=[];
 const isCutT=(x,y)=>!!(S.flags&&S.flags.cut&&S.flags.cut[S.map==='village'?'hv:'+x+','+y:(S.rgn[0]*MW+x)+','+(S.rgn[1]*MH+y)]);
 const landWorld=()=>{S.trees=[];S.cols=[];S.fences=[];S.flags2=[];S.chim=[];S.smoke=[];S.ftiles=[];S.rocks=[];S.reeds=[];S.bushes=[];const B=S.rB;
  for(let t=0;t<MW*MH;t++){const x=t%MW,y=t/MW|0,b=B[t],h=h32(x+S.rgn[0]*48,y+S.rgn[1]*40,3);
   if(S.forestT&&S.forestT[t]){S.ftiles.push(t);const tr=S.treeAt(x,y);if(tr&&!S.nearDrop(tr.x,tr.y))addCol(tr.x,tr.y,3.2);continue}
   if(S.fpath&&S.fpath[t])continue;
   if(tiles[t]!==0)continue;
   const cop=vn((x+S.rgn[0]*48)*.09,(y+S.rgn[1]*40)*.09);
   if(((b==='woods'&&h<.16)||(b==='meadow'&&h<(cop>.66?.16:.014))||(b==='hamlet'&&h<.02)||(b==='hill'&&h<.02))&&treeOK(x,y)&&!S.nearDrop(x*T+8,y*T+8)){const v=h32(x,y,1);if(!isCutT(x,y)){S.trees.push({x:x*T+8,y:y*T+8,v:v<.45?0:v<.8?1:2,sd:h*90,sc:.85+h32(x,y,4)*.35,tx:x,ty:y});addCol(x*T+8,y*T+8,3.4)}}
   else if((b==='hill'&&h<.07)||(b==='foot'&&h<.16)||(b==='beach'&&h<.03)){const sc=.7+h32(x,y,5)*.8;S.rocks.push({x:x*T+8,y:y*T+8,v:(h*30|0)%3,sc});if(sc>=1)addCol(x*T+8,y*T+8,5.5*sc)}
   else if(b==='marsh'&&h<.3)S.reeds.push({x:x*T+4+h32(x,y,6)*8,y:y*T+4+h32(x,y,7)*8});
   else if((b==='meadow'||b==='woods'||b==='hill'||b==='hamlet')&&h>.94&&treeOK(x,y,0))S.bushes.push({x:x*T+8+(h32(x,y,17)-.5)*8,y:y*T+8+(h32(x,y,18)-.5)*8,v:(h*97|0)%3,sc:.8+h32(x,y,19)*.6});
   else if(b==='meadow'&&h>.925&&h<.93){S.rocks.push({x:x*T+8,y:y*T+8,v:(h*31|0)%3,sc:.45+h32(x,y,5)*.4})}}
  // dry-stone walls along stretches of road
  for(let t=0;t<MW*MH;t++){if(B[t]!=='road'||tiles[t]!==0)continue;const x=t%MW,y=t/MW|0;if(vn((x+S.rgn[0]*48)*.12,(y+S.rgn[1]*40)*.12)<.58)continue;
   for(const [dx,dy,d] of [[1,0,'v'],[-1,0,'v'],[0,1,'h'],[0,-1,'h']]){const n=t+dx+dy*MW;if(x+dx<0||x+dx>=MW||y+dy<0||y+dy>=MH)continue;if(B[n]==='meadow'&&tiles[n]===0&&!gmap[n]){const X=(x+dx)*T+8-dx*6,Y=(y+dy)*T+8-dy*6;if(S.fences.some(f=>Math.abs(f.x-X)<4&&Math.abs(f.y-Y)<4))continue;S.fences.push({x:X,y:Y,d:d==='v'?'h':'v',st:1});addCol(X,Y,3)}}}
  // fences along the edges of fields that face something else
  for(let t=0;t<MW*MH;t++){const b=B[t];if(b!=='fieldA'&&b!=='fieldB'||tiles[t]!==0)continue;const x=t%MW,y=t/MW|0;
   if(y>0&&B[t-MW]!==b&&h32(x,y,8)>.25){S.fences.push({x:x*T+8,y:y*T,d:'h'});addCol(x*T+8,y*T,2.5)}
   if(x>0&&B[t-1]!==b&&h32(x,y,9)>.25){S.fences.push({x:x*T,y:y*T+8,d:'v'});addCol(x*T,y*T+8,2.5)}}
  S.deep=S.ftiles.length>MW*MH*.55;
  S.houses.forEach((h,i)=>{const [x0,y0,x1,y1,k]=h;const w=(x1-x0+1)*T,d=(y1-y0+1)*T,X=(x0+x1+1)*T/2,Z=(y0+y1+1)*T/2,n=i%2?2:1,H=n*23+1,rh=Math.min(24,d*.68);if(h32(x0,y0,11)<.7)S.chim.push({x:X+w/2*.55,y:Z-d/2*.3,h:H+rh+12,dark:k==='forge'})})};
 // the village: the stone wall mass beyond the town wall becomes forest
 const villageLand=()=>{S.ftiles=[];S.rocks=[];S.reeds=[];S.bushes=[];
  const near2=t=>{const x=t%MW,y=t/MW|0;for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++){const xx=x+dx,yy=y+dy;if(xx<0||yy<0||xx>=MW||yy>=MH)continue;const v=tiles[xx+yy*MW];if(v!==1)return true}return false};
  const conv=[];for(let t=0;t<MW*MH;t++)if(tiles[t]===1&&!near2(t)&&!inTower(t%MW,t/MW|0))conv.push(t);for(const t of conv){tiles[t]=0;gmap[t]=1;roomOf[t]=-1;S.ftiles.push(t)}
  if(S.flags.northOpen){for(let x=20;x<=22;x++)for(let y=0;y<=3;y++){const t=x+y*MW;tiles[t]=0;gmap[t]=0}for(let y=19;y<=21;y++)for(const x of [0,1,46,47]){const t=x+y*MW;tiles[t]=0;gmap[t]=0;roomOf[t]=0}}};

 // ---------- models for the land ----------
 const rockModel=v=>{const {M,E}=mkModel(),c=['#6a6660','#5a5650','#77716a'][v];E(0,0,2,7,6,5,c);E(3,2,4,4,4,4,c);if(v!==1)E(-3,-1,3,4,3.5,3.5,c);return M};
 const bushModel=v=>{const {M,E}=mkModel(),c=['#2e4a26','#3a5a2a','#34502e'][v];E(0,0,3.5,6,5.5,4.5,c);E(3.5,1,5,4,4,4,c);E(-3,-1.5,4.5,4,3.6,3.6,c);if(v===2){E(2,2,7.5,.8,.8,.8,'#c84a4a');E(-2,1,7,.8,.8,.8,'#c84a4a')}return M};
 const wallModel=()=>{const {M,B}=yUp(),c='#6a645a';B(0,3,0,8.4,3,1.8,c);B(-3,7,0,4.6,1.5,1.6,'#76706a');B(4,7.2,0,3.6,1.6,1.5,'#5e5850');return M};
 const reedModel=()=>{const {M}=mkModel();for(let k=0;k<5;k++){const a=k*1.3;M.push(partF([Math.cos(a)*1.4,Math.sin(a)*1.4,0],[Math.cos(a)*2.2,Math.sin(a)*2.2,10+k%3*2],.5,.15,'#5a6a3a'));if(k%2===0)M.push(partF([Math.cos(a)*2.1,Math.sin(a)*2.1,8+k%3*2],[Math.cos(a)*2.2,Math.sin(a)*2.2,11+k%3*2],.7,.7,'#4a3420'))}return M};
 const ruinTowerModel=()=>{const {M,B,E,F}=yUp(),st='#7a7466';F([0,20,0],[0,58,0],13,11,st);for(let k=0;k<6;k++){const a=k/6*TAU;if(k%3)B(Math.cos(a)*11,62,Math.sin(a)*11,2.6,4+k%2*3,2.6,st)}B(0,27,13.4,3,6,1,'#1a1410');return M};
 const beaconModel=()=>{const {M,B,E,F}=yUp(),st='#7e7666';F([0,20,0],[0,96,0],13,11,st);F([0,96,0],[0,100,0],15,15,'#4a443c');for(let k=0;k<8;k++){const a=k/8*TAU;B(Math.cos(a)*13.5,103,Math.sin(a)*13.5,2.3,3,2.3,st)}E(0,103,0,4,3,4,'#7a2a10',1);return M};
 // forest in blocks of 8 x 8 tiles: one model each, so a whole wood costs a few draws
 const forestChunk=(key,list)=>()=>{const {M,E}=mkModel();for(const [x,y,s,v] of list){const h=(v?46:58)*s,r=(v?13:12)*s;M.push(partF([x,y,-4],[x,y,v?h*.56:h*.34],r*.17,r*.1,'#3e2a18'));if(v){M.push(partF([x,y,h*.36],[x+r*.35,y,h*.5],r*.06,r*.04,'#3e2a18'));M.push(partF([x,y,h*.4],[x-r*.3,y+r*.2,h*.54],r*.06,r*.04,'#3e2a18'))}
   if(v)E(x,y,h*.72,r,r,h*.32,v===2?'#2a4a24':'#22401e');else{M.push(partF([x,y,h*.18],[x,y,h*.62],r,r*.35,'#1c3a22'));M.push(partF([x,y,h*.5],[x,y,h],r*.72,r*.05,'#22462a'))}}return M};
 const chunks=()=>{if(S._chk&&S._chk.tv===tiles)return S._chk.L;const C=new Map();for(const t of S.ftiles){const x=t%MW,y=t/MW|0;if(h32(x,y,12)>.62)continue;const k=(x>>3)+','+(y>>3);if(!C.has(k))C.set(k,[]);
   {const px=x*T+8+(h32(x,y,13)-.5)*10,py=y*T+8+(h32(x,y,14)-.5)*10;if(S.treeNearBld(px,py)||(S.map==='village'&&S.isCutXY&&S.isCutXY(x,y)))continue;C.get(k).push([px,py,.9+h32(x,y,15)*.55,(h32(x,y,16)*3|0)])}}
  const L=[];for(const [k,list] of C){const [cx,cy]=k.split(',').map(Number),X=cx*8*T+64,Z=cy*8*T+64;L.push({k:'fc'+S.mapKey()+'_'+k.replace(',','x')+'f',X,Z,make:forestChunk(k,list.map(([x,y,s,v])=>[x-X,y-Z,s,v]))})}S._chk={tv:tiles,L};return L};
 S.vnW=(x,y)=>vn((x+S.rgn[0]*48)*.1,(y+S.rgn[1]*40)*.1);
 // move a finished model's parts: shift, scale, and optionally turn a quarter (x and y swap) before merging into a block
 const xfPart=(q,ox,oy,sc,sw,oz=0)=>{const P=v=>sw?[ox+v[1]*sc,oy+v[0]*sc,v[2]*sc+oz]:[ox+v[0]*sc,oy+v[1]*sc,v[2]*sc+oz],o=q.slice();const c=P(q);o[0]=c[0];o[1]=c[1];o[2]=c[2];
  if(q[8]===2){o[3]=q[3]*sc;o[4]=q[4]*sc;o[5]=q[5]*sc;const a=P([q[9],q[10],q[11]]),b=P([q[12],q[13],q[14]]);o[9]=a[0];o[10]=a[1];o[11]=a[2];o[12]=b[0];o[13]=b[1];o[14]=b[2];o[15]=q[15]*sc;o[16]=q[16]*sc}
  else if(q[8]===3){o[3]=o[4]=o[5]=q[3]*sc;o[9]=q[9]*sc;o[10]=q[10].map(P)}
  else{o[3]=(sw?q[4]:q[3])*sc;o[4]=(sw?q[3]:q[4])*sc;o[5]=q[5]*sc}return o};
 const PROTO={};const proto=(k,mk)=>PROTO[k]||(PROTO[k]=mk());
 const blockModel=(list,X,Z)=>()=>{const M=[];for(const it of list){for(const q of proto(it.k,it.mk))M.push(xfPart(q,it.x-X,it.y-Z,it.sc||1,it.sw,it.z||0))}return M};
 S.blocks=[];
 const makeBlocks=(items,mk)=>{const C=new Map(),out=[];for(const it of items){const k=((it.x/T)>>2)+','+((it.y/T)>>2);if(!C.has(k))C.set(k,[]);C.get(k).push(it)}
  for(const [k,list] of C){const [cx,cy]=k.split(',').map(Number),X=cx*4*T+32,Z=cy*4*T+32;out.push({k:'blk'+mk+'_'+k.replace(',','x')+'_'+list.length+'b',cx,cy,X,Z,make:blockModel(list,X,Z),items:list,n:list.length,pts:list.filter(it=>/^(fr|tr)/.test(it.k)).map(it=>[it.x,it.y,22*(it.sc||1)])})}
  return out};
 // pieces: 12 x 8 tiles (3 x 2 blocks); far away a whole piece is one low-detail model
 const makePieces=(blocks,mk)=>{const C=new Map();for(const b of blocks){const k=((b.cx/3)|0)+'x'+((b.cy/2)|0);if(!C.has(k))C.set(k,[]);C.get(k).push(b)}
  const out=[];for(const [k,bl] of C){const [px,py]=k.split('x').map(Number),X0=px*12*T,Z0=py*8*T,X=X0+6*T,Z=Z0+4*T;
   out.push({k:'pc'+mk+'_'+k+'_'+bl.reduce((n,b)=>n+b.n,0)+'p',X,Z,X0,Z0,X1:X0+12*T,Z1:Z0+8*T,blocks:bl,make:()=>{const M=[];for(const b of bl)for(const q of b.make())M.push(xfPart(q,b.X-X,b.Z-Z,1,false));return M}})}return out};
 S.makeBlocks=makeBlocks;S.makePieces=makePieces;
 const buildBlocks=items=>{S.blocks=makeBlocks(items,S.mapKey());S.pieces=makePieces(S.blocks,S.mapKey());
  {const L=lead();if(L)S.blocks.sort((a,b)=>Math.hypot(a.X-L.x,a.Z-L.y)-Math.hypot(b.X-L.x,b.Z-L.y))}for(const b of S.blocks)meshReady(b.k,b.make)};
 S.blockItems=()=>{const out=[],fk=(v)=>'ft'+v;
  for(const t of S.ftiles){const x=t%MW,y=t/MW|0;if(S.map==='region'){const tr=S.treeAt(x,y);if(!tr||S.nearDrop(tr.x,tr.y))continue;out.push({k:'fr'+tr.v,mk:()=>forestChunk('',[[0,0,1,tr.v]])(),x:tr.x,y:tr.y,sc:tr.sc});continue}if(h32(x,y,12)>.62)continue;if(S.map==='village'&&S.isCutXY&&S.isCutXY(x,y))continue;if(S.map==='village'&&((x>=18&&x<=24&&y<=6)||(x>=31&&y>=16&&y<=23)||!treeOK(x,y,-1)||S.treeNearBld(x*T+8,y*T+8)))continue;const v=(h32(x,y,16)*3|0);out.push({k:'fr'+v,mk:()=>forestChunk('',[[0,0,1,v]])(),x:x*T+8+(h32(x,y,13)-.5)*10,y:y*T+8+(h32(x,y,14)-.5)*10,sc:.9+h32(x,y,15)*.55})}
  for(const t of S.trees)if(((S.map==='region'&&!S.nearDrop(t.x,t.y))||t.wall)&&!S.treeBad(t.x,t.y))out.push({k:'tr'+t.v,mk:()=>treeModel(t.v),x:t.x,y:t.y,sc:t.sc});
  for(const r of S.rocks)out.push({k:'rk'+r.v,mk:()=>rockModel(r.v),x:r.x,y:r.y,sc:r.sc,sw:1});
  if(S.map==='region'&&S.thick)for(let t=0;t<MW*MH;t++)if(S.thick[t])for(let k=0;k<2;k++){const x=t%MW,y=t/MW|0;out.push({k:'bs'+((h32(x,y,50+k)*3)|0),mk:()=>bushModel((h32(x,y,50+k)*3)|0),x:x*T+3+h32(x,y,52+k)*10+k*3,y:y*T+3+h32(x,y,54+k)*10,sc:.9+h32(x,y,56+k)*.6,sw:1})}
  for(const b of S.bushes||[])out.push({k:'bs'+b.v,mk:()=>bushModel(b.v),x:b.x,y:b.y,sc:b.sc,sw:1});
  if(S.map==='region')for(const f of S.fences)out.push(f.st?{k:'sw',mk:wallModel,x:f.x,y:f.y,sw:f.d==='v'}:{k:'fe',mk:fenceModel,x:f.x+(f.d==='h'?4:0),y:f.y+(f.d==='v'?4:0),sw:f.d==='v'});
  if(S.lv&&S.map==='region')for(const it of out)it.z=/^(fr|tr)/.test(it.k)?S.treeBase(it.x,it.y):S.gh(it.x,it.y);
  return out};
 // a model is drawn only once both its near and far versions exist; otherwise they are queued to be built a little each frame
 const meshReady=(key,make)=>{const a=MESH[key],b=MESH[key+'~lo'],now=performance.now();if(a)a.t=now;if(b)b.t=now;if(a&&b)return true;
  if(!a&&!BQ.has(key))BQ.set(key,{key,make,lo:false});if(!b&&!BQ.has(key+'~lo'))BQ.set(key+'~lo',{key,make,lo:true});return false};
 S.meshReady=meshReady;
 const meshReadyLo=(key,make)=>{const b=MESH[key+'~lo'];if(b){b.t=performance.now();return true}if(!BQ.has(key+'~lo'))BQ.set(key+'~lo',{key,make,lo:true});return false};
 // is something between the camera and the leading hero? (x,z world, r its size) - then it is faded out of the way
 const occ1=(x,z,r,tx,tz)=>{const e=V3.eye;const ax=e[0],az=e[2],bx=tx-ax,bz=tz-az,L2=bx*bx+bz*bz||1,u=((x-ax)*bx+(z-az)*bz)/L2;if(u<=0||u>=1)return false;return Math.hypot(ax+bx*u-x,az+bz*u-z)<r};
 S.closeZoom=()=>!!V3.proj&&(V3.z||0)<.08;
 // one rule for every tree: hidden only when the camera is inside it, or it stands right on the line from the camera to your hero and nearer the camera.
 // Nothing beside, around or ahead of your hero is ever hidden or faded.
 S.blocksView=(qx,qz,sc)=>{const ey=V3.eye;if(!ey||!V3.proj)return false;sc=sc||1;const ax=ey[0],az=ey[2];if(Math.hypot(qx-ax,qz-az)<15*sc+4)return true;
  // whoever the camera is looking at: the speaker in a cutscene, otherwise every hero being played
  const tg=(S.cine||S.dc||S.dlg)&&S.viewSubj?[S.viewSubj]:players.filter(p=>p.alive&&(!p.ai||(lead()&&Math.hypot(p.x-lead().x,p.y-lead().y)<90))).map(p=>[p.x,p.y]);if(!tg.length){const L=lead();if(L)tg.push([L.x,L.y])}
  for(const [tx,tz] of tg){const bx=tx-ax,bz=tz-az,D=Math.hypot(bx,bz)||1;const u=((qx-ax)*bx+(qz-az)*bz)/D;if(u<=0||u>D+4)continue;if(Math.abs((qx-ax)*bz-(qz-az)*bx)/D<6+14*sc)return true}return false};
 // scenery never fades or disappears (a tree in front stays a tree); a hidden hero shows through as an outline instead
 S.fadeOn=()=>false;
 const occluding=(x,z,r)=>{const e=V3.eye,L=lead();if(!e||!L||!S.closeZoom())return false;if(Math.hypot(x-L.x,z-L.y)<r+14)return false;{const bx=L.x-e[0],bz=L.y-e[2],D=Math.hypot(bx,bz)||1,u=((x-e[0])*bx+(z-e[2])*bz)/D;if(u<=0||u>D-16)return false;if(Math.abs((x-e[0])*bz-(z-e[2])*bx)/D<r*.6)return true}if(false)if(S.map==='village')for(const n of S.npcs)if(!n.hidden&&Math.hypot(n.x-L.x,n.y-L.y)<140&&occ1(x,z,r,n.x,n.y))return true;return false};
 S.occluding=occluding;
 addEventListener('pointerdown',()=>{try{unlockAudio()}catch(e){}},true);addEventListener('keydown',()=>{try{if(!ac||ac.state!=='running')unlockAudio()}catch(e){}},true);addEventListener('touchend',()=>{try{if(!ac||ac.state!=='running')unlockAudio()}catch(e){}},true);
 // ---------- graphics setting (Low / Medium / High) and a frame-rate readout, both in the pause menu ----------
 S.gfx=+(store.get('crypt-story-gfx','2'))||0;if(!(S.gfx>=0&&S.gfx<=2))S.gfx=2;S.showFps=store.get('crypt-story-fps','0')==='1';
 const GFXN=['Low','Medium','High'];
 S.pauseHtml=()=>'<div style="font-size:10px;opacity:.6;margin-bottom:6px">Story build 2026-12-10v</div><button class="big alt" id="pzS" type="button">Save game</button><button class="big alt" id="pzT" type="button">Test mode: '+(S.test?'on':'off')+'</button><button class="big alt" id="pzJ" type="button">Story journal</button><button class="big alt" id="pzG" type="button">Graphics: '+GFXN[S.gfx]+'</button><button class="big alt" id="pzF" type="button">Frame rate: '+(S.showFps?'shown':'hidden')+'</button>';
 S.pauseWire=()=>{const j=document.getElementById('pzJ'),g=document.getElementById('pzG'),f=document.getElementById('pzF');
  if(j)j.onclick=()=>{togglePause();S.toggleLog()};{const tb=document.getElementById('pzT');if(tb)tb.onclick=()=>{S.test=!S.test;store.set('crypt-story-test',S.test?'1':'0');tb.textContent='Test mode: '+(S.test?'on':'off');const b=$s('stTestB');if(b)b.style.display=S.test?'block':'none';if(!S.test){S.god=S.noclip=S.fast=false;S.testPanel(false)}}}{const sb=document.getElementById('pzS');if(sb)sb.onclick=()=>{const ok=S.saveNow();sb.textContent=ok?'Saved ✓':'Could not save'}}
  if(g)g.onclick=()=>{S.gfx=(S.gfx+2)%3;store.set('crypt-story-gfx',String(S.gfx));g.textContent='Graphics: '+GFXN[S.gfx];S.vista=null};
  if(f)f.onclick=()=>{S.showFps=!S.showFps;store.set('crypt-story-fps',S.showFps?'1':'0');f.textContent='Frame rate: '+(S.showFps?'shown':'hidden')}};
 // the effective detail level: the player's setting, lowered further if the engine has had to drop its own 3D quality
 S.detail=()=>Math.min(S.gfx,(V3.q|0)>=1?2:1);
 {const fd=document.createElement('div');fd.id='stFps';fd.style.cssText='position:absolute;left:8px;bottom:8px;z-index:45;font:10px "Press Start 2P",monospace;color:#7ef0ff;background:#000a;padding:4px 6px;pointer-events:none;display:none';(document.getElementById('screen')||document.body).append(fd);
  let n=0,t0=performance.now(),worst=0,last=t0;const lp=()=>{requestAnimationFrame(lp);const now=performance.now();worst=Math.max(worst,now-last);last=now;n++;
   if(now-t0>=500){fd.style.display=S.on&&S.showFps&&state==='play'?'block':'none';if(S.showFps)fd.textContent=Math.round(n*1000/(now-t0))+' FPS · worst '+Math.round(worst)+' ms · '+(V3.on?'3D q'+(V3.q|0):'2D')+' · '+GFXN[S.gfx];n=0;t0=now;worst=0}};requestAnimationFrame(lp)}
 S.mapKey=()=>S.map==='region'?'r'+S.rgn[0]+'x'+S.rgn[1]:S.map;
 S.landModels=(add,inR)=>{if(!(S.map==='region'||S.map==='village'))return;
  S.drawLand(add,inR,S.pieces||[],0,0);if(S.skirts)S.skirts(add,inR);
  const w=S.wind;for(const r of S.reeds)if(inR(r.x,r.y,8))add('reedr',reedModel,r.x,r.y,{f:[-Math.cos(w.a),-Math.sin(w.a)],tilt:w.s*.12*(1+Math.sin(frame/20+r.x))});
  for(const m of S.marks||[]){const X=(m.x)*T,Z=(m.y)*T;if(!inR(X,Z,80))continue;if(m.k==='tower')add('ruintw',ruinTowerModel,X,Z,{f:[0,1]});else if(m.k==='beacon')add('bcnt',beaconModel,X,Z,{f:[0,1]})}};
 // the flat view of the land: roads, sand, mud, crops, rocks
 S.paintLand=()=>{if(S.map!=='region')return;const g=mg,B=S.rB;g.save();
  for(let t=0;t<MW*MH;t++){const b=B[t],x=t%MW,y=t/MW|0,X=x*T,Y=y*T,v=tiles[t];if(v!==0&&v!==9)continue;const q=h32(x,y,21);
   if(b==='road'||b==='bridge'){if(v===0){g.fillStyle=q<.5?'#5a4a34':'#54442e';g.fillRect(X,Y,T,T);g.fillStyle='rgba(0,0,0,.18)';g.fillRect(X+3,Y,2,T);g.fillRect(X+11,Y,2,T)}}
   else if(b==='beach'){g.fillStyle=q<.5?'#8a7a58':'#7e6e4e';g.fillRect(X,Y,T,T)}
   else if(b==='marsh'){g.fillStyle='rgba(30,40,20,.55)';g.fillRect(X,Y,T,T)}
   else if(b==='fieldA'||b==='fieldB'){g.fillStyle=b==='fieldA'?'#5a5a28':'#4a5a2a';g.fillRect(X,Y,T,T);g.fillStyle='rgba(0,0,0,.22)';if(b==='fieldA')for(let k=2;k<T;k+=5)g.fillRect(X+k,Y,1,T);else for(let k=2;k<T;k+=5)g.fillRect(X,Y+k,T,1)}
   else if(b==='hill'||b==='foot'){g.fillStyle=b==='foot'?'rgba(90,86,70,.45)':'rgba(70,80,40,.3)';g.fillRect(X,Y,T,T)}
   else if(gmap[t]){g.fillStyle='rgba(10,20,8,.5)';g.fillRect(X,Y,T,T)}
   else if(S.forestT&&S.forestT[t]){g.fillStyle='rgba(60,50,30,.16)';g.fillRect(X,Y,T,T);for(let k=0;k<5;k++){g.fillStyle=['#5a4a2a','#4a3e22','#3e4a24','#6a5630','#384a26'][(k+(q*5|0))%5];g.fillRect(X+h32(x,y,30+k)*14,Y+h32(x,y,40+k)*14,2,1.5)}}}
  // height in the flat view: higher ground lighter; each step shows a lit rim on top, a rock face (on the side facing
  // the viewer) or a shadow below, and every slope has arrows pointing up it
  if(S.lv){const lv=S.lv,rp=S.rp,up=(t,n,d)=>!(rp[t]===d);for(let t=0;t<MW*MH;t++){const x=t%MW,y=t/MW|0,X=x*T,Y=y*T,L=lv[t];if(L){g.fillStyle='rgba(255,236,190,'+(.07*L)+')';g.fillRect(X,Y,T,T)}
    if(y<MH-1&&lv[t+MW]<L&&!(rp[t+MW]===1)){const h=Math.min(12,6*(L-lv[t+MW]));g.fillStyle='#5a5448';g.fillRect(X,Y+T,T,h);g.fillStyle='rgba(0,0,0,.25)';for(let k=2;k<T;k+=5)g.fillRect(X+k,Y+T+1,1,h-2);g.fillStyle='rgba(0,0,0,.5)';g.fillRect(X,Y+T+h-2,T,3);g.fillStyle='rgba(255,240,200,.7)';g.fillRect(X,Y+T-1.5,T,1.5)}
    if(y>0&&lv[t-MW]<L&&!(rp[t-MW]===2)){g.fillStyle='rgba(0,0,0,.55)';g.fillRect(X,Y-5,T,5);g.fillStyle='#4e4a40';g.fillRect(X,Y-2.5,T,2.5);g.fillStyle='rgba(255,240,200,.6)';g.fillRect(X,Y,T,1.5)}
    if(x>0&&lv[t-1]<L&&!(rp[t-1]===4)){g.fillStyle='rgba(0,0,0,.55)';g.fillRect(X-5,Y,5,T);g.fillStyle='#4e4a40';g.fillRect(X-2.5,Y,2.5,T);g.fillStyle='rgba(255,240,200,.55)';g.fillRect(X,Y,1.5,T)}
    if(x<MW-1&&lv[t+1]<L&&!(rp[t+1]===3)){g.fillStyle='rgba(0,0,0,.55)';g.fillRect(X+T,Y,5,T);g.fillStyle='#4e4a40';g.fillRect(X+T,Y,2.5,T);g.fillStyle='rgba(255,240,200,.55)';g.fillRect(X+T-1.5,Y,1.5,T)}
    if(rp[t]){const d=DIRS[rp[t]-1],cx2=X+8,cy2=Y+8;g.strokeStyle='rgba(255,236,190,.75)';g.lineWidth=1.4;g.beginPath();for(const o of [-3,3]){const bx=cx2-d[0]*o,by=cy2-d[1]*o;g.moveTo(bx-d[1]*3-d[0]*2,by+d[0]*3-d[1]*2);g.lineTo(bx+d[0]*1.5,by+d[1]*1.5);g.lineTo(bx+d[1]*3-d[0]*2,by-d[0]*3-d[1]*2)}g.stroke()}}
   // ropes: a coil and a line down the face
   for(const r of S.ropes||[]){const d=DIRS[r.d],X=(r.t%MW)*T+8+d[0]*7,Y=((r.t/MW)|0)*T+8+d[1]*7;g.strokeStyle='#c8a868';g.lineWidth=1.6;g.beginPath();g.moveTo(X,Y);g.lineTo(X+d[0]*9,Y+d[1]*9);g.stroke();g.beginPath();g.arc(X+d[0]*10,Y+d[1]*10,2.4,0,7);g.stroke()}}
  g.restore()};

 // ---------- the far view: what the map says lies around you, out to the horizon ----------
 // Near things sit where they really are; things beyond about 170 map pixels are pulled in to a ring at the edge of the view,
 // shrunk so they keep the size they would appear. Colours are flat and fade towards the sky with distance, like a painted backdrop.
 const FAR=6200,NEAR_PX=170;
 const hx2=c=>[parseInt(c.slice(1,3),16),parseInt(c.slice(3,5),16),parseInt(c.slice(5,7),16)],tohex=a=>'#'+a.map(v=>Math.round(clamp(v,0,255)).toString(16).padStart(2,'0')).join('');
 const fade=(c,haze,t)=>{const a=hx2(c),b=hx2(haze);return tohex(a.map((v,i)=>v+(b[i]-v)*clamp(t,0,1)))};
 const GROUNDC={sea:'#10203a',water:'#122640',river:'#122640',wild:'#1a2816',forest:'#1c2a17',woods:'#1a2a18',marsh:'#1e2a20',fieldA:'#323018',fieldB:'#283418',meadow:'#1e2c18',hill:'#222c18',foot:'#28282a',mount:'#2a2a30',road:'#2e2a20',bridge:'#2e2a20',beach:'#3a3424',hamlet:'#222418',town:'#2a2620'};
 const buildVista=(mx0,my0,dawn)=>{const cxM=mx0+RX/2,cyM=my0+RY/2,cx=RX/2*PXU,cz=RY/2*PXU,haze=dawn?'#7a6a7a':'#242c46',sec=Array.from({length:16},()=>[]),secN=Array.from({length:16},()=>[]);
  const put=(mx,my,f)=>{const dx=(mx-cxM)*PXU,dz=(my-cyM)*PXU,D=Math.hypot(dx,dz),Dp=D/PXU;let k=1,X=dx,Z=dz;if(Dp>NEAR_PX){const R=FAR*.8+Math.min(1,(Dp-NEAR_PX)/900)*FAR*.15;k=R/D;X=dx*k;Z=dz*k}
   const a=Math.atan2(Z,X),si=((Math.floor((a+Math.PI)/TAU*16)%16)+16)%16;sec[si].push(f(X,Z,k,Dp))};
  const L=dawn?1.6:1;
  // mountains
  for(const m of K.mts){const D=Math.hypot(m[0]-cxM,m[1]-m[2]*.35-cyM);if(D<6)continue;put(m[0],m[1]-m[2]*.35,(X,Z,k,Dp)=>{const ex=k<1?1.8:1,H=m[2]*16*k*ex,r=m[3]*.45*PXU*k*ex,t=Dp/700;const lit=Dp<60?fade('#5e5c66','#2e2e3a',Dp/60):'#2e2e3a',sh=Dp<60?fade('#3e3c46','#262632',Dp/60):'#262632';return[['F',[X,Z,-30],[X+r*.08,Z-r*.05,H],r,r*.05,fade(lit,haze,t*.9)],['F',[X+r*.35,Z+r*.1,-30],[X+r*.3,Z,H*.7],r*.7,r*.05,fade(sh,haze,t*.9)],['F',[X-r*.3,Z-r*.2,-30],[X-r*.25,Z-r*.1,H*.55],r*.6,r*.05,fade(sh,haze,t*.9)],m[2]>48?['F',[X+r*.06,Z-r*.04,H*.74],[X+r*.08,Z-r*.05,H*1.005],r*.3,r*.04,fade(dawn?'#e8d8d0':'#9aa0b4',haze,t*.7)]:null]})}
  // hills
  for(const h of K.hills){const D=Math.hypot(h[0]-cxM,h[1]-cyM);if(D<10||D>420)continue;put(h[0],h[1],(X,Z,k,Dp)=>[['E',X,Z,-h[2]*2*k,h[2]*.55*PXU*k,h[2]*.36*PXU*k,h[2]*6*k,fade('#22301a',haze,Dp/500)]])}
  // woods: each tree on the map stands for a stand of trees
  for(const t of K.trees){const D=Math.hypot(t[0]-cxM,t[1]-cyM);if(D<8||D>380)continue;put(t[0],t[1],(X,Z,k,Dp)=>{const r=t[2]*PXU*.45*k,c=fade('#0e1e12',haze,Dp/420),o=[];for(let i=0;i<3;i++){const a=i*2.1+t[0],x=X+Math.cos(a)*r*.7,z=Z+Math.sin(a)*r*.7;o.push(['F',[x,z,-4],[x,z,r*2.6],r*.55,r*.04,c])}return o})}
  // villages and towns: roofs and a warm light in the windows
  for(const v of K.villages){const D=Math.hypot(v[0]-cxM,v[1]-cyM);if(D<4||D>700)continue;put(v[0]+8,v[1]-5,(X,Z,k,Dp)=>{const s=Math.max(k,.35)*PXU*.25,o=[];for(let i=0;i<3;i++){const x=X+(i-1)*s*3.2,z=Z+(i%2)*s*2;o.push(['B',x,z,s*1.2,s*1.4,s*1.1,s*1.2,fade('#2a2420',haze,Dp/600)]);o.push(['E',x,z+s*1.45,s*1.1,s*.35,s*.12,s*.35,dawn?'#d8a060':'#ffc860',1])}return o})}
  {const D=Math.hypot(930-cxM,650-cyM);if(D>8)put(930,650,(X,Z,k)=>{const s=Math.max(k,.3)*PXU,o=[];for(let i=0;i<9;i++){const a=i/9*TAU,x=X+Math.cos(a)*s*28,z=Z+Math.sin(a)*s*18;o.push(['F',[x,z,0],[x,z,s*(16+(i%3)*8)],s*3,s*2.6,fade('#2a2622',haze,.5)]);o.push(['F',[x,z,s*(16+(i%3)*8)],[x,z,s*(24+(i%3)*8)],s*3.4,s*.3,fade('#3a2a2a',haze,.45)]);o.push(['E',x,z,s*(12+(i%3)*6),s*1.2,s*1.2,s*1.2,'#ffc860',1])}o.push(['F',[X,Z,0],[X,Z,s*56],s*7,s*4,fade('#2e2a26',haze,.4)]);o.push(['F',[X,Z,s*56],[X,Z,s*78],s*4.5,s*.4,fade('#3a2a2a',haze,.4)]);o.push(['E',X,Z,s*40,s*2,s*2,s*2,'#ffd890',1]);return o})}
  // the other Dawnfire beacons: dark towers with a dying ember
  for(const b of K.beacons){const D=Math.hypot(b[0]-cxM,b[1]-cyM);if(D<8)continue;put(b[0],b[1],(X,Z,k)=>{const s=Math.max(k,.35)*PXU;return[['F',[X,Z,0],[X,Z,s*30],s*2.6,s*2,fade('#2a2622',haze,.4)],['F',[X,Z,s*30],[X,Z,s*32],s*3.2,s*3.2,fade('#3a3430',haze,.4)],['E',X,Z,s*34,s*2.4,s*2.4,s*3.2,'#e05a1a',1],['E',X,Z,s*36,s*1.2,s*1.2,s*2,'#ffd070',1]]})}
  // Vael Khor, always there on the northern horizon with its burning eye
  put(900,150,(X,Z,k)=>{const s=k*PXU*.75,o=[['F',[X,Z,0],[X,Z,s*70],s*14,s*9,'#0c0a10'],['F',[X-s*20,Z,0],[X-s*20,Z,s*46],s*8,s*5,'#0c0a10'],['F',[X+s*20,Z,0],[X+s*20,Z,s*46],s*8,s*5,'#0c0a10'],['F',[X,Z,s*70],[X,Z,s*92],s*6,s*.5,'#0c0a10'],['E',X,Z-s*4,s*78,s*4,s*4,s*4,'#ff3a1a',1],['E',X,Z-s*3,s*78,s*9,s*2,s*9,'#801808',1]];return o});
  // rivers and roads near enough to see, laid on the ground
  const strip=(p,w,c)=>{for(let i=0;i<p.length-1;i++){const a=p[i],b=p[i+1],D=Math.hypot((a[0]+b[0])/2-cxM,(a[1]+b[1])/2-cyM),mx=(a[0]+b[0])/2,my=(a[1]+b[1])/2;if(D>NEAR_PX||(Math.abs(mx-cxM)<RX*4.5&&Math.abs(my-cyM)<RY*4.5))continue;
    put((a[0]+b[0])/2,(a[1]+b[1])/2,()=>{const ax=(a[0]-cxM)*PXU,az=(a[1]-cyM)*PXU,bx=(b[0]-cxM)*PXU,bz=(b[1]-cyM)*PXU,dx=bx-ax,dz=bz-az,l=Math.hypot(dx,dz)||1,nx=-dz/l*w,nz=dx/l*w;
     return[['S',[[ax+nx,az+nz,.2],[bx+nx,bz+nz,.2],[bx-nx,bz-nz,.2],[ax-nx,az-nz,.2]],.4,c]]})}};
  for(const r of K.rivers)strip(r.p,r.w*PXU*.9,dawn?'#3a4a60':'#16243a');for(const r of K.roads.concat(K.red))strip(r,PXU*.5,dawn?'#5a4a36':'#2a2218');
  // the ground itself, coloured by what lies there, out to the edge of the view
  const bands=[[0,1600],[1600,3200],[3200,FAR*.98]];
  for(let i=0;i<24;i++){const a0=i/24*TAU-Math.PI,a1=(i+1)/24*TAU-Math.PI;for(const [r0,r1] of bands){const am=(a0+a1)/2,rm=(r0+r1)/2,cnt={};for(let q=0;q<7;q++){const aa=a0+(a1-a0)*(q%3+.5)/3,rr=r0+(r1-r0)*((q*.37)%1),b0=biome(cxM+Math.cos(aa)*rr/PXU,cyM+Math.sin(aa)*rr/PXU),b2=(b0==='road'||b0==='bridge'||b0==='river'||b0==='hamlet')?'meadow':b0;cnt[b2]=(cnt[b2]||0)+1}let b='meadow',bn=0;for(const k in cnt)if(cnt[k]>bn){bn=cnt[k];b=k}
   const col=fade(GROUNDC[b]||'#141c10',haze,rm/FAR*.5);const pts=[[Math.cos(a0)*r0,Math.sin(a0)*r0,-2.5],[Math.cos(a1)*r0,Math.sin(a1)*r0,-2.5],[Math.cos(a1)*r1,Math.sin(a1)*r1,-2.5],[Math.cos(a0)*r1,Math.sin(a0)*r1,-2.5]];
   const si=((Math.floor((am+Math.PI)/TAU*16)%16)+16)%16;sec[si].push([['S',pts,1,dawn?fade(col,'#806a50',.35):col]])}}
  // trees just beyond the edge of the region, where the map has woods, so the land carries on past the edge
  const CB=ctxFor(mx0-RX-50,my0-RY-50,mx0+2*RX+50,my0+2*RY+50);CB.segR=[];CB.segW=[];
  for(let z=-RY*PXU-1400;z<2*RY*PXU+1400;z+=66)for(let x=-RX*PXU-1400;x<2*RX*PXU+1400;x+=66){if(x>-RX*PXU-10&&x<2*RX*PXU+10&&z>-RY*PXU-10&&z<2*RY*PXU+10)continue;const mx=mx0+x/PXU,my=my0+z/PXU,b=biome(mx,my,CB),q=h32(x|0,z|0,31);
   if(!(b==='forest'||b==='wild'||(b==='woods'&&q<.35)||(b==='meadow'&&q<.05)))continue;const X=x-cx+(q-.5)*30,Z=z-cz+(h32(z|0,x|0,32)-.5)*30,s=1+q*.5,v=q<.5,D=Math.hypot(X,Z);
   const c=fade(v?'#142a18':'#1a3018',haze,D/FAR*.6),si=((Math.floor((Math.atan2(Z,X)+Math.PI)/TAU*16)%16)+16)%16;
   secN[si].push(v?[['F',[X,Z,0],[X,Z,60*s],14*s,.6,c,1]]:[['F',[X,Z,0],[X,Z,22*s],2.4,2,'#2a2016',1],['E',X,Z,40*s,15*s,15*s,14*s,c,1]])}
  return{far:sec.map(list=>list.flat().filter(Boolean)),near:secN.map(list=>list.flat().filter(Boolean))}};
 const VOFF=4000;
 const vistaModel=parts=>()=>{const {M,E,B}=mkModel(),sh=q=>xfPart(q,-VOFF,0,1,false);const M0=M;for(const p of parts){if(p[0]==='F')M.push(partF(p[1],p[2],p[3],p[4],p[5],1));else if(p[0]==='E')E(p[1],p[2],p[3],p[4],p[5],p[6],p[7],1);else if(p[0]==='B')B(p[1],p[2],p[3],p[4],p[5],p[6],p[7],1);else if(p[0]==='S')M.push(partS(p[1],p[2],p[3],1))}return M0.map(sh)};
 S.vista=null;
 const vistaFor=(mx0,my0)=>{const dawn=!!S.flags.relit,key=(mx0|0)+'_'+(my0|0)+'_'+(dawn?1:0);if(S.vista&&S.vista.key===key)return S.vista;
  const V=buildVista(mx0,my0,dawn),list=[];for(const [kind,secs] of [['f',V.far],['n',V.near]])secs.forEach((parts,i)=>{for(let j=0;j*140<parts.length;j++){const pc=parts.slice(j*140,(j+1)*140);list.push({k:'vis'+key+kind+i+'p'+j+'v',make:vistaModel(pc),a:(i+.5)/16*TAU-Math.PI,n:pc.length,near:kind==='n'})}});
  S.vista={key,sec:list,mx0,my0};for(const s of list)meshReadyLo(s.k,s.make);return S.vista};
 S.vistaModels=(add)=>{if(!V3.proj||!S.outdoor())return;let mx0,my0;
  if(S.map==='region'){mx0=S.rgn[0]*RX;my0=S.rgn[1]*RY}else{mx0=HV[0]*RX;my0=HV[1]*RY}
  const want=(mx0|0)+'_'+(my0|0)+'_'+(S.flags.relit?1:0),cx=MW*T/2,cz=MH*T/2,fx=Math.sin(V3.yaw),fz=-Math.cos(V3.yaw);
  const draw=(v,ox,oz,cnt)=>{let miss=0;for(const s of v.sec){if(!s.n)continue;const ok=meshReadyLo(s.k,s.make);if(!ok){miss++;continue}if(!cnt&&(s.near&&(S.detail()<2||S.deep)))continue;if(cnt)continue;const d=Math.cos(s.a)*fx+Math.sin(s.a)*fz;if(d<-.45)continue;add(s.k,s.make,cx+VOFF+ox,cz+oz,{f:[0,1],noGh:1})}return miss};
  if(S.vista&&S.vista.key!==want){if(frame-(S.crossF||-99)<4){const o=S.vista;draw(o,(o.mx0-mx0)*PXU,(o.my0-my0)*PXU);return}S.vOld=S.vista;vistaFor(mx0,my0)}else if(!S.vista)vistaFor(mx0,my0);
  const v=S.vista;if(S.vOld){if(draw(v,0,0,true)>0){const o=S.vOld;draw(o,(o.mx0-mx0)*PXU,(o.my0-my0)*PXU);return}S.vOld=null}
  draw(v,0,0)};

 // ================= up and down: levels, slopes, cliffs and drops =================
 // The land rises in levels (16 units each, up to 3 above the valley floor). Between levels there are cliffs; slopes
 // (roads always, and stretches here and there) lead up them; you can always hop down a single level. Fighting
 // stays on one flat plane: arrows and spells ignore height. Hearthvale and the hamlets sit on level ground.
 const LVH=16,smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
 const hField=(x,y,C)=>{if(x<24||y<24||x>1776||y>1276)return 0;
  const n1=vn(x*.045+3.1,y*.045+7.7),n2=vn(x*.11+1.3,y*.11+.2),rug=vn(x*.012+5,y*.012+9);
  let h=(n1*2.2+n2*.8-.9)*(.8+2.6*rug);
  for(const hl of C.hills){const ex=(x-hl[0])/(hl[2]*.6),ey=(y-(hl[1]-hl[2]*.18))/(hl[2]*.32),d=Math.sqrt(ex*ex+ey*ey);h+=2.2*Math.max(0,1-d*.8)}
  for(const m of C.mts){const ex=(x-m[0])/(m[3]*.42),ey=(y-(m[1]-m[2]*.35))/(m[2]*.4),e=Math.sqrt(ex*ex+ey*ey);if(e<2.4)h+=2.8*Math.max(0,1-(e-.7)/1.7)}
  let dR=99;for(const s of C.segW)dR=Math.min(dR,segD(x,y,s)-s[4]);const cy=smooth(.52,.68,vn(x*.018+11,y*.018+3));if(cy>0&&dR<16)h+=cy*2.6*Math.max(0,1-dR/16);
  if(dR<16){const bed=Math.max(0,Math.floor((n1*2.2-.7)*(.8+2.6*rug)*.55)),gate=vn(x*.22+4,y*.22+8)>.7?.35:1;h=Math.min(h,bed+Math.max(0,dR-(cy>0?.3:0))*(1+2.3*cy*gate))}
  for(const c of C.lakes)h=Math.min(h,Math.max(0,(Math.hypot((x-c[0])/c[2],(y-c[1])/c[3])-1)*c[2]*.9));
  for(const v of C.vil)h*=smooth(6,13,Math.hypot(x-(v[0]+8),y-(v[1]-5)));
  h*=smooth(10,26,Math.hypot(x-(HV[0]*RX+RX/2),y-(HV[1]*RY+RY/2)));
  h*=smooth(1,1.4,Math.hypot((x-930)/58,(y-650)/38));
  if(x<C.cmax+12)h*=clamp((x-coastX(y))/7,0,1);
  return Math.max(0,h)};
 // levels for a region and a one-tile margin round it, slopes, and a check that nowhere is cut off
 const DIRS=[[0,-1],[0,1],[-1,0],[1,0]];
 S.levelsFor=(rx,ry,tl,gm,B)=>{const x0=rx*RX,y0=ry*RY,C=ctxFor(x0-2,y0-2,x0+RX+2,y0+RY+2),W2=MW+2,H2=MH+2,lvm=new Int8Array(W2*H2);
  for(let y=-1;y<=MH;y++)for(let x=-1;x<=MW;x++){const mx=x0+(x+.5)*.5,my=y0+(y+.5)*.5;lvm[(x+1)+(y+1)*W2]=clamp(Math.floor(hField(mx,my,C)),0,3)}
  const lv=new Int8Array(MW*MH);for(let y=0;y<MH;y++)for(let x=0;x<MW;x++)lv[x+y*MW]=lvm[(x+1)+(y+1)*W2];
  // the sea, lakes and beaches lie flat at the bottom; only rivers step down
  for(let t=0;t<MW*MH;t++){const b=B[t];if(b==='sea'||b==='water'||b==='beach'){lv[t]=0;const x=t%MW,y=t/MW|0;lvm[(x+1)+(y+1)*W2]=0}}
  const walk=t=>(tl[t]===0||tl[t]===9)&&!gm[t],rp=new Uint8Array(MW*MH),wx=rx*MW,wy=ry*MH;
  const tryRamp=(t,force)=>{if(rp[t]||!walk(t))return false;const x=t%MW,y=t/MW|0;
   for(let d=0;d<4;d++){const nx=x+DIRS[d][0],ny=y+DIRS[d][1];if(nx<0||ny<0||nx>=MW||ny>=MH)continue;const n=nx+ny*MW;if(!walk(n)||lv[n]!==lv[t]+1)continue;
    const road=B[t]==='road'||B[n]==='road'||B[t]==='bridge',pick=force||road||h32(Math.floor((wx+x)/3)+d*101,Math.floor((wy+y)/3),55)<.17;if(pick){rp[t]=d+1;return true}}return false};
  for(let t=0;t<MW*MH;t++)tryRamp(t,false);
  // no corner of the region is cut off: wherever a higher patch can't be reached, a slope is added up to it
  const can=(a,b)=>{const d=lv[b]-lv[a];if(d<=0)return d>=-1;if(d>1)return false;const ax=a%MW,ay=a/MW|0,bx=b%MW,by=b/MW|0;return rp[a]===DIRS.findIndex(q=>q[0]===bx-ax&&q[1]===by-ay)+1};
  for(let pass=0;pass<8;pass++){const R=new Uint8Array(MW*MH),q=[];for(let t=0;t<MW*MH;t++){const x=t%MW,y=t/MW|0;if(walk(t)&&(x===0||y===0||x===MW-1||y===MH-1||B[t]==='road')){R[t]=1;q.push(t)}}
   while(q.length){const a=q.pop(),x=a%MW,y=a/MW|0;for(const [dx,dy] of DIRS){const nx=x+dx,ny=y+dy;if(nx<0||ny<0||nx>=MW||ny>=MH)continue;const b=nx+ny*MW;if(!R[b]&&walk(b)&&can(a,b)){R[b]=1;q.push(b)}}}
   let fixed=false;for(let t=0;t<MW*MH&&!fixed;t++){if(R[t]||!walk(t))continue;const x=t%MW,y=t/MW|0;for(const [dx,dy] of DIRS){const nx=x+dx,ny=y+dy;if(nx<0||ny<0||nx>=MW||ny>=MH)continue;const r=nx+ny*MW;if(R[r]&&lv[t]===lv[r]+1&&!rp[r]){rp[r]=DIRS.findIndex(q=>q[0]===-dx&&q[1]===-dy)+1;fixed=true;break}}}
   if(!fixed)break}
  // rope bridges: short spans of water between two banks at the same height (level 1 or more)
  const bridges=[];for(const [sx,sy] of [[1,0],[0,1]])for(let y=1;y<MH-1;y++)for(let x=1;x<MW-1;x++){const t=x+y*MW,pv=t-sx-sy*MW;if(tl[t]!==7||!walk(pv)||lv[pv]<1)continue;
   let n=0;while(n<5){const xx=x+sx*n,yy=y+sy*n;if(xx>=MW||yy>=MH||tl[xx+yy*MW]!==7)break;n++}const ex=x+sx*n,ey=y+sy*n;if(n<1||n>4||ex>=MW||ey>=MH)continue;const e=ex+ey*MW;
   if(!walk(e)||lv[e]!==lv[pv]||h32(wx+x,wy+y,61)>.55)continue;const span=[];for(let k=0;k<n;k++){const q=(x+sx*k)+(y+sy*k)*MW;tl[q]=9;gm[q]=0;B[q]='bridge';lv[q]=lv[pv];span.push(q)}bridges.push({span,d:sx?'h':'v'})}
  // rope bridges across canyons: between two high banks at the same height, over ground at least two levels lower
  const nearB=(x,y)=>bridges.some(b=>{const q=b.span[0];return Math.abs(q%MW-x)+Math.abs((q/MW|0)-y)<12});
  for(const [sx,sy] of [[1,0],[0,1]])for(let y=1;y<MH-1;y++)for(let x=1;x<MW-1;x++){const pv=(x-sx)+(y-sy)*MW,t=x+y*MW;if(!walk(pv)||lv[pv]<2||lv[t]>lv[pv]-2)continue;
   let n=0;while(n<10){const xx=x+sx*n,yy=y+sy*n;if(xx>=MW-1||yy>=MH-1)break;const q=xx+yy*MW;if(lv[q]>lv[pv]-2||tl[q]===1)break;n++}const ex=x+sx*n,ey=y+sy*n,e=ex+ey*MW;
   if(n<2||n>9||ex>=MW||ey>=MH||!walk(e)||lv[e]!==lv[pv]||nearB(x,y)||h32(wx+x,wy+y,67)>.45)continue;const span=[];for(let k=0;k<n;k++){const q=(x+sx*k)+(y+sy*k)*MW;tl[q]=9;gm[q]=0;B[q]='bridge';lv[q]=lv[pv];rp[q]=0;span.push(q)}bridges.push({span,d:sx?'h':'v',hi:1})}
  // ropes up the cliffs, here and there, away from the slopes
  const ropes=[];for(let t=0;t<MW*MH;t++){if(!walk(t)||rp[t])continue;const x=t%MW,y=t/MW|0;if(x<2||y<2||x>MW-3||y>MH-3)continue;
   for(let d=0;d<4;d++){const n=(x+DIRS[d][0])+(y+DIRS[d][1])*MW;if(!walk(n))continue;const dl=lv[n]-lv[t];if(dl<1||dl>2)continue;if(h32(wx+x,wy+y,63+d)>(dl===2?.12:.035))continue;ropes.push({t,n,d,dl});break}}
  return{lv,rp,lvm,bridges,ropes}};
 // ground height at a point of the current region (or a neighbour, if it has been worked out)
 const ghIn=(lv,rp,x,y)=>{const tx=Math.floor(x/T),ty=Math.floor(y/T);if(tx<0||ty<0||tx>=MW||ty>=MH)return 0;const t=tx+ty*MW,L=lv[t],d=rp?rp[t]:0;if(!d)return L*LVH;
  const fx=(x-tx*T)/T,fy=(y-ty*T)/T,f=d===1?1-fy:d===2?fy:d===3?1-fx:fx;return(L+clamp(f,0,1))*LVH};
 S.gh=(x,y)=>{if(!S.lv||S.map!=='region')return 0;if(x>=0&&y>=0&&x<MW*T&&y<MH*T)return ghIn(S.lv,S.rp,x,y);
  const ox=Math.floor(x/(MW*T)),oy=Math.floor(y/(MH*T)),V=S.virt&&S.virt(S.rgn[0]+ox,S.rgn[1]+oy);return V&&V.lv?ghIn(V.lv,V.rp,x-ox*MW*T,y-oy*MH*T):0};
 // can something walk from where it is to here? (up only by a slope; down a single level at most)
 S.stepOK=(e,nx,ny)=>{if(S.map==='village'&&!S.noclip&&S.hbHit&&S.hbHit(e,nx,ny))return false;if(!S.lv||S.map!=='region'||S.noclip)return true;const a=tAt(e.x,e.y),b=tAt(nx,ny);if(a<0||b<0||a===b||a>=MW*MH||b>=MW*MH)return true;
  if(S.thick&&S.thick[b]&&!S.thick[a]&&!(e.h&&e.h.id==='elf'))return false;
  const ax=a%MW,ay=a/MW|0,bx=b%MW,by=b/MW|0;if(Math.abs(ax-bx)>1||Math.abs(ay-by)>1)return true;if(Math.abs(ax-bx)+Math.abs(ay-by)!==1)return S.stepOK(e,nx,e.y)&&S.stepOK({x:nx,y:e.y,h:e.h,jmp:e.jmp,rz:e.rz},nx,ny);
  const d=S.lv[b]-S.lv[a];if(tiles[a]===7&&tiles[b]===7&&Math.abs(d)<=1)return true;if(d<=0)return d>=-1;if(d>1)return false;if(e.jmp&&e.jmp.ph==='air'&&(e.rz||0)>12)return true;return S.rp[a]===DIRS.findIndex(q=>q[0]===bx-ax&&q[1]===by-ay)+1};
 // in the village the houses are real models, so the engine's own solid blocks on their tiles are taken out (they sat flush with
 // the plaster, so the houses showed as black blocks with only the shutters and beams poking through)
 // on the tower roof the engine's wall blocks round the room go, so the parapet and the drop beyond are the tower's own
 const roofStrip=v=>{const o=[];for(let i=0;i<v.length;i+=30){let drop=false;for(let k=0;k<3;k++){const j=i+k*10;const d=Math.hypot(v[j+8]-40.5*T,v[j+9]-30.5*T);if(v[j+1]>.5&&d<5.5*T)drop=true;if(d>3.4*T&&d<9*T&&Math.abs(v[j+1])<.6)drop=true}if(drop)continue;for(let k=0;k<30;k++)o.push(v[i+k])}v.length=0;for(let i=0;i<o.length;i++)v.push(o[i])};
 const inTower=(tx,ty)=>(tx+.5-14)**2+(ty+.5-10)**2<=9.2;
 const hbStrip=v=>{const o=[];for(let i=0;i<v.length;i+=30){let raised=false,inH=true;for(let k=0;k<3;k++){const j=i+k*10;if(v[j+1]>.5)raised=true;const tx=Math.floor(v[j+8]/T),ty=Math.floor(v[j+9]/T);if(!S.hbTile(tx,ty)&&!inTower(tx,ty))inH=false}
   if(raised&&inH)continue;for(let k=0;k<30;k++)o.push(v[i+k])}v.length=0;for(let i=0;i<o.length;i++)v.push(o[i])};
 // the engine's 3D build: raise each tile to its level, tilt the slopes, and add the cliff faces between levels
 S.g3post=v=>{if(S.map==='village'&&S.hbTile){hbStrip(v);return}if(S.map==='inside'&&S.inGrp==='tower'){roofStrip(v);return}if(!S.lv||S.map!=='region')return;const lv=S.lv,rp=S.rp,lvm=S.lvm;
  for(let i=0;i<v.length;i+=10){const tx=Math.floor(v[i+8]/T),ty=Math.floor(v[i+9]/T);if(tx<0||ty<0||tx>=MW||ty>=MH)continue;const t=tx+ty*MW;
   if(tiles[t]===7&&Math.abs(v[i+7]-3)<.01)v[i+7]=S.rB&&S.rB[t]==='sea'?2.96:2.97;
   if(rp[t]&&Math.abs(v[i+1])<.5)v[i+1]+=ghIn(lv,rp,clamp(v[i],tx*T,tx*T+T-.001),clamp(v[i+2],ty*T,ty*T+T-.001));else v[i+1]+=lv[t]*LVH}
  const lvAt=(x,y)=>lvm[(x+1)+(y+1)*(MW+2)];
  const surf=(x,y,px,py)=>{if(x<0||y<0||x>=MW||y>=MH)return lvAt(x,y)*LVH;return ghIn(lv,rp,px,py)};
  const face=(P,cx,cz,u0,u1,bank)=>{const sh=(bank?1:(S.cliffSh||1.05))+100+(bank?1:(S.cliffMat??0))*40;const UV=[[u0,0],[u1,0],[u1,0],[u0,0]];for(const k of [0,1,2,0,2,3]){const p=P[k];v.push(p[0],p[1],p[2],UV[k][0],UV[k][1],p[0],p[2],sh,cx,cz)}};
  const tk=(x,y)=>x<0||y<0||x>=MW||y>=MH?-1:tiles[x+y*MW],falls=[];
  for(let y=-1;y<MH;y++)for(let x=-1;x<MW;x++){
   for(const [dx,dy] of [[1,0],[0,1]]){const ax=x,ay=y,bx=x+dx,by=y+dy;if((ax<0||ay<0)&&(bx<0||by<0||bx>=MW||by>=MH))continue;if(ax>=MW||ay>=MH)continue;
    // the shared edge: endpoints e0,e1; sample each side just inside
    let e0,e1;if(dx){e0=[bx*T,by*T];e1=[bx*T,by*T+T]}else{e0=[bx*T,by*T];e1=[bx*T+T,by*T]}
    const ins=(tx,ty,p)=>[clamp(p[0],tx*T+.01,tx*T+T-.01),clamp(p[1],ty*T+.01,ty*T+T-.01)];
    const hA0=surf(ax,ay,...ins(ax,ay,e0)),hA1=surf(ax,ay,...ins(ax,ay,e1)),hB0=surf(bx,by,...ins(bx,by,e0)),hB1=surf(bx,by,...ins(bx,by,e1));
    const inA=ax>=0&&ay>=0,inB=bx<MW&&by<MH,ka=tk(ax,ay),kb=tk(bx,by);
    if((ka===9&&hA0>hB0+.5)||(kb===9&&hB0>hA0+.5)||(ka===9&&kb===7)||(kb===9&&ka===7))continue;
    if(ka===7&&kb===7&&Math.abs(hA0-hB0)>.5){falls.push({x:(e0[0]+e1[0])/2,y:(e0[1]+e1[1])/2,d:dx?'v':'h',top:Math.max(hA0,hB0),bot:Math.min(hA0,hB0),dn:hA0>hB0?[dx,dy]:[-dx,-dy]});continue}
    const bank=(inA&&rp[ax+ay*MW])||(inB&&rp[bx+by*MW]);
    if(inA&&(hA0>hB0+.5||hA1>hB1+.5))face([[e0[0],hA0,e0[1]],[e1[0],hA1,e1[1]],[e1[0],Math.min(hA1,hB1),e1[1]],[e0[0],Math.min(hA0,hB0),e0[1]]],ax*T+8,ay*T+8,dx?e0[1]:e0[0],dx?e1[1]:e1[0],bank);
    if(inB&&(hB0>hA0+.5||hB1>hA1+.5))face([[e0[0],hB0,e0[1]],[e1[0],hB1,e1[1]],[e1[0],Math.min(hA1,hB1),e1[1]],[e0[0],Math.min(hA0,hB0),e0[1]]],bx*T+8,by*T+8,dx?e0[1]:e0[0],dx?e1[1]:e1[0],bank)}}
  S.falls=falls;
  const ox=S.rgn[0]*MW*T,oz=S.rgn[1]*MH*T,A=S.wobble??5.5;
  for(let i=0;i<v.length;i+=10){const x=v[i],z=v[i+2],gx=Math.round(x/T),gz=Math.round(z/T);if(Math.abs(x-gx*T)>.05||Math.abs(z-gz*T)>.05)continue;
   const wx=gx+ox/T,wz=gz+oz/T;v[i]+=(h32(wx,wz,71)-.5)*2*A;v[i+2]+=(h32(wx,wz,73)-.5)*2*A}};
 // the camera rises and falls with your hero, gently
 S.camHv=0;S.camH=()=>{const L=lead();const g=L?S.gh(L.x,L.y):0;S.camHv+=(g-S.camHv)*.06;return S.camHv};
 // figures drop smoothly down a ledge instead of snapping
 S.ghEnt=e=>{const g=S.gh(e.x,e.y);if(e.ghS==null||Math.abs(e.ghS-g)>LVH*2.5)e.ghS=g;else e.ghS+=(g-e.ghS)*(g<e.ghS?.3:.5);return e.ghS};
 S.liftAll=L=>{if(!S.lv||S.map!=='region')return;for(const o of L){if(o.noGh)continue;const e=o.ent||o.hero;o.lift=(o.lift||0)+(e?S.ghEnt(e):S.gh(o.x,o.z))}};
 // ================= one land without edges =================
 // The regions around the one you are in are worked out a few rows at a time in spare moments and drawn around it:
 // their ground, their woods (the very same models used once you get there), houses and landmarks. Step over the
 // edge and the next region simply becomes the one you are in; everyone keeps their place. No fade, no jump.
 const NB=new Map(),NBQ=[],VL=new Map(),VQ=[],rk=(rx,ry)=>rx+','+ry,isHV=(rx,ry)=>rx===HV[0]&&ry===HV[1];
 const nbJob=(rx,ry)=>{const k=rk(rx,ry);if(NB.has(k))return NB.get(k);const j={rx,ry,y:0,B:new Array(MW*MH),C:null,done:false};NB.set(k,j);NBQ.push(j);return j};
 const nbStep=budget=>{const t0=performance.now();
  for(let i=NBQ.length-1;i>=0;i--){const j=NBQ[i];if(NB.get(rk(j.rx,j.ry))!==j||(!j.done&&ringOf(j.rx,j.ry)>5)){if(NB.get(rk(j.rx,j.ry))===j){NB.delete(rk(j.rx,j.ry));const v=VL.get(rk(j.rx,j.ry));if(v&&!v.ready)VL.delete(rk(j.rx,j.ry))}NBQ.splice(i,1)}}
  NBQ.sort((a,b)=>ringOf(a.rx,a.ry)-ringOf(b.rx,b.ry)||a.y-b.y);
  while(NBQ.length&&performance.now()-t0<budget){const j=NBQ[0];if(NB.get(rk(j.rx,j.ry))!==j){NBQ.shift();continue}const x0=j.rx*RX,y0=j.ry*RY;if(!j.C)j.C=ctxFor(x0,y0,x0+RX,y0+RY);
   for(let x=0;x<MW;x++)j.B[x+j.y*MW]=biome(x0+(x+.5)*.5,y0+(j.y+.5)*.5,j.C);if(++j.y>=MH){j.done=true;j.C=null;NBQ.shift()}}};
 S.nbTake=(rx,ry)=>{const j=NB.get(rk(rx,ry));return j&&j.done?j.B.slice():null};
 // a neighbour as it will be: tiles, houses, landmarks, and its woods as blocks and pieces (built in a sandbox so nothing in play is touched)
 const ringOf=(rx,ry)=>{const c=S.map==='village'?HV:S.rgn||HV;return Math.max(Math.abs(rx-c[0]),Math.abs(ry-c[1]))};
 const virt=(rx,ry)=>{const k=rk(rx,ry),lite=ringOf(rx,ry)>2;let v=VL.get(k);if(v){if(v.ready&&v.lite&&!lite){v.ready=false;v.lite=false;VQ.unshift(k)}return v.ready?v:null}VL.set(k,{rx,ry,ready:false,lite});if(lite)VQ.push(k);else VQ.unshift(k);nbJob(rx,ry);return null};
 S.virt=virt;
 const SBK=['trees','cols','fences','flags2','chim','smoke','ftiles','rocks','reeds','bushes','deep','_chk','rB','houses','rgn','map','marks','lv','rp','lvm','ropes','rbr','falls','forestT','thick','fpath'];
 const virtBuild=v=>{const j=NB.get(rk(v.rx,v.ry));if(!j||!j.done)return false;const RT=regionTiles(v.rx,v.ry,j.B.slice()),mk='r'+v.rx+'x'+v.ry;
  if(v.lite){Object.assign(v,{fT:RT.fT,thick:RT.thick,fpath:RT.fpath,ropes:RT.ropes,rbr:RT.bridges,lv:RT.lv,rp:RT.rp,lvm:RT.lvm,tl:RT.tl,gm:RT.gm,ro:RT.ro,B:RT.B,houses:RT.houses,marks:RT.marks,mk,pieces:[],ready:true});return true}
  const sv={tiles,gmap,roomOf},so={};for(const k of SBK)so[k]=S[k];
  try{tiles=RT.tl;gmap=RT.gm;roomOf=RT.ro;S.rB=RT.B;S.houses=RT.houses;S.rgn=[v.rx,v.ry];S.map='region';S.marks=RT.marks;S.lv=RT.lv;S.rp=RT.rp;S.lvm=RT.lvm;S.forestT=RT.fT;S.thick=S.keepCut(RT.thick);S.fpath=RT.fpath;landWorld();const its=S.blockItems();v.items2=its;const bl=makeBlocks(its,mk);v.pieces=makePieces(bl,mk)}
  finally{tiles=sv.tiles;gmap=sv.gmap;roomOf=sv.roomOf;for(const k of SBK)S[k]=so[k]}
  Object.assign(v,{fT:RT.fT,thick:RT.thick,fpath:RT.fpath,ropes:RT.ropes,rbr:RT.bridges,lv:RT.lv,rp:RT.rp,lvm:RT.lvm,tl:RT.tl,gm:RT.gm,ro:RT.ro,B:RT.B,houses:RT.houses,marks:RT.marks,mk,gk:'gr'+mk+'g',ready:true});return true};
 const buildNow=(k,mk)=>{try{if(V3.gl&&!MESH[k]){g3mbuild(k,mk,false);g3mbuild(k,mk,true)}}catch(e){}};
 // the ground of a neighbour: runs of flat colour along each row, coloured like the floor of the regions you have walked
 const PALD={meadow:[52,70,38],woods:[44,62,34],forest:[42,58,32],wild:[40,56,30],hill:[58,68,40],foot:[78,76,64],road:[96,80,56],bridge:[96,80,56],beach:[140,124,90],marsh:[44,54,36],fieldA:[94,94,44],fieldB:[78,94,46],hamlet:[64,68,48],town:[74,70,60],water:[26,52,86],mount:[100,96,92],ff:[26,38,22]};
 S.pal={};S.gDim=.74;const palC=k=>tohex((S.pal[k]||PALD[k]||PALD.meadow).map(v=>v*S.gDim));
 const gkey=(V,t)=>{const v=V.tl[t];if(v===7)return'water';if(v===1)return V.B[t]==='mount'?'mount':'meadow';if(V.gm[t])return'ff';const b=V.B[t];return b==='river'||b==='sea'?'water':b};
 const groundModel=V=>()=>{const {M,B}=mkModel(),X=MW*T/2,Z=MH*T/2,col=V.col;
  for(let y=0;y<MH;y++){let x=0;while(x<MW){const t=x+y*MW,key=col?col[t]:gkey(V,t);let x2=x+1;while(x2<MW&&(col?col[x2+y*MW]:gkey(V,x2+y*MW))===key)x2++;
    const x0=x*T-X,x1=x2*T-X,z0=y*T-Z,z1=(y+1)*T-Z,wall=col?V.tl[t]===1:key==='mount',c=col?tohex([key>>16&255,key>>8&255,key&255].map(v=>v*S.gDim)):palC(key);
    if(wall)B((x0+x1)/2,(z0+z1)/2,12,(x1-x0)/2,T/2,12,c);else M.push(partS([[x0,z0,-.25],[x1,z0,-.25],[x1,z1,-.25],[x0,z1,-.25]],.3,c,0));x=x2}}return M};
 // the colours actually painted on the floor of the region you are in, kept as the colours for that kind of land
 const mapPix=()=>{try{const k=mc.width/(MW*T),W=mc.width,d=mg.getImageData(0,0,W,mc.height).data;return(x,y)=>{const i=(((y*k)|0)*W+((x*k)|0))*4;return[d[i],d[i+1],d[i+2]]}}catch(e){return null}};
 const tileCol=(px,x,y)=>{let r=0,g=0,b=0;for(const [a,c] of [[4,4],[12,4],[4,12],[12,12],[8,8]]){const q=px(x*T+a,y*T+c);r+=q[0];g+=q[1];b+=q[2]}return[r/5,g/5,b/5]};
 S.afterMap=()=>{if(S.map==='region'){const px=mapPix();if(!px)return;const acc={};const V={tl:tiles,gm:gmap,B:S.rB};
   for(let t=0;t<MW*MH;t+=3){const x=t%MW,y=t/MW|0,k=gkey(V,t);if(k==='mount'&&tiles[t]!==1)continue;const c=tileCol(px,x,y),a=acc[k]||(acc[k]=[0,0,0,0]);a[0]+=c[0];a[1]+=c[1];a[2]+=c[2];a[3]++}
   for(const k in acc){const a=acc[k];if(a[3]>=6)S.pal[k]=[a[0]/a[3],a[1]/a[3],a[2]/a[3]]}}
  else if(S.map==='village'){const px=mapPix();if(!px)return;const col=new Int32Array(MW*MH);
   for(let t=0;t<MW*MH;t++){const c=tileCol(px,t%MW,t/MW|0).map(v=>Math.round(v/5)*5);col[t]=(Math.min(255,c[0])<<16)|(Math.min(255,c[1])<<8)|Math.min(255,c[2])}
   const V={village:true,tl:tiles.slice(),gm:gmap.slice(),col,houses:HOUSES,marks:[],pieces:S.pieces||[],mk:'village',gk:'grvillageg',ready:true};V.ro=roomOf.slice();S.vSnap=V}};
 // the pieces of land: whole pieces far off, single blocks (which fade when they hide the party) close by
 const hasM=k=>MESH[k]&&MESH[k+'~lo'];
 S.drawLand=(add,inR,pieces,ox,oz)=>{const L=lead(),lx=L?L.x:0,lz=L?L.y:0,ey=V3.eye,cur=!ox&&!oz;
  for(const P of pieces){const cx=P.X+ox,cz=P.Z+oz;if(!inR(cx,cz,125))continue;
   const rd=Math.hypot(Math.max(P.X0+ox-lx,0,lx-(P.X1+ox)),Math.max(P.Z0+oz-lz,0,lz-(P.Z1+oz))),eD=ey?Math.hypot(cx-ey[0],cz-ey[2]):999;if(rd>(S.ftR1||1e9))continue;
   if(rd>250&&eD>140){if(meshReadyLo(P.k,P.make)){add(P.k,P.make,cx,cz,{f:[0,1],noGh:1});continue}if(!cur)continue;for(const c of P.blocks)if(hasM(c.k)&&inR(c.X,c.Z,70))add(c.k,c.make,c.X,c.Z,{f:[0,1],noGh:1});continue}
   let n=0;for(const c of P.blocks)if(meshReady(c.k,c.make))n++;
   if(n<P.blocks.length&&eD>140&&meshReadyLo(P.k,P.make)){add(P.k,P.make,cx,cz,{f:[0,1],noGh:1});continue}
   for(const c of P.blocks){if(!hasM(c.k)||!inR(c.X+ox,c.Z+oz,70))continue;let hide=false;
    // a tree fades only when it is truly between the camera and your hero: clearly nearer the camera than you, in a narrow cone towards you,
    // and never within a few steps of your hero (so nothing beside or ahead of you is ever hidden)
    // only a tree the camera is actually inside is left out (it is behind you); nothing as far away as your hero, or further, ever is
    // a tree fades only when it blocks the view of your hero directly: the camera is inside it, or it stands on the line from the camera
    // to your hero and clearly nearer the camera. Nothing beside, around or ahead of your hero ever fades.
    const gone=it=>S.blocksView(it.x+ox,it.y+oz,it.sc||1);
    if(V3.proj&&c.items)for(const it of c.items)if(/^(fr|tr|bs)/.test(it.k)&&gone(it)){hide=true;break}
    if(!hide){add(c.k,c.make,c.X+ox,c.Z+oz,{f:[0,1],noGh:1});continue}
    // only the trees actually in the way are left out; the rest of the group is drawn one by one
    if(c.items)for(const it of c.items){if(/^(fr|tr|bs)/.test(it.k)&&gone(it))continue;add('it:'+it.k,it.mk,it.x+ox,it.y+oz,{f:it.sw?[1,0]:[0,1],sc:it.sc||1,noGh:1,lift:it.z||0})}}}};
 // the eight regions round about
 S.skirts=(add,inR)=>{if(!V3.proj||!S.outdoor())return;const cur=S.map==='village'?HV:S.rgn,L=lead();if(!L)return;const det=S.detail();
  for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){if(!dx&&!dy)continue;const nx=cur[0]+dx,ny=cur[1]+dy,V=isHV(nx,ny)?S.vSnap:virt(nx,ny);if(!V)continue;
   const ox=dx*MW*T,oz=dy*MH*T;
   const far=Math.hypot(Math.max(ox-L.x,0,L.x-(ox+MW*T)),Math.max(oz-L.y,0,L.y-(oz+MH*T)));if(det<1&&far>220)continue;if(det<2&&far>900)continue;
   S.drawLand(add,inR,V.pieces,ox,oz);if(far>800)continue;
   V.houses.forEach((h,i)=>{const [x0,y0,x1,y1,k]=h,w=(x1-x0+1)*T,d=(y1-y0+1)*T,X=(x0+x1+1)*T/2+ox,Z=(y0+y1+1)*T/2+oz;if(!inR(X,Z,Math.max(w,d)/2+50)||Math.hypot(X-L.x,Z-L.y)>900)return;
    const rot=d>w,rc=roofOf(h,i),fl=k==='inn'?2:k?1:(i%2?2:1),key='hs:'+V.mk+i+'h',mk=()=>rot?houseModel(d,w,k,rc,fl):houseModel(w,d,k,rc,fl);if(meshReady(key,mk))add(key,mk,X,Z,{f:rot?[1,0]:[0,1]})});
   for(const m of V.marks){const X=m.x*T+ox,Z=m.y*T+oz;if(!inR(X,Z,80))continue;if(m.k==='tower')add('ruintw',ruinTowerModel,X,Z,{f:[0,1]});else if(m.k==='beacon')add('bcnt',beaconModel,X,Z,{f:[0,1]})}
   if(V.village){const X=14*T+ox,Z=10*T+oz,lv=S.flags.relit?1:0,fr=(frame>>3)&1,key='tw:'+lv+fr+'t',mk=()=>towerModel(lv,fr);if(inR(X,Z,90)&&meshReady(key,mk))add(key,mk,X,Z,{f:[0,1]})}}};
 // past the edge of the map: the edge row carries on into the neighbour where you could walk there, so you can step over
 S.edgeT=(x,y)=>{if(!S.on||!(S.map==='region'||S.map==='village')||S.cine)return -1;const ox=x<0?-1:x>=MW?1:0,oy=y<0?-1:y>=MH?1:0;if(ox&&oy)return -1;
  const cx=clamp(x,0,MW-1),cy=clamp(y,0,MH-1),cur=S.map==='village'?HV:S.rgn,nx=cur[0]+ox,ny=cur[1]+oy;
  const gateOK=(o)=>S.flags.northOpen&&((o.y===-1&&cx>=20&&cx<=22)||(o.x!==0&&cy>=19&&cy<=21));
  if(S.map==='village'){if(!gateOK({x:ox,y:oy}))return -1}
  else if(isHV(nx,ny)){if(!gateOK({x:-ox,y:-oy}))return -1}
  else{const V=virt(nx,ny);if(!V)return -1;const t=(ox?(ox<0?MW-1:0):cx)+(oy?(oy<0?MH-1:0):cy)*MW;if(!(V.tl[t]===0||V.tl[t]===9)||V.gm[t])return -1}
  return cx+cy*MW};
 // walking over: the next region becomes the one you are in, at the same spot in the world
 {const pl=document.createElement('div');pl.id='stPlace';pl.style.cssText='position:absolute;left:50%;top:13%;transform:translateX(-50%);z-index:44;font:11px "Press Start 2P",monospace;color:#f4e2b0;text-shadow:0 2px 0 #000,0 0 8px #000;letter-spacing:2px;pointer-events:none;opacity:0;transition:opacity .8s;white-space:nowrap';(document.getElementById('screen')||document.body).append(pl)}
 let placeT=0;S.placeNote=t=>{const e=$s('stPlace');if(!e)return;e.textContent=t;e.style.opacity=1;clearTimeout(placeT);placeT=setTimeout(()=>{e.style.opacity=0},2600)};
 S.crossTo=d=>{const cur=S.map==='village'?HV:S.rgn,nx=cur[0]+d[0],ny=cur[1]+d[1],dx=-d[0]*MW*T,dz=-d[1]*MH*T,L=lead();
  const keepM=mons.filter(m=>!m.dead&&m.t!=='boss'&&!m.npc&&Math.hypot(m.x-L.x,m.y-L.y)<220);
  const moves=players.filter(p=>p.joined).sort((a,b)=>(b===L)-(a===L)).map(p=>({p,x:p.x+dx,y:p.y+dz}));
  if(items)S.keepItems[S.map==='region'?'r:'+cur[0]+','+cur[1]:S.map]=[...items];
  const before=S.map;if(isHV(nx,ny))S.map='village';else{S.map='region';S.rgn=[nx,ny]}
  genLevel(level);
  const okp=(x,y)=>x>-10&&y>-10&&x<MW*T+10&&y<MH*T+10&&!boxHit(x,y,5),okc=(x,y)=>x>-MW*T*.6&&y>-MH*T*.6&&x<MW*T*1.6&&y<MH*T*1.6;
  if(S.trail)for(const q of S.trail){q[0]+=dx;q[1]+=dz}
  for(const o of moves){const p=o.p;if(p._jx!=null){p._jx+=dx;p._jy+=dz}if(okp(o.x,o.y)||(p!==L&&okc(o.x,o.y))){p.x=o.x;p.y=o.y}else{const s=freeSpot(clamp(Math.floor(L.x/T)-d[0]*2,1,MW-2),clamp(Math.floor(L.y/T)-d[1]*2,1,MH-2));p.x=s[0];p.y=s[1]}
   p.lx=p.x;p.ly=p.y;p.rest=null;p.off=0;p.stX=p.x;p.stY=p.y}
  L.postA=undefined;
  for(const m of keepM){m.x+=dx;m.y+=dz;if(okp(m.x,m.y))mons.push(m)}
  if(V3.fx!=null){V3.fx+=dx;V3.fz+=dz}if(V3.px!=null){V3.px+=dx;V3.py+=dz}S.crossF=frame;S.vShift=[dx,dz];
  if(S.order&&S.order.k==='hold')S.setOrder('follow',true);
  updateCam();hud();
  if(S.map==='village')S.placeNote('HEARTHVALE');else{const mx=nx*RX+RX/2,my=ny*RY+RY/2,pn=placeName(mx,my),c={};for(const b of S.rB)c[b]=(c[b]||0)+1;let top='meadow',n=0;for(const k in c)if(!WET.has(k)&&k!=='mount'&&c[k]>n){n=c[k];top=k}
   const t=((pn?pn+' · ':'')+(BNAME[top]||'')).toUpperCase();if(t!==S.lastPlace||before==='village')S.placeNote(t);S.lastPlace=t}};
 let edgeTipF=-999;
 // the eight round about first, then the ring beyond them so crossing over never shows an empty horizon
 const RING=[[0,-1],[0,1],[-1,0],[1,0],[-1,-1],[1,-1],[-1,1],[1,1]];for(let r=2;r<=4;r++)for(let dy=-r;dy<=r;dy++)for(let dx=-r;dx<=r;dx++)if(Math.max(Math.abs(dx),Math.abs(dy))===r)RING.push([dx,dy]);
 S.edgeGo=()=>{if(!(S.map==='region'||S.map==='village'))return;
  // get the land round about ready, nearest first
  {const L=lead(),c=S.map==='village'?HV:S.rgn;let urgent=false;if(L&&c&&S.map==='region'){const tx=L.x/T,ty=L.y/T,dx=tx<8?-1:tx>MW-8?1:0,dy=ty<8?-1:ty>MH-8?1:0;
    for(const [ax,ay] of [[dx,0],[0,dy],[dx,dy]]){if(!ax&&!ay)continue;const k=rk(c[0]+ax,c[1]+ay);if(isHV(c[0]+ax,c[1]+ay))continue;const v=VL.get(k);if(!v||!v.ready){urgent=true;if(!v)virt(c[0]+ax,c[1]+ay)}}}
   if(frame%30===0)for(const [k,v] of VL)if(!v.ready&&ringOf(v.rx,v.ry)<=5&&VQ.indexOf(k)<0)VQ.push(k);
   for(let i=VQ.length-1;i>=0;i--){const v=VL.get(VQ[i]);if(!v||v.ready||ringOf(v.rx,v.ry)>5){if(v&&!v.ready)VL.delete(VQ[i]);VQ.splice(i,1)}}
   VQ.sort((a,b)=>{const va=VL.get(a),vb=VL.get(b);return ringOf(va.rx,va.ry)-ringOf(vb.rx,vb.ry)});
   nbStep(urgent?24:3);
   for(let i=0;i<VQ.length;i++){const v=VL.get(VQ[i]);const j=NB.get(VQ[i]);if(!j){nbJob(v.rx,v.ry);continue}if(j.done){if(virtBuild(v))VQ.splice(i,1);break}}}
  const cur=S.map==='village'?HV:S.rgn;for(const [dx,dy] of RING)if(!isHV(cur[0]+dx,cur[1]+dy))virt(cur[0]+dx,cur[1]+dy);
  // forget land more than three regions away
  if(frame%240===0)for(const [k,v] of VL){if(Math.max(Math.abs(v.rx-cur[0]),Math.abs(v.ry-cur[1]))>5){VL.delete(k);NB.delete(k);const i=VQ.indexOf(k);if(i>=0)VQ.splice(i,1)}}
  if(S.dlg||S.cine)return;const L=lead();if(!L||!L.alive)return;
  let d=null;if(L.y<0)d=[0,-1];else if(L.y>=MH*T)d=[0,1];else if(L.x<0)d=[-1,0];else if(L.x>=MW*T)d=[1,0];
  if(d){S.crossTo(d);return}
  if(L.mv&&frame-edgeTipF>300){const tx=L.x/T|0,ty=L.y/T|0;let out=null;if(L.y<T*.6)out=[tx,-1];else if(L.y>(MH-.6)*T)out=[tx,MH];else if(L.x<T*.6)out=[-1,ty];else if(L.x>(MW-.6)*T)out=[MW,ty];
   const nb=out&&S.map==='region'?virt(S.rgn[0]+(out[0]<0?-1:out[0]>=MW?1:0),S.rgn[1]+(out[1]<0?-1:out[1]>=MH?1:0)):null;
   if(out&&nb&&nb.ready&&S.edgeT(out[0],out[1])<0&&S.map==='region'){edgeTipF=frame;S.tip('The way is blocked there. Find a road, a ford or another way round.',200)}}};
 // ================= the ground beyond the edge, exactly as the engine draws it =================
 // Each neighbouring region's floor, water, bridges and walls are built by the engine's own builder (in a sandbox)
 // and drawn with the engine's own world shader, moved into place. Same texture, same tiling, same light: no seam.
 // Regions two away get a light version (floor, water and wall tops only, with a smaller map texture).
 const G3N=new Map();
 const W3=MW*T,H3=MH*T;
 const coverSet=(houses,village)=>{const c=new Uint8Array(MW*MH);for(const h of houses||[])for(let y=h[1];y<=h[3];y++)for(let x=h[0];x<=h[2];x++)c[x+y*MW]=1;if(village)for(let y=9;y<=10;y++)for(let x=13;x<=14;x++)c[x+y*MW]=1;return c};
 const splitV=(v,cov)=>{const mat=[],tx=[];for(let i=0;i<v.length;i+=30){if(cov){const tx0=Math.floor(v[i+8]/T),ty0=Math.floor(v[i+9]/T);if(tx0>=0&&ty0>=0&&tx0<MW&&ty0<MH&&cov[tx0+ty0*MW]&&v[i+1]>.5)continue}let sh=v[i+7];let base=sh>99.5?sh-100-Math.floor((sh-100)/40)*40:sh;
   if(sh>99.5&&base>11.5)continue;if(base<0)continue;if(base>5.5&&base<11.5){for(let k=0;k<3;k++)v[i+k*10+7]-=6}
   (sh>99.5?mat:tx).push(...v.slice(i,i+30))}return[new Float32Array(mat),new Float32Array(tx)]};
 const mkTex=(gl,cv)=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,cv);
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
   gl.bindTexture(gl.TEXTURE_2D,V3.tMap);return t};
 const g3store=(key,v,cv,lo,cov)=>{const gl=V3.gl;if(!gl)return;const old=G3N.get(key);if(old)g3free(old);const [a,b]=splitV(v,cov),N={lo,ver:tilesVer};
  N.bM=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,N.bM);gl.bufferData(gl.ARRAY_BUFFER,a,gl.STATIC_DRAW);N.nM=a.length/10;
  N.bT=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,N.bT);gl.bufferData(gl.ARRAY_BUFFER,b,gl.STATIC_DRAW);N.nT=b.length/10;N.tex=mkTex(gl,cv);N.cv=cv;
  gl.bindBuffer(gl.ARRAY_BUFFER,V3.bStat);G3N.set(key,N);return N};
 const g3free=N=>{const gl=V3.gl;try{gl.deleteBuffer(N.bM);gl.deleteBuffer(N.bT);gl.deleteTexture(N.tex)}catch(e){}};
 const copyMC=sc=>{const c=document.createElement('canvas');c.width=Math.round(mc.width*sc);c.height=Math.round(mc.height*sc);c.getContext('2d').drawImage(mc,0,0,c.width,c.height);return c};
 // the light version: one quad per run of floor, water or wall top along each row
 const loGeom=V=>{const v=[],push=(P,uv,sh)=>{for(const i of [0,1,2,0,2,3]){const p=P[i];v.push(p[0],p[1],p[2],uv[i][0],uv[i][1],p[0],p[2],sh,p[0],p[2])}};
  const LVq=t=>V.lv?V.lv[t]:0,kind=t=>{const k=V.tl[t];return (k===7||k===9?2:k===1?1:0)+LVq(t)*4};
  for(let y=0;y<MH;y++){let x=0;while(x<MW){const kd=kind(x+y*MW);let x2=x+1;while(x2<MW&&kind(x2+y*MW)===kd)x2++;const X0=x*T,X1=x2*T,Z0=y*T,Z1=(y+1)*T;
    const yl=(kd>>2)*16,kk=kd&3;if(kk===0){const P=[[X0,yl,Z0],[X1,yl,Z0],[X1,yl,Z1],[X0,yl,Z1]];push(P,P.map(p=>[p[0],p[2]]),143)}
    else{const h=(kk===1?G3.WALL:0)+yl,P=[[X0,h,Z0],[X1,h,Z0],[X1,h,Z1],[X0,h,Z1]];push(P,[[X0/W3,Z0/H3],[X1/W3,Z0/H3],[X1/W3,Z1/H3],[X0/W3,Z1/H3]],kk===1?1:3)}x=x2}}return v};
 // build one neighbour in the sandbox: its map art, and (near ones) the engine's full 3D build
 const SB2=SBK.concat(['trees','fences','bushes','rocks','reeds','ftiles','npcsVis']);
 const g3sandbox=(V,lo,flat)=>{const sv={tiles,gmap,roomOf,items,sconces},so={};for(const k of SB2)so[k]=S[k];const v3={...V3},bk=copyMC(1);let cap=null,cv=null;
  try{tiles=V.tl;gmap=V.gm;roomOf=V.ro||new Int16Array(MW*MH);items=new Map();sconces=[];
   if(V.village){S.map='village';S.lv=null}else{S.map='region';S.rgn=[V.rx,V.ry];S.rB=V.B;S.houses=V.houses;S.marks=V.marks;S.lv=V.lv;S.rp=V.rp;S.lvm=V.lvm;S.ropes=V.ropes;S.rbr=V.rbr}
   S.trees=[];S.fences=[];S.bushes=[];S.rocks=[];S.reeds=[];S.ftiles=[];
   renderMap();cv=copyMC(lo?.25:1);
   if(flat)cap=[];else if(lo)cap=loGeom(V);else{V3.capture=v=>{cap=v};g3build()}}
  catch(e){cap=null;console.warn('ground build',e)}
  finally{delete V3.capture;tiles=sv.tiles;gmap=sv.gmap;roomOf=sv.roomOf;items=sv.items;sconces=sv.sconces;for(const k of SB2)S[k]=so[k];
   for(const k of Object.keys(V3))if(!(k in v3))delete V3[k];Object.assign(V3,v3);mg.save();mg.setTransform(1,0,0,1,0,0);mg.clearRect(0,0,mc.width,mc.height);mg.drawImage(bk,0,0);mg.restore()}
  return cap&&cv?[cap,cv]:null};
 const nKey=(rx,ry)=>isHV(rx,ry)?'g3village':'g3r'+rx+'x'+ry;
 // the region you are standing in is kept too, straight from the engine's last build, so it is ready the moment you leave it
 const keepCur=()=>{if(!V3.lastV||V3.tv!==tiles)return;const key=S.map==='village'?'g3village':S.map==='region'?'g3r'+S.rgn[0]+'x'+S.rgn[1]:null;if(!key)return;
  const N=G3N.get(key);if(N&&!N.lo&&N.ver===tilesVer)return;g3store(key,V3.lastV.slice(),copyMC(1),false,coverSet(S.map==='village'?HOUSES:S.houses,S.map==='village'))};
 let g3busy=0;
 // the flat view scrolls on past the edge: the neighbours' map pictures are drawn round the region you are in
 S.open2D=()=>S.on&&(S.map==='region'||S.map==='village');
 const FLAT=new Map();
 S.draw2DNb=(c,cx,cy)=>{if(!S.open2D())return;let built2=false;if(FLAT.size>30)FLAT.clear();const cur=S.map==='village'?HV:S.rgn;c.save();c.imageSmoothingEnabled=false;
  for(const [dx,dy] of RING){if(Math.max(Math.abs(dx),Math.abs(dy))>1)continue;const ox=dx*W3-cx,oy=dy*H3-cy;if(ox>VW||oy>VH||ox+W3<0||oy+H3<0)continue;const k=nKey(cur[0]+dx,cur[1]+dy);let cvN=(G3N.get(k)||{}).cv||FLAT.get(k);
   if(!cvN&&!built2){built2=true;const nx=cur[0]+dx,ny=cur[1]+dy,V=isHV(nx,ny)?S.vSnap:virt(nx,ny);if(V){if(!V.ro)V.ro=new Int16Array(MW*MH);const r=g3sandbox(V,false,true);if(r){cvN=r[1];FLAT.set(k,cvN)}}}
   if(cvN)c.drawImage(cvN,0,0,cvN.width,cvN.height,ox,oy,W3,H3)}
  c.restore()};
 S.ground3=(gl,W,attrs)=>{if(!S.on||!S.outdoor()||!(S.map==='region'||S.map==='village'))return;try{keepCur();
  const cur=S.map==='village'?HV:S.rgn,U=W.U,M=gl.getUniform(W.p,U.uM),uR=gl.getUniform(W.p,U.uR),uRL=gl.getUniform(W.p,U.uRL),uSR=gl.getUniform(W.p,U.uSR);
  const uHl=[];for(let i=0;i<6;i++){const l=gl.getUniformLocation(W.p,'uH['+i+']');uHl.push([l,gl.getUniform(W.p,l)])}
  for(const [l] of uHl)gl.uniform4f(l,0,0,0,0);
  const e=V3.eye||[0,0,0],fx=Math.sin(V3.yaw),fz=-Math.cos(V3.yaw);let built=false;
  const rMax=S.gfx===0?1:S.gfx===1?3:4;for(const [dx,dy] of RING){if(Math.max(Math.abs(dx),Math.abs(dy))>rMax)continue;const r2=Math.max(Math.abs(dx),Math.abs(dy))>=2,nx=cur[0]+dx,ny=cur[1]+dy,key=nKey(nx,ny);let N=G3N.get(key);
   // build what is missing (one a frame): near ones in full, far ones light; a far one that comes near is rebuilt in full
   if(!built&&(!N||(!r2&&N.lo))){const V=isHV(nx,ny)?S.vSnap:virt(nx,ny);if(V&&(isHV(nx,ny)||V.ro||(V.ro=new Int16Array(MW*MH)))){const r=g3sandbox(V,r2);if(r){N=g3store(key,r[0],r[1],r2,coverSet(V.village?HOUSES:V.houses,!!V.village))}built=true}}
   if(!N)continue;const ox=dx*W3,oz=dy*H3,cx=ox+W3/2,cz=oz+H3/2;
   // skip regions wholly behind the camera
   const ddx=cx-e[0],ddz=cz-e[2],dd=Math.hypot(ddx,ddz);if(dd>560&&(ddx*fx+ddz*fz)/dd<-.35)continue;
   const M2=new Float32Array(M);for(let i=0;i<4;i++)M2[12+i]=M[i]*ox+M[8+i]*oz+M[12+i];
   gl.uniformMatrix4fv(U.uM,false,M2);gl.uniform4f(U.uR,uR[0]-ox,uR[1]-oz,uR[2],uR[3]);gl.uniform4f(U.uRL,uRL[0]-ox,uRL[1]-oz,uRL[2],uRL[3]);gl.uniform4f(U.uSR,uSR[0]-ox,uSR[1]-oz,uSR[2],uSR[3]);
   if(N.nM){gl.bindBuffer(gl.ARRAY_BUFFER,N.bM);attrs();gl.drawArrays(gl.TRIANGLES,0,N.nM)}
   if(N.nT){gl.bindTexture(gl.TEXTURE_2D,N.tex);gl.bindBuffer(gl.ARRAY_BUFFER,N.bT);attrs();gl.drawArrays(gl.TRIANGLES,0,N.nT)}}
  gl.uniformMatrix4fv(U.uM,false,M);gl.uniform4fv(U.uR,uR);gl.uniform4fv(U.uRL,uRL);gl.uniform4fv(U.uSR,uSR);for(const [l,v] of uHl)gl.uniform4fv(l,v);
  gl.bindTexture(gl.TEXTURE_2D,V3.tMap);gl.bindBuffer(gl.ARRAY_BUFFER,V3.bStat);
  // forget ground more than three regions away
  if(frame%240===0)for(const [k,N] of G3N){const m=/^g3r(-?\d+)x(-?\d+)$/.exec(k);if(m&&Math.max(Math.abs(+m[1]-cur[0]),Math.abs(+m[2]-cur[1]))>5){g3free(N);G3N.delete(k)}}}
  catch(err){console.warn('ground3',err)}};
 // ================= saving the story =================
 // A snapshot is taken whenever things are settled (no conversation or cutscene running); it is written to this
 // browser's storage every five minutes of play, when you quit, pause and save, or leave the page.
 const SAVEK='crypt-story-save';S.playF=0;S.snap=null;
 const npcKeys=['x','y','fx','fy','hidden','map','ev'];
 S.snapshot=()=>{if(!S.on||S.ended||state!=='play')return null;const keep={...S.keepItems};const ck=S.map==='inside'?'inside:'+S.inGrp:S.map==='region'?'r:'+S.rgn[0]+','+S.rgn[1]:S.map;if(items)keep[ck]=[...items];
  return{v:1,t:Date.now(),flags:S.flags,Q:S.Q,state:S.state,vote:S.vote,gold:S.gold,larder:S.larder,cp:S.cp,map:S.map,rgn:S.rgn,inGrp:S.inGrp,keep,order:S.order&&S.order.k,
   heroes:players.map(p=>({ai:!!p.ai,joined:!!p.joined,alive:!!p.alive,down:!!p.down,hp:Math.round(p.hp||0),x:p.x,y:p.y,potions:p.potions|0,keys:p.keys|0,score:p.score|0})),
   npcs:S.npcs.map(n=>Object.fromEntries(npcKeys.map(k=>[k,n[k]]))),where:S.where?S.where():null,obj:objective()}};
 S.saveNow=(why)=>{try{const s=(!S.dlg&&!S.cine&&S.snapshot())||S.snap;if(!s)return false;store.set(SAVEK,JSON.stringify(s));S.snap=s;if(why)S.savedNote(why);return true}catch(e){console.warn('save',e);return false}};
 S.hasSave=()=>{try{const s=JSON.parse(store.get(SAVEK,'null'));return s&&s.v===1?s:null}catch(e){return null}};
 {const n=document.createElement('div');n.id='stSaved';n.style.cssText='position:absolute;right:12px;bottom:12px;z-index:46;font:9px "Press Start 2P",monospace;color:#9ef0a0;text-shadow:0 2px 0 #000;opacity:0;transition:opacity .6s;pointer-events:none';(document.getElementById('screen')||document.body).append(n)}
 let svT=0;S.savedNote=t=>{const e=$s('stSaved');if(!e)return;e.textContent=t;e.style.opacity=1;clearTimeout(svT);svT=setTimeout(()=>{e.style.opacity=0},2200)};
 // called every frame of play: keep a settled snapshot, and write it every five minutes of play
 S.saveTick=()=>{if(!S.on||S.ended||state!=='play'||paused)return;S.playF++;if(!S.dlg&&!S.cine&&S.playF%600===0)S.snap=S.snapshot();
  if(S.playF>=18000&&!S.dlg&&!S.cine){S.playF=0;S.saveNow('Game saved')}};
 addEventListener('pagehide',()=>{if(S.on&&!S.ended)S.saveNow()});
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&S.on&&!S.ended)S.saveNow()});
 document.addEventListener('click',e=>{if(S.on&&!S.ended&&e.target&&e.target.closest&&e.target.closest('#quit,#qy,#bQuit'))S.saveNow('Game saved')},true);
 // carrying on from a save
 S.load=(s)=>{S.start();
  S.flags=s.flags||{};for(const k in s.Q||{})S.Q[k]=s.Q[k];S.state=s.state;S.vote=s.vote;S.gold=s.gold|0;S.larder=s.larder|0;S.cp=s.cp||S.cp;S.inGrp=s.inGrp||S.inGrp;
  (s.npcs||[]).forEach((o,i)=>{const n=S.npcs[i];if(n)for(const k of npcKeys)if(o[k]!==undefined)n[k]=o[k]});
  (s.heroes||[]).forEach((h,i)=>{const p=players[i];if(!p)return;p.ai=h.ai;p.src=i;p.potions=h.potions;p.keys=h.keys;p.score=h.score});
  // re-enter the place you were in, with its items as you left them
  S.keepItems=s.keep||{};items=new Map(S.keepItems.village||[]);
  const L=(s.heroes||[]).find(h=>!h.ai)||s.heroes[0]||{x:13*T,y:27*T};S.map='village';
  S.go(s.map||'village',Math.floor(L.x/T),Math.floor(L.y/T),s.map==='region'?s.rgn:s.map==='inside'?s.inGrp:undefined);
  (s.heroes||[]).forEach((h,i)=>{const p=players[i];if(!p)return;if(h.x>-12&&h.y>-12&&h.x<MW*T+12&&h.y<MH*T+12&&!boxHit(h.x,h.y,5)){p.x=h.x;p.y=h.y}p.hp=Math.max(200,h.hp||800);p.alive=true;p.down=false});
  if(s.order&&S.setOrder)S.setOrder(s.order,true);updateCam();hud();if(S.objUI)S.objUI();
  S.tip('Welcome back. '+(s.obj?'Objective: '+s.obj:''),400);S.snap=s};
 // the first card offers to carry on
 {const go=$s('stGo'),c=document.createElement('button');c.type='button';c.id='stCont';c.className='big alt';c.style.marginLeft='12px';
  const s=S.hasSave();if(s){const d=new Date(s.t);c.textContent='Continue story';c.title='Saved '+d.toLocaleString();go.after(c);
   const info=document.createElement('div');info.id='stContInfo';info.style.cssText='margin-top:12px;font-size:9px;color:#9a8a6a;white-space:pre-line';info.textContent='Saved game: '+d.toLocaleString()+(s.obj?'\n'+s.obj:'');c.after(info);
   c.onclick=e=>{e.stopPropagation();try{unlockAudio()}catch(_){}$s('stCard').hidden=true;c.remove();info.remove();S.load(s)}}}
 // ================= conversations that don't stop the world =================
 // While people talk the wind still blows, smoke drifts and creatures go about their business; the heroes just stop
 // and listen. (If enemies are close the game still pauses, so nobody is attacked mid-sentence.)
 S.dlgFreeze=()=>{const L=lead();if(!L)return true;return mons.some(m=>!m.dead&&!m.inv&&!(m.t&&String(m.t).startsWith('npc'))&&MON[m.t]&&Math.hypot(m.x-L.x,m.y-L.y)<260)};
 // who is talking now: a hero or a villager
 // while the narrator speaks you can keep moving; only when a character talks to you do you stand and listen
 S.dlgBlocks=()=>{if(!S.dlg)return false;const ln=S.dlg.lines[S.dlg.i];return !!ln&&!/^Narrator\b/.test(String(ln.who||''))};
 const speaker=()=>{if(!S.dlg)return null;const ln=S.dlg.lines[S.dlg.i];if(!ln||!ln.who)return null;const who=String(ln.who).replace(/\s*\(.*\)\s*$/,'');
  const hi=S.NAMES.indexOf(who);if(hi>=0)return players[hi];return S.npcs.find(n=>n.name===who||(n.name&&n.name.split(' ')[0]===who.split(' ')[0]&&who.split(' ').length<3&&(S.npcVis?S.npcVis(n):!n.hidden)))||null};
 S.speaking=()=>{try{if(S.vAud&&!S.vAud.paused&&!S.vAud.ended)return true;if('speechSynthesis' in window&&speechSynthesis.speaking)return true}catch(e){}return frame<(S.talkUntil||0)};
 // ---------- conversations as cutscenes ----------
 // Each spoken line cuts to the one speaking: a close shot of their face over the listener's shoulder. Lines play on
 // by themselves a moment after the voice ends (a line with choices waits for an answer). Escape / B skips the whole
 // conversation. Afterwards the camera goes back exactly as it was: the same hero, the same angle and zoom.
 S.dc=null;
 const dcWho=ln=>String(ln&&ln.who||'').replace(/\s*\(.*\)\s*$/,'');
 const dcListener=sp=>{const L=lead();if(sp&&!players.includes(sp))return L;const n=S.dlgNpc&&(S.npcVis?S.npcVis(S.dlgNpc):!S.dlgNpc.hidden)?S.dlgNpc:null;if(n)return n;
  let best=null,bd=140;for(const m of S.npcs||[]){if(!(S.npcVis?S.npcVis(m):!m.hidden))continue;const d=Math.hypot(m.x-sp.x,m.y-sp.y);if(d<bd){bd=d;best=m}}return best||(sp===L?null:L)};
 // a camera direction near `pref` from which (x,y) can be seen from `dist` away: the camera stands in the open, not in a
 // building, with nothing solid between; null if there is none
 S.dbgCam=()=>({eye:V3.eye&&V3.eye.map(v=>Math.round(v)),fol:S.camFol&&[Math.round(S.camFol.x),Math.round(S.camFol.y)],yaw:+V3.yaw.toFixed(2),eyeT:V3.eye?[Math.floor(V3.eye[0]/T),Math.floor(V3.eye[2]/T),tiles[tAt(V3.eye[0],V3.eye[2])]]:null,hb:V3.eye&&S.hbAt?(S.hbAt(V3.eye[0],V3.eye[2])||{}).id:null,heroes:players.map(p=>[Math.floor(p.x/T),Math.floor(p.y/T)])});
 S.tileAt=(x,y)=>x<0||y<0||x>=MW||y>=MH?-1:tiles[x+y*MW];
 S.clearYaw=(x,y,pref,dist=70,subj)=>{S.viewSubj=[x,y];for(const o of [0,.4,-.4,.8,-.8,1.25,-1.25,1.6,-1.6,2.2,-2.2,3.14]){const y2=pref+o;let ok=true;
   if(subj){const cx=x-Math.sin(y2)*dist,cy=y+Math.cos(y2)*dist,vx=x-cx,vy=y-cy,L2=vx*vx+vy*vy;if([...players,...(S.npcs||[])].some(q=>q!==subj&&q.alive!==false&&!q.hidden&&(()=>{const u=((q.x-cx)*vx+(q.y-cy)*vy)/L2;return u>.05&&u<.95&&Math.hypot(cx+vx*u-q.x,cy+vy*u-q.y)<10})()))continue}
   for(const dd of [dist,dist*.55]){const cx=x-Math.sin(y2)*dd,cy=y+Math.cos(y2)*dd,t=tAt(cx,cy);if(t<0||(tiles[t]!==0&&tiles[t]!==7)){ok=false;break}
    if(S.map==='village'&&S.hbAt){const hb=S.hbAt(x,y);for(let k=1;k<=12;k++){const u=k/12;if(S.hbAt(x+(cx-x)*u,y+(cy-y)*u)!==hb){ok=false;break}}if(!ok)break
     // room round the camera too, so it is not squeezed into a gap between houses (eaves and walls would fill the view)
     if(!hb)for(let a=0;a<8&&ok;a++){const ax=cx+Math.cos(a*.785)*22,ay=cy+Math.sin(a*.785)*22;if(S.hbAt(ax,ay))ok=false}if(!ok)break}
    if(!los({x:cx,y:cy},{x,y})){ok=false;break}}
   if(ok)return y2}return null};
 S.dlgCamTick=()=>{const D=S.dlg;
  if(!D||S.cine){if(S.dc&&!S.cine){const c=S.dc;S.dc=null;S.camFol=null;S.camOv=null;V3.z=c.z;V3.yaw=c.yaw;if('yawT' in V3)V3.yawT=c.yawT}return}
  if(!S.dc)S.dc={z:V3.z,yaw:V3.yaw,yawT:V3.yawT,D:null,i:-1,t0:frame,end:0,shot:null};const c=S.dc;
  if(c.D!==D||c.i!==D.i){c.D=D;c.i=D.i;c.t0=frame;c.end=0;c.cut=true;
   const ln=D.lines[D.i],who=dcWho(ln),sp=/^Narrator\b/.test(who)?null:speaker();
   if(sp){const ls=dcListener(sp);let dx,dy;if(ls&&ls!==sp){dx=sp.x-ls.x;dy=sp.y-ls.y}else{dx=-(sp.fx||0);dy=-(sp.fy||1)}if(Math.hypot(dx,dy)<1){dx=0;dy=-1}
    // try angles round the speaker; use the first where the camera stands in the open with a clear view of them
    const base=Math.atan2(dx,-dy),sg=D.i%2?-1:1;let yaw=null;
    for(const o of [.85,-.85,.45,-.45,0,1.25,-1.25,1.6,-1.6]){const y2=base+sg*o,cx=sp.x-Math.sin(y2)*70,cy=sp.y+Math.cos(y2)*70,t=tAt(cx,cy);
     if(t<0||(tiles[t]!==0&&tiles[t]!==7))continue;if(S.map==='village'&&S.hbTile&&S.hbTile(Math.floor(cx/T),Math.floor(cy/T)))continue;if(!los({x:cx,y:cy},{x:sp.x,y:sp.y}))continue;
     if(S.map==='village'&&S.hbAt){const hb=S.hbAt(sp.x,sp.y);let bad=false;for(let k=1;k<12;k++){const u=k/12;if(S.hbAt(sp.x+(cx-sp.x)*u,sp.y+(cy-sp.y)*u)!==hb){bad=true;break}}if(bad)continue}
     const blocks=[...players,...(S.npcs||[])].some(q=>q!==sp&&q.alive!==false&&!q.hidden&&(()=>{const vx=sp.x-cx,vy=sp.y-cy,L2=vx*vx+vy*vy,u=((q.x-cx)*vx+(q.y-cy)*vy)/L2;if(u<.05||u>.92)return false;return Math.hypot(cx+vx*u-q.x,cy+vy*u-q.y)<9})());if(blocks)continue;yaw=y2;break}
    // no clear close shot (say, the speaker has their back to a wall): a wider shot from your own camera's direction
    c.shot=yaw==null?{e:sp,yaw:c.yaw,wide:1}:{e:sp,yaw}}
   c.file=S.vman&&S.vman[S.vkey(who.replace(/\s*\(.*\)\s*$/,''),String(ln.text||'').replace(/^\((.*)\)$/,'$1').replace(/\n+/g,'. '))]||null;c.rec=!!c.file;c.len=String(ln.text||'').length;c.ms=performance.now()}
  // the camera (3D only): a cut to the speaker, then a slow push in
  if(V3.on&&c.shot){const e=c.shot.e,P=c.shot.wide?30:15,Z=(c.shot.wide?.62:.46)-Math.min(.04,(frame-c.t0)*.0003);if(c.cut)camCut(e.x,e.y-2,c.shot.yaw,P,Z);else camAt(e.x,e.y-2,c.shot.yaw,P,Z,.05);c.cut=false}
  // play on when the voice has finished (or, with no recording, after time to read it)
  const ln=D.lines[D.i];if(!ln||ln.choices)return;const ms=performance.now()-c.ms,A=S.vAud;
  // a recorded line ends when its recording ends; an unrecorded one after time to read it; and none waits for ever
  const recEnd=c.rec&&A&&A.src&&A.src.endsWith(c.file)&&(A.ended||(A.paused&&A.currentTime>0));
  const done=ms>700&&(recEnd||(!c.rec&&ms>c.len*55+1400)||ms>c.len*90+6000);if(done&&!c.end)c.end=performance.now();
  if(c.end&&performance.now()-c.end>500)S.dlgNext()};
 // skip the rest of a conversation (stops at a choice you have to make)
 S.dlgSkip=()=>{try{if(S.vAud)S.vAud.pause()}catch(e){}try{speechSynthesis.cancel()}catch(e){}let n=0;while(S.dlg&&n++<200){const ln=S.dlg.lines[S.dlg.i];if(!ln||ln.choices)break;const D=S.dlg;S.dlgNext(true);if(S.dlg!==D&&S.dlg)break}};
 addEventListener('keydown',e=>{if(!S.on||!S.dlg||S.cine)return;if(e.code==='Escape'){e.preventDefault();e.stopImmediatePropagation();S.dlgSkip()}},true);
 // the one talking bobs and shifts their weight in time with the words and turns a little as they speak; everyone
 // nearby turns to look at them; the speaker looks at whoever they are talking to
 const rot=(f,a)=>{const c=Math.cos(a),s=Math.sin(a);return[f[0]*c-f[1]*s,f[0]*s+f[1]*c]};
 const occ1h=(x,z,r,tx,tz)=>{const e=V3.eye;if(!e)return false;const ax=e[0],az=e[2],bx=tx-ax,bz=tz-az,L2=bx*bx+bz*bz||1,u=((x-ax)*bx+(z-az)*bz)/L2;if(u<=0||u>=1)return false;return Math.hypot(ax+bx*u-x,az+bz*u-z)<r};
 S.animTalk=L=>{if(S.liftAll)S.liftAll(L);if(S.swimApply)S.swimApply(L);if(S.jumpLook)S.jumpLook(L);if(S.closeZoom&&S.closeZoom()){const ld=lead(),ey=V3.eye;if(ld){const gone=new Set();for(const p of players)if(p!==ld&&p.alive&&(occ1h(p.x,p.y,13,ld.x,ld.y)||(ey&&Math.hypot(p.x-ey[0],p.y-ey[2])<30)))gone.add(p);
   // a companion between the camera and your hero is not drawn at all (nor anything they carry)
   if(gone.size)for(let i=L.length-1;i>=0;i--){const o=L[i],e=o.hero||o.ent||o.owner;if(e&&gone.has(e))L.splice(i,1)}}}if(!S.dlg||S.cine)return;const sp=speaker();if(!sp)return;const ld=lead(),talking=S.speaking(),t=frame;
  let to=null;if(sp!==ld&&!players.includes(sp))to=ld;else{let bd=140;for(const n of S.npcs){if(!(S.npcVis?S.npcVis(n):!n.hidden))continue;const d=Math.hypot(n.x-sp.x,n.y-sp.y);if(d<bd){bd=d;to=n}}if(!to&&sp!==ld)to=ld}
  for(const o of L){const e=o.ent||o.hero;if(!e)continue;
   if(e===sp){let f=o.f;if(to){const dx=to.x-sp.x,dy=to.y-sp.y,m=Math.hypot(dx,dy)||1;f=[dx/m,dy/m]}
    // a speaker moves calmly: a slight turn of the body and a small, slow nod, nothing jerky
    const sway=talking?Math.sin(t*.035)*.07+Math.sin(t*.083)*.02:Math.sin(t*.02)*.03;o.f=rot(f,sway);
    if(talking){o.lift=(o.lift||0)+(.5+.5*Math.sin(t*.09))*.12;o.sq=(o.sq||1)*(1+.006*Math.sin(t*.18))}if(S.gestApply)S.gestApply(o,e,talking)}
   else if(Math.hypot(e.x-sp.x,e.y-sp.y)<120&&(players.includes(e)||e===to)){const dx=sp.x-e.x,dy=sp.y-e.y,m=Math.hypot(dx,dy)||1;o.f=[dx/m,dy/m]}}};
 // ---------- recorded voices: made with Cartesia by tools/make_voices.py and listed in voice/index.json ----------
 // A line with a recording plays it; any other line falls back to the best voice the browser has.
 S.vkey=(who,say)=>{let h=0x811c9dc5;const s=who+'|'+say;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,0x01000193)>>>0}return h.toString(16).padStart(8,'0')};
 S.vman=null;if(location.protocol!=='file:')try{fetch('voice/index.json',{cache:'no-cache'}).then(r=>r.ok?r.json():null).then(j=>{S.vman=j}).catch(()=>{})}catch(e){}
 S.vAud=null;let vQ=[];
 S.playRec=(f,cut)=>{const a=new Audio('voice/'+f);a.volume=.95;
  const go=()=>{S.vAud=a;a.onended=()=>{const n=vQ.shift();if(n)n()};a.play().catch(()=>{})};
  if(cut){vQ=[];try{if(S.vAud)S.vAud.pause()}catch(e){}try{speechSynthesis.cancel()}catch(e){}go()}else if(S.vAud&&!S.vAud.paused&&!S.vAud.ended)vQ.push(go);else go()};
 // the arcade announcer ("Welcome, Korrin", "Brynja is starving!", "Beware the ...!") speaks in the narrator's recorded voice;
 // its lines are listed in tools/make_voices.py. A line with no recording is shown but not spoken, so the browser's own voice never cuts in.
 S.speak=(t,prio)=>{if(S.introOn)return true;const f=S.vman&&S.vman[S.vkey('Narrator',t)];if(f)S.playRec(f,prio>=3);return true};
 // ---------- hero battle sounds: attacks, heavy blows, pain, going down and laughs, recorded in each hero's own voice ----------
 // (tools/make_hero_sounds.py lists them in voice/hero.json). Several takes of each; a random one plays, never the same one twice running.
 S.hsnd=null;S.hbuf={};S.hlast={};S.hsrc={};
 if(location.protocol!=='file:')try{fetch('voice/hero.json',{cache:'no-cache'}).then(r=>r.ok?r.json():null).then(j=>{S.hsnd=j;S.heroLoad()}).catch(()=>{})}catch(e){}
 S.heroLoad=()=>{if(!S.hsnd||!ac||S.hLoading)return;S.hLoading=1;for(const h in S.hsnd)for(const k in S.hsnd[h])for(const f of S.hsnd[h][k])
   fetch('voice/'+f).then(r=>r.arrayBuffer()).then(b=>ac.decodeAudioData(b)).then(buf=>{S.hbuf[f]=buf}).catch(()=>{})};
 S.heroSnd=(p,kind)=>{const nm=S.NAMES[p.i],H=S.hsnd&&S.hsnd[nm];if(!H)return false;if(muted||!ac)return true;S.heroLoad();
  const L=(H[kind]&&H[kind].length?H[kind]:kind==='heavy'?H.atk:null)||[],ready=L.filter(f=>S.hbuf[f]);if(!ready.length)return true;
  let c=ready.filter(f=>f!==S.hlast[nm+kind]);if(!c.length)c=ready;const f=c[Math.random()*c.length|0];S.hlast[nm+kind]=f;
  try{const old=S.hsrc[nm];if(old)try{old.stop()}catch(e){}
   const s=ac.createBufferSource(),g=ac.createGain();s.buffer=S.hbuf[f];s.playbackRate.value=.97+Math.random()*.06;g.gain.value=p.ai?.6:.85;s.connect(g);g.connect(ac.destination);s.start();S.hsrc[nm]=s;s.onended=()=>{if(S.hsrc[nm]===s)S.hsrc[nm]=null}}catch(e){}
  return true};
 // ================= walking through doors, climbing ladders and stairs =================
 // Doors swing open and the party walks through them; the view dims as you step into the dark doorway and lifts again
 // as you come in the other side, the door closing behind you. Ladders, hatches and stairs are climbed: hold up (or
 // down) to climb and let go to stop; the hero rises or sinks through the floor, and the others follow after.
 S.doorA={};S.tr=null;S.climb=null;
 const ease=k=>k<0?0:k>1?1:(1-Math.cos(Math.PI*k))/2;
 const fadeTo=v=>{const f=$s('stFade');if(f){f.style.transition='none';f.style.opacity=v}};
 const creak=()=>{tone(180,.18,'sawtooth',.02,140);setTimeout(()=>tone(240,.12,'triangle',.02,200),90)},thud=()=>{tone(90,.12,'square',.04,60)};
 const face=(p,dx,dy)=>{const m=Math.hypot(dx,dy)||1;p.fx=dx/m;p.fy=dy/m};
 const party=()=>{const L=lead();return [L].concat(players.filter(p=>p!==L&&p.alive))};
 // run a list of [frames, fn(k 0..1, frame)] one after another
 S.runTr=(steps,done)=>{S.tr={steps,i:0,f:0,done}};
 S.trTick=()=>{const T0=S.tr;if(!T0)return false;const s=T0.steps[T0.i];if(!s){S.tr=null;fadeTo(0);for(const p of players){p.smv=false;p.rz=0}if(T0.done)T0.done();return false}
  T0.f++;try{s[1](Math.min(1,T0.f/s[0]),T0.f)}catch(e){console.warn(e)}if(T0.f>=s[0]){T0.i++;T0.f=0}return true};
 // the party walks along a line, the others in single file behind the leader
 const walkLine=(ps,x0,y0,x1,y1,k,gap=14)=>{const dx=x1-x0,dy=y1-y0,L=Math.hypot(dx,dy)||1,ux=dx/L,uy=dy/L;ps.forEach((p,i)=>{const d=Math.min(L,k*(L+i*gap)-i*gap);p.x=x0+ux*d;p.y=y0+uy*d;p.smv=k<1;face(p,dx,dy)})};
 const bldOf=rk=>{for(const k in S.BLD){const b=S.BLD[k];if(S.IR[b.room].g===S.IR[rk].g)return k}return null};
 // into a building from the village
 S.enterBld=k=>{const b=S.BLD[k],r=S.IR[b.room],[dx,dy]=b.p,ps=party(),L=ps[0],sx=L.x,sy=L.y,key='v:'+k;let e=null;
  S.runTr([
   [16,kk=>{L.x=sx+(dx-sx)*ease(kk);L.y=sy+(dy+16-sy)*ease(kk);L.smv=true;face(L,dx-L.x||0,-1)}],
   [18,kk=>{L.smv=false;face(L,0,-1);if(kk<.1)creak();S.doorA[key]=1.7*ease(kk)}],
   [40,(kk,f)=>{walkLine(ps,dx,dy+16,dx,dy-14,kk);fadeTo(Math.max(0,(kk-.55)/.45))}],
   [1,()=>{const tx=0;S.go('inside',0,0,r.g);e=S.exitOf(b.room);S.doorA['i:'+b.room]=1.7;S.doorA[key]=0;for(const p of ps){p.x=e[0];p.y=e[1]+10}updateCam();if(V3.fx!=null){V3.fx=e[0];V3.fz=e[1]}}],
   [36,kk=>{walkLine(ps,e[0],e[1]+10,e[0],e[1]-26,kk);fadeTo(1-Math.min(1,kk*2.2))}],
   [16,kk=>{if(kk<.1)thud();S.doorA['i:'+b.room]=1.7*(1-ease(kk));for(const p of ps)p.smv=false}]],
   ()=>{S.say([{who:'Narrator',text:S.enterLine(b.room)}])})};
 // out of a building into the village
 S.leaveBld=rk=>{const r=S.IR[rk],k=bldOf(rk),b=k&&S.BLD[k],e=S.exitOf(rk),ps=party(),L=ps[0],sx=L.x,sy=L.y;if(!b||!e){S.go('village',r.out[0],r.out[1]);return}
  const [dx,dy]=b.p,key='v:'+k;
  S.runTr([
   [14,kk=>{L.x=sx+(e[0]-sx)*ease(kk);L.y=sy+(e[1]-16-sy)*ease(kk);L.smv=true;face(L,0,1)}],
   [18,kk=>{L.smv=false;if(kk<.1)creak();S.doorA['i:'+rk]=1.7*ease(kk)}],
   [38,kk=>{walkLine(ps,e[0],e[1]-16,e[0],e[1]+12,kk);fadeTo(Math.max(0,(kk-.55)/.45))}],
   [1,()=>{S.go('village',Math.floor(dx/T),Math.floor(dy/T)+1);S.doorA['i:'+rk]=0;S.doorA[key]=1.7;for(const p of ps){p.x=dx;p.y=dy-8}updateCam();if(V3.fx!=null){V3.fx=dx;V3.fz=dy}}],
   [36,kk=>{walkLine(ps,dx,dy-8,dx,dy+24,kk);fadeTo(1-Math.min(1,kk*2.2))}],
   [16,kk=>{if(kk<.1)thud();S.doorA[key]=1.7*(1-ease(kk));for(const p of ps)p.smv=false}]])};
 // ---- climbing ----
 const CL={ladder:{up:1,h:46},hatch:{up:-1,h:30},stairsUp:{up:1,h:14,walk:1},stairsDown:{up:-1,h:12,walk:1}};
 S.startClimb=(Ln)=>{const L=lead(),c=CL[Ln.m]||CL.ladder,bx=Ln.mp[0]*T,by=Ln.mp[1]*T+(Ln.m==='ladder'?10:Ln.m==='stairsUp'?26:0);
  S.climb={Ln,c,ph:'a',t:0,bx,by,p:L,f:0};L.x=bx;L.y=by;L.swing=null;L.dodge=null;face(L,0,-1);
  S.tip('Climbing. Push the other way to turn back.',180)};
 const pressed=()=>{const L=lead();let dy=0;try{const r=rawIn(L.src,L.i);dy=r.dy||0}catch(e){}for(const d of pads)if(d&&Math.abs(d.dy||0)>.4)dy=d.dy;return dy};
 S.climbTick=()=>{const C=S.climb;if(!C)return false;const L=C.p,c=C.c;C.f++;
  if(C.ph==='a'){const dy=pressed(),want=c.up>0?-dy:dy;if(want<-.5)C.back=1;else if(want>.5)C.back=0;C.t=Math.max(-.01,Math.min(1,C.t+(C.back?-.016:.013)));L.smv=true;
   L.rz=C.Ln.down?c.h*(1-C.t):c.up*c.h*C.t;if(c.walk){L.y=C.by-C.t*22}else{L.x=C.bx;L.y=C.by}face(L,...(C.fd||[0,-1]));
   if(C.Ln.local&&C.Ln.down&&C.t>=1){L.rz=0;S.climb=null;return false}
   if(C.t<0){L.rz=0;S.climb=null;return false}
   if(C.t>=1){// over the top (or through the floor): the view dims for a moment and you come out at the other end
    C.ph='x';C.f=0}}
  else if(C.ph==='x'&&C.Ln.local){const ax=C.Ln.arrive[0],ay=C.Ln.arrive[1];L.x=ax;L.y=ay;L.rz=0;L.ghS=null;C.ax=ax;C.ay=ay;for(const p of players)if(p.alive&&p!==L){p.x=ax;p.y=ay;p.rz=-999}C.ph='b';C.f=10;C.t=0}
  else if(C.ph==='x'){fadeTo(Math.min(1,C.f/10));if(C.f>=10){const Ln=C.Ln;
    if(Ln.under){S.go('under',5,5);if(S.Q.under&&S.Q.under.step===0)qstep('under',1);S.cp={map:'under',x:5,y:5}}else S.hop(Ln.arrive[0],Ln.arrive[1]);
    const ax=L.x,ay=L.y;C.ax=ax;C.ay=ay;for(const p of players)if(p.alive){p.x=ax;p.y=ay;p.rz=p===L?0:-999}
    C.ph='b';C.f=0;C.t=0;if(V3.fx!=null){V3.fx=ax;V3.fz=ay}}}
  else if(C.ph==='b'){fadeTo(Math.max(0,1-C.f/10));const k=Math.min(1,C.f/34);
   // arriving: down from the hatch above, or up out of the floor; the others follow one after another
   const from=c.up>0?-c.h:c.h*1.1;L.rz=C.Ln.local?0:from*(1-ease(k));L.smv=k<1&&!C.Ln.local;
   const comps2=players.filter(p=>p!==L&&p.alive);comps2.forEach((p,i)=>{const kk=Math.min(1,Math.max(0,(C.f-20-i*18)/34));if(kk<=0){p.rz=-999;p.x=C.ax;p.y=C.ay}else{p.rz=from*(1-ease(kk));p.smv=kk<1;p.x=C.ax+(i-1)*12*ease(kk);p.y=C.ay+16*ease(kk)}});
   if(k>=1&&C.f>20+comps2.length*18+34){for(const p of players)p.rz=0;L.smv=false;S.climb=null;const r=C.Ln.to&&S.IR[C.Ln.to];if(r)S.tip('You are in '+r.name+'.',200)}}
  return true};
 // ---------- ropes on cliffs, rope bridges, waterfalls ----------
 const ropeModel=h=>()=>{const {M,F,E}=mkModel();M.push(partF([0,-1,h+2],[0,-1.2,0],.7,.7,'#a8884e'));for(let z=3;z<h;z+=4)E(0,-1.1,z,1.1,1.1,1,'#8a6a38');M.push(partF([-3,-6,h-1],[-3,-6,h+5],1.1,.9,'#5a3a1e'));M.push(partF([3,-6,h-1],[3,-6,h+5],1.1,.9,'#5a3a1e'));M.push(partF([-3,-6,h+3],[0,-1,h+2],.4,.4,'#a8884e'));M.push(partF([3,-6,h+3],[0,-1,h+2],.4,.4,'#a8884e'));return M};
 const railModel=(n)=>()=>{const {M,F,E}=mkModel(),L=n*T;for(const s of [-7,7]){for(const y of [-L/2-2,L/2+2])M.push(partF([s,y,0],[s,y,12],.9,.8,'#5a3a1e'));M.push(partF([s,-L/2-2,11],[s,L/2+2,9],.45,.45,'#a8884e'));M.push(partF([s,-L/2-2,6],[s,L/2+2,4.5],.35,.35,'#a8884e'))}
   for(let y=-L/2;y<L/2;y+=3)M.push(partF([-7,y,-.6],[7,y,-.6],1.1,1.1,y%6<3?'#6a4a28':'#5a3c20'));return M};
 const fallModel=(h,fr)=>()=>{const {M,E}=mkModel(),w=T/2;for(let i=0;i<5;i++){const x=-w+i*w/2+(i%2)*1.5,o=((fr*5+i*7)%10)/10;M.push(partS([[x-2.2,.3,h],[x+2.2,.3,h],[x+2.6,1.2,0],[x-2.6,1.2,0]],.2,i%2?'#a8d0e8':'#d8ecf8',1));E(x,1.4,h*(1-o),1.2,.6,2.2,'#ffffff',1)}
   for(let i=0;i<4;i++)E(-w*.75+i*w/2,3,.8,3.4,2.6,1.4,'#e8f4ff',1);return M};
 S.ropeAt=()=>{if(S.map!=='region'||!S.ropes)return null;const L=lead();for(const r of S.ropes){const bx=(r.t%MW)*T+8+DIRS[r.d][0]*6,by=((r.t/MW)|0)*T+8+DIRS[r.d][1]*6,tx=(r.n%MW)*T+8-DIRS[r.d][0]*3,ty=((r.n/MW)|0)*T+8-DIRS[r.d][1]*3;
   if(Math.hypot(L.x-bx,L.y-by)<16)return{r,up:true,bx,by,tx,ty};if(Math.hypot(L.x-tx,L.y-ty)<14)return{r,up:false,bx,by,tx,ty}}return null};
 S.startRope=(R)=>{const L=lead(),h=R.r.dl*LVH,fd=DIRS[R.r.d];S.climb={Ln:{m:'rope',local:1,arrive:[R.tx,R.ty],down:!R.up},c:{up:1,h},ph:'a',t:0,bx:R.bx,by:R.by,p:L,f:0,fd:[fd[0],fd[1]]};
  L.x=R.bx;L.y=R.by;L.swing=null;L.dodge=null;face(L,fd[0],fd[1]);if(!R.up)L.ghS=null;S.tip('Climbing. Push the other way to turn back.',180)};
 const gateModel=open=>()=>{const {M,B,F,E}=yUp(),w='#4a3018',d='#2e1e10';for(const z of [-26,26]){B(0,17,z,4,17,4,w);E(0,36,z,4.4,2,4.4,d)}B(0,33,0,4.6,2.4,30,w);B(0,37,0,3,1.6,24,d);
   for(const s of [-1,1]){const a=open?1.2:0,cx=Math.sin(a)*11*s,cz=s*(22-Math.cos(a)*11);B(cx,14,cz,open?9.5:1.2,12,open?1.2:11,'#5a3a1e')}E(4.6,26,-24,1.2,1.6,1.2,'#ffc860',1);E(4.6,26,24,1.2,1.6,1.2,'#ffc860',1);return M};
 const GATES=[{x:47*T+8,y:20*T+8,f:[1,0]},{x:8,y:20*T+8,f:[-1,0]}];
 S.gateModels=(add,inR)=>{let ox=0,oz=0;if(S.map==='region'){const dx=HV[0]-S.rgn[0],dy=HV[1]-S.rgn[1];if(Math.abs(dx)>1||Math.abs(dy)>1)return;ox=dx*MW*T;oz=dy*MH*T}else if(S.map!=='village')return;
  const op=!!S.flags.northOpen;for(const g of GATES){const X=g.x+ox,Z=g.y+oz;if(inR(X,Z,60))add('vgate'+(op?1:0)+'g',gateModel(op),X,Z,{f:g.f,noGh:1})}};
 S.ropeModels=(add,inR)=>{if(S.gateModels)S.gateModels(add,inR);if(S.map!=='region')return;
  for(const r of S.ropes||[]){const d=DIRS[r.d],X=(r.t%MW)*T+8+d[0]*7.6,Z=((r.t/MW)|0)*T+8+d[1]*7.6;if(!inR(X,Z,30))continue;add('rope'+r.dl+'r',ropeModel(r.dl*LVH),X,Z,{f:[d[0],d[1]]})}
  for(const b of S.rbr||[]){const a=b.span[0],z=b.span[b.span.length-1],X=((a%MW)+(z%MW)+1)/2*T,Z=(((a/MW)|0)+((z/MW)|0)+1)/2*T;if(!inR(X,Z,60))continue;add('rbr'+b.span.length+'b',railModel(b.span.length),X,Z,{f:b.d==='h'?[1,0]:[0,1]})}
  const fr=(frame>>2)%3;for(const f of S.falls||[]){if(!inR(f.x,f.y,30))continue;add('wf'+Math.round(f.top-f.bot)+'_'+fr+'w',fallModel(f.top-f.bot,fr),f.x,f.y,{f:f.dn,noGh:1,lift:f.bot})}};
 // finish a door or a climb straight away (test mode and automated tests)
 S.skipMove=()=>{for(let i=0;i<400&&S.tr;i++)S.trTick();if(S.climb){S.climb.t=1;S.climb.ph=S.climb.ph==='a'?'x':S.climb.ph;S.climb.f=99;for(let i=0;i<400&&S.climb;i++){S.climb.f+=5;S.climbTick()}}for(const p of players){p.rz=0;p.smv=false}fadeTo(0)};
 // ================= weather =================
 // Out in the open the weather turns every few minutes: clear, drizzle, rain, storms with lightning, mist in the fens
 // and valleys, snow in the cold north. Rain and snow slow you a little; mist closes in the view.
 S.wx={k:'clear',a:0,want:'clear',next:1800,flash:0};
 const WXN={clear:'',drizzle:'A drizzle sets in.',rain:'Rain sweeps in.',storm:'A storm breaks overhead.',mist:'Mist rolls in.',snow:'Snow begins to fall.'};
 {const c=document.createElement('canvas');c.id='stWx';c.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:38';(document.getElementById('screen')||document.body).append(c)}
 const pickWx=()=>{const [mx,my]=S.where(),north=my<520,fen=S.rB&&S.rB.filter(b=>b==='marsh').length>200,r=Math.random();
  if(north)return r<.35?'snow':r<.5?'mist':r<.6?'storm':'clear';if(fen)return r<.45?'mist':r<.65?'drizzle':r<.75?'rain':'clear';
  return r<.4?'clear':r<.58?'drizzle':r<.75?'rain':r<.85?'storm':'mist'};
 let drops=[];const wxNoise={g:null,src:null};
 const rainSound=v=>{try{if(muted||!ac){if(wxNoise.g)wxNoise.g.gain.value=0;return}if(!wxNoise.g){const n=ac.sampleRate*2,b=ac.createBuffer(1,n,ac.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1;
   const s=ac.createBufferSource();s.buffer=b;s.loop=true;const f=ac.createBiquadFilter();f.type='lowpass';f.frequency.value=1400;const g=ac.createGain();g.gain.value=0;s.connect(f);f.connect(g);g.connect(ac.destination);s.start();wxNoise.g=g;wxNoise.src=s}
  wxNoise.g.gain.value+=(v-wxNoise.g.gain.value)*.05}catch(e){}};
 S.wxTick=()=>{const W=S.wx,out=S.on&&state==='play'&&S.outdoor()&&!S.cine;if(--W.next<=0){W.want=pickWx();W.next=60*(110+Math.random()*130);if(W.want!==W.k&&WXN[W.want]&&out)S.orderMsg&&S.orderMsg(WXN[W.want],'#bcd8f0')}
  // clouds come first: the sky fills over about forty seconds before rain or snow can start, and clears after it stops
  const CL={clear:0,mist:.55,drizzle:.8,rain:.95,storm:1,snow:.9};const ct=Math.max(CL[W.want]||0,(CL[W.k]||0)*W.a);S.cloud=(S.cloud||0)+(ct-(S.cloud||0))*(ct>(S.cloud||0)?1/2400:1/1800);if(Math.abs(ct-S.cloud)<.002)S.cloud=ct;
  if(W.k!==W.want){W.a-=1/240;if(W.a<=0){if((CL[W.want]||0)<.7||S.cloud>=(CL[W.want]||0)*.85){W.k=W.want;W.a=0}else W.a=0}}else W.a=Math.min(1,W.a+1/300);
  const k=out?W.k:'clear',a=W.a,wet=k==='rain'||k==='storm'||k==='drizzle';
  rainSound(out&&wet?(k==='drizzle'?.025:k==='rain'?.06:.09)*a:0);
  if(k==='storm'&&out&&Math.random()<.0025*a){W.flash=10;setTimeout(()=>{try{tone(50,.9,'sawtooth',.05,30);tone(70,.6,'square',.03,40)}catch(e){}},300+Math.random()*1500)}if(W.flash>0)W.flash--;
  const c=$s('stWx');if(!c)return;const r=c.getBoundingClientRect();if(c.width!==Math.round(r.width/2)){c.width=Math.round(r.width/2);c.height=Math.round(r.height/2)}const g=c.getContext('2d');g.clearRect(0,0,c.width,c.height);if(S.cloudDrift)S.cloudDrift();if(!out||!a&&k==='clear')return;
  const w=c.width,h=c.height,wind=Math.cos(S.wind.a)*S.wind.s*.6;
  if(k==='mist'){const dk=S.dawnF?S.dawnF():0,cr=Math.round(26+44*dk),cg=Math.round(32+44*dk),cb=Math.round(42+42*dk),gr=g.createRadialGradient(w/2,h*.55,h*.1,w/2,h*.55,h*.8);gr.addColorStop(0,'rgba('+cr+','+cg+','+cb+',0)');gr.addColorStop(1,'rgba('+cr+','+cg+','+cb+','+(.82*a)+')');const top=Math.round(h*.1);g.fillStyle=gr;g.fillRect(0,top,w,h-top);g.fillStyle='rgba('+cr+','+cg+','+cb+','+(.22*a)+')';g.fillRect(0,top,w,h-top);const tg=g.createLinearGradient(0,top,0,top+20);tg.addColorStop(0,'rgba(0,0,0,0)');}
  if(wet||k==='snow'){const n=Math.round((k==='drizzle'?70:k==='rain'?220:k==='storm'?380:180)*a);while(drops.length<n)drops.push({x:Math.random()*w,y:Math.random()*h,v:.7+Math.random()*.6});drops.length=n;
   g.strokeStyle=k==='snow'?'rgba(255,255,255,.9)':'rgba(190,210,235,.55)';g.fillStyle='rgba(255,255,255,.85)';g.lineWidth=1;g.beginPath();
   for(const d of drops){if(k==='snow'){d.y+=1.1*d.v;d.x+=wind*.6+Math.sin(frame*.03+d.v*9)*.4;g.moveTo(d.x+1.3,d.y);g.arc(d.x,d.y,1.3*d.v,0,7)}else{const sp=(k==='storm'?9:7)*d.v;d.y+=sp;d.x+=wind*2.2;g.moveTo(d.x,d.y);g.lineTo(d.x-wind*2.2,d.y-sp*1.4)}if(d.y>h){d.y-=h;d.x=Math.random()*w}if(d.x>w)d.x-=w;if(d.x<0)d.x+=w}
   if(k==='snow')g.fill();else g.stroke();
   g.fillStyle='rgba(20,28,40,'+((k==='storm'?.28:k==='rain'?.16:k==='snow'?.05:.07)*a)+')';g.fillRect(0,0,w,h)}
  if(W.flash>0){g.fillStyle='rgba(230,236,255,'+(W.flash/10*.7)+')';g.fillRect(0,0,w,h)}};
 // ---------- glowing through: when not fully zoomed in, a hero hidden behind trees or houses shows as an outline ----------
 // is a tree, a house or a block of scenery between the camera and this figure?
 const blocked=e=>{const ey=V3.eye;if(!ey)return false;const ax=ey[0],az=ey[2],bx=e.x-ax,bz=e.y-az,L2=bx*bx+bz*bz||1;
  const hit=(x,z,r)=>{const u=((x-ax)*bx+(z-az)*bz)/L2;if(u<=0||u>=.97)return false;return Math.hypot(ax+bx*u-x,az+bz*u-z)<r};
  for(const c of S.blocks||[]){if(Math.abs(c.X-e.x)>220||Math.abs(c.Z-e.y)>220)continue;if(c.pts)for(const q of c.pts)if(hit(q[0],q[1],q[2]*.8))return true}
  for(const h of (S.map==='village'?HOUSES:S.houses)||[]){const [x0,y0,x1,y1]=h,X=(x0+x1+1)*T/2,Z=(y0+y1+1)*T/2,r=Math.max(x1-x0+1,y1-y0+1)*T*.5;if(Math.abs(X-e.x)<260&&Math.abs(Z-e.y)<260&&hit(X,Z,r))return true}
  if(S.map==='village'&&hit(14*T,10*T,22))return true;return false};
 // fully zoomed in, trees in the line of sight are faded already; what can still hide your hero is a trunk right beside them
 const blockedClose=e=>{const ey=V3.eye;if(!ey)return false;const ax=ey[0],az=ey[2],bx=e.x-ax,bz=e.y-az,D=Math.hypot(bx,bz)||1;
  for(const c of S.blocks||[]){if(Math.abs(c.X-e.x)>80||Math.abs(c.Z-e.y)>80||!c.items)continue;for(const it of c.items){if(!/^(fr|tr)/.test(it.k))continue;if(Math.hypot(it.x-e.x,it.y-e.y)>=18)continue;const u=((it.x-ax)*bx+(it.y-az)*bz)/D;if(u<=0||u>=D-2)continue;if(Math.abs((it.x-ax)*bz-(it.y-az)*bx)/D<3.5*(it.sc||1)+3)return true}}return false};
 S.glowThrough=(gl,L,sil)=>{if(!S.on||!V3.proj)return;const close=S.closeZoom&&S.closeZoom(),ld=lead();const hs=L.filter(o=>o.hero&&o.hero.alive&&o.a>=.5&&(close?o.hero===ld&&blockedClose(o.hero):blocked(o.hero)));if(!hs.length)return;
  // drawn on top of whatever is in the way, in each hero's colour
  const df=gl.depthFunc;gl.depthFunc=()=>df.call(gl,gl.ALWAYS);try{sil(gl,hs)}finally{gl.depthFunc=df;df.call(gl,gl.LEQUAL)}};
 // ---------- snow that settles: up to knee deep, melting when it stops; deep snow slows you ----------
 S.snowD=0;const SNOWH=7;
 S.snowTick=()=>{const W=S.wx,out=S.outdoor&&S.outdoor()&&(S.map==='region'||S.map==='village');
  if(out&&W.k==='snow')S.snowD=Math.min(1,S.snowD+W.a/(60*90));else S.snowD=Math.max(0,S.snowD-1/(60*(W.k==='rain'||W.k==='drizzle'?25:60)))};
 S.snowK=()=>1-.45*S.snowD*(S.outdoor&&S.outdoor()?1:0);
 // the snow cover: runs of flat white along each row of open ground, at each tile's height (slopes tilted)
 const snowModel=(lv,rp,tl,gm)=>()=>{const {M}=mkModel(),X=MW*T/2,Z=MH*T/2,top=(x,y)=>lv?ghIn(lv,rp,x,y):0;
  for(let y=0;y<MH;y++){let x=0;while(x<MW){const t=x+y*MW,ok=(tl[t]===0||tl[t]===9&&false)&&!(rp&&rp[t]);if(!ok){if(tl[t]===0&&rp&&rp[t]){const x0=x*T,z0=y*T,P=[[x0,z0],[x0+T,z0],[x0+T,z0+T],[x0,z0+T]].map(p=>[p[0]-X,p[1]-Z,top(Math.min(p[0],x0+T-.01),Math.min(p[1],z0+T-.01))]);M.push(partS(P,.3,'#dfe6ee',0))}x++;continue}
    const L=lv?lv[t]:0;let x2=x+1;while(x2<MW){const q=x2+y*MW;if(!(tl[q]===0)||(rp&&rp[q])||(lv?lv[q]:0)!==L)break;x2++}
    const h=L*16,x0=x*T-X,x1=x2*T-X,z0=y*T-Z,z1=(y+1)*T-Z;M.push(partS([[x0,z0,h],[x1,z0,h],[x1,z1,h],[x0,z1,h]],.3,'#dfe6ee',0));x=x2}}return M};
 S.snowModels=(add,inR)=>{if(S.snowD<.02||!V3.proj||!(S.map==='region'||S.map==='village'))return;const lift=S.snowD*SNOWH,cur=S.map==='village'?HV:S.rgn;
  const one=(key,mk,ox,oz)=>{if(meshReady(key,mk))add(key,mk,ox+MW*T/2,oz+MH*T/2,{f:[0,1],noGh:1,lift,sh:.4})};
  one('snow'+S.mapKey()+'s',snowModel(S.map==='region'?S.lv:null,S.map==='region'?S.rp:null,tiles,gmap),0,0);
  for(const [dx,dy] of RING.slice(0,8)){const nx=cur[0]+dx,ny=cur[1]+dy;const V=isHV(nx,ny)?S.vSnap:virt(nx,ny);if(!V||!V.tl)continue;one('snowr'+nx+'x'+ny+'s',snowModel(V.village?null:V.lv,V.village?null:V.rp,V.tl,V.gm),dx*MW*T,dy*MH*T)}};
 // ================= jumping =================
 // B (keyboard) or RB (controller, remappable as "Jump"): a short hop. You clear fences, low walls, logs and small
 // creatures' burrows, and land softly off a ledge; it isn't high enough to get up a whole level of cliff.
 S.doJump=p=>{if(!p||!p.alive||p.jmp||S.climb||S.tr||S.dlg||S.cine||p.wet===2)return;p.jmp={t:0,prep:5,air:30,land:7};};
 S.jumpTick=()=>{for(const p of players){const J=p.jmp;if(!J)continue;J.t++;if(S.climb&&S.climb.p===p){p.jmp=null;p.rz=0;continue}
  const a=J.t-J.prep;if(J.t===J.prep)try{tone(300,.05,'triangle',.03,420)}catch(e){}
  if(a<0){J.ph='prep';p.rz=0}else if(a<J.air){J.ph='air';p.rz=Math.sin(Math.PI*a/J.air)*21}else if(a<J.air+J.land){if(J.ph!=='land')try{tone(140,.05,'square',.02,100)}catch(e){}J.ph='land';p.rz=0}else{p.jmp=null;p.rz=0}}
  // companions jump only when they have a reason: to get up a step they are stuck below, or to leap clear of a shot
  const L=lead();for(const p of players){if(!p.alive||p.jmp||(p===L&&p.ai)||(!p.ai&&p!==L))continue;p._jcd=Math.max(0,(p._jcd||0)-1);if(p._jcd)continue;
   // stuck: trying to move but going nowhere, with the ground one level up just ahead
   const mv=Math.hypot(p.x-(p._jx??p.x),p.y-(p._jy??p.y));p._jx=p.x;p._jy=p.y;p._stk=p.mv&&mv<.15?(p._stk||0)+1:0;
   if(p._stk>(p.ai?18:12)&&S.lv&&S.map==='region'){const fx=p.fx||0,fy=p.fy||0,a=Math.floor(p.x/T)+Math.floor(p.y/T)*MW,bx=Math.floor((p.x+fx*12)/T),by=Math.floor((p.y+fy*12)/T);
    if(bx>=0&&by>=0&&bx<MW&&by<MH&&S.lv[bx+by*MW]===S.lv[a]+1&&tiles[bx+by*MW]===0){S.doJump(p);p._jcd=50;p._stk=0;continue}}
   // a bolt or arrow about to hit: sometimes they leap it (other times they sidestep as before)
   for(const q of shots){if(q.o||q.k==='rock')continue;const sp=Math.hypot(q.vx||0,q.vy||0);if(sp<.3)continue;const ox=p.x-q.x,oy=p.y-q.y,al=(ox*q.vx+oy*q.vy)/sp;if(al<8||al>34)continue;
    if(!p.ai)break;if(Math.abs((ox*q.vy-oy*q.vx)/sp)<6){p._jcd=40;if(Math.random()<.4)S.doJump(p);break}}}};
 addEventListener('keydown',e=>{if(!S.on||state!=='play'||e.code!=='KeyB'||e.repeat||S.dlg)return;if(e.target&&e.target.closest&&e.target.closest('input,textarea,select'))return;e.preventDefault();e.stopImmediatePropagation();S.doJump(lead())},true);
 {let pj=false;S.padJump=()=>{const j=pads.some(d=>d&&d.jump);if(j&&!pj)S.doJump(lead());pj=j}}
 // ================= free look =================
 // At any zoom: right stick, PageUp/PageDown, or hold the right mouse button and drag to look up, down and around.
 // The view stays where you leave it; it settles back when you walk off.
 {let rd=false,lx=0,ly=0,acc=0;const cv0=document.getElementById('screen')||document.body;
  cv0.addEventListener('contextmenu',e=>{if(S.on&&state==='play')e.preventDefault()});
  addEventListener('pointerdown',e=>{if(S.on&&state==='play'&&e.button===2){rd=true;lx=e.clientX;ly=e.clientY}},true);
  addEventListener('pointerup',e=>{if(e.button===2)rd=false},true);
  addEventListener('pointermove',e=>{if(!rd)return;const dx=e.clientX-lx,dy=e.clientY-ly;lx=e.clientX;ly=e.clientY;if(V3.on){V3.yaw-=dx*.006;if('yawT' in V3)V3.yawT=V3.yaw}acc+=dy*.012},true);
  S.lookV=()=>{const v=clamp(acc,-2,2);acc=0;return v}}
 // walking a while with the view tipped up or down lets it ease back to the normal view
 S.lookRelax=()=>{const L=lead();if(!L||!V3.lp)return;if(L.mv){S.lpWalk=(S.lpWalk||0)+1;if(S.lpWalk>90)V3.lp*=.96}else S.lpWalk=0};
 // ================= the camera never goes under the ground =================
 // It keeps at least its usual clearance above the ground beneath it, and rises over any higher ground (a cliff, a
 // ridge) between it and your hero, so the land never hides the hero.
 S.camClamp=(eye,look)=>{if(!S.lv||S.map!=='region')return;const L=lead();if(!L)return;const ty=S.gh(L.x,L.y)+12;let need=-1e9;
  for(const k of [0,.15,.3,.45,.6,.75,.88]){const x=eye[0]+(L.x-eye[0])*k,z=eye[2]+(L.y-eye[2])*k,g=S.gh(x,z)+(k===0?7:4);need=Math.max(need,(g-ty*k)/(1-k))}
  // rise smoothly over ground in the way and sink back slowly, so the view does not bob up and down as you walk;
  // the camera itself never dips below the ground under it
  const tg=Math.max(0,need-eye[1]);S.camLift=S.camLift||0;S.camLift+=(tg-S.camLift)*(tg>S.camLift?.18:.025);eye[1]+=S.camLift;if(look)look[1]+=S.camLift*.15;
  const g0=S.gh(eye[0],eye[2])+5;if(eye[1]<g0)eye[1]=g0};
 // ================= companions: calm, behind you, out of your way =================
 // Following, they walk in your footsteps a little behind you, one after another, and stand still when you stop.
 // They only jump ahead to catch up when they are far behind and out of sight.
 S.trail=[];
 const trailPost=(L,k)=>{const T0=S.trail;let want=26+k*20,acc=0,px=L.x,py=L.y;for(let i=T0.length-1;i>=0;i--){const q=T0[i],d=Math.hypot(q[0]-px,q[1]-py);if(acc+d>=want){const u=(want-acc)/(d||1);return[px+(q[0]-px)*u,py+(q[1]-py)*u]}acc+=d;px=q[0];py=q[1]}return[px,py]};
 S.trailTick=()=>{const L=lead();if(!L)return;const T0=S.trail,l=T0[T0.length-1];if(!l||Math.hypot(L.x-l[0],L.y-l[1])>5){T0.push([L.x,L.y]);if(T0.length>80)T0.shift()}if(l&&Math.hypot(L.x-l[0],L.y-l[1])>200)S.trail=[[L.x,L.y]]};
 S.followPosts=L=>{const cs=players.filter(p=>p.joined&&p.alive&&p.ai&&p!==L).sort((a,b)=>a.i-b.i),posts={};cs.forEach((q,k)=>{const P=trailPost(L,k);let side=(k%2?1:-1)*(k===0?0:7);const fx=L.fx||0,fy=L.fy||1;let px=P[0]-fy*side,py=P[1]+fx*side;const vx=px-L.x,vy=py-L.y,dv=Math.hypot(vx,vy);if(dv<44&&(vx*fx+vy*fy)>0){const sd=k%2?1:-1;px=L.x-fx*10-fy*22*sd;py=L.y-fy*10+fx*22*sd}posts[q.i]=[px,py]});
  // fully zoomed in, the camera is just behind you: the companions walk out to your sides instead, never in its line
  {const ey=V3.eye;if(ey&&V3.proj&&S.closeZoom&&S.closeZoom()){let bx=L.x-ey[0],bz=L.y-ey[2];const d=Math.hypot(bx,bz)||1;bx/=d;bz/=d;
   cs.forEach((q,k)=>{const sd=k%2?1:-1,o=k<2?20:34;posts[q.i]=[L.x-bz*o*sd-bx*(k<2?2:10),L.y+bx*o*sd-bz*(k<2?2:10)]})}}
  return posts};
 // ================= seeing far: distant ground lit like open ground, and haze that thickens with distance =================
 // Ground beyond the lit patch round the camera takes the same dim light as unlit ground near you (so the night stays
 // dark but the land runs on), and everything fades into a haze the colour of the horizon: thin on a clear night,
 // thick in mist and rain. Indoors and underground there is none.
 // ambient light on buildings and figures outdoors: low, so the night stays dingy, but walls are never pitch black
 S.ambS=.16; S.farDaV=.6;const UL=new Map();const uloc=(gl,p,n)=>{let m=UL.get(p);if(!m){m={};UL.set(p,m)}if(!(n in m))m[n]=gl.getUniformLocation(p,n);return m[n]};
 S.fogSet=(gl,prog,isW)=>{const on=S.on&&S.outdoor&&S.outdoor()&&V3.eye;
  if(!isW)gl.uniform1f(uloc(gl,prog,'uTexD'),S.on&&(S.cine||S.dc)?7.5:2.6);
  if(!isW)gl.uniform1f(uloc(gl,prog,'uAmbS'),on?S.ambS:0);
  if(isW){if(frame%30===0&&S.on)try{const w=lmc.width,h=lmc.height,a=[];for(const [x,y] of [[1,1],[w-2,1],[1,h-2],[w-2,h-2]])a.push(lmg.getImageData(x,y,1,1).data[3]/255);S.farDaV=Math.max(...a)}catch(e){}
   gl.uniform1f(uloc(gl,prog,'uFarDa'),S.on?S.farDaV:1)}
  const e=V3.eye||[0,0,0];gl.uniform3f(uloc(gl,prog,'uEyeF'),e[0],e[1],e[2]);
  if(isW){gl.uniform1f(uloc(gl,prog,'uTmV'),frame);const st=S.wx&&(S.wx.k==='storm'||S.wx.k==='rain')?1.5:1;gl.uniform2f(uloc(gl,prog,'uWave'),on?1.7*st:0,on?.45*st:0)}
  if(!on){gl.uniform4f(uloc(gl,prog,'uFogC'),0,0,0,0);return}
  const dk=S.dawnF?S.dawnF():0,W=S.wx||{k:'clear',a:0},wk=W.k,wa=W.a||0;
  const col=[.035+.25*dk,.045+.2*dk,.08+.2*dk];
  let st=700,rg=3600,mx=.86;if(wk==='mist'){st+=(120-st)*wa;rg+=(700-rg)*wa;mx=.97}else if(wk==='rain'||wk==='storm'){st+=(350-st)*wa;rg+=(2000-rg)*wa;mx=.92}else if(wk==='snow'){st+=(300-st)*wa;rg+=(1600-rg)*wa;mx=.93;col[0]+=.08*wa;col[1]+=.08*wa;col[2]+=.1*wa}
  gl.uniform4f(uloc(gl,prog,'uFogC'),col[0],col[1],col[2],mx);gl.uniform2f(uloc(gl,prog,'uFogR'),st,rg)};
 // ================= talking with the hands, and swimming =================
 // While someone speaks they gesture: an open hand, both palms out, a point, a hand to the chest, a raised fist; the
 // gesture changes every second or so, with a lean and a nod. Heroes in deep water swim: body flat, arms stroking.
 // (A pose is the figure's hands placed somewhere else; each pose is its own model, made once and kept.)
 const GPOSE=[[[4.3,.75,6.5],[4.2,4.6,9.6]],[[5.6,4,9.2],[5.6,4,9.2]],[[4.3,.75,6.5],[2.8,7.4,11.4]],[[4.6,2.2,10.6],[4.6,2.2,10.6]],[[4.3,.75,6.5],[4.6,1.6,14.2]],[[4.2,4.6,9.6],[4.3,.75,6.5]],[[6.4,2.6,8],[6.4,2.6,8]]];
 const SWIM=[[[4,-3.6,8],[3,9.5,12.5]],[[3,9.5,12.5],[4,-3.6,8]]];
 const posed=(o,P,tag)=>{const key=o.key+'_'+tag+'p',mk0=o.make,mk=()=>{window.GEST=P;try{return mk0()}finally{window.GEST=null}};if(S.meshReady(key,mk)){o.key=key;o.make=mk;return true}return false};
 S.gestFor=(e,talking)=>{if(!talking){e.gI=-1;return -1}if(e.gI==null||e.gI<0||frame>=(e.gT||0)){let n;do{n=(Math.random()*GPOSE.length)|0}while(n===e.gI&&GPOSE.length>1);e.gI=n;e.gT=frame+40+(Math.random()*35|0)}return e.gI};
 S.gestApply=(o,e,talking)=>{const gi=S.gestFor(e,talking);if(gi>=0){posed(o,GPOSE[gi],'g'+gi);o.tilt=(o.tilt||0)+Math.sin(frame*.11)*.05+.04}};
 const JPOSE=[[6,1.2,13.6],[6,1.2,13.6]];
 S.jumpLook=L=>{for(const o of L){const e=o.hero;if(!e||!e.jmp||!e.alive)continue;const J=e.jmp,a=J.t-J.prep;
   if(J.ph==='prep'){o.sq=1-.16*Math.sin(Math.PI/2*Math.min(1,J.t/J.prep));o.tilt=(o.tilt||0)-.12}
   else if(J.ph==='air'){const u=a/J.air;o.sq=u<.2?1+.14*(1-u/.2):u>.85?1-.06*(u-.85)/.15:1;o.tilt=(o.tilt||0)-.22*Math.sin(Math.PI*u);posed(o,JPOSE,'jump')}
   else if(J.ph==='land'){const u=(a-J.air)/J.land;o.sq=1-.18*Math.sin(Math.PI*u);o.tilt=(o.tilt||0)-.1*Math.sin(Math.PI*u)}}};
 S.wakes=[];
 S.swimApply=L=>{for(const o of L){const e=o.hero;if(!e||e.wet!==2||!e.alive)continue;const ph=((frame>>4)+e.i)&1;posed(o,SWIM[ph],'s'+ph);o.tilt=-1.3;o.lift=(S.ghEnt?S.ghEnt(e):0)-2.2+Math.sin(frame*.14+e.i)*.6;o.sq=1;
   // every couple of seconds a turn of the head (and shoulders) to one side for air
   const bp=(frame+e.i*53)%130;if(bp<22){const a=Math.sin(Math.PI*bp/22)*.55*(((frame+e.i*53)/130|0)%2?1:-1),c=Math.cos(a),s2=Math.sin(a);o.f=[o.f[0]*c-o.f[1]*s2,o.f[0]*s2+o.f[1]*c];o.lift+=.5*Math.sin(Math.PI*bp/22)}}};
 S.swimFx=()=>{for(const e of players){if(e.wet!==2||!e.alive)continue;const mv=Math.hypot(e.x-(e.swx??e.x),e.y-(e.swy??e.y));
   if(mv>.3&&frame%9===(e.i*2)%9){const sd=(frame/9|0)%2?1:-1;puff(e.x+(e.fx||0)*7-(e.fy||0)*4*sd,e.y+(e.fy||0)*7+(e.fx||0)*4*sd,'#e4f0f8',3)}
   if(mv>.3&&(!e.wkx||Math.hypot(e.x-e.wkx,e.y-e.wky)>6)){S.wakes.push({x:e.x,y:e.y,fx:e.fx||0,fy:e.fy||1,t:frame});e.wkx=e.x;e.wky=e.y}e.swx=e.x;e.swy=e.y}
  while(S.wakes.length&&frame-S.wakes[0].t>100)S.wakes.shift();if(S.wakes.length>120)S.wakes.splice(0,S.wakes.length-120)};
 // ================= water: banks, foam, flow and surf =================
 // Painted on the ground layer the engine lays over floors and water: sandy or muddy banks along every shore (and the
 // roads, so they show in 3D), a line of foam where land meets water that washes in and out, streaks drifting
 // downstream on rivers, and waves rolling in to the shore at sea.
 S.makeDecal=()=>{if(S.map!=='region'||!S.rB)return;const c=document.createElement('canvas');c.width=MW*T;c.height=MH*T;const g=c.getContext('2d'),B=S.rB,wat=t=>tiles[t]===7;
  const seaN=new Uint8Array(MW*MH);for(let t=0;t<MW*MH;t++)if(B[t]==='sea')seaN[t]=1;
  for(let y=0;y<MH;y++)for(let x=0;x<MW;x++){const t=x+y*MW;if(wat(t))continue;let d1=false,d2=false,sea=false;
   for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++){const xx=x+dx,yy=y+dy;if(xx<0||yy<0||xx>=MW||yy>=MH)continue;const q=xx+yy*MW;if(!wat(q))continue;if(Math.abs(dx)<=1&&Math.abs(dy)<=1)d1=true;else d2=true;if(seaN[q])sea=true}
   const X=x*T+8,Y=y*T+8,hh=h32(x+S.rgn[0]*MW,y+S.rgn[1]*MH,81);
   if(d1||d2){g.fillStyle=sea||B[t]==='beach'?(d1?'rgba(150,134,96,.78)':'rgba(150,134,96,.35)'):(d1?'rgba(74,60,40,.72)':'rgba(74,60,40,.3)');g.beginPath();g.ellipse(X+(hh-.5)*4,Y+(h32(x,y,82)-.5)*4,11+hh*3,10+hh*3,hh*3,0,7);g.fill()}
   if(S.fpath&&S.fpath[t]){g.fillStyle='rgba(70,56,38,.7)';g.beginPath();g.ellipse(X,Y,9,9,0,0,7);g.fill()}
   if(B[t]==='road'){g.fillStyle='rgba(88,72,50,.82)';g.beginPath();g.ellipse(X,Y,10.5,10.5,0,0,7);g.fill();if(hh<.3){g.fillStyle='rgba(60,48,32,.5)';g.fillRect(X-6,Y+(hh-.15)*20,3,2)}}}
  // which way each bit of river runs
  const x0=S.rgn[0]*RX,y0=S.rgn[1]*RY,C=ctxFor(x0,y0,x0+RX,y0+RY),fl=new Float32Array(MW*MH*2);
  for(let t=0;t<MW*MH;t++){if(!wat(t)||B[t]!=='river')continue;const mx=x0+((t%MW)+.5)*.5,my=y0+(((t/MW)|0)+.5)*.5;let best=null,bd=1e9;for(const sg of C.segW){const d=segD(mx,my,sg);if(d<bd){bd=d;best=sg}}if(best){const dx=best[2]-best[0],dy=best[3]-best[1],l=Math.hypot(dx,dy)||1;fl[t*2]=dx/l;fl[t*2+1]=dy/l}}
  S.decal=c;S.flow=fl};
 S.dynFloor=(ctx,rx0,rz0,RW,RH)=>{if(S.wakes&&S.wakes.length){ctx.lineWidth=1.1;for(const w of S.wakes){const a=(frame-w.t)/100;if(a>=1)continue;const r=3+a*14,x=w.x-rx0,y=w.y-rz0,ang=Math.atan2(-w.fy,-w.fx);ctx.strokeStyle='rgba(225,238,246,'+(.55*(1-a))+')';ctx.beginPath();ctx.arc(x,y,r,ang-.55,ang-.12);ctx.moveTo(x+Math.cos(ang+.12)*r,y+Math.sin(ang+.12)*r);ctx.arc(x,y,r,ang+.12,ang+.55);ctx.stroke()}}
  if(S.map!=='region')return;if(!S.decal||S.decal._k!==S.mapKey()){S.makeDecal();if(S.decal)S.decal._k=S.mapKey()}if(!S.decal)return;
  const sx=Math.max(0,rx0),sy=Math.max(0,rz0),ex=Math.min(MW*T,rx0+RW),ey=Math.min(MH*T,rz0+RH);if(ex>sx&&ey>sy)ctx.drawImage(S.decal,sx,sy,ex-sx,ey-sy,sx-rx0,sy-rz0,ex-sx,ey-sy);
  const tx0=Math.max(0,rx0>>4),ty0=Math.max(0,rz0>>4),tx1=Math.min(MW-1,(rx0+RW)>>4),ty1=Math.min(MH-1,(rz0+RH)>>4),B=S.rB,fl=S.flow,f=frame;
  for(let ty=ty0;ty<=ty1;ty++)for(let tx=tx0;tx<=tx1;tx++){const t=tx+ty*MW;if(tiles[t]!==7)continue;const X=tx*T-rx0,Y=ty*T-rz0,sea=B[t]==='sea',ph=(tx*7+ty*13)%17;
   // foam where the water meets the land, washing in and out
   for(const [dx,dy] of [[0,-1],[0,1],[-1,0],[1,0]]){const nx=tx+dx,ny=ty+dy;if(nx<0||ny<0||nx>=MW||ny>=MH)continue;const n=nx+ny*MW;if(tiles[n]===7)continue;
    const w=sea?3+3.6*(.5+.5*Math.sin(f*.03+ph*.4)):2+1.1*(.5+.5*Math.sin(f*.06+ph));ctx.fillStyle=sea?'rgba(236,244,248,.85)':'rgba(222,234,240,.7)';
    if(dy===-1)ctx.fillRect(X,Y,T,w);else if(dy===1)ctx.fillRect(X,Y+T-w,T,w);else if(dx===-1)ctx.fillRect(X,Y,w,T);else ctx.fillRect(X+T-w,Y,w,T);
    if(sea){const k=((f*.22+ph*3)%14)/14,o=w+k*9;ctx.fillStyle='rgba(220,232,238,'+(.4*(1-k))+')';if(dy===-1)ctx.fillRect(X,Y+o,T,1.4);else if(dy===1)ctx.fillRect(X,Y+T-o-1.4,T,1.4);else if(dx===-1)ctx.fillRect(X+o,Y,1.4,T);else ctx.fillRect(X+T-o-1.4,Y,1.4,T)}}
   // the current: streaks drifting downstream
   if(!sea&&fl&&(fl[t*2]||fl[t*2+1])){const ux=fl[t*2],uy=fl[t*2+1];ctx.strokeStyle='rgba(190,214,232,.34)';ctx.lineWidth=.8;ctx.beginPath();for(let k=0;k<2;k++){const s=((f*.45+ph*5+k*8)%16),px=X+8+ux*(s-8)+(-uy)*(k?3.5:-3.5),py=Y+8+uy*(s-8)+ux*(k?3.5:-3.5);ctx.moveTo(px,py);ctx.lineTo(px+ux*4,py+uy*4)}ctx.stroke()}
   // swell out at sea
   if(sea){const s=((f*.18+ph*2)%T);ctx.fillStyle='rgba(170,196,214,.18)';ctx.fillRect(X+s,Y+((ph*3)%12),1.2,5)}}};
 // ================= forests: walk among the trees; thickets, paths, chopping and burning =================
 // Woods are open ground with solid trunks: you walk between the trees. Only thickets are too dense to push through
 // (except for Elowen, who slips through). Old paths wind through the deep woods. An axe chops a tree down in a few
 // blows (it falls to the side and clears the way) at a cost in stamina; a flamethrower sets trees alight, and the fire
 // spreads a little way before it burns out. Robbers, beasts and bats lurk in the bigger woods.
 const WTK=(x,y)=>S.map==='village'?'hv:'+x+','+y:(S.rgn[0]*MW+x)+','+(S.rgn[1]*MH+y);
 S.cut=S.cut||{};S.flags.cut=S.flags.cut||{};
 S.keepCut=th=>{if(!th)return th;const o=th.slice?th.slice():th;for(let t=0;t<MW*MH;t++)if(o[t]&&S.flags.cut['th'+WTK(t%MW,t/MW|0)])o[t]=0;return o};
 const isCut=(x,y)=>!!S.flags.cut[WTK(x,y)];S.isCutXY=isCut;
 // where a forest tile's tree stands (or null if there is none, or it has been felled)
 S.villageWoodAt=(x,y)=>{if(S.map!=='village'||!S.ftiles||isCut(x,y)||h32(x,y,12)>.62)return null;if(!S.ftSet||S.ftSet.src!==S.ftiles){S.ftSet=new Set(S.ftiles);S.ftSet.src=S.ftiles}if(!S.ftSet.has(x+y*MW))return null;
  const px=x*T+8+(h32(x,y,13)-.5)*10,py=y*T+8+(h32(x,y,14)-.5)*10;if(S.treeNearBld&&S.treeNearBld(px,py))return null;return{x:px,y:py,sc:.9+h32(x,y,15)*.55,v:(h32(x,y,16)*3|0)}};
 S.anyTreeAt=(x,y)=>{const f=S.forestT&&S.forestT[x+y*MW]?S.treeAt(x,y):S.villageWoodAt(x,y);if(f)return f;const t=(S.trees||[]).find(q=>q.tx===x&&q.ty===y);return t&&!isCut(x,y)?{x:t.x,y:t.y,sc:t.sc,v:t.v===1?0:1,wood:1,wv:t.v}:null};
 S.treeAt=(x,y)=>{if(h32(x,y,12)>.5||isCut(x,y))return null;const v=(h32(x,y,16)*3|0);return{x:x*T+8+(h32(x,y,13)-.5)*7,y:y*T+8+(h32(x,y,14)-.5)*7,sc:.9+h32(x,y,15)*.55,v}};
 // trees too near the top of a step would hang in the air once the edge is softened; leave those out
 const RNG8=[[1,0],[-1,0],[0,1],[0,-1],[.7,.7],[.7,-.7],[-.7,.7],[-.7,-.7]];
 S.nearDrop=(px,py)=>{if(!S.lv||S.map!=='region')return false;const g=S.gh(px,py);for(const r of [6,11])for(const [a,b] of RNG8){const x=px+a*r,y=py+b*r;if(S.gh(x,y)<g-7)return true;const tx=Math.floor(x/T),ty=Math.floor(y/T);if(tx>=0&&ty>=0&&tx<MW&&ty<MH&&tiles[tx+ty*MW]===7)return true}return false};
 S.treeBase=(px,py)=>{let m=S.gh(px,py);for(const [a,b] of RNG8)m=Math.min(m,S.gh(px+a*5,py+b*5));return m-1.5};
 // stamina: chopping wears you out; it comes back while you rest
 S.stam=[100,100,100,100];
 S.stamTick=()=>{for(let i=0;i<4;i++)S.stam[i]=Math.min(100,S.stam[i]+.09)};
 // falling and burning trees
 S.falls2=[];S.fires=[];S.chips=[];S.chopQ=[];S.notch={};
 const fellTree=(x,y,fx,fy)=>{const tr=S.anyTreeAt(x,y);if(!tr)return;if(tr.wood)S.trees=S.trees.filter(q=>!(q.tx===x&&q.ty===y));S.flags.cut[WTK(x,y)]=1;if(S.thick)S.thick[x+y*MW]=0;S._chk=null;
  for(let i=S.cols.length-1;i>=0;i--){const c=S.cols[i];if(Math.abs(c[0]-tr.x)<.5&&Math.abs(c[1]-tr.y)<.5)S.cols.splice(i,1)}if(S.sync2D)S.sync2D();
  const fd=Math.hypot(fx,fy)||1;S.falls2.push({x:tr.x,y:tr.y,v:tr.v,wv:tr.wood?tr.wv:null,sc:tr.sc,f:[fx/fd,fy/fd],t:0,z:S.treeBase?S.treeBase(tr.x,tr.y):0});S.rebuildLand()};
 S.rebuildLand=()=>{try{const items=S.blockItems();S.blocks=S.makeBlocks(items,S.mapKey());S.pieces=S.makePieces(S.blocks,S.mapKey());for(const b of S.blocks)meshReady(b.k,b.make)}catch(e){console.warn(e)}};
 const nearestTree=(p,reach,any)=>{const tx=Math.floor(p.x/T),ty=Math.floor(p.y/T);let best=null,bd=reach;for(let y=ty-2;y<=ty+2;y++)for(let x=tx-2;x<=tx+2;x++){if(x<0||y<0||x>=MW||y>=MH)continue;const tr=S.anyTreeAt(x,y);if(!tr)continue;
   const dx=tr.x-p.x,dy=tr.y-p.y,d=Math.hypot(dx,dy);if(d<bd&&(any||(dx*(p.fx||0)+dy*(p.fy||0))/(d||1)>.3)){bd=d;best={x,y,tr}}}return best};
 S.forestTick=()=>{if(S.map!=='region'&&S.map!=='village')return;
  // anyone else swinging at a tree is told who can fell it
  {const L=lead();if(L&&L.swing&&!L.swing._tt&&L.h.atk!=='axe'){L.swing._tt=1;if(!S.flags.chopWho&&nearestTree(L,20,true)){S.flags.chopWho=1;S.tip('An axe fells trees: switch to a hero with one (Tab) and use a heavy attack: Left Shift, or RT. A sword cuts through thickets.',320)}}}S.stamTick();
  // swords hack through thickets: two cuts at the thicket in front of you clear it (and it stays cleared)
  if(S.thick)for(const p of players){if(!p.alive||p.h.atk!=='sword'||!p.swing||p.swing._th)continue;p.swing._th=1;
   const fx=p.fx||0,fy=p.fy||1;for(const r of [10,18]){const tx=Math.floor((p.x+fx*r)/T),ty=Math.floor((p.y+fy*r)/T);if(tx<0||ty<0||tx>=MW||ty>=MH)continue;const t=tx+ty*MW;if(!S.thick[t])continue;
    const k='th'+WTK(tx,ty);S.cut[k]=(S.cut[k]||0)+1;for(let i=0;i<6;i++)S.chips&&S.chips.push({x:tx*T+8+(Math.random()-.5)*10,y:ty*T+8+(Math.random()-.5)*10,z:6+Math.random()*8,vx:(Math.random()-.5)*1.4,vy:(Math.random()-.5)*1.4,vz:1+Math.random(),t:0,r:Math.random()*6,c:i%3});
    if(S.cut[k]>=2){S.thick[t]=0;S.flags.cut[k]=1;S.rebuildLand();if(!p.ai&&!S.flags.thTip){S.flags.thTip=1;S.tip('Your sword cuts a way through the thicket.',180)}}break}}
  // chopping: each swing of an axe at a trunk in front of you; three blows fell it
  for(const p of players){if(!p.alive||p.h.atk!=='axe')continue;if(p.swing&&!p.swing._ch){p.swing._ch=1;
    if(!p.swing.heavy){if(!p.ai&&!S.flags.chopTip&&nearestTree(p,20,true)){S.flags.chopTip=1;S.tip('To chop a tree, use a heavy attack: Left Shift, or RT on a controller.',300)}continue}
    let N=null;if(p._chop){const tr=S.anyTreeAt(p._chop[0],p._chop[1]);if(tr&&Math.hypot(tr.x-p.x,tr.y-p.y)<26)N={x:p._chop[0],y:p._chop[1],tr}}N=N||nearestTree(p,26,true);if(!N)continue;p._chop=[N.x,N.y];
    if(S.stam[p.i]<18){if(!p.ai)S.tip('Too tired to chop. Rest a moment.',120);continue}S.stam[p.i]-=18;S.chopQ.push({t:frame+9,p,x:N.x,y:N.y})}}
  for(let i=S.chopQ.length-1;i>=0;i--){const q=S.chopQ[i];if(frame<q.t)continue;S.chopQ.splice(i,1);const tr=S.anyTreeAt(q.x,q.y);if(!tr)continue;const p=q.p,k=WTK(q.x,q.y);S.cut[k]=(S.cut[k]||0)+1;
   let dx=p.x-tr.x,dy=p.y-tr.y;const dd=Math.hypot(dx,dy)||1;dx/=dd;dy/=dd;S.notch[k]={x:tr.x,y:tr.y,f:[dx,dy],n:S.cut[k],r:(tr.wood?2.8:2.1)*(tr.sc||1)};
   // the blow: a hard wooden thock, and chips of pale wood fly out of the cut
   try{nz(.07,.5,700,260,'bandpass',0,2.2);tone(150,.09,'square',.06,95);tone(520,.03,'triangle',.03,300)}catch(e){}
   const z0=(S.treeBase?S.treeBase(tr.x,tr.y):0)+5;for(let c=0;c<9;c++){const a=Math.atan2(dy,dx)+(Math.random()-.5)*2.2,sp=.9+Math.random()*1.4;S.chips.push({x:tr.x+dx*2,y:tr.y+dy*2,z:z0,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,vz:1.2+Math.random()*1.6,t:0,r:Math.random()*6,c:c%3})}
   if(S.cut[k]>=2){delete S.notch[k];try{tone(240,.7,'sawtooth',.018,110,.05);nz(.5,.5,260,60,'lowpass',.78);tone(70,.35,'sine',.08,40,.78)}catch(e){}fellTree(q.x,q.y,-dx,-dy)}}
  for(const c of S.chips){c.t++;c.x+=c.vx;c.y+=c.vy;c.z+=c.vz;c.vz-=.16;const g=S.gh?S.gh(c.x,c.y):0;if(c.z<g+.3){c.z=g+.3;c.vx*=.4;c.vy*=.4;c.vz=0}c.r+=c.vz?.4:0}
  S.chips=S.chips.filter(c=>c.t<240);
  // burning: a flamethrower's flames catch the trees they touch
  if(S.forestT)for(const s of shots){if(s.k!=='flame'||!s.o)continue;const tx=Math.floor(s.x/T),ty=Math.floor(s.y/T);if(tx<0||ty<0||tx>=MW||ty>=MH||!S.forestT[tx+ty*MW])continue;const tr=S.treeAt(tx,ty);if(!tr||Math.hypot(tr.x-s.x,tr.y-s.y)>11)continue;
   if(!S.fires.some(f=>f.x===tx&&f.y===ty))S.fires.push({x:tx,y:ty,t:0,ox:tx,oy:ty,g:0})}
  for(const f of S.fires){f.t++;if(f.t===90&&f.g<3)for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,-1]]){const nx=f.x+dx,ny=f.y+dy;if(nx<0||ny<0||nx>=MW||ny>=MH||!S.forestT[nx+ny*MW]||Math.random()>.55)continue;if(Math.hypot(nx-f.ox,ny-f.oy)>3.2)continue;if(!S.treeAt(nx,ny)||S.fires.some(q=>q.x===nx&&q.y===ny))continue;S.fires.push({x:nx,y:ny,t:0,ox:f.ox,oy:f.oy,g:f.g+1})}
   if(f.t%8===0){const tr=S.treeAt(f.x,f.y);if(tr){puff(tr.x,tr.y,'#3a3430',2);for(const m of mons)if(!m.dead&&Math.hypot(m.x-tr.x,m.y-tr.y)<14)hitMon(m,1.5,null)}}
   if(f.t===240){fellTree(f.x,f.y,Math.random()-.5,Math.random()-.5)}}
  S.fires=S.fires.filter(f=>f.t<300);for(const q of S.falls2)q.t++;S.falls2=S.falls2.filter(q=>q.t<900)};
 S.forestModels=(add,inR)=>{if(S.map!=='region'&&S.map!=='village')return;const tm=k=>k?()=>forestTreeModel(k):null;
  for(const q of S.falls2){if(!inR(q.x,q.y,60))continue;const k=Math.min(1,q.t/50),e=k*k*(3-2*k),bo=k>=1&&q.t<62?Math.sin((q.t-50)/12*Math.PI)*.06:0,a=e*1.52-bo;
   const key=q.wv!=null?'trfall'+q.wv:'fr'+q.v+'fall',mk=q.wv!=null?()=>treeModel3(q.wv):()=>forestTreeModel(q.v);add(key,mk,q.x,q.y,{f:q.f,tilt:FALLS*a,sc:q.sc,noGh:1,lift:q.z,a:q.t>840?1-(q.t-840)/60:1});
   if(q.t===50)for(let c=0;c<14;c++){const L=(8+Math.random()*30)*q.sc;puff(q.x+q.f[0]*L,q.y+q.f[1]*L,'#6a5a3a',1)}}
  for(const k in S.notch){const n=S.notch[k];if(!inR(n.x,n.y,40))continue;add('notch'+Math.min(n.n,2)+'n',()=>notchModel(Math.min(n.n,2)),n.x,n.y,{f:n.f,sc:n.r/2.1,noGh:1,lift:S.treeBase?S.treeBase(n.x,n.y):0})}
  for(const c of S.chips){if(!inR(c.x,c.y,20))continue;add('chip'+c.c,()=>chipModel(c.c),c.x,c.y,{f:[Math.cos(c.r),Math.sin(c.r)],noGh:1,lift:c.z,a:c.t>200?1-(c.t-200)/40:1})}
  for(const f of S.fires){const tr=S.treeAt(f.x,f.y);if(!tr||!inR(tr.x,tr.y,40))continue;const fr=(frame>>2)&1,k=Math.min(1,f.t/40);add('tfire'+fr+'f',()=>treeFireModel(fr),tr.x,tr.y,{f:[0,1],sc:.6+k*.7})}};
 const forestTreeModel=v=>{const {M,E}=mkModel(),s=1,h=(v?46:58)*s,r=(v?13:12)*s;M.push(partF([0,0,0],[0,0,h*.3],r*.17,r*.12,'#3e2a18'));if(v)E(0,0,h*.72,r,r,h*.32,v===2?'#2a4a24':'#22401e');else{M.push(partF([0,0,h*.18],[0,0,h*.62],r,r*.35,'#1c3a22'));M.push(partF([0,0,h*.5],[0,0,h],r*.72,r*.05,'#22462a'))}return M};
 let FALLS=-1;
 // the cut: a pale wedge of fresh wood in the side of the trunk that faces the axe, deeper with each blow
 const notchModel=n=>{const {M,B}=mkModel(),d=.5+n*.45;B(0,2.1-d*.5,4.2,1.9,d,1.1+n*.25,'#e8cc94');B(0,2.1-d,4.2,1.5,.12,.7+n*.2,'#b08a50');B(0,2.0-d*.3,5.1+n*.12,1.9,d*.8,.18,'#5a3e22');B(0,2.0-d*.3,3.3-n*.12,1.9,d*.8,.18,'#5a3e22');return M};
 const chipModel=c=>{const {M,B}=mkModel();B(0,0,0,.55,.35,.18,['#e8cc94','#d8b878','#8a6a3a'][c]);return M};
 const treeModel3=v=>typeof treeModel==='function'?treeModel(v):forestTreeModel(1);
 const treeFireModel=fr=>{const {M,E}=mkModel();for(let i=0;i<6;i++){const a=i/6*TAU+fr*.5,z=14+i*6;E(Math.cos(a)*6,Math.sin(a)*6,z,5+(i%2)*2,5+(i%2)*2,8,i%2?'#ff7a20':'#ffc040',1)}E(0,0,40,6,6,10,'#ffe070',1);return M};
 // who is in the woods: robbers on the paths, beasts and bats in the deep parts. Once beaten they stay beaten.
 S.forestFoes=()=>{if(S.map!=='region'||!S.forestT)return;const key='foes:'+S.rgn.join(',');if(S.flags[key])return;let n=0;for(const v of S.forestT)n+=v;if(n<160)return;
  const r=h32(S.rgn[0],S.rgn[1],91);if(r>.6)return;const cand=[];for(let t=0;t<MW*MH;t+=7)if(S.forestT[t]&&!(S.thick&&S.thick[t])&&tiles[t]===0)cand.push(t);if(!cand.length)return;
  const t0=cand[(h32(S.rgn[0],S.rgn[1],92)*cand.length)|0],x=t0%MW,y=t0/MW|0,kind=r<.3?'robbers':r<.45?'beasts':'bats';
  const list=kind==='robbers'?['grunt','grunt','grunt','lobber']:kind==='beasts'?['slime','slime','demon']:['bat','bat','bat','bat'];S.foeGroup={key,ms:[]};
  for(let i=0;i<list.length;i++){const s=freeSpot(x+(i%2)*2,y+(i>>1)*2);const m=newMon(list[i],s[0],s[1],2);mons.push(m);S.foeGroup.ms.push(m)}
  S.foeGroup.kind=kind};
 S.foeTick=()=>{const G=S.foeGroup;if(!G)return;if(G.ms.every(m=>m.dead)){S.flags[G.key]=1;S.foeGroup=null;return}
  if(!G.said){const L=lead();if(L&&G.ms.some(m=>!m.dead&&Math.hypot(m.x-L.x,m.y-L.y)<150)){G.said=1;S.orderMsg&&S.orderMsg(G.kind==='robbers'?'Robbers in the trees!':G.kind==='beasts'?'Something moves in the undergrowth…':'Bats burst from the branches!','#ff9a6a')}}};
 // ================= the flat (2D) view: props drawn as what they are, and zoom =================
 // Trees, rocks, bushes, fences and walls are drawn from above as they look in 3D: round leafy crowns, star-shaped
 // pines, grey boulders, low bushes, rails and stone. A dark trunk dot marks what you bump into. Thickets get a dense
 // tangled look (only Elowen gets through), forest paths show as bare earth, and burning trees flicker.
 const P2={k:'',cv:null};
 const shadow2=(g,x,y,r)=>{g.fillStyle='rgba(0,0,0,.32)';g.beginPath();g.ellipse(x+r*.35,y+r*.4,r,r*.8,0,0,7);g.fill()};
 const blob2=(g,x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,7);g.fill()};
 const star2=(g,x,y,r,n,c,rot)=>{g.fillStyle=c;g.beginPath();for(let i=0;i<n*2;i++){const a=rot+i*Math.PI/n,rr=i%2?r*.62:r;g.lineTo(x+Math.cos(a)*rr,y+Math.sin(a)*rr)}g.closePath();g.fill()};
 const outline2=(g,x,y,r)=>{g.strokeStyle='rgba(0,0,0,.55)';g.lineWidth=1.2;g.beginPath();g.arc(x,y,r,0,7);g.stroke()};
 const trunk2=(g,x,y,r)=>{g.fillStyle='#2a1a0e';g.beginPath();g.arc(x,y,r+.8,0,7);g.fill();g.fillStyle='#6a4a2a';g.beginPath();g.arc(x-.3,y-.3,r,0,7);g.fill()};
 const pine2=(g,x,y,s,rot)=>{const r=11*s;shadow2(g,x,y,r);star2(g,x,y,r,8,'#16301c',rot);star2(g,x-.6,y-.6,r*.72,8,'#1f4226',rot+.2);star2(g,x-1,y-1,r*.42,7,'#2c5634',rot+.4);blob2(g,x-1.2,y-1.2,r*.14,'#3a6a40')};
 const leafy2=(g,x,y,s,c1,c2,c3,rot)=>{const r=10*s;shadow2(g,x,y,r);for(let i=0;i<6;i++){const a=rot+i*TAU/6;blob2(g,x+Math.cos(a)*r*.55,y+Math.sin(a)*r*.55,r*.55,c1)}blob2(g,x,y,r*.7,c1);outline2(g,x,y,r*1.02);
  for(let i=0;i<4;i++){const a=rot+1+i*TAU/4;blob2(g,x-1+Math.cos(a)*r*.32,y-1+Math.sin(a)*r*.32,r*.36,c2)}blob2(g,x-r*.3,y-r*.32,r*.28,c3)};
 const rock2=(g,x,y,s,v,rot)=>{const r=7*s,c=['#6a6660','#5a5650','#77716a'][v%3];shadow2(g,x,y,r);g.fillStyle=c;g.beginPath();for(let i=0;i<7;i++){const a=rot+i*TAU/7,rr=r*(.78+((i*37+v*11)%10)/30);g.lineTo(x+Math.cos(a)*rr,y+Math.sin(a)*rr)}g.closePath();g.fill();
  g.strokeStyle='rgba(0,0,0,.5)';g.lineWidth=1;g.stroke();blob2(g,x-r*.28,y-r*.3,r*.34,'rgba(255,255,255,.16)')};
 const bush2=(g,x,y,s,v,rot)=>{const r=6*s,c=['#2e4a26','#3a5a2a','#34502e'][v%3];shadow2(g,x,y,r*.8);for(let i=0;i<4;i++){const a=rot+i*TAU/4;blob2(g,x+Math.cos(a)*r*.45,y+Math.sin(a)*r*.45,r*.5,c)}blob2(g,x-r*.2,y-r*.25,r*.3,'rgba(160,220,120,.18)');
  if(v===2){blob2(g,x+2,y,1,'#c84a4a');blob2(g,x-2,y+1.5,1,'#c84a4a')}};
 const fence2=(g,x,y,sw)=>{g.save();g.translate(x,y);if(sw)g.rotate(Math.PI/2);g.fillStyle='rgba(0,0,0,.3)';g.fillRect(-8,1,16,2.2);g.fillStyle='#7a5a34';g.fillRect(-8,-1.6,16,1.6);g.fillRect(-8,.8,16,1.2);g.fillStyle='#4a3020';for(const px of [-8,0])g.fillRect(px-1.2,-2.4,2.4,4.8);g.restore()};
 const wall2=(g,x,y,sw)=>{g.save();g.translate(x,y);if(sw)g.rotate(Math.PI/2);g.fillStyle='rgba(0,0,0,.35)';g.fillRect(-8,0,17,4.6);g.fillStyle='#6a645a';g.fillRect(-8.4,-1.8,16.8,3.6);g.fillStyle='#7a746a';g.fillRect(-7.6,-1.8,7,1.8);g.fillRect(.6,-.1,6.6,1.8);g.strokeStyle='rgba(0,0,0,.5)';g.lineWidth=.8;g.strokeRect(-8.4,-1.8,16.8,3.6);g.restore()};
 const thicket2=(g,x,y,seed)=>{g.fillStyle='rgba(4,10,4,.45)';g.fillRect(x,y,T,T);g.strokeStyle='rgba(70,60,30,.95)';g.lineWidth=1;for(let i=0;i<9;i++){const a=h32(seed,i,3)*TAU,px=x+h32(seed,i,4)*T,py=y+h32(seed,i,5)*T;g.beginPath();g.moveTo(px,py);g.quadraticCurveTo(px+Math.cos(a)*6,py+Math.sin(a+1)*6,px+Math.cos(a+.6)*8,py+Math.sin(a+.6)*8);g.stroke()}
  g.fillStyle='rgba(120,30,40,.8)';if(h32(seed,9,6)>.6)g.fillRect(x+h32(seed,9,7)*T,y+h32(seed,9,8)*T,1.4,1.4)};
 const P2N=new Map();
 const build2=(src)=>{const cur=!src;const k=cur?S.mapKey()+':'+(S.blocks?S.blocks.reduce((n,b)=>n+b.n,0):0)+':'+MW+'x'+MH:src.k;
  const C=cur?P2:(P2N.get(k)||{});if(C.k===k&&C.cv)return C.cv;C.k=k;if(!cur){P2N.set(k,C);if(P2N.size>14){const f=P2N.keys().next().value;P2N.delete(f)}}
  const K=cur?2:1,cv=C.cv||document.createElement('canvas');C.cv=cv;cv.width=MW*T*K;cv.height=MH*T*K;const g=cv.getContext('2d');g.setTransform(K,0,0,K,0,0);g.clearRect(0,0,MW*T,MH*T);
  const fpath=cur?S.fpath:src.fpath,fT=cur?S.forestT:src.fT,thick=cur?S.thick:src.thick,isReg=cur?S.map==='region':true;
  if(isReg&&fT){for(let t=0;t<MW*MH;t++){const X=(t%MW)*T,Y=(t/MW|0)*T;if(fpath&&fpath[t]){g.fillStyle='rgba(78,62,40,.75)';g.beginPath();g.ellipse(X+8,Y+8,9,8,0,0,7);g.fill()}else if(fT[t]){g.fillStyle='rgba(20,30,10,.15)';g.fillRect(X,Y,T,T)}}}
  let items=[];try{items=cur?S.blockItems():src.items.slice()}catch(e){}items.sort((a,b)=>a.y-b.y);
  for(const it of items){const s=it.sc||1,rot=h32(it.x|0,it.y|0,77)*TAU,k=it.k;
   if(k==='fr0')pine2(g,it.x,it.y,s,rot);else if(k==='fr1')leafy2(g,it.x,it.y,s*1.05,'#22401e','#2c5226','#3a6a32',rot);else if(k==='fr2')leafy2(g,it.x,it.y,s,'#2a4a24','#36602e','#4a7a3a',rot);
   else if(k==='tr1')pine2(g,it.x,it.y,s*1.2,rot);else if(k==='tr2')leafy2(g,it.x,it.y,s*.95,'#5a8a30','#6a9a3a','#8ab85a',rot);else if(/^tr/.test(k))leafy2(g,it.x,it.y,s*1.45,'#2a5226','#386a30','#4e8040',rot);
   else if(/^rk/.test(k))rock2(g,it.x,it.y,s,+k.slice(2)||0,rot);else if(/^bs/.test(k))bush2(g,it.x,it.y,s,+k.slice(2)||0,rot);else if(k==='fe')fence2(g,it.x,it.y,it.sw);else if(k==='sw')wall2(g,it.x,it.y,it.sw)}
  // the trunks you walk into, drawn last so they always show
  for(const it of items)if(/^(fr|tr)/.test(it.k))trunk2(g,it.x,it.y,1.6*(it.sc||1));
  if(isReg&&thick)for(let t=0;t<MW*MH;t++)if(thick[t])thicket2(g,(t%MW)*T,(t/MW|0)*T,t);
  return cv};
 S.props2D=(c,cx,cy)=>{if(!S.on||!S.open2D||!S.open2D()||V3.on)return;
  const cur0=S.map==='village'?HV:S.rgn;for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){if(!dx&&!dy)continue;const ox=dx*MW*T-cx,oy=dy*MH*T-cy;if(ox>VW||oy>VH||ox+MW*T<0||oy+MH*T<0)continue;
   const nx=cur0[0]+dx,ny=cur0[1]+dy;if(isHV(nx,ny))continue;const v=S.virt(nx,ny);if(!v||!v.ready||!v.items2)continue;
   const cvN=build2({k:'n'+v.mk+':'+v.items2.length,items:v.items2,fT:v.fT,thick:v.thick,fpath:v.fpath});c.drawImage(cvN,ox,oy,MW*T,MH*T)}
  const cv=build2();c.drawImage(cv,cx*2,cy*2,VW*2,VH*2,0,0,VW,VH);
  for(const f of S.fires||[]){const tr=S.treeAt&&S.treeAt(f.x,f.y);if(!tr)continue;const x=tr.x-cx,y=tr.y-cy,fl=Math.sin(frame*.4+f.x)*1.5;c.fillStyle='rgba(255,120,30,.75)';c.beginPath();c.arc(x,y,8+fl,0,7);c.fill();c.fillStyle='rgba(255,220,90,.85)';c.beginPath();c.arc(x-1,y-1,4+fl*.6,0,7);c.fill()}
  for(const q of S.falls2||[]){if(q.t>840)continue;const x=q.x-cx,y=q.y-cy,k=Math.min(1,q.t/45),L=24*q.sc*k,d=Math.hypot(q.f[0],q.f[1])||1;c.strokeStyle='#5a4028';c.lineWidth=3;c.beginPath();c.moveTo(x,y);c.lineTo(x+q.f[0]/d*L,y+q.f[1]/d*L);c.stroke();
   blob2(c,x+q.f[0]/d*L,y+q.f[1]/d*L,6*q.sc,'#2a4a24')}};
 // zoom in the flat view: the same keys and buttons as in 3D (- and =, the screen buttons, the pad), from a wide view to close up
 S.z2=+(store.get('crypt-story-z2','1'))||1;let z2v=0,z2t=0;
 S.z2D=draw=>{let zv=V3.zb||0;if(down.has('Minus')||down.has('NumpadSubtract'))zv+=1;if(down.has('Equal')||down.has('NumpadAdd'))zv-=1;for(const pd of pads)if(pd){if(pd.zin)zv-=1;if(pd.zout)zv+=1}
  z2v+=(-zv*.018-z2v)*.15;if(Math.abs(z2v)>.0003){S.z2=clamp(S.z2*(1+z2v),.5,2.4);if(++z2t%20===0)store.set('crypt-story-z2',S.z2.toFixed(2))}else z2v=0;
  const z=S.z2;if(Math.abs(z-1)<.01)return draw();const W0=VW,H0=VH,s0=VS.s,x0=VS.x,y0=VS.y,c0=cam.x,c1=cam.y,W=Math.round(W0/z),H=Math.round(H0/z);
  cam.x=c0+(W0-W)/2;cam.y=c1+(H0-H)/2;VW=W;VH=H;VS.s=s0*W0/W;VS.x=x0;VS.y=y0+(H0-H*W0/W)/2*s0;
  try{draw()}finally{VW=W0;VH=H0;VS.s=s0;VS.x=x0;VS.y=y0;cam.x=c0;cam.y=c1}};
 // ---------- controller readout (add &pad to the address): what the browser reports and what the game makes of it ----------
 if(/[?&]pad\b/.test(location.search)){const D=document.createElement('pre');D.id='stPadDbg';D.style.cssText='position:fixed;right:6px;bottom:6px;z-index:80;max-width:46vw;background:rgba(0,0,0,.85);color:#9f9;font:11px/1.3 monospace;padding:6px 8px;margin:0;border:1px solid #4a4;pointer-events:none;white-space:pre-wrap';document.body.appendChild(D);
  setInterval(()=>{let o='';let gp=[];try{gp=[...navigator.getGamepads()]}catch(e){}
   gp.forEach((g,i)=>{if(!g)return;o+='#'+i+' '+(g.id||'').slice(0,60)+'\n  mapping: '+(g.mapping||'(none)')+'  axes: '+g.axes.map(v=>v.toFixed(2)).join(' ')+'\n  pressed: '+g.buttons.map((b,j)=>b.pressed||b.value>.1?j+(b.value<.99?'('+b.value.toFixed(2)+')':''):null).filter(x=>x!==null).join(' ')+'\n';const r=pads[i];if(r)o+='  game reads: move '+(+r.dx||0).toFixed(2)+','+(+r.dy||0).toFixed(2)+(r.fire?' A':'')+(r.start?' start':'')+(r.zin?' zoomIn':'')+(r.zout?' zoomOut':'')+'\n'});
   o+='state '+state+(paused?' PAUSED':'')+'  menu mode '+(PNAV.on?'ON ('+((PNAV.el&&(PNAV.el.id||PNAV.el.textContent||'').slice(0,16))||'')+')':'off')+'  sound '+(muted?'muted':(ac?ac.state:'not started'))+'  view '+(V3.on?'3D':'2D');
   try{const m=padMaps&&gp[0]&&padMaps[gp[0].id];o+='\ncustom button map for #0: '+(m?'yes  '+Object.entries(m).filter(([k])=>/^(up|down|left|right|fire|start|map|view)$/.test(k)).map(([k,v])=>k+'='+JSON.stringify(v).replace(/"/g,'')).join(' '):'no')}catch(e){}D.textContent=o},150)}
 // ---------- sound needs one click or key press: browsers never let a controller start it ----------
 {const n=document.createElement('div');n.id='stSnd';n.style.cssText='position:fixed;left:50%;bottom:14px;transform:translateX(-50%);z-index:60;background:rgba(10,8,20,.88);border:1px solid #c9a227;color:#f3e6c0;font:12px/1.4 monospace;padding:6px 12px;border-radius:6px;display:none;pointer-events:none';
  n.textContent='Sound is off: click the game or press any key once to turn it on (browsers don\'t let a controller start sound).';document.body.appendChild(n);
  setInterval(()=>{let pad=false;try{pad=[...(navigator.getGamepads?navigator.getGamepads():[])].some(g=>g&&g.connected)}catch(e){}const off=!muted&&(!ac||ac.state!=='running');n.style.display=pad&&off?'block':'none'},600)}
 // ---------- no two heroes in the same spot: companions step aside from each other and give way to you ----------
 S.sepTick=()=>{if(!S.on||S.cine||S.tr||S.climb)return;const ps=players.filter(p=>p.joined&&p.alive&&!p.inExit);const R=11;
  {const ld=lead(),ey=V3.eye;if(ld&&ey&&V3.proj&&S.closeZoom&&S.closeZoom())for(const p of ps){if(!p.ai||p===ld)continue;const ax=ey[0],az=ey[2],bx=ld.x-ax,bz=ld.y-az,L2=bx*bx+bz*bz||1,u=((p.x-ax)*bx+(p.y-az)*bz)/L2;if(u<=0||u>=1.05)continue;const cx=ax+bx*u,cz=az+bz*u,dx=p.x-cx,dz=p.y-cz,d=Math.hypot(dx,dz);if(d>16)continue;const L=Math.sqrt(L2),sx=d>.5?dx/d:-bz/L,sz=d>.5?dz/d:bx/L;tryMove(p,p.x+sx*1.1,p.y+sz*1.1,true)}}
  for(let i=0;i<ps.length;i++)for(let j=i+1;j<ps.length;j++){const a=ps[i],b=ps[j];if(!a.ai&&!b.ai)continue;let dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy);if(d>=R)continue;
   if(d<.01){const g=(a.i*7+b.i*3)%6;dx=Math.cos(g);dy=Math.sin(g);d=1}const ux=dx/d,uy=dy/d,push=Math.min(1.2,(R-d)*.35);
   if(a.ai&&b.ai){tryMove(a,a.x-ux*push*.5,a.y-uy*push*.5,true);tryMove(b,b.x+ux*push*.5,b.y+uy*push*.5,true)}
   else if(a.ai)tryMove(a,a.x-ux*push,a.y-uy*push,true);else tryMove(b,b.x+ux*push,b.y+uy*push,true)}};
 // ================= Hearthvale's buildings at real size, with their rooms inside them =================
 // A hero is about 1.8 m tall (20 units), so a tile is about 1.45 m. Each building is a real footprint of tiles with thin walls (about 30 cm)
 // round its edge; you walk in through the door and the roof and the walls nearest the camera lift away, so you see the room you are in.
 // Doors and windows are in the same places inside and out, because they are the same walls.
 const HBL=[
  {id:'inn',k:'inn',r:[7,21,17,27],st:2,door:['S',12],w:'modest',roof:'thatch',name:'the Lantern Inn',chim:[2.5,.6],
   furn:[['hearth',3,.62,[0,1]],['bar',8.2,1.7,[0,1]],['barrel',10.1,.75],['barrel',8.9,.75],['barrel',7.7,.75],['shelf',.55,3.2,[1,0]],
    ['table',2.6,3.3],['stool',1.5,3.3],['stool',3.7,3.3],['table',5.6,3.1],['stool',4.6,3.6],['stool',6.6,3.6],['table',2.8,5.4],['stool',1.8,5.6],['stool',3.9,5.6],['table',7.6,5.0],['stool',6.6,5.4],['stool',8.6,5.4],
    ['food',2.6,3.3],['food',5.6,3.1],['food',2.8,5.4],['mug',7.6,5.0],['candle',2.3,3.2],['candle',7.9,4.9],['candle',5.3,3.0],['painting',4.8,.3,[0,1]],['antlers',1.2,.3,[0,1]],['rug',5.5,4.4]],
   items:[[9.2,2.6,'cider'],[1.4,1.2,'food']],lights:[[3,1.2,64,'rgba(255,140,50,.55)'],[2.4,3.3,26,'rgba(255,190,90,.4)'],[7.8,5,26,'rgba(255,190,90,.4)'],[5.4,3.1,24,'rgba(255,190,90,.38)'],[8.5,2,30,'rgba(255,170,80,.35)']]},
  {id:'forge',k:'forge',r:[23,7,28,11],st:1,door:['S',25],w:'modest',roof:'slate',name:"Brann's forge",chim:[4,.7],
   furn:[['forgeH',4,.9,[0,1]],['anvil',3.1,2.7,[0,1]],['rack',1.2,.3,[0,1]],['barrel',5.2,3.9],['crate',.9,3.9],['crate',.9,2.8]],
   items:[[1.4,1.5,'treasure']],lights:[[4,1.4,80,'rgba(255,110,30,.6)'],[3,2.6,30,'rgba(255,140,60,.3)']]},
  {id:'chapel',k:'chapel',r:[22,14,30,19],st:1,tall:1,door:['S',26],w:'rich',roof:'slate',name:'the chapel of Saint Aurel',
   furn:[['altar',4.5,.95,[0,1]],['pew',2.6,2.7,[0,-1]],['pew',6.4,2.7,[0,-1]],['pew',2.6,3.9,[0,-1]],['pew',6.4,3.9,[0,-1]],['tapestry',.25,2.5,[1,0]],['tapestry',8.75,2.5,[-1,0]],['candelabra',2.2,.9],['candelabra',6.8,.9],['rug',4.5,3.4,[0,1],1]],
   items:[[8,.9,'potion']],lights:[[4.5,1.2,60,'rgba(255,210,120,.5)'],[2.2,.9,28,'rgba(255,200,110,.4)'],[6.8,.9,28,'rgba(255,200,110,.4)']]},
  {id:'cot',k:'cot',r:[28,23,32,27],st:1,door:['S',30],w:'poor',roof:'thatch',name:"Wenna's cottage",chim:[3.6,.6],
   furn:[['strawbed',1,1.3,[1,0]],['hearth',3.4,.62,[0,1]],['table',2.6,2.8],['stool',1.6,3.1],['crate',4,3.9],['barrel',.8,3.8],['food',2.6,2.8],['candle',2.9,2.7],['cobweb',.4,.4]],
   items:[[4.2,2.4,'food']],secret:{at:[1.2,3.2],label:'Lift the loose floorboard',flag:'cotBoard',give:'treasure',say:'Under a loose board: a little hoard of coins, wrapped in a rag.'},
   lights:[[3.4,1.1,52,'rgba(255,140,50,.5)'],[2.9,2.7,22,'rgba(255,190,90,.35)']]},
  {id:'merch',k:'house',r:[16,14,20,18],st:2,door:['S',18],w:'rich',roof:'tile',name:"the merchant's house",chim:[4,.6],
   furn:[['rug',2.5,2.6,[0,1],1],['desk',3.6,1.4,[1,0]],['shelf',.55,1.6,[1,0]],['chest',4.2,3.7,[0,-1]],['table',2,3.2],['stool',1,3.2],['stool',3,3.2],['food',2,3.2],['candle',2.3,3.1],['candle',3.6,1.4],['tapestry',2.5,.25,[0,1]],['painting',4.75,2.4,[-1,0]],['painting',.25,3.6,[1,0]]],
   items:[[4.2,3.7,'treasure']],lights:[[2.2,3.1,30,'rgba(255,190,90,.42)'],[3.6,1.4,26,'rgba(255,190,90,.38)']]},
  {id:'hut',k:'house',r:[7,13,11,17],st:1,door:['E',15],w:'poor',roof:'thatch',name:'a poor cottage',chim:[1,.6],
   furn:[['strawbed',1,1.2,[1,0]],['crate',3.8,1],['barrel',3.9,3.9],['table',1.6,3.6],['stool',2.6,3.7],['cobweb',.4,.4],['cobweb',4.6,.4]],
   items:[[1.6,3.6,'food']],lights:[[1.6,3.4,22,'rgba(255,180,90,.3)']]},
  {id:'weaver',k:'house',r:[20,26,24,30],st:1,door:['N',22],w:'modest',roof:'thatch',name:"the weaver's house",chim:[4,4.4],
   furn:[['bed',.9,3.4,[1,0]],['hearth',3.9,4.38,[0,-1]],['table',2.6,2],['stool',1.6,2],['stool',3.6,2],['shelf',4.45,1.5,[-1,0]],['loom',1.1,.8,[0,1]],['food',2.6,2],['candle',2.8,2.1],['rug',2.4,3.3]],
   items:[[4.2,2.6,'potion']],lights:[[3.9,3.9,50,'rgba(255,140,50,.5)'],[2.8,2.1,22,'rgba(255,190,90,.35)']]},
  {id:'shack',k:'house',r:[26,30,30,34],st:1,door:['N',28],w:'poor',roof:'thatch',name:'a tumbledown cottage',chim:[.8,4.4],
   furn:[['strawbed',3.9,3.3,[1,0]],['crate',.9,3.9],['crate',1.9,4],['barrel',4,1],['table',1.5,1.6],['stool',2.4,1.8],['cobweb',4.6,.4],['cobweb',.4,4.6]],
   items:[[1.5,1.6,'food']],secret:{at:[4,1],label:'Look inside the old barrel',flag:'shackBarrel',give:'potion',say:'Wedged in the bottom of the barrel: a stoppered bottle that still glows faintly.'},lights:[[1.5,1.5,22,'rgba(255,180,90,.3)']]}];
 S.HB=HBL;const SHH=26;
 const hbRect=b=>{const [x0,y0,x1,y1]=b.r;return{X0:x0*T,Y0:y0*T,X1:(x1+1)*T,Y1:(y1+1)*T,W:(x1-x0+1)*T,D:(y1-y0+1)*T,cx:(x0+x1+1)*T/2,cy:(y0+y1+1)*T/2}};
 for(const b of HBL){b.R=hbRect(b);b.H=b.tall?40:b.st*SHH}
 // which building a point is inside (the room, not the wall)
 S.hbAt=(x,y)=>{if(S.map!=='village')return null;for(const b of HBL){const R=b.R;if(x>R.X0+3&&x<R.X1-3&&y>R.Y0+3&&y<R.Y1-3)return b}return null};
 S.hbTile=(tx,ty,m=0)=>HBL.some(b=>tx>=b.r[0]-m&&tx<=b.r[2]+m&&ty>=b.r[1]-m&&ty<=b.r[3]+m);
 // thin walls: rectangles 4 units thick round each building, with a gap at the door
 const WT=4;let hbWalls=[];
 const doorSpan=b=>{const [s,at]=b.door,c=at*T+8;return[s,c-8,c+8]};
 S.hbBuildWalls=()=>{hbWalls=[];for(const b of HBL){const R=b.R,[ds,d0,d1]=doorSpan(b);
  const add=(x0,y0,x1,y1)=>{if(x1-x0>.5&&y1-y0>.5)hbWalls.push([x0,y0,x1,y1])};
  for(const [s,x0,y0,x1,y1,hz] of [['N',R.X0,R.Y0,R.X1,R.Y0+WT,1],['S',R.X0,R.Y1-WT,R.X1,R.Y1,1],['W',R.X0,R.Y0,R.X0+WT,R.Y1,0],['E',R.X1-WT,R.Y0,R.X1,R.Y1,0]]){
   if(s!==ds){add(x0,y0,x1,y1);continue}if(hz){add(x0,y0,d0,y1);add(d1,y0,x1,y1)}else{add(x0,y0,x1,d0);add(x0,d1,x1,y1)}}}};
 const rectD=(x,y,r)=>{const dx=Math.max(r[0]-x,0,x-r[2]),dy=Math.max(r[1]-y,0,y-r[3]);return Math.hypot(dx,dy)};
 S.hbLocked=b=>b.id==='inn'&&S.state==='arrive';
 const inRect=(x,y,R)=>x>R.X0&&x<R.X1&&y>R.Y0&&y<R.Y1;
 S.hbHit=(e,nx,ny)=>{if(S.map!=='village'||!hbWalls.length)return false;
  // the firm rule: a building's outline is crossed (in or out) only through its doorway, however you were pushed or rolled
  for(const b of HBL){const R=b.R,a=inRect(e.x,e.y,R),c=inRect(nx,ny,R);if(a===c)continue;if(S.hbLocked(b))return true;const [ds,d0,d1]=doorSpan(b);
   const along=ds==='N'||ds==='S'?nx:ny,edge=ds==='N'?R.Y0:ds==='S'?R.Y1:ds==='W'?R.X0:R.X1,across=ds==='N'||ds==='S'?ny:nx;
   if(!(along>d0+1&&along<d1-1&&Math.abs(across-edge)<14))return true}
  for(const b of HBL)if(S.hbLocked(b)&&inRect(nx,ny,b.R)&&!inRect(e.x,e.y,b.R)){if(players.includes(e)&&frame-(S.lockTipT||-999)>240){S.lockTipT=frame;S.tip('The inn door is barred. Speak to Mother Greaves first.',180)}return true}const er=Math.min(5,e.r||5);for(const w of hbWalls){const dn=rectD(nx,ny,w);if(dn<er&&dn<rectD(e.x,e.y,w)-.01)return true}return false};
 // ---------- the walls in 3D: plaster panels between timber posts, with real openings for the door and leaded windows ----------
 // windows: every two tiles along each wall, away from the corners and the door
 const winsOf=(b,side)=>{const R=b.R,hz=side==='N'||side==='S',L=hz?b.r[2]-b.r[0]+1:b.r[3]-b.r[1]+1,o=[];const [ds,at]=b.door,dl=hz?at-b.r[0]:at-b.r[1];
  for(let i=1;i<L-1;i+=2){if(side===ds&&Math.abs(i-dl)<1.6)continue;if(b.k==='forge'&&side==='N')continue;o.push(i+.5)}return o};
 const PL={rich:'#cfc3a6',modest:'#c2b391',poor:'#a89878'},TB='#3e2814',STN='#7c766a';
 const lattice=(F,B,x0,x1,y0,y1,z,horiz)=>{const W=x1-x0,H=y1-y0,s=2.4;
  // the leaded diamonds: two sets of diagonal lead strips across the opening, and a frame
  for(let c=-H;c<W+H;c+=s)for(const sg of [1,-1]){let ax=c,ay=0,bx=c+H*sg,by=H;
   const cl=(px,py,qx,qy)=>{const t0=[0,1];const dx=qx-px,dy=qy-py;for(const [p,q] of [[-dx,px],[dx,W-px],[-dy,py],[dy,H-py]]){if(Math.abs(p)<1e-9){if(q<0)return null;continue}const r=q/p;if(p<0){if(r>t0[1])return null;if(r>t0[0])t0[0]=r}else{if(r<t0[0])return null;if(r<t0[1])t0[1]=r}}return[px+dx*t0[0],py+dy*t0[0],px+dx*t0[1],py+dy*t0[1]]};
   const sgm=cl(ax,ay,bx,by);if(!sgm)continue;const [a0,a1,b0,b1]=sgm;if(Math.hypot(b0-a0,b1-a1)<.6)continue;
   F(horiz?[x0+a0,y0+a1,z]:[z,y0+a1,x0+a0],horiz?[x0+b0,y0+b1,z]:[z,y0+b1,x0+b0],.16,.16,'#26262c')}
  for(const [a,b2] of [[[x0,y0],[x1,y0]],[[x0,y1],[x1,y1]],[[x0,y0],[x0,y1]],[[x1,y0],[x1,y1]],[[(x0+x1)/2,y0],[(x0+x1)/2,y1]]])F(horiz?[a[0],a[1],z]:[z,a[1],a[0]],horiz?[b2[0],b2[1],z]:[z,b2[1],b2[0]],.35,.35,TB)};
 // one wall of one storey: side N/S/E/W; cut: only a low stub (when you are inside and this wall faces the camera)
 const hbWallModel=(b,side,sto,cut)=>{const {M,B,E,F}=yUp();const R=b.R,hx=R.W/2,hz=R.D/2,horiz=side==='N'||side==='S',sg=side==='S'||side==='E'?1:-1,len=horiz?R.W:R.D,half=len/2;
  const y0=sto*SHH,top=b.tall?b.H:(sto+1)*SHH,Hh=cut?y0+4:top,pl=b.k==='forge'||b.k==='chapel'?'#a8a090':PL[b.w],th=1.6,zc=(horiz?hz:hx)-th;
  // openings along this wall, in wall coordinates (centre along the wall, bottom, top, half width)
  const ops=[];const [ds,at]=b.door;if(sto===0&&ds===side){const dl=(horiz?at*T+8-R.cx:at*T+8-R.cy);ops.push([dl,0,23,7.5,'door'])}
  if(!cut)for(const i of winsOf(b,side)){const wl=i*T-half;if(b.tall)ops.push([wl,10,32,3.6,'tall']);else ops.push([wl,y0+9,y0+19,4.2,'win'])}
  const box=(u0,u1,v0,v1,col,dz=0,tk=th)=>{if(u1-u0<.05||v1-v0<.05)return;const cu=(u0+u1)/2,hu=(u1-u0)/2,cv=(v0+v1)/2,hv=(v1-v0)/2,z=sg*(zc+dz);if(horiz)B(cu,cv,z,hu,hv,tk,col);else B(z,cv,cu,tk,hv,hu,col)};
  // plaster: split around the openings
  ops.sort((a,c)=>a[0]-c[0]);let u=-half;const yb=y0;
  for(const o of ops){const a=o[0]-o[3],c=o[0]+o[3];box(u,a,yb,Hh,pl);box(a,c,yb,Math.min(Hh,o[1]),pl);box(a,c,Math.max(yb,o[2]),Hh,pl);u=c}box(u,half,yb,Hh,pl);
  // a stone footing outside and in, and timber: corner posts, posts at the openings, a beam at each floor and under the eaves
  box(-half,half,yb,yb+(sto===0?3.2:.01),STN,.5,th+.6);
  if(!cut){for(const p of [-half+.8,half-.8])box(p-.8,p+.8,yb,Hh,TB,.35,th+.2);for(const o of ops){for(const p of [o[0]-o[3]-.6,o[0]+o[3]+.6])box(p-.6,p+.6,o[4]==='door'?yb:o[1],o[2]+.6,TB,.35,th+.2);
    if(o[4]!=='door'){box(o[0]-o[3]-1,o[0]+o[3]+1,o[1]-1.2,o[1],TB,.6,th+.5);box(o[0]-o[3]-.6,o[0]+o[3]+.6,o[2],o[2]+.9,TB,.35,th+.2)}else box(o[0]-o[3]-.6,o[0]+o[3]+.6,o[2],o[2]+1.2,TB,.35,th+.2)}
   if(b.w!=='poor'&&b.k!=='chapel'&&b.k!=='forge')for(let p=-half+T;p<half-2;p+=T)if(!ops.some(o=>Math.abs(p-o[0])<o[3]+2))box(p-.5,p+.5,yb+3,Hh,TB,.35,th+.15);
   box(-half,half,Hh-1.2,Hh,TB,.35,th+.25);if(sto===0)box(-half,half,yb+3,yb+4,TB,.35,th+.2);
   if(b.w==='poor')for(let k=0;k<4;k++){const p=-half+len*(.15+.22*k)+((b.r[0]*7+k*13)%5),v=yb+6+((k*11+b.r[1])%9)*1.6;box(p,p+3+k%2*2,v,v+2,'#8e7c5e',.1,th+.12)}
   // the windows themselves: deep sills, the leaded lattice set in the middle of the wall, shutters on humble houses
   for(const o of ops){if(o[4]==='door')continue;const zz=sg*(zc),a=o[0]-o[3],c=o[0]+o[3];
    if(o[4]==='tall'){// chapel: tall pointed lancets of stained glass
     const cols=['#3a5a9a','#9a2a3a','#c89a3a','#3a7a5a'];for(let r=0;r<6;r++)for(let q=0;q<2;q++){const v0=o[1]+r*(o[2]-o[1])/6,v1=v0+(o[2]-o[1])/6,u0=a+q*(c-a)/2,u1=u0+(c-a)/2;const ce=[(u0+u1)/2,(v0+v1)/2],hw=(u1-u0)/2-.25,hh=(v1-v0)/2-.25;if(horiz)B(ce[0],ce[1],zz,hw,hh,.2,cols[(r+q+b.r[0])%4],1);else B(zz,ce[1],ce[0],.2,hh,hw,cols[(r+q+b.r[0])%4],1)}
     for(let k=0;k<4;k++){const v=o[2]+k*1.1,wdt=o[3]*(1-k/4);if(horiz)B(o[0],v,zz,wdt+.6,.6,th+.3,STN);else B(zz,v,o[0],th+.3,.6,wdt+.6,STN)}continue}
    lattice(F,B,horiz?a:a,horiz?c:c,o[1],o[2],zz,horiz);
    if(b.w==='poor'||b.w==='modest'){const so=sg*(zc+th+.4);for(const [u0,u1] of [[a-4.4,a-.2],[c+.2,c+4.4]]){if(horiz){B((u0+u1)/2,(o[1]+o[2])/2,so,(u1-u0)/2,(o[2]-o[1])/2,.35,'#5a3a1e');B((u0+u1)/2,(o[1]+o[2])/2,so+sg*.3,.25,(o[2]-o[1])/2-.6,.2,'#3a2414')}else{B(so,(o[1]+o[2])/2,(u0+u1)/2,.35,(o[2]-o[1])/2,(u1-u0)/2,'#5a3a1e')}}}
    if(b.w==='rich'){if(horiz)B(o[0],o[1]-.3,sg*(zc+th+1.2),o[3]+.6,.5,1.2,'#5a7a3a');else B(sg*(zc+th+1.2),o[1]-.3,o[0],1.2,.5,o[3]+.6,'#5a7a3a');for(let k=-1;k<=1;k++){const p=o[0]+k*o[3]*.6;if(horiz)E(p,o[1]+.8,sg*(zc+th+1.4),.7,.7,.7,['#e85a6a','#f0d060','#c06ae0'][k+1]);else E(sg*(zc+th+1.4),o[1]+.8,p,.7,.7,.7,['#e85a6a','#f0d060','#c06ae0'][k+1])}}}}
  return M};
 // the door: a heavy planked leaf with iron straps, hinged at one side, swinging inwards
 const doorLeaf=()=>{const {M,B,E}=yUp();B(7,11.5,0,7,11.5,.7,'#5a3418');for(const x of [3,7,11])B(x,11.5,.75,.18,11.3,.1,'#3a2210');for(const y of [4,12,19])B(6,y,.85,6,.45,.12,'#2a2a2e');E(12,11,1.2,.6,.6,.6,'#c8a040');return M};
 // ---------- roofs: deep thatch, rows of red clay tiles, or grey slate; gable ends; a chimney with smoke ----------
 const roofModel=b=>{const {M,B,E,PS,F}=yUp();const R=b.R,alongX=R.W>=R.D,L=(alongX?R.W:R.D)/2+3,S0=(alongX?R.D:R.W)/2+3.5,H=b.H,rise=Math.min(30,S0*.95);
  const P=(u,v,y)=>alongX?[u,y,v]:[v,y,u];const kind=b.roof;
  const rows=kind==='thatch'?5:kind==='tile'?9:8;
  for(const sd of [1,-1])for(let r=0;r<rows;r++){const t0=r/rows,t1=(r+1)/rows+.05,v0=sd*S0*(1-t0),v1=sd*S0*(1-t1),y0=H-1+rise*t0,y1=H-1+rise*t1,lift=kind==='thatch'?1.6:.5;
   const col=kind==='thatch'?['#a88446','#b48e4c','#9c7a40','#b8924e','#a2803f'][r%5]:kind==='tile'?(r%2?'#8a3a28':'#9a442e'):(r%2?'#4e5660':'#58606a');
   PS([P(-L,v0,y0+lift),P(L,v0,y0+lift),P(L,v1,y1+lift*.6),P(-L,v1,y1+lift*.6)],kind==='thatch'?2.4:.9,col);
   if(kind!=='thatch'){const n=Math.round(2*L/(kind==='tile'?3:4));for(let k=0;k<=n;k++){const u=-L+2*L*k/n+(r%2?1.2:0);if(u>L)continue;F(P(u,v0,y0+lift+.5),P(u,v1,y1+lift*.6+.5),.12,.12,kind==='tile'?'#6a2a1c':'#3a4048')}}}
  // eaves: the thick cut edge of the thatch, or a fascia board
  for(const sd of [1,-1]){if(kind==='thatch')F(P(-L,sd*S0,H+.4),P(L,sd*S0,H+.4),2.4,2.4,'#7a5c2c');else F(P(-L,sd*S0,H),P(L,sd*S0,H),.8,.8,TB)}
  // the ridge
  F(P(-L-.5,0,H-1+rise+1.8),P(L+.5,0,H-1+rise+1.8),kind==='thatch'?2.6:1.3,kind==='thatch'?2.6:1.3,kind==='thatch'?'#8a6a34':kind==='tile'?'#6a2a1c':'#3a4048');
  if(kind==='thatch')for(let u=-L+3;u<L;u+=5){for(const sd of [1,-1])F(P(u,sd*2.5,H-1+rise-1),P(u+2.5,sd*2.5,H-1+rise-1),.4,.4,'#5a4220')}
  // gable ends: plaster and timber triangles under the roof
  const pl=b.k==='chapel'||b.k==='forge'?'#a8a090':PL[b.w];for(const se of [1,-1]){const u=se*(L-3.2);PS([P(u,S0-3.5,H),P(u,-S0+3.5,H),P(u,0,H-1+rise)],.8,pl);F(P(u+se*.5,0,H),P(u+se*.5,0,H-1+rise),.5,.5,TB);F(P(u+se*.5,-(S0-3.5)*.55,H),P(u+se*.5,0,H-1+rise),.4,.4,TB);F(P(u+se*.5,(S0-3.5)*.55,H),P(u+se*.5,0,H-1+rise),.4,.4,TB)}
  if(b.k==='chapel'){const sx=-R.W/2+10;B(sx,H+rise+6,0,5.5,rise*.5+8,5.5,'#a8a090');F([sx,H+rise+18,0],[sx,H+rise+40,0],6.5,.3,'#4e5660');B(sx,H+rise+9,5.6,1.6,3.5,.3,'#1a1410');E(sx,H+rise+44,0,1,1,1,'#d8b050')}
  return M};
 const chimModel=(b)=>{const {M,B,E}=yUp();const top=b.H+Math.min(30,(Math.min(b.R.W,b.R.D)/2+3.5)*.95)+7;B(0,top/2,0,3.4,top/2,3.4,b.w==='poor'?'#6a5a4a':'#7a6a5a');B(0,top+.6,0,4,.6,4,'#5a4a3e');for(let y=4;y<top;y+=4)B(0,y,3.45,3.42,.18,.05,'#4a3e34');E(0,top+.8,0,2,.4,2,'#100806');return M};
 S.hbChimTop=b=>b.H+Math.min(30,(Math.min(b.R.W,b.R.D)/2+3.5)*.95)+8;
 // ---------- signs with real lettering: a small blocky font built from little raised blocks ----------
 const HBFONT={A:'010101111101101',B:'110101110101110',C:'011100100100011',D:'110101101101110',E:'111100110100111',F:'111100110100100',G:'011100101101011',H:'101101111101101',I:'111010010010111',J:'001001001101010',K:'101101110101101',L:'100100100100111',M:'101111111101101',N:'110101101101101',O:'010101101101010',P:'110101110100100',Q:'010101101110011',R:'110101110101101',S:'011100010001110',T:'111010010010010',U:'101101101101111',V:'101101101101010',W:'101101111111101',X:'101101010101101',Y:'101101010010010',Z:'111001010100111',"'":'010010000000000',' ':'000000000000000'};
 const textBlocks=(B,lines,cx,cy,z,px,col,dir)=>{lines.forEach((ln,li)=>{const w=ln.length*4-1;for(let i=0;i<ln.length;i++){const g=HBFONT[ln[i]]||HBFONT[' '];for(let r=0;r<5;r++)for(let c=0;c<3;c++){if(g[r*3+c]!=='1')continue;const x=cx+dir*((i*4+c)-w/2+.5)*px,y=cy-((li*6+r)-(lines.length*6-1)/2)*px;B(x,y,z,px*.5,px*.5,.18,col)}}})};
 const hbSignModel=(lines,emb)=>{const {M,B,E,F}=yUp();F([0,30,-.5],[0,30,10.5],.55,.55,'#2a2a2e');F([0,30,8],[0,26,10.5],.3,.3,'#2a2a2e');for(const x of [-6,6])F([x*.7,30,10],[x*.85,27,10],.12,.12,'#2a2a2e');
  B(0,22,10,8.6,4.6,.55,'#3a2414');B(0,22,10,9,5,.35,'#c8a040');B(0,22,10,8.3,4.3,.62,'#2a1a0e');
  for(const sd of [1,-1])textBlocks(B,lines,0,23.2,10+sd*.72,.42,'#f0d070',-sd);
  if(emb==='lantern')for(const sd of [1,-1]){const z=10+sd*.8;B(0,19.6,z,.9,1.1,.1,'#f0d070');B(0,20.9,z,.5,.25,.1,'#f0d070');E(0,19.5,z,.5,.6,.12,'#ffb040',1)}
  return M};
 // ---------- furnishing that is not in the old set: food, candles, rugs, wall hangings, paintings, chests, straw beds, cobwebs, a loom ----------
 const decoModel=k=>{const {M,B,E,F}=yUp();
  if(k==='food'){E(0,12.2,0,3,.35,3,'#d8d0c0');E(-1,13,0,1.6,.9,1.1,'#b07a3a');E(1.3,12.9,.6,1,.7,1,'#e8c050');E(.4,12.8,-1.2,.9,.6,.9,'#a02a2a');F([-3.5,12,1.5],[-3.5,14.6,1.5],.9,.8,'#8a8a90')}
  else if(k==='mug'){F([-1.5,12,0],[-1.5,14.4,0],.9,.8,'#8a8a90');F([1.5,12,1],[1.5,14.2,1],.9,.8,'#7a5430');E(0,12.2,-2,1.8,.3,1.4,'#d8d0c0')}
  else if(k==='candle'){F([0,12,0],[0,15.5,0],.45,.4,'#ece4cc');E(0,16.2,0,.4,.8,.4,'#ffd070',1);E(0,16,0,.9,1.3,.9,'#ff9a30',1)}
  else if(k==='candelabra'){F([0,0,0],[0,16,0],.7,.4,'#b8963a');for(const x of [-3,0,3]){F([x,16,0],[x,19,0],.35,.35,'#ece4cc');E(x,19.8,0,.4,.8,.4,'#ffd070',1)}F([-3,16,0],[3,16,0],.35,.35,'#b8963a')}
  else if(k==='rug'){B(0,.25,0,10,.12,7,'#6a2a2a');B(0,.3,0,8.6,.12,5.6,'#8a4a2a');B(0,.35,0,5,.12,2.8,'#c89a4a')}
  else if(k==='rugbig'){B(0,.25,0,14,.12,24,'#6a1a2a');B(0,.3,0,12.4,.12,22.4,'#8a2a3a');B(0,.35,0,4,.12,16,'#c8a040')}
  else if(k==='tapestry'){F([-9,27,0],[9,27,0],.4,.4,'#5a3a1e');B(0,17,.4,8.5,9.5,.3,'#5a1a2a');B(0,17,.75,7,8,.1,'#7a2a3a');E(0,18,.9,3,3.4,.1,'#c8a040');for(let x=-7;x<=7;x+=2)B(x,7.2,.5,.4,.6,.2,'#c8a040')}
  else if(k==='painting'){B(0,17,.4,5,4,.3,'#b8963a');B(0,17,.75,4.2,3.2,.1,['#3a5a7a','#5a6a3a','#7a4a3a'][0]);E(-1,16,.9,1.8,1.2,.1,'#3a6a3a');E(1.6,18.4,.9,1,1,.1,'#e8c070')}
  else if(k==='antlers'){B(0,19,.4,2,1.6,.4,'#5a3a1e');for(const sx of [-1,1]){F([sx,20,1],[sx*5,24,2],.4,.25,'#d8c8a8');F([sx*3,22,1.5],[sx*3.5,25,2],.3,.2,'#d8c8a8')}}
  else if(k==='chest'){B(0,4,0,7,4,4.5,'#6a3a1e');E(0,8,0,7,2.2,4.5,'#7a4a24');for(const x of [-5,0,5])B(x,5,4.6,.4,4.5,.15,'#b8963a');B(0,6,4.8,.9,1,.2,'#d8b050')}
  else if(k==='strawbed'){B(0,1.6,0,7,1.6,11,'#c8a858');for(let i=0;i<6;i++)E(-4+i*1.7,3.2,-6+i*2.4,2.4,.8,1.6,'#b8984a');B(1,3.4,2,6,.5,7,'#6a5a4a')}
  else if(k==='cobweb'){for(let i=0;i<5;i++)F([0,26,0],[Math.cos(i*.4)*6,26-Math.sin(i*.4)*6,0],.08,.08,'#d8d8d8');for(const r of [2.5,4.5])for(let i=0;i<4;i++)F([Math.cos(i*.4)*r,26-Math.sin(i*.4)*r,0],[Math.cos((i+1)*.4)*r,26-Math.sin((i+1)*.4)*r,0],.06,.06,'#d0d0d0')}
  else if(k==='loom'){for(const x of [-7,7])F([x,0,0],[x,20,0],.7,.7,'#6a4626');F([-7,19,0],[7,19,0],.6,.6,'#6a4626');F([-7,6,0],[7,6,0],.6,.6,'#6a4626');B(0,12.5,0,6.4,6,.15,'#a04a3a');for(let x=-6;x<=6;x+=1.5)B(x,12.5,.2,.08,6,.05,'#e0d0b0')}
  return M};
 const KD=new Set(['food','mug','candle','candelabra','rug','rugbig','tapestry','painting','antlers','chest','strawbed','cobweb','loom']);
 const FCOL={table:9,bar:[[-6,0],[-3,0],[0,0],[3,0],[6,0]],barrel:5,crate:6,hearth:9,bed:9,strawbed:9,shelf:6,desk:8,altar:10,pew:[[-1.5,0],[0,0],[1.5,0]],forgeH:11,anvil:6,rack:5,chest:6,loom:6};
 // world position of a furnishing (building-local tile units, from the top-left corner of the footprint)
 const fPos=(b,f)=>[b.R.X0+f[1]*T,b.R.Y0+f[2]*T];
 S.hbCols=()=>{for(const b of HBL)for(const f of b.furn){const r=FCOL[f[0]];if(!r)continue;const [X,Y]=fPos(b,f),fc=f[3];if(Array.isArray(r)){const hz=!fc||fc[0]===0;for(const [a] of r)addCol(X+(hz?a*T*.6:0),Y+(hz?0:a*T*.6),f[0]==='bar'?6:5)}else addCol(X,Y,r)}};
 // doors swing open as someone comes near
 S.hbDoorA={};
 S.hbTick=()=>{if(S.map!=='village')return;for(const b of HBL){const [s,at]=b.door,R=b.R,dx=s==='N'||s==='S'?at*T+8:s==='W'?R.X0:R.X1,dy=s==='N'?R.Y0:s==='S'?R.Y1:at*T+8;
  const near=!S.hbLocked(b)&&(players.some(p=>p.alive&&Math.hypot(p.x-dx,p.y-dy)<26)||S.npcs.some(n=>!n.hidden&&Math.hypot(n.x-dx,n.y-dy)<22));const a=S.hbDoorA[b.id]||0,t=near?1.6:0;S.hbDoorA[b.id]=a+(t-a)*.12;
  if(near&&a<.05&&t>0)try{tone(140,.18,'sawtooth',.012,90)}catch(e){}}
  // where the leader is: the roof lifts and the room darkens to its own light
  const L=lead();S.inB=L?S.hbAt(L.x,L.y):null};
 // ---------- drawing it all in 3D ----------
 // a ceiling: planks under the floor above, crossed by beams
 const hbCeiling=b=>{const {M,B}=yUp(),R=b.R,hx=R.W/2,hz=R.D/2,y=(b.tall?b.H:SHH)-.4,alongX=R.W>=R.D;
  B(0,y,0,hx,.4,hz,'#4a3422');const n=Math.max(2,Math.round((alongX?R.W:R.D)/T));
  for(let i=0;i<=n;i++){const u=-(alongX?hx:hz)+i*(alongX?R.W:R.D)/n;if(alongX)B(u,y-1.2,0,.9,1,hz,'#2e2012');else B(0,y-1.2,u,hx,1,.9,'#2e2012')}return M};
 const camSide=(b,side)=>{const e=V3.eye;if(!e)return false;const R=b.R;return side==='N'?e[2]<R.Y0:side==='S'?e[2]>R.Y1:side==='W'?e[0]<R.X0:e[0]>R.X1};
 // a building's walls and roof take their light from just outside the wall, not from the dark middle of the building
 // (the engine lights a whole model by one point, and for a house that point was indoors, so houses came out black at night)
 const hbLit=(R,side)=>side==='N'?{lx:R.cx,lz:R.Y0-10}:side==='S'?{lx:R.cx,lz:R.Y1+10}:side==='E'?{lx:R.X1+10,lz:R.cy}:{lx:R.X0-10,lz:R.cy};
 S.hbModels=(add,inR)=>{if(S.map!=='village')return;for(const b of HBL){const R=b.R;if(!inR(R.cx,R.cy,Math.max(R.W,R.D)/2+60))continue;const inside=S.inB===b;
  // the camera itself in the room (a low, close camera): whole walls and a ceiling, as a real room; the cutaway is only for a camera outside looking in
  const ceil=b.tall?b.H:SHH,e=V3.eye,eyeIn=inside&&e&&e[0]>R.X0+1&&e[0]<R.X1-1&&e[2]>R.Y0+1&&e[2]<R.Y1-1&&e[1]<ceil-1;
  if(eyeIn)add('hbceil:'+b.id+'h',()=>hbCeiling(b),R.cx,R.cy,{f:[0,1],noGh:1,noShadow:1});
  for(const side of ['N','S','E','W'])for(let s=0;s<(b.tall?1:b.st);s++){if(inside&&s>0)continue;const cut=inside&&!eyeIn&&camSide(b,side);add('hbw:'+b.id+side+s+(cut?'c':'')+'h',()=>hbWallModel(b,side,s,cut),R.cx,R.cy,Object.assign({f:[0,1],noGh:1},inside?{}:hbLit(R,side)))}
  if(!inside){add('hbr:'+b.id+'h',()=>roofModel(b),R.cx,R.cy,Object.assign({f:[0,1],noGh:1},hbLit(R,'S')))}
  if(b.chim&&!inside){const X=R.X0+b.chim[0]*T,Y=R.Y0+b.chim[1]*T;add('hbc:'+b.id+'h',()=>chimModel(b),X,Y,{f:[0,1],noGh:1})}
  // the door leaf, hinged at one side of the opening, swinging inwards
  // the door leaf: a model's +x runs along (fy,-fx) of its facing, so each side's hinge and inward swing is set from that
  {const [s,at]=b.door,a=(S.hbDoorA[b.id]||0),c=Math.cos(a),n=Math.sin(a);let hx,hy,f;
   if(s==='S'){hx=at*T+1;hy=R.Y1-2;f=[n,c]}else if(s==='N'){hx=at*T+15;hy=R.Y0+2;f=[-n,-c]}else if(s==='E'){hx=R.X1-2;hy=at*T+1;f=[-c,-n]}else{hx=R.X0+2;hy=at*T+15;f=[c,n]}
   add('hbdoorh',doorLeaf,hx,hy,{f,noGh:1})}
  if(b.id==='inn')add('hbsign:innh',()=>hbSignModel(['THE','LANTERN INN'],'lantern'),R.X0+(b.door[1]-b.r[0]+2.6)*T,R.Y1,{f:[0,1],noGh:1});
  if(b.id==='forge')add('hbsign:forgeh',()=>hbSignModel(['SMITHY'],null),R.X0+4.6*T,R.Y1,{f:[0,1],noGh:1});
  // the floor: boards for most, beaten earth strewn with rushes for the poorest
  add('hbf:'+b.id+'h',()=>{const {M,B}=yUp(),hx=R.W/2-3,hz=R.D/2-3;if(b.w==='poor'){B(0,.2,0,hx,.2,hz,'#5a4a34');for(let i=0;i<18;i++){const x=((i*37+b.r[0]*11)%100)/100*2*hx-hx,z=((i*53+b.r[1]*7)%100)/100*2*hz-hz;B(x,.45,z,2.4,.08,.5,'#a89050')}}else{const n=Math.ceil(2*hx/3.2);for(let i=0;i<n;i++)B(-hx+(i+.5)*2*hx/n,.25,0,hx/n-.12,.25,hz,i%2?'#6a4a2c':'#5e4228')}return M},R.cx,R.cy,{f:[0,1],noGh:1});
  for(const f of b.furn){const [X,Y]=fPos(b,f);if(!inR(X,Y,40))continue;const k=f[0]==='rug'&&f[4]?'rugbig':f[0];add((KD.has(k)?'hbk:':'fn')+k+'f',KD.has(k)?()=>decoModel(k):()=>furnModel(k),X,Y,{f:f[3]||[0,1],noGh:1})}}};
 // ---------- light inside: dimmer rooms lit by their own hearths and candles, light from the windows ----------
 S.hbLights=()=>{const o=[];const bg=S.beaconGround&&S.beaconGround();if(bg)o.push(bg);if(S.map!=='village'||!S.inB)return o;for(const b of HBL){if(S.inB!==b)continue;for(const l of b.lights||[]){const fl=Math.sin(frame*.23+l[0]*7)*2+Math.sin(frame*.61+l[1]*5)*1.2;o.push([b.R.X0+l[0]*T,b.R.Y0+l[1]*T,l[2]+fl,1,l[3]])}}return o};
 S.hbAmb=()=>S.inB?Math.min(.9,ambientBase()+.22):null;
 // ---------- the flat view: floors, walls with door and window gaps, furniture from above; roofs over all but the building you are in ----------
 S.hbPaint=g=>{if(S.map!=='village')return;for(const b of HBL){const R=b.R;
   if(b.w==='poor'){g.fillStyle='#4a3c2a';g.fillRect(R.X0,R.Y0,R.W,R.D);g.fillStyle='rgba(180,150,80,.5)';for(let i=0;i<30;i++){const x=R.X0+4+((i*37+b.r[0]*11)%100)/100*(R.W-8),y=R.Y0+4+((i*53+b.r[1]*7)%100)/100*(R.D-8);g.fillRect(x,y,4,1)}}
   else{for(let x=R.X0;x<R.X1;x+=4){g.fillStyle=((x/4)|0)%2?'#5e4228':'#6a4a2c';g.fillRect(x,R.Y0,4,R.D)}g.fillStyle='rgba(0,0,0,.25)';for(let y=R.Y0+8;y<R.Y1;y+=24)for(let x=R.X0;x<R.X1;x+=8)g.fillRect(x+((y/24)|0)%2*4,y,.6,8)}
   for(const f of b.furn){const [X,Y]=fPos(b,f);paintFurn(g,f[0],X,Y,f[3],f[4])}
   // walls: dark timber outline with plaster inside, gaps for the door, glass marks for windows
   g.fillStyle='#2a1a0c';for(const w of hbWalls){const c=(w[0]+w[2])/2,d=(w[1]+w[3])/2;if(c<R.X0-1||c>R.X1+1||d<R.Y0-1||d>R.Y1+1)continue;g.fillRect(w[0],w[1],w[2]-w[0],w[3]-w[1])}
   g.fillStyle=b.k==='chapel'||b.k==='forge'?'#a8a090':PL[b.w];for(const w of hbWalls){const c=(w[0]+w[2])/2,d=(w[1]+w[3])/2;if(c<R.X0-1||c>R.X1+1||d<R.Y0-1||d>R.Y1+1)continue;g.fillRect(w[0]+.8,w[1]+.8,w[2]-w[0]-1.6,w[3]-w[1]-1.6)}
   for(const side of ['N','S','E','W'])for(const i of winsOf(b,side)){const hz=side==='N'||side==='S',p=(hz?R.X0:R.Y0)+i*T,q=side==='N'?R.Y0:side==='S'?R.Y1-WT:side==='W'?R.X0:R.X1-WT;g.fillStyle=b.tall?'#6a8acf':'#9ab8c8';if(hz)g.fillRect(p-4,q+1,8,WT-2);else g.fillRect(q+1,p-4,WT-2,8);g.fillStyle='#26262c';if(hz)for(let k=-3;k<=3;k+=2)g.fillRect(p+k,q+1,.5,WT-2);else for(let k=-3;k<=3;k+=2)g.fillRect(q+1,p+k,WT-2,.5)}
   {const [s,at]=b.door;g.fillStyle='#7a4a24';if(s==='S')g.fillRect(at*T+1,R.Y1-1.5,14,1.5);else if(s==='N')g.fillRect(at*T+1,R.Y0,14,1.5);else if(s==='E')g.fillRect(R.X1-1.5,at*T+1,1.5,14);else g.fillRect(R.X0,at*T+1,1.5,14)}}};
 const HBFC={table:['#7a5430',18,12],stool:['#6a4626',5,5],bar:['#5a3a1e',60,8],barrel:['#6a4626',10,10],crate:['#8a6a3a',12,12],hearth:['#6a6258',24,8],bed:['#7a2a2a',14,22],strawbed:['#c8a858',14,22],shelf:['#5a3a1e',20,6],desk:['#7a5430',12,20],pew:['#7a5430',44,7],altar:['#d8d0c0',24,10],forgeH:['#a04a24',24,18],anvil:['#4a4a50',14,6],rack:['#6a4626',20,2],chest:['#6a3a1e',14,9],loom:['#6a4626',14,3],tapestry:['#7a2a3a',17,1.6],painting:['#b8963a',10,1.4],antlers:['#d8c8a8',8,1.4]};
 const paintFurn=(g,k,X,Y,fc,big)=>{if(k==='rug'){const w=big?28:20,d=big?48:14,rot=fc&&fc[0]!==0;const W=rot?d:w,D=rot?w:d;g.fillStyle='#6a1a2a';g.fillRect(X-W/2,Y-D/2,W,D);g.fillStyle='#8a2a3a';g.fillRect(X-W/2+1.5,Y-D/2+1.5,W-3,D-3);g.fillStyle='#c8a040';g.fillRect(X-W/6,Y-D/3,W/3,D*2/3);return}
  if(k==='food'||k==='mug'){g.fillStyle='#d8d0c0';g.beginPath();g.arc(X,Y,2.6,0,7);g.fill();g.fillStyle='#b07a3a';g.fillRect(X-1.6,Y-1,2,1.6);g.fillStyle='#a02a2a';g.fillRect(X+.4,Y,1.2,1.2);return}
  if(k==='candle'||k==='candelabra'){g.fillStyle='#ffd070';g.beginPath();g.arc(X,Y,1.3,0,7);g.fill();g.fillStyle='rgba(255,200,100,.25)';g.beginPath();g.arc(X,Y,4,0,7);g.fill();return}
  if(k==='cobweb'){g.strokeStyle='rgba(220,220,220,.5)';g.lineWidth=.4;for(let i=0;i<4;i++){g.beginPath();g.moveTo(X,Y);g.lineTo(X+Math.cos(i*.5)*6*(X%2?1:-1),Y+Math.sin(i*.5)*6);g.stroke()}return}
  const c=HBFC[k];if(!c)return;const rot=fc&&fc[0]!==0,w=rot?c[2]:c[1],d=rot?c[1]:c[2];g.fillStyle='rgba(0,0,0,.4)';g.fillRect(X-w/2+1,Y-d/2+1.5,w,d);g.fillStyle='#1a0e06';g.fillRect(X-w/2-.6,Y-d/2-.6,w+1.2,d+1.2);g.fillStyle=c[0];g.fillRect(X-w/2,Y-d/2,w,d);
  if(k==='bed'||k==='strawbed'){g.fillStyle=k==='bed'?'#e8e0d0':'#a88848';if(rot)g.fillRect(X-w/2+2,Y-d/2+2,4,d-4);else g.fillRect(X-w/2+2,Y-d/2+2,w-4,4)}
  if(k==='hearth'||k==='forgeH'){g.fillStyle='#ff7a28';g.fillRect(X-4,Y-1,8,4);g.fillStyle='#ffd070';g.fillRect(X-2,Y,4,2)}
  if(k==='table'){g.fillStyle='rgba(255,255,255,.08)';g.fillRect(X-w/2+1,Y-d/2+1,w-2,2)}if(k==='barrel'){g.fillStyle='#2a2a2a';g.fillRect(X-w/2,Y-.5,w,1)}if(k==='crate'){g.strokeStyle='#4a3018';g.lineWidth=.8;g.beginPath();g.moveTo(X-w/2,Y-d/2);g.lineTo(X+w/2,Y+d/2);g.moveTo(X+w/2,Y-d/2);g.lineTo(X-w/2,Y+d/2);g.stroke()}
  if(k==='chest'){g.fillStyle='#d8b050';g.fillRect(X-1,Y-1,2,2)}if(k==='altar'){g.fillStyle='#8a1a2a';g.fillRect(X-w/2+2,Y-1,w-4,2)}};
 // roofs in the flat view: thatch, tiles or slate over every building except the one you are in (drawn above the heroes)
 // a doorway seen from above in the flat view: a stone step, a dark wooden door, warm light inside (so entrances are easy to find)
 const door2D=(c,b,cx,cy)=>{const R=b.R,[ds,d0,d1]=doorSpan(b),m=(d0+d1)/2,lit=S.hbLocked&&S.hbLocked(b)?'#7a5a3a':'#ffcf70';let x,y,w,h,sx,sy,sw,sh;
  if(ds==='S'){x=m-7;y=R.Y1-3;w=14;h=6;sx=m-9;sy=R.Y1+3;sw=18;sh=4}else if(ds==='N'){x=m-7;y=R.Y0-3;w=14;h=6;sx=m-9;sy=R.Y0-7;sw=18;sh=4}else if(ds==='W'){x=R.X0-3;y=m-7;w=6;h=14;sx=R.X0-7;sy=m-9;sw=4;sh=18}else{x=R.X1-3;y=m-7;w=6;h=14;sx=R.X1+3;sy=m-9;sw=4;sh=18}
  c.fillStyle='#8a8272';c.fillRect(sx-cx,sy-cy,sw,sh);c.fillStyle='#2a1a0c';c.fillRect(x-cx-1,y-cy-1,w+2,h+2);c.fillStyle='#5a3418';c.fillRect(x-cx,y-cy,w,h);
  c.fillStyle=lit;if(ds==='S'||ds==='N')c.fillRect(x-cx+2,y-cy+(ds==='S'?0:h-2),w-4,2);else c.fillRect(x-cx+(ds==='E'?0:w-2),y-cy+2,2,h-4)};
 S.door2DTower=(c,cx,cy)=>{if(!S.on||S.map!=='village'||V3.on)return;const p=S.BLD.tower.p,x=p[0]-cx,y=p[1]-cy;c.fillStyle='#8a8272';c.fillRect(x-9,y+1,18,4);c.fillStyle='#2a1a0c';c.fillRect(x-8,y-6,16,8);c.fillStyle='#5a3418';c.fillRect(x-7,y-5,14,6);c.fillStyle='#ffcf70';c.fillRect(x-5,y-5,10,2)};
 S.hbRoofs2D=(c,cx,cy)=>{if(!S.on||S.map!=='village'||V3.on)return;for(const b of HBL){if(S.inB===b)continue;const R=b.R,x=R.X0-cx-2,y=R.Y0-cy-2,W=R.W+4,D=R.D+4,alongX=R.W>=R.D;
   const col=b.roof==='thatch'?['#a88446','#8a6a34','#c8a060']:b.roof==='tile'?['#8a3a28','#6a2a1c','#b05a40']:['#4e5660','#3a4048','#6a7480'];
   c.fillStyle='rgba(0,0,0,.35)';c.fillRect(x+3,y+4,W,D);c.fillStyle=col[0];c.fillRect(x,y,W,D);
   c.fillStyle=col[1];if(alongX){for(let k=y+3;k<y+D;k+=b.roof==='thatch'?5:3)c.fillRect(x,k,W,.8);c.fillRect(x,y+D/2-1.2,W,2.4)}else{for(let k=x+3;k<x+W;k+=b.roof==='thatch'?5:3)c.fillRect(k,y,.8,D);c.fillRect(x+W/2-1.2,y,2.4,D)}
   c.fillStyle=col[2];if(alongX)c.fillRect(x,y,W,D/2-1.2);else c.fillRect(x,y,W/2-1.2,D);c.globalAlpha=.85;c.fillStyle=col[0];if(alongX)c.fillRect(x,y+1.5,W,D/2-3);else c.fillRect(x+1.5,y,W/2-3,D);c.globalAlpha=1;
   if(b.roof==='tile'||b.roof==='slate'){c.fillStyle=col[1];if(alongX)for(let r=y;r<y+D;r+=3)for(let q=x+((r/3)|0)%2*2;q<x+W;q+=4)c.fillRect(q,r,.6,3);else for(let r=x;r<x+W;r+=3)for(let q=y+((r/3)|0)%2*2;q<y+D;q+=4)c.fillRect(r,q,3,.6)}
   if(b.chim){const X=R.X0+b.chim[0]*T-cx,Y=R.Y0+b.chim[1]*T-cy;c.fillStyle='#5a4a3e';c.fillRect(X-4,Y-4,8,8);c.fillStyle='#100806';c.fillRect(X-2,Y-2,4,4)}
   if(b.k==='chapel'){const X=R.X0+10-cx,Y=R.cy-cy;c.fillStyle='#8a8478';c.fillRect(X-6,Y-6,12,12);c.fillStyle='#d8b050';c.fillRect(X-1,Y-4,2,8);c.fillRect(X-3,Y-2,6,2)}
   door2D(c,b,cx,cy);c.fillStyle='rgba(0,0,0,.5)';c.font='bold 6px monospace';c.textAlign='center';if(b.id==='inn'){c.fillStyle='#3a2414';c.fillRect(R.X0+(b.door[1]-b.r[0]+2.6)*T-cx-9,R.Y1-cy+1,18,6);c.fillStyle='#f0d070';c.fillText('INN',R.X0+(b.door[1]-b.r[0]+2.6)*T-cx,R.Y1-cy+6)}}if(S.door2DTower)S.door2DTower(c,cx,cy)};
 // ---------- things to do inside ----------
 S.hbUse=()=>{if(S.map!=='village')return null;const L=lead(),b=S.inB;if(!b||!L)return null;const near=(x,y,r)=>Math.hypot(L.x-x,L.y-y)<r;
  if(b.id==='chapel'){const [X,Y]=fPos(b,['',4.5,.95]);if(near(X,Y+12,30))return{label:'Pray at the altar',go:()=>{if(S.prayed)return S.tip('You have already prayed. Come back another time.');S.prayed=1;for(const p of players)if(p.alive)p.hp=Math.max(p.hp,800);jingle(['C5','E5','G5','C6'],.1,1,1.6);S.say([{who:'Narrator',text:'A warm stillness settles over the four of you. Wounds close and tired arms feel strong again.'}])}}}
  if(b.id==='forge'){const [X,Y]=fPos(b,['',3.1,2.7]);if(near(X,Y,26))return{label:"Look at Brann's anvil",go:()=>S.say([{who:'Korrin',text:'Good iron, well hammered. Brann knows his trade.'},{who:'Narrator',text:'Notches in the anvil count the swords made for the Watch. The newest ones are deep and hurried.'}])}}
  if(b.id==='merch'){const [X,Y]=fPos(b,['',3.6,1.4]);if(near(X,Y,24))return{label:'Read the open ledger',go:()=>S.say([{who:'Narrator',text:'A merchant\'s ledger. Wool to Goldfield, salt from the coast... and, in the margin, a worried hand: "No carts on the north road since the lights went out."'}])}}
  if(b.secret&&!S.flags[b.secret.flag]){const [X,Y]=fPos(b,['',...b.secret.at]);if(near(X,Y,20))return{label:b.secret.label,go:()=>{S.flags[b.secret.flag]=1;const t=idx(Math.floor(X/T),Math.floor(Y/T));items.set(t,b.secret.give);puff(X,Y,'#d8b050',8);try{jingle(['E5','G5','C6'],.08,1,1.2)}catch(e){}S.say([{who:'Narrator',text:b.secret.say}])}}}
  return null};
 S.hbItems=()=>{if(S.flags.hbItems)return;S.flags.hbItems=1;for(const b of HBL)for(const [x,y,k] of b.items||[]){const t=idx(Math.floor(b.R.X0/T+x),Math.floor(b.R.Y0/T+y));items.set(t,k)}};
 // ================= distant trees: every tree in view is always there =================
 // Out to the edge of the land you can see, each region carries one cheap "tree crowd": a simple cone for a pine, a rounded double cone
 // for a broadleaf (neighbouring trees merged into one when far away), in the same places and colours as the real trees and fogged like the
 // ground. Nearer than a few hundred units the real trees take over, blended across a band of distance rather than switched.
 const FT_R0=300,FT_R1=390;
 const ftCut=(rx,ry,x,y)=>!!(S.flags.cut&&S.flags.cut[(rx*MW+x)+','+(ry*MH+y)]);
 const ftList=(rx,ry,V)=>{const o=[],tl=V.tl,B=V.B,fT=V.fT,lv=V.lv;if(!tl||!B)return o;
  const lowAt=(x,y)=>{let m=lv[x+y*MW];for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const xx=x+a,yy=y+b;if(xx>=0&&yy>=0&&xx<MW&&yy<MH)m=Math.min(m,lv[xx+yy*MW])}return m};
  for(let t=0;t<MW*MH;t++){const x=t%MW,y=t/MW|0,z=lv?lowAt(x,y)*16:0;
   if(fT&&fT[t]){if(h32(x,y,12)>.5||ftCut(rx,ry,x,y))continue;const v=(h32(x,y,16)*3|0),sc=.9+h32(x,y,15)*.55;o.push([x*T+8+(h32(x,y,13)-.5)*7,y*T+8+(h32(x,y,14)-.5)*7,z,v===0?0:1,sc,v===2?'#24421f':v===0?'#18321d':'#1e381b']);continue}
   if(tl[t]!==0)continue;const b=B[t];if(b!=='woods'&&b!=='meadow'&&b!=='hamlet'&&b!=='hill')continue;const h=h32(x+rx*48,y+ry*40,3),cop=vn((x+rx*48)*.09,(y+ry*40)*.09);
   if((b==='woods'&&h<.16)||(b==='meadow'&&h<(cop>.66?.16:.014))||(b==='hamlet'&&h<.02)||(b==='hill'&&h<.02)){if(ftCut(rx,ry,x,y))continue;const v=h32(x,y,1),sc=.85+h32(x,y,4)*.35;o.push([x*T+8,y*T+8,z,v<.45?0:1,sc*(v<.45?1.05:1.15),v<.45?'#1a3420':v<.8?'#23441f':'#3a5a24'])}}
  return o};
 // build a crowd mesh for one chunk of trees; cell>1 merges neighbouring trees into one shape (for far regions)
 const ftMesh=(list,cell,trunks)=>{const {M}=mkModel();let L=list;
  if(cell>1){const g=new Map();for(const q of list){const k=((q[0]/(T*cell))|0)+','+((q[1]/(T*cell))|0);let c=g.get(k);if(!c){c={x:0,y:0,z:1e9,n:0,p:0,sc:0,col:q[5]};g.set(k,c)}c.x+=q[0];c.y+=q[1];c.z=Math.min(c.z,q[2]);c.n++;c.p+=q[3]===0?1:0;c.sc=Math.max(c.sc,q[4])}
   L=[...g.values()].map(c=>[c.x/c.n,c.y/c.n,c.z,c.p*2>=c.n?0:1,c.sc*(1+.28*Math.min(4,c.n-1)),c.col])}
  for(const [x,y,z,k,sc,col] of L){const g=z-6;if(k===0){const h=58*sc,r=12*sc;M.push(partF([x,y,trunks?z+h*.12:g],[x,y,z+h],r*1.05,r*.06,col));if(trunks)M.push(partF([x,y,g],[x,y,z+h*.14],r*.16,r*.13,'#3e2a18'))}
   else{const h=48*sc,r=13*sc;M.push(partF([x,y,trunks?z+h*.28:g],[x,y,z+h*.62],r*.6,r,col));M.push(partF([x,y,z+h*.62],[x,y,z+h],r,r*.28,col));if(trunks)M.push(partF([x,y,g],[x,y,z+h*.3],r*.17,r*.12,'#3e2a18'))}}
  return M};
 const FTC=new Map(),CW=12,CH=10;
 // chunks of one region: near regions in 16 pieces (so each can blend on its own), far regions as one mesh with merged trees
 const ftChunks=(rx,ry,V,near)=>{const cutN=S.flags.cut?Object.keys(S.flags.cut).length:0,key=rx+','+ry+':'+(near?1:0)+':'+cutN;let C=FTC.get(key);if(C)return C;
  const list=ftList(rx,ry,V);C=[];if(near){for(let cy=0;cy<MH/CH;cy++)for(let cx=0;cx<MW/CW;cx++){const sub=list.filter(q=>(q[0]/(T*CW)|0)===cx&&(q[1]/(T*CH)|0)===cy);if(!sub.length)continue;C.push({k:'ftn'+key+'_'+cx+'_'+cy+'f',X0:cx*CW*T,Z0:cy*CH*T,X1:(cx+1)*CW*T,Z1:(cy+1)*CH*T,make:()=>ftMesh(sub,1,true)})}}
  else if(list.length)C.push({k:'ftf'+key+'f',X0:0,Z0:0,X1:MW*T,Z1:MH*T,make:()=>ftMesh(list,3,false)});
  FTC.set(key,C);if(FTC.size>140){const f=FTC.keys().next().value;FTC.delete(f)}return C};
 S.farTrees=add=>{if(!V3.proj||!(S.map==='region'||S.map==='village')||!S.outdoor())return;const L=lead();if(!L)return;const cur=S.map==='village'?HV:S.rgn,rMax=S.gfx===0?1:S.gfx===1?3:4;
  const one=(rx,ry,V,ox,oz,ring)=>{if(!V||!V.tl)return;const near=ring<=1;for(const c of ftChunks(rx,ry,V,near)){const d=Math.hypot(Math.max(c.X0+ox-L.x,0,L.x-(c.X1+ox)),Math.max(c.Z0+oz-L.y,0,L.y-(c.Z1+oz)));if(d<FT_R0)continue;
    const a=d>=FT_R1?1:(d-FT_R0)/(FT_R1-FT_R0);if(!MESH[c.k+'~lo']){if(built>=2)continue;built++;try{g3mbuild(c.k,c.make,true)}catch(e){continue}}MESH[c.k+'~lo'].t=performance.now();add(c.k,c.make,ox,oz,{f:[0,1],noGh:1,a,noShadow:1})}};let built=0;
  if(S.map==='region'&&S.lv)one(cur[0],cur[1],{tl:tiles,B:S.rB,fT:S.forestT,lv:S.lv},0,0,0);
  for(const [dx,dy] of RING){const r=Math.max(Math.abs(dx),Math.abs(dy));if(r>rMax)continue;const nx=cur[0]+dx,ny=cur[1]+dy;if(isHV(nx,ny))continue;const V=VL.get(rk(nx,ny));if(!V||!V.ready||!G3N.get(nKey(nx,ny)))continue;one(nx,ny,V,dx*MW*T,dy*MH*T,r)}};
 S.ftR1=FT_R1;
 // ================= the fellowship: companions you lead, not players who play for you =================
 // Companions keep formation and guard your flanks, but the fighting is yours: they hit for a little over half,
 // leave the foe you are fighting to you unless told to join in, and only pick a fight with something that comes at
 // them or at you. Orders: G (or 1-4) on the keyboard, hold Talk on a controller and push a direction, or the Orders button.
 S.order={k:'follow'};S.aiDmg=.55;
 const ORDK=['follow','ring','hold','attack'],ORDN={follow:'Follow me',ring:'Defend me',hold:'Hold here',attack:'Attack my target'},ORDI={follow:'⬆',ring:'⬅',hold:'⬇',attack:'➡'};
 const BARK={follow:['On your heels.','Right behind you.','Lead on.'],ring:['Around you, now!','We have your back!','Close in and guard!'],hold:['Holding here.','Nothing gets past us.','We stand here.'],attack:['On it!','With you!','Bring it down!'],done:['It is down.','Done. Back with you.','That one is finished.']};
 const comps=()=>players.filter(p=>p.joined&&p.ai&&(p.alive||p.down));
 const pick=a=>a[(Math.random()*a.length)|0];
 const bark=k=>{const c=comps().filter(p=>p.alive);if(!c.length)return;const p=pick(c),t=pick(BARK[k]),nm=S.NAMES[p.i];S.voice(nm,t,false);S.orderMsg(nm+': '+t,HEROES[p.i].col)};
 // what you are facing: the foe in front of you, or the nearest
 const aimFoe=L=>{let best=null,bs=1e9;for(const m of mons){if(m.dead||m.inv||m.npc||(m.t&&String(m.t).startsWith('npc')))continue;const dx=m.x-L.x,dy=m.y-L.y,d=Math.hypot(dx,dy);if(d>300)continue;
   const dot=(dx*(L.fx||0)+dy*(L.fy||0))/(d||1),sc=d*(1.7-dot);if(sc<bs){bs=sc;best=m}}return best};
 S.setOrder=(k,quiet)=>{const L=lead();if(!L)return;const o={k};
  if(k==='hold'){let g=null,gd=80;for(const n of S.npcs||[]){if(!(S.npcVis?S.npcVis(n):!n.hidden))continue;const d=Math.hypot(n.x-L.x,n.y-L.y);if(d<gd){gd=d;g={x:n.x,y:n.y,nm:n.name}}}
   if(!g&&items)for(const [t,it] of items){const x=(t%MW)*T+8,y=((t/MW)|0)*T+8,d=Math.hypot(x-L.x,y-L.y);if(d<gd){gd=d;g={x,y,nm:'the '+(it==='treasure'?'treasure':it==='food'?'food':it)}}}
   o.x=g?g.x:L.x;o.y=g?g.y:L.y;o.nm=g?g.nm:null}
  if(k==='attack'){const m=aimFoe(L);if(!m){S.orderMsg('Nothing in front of you to attack.','#ffd23b');return}o.m=m;o.prev=S.order.k==='attack'?S.order.prev:S.order.k}
  S.order=o;S.orderUI();if(!quiet)bark(k)};
 // places round a point, spread all the way round it, kept off walls
 const ringPosts=(c,R,face)=>{const cs=comps().filter(p=>p.alive).sort((a,b)=>a.i-b.i),posts={},a0=Math.atan2(face[1],face[0]);
  cs.forEach((q,k)=>{for(let j=0;j<10;j++){const a=a0+Math.PI+(k-(cs.length-1)/2)*2.1+(j%2?1:-1)*Math.ceil(j/2)*.35,x=c.x+Math.cos(a)*R,y=c.y+Math.sin(a)*R;if(!boxHit(x,y,6)){posts[q.i]=[x,y];return}}posts[q.i]=[c.x,c.y]});return posts};
 S.lAtkF=-999;
 S.aiWrap=(p,f)=>{const L=lead();if(!L||!L.alive||S.dlg||S.cine||p===L)return f(p);
  let o=S.order||{k:'follow'};
  if(o.k==='attack'&&(!o.m||o.m.dead||!mons.includes(o.m))){S.order={k:o.prev||'follow'};S.orderUI();bark('done');o=S.order}
  if(L.swing||L.cd>0)S.lAtkF=frame;
  const busy=frame-S.lAtkF<90?aimFoe(L):null,melee=p.h.atk==='axe'||p.h.atk==='sword',D=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
  const G=o.k==='hold'?{x:o.x,y:o.y}:L;
  const may=m=>{if(o.k==='attack')return m===o.m||D(m,p)<26;if(m===busy&&D(m,p)>22)return false;
   if(o.k==='hold')return D(m,G)<96||D(m,p)<34;if(o.k==='ring')return D(m,L)<58||D(m,p)<32;
   return D(m,p)<(melee?44:52)||D(m,L)<(melee?50:76)};
  const hid=[];for(const m of mons)if(!m.dead&&!m.inv&&!may(m)){m.inv=true;hid.push(m)}
  const g0=gens;gens=[];const sx=L.x,sy=L.y,smv=L.mv,sfx=L.fx,sfy=L.fy;
  try{
   if(o.k==='follow'){L.postF=frame;L.posts=S.followPosts(L);const dl=Math.hypot(L.x-p.x,L.y-p.y);if(dl<320)p.off=0;if(dl<60){p.jit=0;p.stuck=0}}
   if(o.k==='ring'){L.postF=frame;L.posts=ringPosts(L,22,[L.fx||0,L.fy||1])}
   else if(o.k==='hold'){L.x=G.x;L.y=G.y;L.mv=false;L.postF=frame;L.posts=ringPosts(G,o.nm?24:18,[sfx||0,sfy||1]);p.off=0}
   return f(p)}
  finally{for(const m of hid)m.inv=false;gens=g0;L.x=sx;L.y=sy;L.mv=smv;L.fx=sfx;L.fy=sfy;if(o.k==='hold')L.postF=-1}};
 // companions who fall get up again once the fight round them is over
 S.compTick=()=>{for(const p of players){if(!(p.joined&&p.ai&&p.down&&!p.alive))continue;const near=mons.some(m=>!m.dead&&!m.inv&&Math.hypot(m.x-p.x,m.y-p.y)<170);
  p.upT=near?0:(p.upT||0)+1;if(p.upT>240){p.upT=0;revive(p,lead());p.hp=400;S.orderMsg(S.NAMES[p.i]+' is back on their feet.',HEROES[p.i].col)}}};
 // ---- the orders panel: the current order at the bottom left; G or holding Talk opens the four choices ----
 {const box=document.createElement('div');box.id='stOrd';box.style.cssText='position:absolute;left:10px;bottom:42px;z-index:46;font:9px "Press Start 2P",monospace;color:#e8dcc0;background:#0009;border:1px solid #6a5a3a;padding:6px 8px;pointer-events:auto;cursor:pointer;display:none;line-height:1.6';
  const msg=document.createElement('div');msg.id='stOrdMsg';msg.style.cssText='position:absolute;left:10px;bottom:84px;z-index:46;font:9px "Press Start 2P",monospace;text-shadow:0 2px 0 #000;pointer-events:none;opacity:0;transition:opacity .5s;max-width:60%';
  const wh=document.createElement('div');wh.id='stWheel';wh.style.cssText='position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);z-index:60;width:300px;height:220px;display:none;pointer-events:auto;font:9px "Press Start 2P",monospace';
  wh.innerHTML='<div style="position:absolute;inset:60px 90px;border-radius:50%;background:#000a;border:2px solid #ffd23b;display:flex;align-items:center;justify-content:center;text-align:center;color:#ffd23b;font-size:8px">ORDERS</div>'+
   ORDK.map((k,i)=>{const pos=[['left:50%;top:0;transform:translateX(-50%)'],['left:0;top:50%;transform:translateY(-50%)'],['left:50%;bottom:0;transform:translateX(-50%)'],['right:0;top:50%;transform:translateY(-50%)']][i];
    return '<button type="button" data-o="'+k+'" style="position:absolute;'+pos+';background:#1a140c;color:#f4e2b0;border:2px solid #6a5a3a;padding:8px 10px;font:inherit;cursor:pointer">'+(i+1)+' '+ORDI[k]+' '+ORDN[k]+'</button>'}).join('');
  const sc=document.getElementById('screen')||document.body;sc.append(box,msg,wh);
  box.addEventListener('pointerdown',e=>{e.stopPropagation();e.preventDefault();S.wheel(true)});
  wh.addEventListener('pointerdown',e=>{e.stopPropagation();e.preventDefault();const b=e.target.closest('button');if(b){S.wheel(false);S.setOrder(b.dataset.o)}else S.wheel(false)})}
 let omT=0;S.orderMsg=(t,c)=>{const e=$s('stOrdMsg');if(!e)return;e.textContent=t;e.style.color=c||'#f4e2b0';e.style.opacity=1;clearTimeout(omT);omT=setTimeout(()=>{e.style.opacity=0},2400)};
 S.orderUI=()=>{const e=$s('stOrd');if(!e)return;const o=S.order,n=comps().length;e.style.display=S.on&&state==='play'&&n?'block':'none';
  e.innerHTML='<span style="color:#ffd23b">FELLOWSHIP</span> · '+ORDN[o.k]+(o.k==='hold'&&o.nm?' ('+o.nm+')':'')+'<br><span style="color:#9a8a6a">'+(pads.some(d=>d)?'Hold Y':'G / 1-4')+' for orders</span>'};
 S.wheelOn=false;S.wheelSel=-1;
 S.wheel=on=>{S.wheelOn=on;S.wheelSel=-1;if(!on)S.wheelPad=0;const w=$s('stWheel');if(w){w.style.display=on?'block':'none';[...w.querySelectorAll('button')].forEach(b=>{b.style.borderColor='#6a5a3a';b.style.background='#1a140c'})}};
 S.wheelHi=i=>{S.wheelSel=i;const w=$s('stWheel');if(!w)return;[...w.querySelectorAll('button')].forEach((b,k)=>{b.style.borderColor=k===i?'#ffd23b':'#6a5a3a';b.style.background=k===i?'#5a3e14':'#1a140c'})};
 addEventListener('keydown',e=>{if(!S.on||state!=='play'||S.dlg||S.cine||!$s('stLog').hidden)return;if(e.target&&e.target.closest&&e.target.closest('input,textarea,select'))return;
  if(e.code==='KeyG'&&!e.repeat&&!(players[2]&&players[2].joined&&!players[2].ai)){e.preventDefault();e.stopImmediatePropagation();S.wheel(!S.wheelOn);return}
  const k=['Digit1','Digit2','Digit3','Digit4'].indexOf(e.code);if(k>=0&&!e.repeat){e.preventDefault();e.stopImmediatePropagation();S.wheel(false);S.setOrder(ORDK[k])}
  else if(S.wheelOn&&(e.code==='Escape')){e.preventDefault();e.stopImmediatePropagation();S.wheel(false)}},true);
 // controller: hold Talk for a moment (with nobody to talk to) to open the orders, push a direction, let go to give it
 S.padOrders=(r,pv)=>{if(S.dlg||S.cine||state!=='play')return false;
  if(r.y){S.yHeld=(S.yHeld||0)+1;if(S.yHeld===14&&!usable()){S.wheel(true);S.wheelPad=1}}
  if(S.wheelOn&&S.wheelPad){let dx=0,dy=0;for(const d of pads){if(!d)continue;dx+=d.dx||0;dy+=d.dy||0;if(d.dp){if(d.dp[0])dx-=1;if(d.dp[1])dx+=1;if(d.dp[2])dy-=1;if(d.dp[3])dy+=1}}
   if(Math.hypot(dx,dy)>.5)S.wheelHi(Math.abs(dx)>Math.abs(dy)?(dx<0?1:3):(dy<0?0:2));
   for(const d of pads){if(!d)continue;d.dx=0;d.dy=0;d.fire=false;d.dg=false;d.zin=false;d.zout=false;d.camL=false;d.camR=false;if(d.dp)d.dp=[0,0,0,0]}
   if(!r.y){const i=S.wheelSel;S.wheel(false);S.yHeld=0;if(i>=0)S.setOrder(ORDK[i]);return true}if(r.b){S.wheel(false)}return true}
  if(!r.y){const short=S.yHeld>0&&S.yHeld<14;S.yHeld=0;return short?'tap':false}return false};
 // ---------- the world map: the parchment map itself, shown beside the region map ----------
 S.wimg=null;try{const im=new Image();im.onload=()=>{S.wimg=im};im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(K.svg)}catch(e){}
 S.where=()=>{const L=lead();let mx,my;if(S.map==='region'){mx=S.rgn[0]*RX+(L?L.x/T*.5:12);my=S.rgn[1]*RY+(L?L.y/T*.5:10)}else{mx=HV[0]*RX+(L&&S.map==='village'?L.x/T*.5:10.5);my=HV[1]*RY+(L&&S.map==='village'?L.y/T*.5:10)}return[mx,my]};
 S.worldInset=(c,X,Y,W,H)=>{if(!S.wimg)return;const [mx,my]=S.where(),zw=520,zh=zw*H/W,sx=clamp(mx-zw/2,0,1800-zw),sy=clamp(my-zh/2,0,1300-zh);
  c.save();c.fillStyle='#ecdcb2';c.fillRect(X-3,Y-3,W+6,H+6);c.drawImage(S.wimg,sx,sy,zw,zh,X,Y,W,H);c.strokeStyle='#4a3220';c.lineWidth=2;c.strokeRect(X-3,Y-3,W+6,H+6);
  const px=X+(mx-sx)/zw*W,py=Y+(my-sy)/zh*H,pu=3+Math.sin(frame/6)*1.5;c.fillStyle='#a8281e';c.beginPath();c.arc(px,py,pu+2,0,TAU);c.fill();c.fillStyle='#fff';c.beginPath();c.arc(px,py,2,0,TAU);c.fill();
  c.font='8px "Press Start 2P",monospace';c.textAlign='left';c.fillStyle='#4a3220';c.fillText('ALDERMERE',X+4,Y+H-6);c.restore()};
 // which way Hearthvale's North Gate lies from inside a region (for the guide arrow)
 S.homeDir=()=>{const [rx,ry]=S.rgn,gx=(HV[0]*RX+10.5-rx*RX)*PXU,gy=(HV[1]*RY-ry*RY)*PXU;return[gx,gy]};


 // ================= cutscenes: the camera, letterbox bars and spoken subtitles, played in the world itself =================
 {const css=document.createElement('style');css.textContent=`#stBars:before,#stBars:after{content:'';position:absolute;left:0;right:0;height:0;background:#000;transition:height .8s ease;z-index:46}#stBars:before{top:0}#stBars:after{bottom:0}#stBars.on:before,#stBars.on:after{height:11%}
  #stBars{position:absolute;inset:0;pointer-events:none;z-index:46}#stSub{position:absolute;left:50%;bottom:13%;transform:translateX(-50%);max-width:80%;text-align:center;z-index:47;font:12px/1.8 "Press Start 2P",monospace;color:#f3e6c4;text-shadow:0 2px 0 #000,0 0 8px #000;pointer-events:none;transition:opacity .5s}#stSub b{color:#ffd23b;display:block;font-size:10px;margin-bottom:4px}
  #stTitle{position:absolute;left:50%;top:38%;transform:translate(-50%,-50%);z-index:47;text-align:center;font-family:"Press Start 2P",monospace;color:#ffd23b;text-shadow:0 3px 0 #000,0 0 14px #000;pointer-events:none;opacity:0;transition:opacity 1.2s}#stTitle.on{opacity:1}#stTitle small{display:block;color:#e8dcc0;font-size:11px;margin-top:14px}#stTitle span{font-size:22px}`;document.head.append(css);
  const host=document.getElementById('screen')||document.body;for(const id of ['stBars','stSub','stTitle']){const d=document.createElement('div');d.id=id;host.append(d)}}
 S.cine=null;S.camFol=null;S.dawnT=null;
 const sub=(who,text)=>{const e=$s('stSub');e.innerHTML=who?`<b>${esc(who)}</b>${esc(text)}`:esc(text);e.style.opacity=text?1:0;if(text)S.voice(who||'Narrator',text)};
 S.title=(big,small,ms=5200)=>{const e=$s('stTitle');e.innerHTML=`<span>${esc(big)}</span><small>${esc(small||'')}</small>`;e.classList.add('on');clearTimeout(S._tt);S._tt=setTimeout(()=>e.classList.remove('on'),ms)};
 // a cutscene is a list of beats [start frame, function]; the heroes stand still, the camera is the cutscene's
 S.playCine=(beats,len,done,opts={})=>{const pin=players.map(p=>[p.x,p.y]);S.cine={t:0,beats:beats.slice().sort((a,b)=>a[0]-b[0]),len,done,pin,opts,z0:V3.z,yaw0:V3.yaw,i:0};$s('stBars').classList.add('on');$s('stPrompt').style.visibility='hidden';$s('stObj').style.visibility='hidden'};
 const endCine=()=>{const c=S.cine;if(!c)return;S.cine=null;S.camFol=null;S.camOv=null;V3.z=c.z0;$s('stBars').classList.remove('on');sub('','');$s('stPrompt').style.visibility='';$s('stObj').style.visibility='';if(c.done)c.done()};
 S.cineTick=()=>{const c=S.cine;if(!c)return false;c.t++;players.forEach((p,i)=>{if(c.pin[i]){p.x=c.pin[i][0];p.y=c.pin[i][1]}p.swing=null});
  while(c.i<c.beats.length&&c.beats[c.i][0]<=c.t){try{c.beats[c.i][1](c)}catch(e){console.error(e)}c.i++}
  if(c.cam)c.cam(c);if(c.t>=c.len)endCine();return true};
 // skip with Space / Enter / A after the first second
 addEventListener('keydown',e=>{if(!S.cine||S.cine.t<60)return;if(e.code==='Space'||e.code==='Enter'||e.code==='Escape'){e.preventDefault();e.stopImmediatePropagation();S.cine.t=S.cine.len;for(const b of S.cine.beats.slice(S.cine.i))if(b[2])try{b[1](S.cine)}catch(_){}}},true);
 // the camera: look at a point from a direction (yaw) and zoom, eased
 // the camera looks at (x,y) facing yaw (0 = north), tilted down by pitch degrees, at a distance set by zoom; eased
 // a cut: the camera is at once exactly where it is asked to be (no easing, no overshoot)
 const camCut=(x,y,yaw,pitch,zoom)=>{S.camFol=null;S.camOv=null;camAt(x,y,yaw,pitch,zoom,1);S.camFol.x=x;S.camFol.y=y;V3.fx=x;V3.fz=y};S.camCut=(...a)=>camCut(...a);S.dbgHeroes=()=>players;S.dbgV3=()=>V3;S.dbgHBL=()=>HBL;
 const camAt=(x,y,yaw,pitch,zoom,k=.04)=>{const f=S.camFol||{};S.camFol={x:f.x==null?x:f.x+(x-f.x)*k*1.5,y:f.y==null?y:f.y+(y-f.y)*k*1.5,fx:Math.sin(yaw),fy:-Math.cos(yaw),alive:true,mv:false,i:0,h:players[0].h,joined:true};
  V3.yaw+=wrapA(yaw-V3.yaw)*k;if('yawT' in V3)V3.yawT=V3.yaw;const o=S.camOv||{pitch:30*Math.PI/180,zoom:.8};S.camOv={pitch:o.pitch+(pitch*Math.PI/180-o.pitch)*k,zoom:o.zoom+(zoom-o.zoom)*k}};

 // ================= music: recorded tracks that follow the mood =================
 // The opening plays from the first card and carries on into the game. After it, calm tracks suited to where you are
 // (village, wild roads, crypts, haunted woods, the Dawnfire) follow one another with a slow crossfade, shuffled and
 // never the same twice running. When foes close in, a battle track (a boss track for a guardian) swells in over the calm
 // music, and when the fight is over it fades away again. Music on/off and its volume sit in the top bar.
 {const MD='music/',CALM={village:['calm_village','calm_dawnfire'],wild:['calm_wilds','calm_haunted'],crypt:['calm_crypt','calm_haunted'],dawn:['calm_dawnfire','calm_village']},
   BAT=['battle_clash','battle_undead'],BOSS='battle_boss';
  const M=S.mus={on:store.get('crypt-mus','1')!=='0',vol:+store.get('crypt-musvol','.7')||.7,el:[],g:null,cur:0,last:'',bat:0,batT:0,batTrack:null,started:false};
  const mk=()=>{const a=new Audio();a.preload='auto';a.crossOrigin='anonymous';const src=ac.createMediaElementSource(a),g=ac.createGain();g.gain.value=0;src.connect(g);g.connect(M.g);return{a,g}};
  const setup=()=>{if(M.g||!ac)return!!M.g;try{M.g=ac.createGain();M.g.connect(ac.destination);M.c=[mk(),mk()];M.b=mk();M.b.a.loop=true;M.batTrack=BAT[0];M.b.a.src=MD+BAT[0]+'.mp3';M.b.a.load();applyVol()}catch(e){M.g=null;return false}return true};
  const applyVol=()=>{if(!M.g)return;M.g.gain.setTargetAtTime(!M.on||muted?0:M.vol,ac.currentTime,.15)};
  const ramp=(g,v,sec)=>{const t=ac.currentTime;g.gain.cancelScheduledValues(t);g.gain.setValueAtTime(g.gain.value,t);g.gain.linearRampToValueAtTime(v,t+sec)};
  const mood=()=>S.map==='under'||(S.map==='inside'&&S.inGrp==='under')?'crypt':S.map==='region'?'wild':S.flags.relit&&S.map==='village'?'dawn':S.map==='inside'&&S.inGrp==='tower'?'dawn':'village';
  const pick=()=>{const pool=CALM[mood()].concat(Object.values(CALM).flat().filter(t=>Math.random()<.15));let c=pool.filter(t=>t!==M.last);if(!c.length)c=pool;return c[Math.random()*c.length|0]};
  // play a calm track on the free player and crossfade to it
  const playCalm=(name,fade=5)=>{if(!setup())return;const nx=M.c[1-M.cur],old=M.c[M.cur];M.cur=1-M.cur;M.last=name;nx.a.src=MD+name+'.mp3';nx.a.currentTime=0;nx.a.play().catch(()=>{});
   ramp(nx.g,M.bat>.5?.25:1,fade);ramp(old.g,0,fade);setTimeout(()=>{if(old!==M.c[M.cur])old.a.pause()},fade*1000+200)};
  S.foesNear=(R=200)=>{const L=lead();let n=0,boss=false;if(!L)return[0,false];for(const m of mons){if(m.dead||m.npc||m.inv||(m.t&&String(m.t).startsWith('npc')))continue;const d=Math.hypot(m.x-L.x,m.y-L.y);if(d<R){n++;if(m.t==='boss')boss=true}}return[n,boss]};
  S.monsN=()=>mons.length;
  S.musOpening=()=>{if(M.started||!setup())return;M.started=true;playCalm('opening',1.5)};
  // each half second: next calm track when this one is nearly over; battle music when foes are near
  setInterval(()=>{if(!S.on&&!M.started)return;if(!M.g)return;applyVol();const cur=M.c[M.cur];
   if(!M.started&&S.on){M.started=true;playCalm(pick(),3)}
   if(cur.a.src&&(cur.a.ended||(cur.a.duration&&cur.a.currentTime>cur.a.duration-6)))playCalm(pick(),6);
   // how hot is it: hostile things close to the party (a guardian counts for the boss track)
   const [n,boss]=S.on&&!S.cine?S.foesNear(240):[0,false];
   const now=performance.now();if(n>0)M.batT=now;const want=n>0||now-M.batT<5000?1:0;
   if(want&&!M.bat){M.bat=1;const tr=boss?BOSS:BAT[Math.random()*BAT.length|0];if(M.batTrack!==tr){M.batTrack=tr;M.b.a.src=MD+tr+'.mp3';M.b.a.currentTime=0}M.b.a.play().catch(()=>{});ramp(M.b.g,1,.45);ramp(cur.g,.2,.6)}
   else if(!want&&M.bat){M.bat=0;ramp(M.b.g,0,4);ramp(cur.g,1,4);setTimeout(()=>{if(!M.bat)M.b.a.pause()},4300)}
   else if(M.bat&&boss&&M.batTrack!==BOSS){M.batTrack=BOSS;M.b.a.src=MD+BOSS+'.mp3';M.b.a.play().catch(()=>{})}},250);
  // the top bar: music on/off and volume
  {const snd=document.getElementById('snd');if(snd){const b=document.createElement('button');b.type='button';b.id='musBtn';const r=document.createElement('input');r.type='range';r.min='0';r.max='1';r.step='.05';r.value=M.vol;r.id='musVol';r.title='Music volume';r.setAttribute('aria-label','Music volume');
    r.style.cssText='width:74px;vertical-align:middle;accent-color:#ffd23b';const lab=()=>{b.textContent=M.on?'Music on':'Music off';r.disabled=!M.on};lab();
    b.onclick=()=>{try{unlockAudio()}catch(e){}M.on=!M.on;store.set('crypt-mus',M.on?'1':'0');lab();setup();applyVol()};
    r.oninput=()=>{M.vol=+r.value;store.set('crypt-musvol',String(M.vol));setup();applyVol()};
    for(const el of [b,r])for(const ev of ['pointerdown','keydown'])el.addEventListener(ev,e=>e.stopPropagation());snd.after(b,r)}}}

 // ================= the opening: a cinematic over Hearthvale and the four heroes =================
 // Begin starts the world; the narrator tells of the Long Night over a slow sweep of the village, the graveyard and the
 // guttering Dawnfire, then each hero in turn is shown close as their story is told. Each part moves on when the
 // narrator has finished. Space / Enter / Escape skips; the music carries on, and play starts where the party stands.
 S.playIntro=()=>{if(typeof INTRO==='undefined'&&!S.INTRO)return;const CARDS=S.INTRO;
  const steps=CARDS.slice(1).map(c=>({title:c[0],body:c[1],say:c[0].replace(/^[A-Z ]+$/,t=>t.toLowerCase())+'. '+c[1]}));
  // where everyone stands for their close shot (the heroes come in to the south road at the end)
  // an open spot near (tx,ty): floor, not inside a building, nothing in the way
  const openAt=(tx,ty)=>{for(let r=0;r<8;r++)for(let dy=-r;dy<=r;dy++)for(let dx=-r;dx<=r;dx++){if(Math.max(Math.abs(dx),Math.abs(dy))!==r)continue;const x=tx+dx,y=ty+dy;if(x<2||y<2||x>=MW-2||y>=MH-2)continue;if(tiles[x+y*MW]!==0||(S.hbTile&&S.hbTile(x,y,1)))continue;return[x*T+8,y*T+8]}return freeSpot(tx,ty)};
  const SP=[[24,22],[20,30],[28,18],[17,24]];players.forEach((p,i)=>{if(!SP[i])return;const q=openAt(SP[i][0],SP[i][1]);p.x=q[0];p.y=q[1];p.fx=0;p.fy=1});
  // a little moonlight for the opening, so the village can be seen
  const th0=theme;theme={...theme,amb:.3};
  const tipText=$s('stTip')?$s('stTip').textContent:'';S.tip('',1);S.introOn=true;const subE=$s('stSub');let si=-1,t0=0,endAt=0,shotK=-1,fin=false;
  const step=i=>{si=i;t0=performance.now();endAt=0;shotK=-1;const st=steps[i];if(!st)return;S.title(i===0?'THE LONG NIGHT':st.title,i===0?'':(S.CLS[i-1]||''),6500);
   subE.innerHTML=esc(st.body).replace(/\n/g,'<br>');subE.style.opacity=1;S.voice('Narrator',st.say)};
  const dur=i=>{const A=S.vAud;return A&&A.duration&&isFinite(A.duration)?A.duration*1000:steps[i].say.length*62};
  const finish=()=>{if(fin)return;fin=true;S.introOn=false;if(theme&&theme.amb===.3&&th0)theme=th0;try{if(S.vAud)S.vAud.pause()}catch(e){}subE.style.opacity=0;
   players.forEach((p,i)=>{const q=freeSpot(20+(i%2)*2,34+(i>>1));p.x=q[0];p.y=q[1];p.fx=0;p.fy=-1});V3.yaw=0;if('yawT' in V3)V3.yawT=0;V3.fx=players[0].x;V3.fz=players[0].y;if(tipText)S.tip(tipText,600);
   try{say('Welcome, '+players.filter(p=>p.joined).map(p=>pname(p)).join(' and '),2)}catch(e){}};
  S.playCine([[0,()=>step(0)]],1e9,finish);const c=S.cine;
  c.cam=()=>{const now=performance.now(),ms=now-t0,D=dur(Math.max(0,si)),fr=clamp(ms/Math.max(1,D),0,1),cut=k=>{const f=shotK!==k;shotK=k;return f?1:.025};
   // each shot picks a clear direction when it starts, then drifts slowly round its subject
   const shot=(k,x,y,pref,pitch,zoom,dist,spin,subj)=>{const first=shotK!==k;shotK=k;if(first){const yw=S.clearYaw(x,y,pref,dist,subj);c.yw=yw==null?pref:yw;c.hi=yw==null;c.ms0=ms;camCut(x,y,c.yw,c.hi?58:pitch,zoom);return}
    camAt(x,y,c.yw+(ms-c.ms0)*(c.hi?0:spin),c.hi?58:pitch,zoom,.05)};
   if(si===0){if(fr<.34)shot(0,22*T,21*T,.3,58,1.4,150,.00002);else if(fr<.67)shot(1,42*T,15*T,1.9,30,.8,110,.000025);else shot(2,15*T,13*T,-.5,14,.95,110,.00002)}
   else if(si>0&&si<steps.length){const e=players[si-1];if(e){e.fx=0;e.fy=1;shot(10+si,e.x,e.y-2,(si%2?.35:-.35),13,.46,78,.00002,e)}}
   else{const P=players.filter(p=>p.alive);const x=P.reduce((a,p)=>a+p.x,0)/P.length,y=P.reduce((a,p)=>a+p.y,0)/P.length;shot(99,x,y,Math.PI,20,.7,95,.00003);if(ms>4500)c.t=c.len}
   // the narrator has finished this part: a moment's pause, then the next
   if(si>=0&&si<steps.length){const A=S.vAud,f=S.vman&&S.vman[S.vkey('Narrator',steps[si].say)],ended=f?(A&&A.src&&A.src.endsWith(f)&&(A.ended||(A.paused&&A.currentTime>0))):ms>D;
    if((ended&&ms>1500)||ms>D+9000){if(!endAt)endAt=now;if(now-endAt>900){if(si+1<steps.length)step(si+1);else{si=steps.length;t0=now;shotK=-1;S.title('HEARTHVALE','The last lit village',4500);subE.style.opacity=0;
      players.forEach((p,i)=>{const q=freeSpot(20+(i%2)*2,34+(i>>1));p.x=q[0];p.y=q[1];p.fx=0;p.fy=-1});c.pin=players.map(p=>[p.x,p.y])}}}}}};

 // ---------- the Dawnfire: the magical beacon on top of the tower ----------
 // A carved stone plinth ringed with glowing runes, an iron cage of curved prongs, and in it a living flame in layers
 // (deep gold, bright gold, a white-hot heart) that sways and flickers, sheds rising embers, and sits in a soft halo.
 // Before the relighting it is only a guttering ember. It lights the roof and everyone near it.
 const BX=40.5*T,BZ=30.5*T;S.bcnLit=()=>S.flags.relit?1:0;
 const beaconBase=lit=>{const {M,B,E,F}=yUp(),st='#6e675c',dk='#4a443c',ir='#2e2a28';
  F([0,0,0],[0,4,0],13,12,dk);F([0,4,0],[0,9,0],11,10,st);F([0,9,0],[0,11,0],12,12,dk);
  for(let k=0;k<8;k++){const a=k/8*TAU,x=Math.cos(a)*10.7,z=Math.sin(a)*10.7;B(x,6.5,z,1.1,1.6,1.1,lit?'#ffd36a':'#7a5a2a',lit?1:0)}
  F([0,11,0],[0,13,0],8,9,ir);
  for(let k=0;k<6;k++){const a=k/6*TAU+.26,c=Math.cos(a),n=Math.sin(a);F([c*8,12.5,n*8],[c*10.5,19,n*10.5],.75,.6,ir);F([c*10.5,19,n*10.5],[c*8.6,24,n*8.6],.6,.4,ir);E(c*8.6,24.3,n*8.6,.8,.8,.8,lit?'#ffcf60':'#5a4a30',lit?1:0)}
  F([0,13,0],[0,14.5,0],7.6,8.4,'#3a2410');return M};
 const beaconFlame=(lit,ph)=>{const {M,E,F}=yUp(),j=a=>Math.sin(ph*.52+a)*.9+Math.sin(ph*.29+a*2.3)*.5;
  if(!lit){E(0,15.5,0,3.2,1.6,3.2,'#ff6a1a',1);E(.6+j(1)*.3,17,0,1.4,1.4,1.4,'#ffb040',1);return M}
  // the white-hot heart
  E(0,17,0,3.4,3,3.4,'#fffbe8',1);E(j(1)*.3,21,j(2)*.3,2.3,3.6,2.3,'#fff0b0',1);
  // tongues of flame licking up, each its own height and sway
  for(let k=0;k<9;k++){const a=k/9*TAU+.4,r=k%3?3.6:1.4,h=k%3?13+((k*5)%7)+j(k)*2.5:22+j(k)*3,bx=Math.cos(a)*r,bz=Math.sin(a)*r,lean=.35;
   F([bx,15,bz],[bx*lean+j(k+1)*1.6,15+h,bz*lean+j(k+4)*1.6],k%3?1.9:2.6,.1,k%3===0?'#ffe070':k%2?'#ffa030':'#ff7a1e',1)}
  // embers rising and fading
  for(let k=0;k<9;k++){const t=((ph/24+k*.111)%1),a=k*2.4+ph*.15,r=2.5+t*8;const sz=.6*(1-t)+.15;E(Math.cos(a)*r,24+t*52,Math.sin(a)*r,sz,sz,sz,t<.4?'#ffe490':'#ff8a3a',1)}
  return M};
 // a see-through golden veil round the flame
 const beaconVeil=ph=>{const {M,F}=yUp(),j=Math.sin(ph*.52)*.8;F([0,14,0],[j,44,j*.5],9,.6,'#ffc860',1);return M};
 const beaconHalo=()=>{const {M,E}=yUp();E(0,28,0,24,26,24,'#ffcf6a',1);return M};
 S.beaconModels=(add,inR)=>{if(!inR(BX,BZ,40))return;const lit=S.bcnLit(),ph=(frame>>2)%24;
  add('bcnbase'+lit+'b',()=>beaconBase(lit),BX,BZ,{f:[0,1]});
  add('bcnfl'+lit+'_'+ph+'b',()=>beaconFlame(lit,ph),BX,BZ,{f:[0,1],noGh:1,noShadow:1,sq:1+.03*Math.sin(frame*.31)});
  if(lit){add('bcnveil'+ph+'b',()=>beaconVeil(ph),BX,BZ,{f:[0,1],noGh:1,noShadow:1,a:.3+.05*Math.sin(frame*.17)});add('bcnhalo',beaconHalo,BX,BZ,{f:[0,1],noGh:1,noShadow:1,a:.1+.03*Math.sin(frame*.13)})}};
 // its light: on the floor (light map) and on the heroes and everything else nearby (model lights)
 S.beaconOn=()=>S.map==='inside'&&S.inGrp==='tower';
 S.beaconGround=()=>{if(!S.beaconOn())return null;const lit=S.bcnLit(),f=Math.sin(frame*.21)*5+Math.sin(frame*.57)*3;return lit?[BX,BZ,175+f,1,'rgba(255,190,90,.5)']:[BX,BZ,48+f*.5,.85,'rgba(255,110,40,.4)']};
 S.lights=A=>{if(!S.beaconOn())return;const lit=S.bcnLit(),f=1+.06*Math.sin(frame*.27)+.04*Math.sin(frame*.71);A.push(lit?{x:BX,y:34,z:BZ,r:230*f,c:[1,.74,.38],k:1.35}:{x:BX,y:18,z:BZ,r:70*f,c:[1,.45,.18],k:.8})};
 // ---------- the relighting of the Dawnfire ----------
 S.fx={beam:0,ring:-1,flare:0,fire:0};
 const beamModel=h=>()=>{const {M,E}=mkModel();M.push(partF([0,0,0],[0,0,h],7,2,'#ffe8a0',1));M.push(partF([0,0,0],[0,0,h*.8],13,6,'#ffb040',1));return M};
 const ringModel=()=>{const {M,E}=mkModel();for(let i=0;i<64;i++){const a=i/64*TAU;E(Math.cos(a)*100,Math.sin(a)*100,0,5,5,2,'#ffd070',1)}return M};
 const fireModel=q=>()=>{const {M,E}=mkModel(),f=.4+q*.18;E(0,0,6*f,8*f,8*f,11*f,'#ff7a28',1);E(0,0,9*f,5*f,5*f,9*f,'#ffd060',1);E(0,0,13*f,2.5*f,2.5*f,6*f,'#fff2c0',1);return M};
 const flareModel=()=>{const {M,E}=mkModel();E(0,0,0,30,30,30,'#ff3a1a',1);E(0,0,0,70,70,70,'#7a1206',1);return M};
 S.fxModels=(add)=>{const fx=S.fx;if(S.map!=='village'||!V3.proj)return;const X=14*T,Z=10*T;
  if(fx.fire>0){const q=Math.min(7,Math.round(fx.fire*7));add('bfire'+q+'f',fireModel(q),X,Z,{f:[0,1],lift:126})}
  if(fx.beam>0){const h=Math.round(fx.beam*12)*80;if(h>0)add('beam'+h+'b',beamModel(h),X,Z,{f:[0,1],lift:126,a:Math.min(1,fx.beam*1.5)})}
  if(fx.ring>=0)add('lring',ringModel,X,Z,{f:[0,1],lift:4,sc:fx.ring,a:Math.max(0,1-fx.ring/40)});
  if(fx.flare>0){const [mx,my]=[900,150],cx=(mx-HV[0]*RX)*PXU,cz=(my-HV[1]*RY)*PXU,d=Math.hypot(cx,cz),k=5600/d;add('vkflare',flareModel,cx*k,cz*k,{f:[0,1],lift:420*fx.flare,sc:.4+fx.flare*1.2,a:fx.flare})}};
 S.dawnF=()=>S.dawnT==null?(S.flags.relit?1:0):S.dawnT;
 S.relightScene=done=>{const X=14*T,Z=10*T,TX=X,TZ=Z+40;S.dawnT=0;S.fx.fire=.05;
  const B=[
   [1,c=>{c.cam=c2=>camAt(X,Z,-.35+c2.t*.0009,20,1.25,c2.t<3?1:.05);sub('Narrator','The Ember catches in the roots. Far above, the Dawnfire stirs.')}],
   [150,c=>{tone(80,1.2,'sine',.08,160);sub('','')}],
   [170,c=>{const g=()=>{if(!S.cine)return;S.fx.fire=Math.min(1,S.fx.fire+.012);if(S.fx.fire<1)requestAnimationFrame(g)};g();jingle(['D4','A4','D5','F5','A5','D6'],.12,1,2.6)}],
   [260,c=>{flashT=18;SFX.boom();const g=()=>{if(!S.cine)return;S.fx.beam=Math.min(1,S.fx.beam+.03);if(S.fx.beam<1)requestAnimationFrame(g)};g();sub('Narrator','Light pours up through the stone and into the sky, a pillar of fire over Hearthvale.')}],
   [420,c=>{S.fx.ring=0;const g=()=>{if(!S.cine&&S.fx.ring<0)return;S.fx.ring+=.35;S.dawnT=Math.min(1,(S.dawnT||0)+.006);if(S.fx.ring<40)requestAnimationFrame(g);else S.fx.ring=-1};g();tone(200,2,'triangle',.05,600);c.cam=c2=>camAt(X,Z+40,.15,34,3.2,.03);sub('Narrator','A wave of light rolls out over the rooftops, the walls, the dark woods. For the first time in nine nights, dawn touches the hills.')}],
   [700,c=>{c.cam=c2=>camAt(X,Z-80,-.03,4,1.1,.035);sub('','')}],
   [790,c=>{const g=()=>{if(!S.cine)return;S.fx.flare=Math.min(1,S.fx.flare+.02);if(S.fx.flare<1)requestAnimationFrame(g)};g();tone(55,2.4,'sawtooth',.07,38);sub('The Lich-Father','One fire. You have lit one fire, little keeper, and every eye in my house has turned to see it.')}],
   [1000,c=>{tone(45,1.6,'sawtooth',.06,30);sub('The Lich-Father','Light the others if you can. I will be waiting at the bottom of the world.')}],
   [1190,c=>{const g=()=>{S.fx.flare=Math.max(0,S.fx.flare-.02);if(S.fx.flare>0)requestAnimationFrame(g)};g();const L=lead();c.cam=c2=>camAt(L.x,L.y,0,30,.9,.05);sub('','')}],
   [1300,c=>{},1]];
  S.playCine(B,1320,()=>{S.dawnT=null;S.fx={beam:0,ring:-1,flare:0,fire:0};done&&done()})};

 // ---------- Act II: the Hearth Road ----------
 // the road from Hearthvale's North Gate to the Goldfield crossroads, on the map
 const HROAD=K.roads[0];
 const roadAt=f=>{let tot=0;const seg=[];for(let i=0;i<HROAD.length-1;i++){const l=Math.hypot(HROAD[i+1][0]-HROAD[i][0],HROAD[i+1][1]-HROAD[i][1]);seg.push(l);tot+=l}let d=f*tot;for(let i=0;i<seg.length;i++){if(d<=seg[i]){const u=d/seg[i];return[HROAD[i][0]+(HROAD[i+1][0]-HROAD[i][0])*u,HROAD[i][1]+(HROAD[i+1][1]-HROAD[i][1])*u]}d-=seg[i]}return HROAD[HROAD.length-1]};
 const rOf=p=>[Math.floor(p[0]/RX),Math.floor(p[1]/RY)],tileIn=(p,r)=>[Math.round((p[0]-r[0]*RX)*2),Math.round((p[1]-r[1]*RY)*2)];
 const EV={refugees:roadAt(.16),ambush:roadAt(.55),camp:roadAt(.93)};
 for(const k in EV)if(rOf(EV[k])[0]===HV[0]&&rOf(EV[k])[1]===HV[1])EV[k]=[EV[k][0],HV[1]*RY-4];
 S.EV=EV;
 const inRgn=k=>{const r=rOf(EV[k]);return S.map==='region'&&S.rgn[0]===r[0]&&S.rgn[1]===r[1]};
 // the destinations: each region's beacon on the map
 S.DEST={};for(const b of K.beacons)S.DEST[b[2]]=[b[0],b[1]];
 // new people on the road, built from the heroes' figures like the villagers
 const addLook=(key,base,over)=>{LOOK['npc_'+key]=Object.assign(strip({...LOOK[base]}),over);MON['npc_'+key]={hp:1,spd:0,score:0,col:'#ffd070'};try{IMG['npc_'+key+'2']=buildChar('npc_'+key,1)}catch(e){}};
 addLook('joss','warrior',{top:'#6a5a3a',legs:'#4a3a28',belt:'#3a2a1a',hair:'#8a6a3a',beard:'#7a5a2a',club:'#6a4a2a'});
 addLook('hilde','elf',{top:'#8a4a3a',arm:'#7a3a2a',legs:'#5a3a2a',hair:'#d8b060',acc:'none',belt:'#c8a060'});
 addLook('ada','wizard',{top:'#2a2a30',arm:'#2a2a30',belt:'#c8c8c0',hair:'#d8d4c8',acc:'hood',boots:'#1a1a1a'});
 addLook('tamsin','wizard',{top:'#6a2a5a',arm:'#5a2a4a',belt:'#d8a030',hair:'#3a2a1a',acc:'none',boots:'#3a2a1a'});
 const road2=(k,name,col,id)=>({k,name,col,t:'npc_'+k,lvl:2,x:0,y:0,fx:0,fy:1,mv:false,dead:false,flash:0,inv:false,id:3950+id,hp:1,maxhp:1,seen:0,map:'region',ev:k==='joss'||k==='hilde'?'refugees':'camp',hidden:true});
 S.npcs.push(road2('joss','Joss Tanner','#c8a060',1),road2('hilde','Hilde Tanner','#e0a070',2),road2('ada','Sister Ada','#d8d8e0',3),road2('tamsin','Tamsin the peddler','#d080c0',4));
 S.npcVis=n=>!n.hidden&&(n.map||'village')===S.map&&(n.map!=='region'||inRgn(n.ev));
 // where things stand in a region: the nearest open ground to a map point
 const openNear=(tx,ty,avoidRoad)=>{for(let r=0;r<12;r++)for(let dy=-r;dy<=r;dy++)for(let dx=-r;dx<=r;dx++){if(Math.max(Math.abs(dx),Math.abs(dy))!==r)continue;const x=tx+dx,y=ty+dy;if(x<3||y<3||x>MW-4||y>MH-4)continue;const t=x+y*MW;if(tiles[t]!==0||gmap[t])continue;if(avoidRoad&&S.rB&&S.rB[t]==='road')continue;return[x,y]}return[tx,ty]};
 S.placeRoad=()=>{if(S.map!=='region')return;
  if(inRgn('refugees')&&!S.flags.refMet){const r=rOf(EV.refugees),[tx,ty]=tileIn(EV.refugees,r),a=openNear(tx+2,ty,1),b=openNear(tx+3,ty+1,1);const j=S.npc('joss'),h=S.npc('hilde');j.x=a[0]*T+8;j.y=a[1]*T+8;h.x=b[0]*T+8;h.y=b[1]*T+8;j.hidden=h.hidden=false}
  if(inRgn('camp')){const r=rOf(EV.camp),[tx,ty]=tileIn(EV.camp,r),c=openNear(tx+4,ty,1);S.camp={x:c[0]*T+8,y:c[1]*T+8};
   for(const t of [...S.cols])if(Math.hypot(t[0]-S.camp.x,t[1]-S.camp.y)<70)S.cols.splice(S.cols.indexOf(t),1);
   S.blocks=S.blocks.filter(b=>Math.hypot(b.X-S.camp.x,b.Z-S.camp.y)>70);
   const a=S.npc('ada'),m=S.npc('tamsin');a.x=S.camp.x-28;a.y=S.camp.y+14;m.x=S.camp.x+30;m.y=S.camp.y-10;a.hidden=m.hidden=false;addCol(S.camp.x,S.camp.y,9);for(const [dx,dy,r] of [[34,-34,12],[22,-34,8],[46,-34,8],[34,-46,8],[34,-22,8],[-36,-30,12],[-36,-18,8],[-36,-42,8],[-24,-30,8],[-48,-30,8],[2,-62,7],[2,-52,7],[2,-42,7],[44,26,3]])addCol(S.camp.x+dx,S.camp.y+dy,r)}else S.camp=null;
  if(inRgn('ambush')){const r=rOf(EV.ambush),[tx,ty]=tileIn(EV.ambush,r),w=openNear(tx-2,ty,1);S.waystone={x:w[0]*T+8,y:w[1]*T+8};addCol(S.waystone.x,S.waystone.y,6)}else S.waystone=null};
 // camp and waystone models
 const campfireModel=fr=>()=>{const {M,E}=mkModel();for(let i=0;i<7;i++){const a=i/7*TAU;E(Math.cos(a)*7,Math.sin(a)*7,1.2,2.4,2.4,1.8,'#5a5650')}M.push(partF([-6,-2,1],[6,2,2],1.2,1.2,'#4a2c16'));M.push(partF([-2,-6,1.5],[2,6,1.5],1.2,1.2,'#3e2410'));const f=fr?1.1:.9;E(0,0,4*f,4,4,6*f,'#ff7a28',1);E(0,0,6*f,2.4,2.4,5*f,'#ffd060',1);return M};
 const tentModel=c=>()=>{const {M,PS,F}=yUp();PS([[-14,0,12],[14,0,12],[14,17,0],[-14,17,0]],.6,c);PS([[-14,0,-12],[14,0,-12],[14,17,0],[-14,17,0]],.6,c);PS([[-14,0,12],[-14,0,-12],[-14,17,0]],.6,'#3a2a1a');F([-15,17,0],[15,17,0],.7,.7,'#4a3420');return M};
 const cartModel=()=>{const {M,B,F,E}=yUp();B(0,7,0,12,2,7,'#6a4626');B(0,11,0,12,3,.6,'#5a3a1e');for(const [x,z] of [[-8,8],[8,8],[-8,-8],[8,-8]])F([x,4.5,z],[x,4.5,z*1.12],4.5,4.5,'#3a2414');B(0,13,0,10,3,6,'#8a7a5a');return M};
 const waystoneModel=()=>{const {M,B,F,E}=yUp(),c='#7a7466';B(0,10,0,3.6,10,2.2,c);B(0,21,0,4.4,1.4,2.6,'#6a6458');B(1.5,24,0,2.4,2.4,1.6,c);E(0,14,2.3,1.6,1.6,.4,'#3a6a8a',1);return M};
 const signModel=()=>{const {M,B,F}=yUp();F([0,0,0],[0,26,0],1,1,'#5a3a1e');for(const [y,a] of [[22,.3],[18,-.5],[14,1.2]])B(Math.cos(a)*5,y,Math.sin(a)*5,6,1.4,.5,'#8a6a3a');return M};
 S.roadModels=(add,inR)=>{if(S.map!=='region')return;
  if(S.camp&&inR(S.camp.x,S.camp.y,60)){const c=S.camp,fr=(frame>>3)&1;add('cfire'+fr+'c',campfireModel(fr),c.x,c.y,{f:[0,1]});add('tentr',tentModel('#8a6a4a'),c.x+34,c.y-34,{f:[0,1]});add('tentg',tentModel('#5a6a4a'),c.x-36,c.y-30,{f:[1,0]});add('cart',cartModel,c.x+2,c.y-52,{f:[1,0]});add('sgn',signModel,c.x+44,c.y+26,{f:[0,1]})}
  if(S.waystone&&inR(S.waystone.x,S.waystone.y,40))add('wstone',waystoneModel,S.waystone.x,S.waystone.y,{f:[0,1]})};
 // the story on the road
 const ACT2_STEPS=['Follow the Hearth Road north','Speak with the travellers on the road','Get past the old waystone','Reach the camp at the Goldfield crossroads','Read the waystone at the crossroads and choose your road'];
 S.startAct2=()=>{S.state='act2';S.flags.act2=1;if(S.Q.north&&!S.Q.north.done)qstep('north',1);quest('road','The Hearth Road','main',ACT2_STEPS);S.cp={map:'village',x:21,y:4};
  S.title('ACT II','THE KINGDOM OF ALDERMERE',6000);setTimeout(()=>S.say([{who:'Narrator',text:'Beyond the gate the road runs north through the hills towards Goldfield. Somewhere out there, '+(S.vote||'the north')+' waits in the dark.'}]),2600)};
 S.act2Target=()=>{if(S.state!=='act2'&&S.state!=='kingdom')return null;const q=S.Q.road,st=q&&!q.done?q.step:5,tgt=st<=1?EV.refugees:st===2?EV.ambush:st<=4?EV.camp:(S.DEST[S.vote]||EV.camp);
  const [mx0,my0]=S.map==='region'?[S.rgn[0]*RX,S.rgn[1]*RY]:[HV[0]*RX,HV[1]*RY];const lbl=st<=1?'TRAVELLERS':st===2?'THE WAYSTONE':st<=4?'GOLDFIELD CROSSROADS':(S.vote||'').toUpperCase();
  if(S.map==='region'&&st<=1&&inRgn('refugees')){const j=S.npc('joss');return{p:[j.x,j.y,1],l:'TRAVELLERS'}}
  if(S.map==='region'&&st<=4&&st>=3&&S.camp)return{p:[S.camp.x+44,S.camp.y+26],l:st===4?'WAYSTONE SIGN':'CAMP'};
  return{p:[(tgt[0]-mx0)*PXU,(tgt[1]-my0)*PXU],l:lbl}};
 S.act2Tick=()=>{if(S.state!=='act2'&&S.state!=='kingdom')return;const q=S.Q.road,L=lead();if(!L)return;
  if(q&&q.step===0&&S.map==='region')qstep('road',1);
  // the ambush at the waystone
  if(S.map==='region'&&inRgn('ambush')&&!S.flags.amb&&S.waystone&&Math.hypot(L.x-S.waystone.x,L.y-S.waystone.y)<170){S.flags.amb=1;if(q.step<2)qstep('road',2);const w=S.waystone,tx=w.x/T|0,ty=w.y/T|0;
   banner={t:'AMBUSH!',n:120};SFX.boom();flashT=6;for(let i=0;i<5;i++)spawnAt('skeleton',tx-8,ty-7,tx+8,ty+7,1);for(let i=0;i<2;i++)spawnAt('ghost',tx-8,ty-7,tx+8,ty+7,1);
   S.say([{who:'Korrin',text:'Company. Out of the ditches, both sides of the road.'},{who:'Brynja',text:'Shields up! Back to back!'}])}
  if(S.flags.amb===1&&!mons.some(m=>!m.dead&&!(m.t&&String(m.t).startsWith('npc_')))){S.flags.amb=2;qstep('road',3);for(const t of [idx(S.waystone.x/T|0,(S.waystone.y/T|0)+1)])if(tiles[t]===0)items.set(t,'treasure');
   S.say([{who:'Aldous',text:'They were waiting for us, by the old waystone. As if someone told them we were coming.'},{who:'Elowen',text:'Someone did. The dead see what their master sees.'},{who:'Brynja',text:'Then we keep moving. The crossroads camp is not far.'}])}
  if(S.map==='region'&&S.camp&&q&&q.step<3&&Math.hypot(L.x-S.camp.x,L.y-S.camp.y)<200){if(!S.flags.amb){S.flags.amb=2}qstep('road',3)}
  if(S.map==='region'&&S.camp&&q&&q.step===3&&Math.hypot(L.x-S.camp.x,L.y-S.camp.y)<120){qstep('road',4);S.cp={map:'region',rgn:S.rgn.slice(),x:S.camp.x/T|0,y:(S.camp.y/T|0)+3};
   S.say([{who:'Narrator',text:'A ring of carts, two patched tents and a fire. Goldfield\'s beacon tower stands dark on the hill above the crossroads.'},{who:'Sister Ada',text:'Travellers? Come into the light. You came up the Hearth Road... then that fire in the south was Hearthvale\'s Dawnfire? We thought it a trick of the dead.'}])}
  // the honest end of what is built so far
  if(S.state==='kingdom'&&S.vote&&S.DEST[S.vote]&&!S.flags.edgeSaid){const [mx,my]=S.where(),d=Math.hypot(mx-S.DEST[S.vote][0],my-S.DEST[S.vote][1]);if(d<60){S.flags.edgeSaid=1;S.say([{who:'Narrator',text:S.vote+' lies ahead. Its beacon dungeon, its people and its choice are the next part to be built in this preview.'}])}}};
 // talking to the people of the road
 S.talkRoad=n=>{if(n.k==='joss'||n.k==='hilde'){if(S.flags.refMet){S.say([{who:n.name,text:'Hearthvale\'s gates. We will not forget.'}]);return true}
   S.say([{who:'Joss Tanner',text:'Stay back! ...You are living. Gods be thanked. We are out of Goldfield, three days on foot.'},{who:'Hilde Tanner',text:'The dead came up out of the barley. The abbey bells stopped ringing, and then the beacon went out.'},
    {who:'Joss Tanner',text:'Last night we saw a fire in the south, bright as day. Is it true? Is there light in Hearthvale?'},
    {who:S.NAMES[hid(lead())]+' (leader)',text:'What do you tell them?',choices:['Hearthvale stands. Go south, the gates are open'+(S.larder?' (and share food from the larder)':''),'The road south is not safe either. Hide and wait','Ask what they saw on the road ahead'],on:c=>{S.refC=c}}],
    ()=>{S.flags.refMet=1;qstep('road',2);const c=S.refC;
     if(c===0){if(S.larder){S.larder--;S.flags.refFed=1}S.say([{who:'Hilde Tanner',text:'Light in Hearthvale... Joss, did you hear? '+(S.flags.refFed?'And food. Bless you, all of you.':'Come on, before the light fails.')},{who:'Joss Tanner',text:'Take this. My father carved it. A charm against the dark, he said. Maybe it is.'},{who:'Narrator',text:'They hurry south down the road towards the light.'}],()=>{S.gold+=15;S.flags.charm=1;say('Received a carved charm',2,false);for(const k of ['joss','hilde'])S.npc(k).hidden=true})}
     else if(c===1)S.say([{who:'Joss Tanner',text:'Hide? There is nowhere left to hide. ...We will try the woods.'},{who:'Elowen',text:'That was not kind, leader. True, perhaps. Not kind.'}],()=>{for(const k of ['joss','hilde'])S.npc(k).hidden=true})
     else S.say([{who:'Joss Tanner',text:'Dead men by the old waystone, half a day north. They stood still as stones until we passed. Waiting.'},{who:'Aldous',text:'Waiting for whom?'},{who:'Hilde Tanner',text:'Not for us, I think. Go carefully. And thank you.'}],()=>{S.flags.warned=1;for(const k of ['joss','hilde'])S.npc(k).hidden=true})});return true}
  if(n.k==='ada'){S.flags.adaTalk=1;S.say([{who:'Sister Ada',text:'I kept the bells at the Silent Abbey. Before it was silent. The Abbot locked the gates from inside and would not open them, not even for us.'},{who:'Sister Ada',text:'Three nights later the beacon on the hill went dark. We ran. Only a few of us.'},{who:'Aldous',text:'The Order built the abbey around Goldfield\'s barrow-mouth. If the Abbot sealed himself in with it...'},{who:'Sister Ada',text:'Then he is with them now. If you go to Goldfield, go in daylight. If there is any daylight left.'}]);return true}
  if(n.k==='tamsin'){S.say([{who:'Tamsin the peddler',text:'Buyer or bandit? Buyer, good. Hot stew, ten gold. A healing draught, twenty-five. Prices went up when the sun went out.',choices:['Stew (10 gold)','Healing draught (25 gold)','Just looking'],on:c=>{const cost=[10,25,0][c];if(!cost)return;if(S.gold<cost){S.tip('Not enough gold.');return}S.gold-=cost;const L=lead(),t=idx(L.x/T|0,(L.y/T|0)+1);items.set(tiles[t]===0?t:idx(L.x/T|0,L.y/T|0),c?'potion':'food');SFX.treasure()}}]);return true}
  return false};
 S.useRoad=()=>{if(S.map!=='region')return null;
  if(S.camp&&near(S.camp.x,S.camp.y,30))return{label:'Rest by the fire',go:()=>{for(const p of players)if(p.alive)p.hp=Math.max(p.hp,800);S.cp={map:'region',rgn:S.rgn.slice(),x:S.camp.x/T|0,y:(S.camp.y/T|0)+3};jingle(['C4','G4','C5'],.12,1,1.4);S.say([{who:'Narrator',text:'You rest a while by the fire. Wounds close, and the dark feels a little further away.'}])}};
  if(S.camp&&near(S.camp.x+44,S.camp.y+26,28))return{label:'Read the waystone sign',go:()=>{const v=S.vote||'Kingsreach',d=S.DEST[v],[mx,my]=S.where(),ang=Math.atan2(d[1]-my,d[0]-mx),dir=['east','south-east','south','south-west','west','north-west','north','north-east'][((Math.round(ang/(Math.PI/4))%8)+8)%8];
    S.say([{who:'Narrator',text:'Old letters cut into the post, the paint long gone. KINGSREACH, NORTH. SALTMERE, WEST. FENMOOR, EAST. GOLDFIELD ABBEY, UP THE HILL. WHISPERWOOD and IRONSPINE, far north, past the city.'},
     {who:S.NAMES[hid(lead())]+' (leader)',text:'The fellowship chose '+v+'. The road there runs '+dir+'.'},{who:'Brynja',text:'Then that is our road. Four Embers in Maren\'s pouch, six lands in the dark. Let us not waste the light.'}],
     ()=>{qstep('road',5);S.state='kingdom';quest('kingdom','The Kingdom of Aldermere','main',['Travel to '+v+' (follow the arrow and the map)']);S.title('THE ROAD TO '+v.toUpperCase(),'Follow the arrow, or open the map',4200)})}};
  if(S.waystone&&near(S.waystone.x,S.waystone.y,28))return{label:'Look at the old waystone',go:()=>S.say([{who:'Aldous',text:'An Order milestone. The sigil of the Ember, and a line underneath: "Four days to the Father\'s house." Someone has scratched out "Father" and written "Pit".'}])};
  return null};

 // ================= test mode =================
 // For trying things out quickly: open the page with ?test (or turn it on in the pause menu), then press ` (backquote)
 // or the TEST button for the panel. Objectives stay on screen as normal; nothing here changes the story's own rules.
 S.test=/[?&]test\b/.test(location.search)||store.get('crypt-story-test','0')==='1';S.god=false;S.noclip=false;S.fast=false;
 const TPL=[['Village square','village',22,22],['Lantern Inn (door)','village',13,27],['East Gate','village',38,20],['Beacon Hill','village',17,13],['Dawnfire Tower (door)','village',14,12],
  ['Inside the inn','inside',20,30,'inn'],['Inside the tower','inside',26,7,'tower'],['Undercroft','under',5,5],['North Gate','village',21,3],['Road north of the gate','region',21,36,[38,58]]];
 {const P=document.createElement('div');P.id='stTest';P.style.cssText='position:absolute;right:8px;top:54px;z-index:70;width:270px;max-height:80%;overflow:auto;background:#0d0a07ee;border:2px solid #c04a2a;color:#f0dcb0;font:8px/1.7 "Press Start 2P",monospace;padding:8px;display:none;pointer-events:auto';
  P.innerHTML='<div style="color:#ff7a50;margin-bottom:6px">TEST MODE <span style="float:right;cursor:pointer" id="tsX">✕</span></div>'+
   '<label><input type="checkbox" id="tsGod"> God mode (no damage)</label><br><label><input type="checkbox" id="tsClip"> Walk through anything</label><br><label><input type="checkbox" id="tsFast"> Fast walking</label><br>'+
   '<button type="button" id="tsNext" style="margin:6px 0;width:100%">▶ Do the next objective</button><button type="button" id="tsKill" style="width:100%">Clear enemies nearby</button>'+
   '<div style="margin-top:8px;color:#ffd23b">GO TO</div><select id="tsGo" style="width:100%;font:inherit"><option value="">choose a place…</option>'+TPL.map((t,i)=>'<option value="'+i+'">'+t[0]+'</option>').join('')+'</select>'+
   '<div style="margin-top:8px;color:#ffd23b">JUMP IN THE STORY</div><select id="tsJump" style="width:100%;font:inherit"><option value="">choose a point…</option><option value="relit">After the relighting (village, dawn)</option><option value="act2">Act II: out of the North Gate</option><option value="camp">Act II: the Goldfield camp</option><option value="kingdom">Act II: past the crossroads</option></select>'+
   '<div style="margin-top:8px;color:#ffd23b">WEATHER</div><select id="tsWx" style="width:100%;font:inherit"><option value="">as it comes…</option><option>clear</option><option>drizzle</option><option>rain</option><option>storm</option><option>mist</option><option>snow</option></select>'+'<div style="margin-top:8px;color:#ffd23b">WORLD MAP: click to go there</div><canvas id="tsMap" width="254" height="184" style="width:100%;cursor:crosshair;background:#ecdcb2"></canvas>';
  (document.getElementById('screen')||document.body).append(P);
  const B=document.createElement('button');B.id='stTestB';B.type='button';B.textContent='TEST';B.style.cssText='position:absolute;right:8px;top:30px;z-index:70;font:8px "Press Start 2P",monospace;background:#c04a2a;color:#fff;border:0;padding:4px 6px;display:none;cursor:pointer';(document.getElementById('screen')||document.body).append(B);
  for(const el of [P,B])for(const ev of ['pointerdown','keydown','wheel'])el.addEventListener(ev,e=>e.stopPropagation());
  B.onclick=()=>S.testPanel();$s('tsX').onclick=()=>S.testPanel(false);
  $s('tsGod').onchange=e=>{S.god=e.target.checked};$s('tsClip').onchange=e=>{S.noclip=e.target.checked};$s('tsFast').onchange=e=>{S.fast=e.target.checked};
  $s('tsNext').onclick=()=>S.autoStep();$s('tsKill').onclick=()=>S.clearFoes(9999);
  $s('tsGo').onchange=e=>{const t=TPL[+e.target.value];e.target.value='';if(!t)return;if(S.dlg)S.endDlg&&S.endDlg();S.go(t[1],t[2],t[3],t[4])};
  $s('tsWx').onchange=e=>{const k=e.target.value;if(k){S.wx.want=k;S.wx.k=k;S.wx.a=1;S.wx.next=60*600}else S.wx.next=1};
  $s('tsJump').onchange=e=>{const k=e.target.value;e.target.value='';if(k)S.jump(k)};
  $s('tsMap').addEventListener('pointerdown',e=>{const c=e.target,r=c.getBoundingClientRect(),mx=(e.clientX-r.left)/r.width*1800,my=(e.clientY-r.top)/r.height*1300;S.goWorld(mx,my)})}
 S.testPanel=(on)=>{const P=$s('stTest');if(!P)return;const show=on===undefined?P.style.display==='none':on;P.style.display=show?'block':'none';if(show)S.drawTestMap()};
 S.drawTestMap=()=>{const c=$s('tsMap');if(!c||!S.wimg)return;const g=c.getContext('2d');g.drawImage(S.wimg,0,0,c.width,c.height);const [mx,my]=S.where();g.fillStyle='#c0201a';g.beginPath();g.arc(mx/1800*c.width,my/1300*c.height,4,0,7);g.fill()};
 addEventListener('keydown',e=>{if(!S.on||!S.test||e.code!=='Backquote')return;e.preventDefault();e.stopImmediatePropagation();S.testPanel()},true);
 // anywhere on the world map: the region there, at the nearest place you can stand
 S.goWorld=(mx,my)=>{const rx=Math.floor(mx/RX),ry=Math.floor(my/RY),tx=clamp(Math.round((mx-rx*RX)*2),2,MW-3),ty=clamp(Math.round((my-ry*RY)*2),2,MH-3);
  if(rx===HV[0]&&ry===HV[1])S.go('village',22,22);else S.go('region',tx,ty,[rx,ry]);const L=lead();if(L&&boxHit(L.x,L.y,5)){S.noclip=true;$s('tsClip').checked=true;S.tip('Test: you landed somewhere solid, so walking through anything is on.',300)}S.drawTestMap()};
 S.clearFoes=(r)=>{const L=lead();for(const m of mons)if(!m.dead&&!(m.t&&String(m.t).startsWith('npc'))&&MON[m.t]&&Math.hypot(m.x-L.x,m.y-L.y)<r){if(m.t==='boss')hitMon(m,99999,L);else{m.hp=0;hitMon(m,99999,L)}}
  for(let i=gens.length-1;i>=0;i--){const g=gens[i];if(Math.hypot(g.x*T+8-L.x,g.y*T+8-L.y)<r)gens.splice(i,1)}};
 // play the next step for you: finish the conversation, clear the way, walk to the objective and do what is there
 S.autoStep=async()=>{const wait=ms=>new Promise(r=>setTimeout(r,ms));
  for(let k=0;k<40&&S.dlg;k++){const ln=S.dlg.lines[S.dlg.i];next(ln&&ln.choices?0:undefined);await wait(60)}
  if(S.cine){S.cine.t=S.cine.len;await wait(300)}
  let t=S.target();if(!t)return S.tip('Test: no objective to go to here.',200);
  const L=lead();let [x,y]=t.p;
  if(S.map==='region'&&(x<0||y<0||x>=MW*T||y>=MH*T)){const rx=S.rgn[0]+Math.floor(x/(MW*T)),ry=S.rgn[1]+Math.floor(y/(MH*T));x=((x%(MW*T))+MW*T)%(MW*T);y=((y%(MH*T))+MH*T)%(MH*T);S.go('region',Math.floor(x/T),Math.floor(y/T),[rx,ry]);await wait(200);t=S.target();if(t)[x,y]=t.p}
  const ok=(a,b)=>!boxHit(a,b,5),onItem=items&&items.has(tAt(x,y));let px=x,py=y+14;for(const [dx,dy] of (onItem?[[0,0]]:[]).concat([[0,14],[0,-14],[14,0],[-14,0],[0,24],[0,0]]))if(ok(x+dx,y+dy)){px=x+dx;py=y+dy;break}
  for(const p of players)if(p.alive){p.x=px+(p===L?0:(p.i-1.5)*9);p.y=py+(p===L?0:8)}updateCam();await wait(250);
  S.clearFoes(260);await wait(250);
  // some things need a particular hero (Brynja forces gates, Elowen picks locks...): try each until one can
  let u=usable();const hn=/\((Korrin|Brynja|Aldous|Elowen)\)/;
  if(!u||!hn.test(u.label)){const ox=lead().x,oy=lead().y;for(const q of players){if(!q.alive||q===lead())continue;swapTo(q.i);const nl=lead();nl.x=ox;nl.y=oy;await wait(60);const u2=usable();if(u2&&hn.test(u2.label)){u=u2;break}if(!u)u=u2}}
  if(u){u.go();await wait(100);if(S.skipMove)S.skipMove();await wait(100)}else{const n=S.npcs.find(n=>(S.npcVis?S.npcVis(n):!n.hidden)&&Math.hypot(n.x-L.x,n.y-L.y)<40);if(n)talk(n)}
  for(let k=0;k<40&&S.dlg;k++){const ln=S.dlg.lines[S.dlg.i];next(ln&&ln.choices?0:undefined);await wait(60)}};
 // jump to a point in the story: set what would have happened by then
 S.jump=k=>{if(S.dlg)for(let i=0;i<60&&S.dlg;i++){const ln=S.dlg.lines[S.dlg.i];next(ln&&ln.choices?0:undefined)}if(S.cine){S.cine.t=S.cine.len}
  for(const q of Object.values(S.Q))if(q.type==='main'){q.done=true;q.step=q.steps.length}
  Object.assign(S.flags,{relit:1,northOpen:1,door:1,u2:1,bone:1,seal1:1,seal2:1,keeper:1});
  if(k==='relit'){S.state='free';quest('ready','Ready the Fellowship','main',['Help the villagers if you wish, then talk to Maren on Beacon Hill']);S.go('village',15,13);return}
  S.vote=S.vote||'Whisperwood';
  if(k==='act2'){S.go('village',21,3);S.startAct2();return}
  if(k==='camp'||k==='kingdom'){S.go('village',21,3);S.startAct2();const q=S.Q.road;q.step=3;S.flags.refMet=1;S.flags.amb=2;const c=EV.camp,r=rOf(c),tt=tileIn(c,r);
   S.go('region',tt[0],tt[1]+3,r);if(k==='kingdom'){q.step=4;const s=S.waystone||S.camp;if(s)for(const p of players){p.x=s.x;p.y=s.y+20}}}};
 window.__story={ev:src=>eval(src),S,usable,talk,next,get G(){return{items,players,mons,pads,padTo,shots,ac,V3}},get lead(){return lead()}};
}
