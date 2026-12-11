#!/usr/bin/env python3
"""Rebuild story-preview/index.html from the live game (index.html) plus the Story Mode layer (story.js).
Run from the repository root:  python3 story-preview/build_story.py
Each hook below must match exactly once; if the engine changes and a hook no longer matches, the build stops and says which."""
import pathlib, sys
root = pathlib.Path(__file__).resolve().parent.parent
src = (root / 'index.html').read_text()
block = (root / 'story-preview' / 'story.js').read_text()

def after(s, start, needle):
    i = s.index(start); j = s.index(needle, i); return j

HOOKS = [
    ("function genLevel(n){tilesVer++;", "function genLevel(n){if(STORY.on){STORY.gen();return}tilesVer++;"),
    ("function step(){\n frame++;calcViews();stepDescend();keyWatch();", "function step(){if(STORY.on&&STORY.hold())return;\n frame++;calcViews();stepDescend();keyWatch();if(STORY.on)STORY.tick();"),
    ("if(++p.dt>=60){p.dt=0;hurt(p,1,true);if(!p.alive)continue}", "if(!STORY.on&&++p.dt>=60){p.dt=0;hurt(p,1,true);if(!p.alive)continue}"),
    ("if(!players.some(q=>q.alive))gameOverPending=true}", "if(!players.some(q=>q.alive)){if(STORY.on)STORY.wipe();else gameOverPending=true}}"),
    ("const bossName=m=>TIERS[m.tier||0]+BOSSES[m.bt].name;", "const bossName=m=>m.nm||TIERS[m.tier||0]+BOSSES[m.bt].name;"),
    (" {const t=safeSpot(m.x,m.y);if(t>=0)items.set(t,'xkey')}\n say('The guardian is slain!',3)}", " if(STORY.on){STORY.bossDown(m);return}\n {const t=safeSpot(m.x,m.y);if(t>=0)items.set(t,'xkey')}\n say('The guardian is slain!',3)}"),
    ("function addGold(p,v){if(", "function addGold(p,v){if(STORY.on){STORY.gold+=Math.round(v);return}if("),
    ("try{render();loopErr=", "try{if(STORY.on)STORY.render();else render();loopErr="),
    ("p.nick=(NAMES[i]&&NAMES[i].nick)||'';NICKS[p.nick]=p.h.name})}", "p.nick=STORY.on?STORY.NAMES[i]:((NAMES[i]&&NAMES[i].nick)||'');NICKS[p.nick]=p.h.name})}"),
    ("function applyCustoms(){if(NET.role==='client')return;", "function applyCustoms(){if(NET.role==='client'||STORY.on)return;"),
    # Story Mode speaks the announcer's lines with recorded voices, never the browser's voice
    ("function speak(t,prio=1){if(muted)return;loadNameBufs();const now=performance.now();if(spoke[t]&&now-spoke[t]<6000)return;spoke[t]=now;", "function speak(t,prio=1){if(muted)return;loadNameBufs();const now=performance.now();if(spoke[t]&&now-spoke[t]<6000)return;spoke[t]=now;if(STORY.on&&STORY.speak&&STORY.speak(t,prio))return;"),
    # Story Mode heroes use their own recorded battle sounds instead of the stock ones
    ("(p.vt=p.vt||{})[kind]=frame}if(heroRec(p,kind))return;f()}", "(p.vt=p.vt||{})[kind]=frame}if(STORY.on&&STORY.heroSnd&&STORY.heroSnd(p,kind))return;if(heroRec(p,kind))return;f()}"),
    # a model can be lit from a point other than its own position (Story Mode houses are placed at their centre, which is indoors)
    ("gl.uniform2f(P.U.uLp,clamp((o.x-lr[0])/V3.cw,0,1),clamp((o.z-lr[1])/V3.ch,0,1));", "gl.uniform2f(P.U.uLp,clamp(((o.lx!==undefined?o.lx:o.x)-lr[0])/V3.cw,0,1),clamp(((o.lz!==undefined?o.lz:o.z)-lr[1])/V3.ch,0,1));"),
    # a low ambient light for models (Story Mode outdoors at night), so buildings read as shapes in the dark instead of black blocks
    ("uniform vec4 uTint;uniform float uSh;uniform sampler2D uDk;", "uniform vec4 uTint;uniform float uSh;uniform float uAmbS;uniform sampler2D uDk;"),
    ("  c+=base*acc*1.35;", "  c+=base*acc*1.35;c=max(c,base*uAmbS);"),
    # Story Mode can add lights of its own (the Dawnfire beacon) that light the figures and models near them
    (" V3.lgF=frame;V3.lg=A;return A}", " if(STORY.on&&STORY.lights)STORY.lights(A);V3.lgF=frame;V3.lg=A;return A}"),
    # Story Mode has recorded music of its own, so the synth music stays silent
    ("function updateMusic(){if(!ac)return;let want=null;", "function updateMusic(){if(!ac)return;if(typeof STORY==='object'){playSong(null);return}let want=null;"),
    # cutscenes and conversations keep the best picture quality this device started at (close shots show every lost pixel)
    ("V3.lt=now;return G3Q[V3.q]}", "V3.lt=now;if(V3.q0==null)V3.q0=V3.q;if(typeof STORY==='object'&&STORY.on&&(STORY.cine||STORY.dc)&&STORY.gfx!==0){V3.qT=now;return G3Q[Math.max(V3.q,V3.q0)]}return G3Q[V3.q]}"),
    # cutscenes and conversations draw at full screen resolution (above the usual 1920 cap), so close shots stay sharp
    ("*Q.res,400,1920)),h=Math.round(w*VH/VW);", "*Q.res,400,(typeof STORY==='object'&&STORY.on&&(STORY.cine||STORY.dc))?3200:1920)),h=Math.round(w*VH/VW);"),
    # heroes and bosses always use their detailed model in Story Mode (near the switch-over distance a boss flickered between the two)
    ("(o.hero||o.key[0]==='b'?110:75)", "(o.hero||o.key[0]==='b'?(STORY.on?1e9:110):75)"),
    # surface textures drawn finer during Story Mode cutscenes and conversations (close shots no longer show big texture squares)
    ("float tx(float m,vec2 uv,out float gl){gl=0.0;vec2 q=floor(uv*2.6);", "uniform float uTexD;float tx(float m,vec2 uv,out float gl){gl=0.0;vec2 q=floor(uv*(uTexD>0.5?uTexD:2.6));"),
    ("<title>DarkBarrow</title>", "<title>DarkBarrow Story Mode preview</title>"),
    # houses, the tower and anything else Story Mode adds to the 3D scene
    ("for(const g of gens){const X=g.x*T+8,Z=g.y*T+9;if(!inR(X,Z,24))continue;", "if(STORY.on)STORY.models(add,inR);for(const g of gens){const X=g.x*T+8,Z=g.y*T+9;if(!inR(X,Z,24))continue;"),
    # outdoors there is no cave ceiling, and walls stay house-height when the camera comes down low
    ("V3.growT=clamp((110-ey)/65,0,1);V3.ceil=ey<G3.CEIL-5&&V3.growT>.999}", "V3.growT=clamp((110-ey)/65,0,1);V3.ceil=ey<G3.CEIL-5&&V3.growT>.999;if(STORY.on&&STORY.outdoor()){V3.growT=0;V3.ceil=false}}"),
    # cutscenes can point the camera somewhere other than the hero
    ("const tAt=(px,py)=>{const x=Math.floor(px/T),y=Math.floor(py/T);return x<0||y<0||x>=MW||y>=MH?-1:x+y*MW};", "const tAt=(px,py)=>{const x=Math.floor(px/T),y=Math.floor(py/T);return x<0||y<0||x>=MW||y>=MH?(typeof STORY==='object'&&STORY.on&&x>=-1&&y>=-1&&x<=MW&&y<=MH?STORY.edgeT(x,y):-1):x+y*MW};"),
    ("rock(-E2,-E2,W2+E2,0);rock(-E2,H2,W2+E2,H2+E2);rock(-E2,0,0,H2);rock(W2,0,W2+E2,H2)}", "if(!(STORY.on&&STORY.outdoor())){rock(-E2,-E2,W2+E2,0);rock(-E2,H2,W2+E2,H2+E2);rock(-E2,0,0,H2);rock(W2,0,W2+E2,H2)}}"),
    ("function aiInput(p){const o=aiInput0(p);", "function aiInput(p){if(STORY.on&&(STORY.cine||(STORY.dlg&&STORY.dlgBlocks())))return{dx:0,dy:0,fire:false,magic:false};return STORY.on&&STORY.aiWrap?STORY.aiWrap(p,aiInputE):aiInputE(p)}\nfunction aiInputE(p){const o=aiInput0(p);"),
    ("function hitMon(m,d,p,kind){const mu=resOf(m,kind);d*=mu;", "function hitMon(m,d,p,kind){const mu=resOf(m,kind);d*=mu;if(STORY.on&&p&&p.ai)d*=STORY.aiDmg;"),
    ("function drawArrows3(){if(state!=='play'||!tiles)return;const me=V3.fol;for(const p of players){if(p===me||", "function drawArrows3(){if(state!=='play'||!tiles)return;const me=V3.fol;for(const p of players){if(p===me||(STORY.on&&p.ai)||"),
    ("gl.bindBuffer(gl.ARRAY_BUFFER,V3.bStat);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(v),gl.STATIC_DRAW);V3.nStat=v.length/10}", "if(STORY.on&&STORY.g3post)STORY.g3post(v);if(V3.capture){V3.capture(v);return}V3.lastV=v;gl.bindBuffer(gl.ARRAY_BUFFER,V3.bStat);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(v),gl.STATIC_DRAW);V3.nStat=v.length/10}"),
    ("gl.disable(gl.BLEND);gl.bindTexture(gl.TEXTURE_2D,V3.tMap);gl.bindBuffer(gl.ARRAY_BUFFER,V3.bStat);attrs();gl.drawArrays(gl.TRIANGLES,0,V3.nStat);", "gl.disable(gl.BLEND);gl.bindTexture(gl.TEXTURE_2D,V3.tMap);gl.bindBuffer(gl.ARRAY_BUFFER,V3.bStat);attrs();gl.drawArrays(gl.TRIANGLES,0,V3.nStat);if(STORY.on&&STORY.ground3)STORY.ground3(gl,W,attrs);"),
    ("function input(i){if(NET.role==='host'&&NET.own[i])return remoteIn(i);", "function input(i){if(STORY.on&&((STORY.dlg&&!STORY.cine&&STORY.dlgBlocks())||STORY.tr||STORY.climb||STORY.cine))return{dx:0,dy:0,fire:false,magic:false};if(NET.role==='host'&&NET.own[i])return remoteIn(i);"),
    ("  for(let f=0;f<3;f++)for(const lo of [true,false]){const kk='c:'+k+f,k2=lo?kk+'~lo':kk;if(!MESH[k2]&&!BQ.has(k2))BQ.set(k2,{key:kk,make:()=>charModel(o,f,-1),lo})}}\n return L}", "  for(let f=0;f<3;f++)for(const lo of [true,false]){const kk='c:'+k+f,k2=lo?kk+'~lo':kk;if(!MESH[k2]&&!BQ.has(k2))BQ.set(k2,{key:kk,make:()=>charModel(o,f,-1),lo})}}\n if(STORY.on&&STORY.animTalk)STORY.animTalk(L);return L}"),
    ("function hurt(p,a,raw){if(!p.alive||", "function hurt(p,a,raw){if(STORY.on&&STORY.god)return;if(!p.alive||"),
    ("function tryMove(e,nx,ny,isP){", "function tryMove(e,nx,ny,isP){if(STORY.on&&isP&&e.ai&&STORY.map==='region'&&(e.x<-4||e.y<-4||e.x>MW*T+4||e.y>MH*T+4)){e.x=nx;e.y=ny;return true}if(STORY.on&&STORY.noclip&&isP&&!e.ai){e.x=clamp(nx,-12,MW*T+12);e.y=clamp(ny,-12,MH*T+12);return true}"),
    ("const fr=e.mv?1+((frame>>3)&1):0,sa=frame-(e.shotT", "const fr=(e.mv||e.smv)?1+((frame>>3)&1):0,sa=frame-(e.shotT"),
    ("const fly=!isP&&(FLYERS.has(e.t)||(e.t==='boss'&&BOSSES[e.bt].fly));", "const fly=!isP&&(FLYERS.has(e.t)||(e.t==='boss'&&BOSSES[e.bt].fly));if(STORY.on&&!fly&&STORY.stepOK&&!STORY.stepOK(e,nx,ny))return false;"),
    ("V3.proj=(x,y,h=0)=>{const w=", "V3.proj=(x,y,h=0)=>{if(STORY.on&&STORY.gh)h+=STORY.gh(x,y);const w="),
    ("const put=(w,h,dx,dy,ac,g,lift,ax,az,tw,draw,sil,fixed)=>{", "const put=(w,h,dx,dy,ac,g,lift,ax,az,tw,draw,sil,fixed)=>{if(STORY.on&&STORY.gh)lift+=STORY.gh(ax,az);"),
    ("let eye=[tx-fw[0]*dcp,D*Math.sin(p),tz-fw[1]*dcp],look=[tx,0,tz]", "const GHc=STORY.on&&STORY.camH?STORY.camH():0;let eye=[tx-fw[0]*dcp,D*Math.sin(p)+GHc,tz-fw[1]*dcp],look=[tx,GHc,tz]"),
    ("if(lpOn){const pv=[V3.fx,12,V3.fz]", "if(lpOn){const pv=[V3.fx,12+GHc,V3.fz]"),
    ("const sl=(p.slow>0?.5:1)", "const sl=(STORY.on&&STORY.snowK?STORY.snowK():1)*(p.slow>0?.5:1)"),
    ("   g3composite(gl,FB.t);for(let i=0;i<3;i++)gl.enableVertexAttribArray(i);g3drawModels(gl,M,ML,V3.lr,rt,fw,true)}\n  else g3drawModels(gl,M,ML,V3.lr,rt,fw);", "   g3composite(gl,FB.t);for(let i=0;i<3;i++)gl.enableVertexAttribArray(i);g3drawModels(gl,M,ML,V3.lr,rt,fw,true)}\n  else g3drawModels(gl,M,ML,V3.lr,rt,fw);if(STORY.on&&STORY.glowThrough)STORY.glowThrough(gl,ML,g3silhouettes);"),
    ("else if(V3.z<=.06){", "else if(V3.z<=.06||STORY.on){"),
    ("if(camOf().inv)lv=-lv;", "if(camOf().inv)lv=-lv;if(STORY.on&&STORY.lookV)lv+=STORY.lookV();"),
    ("V3.eye=eye;V3.dsh=", "if(STORY.on&&STORY.camClamp)STORY.camClamp(eye,look);V3.eye=eye;V3.dsh="),
    ("uniform sampler2D uTex;uniform sampler2D uDk;", "uniform float uFarDa;uniform vec4 uFogC;uniform vec2 uFogR;uniform vec3 uEyeF;uniform sampler2D uTex;uniform sampler2D uDk;"),
    ("float da=mix(1.0,d.a,e);", "float da=mix(uFarDa,d.a,e);"),
    ("gl_FragColor=vec4(o,fp?c.a*(1.0-W):c.a);}", "o=mix(o,uFogC.rgb,clamp((length(vec3(vSP.x,vPY,vSP.y)-uEyeF)-uFogR.x)/max(uFogR.y,1.0),0.0,uFogC.a));gl_FragColor=vec4(o,fp?c.a*(1.0-W):c.a);}"),
    ("uniform vec3 uLD;uniform vec4 uTint;", "uniform vec4 uFogC;uniform vec2 uFogR;uniform vec3 uEyeF;uniform vec3 uLD;uniform vec4 uTint;"),
    ("gl_FragColor=vec4(mix(c,vec3(1.0),uTint.r),uTint.a);}", "c=mix(c,uFogC.rgb,clamp((length(vW-uEyeF)-uFogR.x)/max(uFogR.y,1.0),0.0,uFogC.a));gl_FragColor=vec4(mix(c,vec3(1.0),uTint.r),uTint.a);}"),
    ("gl.uniform2f(W.U.uEL,V3.lr[2]/V3.cw,V3.lr[3]/V3.ch);", "gl.uniform2f(W.U.uEL,V3.lr[2]/V3.cw,V3.lr[3]/V3.ch);if(typeof STORY==='object'&&STORY.fogSet)STORY.fogSet(gl,W.p,true);"),
    ("gl.useProgram(P.p);gl.uniform3f(P.U.uEye,V3.eye[0],V3.eye[1],V3.eye[2]);", "gl.useProgram(P.p);gl.uniform3f(P.U.uEye,V3.eye[0],V3.eye[1],V3.eye[2]);if(typeof STORY==='object'&&STORY.fogSet)STORY.fogSet(gl,P.p,false);"),
    ("rest=s=>st?[s*4.45*w,-s*st*1.5,6.1]:[s*4.3*w,.75,6.5]", "rest=s=>(window.GEST)?[s*window.GEST[s>0?1:0][0]*w,window.GEST[s>0?1:0][1],window.GEST[s>0?1:0][2]]:st?[s*4.45*w,-s*st*1.5,6.1]:[s*4.3*w,.75,6.5]"),
    ("ctx=dyg;try{drawTileFx(rx0,rz0,RW,RH);", "ctx=dyg;try{drawTileFx(rx0,rz0,RW,RH);if(STORY.on&&STORY.dynFloor)STORY.dynFloor(ctx,rx0,rz0,RW,RH);"),
    ("function updateDisc(){if(!tiles)return;", "function updateDisc(){if(typeof STORY==='object'&&STORY.on){DISC=null;return}if(!tiles)return;"),
    ("cam.x=clamp(x/a.length-VW/2,0,MW*T-VW);cam.y=clamp(y/a.length-VH/2,0,MH*T-VH)}", "if(STORY.on&&STORY.open2D&&STORY.open2D()){cam.x=x/a.length-VW/2;cam.y=y/a.length-VH/2}else{cam.x=clamp(x/a.length-VW/2,0,MW*T-VW);cam.y=clamp(y/a.length-VH/2,0,MH*T-VH)}}"),
    ("function render2D(){ctx.setTransform(RS*VS.s,0,0,RS*VS.s,VS.x*RS,VS.y*RS);", "function render2D(){if(STORY.on&&STORY.z2D&&!V3.on&&!VS.on&&STORY.open2D&&STORY.open2D())return STORY.z2D(render2Dx);render2Dx()}\nfunction render2Dx(){ctx.setTransform(RS*VS.s,0,0,RS*VS.s,VS.x*RS,VS.y*RS);"),
    ("$('zIn').hidden=$('zOut').hidden=$('camBtn').hidden=!playing||!V3.on;", "$('zIn').hidden=$('zOut').hidden=!playing||(!V3.on&&!STORY.on);$('camBtn').hidden=!playing||!V3.on;"),
    ("drawDark(cx,cy);drawFog(cx,cy);", "if(STORY.on&&STORY.hbRoofs2D)STORY.hbRoofs2D(ctx,cx,cy);drawDark(cx,cy);drawFog(cx,cy);"),
    ("function ambientLevel(){return ", "function ambientLevel(){if(STORY.on&&STORY.inB)return Math.min(.93,(theme&&theme.amb?theme.amb+.12:.7)+.24);return "),
    (" for(const sc of sconces)if(sc.lit)light(", " if(STORY.on&&STORY.hbLights)for(const q of STORY.hbLights())light(q[0]-cx,q[1]-cy,q[2],q[3],q[4]);\n for(const sc of sconces)if(sc.lit)light("),
    ("drawDecor2D(cx,cy);drawSconces(cx,cy);", "drawDecor2D(cx,cy);if(STORY.on&&STORY.props2D)STORY.props2D(ctx,cx,cy);drawSconces(cx,cy);"),
    ("ctx.drawImage(mc,cx*RS,cy*RS,VW*RS,VH*RS,0,0,VW,VH);", "if(STORY.on&&STORY.draw2DNb)STORY.draw2DNb(ctx,cx,cy);ctx.drawImage(mc,cx*RS,cy*RS,VW*RS,VH*RS,0,0,VW,VH);"),
    ("attribute vec3 aP;attribute vec2 aT;attribute vec2 aL;attribute float aS;attribute vec2 aC;uniform mat4 uM;", "attribute vec3 aP;attribute vec2 aT;attribute vec2 aL;attribute float aS;attribute vec2 aC;uniform mat4 uM;uniform float uTmV;uniform vec2 uWave;"),
    ("void main(){vec3 p=aP;vWl=0.0;", "void main(){vec3 p=aP;if(abs(aS-2.96)<.004||abs(aS-2.97)<.004){float amp=abs(aS-2.96)<.004?uWave.x:uWave.y;p.y+=(sin(p.x*.05+uTmV*.045)*.6+sin(p.z*.07-uTmV*.034+p.x*.02)*.4)*amp;}vWl=0.0;"),
    ("}else c=texture2D(uTex,vT);if(c.a<0.04)discard;", "}else c=texture2D(uTex,vT);if(vF>0.5&&vF<1.5&&(abs(vS-.96)<.004||abs(vS-.97)<.004)){float sea=abs(vS-.96)<.004?1.0:0.0;vec2 wp=vSP*0.045;float t=uTm*0.004;float n=vn2(wp+vec2(t,t*.6))*.6+vn2(wp*2.7-vec2(t*1.3,t*.4))*.4;vec3 deep=mix(vec3(.05,.13,.17),vec3(.03,.09,.16),sea),lite=mix(vec3(.17,.31,.36),vec3(.13,.26,.37),sea);vec3 col=mix(deep,lite,smoothstep(.3,.85,n));col+=smoothstep(.8,.95,vn2(wp*6.0+vec2(t*2.0,-t)))*.12;c=vec4(col/max(vS,.5),1.0);}if(vMat>0.5&&vMat<2.5&&uFarDa>-1.0){float u=(vSP.x+vSP.y)*.06,v=vPY*.11;float n=vn2(vec2(u,v*.6))*.55+vn2(vec2(u*2.3+3.1,v*1.7))*.3+vn2(vec2(u*6.0,v*5.0))*.15;vec3 col;if(vMat<1.5){float st=sin(vPY*.42+n*4.0+vn2(vec2(u*.5,1.7))*3.0)*.5+.5;float ck=max(smoothstep(.46,.5,abs(fract(u*1.3+n*.8)-.5)),smoothstep(.47,.5,abs(fract(v*.9+n*1.3+u*.2)-.5))*.7)*smoothstep(.3,.7,vn2(vec2(u*3.0,v*.7)));col=mix(vec3(.22,.21,.19),vec3(.55,.51,.44),smoothstep(.15,.85,n));col=mix(col*.78,col*vec3(1.12,1.04,.92),st);col*=1.0-.6*ck;col*=.85+.3*smoothstep(.2,.8,vn2(vec2(u*.35,v*.25+2.0)));col=mix(col,vec3(.24,.28,.18),smoothstep(.62,.8,vn2(vec2(u*1.5,v*1.2+4.0)))*.45);}else{col=mix(vec3(.22,.17,.12),vec3(.33,.26,.17),n);col*=.82+.18*smoothstep(0.0,10.0,fract(vPY/16.0)*16.0);col=mix(col,vec3(.26,.32,.18),smoothstep(.6,.85,vn2(vec2(u*2.0,v*2.0+9.0)))*.5);}c=vec4(col/max(vS,.5),1.0);}if(c.a<0.04)discard;"),
    ("if(v===7){const ph=frame*.04+t;", "if(v===7){if(typeof STORY==='object'&&STORY.on&&ctx===dyg)continue;const ph=frame*.04+t;"),
    ("function g3follow(){", "function g3follow(){if(STORY.on&&STORY.camFol)return STORY.camFol;"),
    # outdoors the view reaches the horizon (the far scenery sits up to about 6000 units away)
    ("m4persp(C.fov,asp,lpOn?3:6,1600)", "m4persp(C.fov,asp,lpOn?3:6,STORY.on&&STORY.outdoor()?6600:1600)"),
    # the sky, drawn first into the 3D frame
    ("g3vp(gl);gl.clearColor(0,0,0,1);gl.depthMask(true);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);", "g3vp(gl);gl.clearColor(0,0,0,1);gl.depthMask(true);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);if(STORY.on)STORY.sky(gl);"),
    # roofs painted into the 2D map art
    ("function renderMap(){mg.clearRect(0,0,mc.width,mc.height);for(let y=0;y<MH;y++)for(let x=0;x<MW;x++)drawTile(x,y)}", "function renderMap(){mg.clearRect(0,0,mc.width,mc.height);for(let y=0;y<MH;y++)for(let x=0;x<MW;x++)drawTile(x,y);if(STORY.on)STORY.paint2D()}"),
    # objective markers on the overlay map
    (" c.restore()}\n/* the overlays for the whole screen when it isn't split", " if(STORY.on)STORY.mapMark(c,ox,oy,sc,cs);c.restore()}\n/* the overlays for the whole screen when it isn't split"),
    # the guide arrow and villager markers in the play view
    ("function drawParty(cx,cy){if(state!=='play'||!tiles)return;", "function drawParty(cx,cy){if(state!=='play'||!tiles)return;if(STORY.on)STORY.guide(cx,cy);"),
    # controller: Talk / use and Story journal are their own controls, listed in the controls menu and remappable
    ("['wsw','Switch weapon'],", "['wsw','Switch weapon'],['talk','Talk / use / next line (Story Mode)'],['journal','Story journal (Story Mode)'],['jump','Jump (Story Mode)'],"),
    ("wsw:{t:'b',i:3},", "wsw:{t:'b',i:3},talk:{t:'b',i:3},jump:{t:'b',i:5},"),
    ("fire:[{t:'b',i:0},{t:'b',i:5}],", "fire:{t:'b',i:0},"),
    ("map:padOn(g,map.map),", "map:padOn(g,map.map),talk:padOn(g,map.talk),journal:padOn(g,map.journal),jump:padOn(g,map.jump),"),
    # the pause menu opens the journal too
    ('<button class="big alt" id="quit" type="button">Quit to heroes</button>', '<button class="big alt" id="quit" type="button">Quit to heroes</button>\'+(STORY.on?STORY.pauseHtml():\'\')+\''),
    ("$('res').onclick=togglePause;", "$('res').onclick=togglePause;if(STORY.on)STORY.pauseWire();"),
    ("refreshCards();refreshContinue();requestAnimationFrame(loop);", "refreshCards();refreshContinue();\n" + block + "\nrequestAnimationFrame(loop);"),
]
out = src
for a, b in HOOKS:
    n = out.count(a)
    if n != 1:
        sys.exit(f'hook matched {n} times: {a[:80]!r}')
    out = out.replace(a, b)
(root / 'story-preview' / 'index.html').write_text(out)
print('built story-preview/index.html', len(out))
