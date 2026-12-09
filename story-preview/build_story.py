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
    ("<title>DarkBarrow</title>", "<title>DarkBarrow Story Mode preview</title>"),
    # houses, the tower and anything else Story Mode adds to the 3D scene
    ("for(const g of gens){const X=g.x*T+8,Z=g.y*T+9;if(!inR(X,Z,24))continue;", "if(STORY.on)STORY.models(add,inR);for(const g of gens){const X=g.x*T+8,Z=g.y*T+9;if(!inR(X,Z,24))continue;"),
    # outdoors there is no cave ceiling, and walls stay house-height when the camera comes down low
    ("V3.growT=clamp((110-ey)/65,0,1);V3.ceil=ey<G3.CEIL-5&&V3.growT>.999}", "V3.growT=clamp((110-ey)/65,0,1);V3.ceil=ey<G3.CEIL-5&&V3.growT>.999;if(STORY.on&&STORY.outdoor()){V3.growT=0;V3.ceil=false}}"),
    # cutscenes can point the camera somewhere other than the hero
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
    ("['wsw','Switch weapon'],", "['wsw','Switch weapon'],['talk','Talk / use / next line (Story Mode)'],['journal','Story journal (Story Mode)'],"),
    ("wsw:{t:'b',i:3},", "wsw:{t:'b',i:3},talk:{t:'b',i:3},"),
    ("map:padOn(g,map.map),", "map:padOn(g,map.map),talk:padOn(g,map.talk),journal:padOn(g,map.journal),"),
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
