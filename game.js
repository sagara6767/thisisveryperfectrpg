const canvas = document.getElementById('screen');
const ctx = canvas.getContext('2d', { alpha: false });
ctx.imageSmoothingEnabled = false;

const TILE = 16, WORLD_W = 76, WORLD_H = 54, INTRO_W = 98, INTRO_H = 68, CABIN_X = 88, CABIN_Y = 10;
const held = new Set();
const player = { x: 8.5, y: 36, face: 'down', hp: 100, maxHp: 100, moving: false, swing: 0, swingFace: 'down', swingLength: .3, invulnerable: 0, skillEffect: 0, dashTime: 0, dashCooldown: 0, dashX: 0, dashY: 0, bowCooldown: 0 };
const enemies = [];
const trees = [];
const effects = [];
const stageHazards = [];
const forestSecrets=[{id:'satchel',kind:'satchel',x:29.5,y:49,found:false},{id:'marker',kind:'marker',x:49,y:28.5,found:false},{id:'fireflies',kind:'fireflies',x:73,y:39.5,found:false},{id:'mushrooms',kind:'mushrooms',x:82.5,y:30,found:false}];
const hiddenGate={discovered:false};
const villageDungeonGate={x:58.5,y:19.5};
const xpDrops = [];
const lootDrops = [];
const bossProjectiles = [];
const enemyProjectiles = [];
const bossRifts = [];
const bossClones = [];
const bossSlashEffects = [];
const bossWaves = [];
let bossZone = null;
let bossDomain = null;
let cinematic = null, postCinematicFade = 0, finalEndingBackdropScene = null;
const playerArrows = [];
const rarityNames=['커먼','레어','에픽','레전더리','하이퍼','슈퍼하이퍼','갓','종결'];
const rarityClasses=['common','rare','epic','legendary','hyper','superhyper','god','endgame'];
const skillKinds=['cleave','volley','lance','earthshatter','astral','phantom'];
const skillNames=['\uC218\uD638\uC790\uC758 \uCC38\uACA9','\uC5F0\uC18D \uD3ED\uD48D','\uCC28\uC6D0 \uAD00\uD1B5\uCC3D','\uB300\uC9C0 \uD30C\uAD34','\uBCC4\uBB34\uB9AC','\uADF8\uB9BC\uC790 \uB3C4\uC57D'];
const skillDescriptions=['\uC55E\uC744 \uB113\uAC8C \uBCA0\uC5B4\uB0B8\uB2E4','\uD654\uC0B4 \uB2E4\uC12F \uBC1C\uC744 \uC5F0\uC18D \uBC1C\uC0AC\uD55C\uB2E4','\uC77C\uC9C1\uC120\uC758 \uC801\uC744 \uAD00\uD1B5\uD55C\uB2E4','\uC8FC\uBCC0\uC5D0 \uAC15\uD55C \uCDA9\uACA9\uD30C\uB97C \uC77C\uC73C\uD0A8\uB2E4','\uAC00\uAE4C\uC6B4 \uC801\uC744 \uCD94\uC801\uD574 \uD0C0\uACA9\uD55C\uB2E4','\uC55E\uC73C\uB85C \uB3C4\uC57D\uD574 \uC801\uC744 \uAE09\uC2B5\uD55C\uB2E4'];
const skillRankPower=[1,1.18,1.38,1.62,1.9,2.2,2.55,2.95];
const skillRankColors=['#d9c99f','#83bed0','#bb8bdc','#e7bd62','#e77b4c','#e2679d','#f0e684','#fff5df'];
const MAX_GEAR_LEVEL=20;
const items=[
  {id:'sword-1',name:'숲지기 검',type:'weapon',kind:'sword',rank:0,level:1,power:2,equipped:true},
  {id:'armor-1',name:'여행자 갑옷',type:'armor',rank:0,level:1,defense:0,equipped:true},
  {id:'bow-1',name:'숲의 사냥꾼 활',type:'weapon',kind:'bow',rank:0,level:1,equipped:false},
  {id:'anvil',name:'휴대용 모루',type:'anvil'}
];
let xp=0, gold=25, potionCooldown=0, potionCooldownMax=8, skillCooldown=0, anvil=null, anvilPrimed=false, placingAnvil=false, forgeFusionMode=false, forgeItemId=null, inventoryOpen=false, forgeOpen=false, forgePremium=false, shopOpen=false, shopMode='buy', cameraX=0, cameraY=0;
const villageBuildings=[{id:'market',x:27.5,y:20.7,color:'#8b5d3d'},{id:'inn',x:34.5,y:16.5,color:'#786448'},{id:'forge',x:42,y:20.3,color:'#55534b'},{id:'homeA',x:29.5,y:29.3,color:'#806044'},{id:'homeB',x:40,y:29.2,color:'#6d6149'}];
const villageNpcs=[
  {id:'merchant',role:'merchant',x:27.5,y:23.15,color:'#a54f3d',hair:'#46382b',talk:0},
  {id:'smith',role:'smith',x:42,y:23.1,color:'#555b62',hair:'#493b30',talk:0},
  {id:'elder',role:'resident',x:34.5,y:20.5,color:'#6e8051',hair:'#c7b994',talk:0},
  {id:'farmer',role:'resident',x:32,y:31,color:'#927b46',hair:'#493629',talk:0},
  {id:'traveler',role:'resident',x:45,y:25,color:'#58677a',hair:'#302a27',talk:0}
];
const marketStock=[
  {name:'숲지기 검',type:'weapon',kind:'sword',rank:0,cost:32},{name:'순찰자의 창',type:'weapon',kind:'spear',rank:1,cost:78},
  {name:'달빛 사냥활',type:'weapon',kind:'bow',rank:2,cost:185},{name:'황혼의 전투도끼',type:'weapon',kind:'axe',rank:3,cost:420},
  {name:'현자의 지팡이',type:'weapon',kind:'staff',rank:2,cost:210},{name:'잎맥 흉갑',type:'armor',rank:0,cost:28},
  {name:'수정 수호갑',type:'armor',rank:2,cost:175},{name:'대형 회복 물약',type:'potion',heal:50,cost:18},{name:'특급 회복 물약',type:'potion',heal:100,cost:42}
];
const villagerTalk={
  elder:['숲길은 마을 서쪽에서 오두막까지 이어져 있단다.','던전에서 주운 유물은 등급이 높을수록 비싸게 팔리지.'],
  farmer:['요즘 숲에 검을 든 몬스터가 부쩍 늘었어.','마을 우물물은 던전보다 훨씬 안전하다고!'],
  traveler:['상인은 장비도 팔고 던전 전리품도 사 줘.','동쪽 숲에서 돌무더기 사이로 이상한 빛이 새어 나오는 걸 봤어.','강한 장비를 구하면 다음 던전이 한결 수월할 거야.']
};
let gameMode='mainMenu', menuReturnMode='intro', currentWorldId=null, currentWorldName='', lobbyUnlocked=false, activeStage=0, stageKills=0, boss=null, currentMap='intro', statsOpen=false;
const completedStages=new Set();
const stageData=[['\uC232\uC758 \uB358\uC804','FOREST','\uD30C\uBA78\uC758 \uAC80\uC0AC'],['\uC5B4\uB460\uC758 \uB3D9\uAD74','CAVE','\uC5B4\uB460\uC758 \uAC00\uB514\uC5B8'],['\uACF5\uD5C8\uC758 \uC6B0\uC8FC\uD68C\uB791','VOID','\uCC28\uC6D0 \uADE0\uC5F4\uC790'],['\uC804\uAE30\uB3C4\uC2DC','VOLTAGE CITY','\uC804\uB825\uC758 \uC2E0'],['\uC2EC\uC5F0\uC758 \uC131','ABYSS','\uACF5\uD5C8\uC758 \uC655']];
const stageRoutes=[
  [[8,46],[20,49],[32,44],[21,40],[12,35],[25,31],[40,34],[51,30],[40,26],[29,23],[37,19],[50,21],[60,17],[52,13],[60,9],[69,9]],
  [[8,46],[16,49],[26,45],[36,48],[46,43],[38,38],[27,40],[17,35],[27,31],[40,34],[51,29],[42,24],[31,26],[38,20],[51,22],[61,17],[54,12],[63,9],[69,9]],
  [[8,46],[20,49],[30,44],[39,48],[48,42],[57,46],[67,39],[75,42],[84,34],[74,28],[64,32],[55,26],[66,21],[77,25],[88,19],[98,22],[105,12]],
  [[8,46],[17,49],[29,46],[40,49],[52,44],[44,39],[32,41],[21,36],[30,32],[42,35],[54,31],[48,25],[37,27],[44,21],[56,23],[63,17],[56,12],[65,9],[69,9]],
  [[8,64],[8,75],[8,88],[38,88],[46,82],[76,82],[84,90],[116,90],[124,80],[154,80],[162,86],[194,86],[202,76],[232,76],[244,68],[257,68],
   [238,62],[210,62],[202,70],[172,70],[164,60],[134,60],[126,66],[96,66],[88,56],[58,56],[50,62],[22,62],[10,54],
   [30,48],[60,48],[68,54],[98,54],[106,44],[136,44],[144,50],[174,50],[182,40],[212,40],[220,46],[250,46],[257,38],
   [238,32],[208,32],[200,38],[170,38],[162,28],[132,28],[124,34],[94,34],[86,24],[56,24],[48,30],[18,30],[10,22],
   [32,16],[62,16],[70,22],[100,22],[108,12],[138,12],[146,18],[176,18],[184,8],[214,8],[222,14],[250,14],[257,10]]
];
function finalRouteLength(){const pts=stageRoutes[4];let n=0;for(let i=0;i<pts.length-1;i++)n+=Math.hypot(pts[i+1][0]-pts[i][0],pts[i+1][1]-pts[i][1]);return n}
const finalGateDistances=[.16,.32,.48,.64,.8].map(n=>finalRouteLength()*n);
const finalEncounterProgress=[.075,.14,.235,.285,.385,.445,.535,.595,.685,.745,.835,.895,.955].map(n=>finalRouteLength()*n);
const finalEncounters=[];
const finalGates=[];
let finalPuzzleStep=0,finalPuzzleSolved=false;
function finalRouteProgress(x=player.x,y=player.y){const pts=stageRoutes[4];let walked=0,best=Infinity,progress=0;for(let i=0;i<pts.length-1;i++){const [ax,ay]=pts[i],[bx,by]=pts[i+1],dx=bx-ax,dy=by-ay,len=Math.hypot(dx,dy),t=clamp(((x-ax)*dx+(y-ay)*dy)/(len*len),0,1),dist=Math.hypot(x-(ax+dx*t),y-(ay+dy*t));if(dist<best){best=dist;progress=walked+len*t}walked+=len}return progress}
function finalRoutePoint(progress){const pts=stageRoutes[4];let left=progress;for(let i=0;i<pts.length-1;i++){const [ax,ay]=pts[i],[bx,by]=pts[i+1],len=Math.hypot(bx-ax,by-ay);if(left<=len)return {x:ax+(bx-ax)*left/len,y:ay+(by-ay)*left/len};left-=len}return {x:pts.at(-1)[0],y:pts.at(-1)[1]}}
function finalRouteTangent(progress){const pts=stageRoutes[4];let left=progress;for(let i=0;i<pts.length-1;i++){const dx=pts[i+1][0]-pts[i][0],dy=pts[i+1][1]-pts[i][1],len=Math.hypot(dx,dy);if(left<=len)return {x:dx/len,y:dy/len};left-=len}const a=pts.at(-2),b=pts.at(-1),len=Math.hypot(b[0]-a[0],b[1]-a[1]);return {x:(b[0]-a[0])/len,y:(b[1]-a[1])/len}}
const colors = ['#344f32','#3c5935','#405f38','#49653d','#526a40','#405839'];
const backgroundMusic=new Audio('assets/배경음악.mp3'),bossMusic=new Audio('assets/보스효과음.mp3'),finalBossDeathMusic=new Audio('assets/최종보스죽인음.wav'),hiddenDungeonMusic=new Audio('assets/16%20Creeper%20Woods.mp3'),hiddenEntrySound=new Audio('assets/secret%20place.wav');
backgroundMusic.loop=true;backgroundMusic.volume=.32;bossMusic.loop=true;bossMusic.volume=.42;finalBossDeathMusic.loop=true;finalBossDeathMusic.volume=.58;finalBossDeathMusic.preload='auto';hiddenDungeonMusic.loop=true;hiddenDungeonMusic.volume=.32;hiddenDungeonMusic.preload='auto';hiddenEntrySound.volume=.75;hiddenEntrySound.preload='auto';
let musicUnlocked=false,currentMusic=null,musicStarting=false;
let width = 640, height = 360, lastTime = 0, toastTimer, kills = 0;
let hitStop=0, cameraShake=0, attackCooldown=0, paused=false;
const damageTexts=[];
let randSeed = 90731;
function rand(){ randSeed = (randSeed * 16807) % 2147483647; return (randSeed - 1) / 2147483646; }
function clamp(n,a,b){ return Math.max(a,Math.min(b,n)); }
function stageWorldWidth(stage=activeStage){return stage===3?112:stage===5?265:WORLD_W}
function currentWorldWidth(){return currentMap==='village'?68:currentMap==='hiddenDungeon'?108:activeStage>0?stageWorldWidth():INTRO_W}
function currentWorldHeight(){return currentMap==='village'?52:currentMap==='hiddenDungeon'?80:activeStage===5?100:activeStage>0?WORLD_H:INTRO_H}
function startCurrentMusic(){if(!musicUnlocked||!currentMusic||!currentMusic.paused||musicStarting)return;musicStarting=true;currentMusic.play().catch(()=>{}).finally(()=>{musicStarting=false})}
function syncMusic(force=false){if(gameMode==='endingCinematic'){syncCinematicMusic();return}const target=gameMode==='dungeon'&&currentMap==='hiddenDungeon'?hiddenDungeonMusic:gameMode==='dungeon'&&boss&&boss.active&&!boss.defeated?bossMusic:backgroundMusic;if(target!==currentMusic){if(currentMusic)currentMusic.pause();currentMusic=target;if(target===bossMusic){target.currentTime=0;target.volume=.42}else if(target===hiddenDungeonMusic){target.currentTime=0;target.volume=.32}startCurrentMusic()}else startCurrentMusic()}
function syncCinematicMusic(){if(!musicUnlocked||!cinematic)return;if(cinematic.type==='finalBossDeath'||cinematic.type==='villagePeace'){if(currentMusic!==finalBossDeathMusic){backgroundMusic.pause();bossMusic.pause();finalBossDeathMusic.currentTime=0;currentMusic=finalBossDeathMusic}finalBossDeathMusic.volume=.58;startCurrentMusic()}}
function startFinalBossCutsceneMusic(){backgroundMusic.pause();bossMusic.pause();if(currentMusic!==finalBossDeathMusic)finalBossDeathMusic.currentTime=0;currentMusic=finalBossDeathMusic;finalBossDeathMusic.volume=.58;if(musicUnlocked)startCurrentMusic()}
function playHiddenDungeonEntrySound(){if(!musicUnlocked)return;hiddenEntrySound.pause();hiddenEntrySound.currentTime=0;hiddenEntrySound.play().catch(()=>{})}
function unlockMusic(){musicUnlocked=true;syncMusic(true)}
addEventListener('pointerdown',unlockMusic,{once:true});addEventListener('keydown',unlockMusic,{once:true});

function pathPointDistance(x,y){
  const pts = [[8,36],[15,39],[21,36],[29,41],[36,37],[42,30],[50,33],[56,26],[62,30],[69,23],[74,26],[79,20],[84,20],[88,10]];
  let best = Infinity;
  for(let i=0;i<pts.length-1;i++){
    const [ax,ay]=pts[i],[bx,by]=pts[i+1], dx=bx-ax,dy=by-ay;
    const t=clamp(((x-ax)*dx+(y-ay)*dy)/(dx*dx+dy*dy),0,1);
    best=Math.min(best,Math.hypot(x-(ax+t*dx),y-(ay+t*dy)));
  }
  return best;
}
function villageRoadDistance(x,y){const paths=[[20,24,47,24],[34,14,34,47],[26,29,44,29]];let best=Infinity;for(const [ax,ay,bx,by] of paths){const dx=bx-ax,dy=by-ay,t=clamp(((x-ax)*dx+(y-ay)*dy)/(dx*dx+dy*dy),0,1);best=Math.min(best,Math.hypot(x-(ax+t*dx),y-(ay+t*dy)))}return best}
function isClearing(x,y){ return (x>CABIN_X-10&&x<CABIN_X+6&&y>CABIN_Y-6&&y<CABIN_Y+7)||(x>4&&x<12&&y>32&&y<40); }
function inWater(x,y){ return ((x-42)/6)**2+((y-49)/4)**2<1; }
function initWorld(){
  for(let y=0;y<INTRO_H;y++) for(let x=0;x<INTRO_W;x++){
    const d=pathPointDistance(x+.5,y+.5), clearing=isClearing(x,y), water=inWater(x,y);
    const secretClear=forestSecrets.some(secret=>Math.hypot(secret.x-(x+.5),secret.y-(y+.5))<1.7);
    if(!water&&!clearing&&!secretClear&&d>3.4&&rand()<.22){
      const scale=rand()<.22?1.25:rand()<.35?.78:1;
      trees.push({x:x+.5,y:y+.55,scale,shade:Math.floor(rand()*4),blockX:x+.5,blockY:y+.82});
    }
  }
}
function initVillageWorld(){
  trees.length=0;randSeed=739103;
  for(let y=0;y<52;y++)for(let x=0;x<68;x++){
    const px=x+.5,py=y+.5,town=px>20&&px<49&&py>12&&py<36,gateClear=Math.hypot(px-villageDungeonGate.x,py-villageDungeonGate.y)<3.5,road=villageRoadDistance(px,py)<2.4;
    if(!town&&!gateClear&&!road&&rand()<.31){const scale=rand()<.24?1.25:rand()<.28?.82:1;trees.push({x:px,y:py+.05,scale,shade:Math.floor(rand()*4),blockX:px,blockY:py+.32,villageTree:true})}
  }
}
function stagePathDistance(x,y){
  if(currentMap==='hiddenDungeon'){
    const pts=[[7,72],[15,68],[20,61],[31,63],[38,55],[29,49],[40,43],[52,48],[62,39],[54,32],[65,26],[74,32],[83,24],[77,17],[88,13],[98,10]];let best=Infinity;
    for(let i=0;i<pts.length-1;i++){const [ax,ay]=pts[i],[bx,by]=pts[i+1],dx=bx-ax,dy=by-ay,t=clamp(((x-ax)*dx+(y-ay)*dy)/(dx*dx+dy*dy),0,1);best=Math.min(best,Math.hypot(x-(ax+t*dx),y-(ay+t*dy)))}return best;
  }
  const pts=stageRoutes[(activeStage||1)-1];let best=Infinity;
  for(let i=0;i<pts.length-1;i++){const [ax,ay]=pts[i],[bx,by]=pts[i+1],dx=bx-ax,dy=by-ay,t=clamp(((x-ax)*dx+(y-ay)*dy)/(dx*dx+dy*dy),0,1);best=Math.min(best,Math.hypot(x-(ax+t*dx),y-(ay+t*dy)))}return best;
}
function initStageForest(stage=activeStage){
  trees.length=0;randSeed=48193+stage*7919;
  const mapWidth=stageWorldWidth(stage);
  const mapHeight=stage===5?100:WORLD_H;
  for(let y=0;y<mapHeight;y++)for(let x=0;x<mapWidth;x++){
    const d=stagePathDistance(x+.5,y+.5),clearing=(x>3&&x<13&&y>41&&y<51)||(x>mapWidth-14&&x<mapWidth-3&&y>4&&y<15);
    if(!clearing&&d>2.8&&rand()<(stage===4?.23:.34)){const scale=rand()<.3?1.3:rand()<.25?.78:1;trees.push({x:x+.5,y:y+.55,scale,shade:Math.floor(rand()*4),blockX:x+.5,blockY:y+.82})}
  }
  initStageHazards(stage);
}
function resetFinalDungeon(){finalGates.length=0;for(let i=0;i<finalGateDistances.length;i++){const point=finalRoutePoint(finalGateDistances[i]);finalGates.push({progress:finalGateDistances[i],x:point.x,y:point.y,index:i,active:false,cleared:false,spawned:false})}finalEncounters.length=0;for(let i=0;i<finalEncounterProgress.length;i++)finalEncounters.push({progress:finalEncounterProgress[i],index:i,spawned:false});finalPuzzleStep=0;finalPuzzleSolved=false}
function updateFinalDungeon(){
  if(activeStage!==5||gameMode!=='dungeon'||!boss||boss.active)return;
  if(!finalGates.length){resetFinalDungeon();const savedProgress=finalRouteProgress();for(const gate of finalGates){if(gate.progress<savedProgress-5){gate.spawned=true;gate.cleared=true}else if(enemies.some(e=>e.finalWave===gate.index)){gate.spawned=true;gate.active=true}}for(const encounter of finalEncounters)if(encounter.progress<savedProgress-10)encounter.spawned=true;if(savedProgress>finalGateDistances[2]+5)finalPuzzleSolved=true}
  const progress=finalRouteProgress();
  for(const encounter of finalEncounters){if(encounter.spawned||progress<encounter.progress)continue;encounter.spawned=true;const p=finalRoutePoint(Math.max(0,encounter.progress-3)),count=encounter.index%3===2?7:6,roster=['boneGuard','graveArcher','riftWraith','cryptBrute','boneGuard','graveArcher','riftWraith'];for(let i=0;i<count;i++){const side=i%2?1:-1,row=Math.floor(i/2),type=roster[(i+encounter.index)%roster.length],e=makeFinalEnemy(p.x+side*(.48+row*.34),p.y+(row%2?-.55:.55),stageKills+i,type);e.finalDormant=true;e.finalEncounter=encounter.index;if(encounter.index%3===2&&i===3){e.hp=e.maxHp=390;e.riftElite=true}enemies.push(e);burst(e.x*TILE,e.y*TILE,'#a987b8')}say(encounter.index%3===2?'\uC554\uD751\uC758 \uAC70\uC778\uACFC \uBC31\uACE8 \uBB34\uB9AC\uAC00 \uB2E4\uAC00\uC628\uB2E4':'\uBC31\uACE8 \uC218\uD638\uB300\uAC00 \uAE38\uC744 \uB9C9\uC558\uB2E4');return}
  for(const gate of finalGates){
    if(gate.cleared)continue;
    if(progress>=gate.progress-5&&!gate.spawned){
      gate.spawned=true;gate.active=true;
      const spawnProgress=Math.max(0,Math.min(gate.progress-5.2,progress-.6)),p=finalRoutePoint(spawnProgress),tangent=finalRouteTangent(spawnProgress),normal={x:-tangent.y,y:tangent.x};
      const roster=['boneGuard','graveArcher','cryptBrute','riftWraith','boneGuard','graveArcher','cryptBrute','riftWraith'];for(let i=0;i<8;i++){const side=(i-3.5)*.34;let ex=p.x+normal.x*side,ey=p.y+normal.y*side;if(blocked(ex,ey)){ex=p.x;ey=p.y}const enemy=makeFinalEnemy(ex,ey,stageKills+i,roster[(i+gate.index)%roster.length]);enemy.finalDormant=false;enemy.finalWave=gate.index;enemies.push(enemy);burst(enemy.x*TILE,enemy.y*TILE,'#d3b0ed')}
      say(gate.index===2?'\uC218\uD638\uBB38\uC774 \uB2EB\uD614\uB2E4 \u00B7 \uC801\uC744 \uCC98\uCE58\uD558\uACE0 \uB8EC \uC21C\uC11C\uB97C \uCC3E\uC544\uB77C':'\uC218\uD638\uBB38\uC774 \uB2EB\uD614\uB2E4 \u00B7 \uC18C\uD658\uB41C \uC801\uC744 \uBAA8\uB450 \uCC98\uCE58\uD558\uB77C');return;
    }
    if(gate.active&&!enemies.some(e=>e.alive&&e.finalWave===gate.index)){
      if(gate.index===2&&!finalPuzzleSolved){if(!gate.puzzleReady){gate.puzzleReady=true;say('\uBCBD\uD654\uC758 \uC21C\uC11C: \uBCF4\uB77C\uBE5B \u2192 \uAE08\uBE5B \u2192 \uB179\uC0C9 \u2192 \uCCAD\uB85D\uBE5B \u00B7 F\uB85C \uB8EC\uC744 \uB20C\uB7EC\uB77C')}}
      else{gate.active=false;gate.cleared=true;say('\uBD09\uC778\uC774 \uD480\uB838\uB2E4 \u00B7 \uAE38\uC774 \uC5F4\uB838\uB2E4')}
    }
    break;
  }
  if(finalGates.every(g=>g.cleared)&&progress>finalRouteLength()-45&&boss&&!boss.active){boss.active=true;boss.timer=1.4;boss.patternIndex=0;document.getElementById('boss-hud').hidden=false;updateBossHud();updateQuest();say('\uC554\uD751 \uC131\uBB38\uC774 \uC5F4\uB9AC\uACE0 \uC2EC\uC5F0\uC758 \uC655\uC774 \uC131\uC5D0\uC11C \uC5B4\uB09C\uB2E4');cameraShake=Math.max(cameraShake,.4)}
}
function updateFinalQuest(){if(gameMode!=='dungeon'||activeStage!==5)return;const gate=finalGates.find(g=>!g.cleared);document.getElementById('quest').textContent=boss?.active?'\uC2EC\uC5F0\uC758 \uC655 \uCC98\uCE58':gate?.puzzleReady?'\uB8EC \uC21C\uC11C \uD37C\uC990 \uD574\uACB0':gate?'\uBD09\uC778\uBB38 \uC218\uD638\uC790 \uCC98\uCE58':'\uC2EC\uC5F0\uC758 \uC655\uC5D0\uAC8C \uC804\uC9C4'}
function finalPuzzleRunes(gate){return [-11,-8.5,-6,-3.5].map((offset,index)=>({index,...finalRoutePoint(gate.progress+offset)}))}
function drawFinalDungeon(camX,camY){if(activeStage!==5)return;for(const gate of finalGates){if(gate.cleared)continue;const x=gate.x*TILE-camX,y=gate.y*TILE-camY,sealed=gate.active,tangent=finalRouteTangent(gate.progress),angle=Math.atan2(tangent.y,tangent.x)+Math.PI/2;ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.globalAlpha=sealed?.96:.3;rect(-45,-13,90,26,sealed?'#261d2b':'#443b45');rect(-39,-10,78,20,sealed?'#70526f':'#817b70');rect(-33,-6,66,12,sealed?'#302335':'#5b5750');for(let i=-2;i<=2;i++){rect(i*13-2,-9,4,18,sealed?(i%2?'#d095b2':'#c4a06e'):'#a59a80')}if(sealed){ctx.globalAlpha=.8;rect(-43,-15,86,2,'#e0a8c6');rect(-43,13,86,2,'#e0a8c6')}ctx.restore();if(gate.index===2&&gate.puzzleReady&&!finalPuzzleSolved){const colors=['#d3b86e','#83b3a0','#aa82bd','#779b67'];for(const rune of finalPuzzleRunes(gate)){const sx=rune.x*TILE-camX,sy=rune.y*TILE-camY,done=rune.index<finalPuzzleStep;ctx.globalAlpha=.28;rect(sx-14,sy-14,28,28,'#e2d5c1');ctx.globalAlpha=.95;rect(sx-9,sy-9,18,18,colors[rune.index]);rect(sx-5,sy-5,10,10,done?'#fff2be':'#292538');rect(sx-2,sy-2,4,4,done?'#fff9dc':colors[rune.index]);ctx.globalAlpha=.9;ctx.fillStyle='#fff3d4';ctx.font='bold 9px monospace';ctx.textAlign='center';ctx.fillText(String(rune.index+1),sx,sy-13)}}ctx.globalAlpha=1}}
function interactFinalDungeon(){const gate=finalGates[2];if(!gate?.puzzleReady||finalPuzzleSolved||Math.hypot(player.x-gate.x,player.y-gate.y)>12)return false;const runes=finalPuzzleRunes(gate),rune=runes.reduce((best,item)=>Math.hypot(item.x-player.x,item.y-player.y)<Math.hypot(best.x-player.x,best.y-player.y)?item:best,runes[0]);if(Math.hypot(rune.x-player.x,rune.y-player.y)>2.1){say('\uBC1D\uAC8C \uBE5B\uB098\uB294 \uB8EC \uC704\uC5D0 \uC11C\uC11C F\uB97C \uB204\uB974\uC138\uC694');return true}const sequence=[2,0,3,1];if(rune.index!==sequence[finalPuzzleStep]){finalPuzzleStep=0;say('\uB8EC \uC21C\uC11C\uAC00 \uB2E4\uB974\uB2E4 \u00B7 \uBCF4\uB77C\uBE5B \u2192 \uAE08\uBE5B \u2192 \uB179\uC0C9 \u2192 \uCCAD\uB85D\uBE5B');return true}finalPuzzleStep++;burst(rune.x*TILE,rune.y*TILE,'#e8d69b');if(finalPuzzleStep>=sequence.length){finalPuzzleSolved=true;say('\uB8EC \uD37C\uC990 \uD574\uC81C \u00B7 \uBD09\uC778\uC774 \uBB34\uB108\uC9C4\uB2E4');cameraShake=Math.max(cameraShake,.35)}else say(`\uC88B\uC544! ${finalPuzzleStep}/4`);return true}
function initHiddenDungeon(){
  trees.length=0;stageHazards.length=0;randSeed=273481;
  for(let y=0;y<80;y++)for(let x=0;x<108;x++){const d=stagePathDistance(x+.5,y+.5);if(d>2.7&&rand()<.16)trees.push({x:x+.5,y:y+.55,scale:.8+rand()*.45,shade:Math.floor(rand()*4),blockX:x+.5,blockY:y+.82,riftStone:true})}
}
function initStageHazards(stage){
  stageHazards.length=0;const points=[[[25,46],[37,32],[54,21]],[[24,46],[42,34],[54,22]],[[29,46],[57,44],[75,34],[95,20]],[[24,46],[42,34],[55,25]],[[76,82],[172,70],[96,54],[182,40],[94,34],[176,18]]][stage-1],kind=['roots','void','rubble','electric','void'][stage-1];
  for(const [x,y] of points)stageHazards.push({x,y,kind,timer:rand()*2.8,period:kind==='roots'?3.4:2.8,radius:stage===5?1.65:1.35,damage:[8,10,12,14,12][stage-1],hit:false});
}
function updateStageHazards(dt){for(const h of stageHazards){h.timer+=dt;if(h.timer>=h.period+1){h.timer=0;h.hit=false}h.warning=h.timer>=h.period-.9;h.active=h.timer>=h.period;if(h.active&&!h.hit&&Math.hypot(player.x-h.x,player.y-h.y)<h.radius){h.hit=true;const source={roots:'\uAC00\uC2DC \uB369\uAD74',frost:'\uC5BC\uC74C \uBD84\uCD9C',rubble:'\uB099\uC11D',ember:'\uC6A9\uC554 \uBD84\uCD9C',electric:'\uAC10\uC804 \uBC14\uB2E5',void:'\uACF5\uD5C8 \uADE0\uC5F4'};damagePlayer(h.damage,source[h.kind])}}}
function drawStageHazards(camX,camY){for(const h of stageHazards){const x=h.x*TILE-camX,y=h.y*TILE-camY,r=h.radius*TILE,colors={roots:['#8b6946','#bd8052'],frost:['#73999b','#d6ece8'],rubble:['#9b7953','#e2c27e'],ember:['#a8472e','#ffd07a'],electric:['#357b83','#9afaff'],void:['#76517f','#d7a5e5']}[h.kind],active=h.active,warning=h.warning;ctx.globalAlpha=active?.82:warning?.52:.22;for(let i=0;i<20;i++){const a=i*Math.PI/10,rr=active?r*.9:warning?r*(.55+Math.sin(performance.now()/75)*.12):r*.6;rect(x+Math.cos(a)*rr-2,y+Math.sin(a)*rr-2,5,5,active?colors[1]:colors[0])}if(active){rect(x-r*.25,y-r*.25,r*.5,r*.5,colors[0])}ctx.globalAlpha=1}}
function makeSwordsman(x,y,phase=0,stage=activeStage){const hp=[55,68,78,96,112][stage-1];return {type:stage===2?'darkWarrior':stage===3?'voidEye':stage===4?'stormRaider':'swordsman',x,y,spawnX:x,spawnY:y,hp,maxHp:hp,phase,stage,alive:true,flash:0,dying:0,pushX:0,pushY:0,attackCooldown:.6+rand(),swing:0,teleportCooldown:3+rand()*3}}
function makeFinalEnemy(x,y,phase,type){const e=makeSwordsman(x,y,phase,5),hp={boneGuard:950,graveArcher:720,riftWraith:850,cryptBrute:2100}[type]||800;e.type=type;e.hp=e.maxHp=hp;e.attackCooldown=.8+rand();return e}
initWorld();

function resize(){
  width=Math.max(240,Math.ceil(innerWidth/2)); height=Math.max(160,Math.ceil(innerHeight/2));
  canvas.width=width; canvas.height=height;
  ctx.imageSmoothingEnabled=false;
}
addEventListener('resize',resize); resize();

function drawGround(camX,camY){
  const startX=Math.floor(camX/TILE)-1,startY=Math.floor(camY/TILE)-1;
  const endX=Math.ceil((camX+width)/TILE)+1,endY=Math.ceil((camY+height)/TILE)+1;
  const dungeon=currentMap.startsWith('stage')||currentMap==='hiddenDungeon',village=currentMap==='village',palettes=[
    {base:'#202b27',path:['#716c5a','#625f50','#797461'],ground:['#27352d','#303b30','#343d31','#2a3832'],detail:'#536044'},
    {base:'#17151d',path:['#514a55','#45414c','#615664'],ground:['#211f29','#282530','#302b38','#1d2028'],detail:'#65506f'},
    {base:'#11101c',path:['#322a43','#29233a','#463457'],ground:['#191827','#201c31','#252039','#171725'],detail:'#604678'},
    {base:'#202a30',path:['#555d60','#62696b','#4a5559'],ground:['#29363a','#303c40','#263237','#344145'],detail:'#66828a'},
    {base:'#292633',path:['#62586a','#524a60','#70647a'],ground:['#312e3b','#393342','#3e3748','#2c303b'],detail:'#786382'}
  ][activeStage-1]||{base:'#243a2c',path:['#8b7955','#917d59','#9a855f'],ground:colors,detail:'#597144'};
  if(activeStage===5&&currentMap==='stage5'){palettes.base='#100f15';palettes.path=['#343039','#29262f','#403640'];palettes.ground=['#19171f','#211d25','#262129','#171820'];palettes.detail='#51404a'}
  if(currentMap==='hiddenDungeon'){palettes.base='#171923';palettes.path=['#51475b','#463b54','#66556a'];palettes.ground=['#252530','#292833','#302c38','#222630'];palettes.detail='#8c6da1'}
  if(village){palettes.base='#33392d';palettes.path=['#81745a','#73684f','#8c7c5c'];palettes.ground=['#46533a','#4d583c','#414d37','#526041'];palettes.detail='#68724a'}
  ctx.fillStyle=dungeon||village?palettes.base:'#243a2c';ctx.fillRect(0,0,width,height);
  const mapWidth=currentWorldWidth(),mapHeight=currentWorldHeight();
  for(let ty=Math.max(0,startY);ty<Math.min(mapHeight,endY);ty++) for(let tx=Math.max(0,startX);tx<Math.min(mapWidth,endX);tx++){
    const sx=tx*TILE-camX,sy=ty*TILE-camY;
    const seed=(tx*73+ty*197+tx*ty*13)%colors.length;
    const d=dungeon?stagePathDistance(tx+.5,ty+.5):village?villageRoadDistance(tx+.5,ty+.5):pathPointDistance(tx+.5,ty+.5), water=!dungeon&&!village&&inWater(tx+.5,ty+.5);
    if(water){
      ctx.fillStyle=(tx+ty)%4===0?'#536a61':'#485f58';ctx.fillRect(sx,sy,TILE+1,TILE+1);
      if((tx*3+ty)%5===0){ctx.fillStyle='#819084';ctx.fillRect(sx+3,sy+5,5,1)}
      continue;
    }
    if(dungeon&&d<2.05){
      ctx.fillStyle=palettes.path[(tx+ty)%palettes.path.length];ctx.fillRect(sx,sy,TILE+1,TILE+1);
      if((tx*5+ty)%4===0){ctx.fillStyle=palettes.detail;ctx.fillRect(sx+3,sy+5,4,2)}
      if((tx+ty*2)%9===0){ctx.fillStyle=palettes.base;ctx.fillRect(sx+10,sy+11,3,2)}
    }else if(!dungeon&&d<2.25){
      ctx.fillStyle=village?palettes.path[(tx+ty)%palettes.path.length]:(tx+ty)%5===0?'#8b7955':(tx+ty)%3===0?'#917d59':'#9a855f';ctx.fillRect(sx,sy,TILE+1,TILE+1);
      ctx.fillStyle=village?'#b2a17b':'#ad986d'; if((tx*7+ty)%4===0)ctx.fillRect(sx+3,sy+10,2,1);
      if((tx+ty*3)%7===0){ctx.fillStyle=village?'#5e5944':'#746749';ctx.fillRect(sx+10,sy+4,2,2)}
    }else{
      ctx.fillStyle=dungeon||village?palettes.ground[seed%palettes.ground.length]:colors[seed];ctx.fillRect(sx,sy,TILE+1,TILE+1);
      const n=(tx*31+ty*17)%7;
      ctx.fillStyle=dungeon||village?(n<3?palettes.detail:palettes.base):(n<3?'#597144':'#2c482f');ctx.fillRect(sx+(n*2+3)%13,sy+(n*3+2)%13,1,2);
      if(n===5){ctx.fillStyle=dungeon||village?palettes.path[0]:'#87945a';ctx.fillRect(sx+10,sy+11,1,1)}
    }
  }
  if(village){for(let ty=Math.max(0,startY);ty<Math.min(mapHeight,endY);ty++)for(let tx=Math.max(0,startX);tx<Math.min(mapWidth,endX);tx++)if(villageRoadDistance(tx+.5,ty+.5)<.8){const sx=tx*TILE-camX,sy=ty*TILE-camY;ctx.fillStyle=(tx+ty)%4===0?'#81745a':'#73684f';ctx.fillRect(sx,sy,TILE+1,TILE+1);if((tx*3+ty)%5===0){ctx.fillStyle='#a39470';ctx.fillRect(sx+4,sy+7,3,2)}}}
  // Dappled light makes the canopy feel layered without hiding the trail.
  ctx.save();
  const drift=Math.sin(performance.now()/3400)*8;
  const shafts=dungeon?(currentMap==='hiddenDungeon'?[[.16,.12,24,.2],[.73,.08,30,.26],[.45,.3,18,.16]]:activeStage===3?[[.16,.12,22,.22],[.73,.08,26,.28],[.45,.3,17,.17]]:[[.18,.04,20,.24],[.78,.12,25,.2]]):[[.12,.07,28,.42],[.77,.02,42,.48],[.54,.28,20,.35]];
  if(dungeon&&(activeStage===3||currentMap==='hiddenDungeon')){for(let i=0;i<(currentMap==='hiddenDungeon'?46:22);i++){const sx=(i*97+Math.floor(performance.now()/(currentMap==='hiddenDungeon'?150:90))%97)%width,sy=(i*53+Math.floor(performance.now()/140)%53)%height;rect(sx,sy,currentMap==='hiddenDungeon'?2:1,currentMap==='hiddenDungeon'?2:1,i%3?'#8c78b7':'#e2c5ff')}}
  for(const [x,y,w,a] of shafts){ctx.fillStyle=(activeStage===3||currentMap==='hiddenDungeon')&&!village?`rgba(146,100,200,${a*.12})`:activeStage===4?`rgba(112,222,226,${a*.16})`:activeStage===5?`rgba(145,125,151,${a*.12})`:`rgba(211,191,128,${a*.11})`;ctx.beginPath();ctx.moveTo(width*x+drift,height*y);ctx.lineTo(width*x+w+drift,height*y);ctx.lineTo(width*x+w*2,height);ctx.lineTo(width*x-w,height);ctx.fill()}
  if(activeStage===5&&currentMap==='stage5')drawFinalCastle(camX,camY);
  ctx.restore();
}

function drawFinalCastle(camX,camY){
  const t=performance.now()/1000,left=244*TILE-camX,base=14*TILE-camY,mid=255*TILE-camX;
  // A black keep, broken curtain wall and narrow gate silhouette dominate the final arena.
  ctx.save();ctx.globalAlpha=.98;
  ctx.fillStyle='#09090f';ctx.beginPath();ctx.moveTo(left-28,base);ctx.lineTo(left-14,base-132);ctx.lineTo(left+8,base-132);ctx.lineTo(left+20,base-170);ctx.lineTo(left+43,base-170);ctx.lineTo(left+55,base-132);ctx.lineTo(left+128,base-132);ctx.lineTo(left+140,base-184);ctx.lineTo(left+165,base-184);ctx.lineTo(left+179,base-132);ctx.lineTo(left+232,base-132);ctx.lineTo(left+246,base-163);ctx.lineTo(left+269,base-163);ctx.lineTo(left+283,base);ctx.closePath();ctx.fill();
  rect(left-18,base-132,275,18,'#15131c');rect(left-22,base-117,283,7,'#211b25');
  for(let i=0;i<13;i++){const x=left-16+i*22;rect(x,base-143-(i%4===1?12:0),12,17,'#0c0b12');rect(x+2,base-139-(i%4===1?12:0),3,8,'#17131c')}
  // Two watchtowers and the central gate have layered stone, slit windows and iron teeth.
  for(const [x,w,h] of [[left+3,48,142],[left+113,56,193],[left+220,46,152]]){rect(x-5,base-h+8,w+10,h-5,'#0b0a11');rect(x,base-h,w,h,'#1d1821');rect(x+5,base-h+7,w-10,h-10,'#29212a');rect(x+8,base-h+12,4,h-18,'#120f17');rect(x+w-12,base-h+12,4,h-18,'#120f17');for(let n=0;n<Math.floor(w/12);n++)rect(x+n*12,base-h-7,7,10,'#16121b');rect(x+w*.45,base-h+22,6,19,'#09090f');rect(x+w*.47,base-h+23,2,17,`rgba(167,91,91,${.3+.18*Math.sin(t*2+x)})`)}
  rect(mid-23,base-73,46,73,'#07070c');rect(mid-18,base-68,36,68,'#17121a');rect(mid-13,base-61,26,61,'#09090e');rect(mid-4,base-58,8,58,'#36212b');rect(mid-2,base-55,4,52,`rgba(151,61,74,${.24+.18*Math.sin(t*2.4)})`);rect(mid-31,base-75,62,6,'#47333a');
  // Bone piles line the approach, leaving the central trail open.
  for(let side of [-1,1])for(let i=0;i<7;i++){const x=mid+side*(46+i%3*9),y=base-2-(i%2)*3,skull= i%3===0;ctx.globalAlpha=.68+(i%3)*.08;rect(x-8,y-2,18,4,'#d0c9b7');rect(x-4,y-5,10,3,'#aaa392');rect(x+3,y-7,7,4,skull?'#c9c1ae':'#888274');if(skull){rect(x+4,y-6,2,2,'#18151a');rect(x+8,y-6,2,2,'#18151a');rect(x+5,y-2,5,2,'#e4dcc8')}else{rect(x-7,y-6,5,3,'#e0d9c9');rect(x+10,y-1,4,2,'#c1b9a8')}}
  // Low drifting ash and cold red light make the keep feel occupied by something old.
  for(let i=0;i<12;i++){const x=(mid-150+(i*47+t*(i%2?4:-2))%300),y=base-36-(i*31%118);ctx.globalAlpha=.18+.12*Math.sin(t*2+i);rect(x,y,9+i%7,1,'#93828e')}
  ctx.globalAlpha=1;ctx.restore();
}

function rect(x,y,w,h,color){ctx.fillStyle=color;ctx.fillRect(Math.round(x),Math.round(y),w,h)}
function drawTree(t,camX,camY){
  const x=Math.round(t.x*TILE-camX),y=Math.round(t.y*TILE-camY),s=t.scale;
  if(x<-52*s||x>width+52*s||y<-70*s||y>height+30*s)return;
  if(currentMap.startsWith('stage')&&activeStage>1){
    rect(x-13*s,y+10*s,26*s,4*s,'#1b201c88');
    if(activeStage===2){rect(x-4*s,y-31*s,8*s,35*s,'#343039');rect(x-10*s,y-21*s,20*s,24*s,'#45404b');rect(x-14*s,y-13*s,28*s,16*s,'#282630');rect(x-4*s,y-38*s,8*s,9*s,'#62556c');rect(x-2*s,y-26*s,4*s,20*s,'#765c81');rect(x-13*s,y+9*s,26*s,4*s,'#17161d')}
    else if(activeStage===3){rect(x-13*s,y-8*s,26*s,16*s,'#211d32');rect(x-9*s,y-19*s,18*s,12*s,'#302842');rect(x-5*s,y-28*s,10*s,10*s,'#514067');rect(x-3*s,y-35*s,6*s,8*s,'#9b73bf');rect(x-1*s,y-25*s,2*s,21*s,'#d5a7f2');rect(x-16*s,y+7*s,32*s,4*s,'#171521');rect(x-11*s,y-5*s,4*s,3*s,'#ecb5ff');rect(x+7*s,y+1*s,3*s,3*s,'#8d67bd')}
    else if(activeStage===4){const h=(22+(t.shade%3)*7)*s,w=(16+(t.shade%2)*7)*s;rect(x-w/2-2*s,y-h+4*s,w+4*s,h,'#1b252a');rect(x-w/2,y-h,w,h,'#36464c');rect(x-w/2+3*s,y-h+4*s,w-6*s,h-4*s,t.shade%2?'#45575c':'#3b4c52');for(let wy=y-h+5*s;wy<y+5*s;wy+=7*s)for(let wx=x-w/2+3*s;wx<x+w/2-3*s;wx+=7*s)rect(wx,wy,3*s,3*s,(Math.floor(wx+wy)%3)?'#81b9b5':'#c0b779');rect(x-18*s,y+9*s,36*s,4*s,'#182126');for(let n=-1;n<=1;n++)rect(x+n*7*s,y-h-5*s,2*s,7*s,'#71868a');rect(x-7*s,y-h-8*s,14*s,2*s,'#83c4c3')}
    else{rect(x-10*s,y-27*s,20*s,39*s,'#393344');rect(x-6*s,y-38*s,12*s,14*s,'#50415b');rect(x-3*s,y-31*s,6*s,26*s,'#826794');rect(x-15*s,y-5*s,30*s,12*s,'#302d3b');rect(x-2*s,y-18*s,4*s,8*s,'#d1a7dd')}
    return;
  }
  const trunk=['#493b2b','#55422e','#41382b','#60482f'][t.shade];
  // Trunk and roots
  rect(x-4*s,y-12*s,9*s,24*s,trunk);rect(x-10*s,y+5*s,7*s,4*s,'#59452e');rect(x+3*s,y+4*s,8*s,4*s,'#59452e');
  rect(x-2*s,y-9*s,2*s,19*s,'#715637');rect(x+2*s,y-5*s,2*s,12*s,'#382f25');
  // Broad, overlapping clusters of old forest leaves
  const dark=['#263d2a','#2d452d','#304a30','#34482d'][t.shade];
  const mid=['#405d37','#47643b','#4b653c','#52663e'][t.shade];
  const light=['#637547','#6d7c4b','#71804c','#78824f'][t.shade];
  rect(x-17*s,y-35*s,34*s,22*s,dark);rect(x-12*s,y-46*s,25*s,21*s,dark);
  rect(x-21*s,y-32*s,12*s,14*s,mid);rect(x+8*s,y-34*s,12*s,14*s,mid);
  rect(x-10*s,y-41*s,20*s,16*s,mid);rect(x-5*s,y-48*s,11*s,10*s,mid);
  rect(x-12*s,y-36*s,7*s,6*s,light);rect(x+3*s,y-42*s,8*s,6*s,light);
  rect(x-1*s,y-29*s,5*s,4*s,'#839059');
  // A little floor shadow grounds the tree in the scene.
  rect(x-13*s,y+12*s,27*s,3*s,'#26362666');
}

function pixelSprite(rows,x,y,palette,scale=1){
  for(let j=0;j<rows.length;j++)for(let i=0;i<rows[j].length;i++){
    const color=palette[rows[j][i]];if(color)rect(x+i*scale,y+j*scale,scale,scale,color);
  }
}
const heroRows=[
  '......KKKK......','.....KHHHHK.....','....KHHHHHHK....','...KHHHHHHHHK...','...KHHSKSHHHK...',
  '....KSSSSSSK....','.....KSSSSK.....','....KGGGGGGK....','...KGGGGGGGGK...','..KGGGWWGGGGGK..',
  '..KGGGWWGGGGGK..','..KGGGGBBGGGGK..','...KGGGBBGGGK...','....KBB..BBK....','...KBB....BBK...',
  '...KII....IIK...','...KII....IIK...','....KK....KK....'
];
const heroPalette={K:'#26251f',H:'#45352b',S:'#d6a775',G:'#526b45',W:'#8a9570',B:'#765039',I:'#393b32'};
const slimeRows=['....DDDD....','..DDDDDDDD..','.DDDDDDDDDD.','DDDDDDDDDDDD','DDDBDDDDDBDD','DDDDDDDDDDDD','.DDDDDDDDDD.','..DDDDDDDD..','....DDDD....'];
const slimePalette={D:'#8eaa61',B:'#e2d8aa'};
function drawSwordsman(e,camX,camY){
  const x=Math.round((e.x+(e.pushX||0))*TILE-camX-8),y=Math.round((e.y+(e.pushY||0))*TILE-camY-17);
  if(e.type==='darkWarrior'){
    const hurt=e.flash>0,shade=hurt?'#a84962':'#17151d',armor=hurt?'#dc6679':'#292431',violet=hurt?'#ff9aac':'#a978ca',glow=hurt?'#ffb0c0':'#bc80e8';
    rect(x-5,y+17,19,3,'#100e17aa');rect(x+3,y+1,11,8,shade);rect(x+4,y+2,9,6,armor);rect(x+5,y+4,2,2,glow);rect(x+10,y+4,2,2,glow);
    rect(x+1,y+9,15,9,shade);rect(x+3,y+9,11,8,armor);rect(x+5,y+11,7,4,'#211b2a');rect(x+7,y+12,3,2,violet);
    rect(x+2,y+17,5,3,shade);rect(x+11,y+17,5,3,shade);rect(x+2,y+20,4,2,'#17141d');rect(x+12,y+20,4,2,'#17141d');
    const right=e.face!=='left',sx=right?x+14:x-7;rect(sx,y+10,3,3,shade);rect(sx+(right?2:-3),y-3,4,17,'#51465b');rect(sx+(right?1:-4),y-5,6,3,violet);rect(sx+(right?2:-3),y-9,3,5,glow);rect(sx+(right?0:-5),y-1,6,2,'#d3b4ed');
    if(e.hp<e.maxHp){rect(x+1,y-5,14,2,'#17131d');rect(x+2,y-4,Math.max(1,Math.ceil(12*e.hp/e.maxHp)),1,'#b66ada')}if(e.swing>0){rect(sx+(right?3:-12),y-2,10,3,'#d9b6fa');rect(sx+(right?8:-14),y-5,5,2,'#f2ddff')}return;
  }
  const trimColors=['#59604b','#426c79','#766648','#8b4932','#675174'],metalColors=['#a9a58e','#b9d5d5','#c3ad7b','#e29a5b','#bea1cf'];
  const hurt=e.flash>0,outline=hurt?'#7a2828':'#282720',armor=hurt?'#c75545':trimColors[(e.stage||1)-1],metal=hurt?'#ed8a70':metalColors[(e.stage||1)-1];
  rect(x-5,y+17,18,3,'#1d261b77');
  rect(x+2,y+2,12,8,outline);rect(x+3,y,10,6,hurt?'#bb5040':'#665a45');rect(x+4,y+2,8,2,metal);
  rect(x+6,y+4,2,2,'#261e1b');rect(x+10,y+4,2,2,'#261e1b');
  rect(x+1,y+9,14,8,outline);rect(x+3,y+9,10,7,armor);rect(x+5,y+10,6,3,hurt?'#e37b60':'#80553e');rect(x+7,y+10,2,2,'#c4aa70');
  rect(x+2,y+16,5,2,outline);rect(x+10,y+16,5,2,outline);rect(x+2,y+18,4,2,'#392e26');rect(x+11,y+18,4,2,'#392e26');
  const right=e.face!=='left',sx=right?x+14:x-4,sy=y+11;
  rect(sx,sy,3,2,'#634634');rect(sx+(right?2:-2),sy-5,2,9,metal);rect(sx+(right?1:-3),sy-7,4,2,'#d2cdb8');
  if(e.stage===2){rect(x+7,y-4,2,5,'#a9d9df');rect(x+11,y-3,2,4,'#a9d9df')}
  if(e.stage===3){rect(x-2,y+9,5,7,'#837453');rect(x+15,y+9,5,7,'#837453')}
  if(e.stage===4){rect(x+4,y+18,3,4,'#d65d32');rect(x+12,y+18,3,4,'#d65d32')}
  if(e.stage===5){rect(x+4,y+10,2,6,'#a868bd');rect(x+13,y+10,2,6,'#a868bd')}
  if(e.hp<e.maxHp){rect(x+1,y-5,14,2,'#24231f');rect(x+2,y-4,Math.max(1,Math.ceil(12*e.hp/e.maxHp)),1,'#bd5946')}
  if(e.swing>0){rect(sx+(right?3:-12),sy-8,9,2,'#e4dfc9');rect(sx+(right?8:-13),sy-10,4,2,'#fff0bd')}
}
function drawBoss(camX,camY){
  if(!boss||!boss.active||boss.defeated)return;
  if(activeStage===4){const x=Math.round(boss.x*TILE-camX-18),y=Math.round(boss.y*TILE-camY-31),hurt=boss.flash>0,charged=boss.action==='godstorm'||boss.action==='godstormWindup';ctx.globalAlpha=.2+Math.sin(performance.now()/90)*.06;rect(x-17,y-12,70,66,'#57dfe5');ctx.globalAlpha=1;rect(x+6,y+13,22,25,hurt?'#e9ffff':'#345158');rect(x+1,y+15,8,18,'#627e80');rect(x+25,y+15,8,18,'#627e80');rect(x+9,y+19,16,17,'#75b4b0');rect(x+15,y+20,5,10,'#d4f7e8');rect(x+10,y+2,15,13,hurt?'#fffdf1':'#bdc9b3');rect(x+8,y+1,19,6,'#50666a');rect(x+10,y+7,5,2,'#f3ffff');rect(x+20,y+7,5,2,'#f3ffff');rect(x+12,y-2,3,7,'#e4ca77');rect(x+18,y-7,3,12,'#e4ca77');rect(x+24,y-2,3,7,'#e4ca77');rect(x+4,y+35,8,9,'#26383d');rect(x+23,y+35,8,9,'#26383d');rect(x+29,y+12,3,15,'#7a9290');rect(x+30,y+5,5,10,'#d0eee4');rect(x+31,y+1,3,5,'#fff6c5');if(charged){rect(x+1,y+15,5,11,'#6ccccc');rect(x+1,y+9,4,9,'#95ece8');rect(x+2,y+5,4,6,'#e4ffff');rect(x+26,y+15,5,11,'#6ccccc');rect(x+27,y+9,4,9,'#95ece8');rect(x+26,y+5,4,6,'#e4ffff');for(let i=0;i<5;i++){const px=x-9+i*11+Math.sin(performance.now()/65+i)*4,py=y-10+(i%2)*9;rect(px,py,4,12,'#9effff');rect(px+3,py+8,4,11,i%2?'#f8ffff':'#56dce3')}for(let i=0;i<8;i++){const a=i*Math.PI/4+performance.now()/160;rect(x+18+Math.cos(a)*29,y+19+Math.sin(a)*28,4,4,'#eaffff')}}return}
  if(activeStage===5){const cx=Math.round(boss.x*TILE-camX),cy=Math.round(boss.y*TILE-camY),hurt=boss.flash>0,sway=Math.sin(performance.now()/170)*2,plunge=boss.action==='impaleWindup';ctx.globalAlpha=.24;rect(cx-38,cy-35,76,74,'#b24e44');ctx.globalAlpha=1;rect(cx-24+sway,cy-25,48,47,hurt?'#d4b19b':'#332b31');rect(cx-33+sway,cy-13,66,29,'#191920');rect(cx-37+sway,cy+9,74,19,'#241d25');rect(cx-29+sway,cy+26,19,13,'#16161d');rect(cx+10+sway,cy+26,19,13,'#16161d');rect(cx-20+sway,cy-17,40,8,'#71604d');rect(cx-15+sway,cy-14,30,8,hurt?'#f1c2a3':'#54483d');rect(cx-14+sway,cy-7,28,11,'#18181e');rect(cx-10+sway,cy-4,20,3,'#e34c48');rect(cx-19+sway,cy-27,7,14,'#b49362');rect(cx-9+sway,cy-33,7,18,'#d0b074');rect(cx+3+sway,cy-33,7,18,'#d0b074');rect(cx+13+sway,cy-27,7,14,'#b49362');for(let i=0;i<7;i++)rect(cx-26+i*9,cy+14+(i%2)*4,5,3,i%2?'#c9a76e':'#a94642');const side=boss.face==='left'?-1:1,swordX=cx+side*(plunge?3:36),swordY=cy+(plunge?29:6),angle=plunge?Math.PI/2:Math.atan2(player.y-boss.y,player.x-boss.x);ctx.save();ctx.translate(swordX,swordY);ctx.rotate(angle);ctx.globalAlpha=.3;rect(-5,-7,57,14,'#d6a15d');ctx.globalAlpha=1;rect(0,-4,47,8,'#aaa89c');rect(6,-2,35,4,'#f3e6c1');rect(40,-5,11,10,'#d3b66f');rect(-8,-10,6,20,'#624632');rect(-13,-2,6,4,'#c69f5d');ctx.restore();return}
  if(activeStage===3){
    const px=boss.x*TILE-camX,py=boss.y*TILE-camY,flash=boss.flash>0;
    const drawEye=(cx,cy,size=1,alpha=1)=>{ctx.globalAlpha=alpha;rect(cx-23*size,cy-15*size,46*size,30*size,'#090811');rect(cx-19*size,cy-19*size,38*size,38*size,'#281d32');rect(cx-17*size,cy-13*size,34*size,26*size,flash?'#ff9ba8':'#d9cfdb');rect(cx-13*size,cy-10*size,27*size,20*size,flash?'#ffd2d1':'#f0e2e4');rect(cx-8*size,cy-11*size,17*size,23*size,flash?'#ff514a':'#cf303c');rect(cx-5*size,cy-9*size,11*size,19*size,'#ff7a27');rect(cx-3*size,cy-7*size,7*size,15*size,'#ffcf55');rect(cx-2*size,cy-5*size,4*size,11*size,'#100d18');rect(cx-12*size,cy-5*size,4*size,3*size,'#fff3ed');for(let i=0;i<6;i++){const a=i*Math.PI/3+Math.sin(performance.now()/180)*.12;rect(cx+Math.cos(a)*22*size-2,cy+Math.sin(a)*17*size-1,8*size,2*size,i%2?'#a83455':'#eed345')}ctx.globalAlpha=1};
    ctx.globalAlpha=.22;rect(px-34,py-30,68,60,'#c54ced');ctx.globalAlpha=1;
    for(const c of bossClones)if(!c.core)drawEye(c.x*TILE-camX,c.y*TILE-camY,.62,.82);
    drawEye(px,py,1.32,1);return;
  }
  if(activeStage===2){
    const x=Math.round(boss.x*TILE-camX-16),y=Math.round(boss.y*TILE-camY-27),hurt=boss.flash>0;
    rect(x-11,y+28,34,5,'#0d0b12bb');rect(x+1,y+8,20,20,hurt?'#a44f70':'#17141d');rect(x-4,y+11,9,12,hurt?'#73415d':'#27212f');rect(x+18,y+11,10,12,hurt?'#73415d':'#27212f');rect(x+4,y+1,16,11,'#100e15');rect(x+7,y-3,10,6,'#33283e');rect(x+4,y+5,17,5,'#392743');rect(x+7,y+7,11,2,hurt?'#ffafbd':'#ba82df');rect(x+5,y+17,12,8,'#211a29');rect(x-1,y+28,8,5,'#19151f');rect(x+15,y+28,8,5,'#19151f');
    rect(x+23,y+12,4,4,'#27212f');rect(x+26,y+2,3,13,'#594966');rect(x+25,y-4,5,9,'#b987dc');rect(x+24,y-6,7,3,'#ead4ff');
    const hx=boss.heartX*TILE-camX,hy=boss.heartY*TILE-camY,pulse=1+Math.sin(performance.now()/90)*.12;
    ctx.globalAlpha=.35;rect(hx-15,hy-15,30,30,'#a758db');ctx.globalAlpha=1;rect(hx-7*pulse,hy-6*pulse,14*pulse,12*pulse,'#5d286f');rect(hx-5*pulse,hy-4*pulse,10*pulse,9*pulse,hurt?'#ffd2dc':'#dc6aff');rect(hx-3,hy-2,6,6,'#ffb1eb');rect(hx-5,hy-9,4,4,'#d873ed');rect(hx+2,hy-9,4,4,'#d873ed');return;
  }
  const x=Math.round(boss.x*TILE-camX-14),y=Math.round(boss.y*TILE-camY-28),hurt=boss.flash>0;
  const trims=['#9b3932','#82c7d1','#c1a264','#62d8df','#bb72ce'],armors=['#373530','#34484d','#4a4335','#303e43','#342d40'];
  const trim=hurt?'#f07861':trims[activeStage-1],armor=hurt?'#c95345':armors[activeStage-1],dark='#211f1d';
  rect(x-9,y+27,29,4,'#17201988');
  // Ragged cloak and broad iron shoulders
  rect(x+3,y+8,17,18,dark);rect(x,y+13,7,15,'#4c332d');rect(x+17,y+13,7,15,'#4c332d');
  rect(x+1,y+8,22,10,armor);rect(x-3,y+9,9,7,trim);rect(x+18,y+9,9,7,trim);
  rect(x+5,y+16,14,11,dark);rect(x+8,y+17,8,8,armor);rect(x+10,y+19,4,3,trim);
  // Closed helm, crown ridge, and narrow red eye slit
  rect(x+5,y,15,10,dark);rect(x+7,y-3,11,5,armor);rect(x+4,y+3,17,7,armor);
  rect(x+2,y+1,4,3,trim);rect(x+19,y+1,4,3,trim);rect(x+8,y+5,11,2,trim);rect(x+9,y+5,9,1,'#f1a477');
  rect(x+6,y+27,6,4,dark);rect(x+15,y+27,6,4,dark);rect(x+5,y+30,7,3,'#5b4933');rect(x+15,y+30,7,3,'#5b4933');
  if(boss.action.includes('Windup')){rect(x+10,y-12,3,5,'#edc77d');rect(x+10,y-5,3,2,'#fff0bd')}
  const dir=boss.face==='left'?-1:1,sx=dir>0?x+23:x-7;
  rect(sx,y+9,4,3,'#594232');rect(sx+dir*2,y+2,3,12,'#a7a28f');rect(sx+dir*2,y-4,3,8,'#dad3bc');rect(sx+dir*2,y-6,3,3,'#f3e6c6');
}
function drawFinalBossCrystals(camX,camY){if(!boss?.shielded)return;const bx=boss.x*TILE-camX,by=boss.y*TILE-camY,t=performance.now()/180;ctx.save();ctx.globalAlpha=.42;for(const c of boss.crystals){const x=c.x*TILE-camX,y=c.y*TILE-camY;ctx.strokeStyle='#9aeaff';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(bx,by);ctx.lineTo(x,y);ctx.stroke()}ctx.globalAlpha=1;for(const c of boss.crystals){const x=c.x*TILE-camX,y=c.y*TILE-camY,pulse=1+Math.sin(t+c.phase)*.12;ctx.globalAlpha=.2;ctx.beginPath();ctx.arc(x,y,17*pulse,0,Math.PI*2);ctx.fillStyle='#70dfff';ctx.fill();ctx.globalAlpha=1;ctx.save();ctx.translate(x,y);ctx.rotate(Math.PI/4);rect(-7*pulse,-7*pulse,14*pulse,14*pulse,c.flash>0?'#fff7da':'#5bcce4');rect(-4,-4,8,8,c.flash>0?'#fff':'#9b72d4');rect(-2,-8,4,16,'#d9ffff');ctx.restore();rect(x-10,y-15,20,2,'#100f19');rect(x-9,y-14,Math.max(1,Math.ceil(18*c.hp/c.maxHp)),1,'#8ff2ff')}ctx.restore()}
function drawFinalBossPhaseAura(camX,camY){if(boss?.phase!==2)return;const x=boss.x*TILE-camX,y=boss.y*TILE-camY,t=performance.now()/260;ctx.save();ctx.globalAlpha=.28;for(let i=0;i<3;i++){ctx.beginPath();ctx.ellipse(x,y+8,35+i*12,13+i*5,t*.1+i*.7,0,Math.PI*2);ctx.strokeStyle=i===1?'#d56bff':'#ffb26e';ctx.lineWidth=i===0?2:1;ctx.stroke()}ctx.globalAlpha=.85;for(let i=0;i<8;i++){const a=t+i*Math.PI/4,r=42+Math.sin(t+i)*5;rect(x+Math.cos(a)*r-2,y+Math.sin(a)*r*.55-2,5,5,i%2?'#c879f2':'#ffd895')}ctx.restore()}
function drawHero(camX,camY){
  const x=Math.round(player.x*TILE-camX-8), bob=player.moving&&Math.floor(performance.now()/130)%2?1:0;
  const y=Math.round(player.y*TILE-camY-17)+bob;
  if(player.invulnerable>0&&Math.floor(performance.now()/90)%2===0)return;
  const armor=items.find(i=>i.type==='armor'&&i.equipped),weapon=equippedWeapon();
  const look=armor?armorLook(armor):null;
  pixelSprite(heroRows,x,y,heroPalette,1);
  if(look){
    const {main,dark,trim}=look;
    if(look.cape){rect(x+3,y+8,10,12,dark);rect(x+4,y+9,8,9,main)}
    rect(x+2,y+8,12,3,dark);rect(x+3,y+9,10,2,main);
    rect(x+1,y+10,4,5,dark);rect(x+2,y+10,2,4,main);rect(x+11,y+10,4,5,dark);rect(x+11,y+10,3,4,main);
    rect(x+4,y+12,8,4,dark);rect(x+5,y+12,6,3,main);rect(x+7,y+12,2,3,trim);rect(x+7,y+15,3,2,trim);
    if(look.helmet){rect(x+3,y+1,10,5,dark);rect(x+4,y+1,8,4,main);rect(x+5,y+3,6,1,trim)}
    if(look.hood){rect(x+3,y-1,10,5,dark);rect(x+4,y-1,8,4,main);rect(x+5,y+3,6,2,dark)}
  }
  if(!look)rect(x+2,y+10,3,5,'#8a5737');
  rect(x+10,y+10,2,2,'#c49b56');
  drawEquippedWeapon(x,y,weapon);
}
function armorLook(item){
  const n=(item.name||'').toLowerCase(),r=item.rank||0,trim=['#c8b98d','#6cb9bd','#b07bdb','#e7b752','#ff814f','#e85c9a','#f4e37b','#fff1ce'][r];
  if(/leaf|vine|forest/.test(n))return {main:'#64794b',dark:'#35442e',trim,hood:true};
  if(/guardian|plate|steel|knight/.test(n))return {main:'#9da49a',dark:'#515957',trim,helmet:true};
  if(/shadow|void|wraith/.test(n))return {main:'#40364d',dark:'#201b2a',trim,hood:true,cape:true};
  if(/dragon|flame|sun/.test(n))return {main:'#954d37',dark:'#492c2b',trim,helmet:true,cape:true};
  if(/leather|traveler/.test(n))return {main:'#92724d',dark:'#4b392b',trim};
  return {main:['#82775e','#557b76','#745b96','#9b713f','#a54e36','#a14470','#91823f','#e0d9bc'][r],dark:'#302e35',trim,cape:r>=4};
}
function drawEquippedWeapon(x,y,w){
  if(!w)return;
  const left=player.face==='left',up=player.face==='up',down=player.face==='down';
  let hx=left?x-2:x+14,hy=down?y+14:up?y+7:y+11;
  if(player.swing>0){const t=1-player.swing/.24;hx+=(left?-1:1)*(3+Math.sin(t*Math.PI)*4);hy-=Math.sin(t*Math.PI)*6}
  const metal=['#c6c3ac','#83c7cc','#bd8be0','#f0c66a','#ff895c','#ff67a8','#fff07b','#fff6dc'][w.rank||0],kind=w.kind||'sword';
  ctx.save();ctx.translate(hx,hy);let angle=left?Math.PI:0;if(up)angle=-Math.PI/2;if(down)angle=Math.PI/2;if(player.swing>0)angle+=(left?-1:1)*Math.sin((1-player.swing/.24)*Math.PI)*1.5;ctx.rotate(angle);
  if(kind==='bow'){rect(-1,-7,2,2,'#684832');rect(1,-5,2,2,'#684832');rect(3,-3,2,6,'#684832');rect(1,3,2,2,'#684832');rect(-1,5,2,2,'#684832');rect(-4,-6,1,12,'#ded3b7')}
  else if(kind==='spear'){rect(-1,-11,2,19,'#684832');rect(-2,-15,4,6,metal);rect(-1,-17,2,3,'#f3ead3')}
  else if(kind==='axe'){rect(-1,-8,2,16,'#684832');rect(1,-8,4,3,metal);rect(4,-10,3,7,metal);rect(1,-1,5,3,metal)}
  else if(kind==='staff'){rect(-1,-10,2,19,'#684832');rect(-2,-14,4,4,metal);rect(-1,-16,2,2,'#fff0bd')}
  else if(kind==='dagger'){rect(-1,1,2,5,'#684832');rect(-3,0,6,2,'#95734c');rect(-1,-7,2,7,metal);rect(0,-9,2,2,'#fff2cf')}
  else {rect(-1,-11,2,15,metal);rect(-2,-13,4,3,'#f0ead4');rect(-4,2,8,2,'#aa8552');rect(-1,4,2,5,'#684832');rect(-3,8,6,2,'#684832');if((w.rank||0)>=3){ctx.globalAlpha=.3;rect(-3,-12,6,19,metal);ctx.globalAlpha=1}}
  ctx.restore();
}
function drawEnemy(e,camX,camY){
  if(!e.alive&&!e.dying)return;
  if(['boneGuard','graveArcher','riftWraith','cryptBrute'].includes(e.type)){
    const t=performance.now()/150,hover=e.type==='riftWraith'?Math.sin(t+e.phase)*3:Math.sin(t*.55+e.phase),x=Math.round((e.x+(e.pushX||0))*TILE-camX),y=Math.round((e.y+(e.pushY||0))*TILE-camY+hover),hurt=e.flash>0;
    ctx.save();if(e.dying)ctx.globalAlpha=clamp(e.dying/.34,0,1);ctx.globalAlpha*=e.type==='riftWraith' ? .76 : 1;
    rect(x-12,y+12,24,4,'#08090d99');
    if(e.type==='boneGuard'){
      rect(x-8,y-15,16,8,hurt?'#fff0dc':'#c9c1ae');rect(x-6,y-13,3,3,'#24202a');rect(x+3,y-13,3,3,'#24202a');rect(x-4,y-6,8,3,'#827a70');rect(x-9,y-6,18,12,'#383139');rect(x-6,y-4,12,3,'#c9c1ae');rect(x-7,y,14,2,'#b5ad9c');rect(x-8,y+5,6,9,'#28252b');rect(x+2,y+5,6,9,'#28252b');rect(x-11,y-5,4,10,'#81745e');rect(x+7,y-5,4,10,'#81745e');const dir=e.face==='left'?-1:1;rect(x+dir*12,y-7,3,20,'#6e6252');rect(x+dir*11,y-11,5,5,'#c4b99f');rect(x+dir*13,y-20,2,12,'#c8c1b0');rect(x+dir*11,y-20,6,2,'#eee3cb');
    }else if(e.type==='graveArcher'){
      rect(x-7,y-16,14,8,'#d0c5ad');rect(x-5,y-14,3,3,'#201b24');rect(x+2,y-14,3,3,'#201b24');rect(x-8,y-9,16,15,'#292431');rect(x-10,y-8,4,13,'#5d485c');rect(x+6,y-8,4,13,'#5d485c');rect(x-6,y-5,12,2,'#b8af9d');rect(x-6,y+5,5,9,'#201e25');rect(x+1,y+5,5,9,'#201e25');ctx.strokeStyle=hurt?'#ffdbac':'#aa94b0';ctx.lineWidth=2;ctx.beginPath();ctx.arc(x+11,y-2,8,-1.25,1.25);ctx.stroke();ctx.beginPath();ctx.moveTo(x+11,y-10);ctx.lineTo(x+11,y+6);ctx.stroke();rect(x-5,y-18,11,3,'#352b3c');rect(x-3,y-21,7,4,'#514155');
    }else if(e.type==='cryptBrute'){
      rect(x-15,y-13,30,25,hurt?'#d2c6b5':'#39323a');rect(x-18,y-8,9,17,'#242128');rect(x+9,y-8,9,17,'#242128');rect(x-13,y-17,26,10,'#4e4145');rect(x-9,y-15,18,8,'#d0c6b4');rect(x-6,y-12,3,3,'#241d25');rect(x+3,y-12,3,3,'#241d25');rect(x-8,y-3,16,8,'#201c24');rect(x-11,y+10,8,8,'#1c1a20');rect(x+3,y+10,8,8,'#1c1a20');rect(x-18,y-5,7,5,'#c4bba9');rect(x+11,y-5,7,5,'#c4bba9');rect(x-3,y-2,6,5,'#6f3e43');
    }else{
      rect(x-11,y-5,22,17,'#26212d');rect(x-9,y-14,18,11,'#302738');rect(x-7,y-20,14,9,'#3c3045');rect(x-4,y-17,3,3,hurt?'#fff0dc':'#d8badb');rect(x+2,y-17,3,3,hurt?'#fff0dc':'#d8badb');rect(x-7,y+8,5,9,'#28212f');rect(x+2,y+8,5,9,'#28212f');rect(x-16,y+3,8,2,'#a589b4');rect(x+8,y+3,8,2,'#a589b4');for(let i=0;i<4;i++){const a=t*.45+i*Math.PI/2;rect(x+Math.cos(a)*15-1,y-7+Math.sin(a)*11,3,3,i%2?'#9876a6':'#dec4e2')}
    }
    if(e.riftElite){rect(x-12,y-24,24,2,'#cba668');rect(x-8,y-27,3,4,'#e0c17b');rect(x+5,y-27,3,4,'#e0c17b')}
    if(e.hp<e.maxHp){rect(x-11,y-29,22,3,'#100e14');rect(x-10,y-28,Math.max(1,Math.ceil(20*e.hp/e.maxHp)),1,e.type==='riftWraith'?'#ba8bd1':'#a94e4a')}
    ctx.restore();return;
  }
  if(e.type==='swordsman'||e.type==='darkWarrior'){drawSwordsman(e,camX,camY);return}
  if(e.type==='stormRaider'){const x=Math.round((e.x+(e.pushX||0))*TILE-camX-9),y=Math.round((e.y+(e.pushY||0))*TILE-camY-17),hurt=e.flash>0;if(e.dying)ctx.globalAlpha=clamp(e.dying/.22,0,1);ctx.globalAlpha=.25;rect(x-7,y-3,30,31,'#50dce8');ctx.globalAlpha=1;rect(x+2,y+13,15,14,hurt?'#c9ffff':'#34444a');rect(x,y+12,7,6,'#56696e');rect(x+14,y+12,7,6,'#56696e');rect(x+5,y+3,10,11,hurt?'#fff4dc':'#747e7d');rect(x+3,y+1,14,5,'#27363a');rect(x+6,y+7,3,2,'#9cf4f3');rect(x+12,y+7,3,2,'#9cf4f3');rect(x+3,y+26,5,4,'#202a30');rect(x+13,y+26,5,4,'#202a30');const dir=e.face==='left'?-1:1;rect(x+dir*18,y+10,3,13,'#657477');rect(x+dir*17,y+5,5,7,'#79e8e7');rect(x+dir*18,y+2,3,4,'#dbffff');if(e.hp<e.maxHp){rect(x+2,y-4,16,2,'#1d2628');rect(x+3,y-3,Math.max(1,Math.ceil(14*e.hp/e.maxHp)),1,'#62d8df')}ctx.globalAlpha=1;return}
  if(e.type==='voidEye'){
    const x=Math.round((e.x+(e.pushX||0))*TILE-camX-10),y=Math.round((e.y+(e.pushY||0))*TILE-camY-10+Math.sin(performance.now()/180+e.phase)*2),hurt=e.flash>0;
    if(e.dying)ctx.globalAlpha=clamp(e.dying/.22,0,1);ctx.globalAlpha*=.72;rect(x-8,y+5,36,5,'#090913');ctx.globalAlpha=1;
    for(let i=0;i<5;i++){const a=i*Math.PI*2/5+performance.now()/500;rect(x+10+Math.cos(a)*12,y+8+Math.sin(a)*8,5,2,hurt?'#ff899f':'#6a397d')}
    rect(x,y+2,20,13,hurt?'#ef728d':'#1c1827');rect(x+2,y,16,15,hurt?'#ff9cac':'#e0d4d6');rect(x+5,y+2,11,11,hurt?'#ffced2':'#b8a9b5');rect(x+8,y+3,7,9,hurt?'#ff543e':'#e44d43');rect(x+10,y+4,4,7,hurt?'#ffbb45':'#ff9b38');rect(x+11,y+5,2,5,'#150f21');rect(x+5,y+6,2,2,'#fff2ec');
    if(e.hp>0&&e.hp<e.maxHp){rect(x+2,y-5,16,2,'#191523');rect(x+3,y-4,Math.max(1,Math.ceil(14*e.hp/e.maxHp)),1,'#c85cdb')}ctx.globalAlpha=1;return;
  }
  const bob=Math.floor(performance.now()/260+e.phase)%2;
  const x=Math.round((e.x+(e.pushX||0))*TILE-camX-6),y=Math.round((e.y+(e.pushY||0))*TILE-camY-8-bob);
  if(e.dying){ctx.globalAlpha=clamp(e.dying/.22,0,1)}
  const palette=e.flash>0?{D:'#b94336',B:'#ffd4a3'}:slimePalette;
  pixelSprite(slimeRows,x,y,palette,1);
  rect(x+4,y+5,2,2,'#292d24');rect(x+9,y+5,2,2,'#292d24');
  rect(x+5,y+3,2,1,e.flash>0?'#ffe0b5':'#bdca89');
  if(e.hp>0&&e.hp<e.maxHp){rect(x+1,y-4,12,2,'#292c25');rect(x+2,y-3,Math.max(1,Math.ceil(10*e.hp/e.maxHp)),1,'#bd5946')}
  ctx.globalAlpha=1;
}

function drawSlash(camX,camY){
  if(player.swing<=0)return;
  const progress=1-player.swing/player.swingLength;
  const cx=player.x*TILE-camX,cy=player.y*TILE-camY-6;
  const facing={right:0,down:Math.PI/2,left:Math.PI,up:-Math.PI/2}[player.swingFace];
  const angle=facing-1.28+progress*2.56;
  const radius=18,rank=equippedWeapon().rank||0,slashColors=[['#fff0bd','#e9d59b','#b9c49a'],['#d8f7ff','#83c7cc','#658b97'],['#f2dcff','#bd8be0','#8055a6'],['#fff0bd','#e7b752','#c27b3f'],['#ffe2d1','#ff814f','#ae4438'],['#ffe0ed','#e85c9a','#983e76'],['#fff9c7','#f4e37b','#b9a747'],['#ffffff','#fff6dc','#b8a8e8']][rank];
  // Blocky afterimage follows the blade along its full sweep.
  for(let i=9;i>=0;i--){
    const a=angle-i*.105,fade=1-i/12;
    const sx=Math.round(cx+Math.cos(a)*radius),sy=Math.round(cy+Math.sin(a)*radius);
    rect(sx-1,sy-1,3,3,fade>.65?slashColors[0]:fade>.35?slashColors[1]:slashColors[2]);
    if(i<6){rect(sx,sy+2,2,2,fade>.5?slashColors[1]:slashColors[2])}
  }
  // Bright blade at the leading edge and a warm pixel glint.
  for(let n=0;n<7;n++){
    const d=7+n*2.2;rect(cx+Math.cos(angle)*d-1,cy+Math.sin(angle)*d-1,3,3,n<2?slashColors[2]:slashColors[0]);
  }
  const tipX=cx+Math.cos(angle)*22,tipY=cy+Math.sin(angle)*22;
  rect(tipX-1,tipY-1,4,4,slashColors[0]);
}
function burst(x,y,accent){
  const palette=accent?[accent,'#e5b5ff','#9d57c6','#f4f0d8']:['#f5e5ae','#d8bd7b','#c8714b','#f4f0d8','#9fac79'];
  for(let i=0;i<9;i++){const a=(Math.PI*2*i/9)+rand()*.3,speed=18+rand()*38;effects.push({x,y,vx:Math.cos(a)*speed,vy:Math.sin(a)*speed-10,life:.22+rand()*.16,max:.38,color:palette[i%palette.length],size:i%3===0?3:2})}
}
function drawEffects(dt,camX,camY){
  for(let i=effects.length-1;i>=0;i--){const p=effects[i];p.life-=dt;if(p.life<=0){effects.splice(i,1);continue}ctx.globalAlpha=clamp(p.life/p.max,0,1);
    if(p.kind==='ring'){const radius=(1-p.life/p.max)*52*(p.scale||1),cx=p.x-camX,cy=p.y-camY;for(let a=0;a<16;a++){const angle=a*Math.PI/8;rect(cx+Math.cos(angle)*radius,cy+Math.sin(angle)*radius,3,3,a%2?(p.color||'#e9d59b'):(p.color||'#fff0bd'))}}
    else if(p.kind==='line'){const cx=p.x-camX,cy=p.y-camY,len=112*(1-p.life/p.max);for(let n=0;n<len;n+=5){const width=n>len-18?4:3;rect(cx+Math.cos(p.angle)*n-width/2,cy+Math.sin(p.angle)*n-width/2,width,width,n%3?p.color:'#f2fbff')}}
    else if(p.kind==='arc'){const radius=14+(1-p.life/p.max)*32;for(let n=0;n<25;n++){const angle=p.angle-1.25+n*.104;rect(p.x-camX+Math.cos(angle)*radius-2,p.y-camY+Math.sin(angle)*radius-2,4,4,n%3?p.color:'#fff4cb')}}
    else if(p.kind==='slam'){const radius=(1-p.life/p.max)*72*(p.scale||1),cx=p.x-camX,cy=p.y-camY;for(let n=0;n<20;n++){const angle=n*Math.PI/10;rect(cx+Math.cos(angle)*radius-3,cy+Math.sin(angle)*radius-3,6,6,n%2?p.color:'#fff1bd')}}
    else{p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=65*dt;rect(p.x-camX,p.y-camY,p.size,p.size,p.color)}
  }ctx.globalAlpha=1;
}
function drawDamageTexts(dt,camX,camY){
  for(let i=damageTexts.length-1;i>=0;i--){const d=damageTexts[i];d.life-=dt;d.y-=22*dt;if(d.life<=0){damageTexts.splice(i,1);continue}const x=d.x-camX,y=d.y-camY;ctx.save();ctx.globalAlpha=clamp(d.life/d.max,0,1);ctx.font=`bold ${d.boss?14:11}px ui-monospace,monospace`;ctx.textAlign='center';ctx.lineWidth=3;ctx.strokeStyle='#17130f';ctx.strokeText(String(d.value),x,y);ctx.fillStyle=d.boss?'#ffd66d':'#fff0d0';ctx.fillText(String(d.value),x,y);ctx.restore()}
}
function drawCabin(camX,camY){
  const x=Math.round(CABIN_X*TILE-camX),y=Math.round(CABIN_Y*TILE-camY);
  rect(x-17,y+12,66,37,'#544633');rect(x-14,y+14,59,33,'#887052');rect(x-7,y+25,14,22,'#3b3025');rect(x+25,y+22,12,12,'#bca875');rect(x+28,y+24,6,8,'#6f8461');
  rect(x-24,y+9,80,7,'#382e24');rect(x-18,y+1,67,8,'#554231');rect(x-11,y-6,54,8,'#72563a');
  for(let i=0;i<5;i++)rect(x-19+i*14,y+4,3,2,'#98754a');
  rect(x+5,y+41,2,2,'#c69a52');
}
function drawVillageBuilding(b,camX,camY){
  const x=Math.round(b.x*TILE-camX),y=Math.round(b.y*TILE-camY),forge=b.id==='forge',wide=b.id==='inn'?30:24;
  if(x<-60||x>width+60||y<-70||y>height+50)return;
  rect(x-wide-7,y+1,wide*2+14,7,'#17201777');rect(x-wide,y-30,wide*2,31,'#493b2d');rect(x-wide+3,y-28,wide*2-6,28,b.color);rect(x-wide-5,y-34,wide*2+10,7,'#33291f');rect(x-wide+3,y-39,wide*2-6,6,'#594631');rect(x-wide+10,y-44,wide*2-20,7,'#74583a');rect(x-wide+15,y-48,wide*2-30,6,'#493a2b');
  rect(x-6,y-18,12,19,'#2d251e');rect(x-4,y-16,8,17,'#9b7950');rect(x-3,y-14,5,2,'#d1b978');
  rect(x-wide+7,y-25,9,9,'#3c3326');rect(x-wide+9,y-23,5,5,forge?'#ed9c4c':'#b3c2a1');rect(x+wide-16,y-25,9,9,'#3c3326');rect(x+wide-14,y-23,5,5,forge?'#d97839':'#b3c2a1');
  if(forge){rect(x+wide-5,y-53,9,19,'#54483a');rect(x+wide-3,y-59,5,8,'#74614a');const smoke=Math.sin(performance.now()/170)*2;rect(x+wide+smoke,y-65,5,4,'#aaa39466');rect(x+wide+4-smoke,y-72,4,4,'#aaa39444');rect(x-wide-18,y-10,9,5,'#77756a');rect(x-wide-16,y-13,7,4,'#b4ad98')}
  else{rect(x-5,y-35,10,4,'#6b5137');rect(x-3,y-33,6,2,'#d4bb7d')}
  const sign=b.id==='market'?'SHOP':b.id==='forge'?'FORGE':b.id==='inn'?'INN':'HOME';rect(x-13,y-37,26,8,'#473422');ctx.fillStyle='#ead49a';ctx.font='bold 5px ui-monospace,monospace';ctx.textAlign='center';ctx.fillText(sign,x,y-31);
  rect(x-wide+1,y-1,wide*2-2,3,'#30291f');
}
function drawVillageNpc(n,camX,camY){
  const x=Math.round(n.x*TILE-camX-6),y=Math.round(n.y*TILE-camY-18),bob=Math.sin(performance.now()/350+n.x)*.5;
  rect(x-2,y+18,14,3,'#18201888');rect(x+3,y+1+bob,8,7,'#392d24');rect(x+4,y+2+bob,6,5,'#d6ae82');rect(x+3,y+bob,8,3,n.hair);rect(x+2,y+8,10,8,n.color);rect(x+4,y+9,6,5,n.role==='smith'?'#c8b49a':'#d4c49d');rect(x+2,y+16,4,3,'#40352b');rect(x+9,y+16,4,3,'#40352b');rect(x+5,y+4+bob,1,1,'#30241d');rect(x+8,y+4+bob,1,1,'#30241d');
  if(Math.hypot(player.x-n.x,player.y-n.y)<2.5){ctx.fillStyle='#171913dd';ctx.fillRect(x+2,y-10,10,8);ctx.fillStyle='#f4e7c2';ctx.font='bold 7px ui-monospace,monospace';ctx.textAlign='center';ctx.fillText('F',x+7,y-4)}
}
function drawVillageExit(camX,camY){const x=34*TILE-camX,y=46*TILE-camY,t=performance.now()/400;rect(x-22,y+3,44,5,'#332b20');rect(x-17,y-22,6,27,'#66533b');rect(x+11,y-22,6,27,'#66533b');rect(x-20,y-25,40,6,'#8a7049');rect(x-12,y-19,24,22,'#22271d');for(let i=0;i<5;i++){const a=i*Math.PI*2/5+t;rect(x+Math.cos(a)*16-2,y-9+Math.sin(a)*9-2,4,4,i%2?'#d6bd79':'#8ca36a')}if(Math.hypot(player.x-34,player.y-46)<3){ctx.fillStyle='#171913dd';ctx.fillRect(x-12,y-39,24,9);ctx.fillStyle='#f4e7c2';ctx.font='bold 7px ui-monospace,monospace';ctx.textAlign='center';ctx.fillText('F · MAP',x,y-32)}}
function drawVillageHiddenGate(camX,camY){const d=Math.hypot(player.x-villageDungeonGate.x,player.y-villageDungeonGate.y);if(d>(hiddenGate.discovered?13:5.5))return;const x=villageDungeonGate.x*TILE-camX,y=villageDungeonGate.y*TILE-camY,t=performance.now()/200;ctx.globalAlpha=hiddenGate.discovered?.3+Math.sin(t)*.1:.12;rect(x-18,y-20,36,38,'#665238');rect(x-13,y-16,26,31,'#171b19');rect(x-9,y-12,18,24,'#100f16');ctx.globalAlpha=hiddenGate.discovered?1:.45;for(let i=0;i<7;i++){const a=i*Math.PI*2/7+t*.08;rect(x+Math.cos(a)*17-2,y+Math.sin(a)*17-2,4,4,i%2?'#78906a':'#b49a64')}rect(x-12,y-17,24,3,'#83704b');ctx.globalAlpha=1;if(d<2.8){ctx.fillStyle='#171913dd';ctx.fillRect(x-16,y-31,32,9);ctx.fillStyle='#f0dfb5';ctx.font='bold 7px ui-monospace,monospace';ctx.textAlign='center';ctx.fillText('F · RIFT',x,y-24)}}
function drawRiftExit(camX,camY){const x=7*TILE-camX,y=72*TILE-camY,t=performance.now()/190;ctx.globalAlpha=.28+Math.sin(t)*.08;rect(x-17,y-22,34,42,'#9d79b4');ctx.globalAlpha=1;rect(x-12,y-17,24,32,'#51415c');rect(x-9,y-14,18,25,'#11141b');for(let i=0;i<6;i++){const a=i*Math.PI/3+t*.12;rect(x+Math.cos(a)*14-2,y+Math.sin(a)*17-2,4,4,i%2?'#a07dc1':'#e0cbed')}}
function drawRiftBoss(camX,camY){if(!boss?.riftBoss||!boss.active)return;const x=boss.x*TILE-camX,y=boss.y*TILE-camY;ctx.globalAlpha=.28;rect(x-32,y-33,64,66,'#825bb4');ctx.globalAlpha=1;rect(x-18,y-25,36,48,'#17141f');rect(x-14,y-22,28,41,boss.flash>0?'#dd9cff':'#393047');rect(x-12,y-31,24,10,'#19151f');rect(x-9,y-28,18,4,'#6f527e');rect(x-14,y-15,28,4,'#241c2b');rect(x-11,y-12,22,3,'#d1c2dc');rect(x-5,y-5,10,10,'#13121c');rect(x-3,y-3,6,6,'#c68be4');rect(x-2,y-2,3,3,'#f5e9ff');rect(x-14,y+19,9,5,'#14131c');rect(x+5,y+19,9,5,'#14131c');for(let i=0;i<12;i++){const a=i*Math.PI/6+performance.now()/950+i;rect(x+Math.cos(a)*28-2,y+Math.sin(a)*29-2,4,4,i%3?'#9472b0':'#e4d1f2')}}
function beginCinematic(type,duration){postCinematicFade=0;cinematic={type,time:0,duration};document.getElementById('game').classList.add('cinematic')}
function drawFinalBossPart(kind){
  if(kind==='cape'){rect(-15,-5,30,17,'#241d25');rect(-20,8,40,18,'#30242a');rect(-23,24,46,11,'#201a21');rect(-19,34,9,7,'#17171c');rect(-4,32,10,9,'#17171c');rect(11,34,10,7,'#17171c');rect(20,29,7,8,'#17171c');rect(-15,-1,30,3,'#a13c3a');rect(-19,14,38,3,'#765c42');return}
  if(kind==='torso'){rect(-13,-16,26,29,'#17181e');rect(-11,-14,22,22,'#625344');rect(-8,-12,16,18,'#827054');rect(-5,-7,10,13,'#392f30');rect(-3,-4,6,8,'#d74c46');rect(-10,3,20,4,'#b49362');rect(-13,11,26,5,'#30272a');return}
  if(kind==='helm'){rect(-10,-8,20,15,'#201d22');rect(-8,-14,16,11,'#5c5145');rect(-6,-12,12,4,'#9c8058');rect(-8,-4,16,7,'#74644d');rect(-6,-1,12,2,'#e35149');rect(-12,4,24,4,'#362c2d');return}
  if(kind==='crown'){rect(-12,2,24,4,'#b18b4d');rect(-10,-5,5,8,'#c8a65f');rect(-3,-10,6,13,'#e0bd72');rect(5,-6,5,9,'#c8a65f');rect(-9,3,18,2,'#f1d89b');return}
  if(kind==='shoulderL'||kind==='shoulderR'){const d=kind==='shoulderL'?-1:1;rect(d*2,-7,d*12,14,'#28252a');rect(d*5,-10,d*12,10,'#78664e');rect(d*7,-8,d*8,5,'#a64640');rect(d*11,-5,d*4,8,'#4a4140');rect(d*3,5,d*10,4,'#b28a53');return}
  if(kind==='armL'||kind==='armR'){const d=kind==='armL'?-1:1;rect(d*2,-5,d*8,12,'#554b42');rect(d*4,3,d*7,10,'#29272c');rect(d*5,9,d*8,5,'#8b704e');rect(d*8,12,d*5,5,'#382e2d');return}
  if(kind==='legL'||kind==='legR'){const d=kind==='legL'?-1:1;rect(d*2,-5,d*9,12,'#38333a');rect(d*3,5,d*10,12,'#655442');rect(d*5,10,d*9,9,'#28252b');rect(d*5,16,d*11,4,'#b0915d');rect(d*6,19,d*11,4,'#1a1b20');return}
  if(kind==='sword'){rect(-3,-3,6,9,'#62472e');rect(-2,-16,4,15,'#a48753');rect(-3,-15,6,3,'#e2c17d');rect(-2,-55,4,40,'#b9b5a9');rect(-1,-52,2,33,'#f6edcf');rect(-4,-58,8,4,'#ddd2b2');rect(-3,-59,6,2,'#fff1c8');return}
}
const finalBossParts=[['cape',-2,2,2.35,-6,-7,-.9],['legL',-10,22,2.45,-3,-8,-.6],['legR',7,22,2.55,7,-9,.8],['shoulderL',-15,-13,2.05,-11,-12,-1.1],['shoulderR',15,-13,2.15,13,-13,1],['armL',-22,-7,2.25,-19,-4,-1.8],['armR',22,-7,2.3,20,-9,1.7],['torso',0,-10,2.75,0,-18,.4],['helm',0,-31,2.65,-2,-26,-1.2],['crown',0,-44,2.8,2,-35,1.5],['sword',34,-6,2.4,37,-22,2.4]];
function drawFinalBossDeath(scene,p,cx,cy){
  const t=scene.time,shake=clamp(1-t/5.7,0,1),impact=Math.exp(-Math.pow((t-.34)*8,2)),flare=Math.exp(-Math.pow((t-4.55)*2.8,2));
  // A sequence of camera moves gives the death a readable build: impact, orbiting
  // close-up, pull-back for the break, then a fast retreat into the light.
  const smooth=(a,b,v)=>{const q=clamp((v-a)/(b-a),0,1);return q*q*(3-2*q)};
  const push=smooth(0,.9,t),orbit=smooth(.65,2.4,t)*(1-smooth(3.55,4.55,t)),retreat=smooth(3.65,5.05,t);
  const zoom=1.02+push*.62+orbit*.15-retreat*.72+flare*.18;
  const camRot=Math.sin(t*2.5)*.035*shake+Math.sin(t*19)*.022*impact+Math.sin(t*1.9)*.075*orbit-Math.sin(t*2.3)*.025*retreat;
  const camX=Math.sin(t*1.35)*38*orbit-Math.sin(t*2.1)*17*retreat+Math.sin(t*23)*8*impact;
  const camY=Math.cos(t*1.1)*24*orbit-20*push+34*retreat+Math.sin(t*27)*6*impact;
  const sky=ctx.createLinearGradient(0,0,0,height);sky.addColorStop(0,'#080912');sky.addColorStop(.52,'#211820');sky.addColorStop(1,'#09090e');ctx.fillStyle=sky;ctx.fillRect(0,0,width,height);
  ctx.save();ctx.translate(cx,cy);ctx.rotate(camRot);ctx.scale(zoom,zoom);ctx.translate(-cx+camX+Math.sin(t*.8)*8*shake,-cy+camY+Math.cos(t*1.1)*5*shake);
  const horizon=height*.69;ctx.fillStyle='#17131a';ctx.beginPath();ctx.moveTo(0,horizon-20);ctx.lineTo(width*.14,horizon-38);ctx.lineTo(width*.28,horizon-21);ctx.lineTo(width*.43,horizon-43);ctx.lineTo(width*.62,horizon-25);ctx.lineTo(width*.79,horizon-41);ctx.lineTo(width,horizon-17);ctx.lineTo(width,height);ctx.lineTo(0,height);ctx.fill();
  for(let i=0;i<9;i++){const side=i%2?-1:1,px=side<0?i*23:width-i*25,top=horizon-40-(i%4)*24+Math.sin(t+i)*2;ctx.globalAlpha=.58;rect(px-8,top,16,height-top,'#211b24');rect(px-5,top+8,3,height-top-8,i%3?'#372630':'#633535');rect(px-12,top+5,24,5,'#111218');for(let wy=top+15;wy<horizon-4;wy+=21)rect(px-2,wy,4,7,'#a7523e')}
  ctx.globalAlpha=1;
  const floorY=horizon+8;ctx.fillStyle='#17151b';ctx.beginPath();ctx.moveTo(0,floorY-16);ctx.lineTo(width*.5,floorY-38);ctx.lineTo(width,floorY-12);ctx.lineTo(width,height);ctx.lineTo(0,height);ctx.fill();
  for(let ring=0;ring<5;ring++){const r=28+ring*20+Math.sin(t*2-ring)*3;ctx.beginPath();ctx.ellipse(cx,floorY+4,r,r*.28,0,0,Math.PI*2);ctx.strokeStyle=ring%2?'#5e3434':'#9b633e';ctx.globalAlpha=.24+flare*.5;ctx.lineWidth=ring===0?3:1.5;ctx.stroke()}ctx.globalAlpha=1;
  for(let i=0;i<18;i++){const x=(i*47+Math.sin(t+i)*9)%width,y=floorY+18+(i%4)*13;ctx.globalAlpha=.18;rect(x,y,12+(i%3)*8,2,'#bc6044')}ctx.globalAlpha=1;
  const ground=floorY+7,bossX=cx,bossY=ground-42,breakStart=1.65;
  ctx.globalAlpha=.48;ctx.beginPath();ctx.ellipse(bossX,ground+8,54+impact*17,12+impact*4,0,0,Math.PI*2);ctx.fillStyle='#030307';ctx.fill();ctx.globalAlpha=1;
  for(const part of finalBossParts){const [kind,bx,by,release,vx,vy,spin]=part,age=t-release;ctx.save();if(age<=0){ctx.translate(bossX+bx,bossY+by);if(t<.72)ctx.rotate(-.12*clamp(t/.72,0,1));else if(t<breakStart)ctx.rotate(Math.sin(t*15+(bx+by))*Math.max(0,t-.72)*.025);else if(t<release)ctx.rotate(Math.sin(t*24+(bx+by))*Math.min(.16,(t-breakStart)*.07));drawFinalBossPart(kind)}else{const flight=age,fade=1-clamp((flight-2.2)/.8,0,1),lift=Math.max(-58,-38*flight+18*flight*flight),kick=1+Math.min(1,age*3);ctx.translate(bossX+bx+vx*flight*14*kick,bossY+by+lift);ctx.rotate(spin*flight*1.35);ctx.globalAlpha=fade;ctx.scale(Math.max(.3,1-flight*.17),Math.max(.3,1-flight*.17));drawFinalBossPart(kind)}ctx.restore()}
  if(t>.58&&t<4.4){const corePulse=1+Math.sin(t*17)*.16,alpha=clamp((t-.58)*1.3,0,1)*clamp((4.4-t)*1.3,0,1);ctx.globalAlpha=alpha;const glow=ctx.createRadialGradient(bossX,bossY-12,2,bossX,bossY-12,62*corePulse);glow.addColorStop(0,'rgba(255,255,225,.96)');glow.addColorStop(.18,'rgba(255,205,110,.76)');glow.addColorStop(.52,'rgba(233,88,59,.34)');glow.addColorStop(1,'rgba(233,88,59,0)');ctx.fillStyle=glow;ctx.fillRect(bossX-70,bossY-82,140,140);ctx.globalAlpha=alpha*.85;ctx.strokeStyle='#ffe5a0';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(bossX,bossY-10);ctx.lineTo(bossX-8,bossY-27);ctx.lineTo(bossX+2,bossY-39);ctx.lineTo(bossX-4,bossY-52);ctx.moveTo(bossX,bossY-9);ctx.lineTo(bossX+11,bossY-22);ctx.lineTo(bossX+6,bossY-34);ctx.stroke();ctx.globalAlpha=1}
  if(t>.72&&t<4.4){for(let i=0;i<6;i++){const a=i*Math.PI/3+t*.17,r=34+Math.min(t,3)*8;ctx.strokeStyle=i%2?'#d45b49':'#f2bd70';ctx.globalAlpha=.52;ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(bossX+Math.cos(a)*8,bossY-12+Math.sin(a)*5);ctx.lineTo(bossX+Math.cos(a)*r,bossY-12+Math.sin(a)*r*.7);ctx.lineTo(bossX+Math.cos(a)*(r+8),bossY-12+Math.sin(a)*(r+8)*.7);ctx.stroke()}ctx.globalAlpha=1}
  for(let i=0;i<92;i++){const born=2.1+(i%13)*.045,age=t-born;if(age<=0)continue;const a=i*2.399+(i%5)*.13,speed=19+(i*17%43),x=bossX+Math.cos(a)*speed*age,y=bossY-14+Math.sin(a)*speed*age*.62+17*age*age,alpha=1-clamp((age-1.6)/1.4,0,1);if(alpha<=0)continue;ctx.save();ctx.translate(x,y);ctx.rotate(a+age*(i%2?3:-4));ctx.globalAlpha=alpha*(.45+flare*.55);rect(-1-(i%3),-2,3+i%5,3+i%4,i%5===0?'#f6e7bd':i%3?'#9e4d43':'#d4a05b');ctx.restore()}
  for(let i=0;i<48;i++){const born=3.6+(i%9)*.035,age=t-born;if(age<0||age>2)continue;const a=i*2.399+1.1,r=age*(42+(i%7)*12),x=bossX+Math.cos(a)*r,y=bossY-10+Math.sin(a)*r*.68;ctx.globalAlpha=(1-age/2)*.9;rect(x-1,y-1,2+i%3,2+i%2,i%4?'#ffdca0':'#fff8dc')}ctx.globalAlpha=1;
  if(t>3.6){const q=clamp((t-3.6)/1.1,0,1);for(let i=0;i<3;i++){const rr=q*(80+i*35)+i*8;ctx.globalAlpha=(1-q)*.7;ctx.strokeStyle=i===0?'#fff0bb':i===1?'#e9a35b':'#af5546';ctx.lineWidth=i===0?3:1.5;ctx.beginPath();ctx.ellipse(cx,ground,rr,rr*.25,0,0,Math.PI*2);ctx.stroke()}ctx.globalAlpha=1}
  ctx.restore();
  if(t<.95){ctx.globalAlpha=impact*.72;rect(0,0,width,height,'#fff1cf');ctx.globalAlpha=1}
  // Brief radial streaks sell the shockwave without obscuring the pixel art.
  if(t>1.45&&t<4.8){const phase=clamp(Math.min((t-1.45)*2,(4.8-t)*1.4),0,1);ctx.save();ctx.translate(cx,cy);for(let i=0;i<38;i++){const a=i*2.399+t*.16,inner=34+(i%6)*12,outer=Math.max(width,height)*(.42+(i%5)*.055);ctx.globalAlpha=phase*(i%4===0?.28:.12);ctx.strokeStyle=i%5===0?'#ffe6ad':'#c87b5d';ctx.lineWidth=i%7===0?2:1;ctx.beginPath();ctx.moveTo(Math.cos(a)*inner,Math.sin(a)*inner*.66);ctx.lineTo(Math.cos(a)*outer,Math.sin(a)*outer*.66);ctx.stroke()}ctx.restore();ctx.globalAlpha=1}
  const bar=height*(.035+.025*smooth(0,.8,t)*(1-smooth(4.6,5.5,t)));rect(0,0,width,bar,'#050509');rect(0,height-bar,width,bar,'#050509');
  const vignette=ctx.createRadialGradient(cx,cy,Math.min(width,height)*.2,cx,cy,Math.max(width,height)*.72);vignette.addColorStop(0,'rgba(0,0,0,0)');vignette.addColorStop(.72,'rgba(4,3,8,.13)');vignette.addColorStop(1,'rgba(2,2,5,.72)');ctx.fillStyle=vignette;ctx.fillRect(0,0,width,height);
  if(t>4.9){const whiteIn=clamp((t-4.9)/.22,0,1),whiteOut=1-clamp((t-6.9)/.2,0,1),veil=whiteIn*whiteOut;ctx.globalAlpha=veil;rect(0,0,width,height,'#fff');ctx.globalAlpha=1;ctx.globalAlpha=veil*.48;const glow=ctx.createRadialGradient(cx,cy,1,cx,cy,Math.max(width,height)*.72);glow.addColorStop(0,'rgba(255,255,255,.95)');glow.addColorStop(.45,'rgba(255,255,255,.58)');glow.addColorStop(1,'rgba(255,255,255,0)');ctx.fillStyle=glow;ctx.fillRect(0,0,width,height);ctx.globalAlpha=1}
  if(t>1.15&&t<4.2){ctx.globalAlpha=clamp(Math.min((t-1.15)*2,(4.2-t)*2),0,1);ctx.textAlign='center';ctx.font='700 10px ui-monospace,monospace';ctx.fillStyle='#eed9b0';ctx.fillText('THE LAST SEAL BREAKS',cx,height*.15);ctx.globalAlpha=1}
}
function drawEndingHouse(x,y,s,roof,wall,trim){ctx.fillStyle='#05060855';ctx.fillRect(x-s*28,y-s*3,s*58,s*9);rect(x-s*24,y-s*34,s*48,s*35,wall);ctx.beginPath();ctx.moveTo(x-s*30,y-s*31);ctx.lineTo(x,y-s*59);ctx.lineTo(x+s*30,y-s*31);ctx.closePath();ctx.fillStyle=roof;ctx.fill();rect(x-s*28,y-s*32,s*56,4,trim);rect(x-s*18,y-s*26,8,9,'#293039');rect(x+s*10,y-s*26,8,9,'#293039');rect(x-s*16,y-s*24,4,5,'#e5c987');rect(x+s*12,y-s*24,4,5,'#e5c987');rect(x-s*4,y-s*19,9,20,'#49352b');rect(x-s*2,y-s*14,2,2,'#d1ad68');rect(x-s*25,y-s*10,50,3,trim);rect(x-s*31,y-s*31,62,3,'#302b28');rect(x-s*2,y-s*58,5,12,'#51443a')}
function drawEndingVillager(x,y,s,shirt,phase,wave){const step=Math.sin(phase)*2,skin='#d2a77e';ctx.globalAlpha=.28;rect(x-s*5,y+s*6,s*10,2,'#11170f');ctx.globalAlpha=1;rect(x-s*4,y-s*12,s*8,s*8,'#44352b');rect(x-s*3,y-s*11,s*6,s*6,skin);rect(x-s*4,y-s*13,s*8,s*3,'#55402d');rect(x-s*5,y-s*3,s*10,s*7,shirt);rect(x-s*4,y+s*3,s*3,s*5+step,'#46382c');rect(x+s,y+s*3,s*3,s*5-step,'#46382c');rect(x-s*7,y-s*2,s*3,s*6,'#c19469');if(wave){const arm=Math.sin(phase*1.8)*4;rect(x+s*5,y-s*6+arm,s*3,s*10,'#c19469');rect(x+s*5,y-s*10+arm,s*4,s*4,skin)}else rect(x+s*5,y-s*2,s*3,s*6,'#c19469')}
function drawVillagePeaceCinematic(scene,p,cx,cy){
  const t=scene.time,dawn=clamp(t/4.7,0,1),wide=clamp((t-4.4)/2.8,0,1),zoom=1.48-.58*(wide*wide*(3-2*wide)),panX=Math.sin(Math.min(t,5)*.42)*20*(1-wide),panY=42*Math.exp(-t*.68)*(1-wide)-20*wide+Math.sin(t*.55)*4,flash=clamp(1-t/.72,0,1);
  const sky=ctx.createLinearGradient(0,0,0,height);sky.addColorStop(0,`rgb(${Math.round(24+102*dawn)},${Math.round(34+93*dawn)},${Math.round(54+71*dawn)})`);sky.addColorStop(.56,'#d8b57e');sky.addColorStop(1,'#ead69e');ctx.fillStyle=sky;ctx.fillRect(0,0,width,height);
  ctx.save();ctx.translate(cx,cy);ctx.scale(zoom,zoom);ctx.translate(-cx+panX,-cy+panY);
  for(let i=0;i<34;i++){const age=t-(i%11)*.045;if(age<0||age>2.6)continue;const rise=age/2.6,x=cx+Math.sin(age*2+i*1.7)*(13+age*14)+Math.cos(i*2.4)*5,y=height*.79-rise*height*.72,alpha=(1-age/2.6)*(.48+.45*Math.sin(age*11+i));ctx.globalAlpha=alpha;ctx.strokeStyle=i%4?'#e7bf75':'#fff1bc';ctx.lineWidth=i%7===0?1.5:1;ctx.beginPath();ctx.moveTo(x-Math.sin(i)*3,y+10+age*3);ctx.quadraticCurveTo(x+Math.cos(age*3+i)*5,y+3,x,y);ctx.stroke();rect(x-1,y-1,i%6===0?3:2,i%6===0?3:2,i%3?'#f1d293':'#fff4c7')}ctx.globalAlpha=1;
  const sunX=width*(.77-.1*clamp(t/5,0,1)),sunY=height*.25;const halo=ctx.createRadialGradient(sunX,sunY,2,sunX,sunY,Math.max(width,height)*.54);halo.addColorStop(0,`rgba(255,239,185,${.62*dawn})`);halo.addColorStop(.28,`rgba(255,213,134,${.3*dawn})`);halo.addColorStop(1,'rgba(255,213,134,0)');ctx.fillStyle=halo;ctx.fillRect(0,0,width,height);
  for(let i=0;i<8;i++){const a=-2.7+i*.18+Math.sin(t*.2)*.05;ctx.globalAlpha=dawn*(.025+(i%3)*.012);ctx.fillStyle='#fff1c0';ctx.beginPath();ctx.moveTo(sunX,sunY);ctx.lineTo(sunX+Math.cos(a)*width*1.4-9,sunY+Math.sin(a)*height*1.7);ctx.lineTo(sunX+Math.cos(a)*width*1.4+9,sunY+Math.sin(a)*height*1.7);ctx.closePath();ctx.fill()}ctx.globalAlpha=1;
  for(let layer=0;layer<3;layer++){const y=height*(.46+layer*.085),offset=Math.sin(t*.18+layer)*12;ctx.fillStyle=['#7d8a6a','#697a5e','#53694e'][layer];ctx.beginPath();ctx.moveTo(0,y+28);for(let x=-20;x<width+30;x+=18)ctx.lineTo(x,y+Math.sin(x*.017+layer*2.1)*11+offset);ctx.lineTo(width,height);ctx.lineTo(0,height);ctx.fill()}
  for(let i=0;i<5;i++){const x=(i*151+35+t*(i%2?4:2))%(width+100)-40,y=height*(.17+(i%3)*.095)+Math.sin(t*.5+i)*3;ctx.globalAlpha=.32+dawn*.38;rect(x,y,32,5,'#f8e6c2');rect(x+8,y-4,26,5,'#f8e6c2');rect(x+26,y+1,17,4,'#f8e6c2')}ctx.globalAlpha=1;
  const groundY=height*.66;rect(0,groundY,width,height-groundY,'#64744f');for(let i=0;i<180;i++){const x=(i*47)%width,y=groundY+((i*31)%(height-groundY));rect(x,y,1+(i%3===0?1:0),1,i%4?'#748354':'#89915a')}
  // A moving road pulls the camera from the foreground into the village square.
  ctx.lineCap='round';ctx.beginPath();ctx.moveTo(width*.48,height+12);ctx.bezierCurveTo(width*.55,height*.82,width*.43,height*.73,width*.52,height*.62);ctx.bezierCurveTo(width*.56,height*.56,width*.52,height*.51,width*.5,height*.47);ctx.strokeStyle='#514a3d';ctx.lineWidth=47;ctx.stroke();ctx.strokeStyle='#a79670';ctx.lineWidth=37;ctx.stroke();ctx.strokeStyle='#b5a37d';ctx.lineWidth=1.5;ctx.setLineDash([3,8]);ctx.stroke();ctx.setLineDash([]);
  for(let i=0;i<9;i++){const x=width*.5+(i-4)*11,y=height*.6+(i%3)*8;rect(x-2,y,4,2,i%2?'#d0b985':'#8e846c')}
  // The village buildings share the game's timber, stone and warm window palette.
  drawEndingHouse(width*.17,height*.66,.74,'#554238','#806448','#9f8054');drawEndingHouse(width*.34,height*.62,.88,'#594437','#806446','#a08356');drawEndingHouse(width*.68,height*.62,.9,'#514339','#72634e','#9d8052');drawEndingHouse(width*.85,height*.68,.72,'#5d4838','#866b49','#ab8958');drawEndingHouse(width*.49,height*.48,1.02,'#493b34','#756044','#c19c5f');
  // Forge chimney smoke and market pennants move in the morning breeze.
  for(let i=0;i<7;i++){const age=(t*.36+i*.16)%1,x=width*.35+Math.sin(age*7+i)*7-age*12,y=height*.48-age*33;ctx.globalAlpha=(1-age)*.28;rect(x,y,5+age*8,4+age*6,'#d7d0bb')}ctx.globalAlpha=1;
  for(let i=0;i<5;i++){const x=width*.39+i*12,y=height*.545+Math.sin(t*2+i)*2;rect(x,y,5,12,i%2?'#9d5445':'#657c58');rect(x,y+10,5,2,'#d9c38d')}
  // Trees, orchard leaves, and flowers animate at different depths.
  for(let i=0;i<15;i++){const side=i%2?-1:1,x=i%2?width*.04+(i*23%85):width*.9+(i*19%60),y=groundY-5+(i%4)*19,s=.55+(i%4)*.16,sway=Math.sin(t*1.4+i)*2;rect(x-3*s,y-28*s,6*s,31*s,'#514132');rect(x-17*s+sway,y-43*s,34*s,22*s,i%2?'#536748':'#61754b');rect(x-12*s-sway,y-53*s,25*s,19*s,i%3?'#667c50':'#748455');rect(x-8*s+sway,y-48*s,7*s,6*s,'#84925b')}
  for(let i=0;i<35;i++){const x=(i*79+t*(8+i%6))%width,y=groundY+8+(i*43%(height-groundY-12)),bloom=Math.sin(t*2+i);rect(x,y,2,2,i%3?'#d5bd78':'#f1dfaa');if(bloom>.55)rect(x-1,y-2,2,2,'#f4eac8')}
  // Villagers gather along the road, wave, and turn toward the returning hero.
  for(let i=0;i<8;i++){const progress=(t*.055+i*.137)%1,x=width*(.36+progress*.27)+(i%2?11:-13),y=height*(.57+progress*.24)+(i%3)*5,s=.72+progress*.55;drawEndingVillager(x,y,s,['#9b5941','#657951','#607287','#aa8152'][i%4],t*5+i,i%3!==1&&t>4.4)}
  if(t>3.4){const appear=clamp((t-3.4)/1.25,0,1),heroY=height*.83+(1-appear)*35+Math.sin(t*5)*1.5;ctx.save();ctx.globalAlpha=appear;ctx.translate(width*.5,heroY);ctx.scale(2.25,2.25);pixelSprite(heroRows,-8,-18,heroPalette,1);rect(7,-15,2,14,'#b9b3a0');rect(6,-17,4,3,'#eee4c5');ctx.restore();ctx.globalAlpha=1}
  for(let i=0;i<5;i++){const x=(i*139+t*24)%width,y=height*(.3+(i%3)*.09)+Math.sin(t*2+i)*2,w=4+Math.sin(t*8+i)*2;ctx.strokeStyle='#343a32';ctx.globalAlpha=.5;ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(x-w,y);ctx.quadraticCurveTo(x,y+3,x+w,y);ctx.stroke()}ctx.globalAlpha=1;
  ctx.restore();
  if(dawn<1){ctx.globalAlpha=(1-dawn)*.48;rect(0,0,width,height,'#19202a');ctx.globalAlpha=1}
  if(flash>.01){const g=ctx.createRadialGradient(cx,cy,2,cx,cy,Math.max(width,height)*.65);g.addColorStop(0,`rgba(255,248,218,${flash})`);g.addColorStop(.35,`rgba(255,225,163,${flash*.7})`);g.addColorStop(1,'rgba(255,225,163,0)');ctx.fillStyle=g;ctx.fillRect(0,0,width,height)}
  if(t>5.2){const a=clamp((t-5.2)/.85,0,1),panelX=width*.05,panelW=width*.9;ctx.globalAlpha=a*.32;rect(0,0,width,height,'#17231b');ctx.globalAlpha=a;ctx.fillStyle='#1a2119bb';ctx.fillRect(panelX,height*.085,panelW,43);ctx.strokeStyle='#d0b477';ctx.lineWidth=1;ctx.strokeRect(panelX+1,height*.085+1,panelW-2,41);ctx.textAlign='center';ctx.textBaseline='middle';ctx.font=`700 ${Math.min(11,width*.05)}px system-ui,sans-serif`;ctx.fillStyle='#fff0c5';ctx.shadowColor='#c38e4f';ctx.shadowBlur=15;ctx.fillText('\uB9C8\uCE68\uB0B4, \uB9C8\uC744\uC5D0 \uD3C9\uD654\uAC00 \uCC3E\uC544\uC654\uB2E4.',cx,height*.085+21);ctx.shadowBlur=0;ctx.globalAlpha=1}
}
function drawCinematic(scene){
  const p=clamp(scene.time/scene.duration,0,1),cx=width/2,cy=height/2;
  ctx.save();
  if(scene.type==='finalBossDeath'){drawFinalBossDeath(scene,p,cx,cy);ctx.restore();ctx.globalAlpha=1;return}
  if(scene.type==='villagePeace'){drawVillagePeaceCinematic(scene,p,cx,cy);ctx.restore();ctx.globalAlpha=1;return}
  const bg=ctx.createLinearGradient(0,0,0,height);bg.addColorStop(0,'#090a12');bg.addColorStop(.55,'#171522');bg.addColorStop(1,'#08090f');ctx.fillStyle=bg;ctx.fillRect(0,0,width,height);
  for(let i=0;i<54;i++){const x=(i*113+Math.floor(scene.time*13)%width)%width,y=(i*67+Math.floor(scene.time*7)%height*.35)%(height*.72);rect(x,y,i%8===0?2:1,i%8===0?2:1,i%4?'#68617a':'#c6afd7')}
  const horizon=height*.68;ctx.fillStyle='#171522';ctx.beginPath();ctx.moveTo(0,horizon-12);ctx.lineTo(width*.18,horizon-23);ctx.lineTo(width*.5,horizon-9);ctx.lineTo(width*.82,horizon-24);ctx.lineTo(width,horizon-12);ctx.lineTo(width,height);ctx.lineTo(0,height);ctx.closePath();ctx.fill();
  for(let i=0;i<12;i++){const x=(i/11)*width;ctx.globalAlpha=.16;rect(x,horizon+(i%3)*5,1,height-horizon,'#b78bce')}ctx.globalAlpha=1;
  if(scene.type==='riftEntry'){
    const open=clamp((p-.06)/.63,0,1),close=clamp((p-.84)/.16,0,1),turn=scene.time*3.6,portalY=cy*.82;
    ctx.globalAlpha=.28+.3*open;ctx.beginPath();ctx.ellipse(cx,portalY,18+open*width*.22,9+open*height*.24,Math.sin(turn)*.08,0,Math.PI*2);ctx.fillStyle='#795396';ctx.fill();ctx.globalAlpha=1;
    for(let ring=0;ring<5;ring++){const rx=12+open*(width*.2+ring*8),ry=7+open*(height*.21+ring*5);ctx.beginPath();ctx.ellipse(cx,portalY,rx,ry,turn*(ring%2?-.18:.12)+ring*.07,turn+ring*.7,turn+Math.PI*(1.25+ring*.06));ctx.strokeStyle=ring%2?'#dbc9ec':'#8967a6';ctx.globalAlpha=.35+open*.58;ctx.lineWidth=ring===0?3:1.5;ctx.stroke()}
    ctx.globalAlpha=1;
    for(let i=0;i<60;i++){const angle=i*2.399+turn,outer=Math.max(width,height)*.75,r=outer*Math.pow(1-open,1.25)+5+(i%5)*3,x=cx+Math.cos(angle)*r,y=portalY+Math.sin(angle)*r*.62;ctx.beginPath();ctx.moveTo(x+Math.cos(angle)*18,y+Math.sin(angle)*12);ctx.lineTo(x,y);ctx.strokeStyle=i%4?'#8564a2':'#eee1f5';ctx.globalAlpha=.28+open*.5;ctx.lineWidth=i%9===0?2:1;ctx.stroke()}
    ctx.globalAlpha=1;
    const pull=clamp((p-.12)/.68,0,1),px=cx+width*.23*(1-pull),py=height*.78-(height*.31)*pull,heroScale=2.1*(1-pull)+.04,heroAlpha=1-close;
    if(pull<1&&heroAlpha>.01){ctx.save();ctx.translate(px,py);ctx.rotate(pull*5.4);ctx.scale(heroScale,heroScale);ctx.globalAlpha=heroAlpha;pixelSprite(heroRows,-8,-18,heroPalette,1);ctx.restore();ctx.globalAlpha=1}
    const portalFlash=Math.max(close*.8,Math.exp(-Math.pow((p-.79)*22,2))*.85);if(portalFlash>.01){const glow=ctx.createRadialGradient(cx,portalY,2,cx,portalY,Math.max(width,height)*.48);glow.addColorStop(0,`rgba(235,218,255,${portalFlash})`);glow.addColorStop(.18,`rgba(161,112,196,${portalFlash*.58})`);glow.addColorStop(1,'rgba(7,7,15,0)');ctx.fillStyle=glow;ctx.fillRect(0,0,width,height)}
    if(p>.2&&p<.82){ctx.textAlign='center';ctx.font='600 11px system-ui,sans-serif';ctx.fillStyle='#d9c8e6';ctx.globalAlpha=Math.sin((p-.2)/.62*Math.PI);ctx.fillText('RIFT  /  CROSSING',cx,height*.88);ctx.globalAlpha=1}
  }else if(scene.type==='finalBossDeath'){
    const groundY=height*.69,collapse=clamp((p-.17)/.48,0,1),burstOut=clamp((p-.56)/.44,0,1),shake=(1-collapse)*Math.sin(scene.time*62)*3;
    ctx.fillStyle='#17121a';ctx.beginPath();ctx.moveTo(0,groundY);ctx.lineTo(width*.12,groundY-12);ctx.lineTo(width*.28,groundY+3);ctx.lineTo(width*.47,groundY-15);ctx.lineTo(width*.7,groundY+1);ctx.lineTo(width*.88,groundY-10);ctx.lineTo(width,groundY+4);ctx.lineTo(width,height);ctx.lineTo(0,height);ctx.fill();
    for(let i=0;i<40;i++){const a=i*2.399+scene.time*.35,r=18+burstOut*(95+(i%7)*11),x=cx+shake+Math.cos(a)*r,y=groundY-45+Math.sin(a)*r*.68+burstOut*burstOut*scene.time*22;if(burstOut>.04){ctx.save();ctx.translate(x,y);ctx.rotate(a+scene.time*3);ctx.globalAlpha=clamp(1-burstOut*.7,0,1);rect(-2-(i%3),-3+(i%4),5+i%4,5+i%3,i%4===0?'#e6c17a':i%3?'#8b4140':'#c99766');ctx.restore()}}
    if(burstOut<.95){const rise=collapse*10,scale=2.35*(1-collapse*.24);ctx.save();ctx.translate(cx+shake,groundY-34+rise);ctx.scale(scale,scale);rect(-13,-21,26,37,'#17161d');rect(-19,-9,38,20,'#29242a');rect(-12,-26,24,11,'#76614c');rect(-8,-32,16,12,'#c1a36b');rect(-12,-4,24,4,'#d04a42');rect(-20,7,40,13,'#201b20');rect(-15,20,10,10,'#15151b');rect(5,20,10,10,'#15151b');ctx.restore()}
    const flash=Math.exp(-Math.pow((p-.64)*19,2));if(flash>.02){ctx.globalAlpha=flash*.7;rect(0,0,width,height,'#fff2c8');ctx.globalAlpha=1}
    if(p>.24&&p<.94){ctx.globalAlpha=clamp(Math.min((p-.24)*5,(.94-p)*7),0,1);ctx.textAlign='center';ctx.font='700 19px system-ui,sans-serif';ctx.fillStyle='#f5e8cd';ctx.shadowColor='#d65c4e';ctx.shadowBlur=16;ctx.fillText('THE LAST KING FALLS',cx,height*.18);ctx.shadowBlur=0;ctx.globalAlpha=1}
  }else if(scene.type==='villagePeace'){
    const dawn=clamp(p*1.5,0,1),sky=ctx.createLinearGradient(0,0,0,height);sky.addColorStop(0,'#697b83');sky.addColorStop(.55,'#c2aa7f');sky.addColorStop(1,'#e1c98c');ctx.fillStyle=sky;ctx.fillRect(0,0,width,height);
    const sunX=width*(.78-p*.12),sunY=height*.28;ctx.globalAlpha=.75;ctx.beginPath();ctx.arc(sunX,sunY,24+Math.sin(scene.time*2)*2,0,Math.PI*2);ctx.fillStyle='#fff0bd';ctx.fill();ctx.globalAlpha=1;
    for(let layer=0;layer<3;layer++){const y=height*(.54+layer*.09);ctx.fillStyle=['#64745c','#53634e','#384b3e'][layer];ctx.beginPath();ctx.moveTo(0,y);for(let x=0;x<=width+20;x+=20)ctx.lineTo(x,y+Math.sin(x*.021+layer*2)*10);ctx.lineTo(width,height);ctx.lineTo(0,height);ctx.fill()}
    const ash=clamp(1-p*3.5,0,1);if(ash>0){for(let i=0;i<28;i++){const a=i*2.399,r=scene.time*30+(i%6)*7,sx=cx+Math.cos(a)*r,sy=height*.36+Math.sin(a)*r*.58;ctx.save();ctx.translate(sx,sy);ctx.rotate(a+scene.time*2);ctx.globalAlpha=ash*.8;rect(-2,-2,4+i%3,3+i%2,i%3?'#bc8c68':'#eee0b3');ctx.restore()}}
    for(let i=0;i<5;i++){const x=width*(.12+i*.18)-p*12,y=height*(.56+(i%2)*.1),w=29+(i%3)*5,h=22+(i%2)*6;rect(x-w/2,y-h,w,h,'#806345');ctx.beginPath();ctx.moveTo(x-w/2-4,y-h);ctx.lineTo(x,y-h-13);ctx.lineTo(x+w/2+4,y-h);ctx.closePath();ctx.fillStyle=i%2?'#554637':'#594c3b';ctx.fill();rect(x-4,y-11,8,11,'#342b25');rect(x-w*.34,y-h+7,6,6,'#e6cd8e');rect(x+w*.12,y-h+7,6,6,'#e6cd8e')}
    for(let i=0;i<9;i++){const x=(i*73+scene.time*9)%width,y=height*(.57+(i%4)*.085);rect(x,y-13,4,14,'#433d30');rect(x-8,y-24,20,16,i%2?'#536647':'#68754b');rect(x-5,y-29,14,13,'#718055')}
    for(let i=0;i<6;i++){const x=width*(.19+i*.115),y=height*.79+Math.sin(scene.time*1.2+i)*2;ctx.save();ctx.translate(x,y);pixelSprite(heroRows,-8,-18,heroPalette,1);ctx.restore()}
    const textAlpha=clamp((p-.34)*4,0,1)*clamp((1-p)*7,0,1);ctx.globalAlpha=textAlpha;ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='700 22px system-ui,sans-serif';ctx.fillStyle='#fff5d9';ctx.shadowColor='#4d4b38';ctx.shadowBlur=8;ctx.fillText('\uB9C8\uC744\uC5D0 \uD3C9\uD654\uB97C \uCC3E\uC558\uB2E4',cx,height*.17);ctx.shadowBlur=0;ctx.font='600 10px ui-monospace,monospace';ctx.fillStyle='#f1dfb5';ctx.fillText('PEACE RETURNS TO THE VILLAGE',cx,height*.17+23);ctx.globalAlpha=1;
  }else{
    const groundY=height*.72,rise=clamp((p-.13)/.55,0,1),riseEase=1-Math.pow(1-rise,3),impact=Math.exp(-Math.pow((p-.69)*18,2));
    ctx.fillStyle='#292432';ctx.beginPath();ctx.moveTo(width*.12,groundY+5);ctx.lineTo(width*.3,groundY-5);ctx.lineTo(width*.48,groundY+2);ctx.lineTo(width*.68,groundY-7);ctx.lineTo(width*.9,groundY+8);ctx.lineTo(width*.98,height);ctx.lineTo(width*.03,height);ctx.closePath();ctx.fill();
    for(let i=0;i<11;i++){const sx=width*.5+(i-5)*15,ex=sx+(i%2?1:-1)*(8+(i%4)*5);ctx.strokeStyle=i%3?'#655071':'#bd91d4';ctx.globalAlpha=.35+impact*.5;ctx.lineWidth=i%3===0?2:1;ctx.beginPath();ctx.moveTo(sx,groundY+2);ctx.lineTo(ex,groundY+12+(i%4)*8);ctx.lineTo(ex+(i%2?5:-4),groundY+30+(i%3)*9);ctx.stroke()}
    ctx.globalAlpha=.5+impact*.45;ctx.beginPath();ctx.ellipse(cx,groundY+5,24+impact*36,6+impact*9,0,0,Math.PI*2);ctx.fillStyle='#9e70b7';ctx.fill();ctx.globalAlpha=1;
    const bossY=height+50-(height+50-(groundY-18))*riseEase,bodyScale=1.9+.22*riseEase,shakeX=Math.sin(scene.time*42)*impact*5;
    if(boss&&boss.active){ctx.save();ctx.translate(cx+shakeX,bossY);ctx.scale(bodyScale,bodyScale);drawRiftBoss(boss.x*TILE,boss.y*TILE);ctx.restore()}
    for(let i=0;i<34;i++){const angle=i*2.399+scene.time*.7,age=Math.max(0,scene.time-2.55),distance=age*65+(i%6)*5,x=cx+Math.cos(angle)*distance,y=groundY-8+Math.sin(angle)*distance*.62+age*age*18;if(age>0&&age<1.25){rect(x,y,i%5===0?4:2,i%5===0?4:2,i%3?'#a87abe':'#edddf4')}}
    if(impact>.05){ctx.globalAlpha=impact*.38;rect(0,0,width,height,'#e8d8f2');ctx.globalAlpha=1}
    if(p>.67&&p<.97){const alpha=clamp((p-.67)*4,0,1)*clamp((.97-p)*7,0,1);ctx.globalAlpha=alpha;ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='700 23px system-ui,sans-serif';ctx.fillStyle='#fff8ff';ctx.shadowColor='#b47bdb';ctx.shadowBlur=18;ctx.fillText('\uADE0\uC5F4\uC758 \uD30C\uBA78\uC790',cx,height*.22);ctx.shadowBlur=0;ctx.font='600 9px system-ui,sans-serif';ctx.fillStyle='#cfb9dc';ctx.fillText('RIFT WARDEN',cx,height*.22+22);ctx.globalAlpha=1}
  }
  const outro=clamp((1-p)*8,0,1);ctx.globalAlpha=1-outro;rect(0,0,width,height,'#05050a');ctx.globalAlpha=1;
  ctx.restore();ctx.globalAlpha=1;
}
function drawForestSecret(secret,camX,camY){
  if(secret.found)return;const x=Math.round(secret.x*TILE-camX),y=Math.round(secret.y*TILE-camY),f=Math.sin(performance.now()/210+secret.x)*.5+.5;
  if(secret.kind==='satchel'){rect(x-9,y+5,19,3,'#20251c');rect(x-6,y-3,12,9,'#594532');rect(x-4,y-5,8,3,'#71563a');rect(x-3,y,7,5,'#806044');rect(x-1,y-1,3,5,'#b29966');rect(x+2,y+2,2,2,'#382c22')}
  if(secret.kind==='marker'){rect(x-9,y+5,18,3,'#1d231e');rect(x-7,y-3,14,8,'#59604c');rect(x-5,y-6,10,4,'#6c7057');rect(x-2,y-3,5,2,'#aaa17b');rect(x,y-2,2,5,'#393d32');rect(x-9,y+3,3,2,'#75765a')}
  if(secret.kind==='fireflies'){for(let i=0;i<7;i++){const a=i*2.4+performance.now()/1000,r=7+(i%3)*3;ctx.globalAlpha=.35+f*.55;rect(x+Math.cos(a)*r,y+Math.sin(a)*r*.6,2,2,i%2?'#c7d58a':'#f1e2a1')}ctx.globalAlpha=1;rect(x-2,y-1,3,2,'#909b69')}
  if(secret.kind==='mushrooms'){rect(x-8,y+4,16,3,'#24251d');rect(x-5,y,2,6,'#a69c7a');rect(x+3,y-2,2,8,'#a69c7a');rect(x-8,y-2,8,3,'#72594a');rect(x+1,y-5,8,3,'#77634e');rect(x-6,y-2,2,1,'#d5c08a');rect(x+3,y-5,2,1,'#d5c08a');ctx.globalAlpha=.16+f*.12;rect(x-10,y-7,20,14,'#c0a166');ctx.globalAlpha=1}
}

function say(text){const el=document.getElementById('toast');el.textContent=text;el.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove('show'),1700)}
function levelInfo(){let level=1,left=xp,need=25;while(left>=need){left-=need;level++;need=25+level*10}return {level,left,need}}
function renderHealth(){document.getElementById('health-fill').style.width=`${player.hp/player.maxHp*100}%`;document.getElementById('health-value').textContent=`${player.hp} / ${player.maxHp}`;document.getElementById('game').classList.toggle('critical',player.hp/player.maxHp<=.25)}
function renderProgress(){const info=levelInfo();document.getElementById('level-value').textContent=info.level;document.getElementById('xp-fill').style.width=`${info.left/info.need*100}%`;document.getElementById('xp-value').textContent=`${info.left}/${info.need}`;renderForge();if(statsOpen)renderStats()}
function updatePotionBar(){const fill=document.getElementById('potion-fill'),value=document.getElementById('potion-value');fill.style.width=`${(1-potionCooldown/potionCooldownMax)*100}%`;value.textContent=potionCooldown>0?`${potionCooldown.toFixed(1)}초`:'준비';fill.style.background=potionCooldown>0?'#766c53':'#9a8453'}
function updateQuest(){const name=stageData[(activeStage||1)-1][0],bossName=stageData[(activeStage||1)-1][2],text=gameMode==='mainMenu'?'메인 메뉴':gameMode==='intro'?'오두막으로 가서 F로 상호작용':gameMode==='lobby'?'지도에서 마을 또는 던전을 선택':gameMode==='village'?'주민과 상호작용 · 출구에서 F를 눌러 지도 복귀':gameMode==='dungeon'?(currentMap==='hiddenDungeon'?(stageKills<12?`균열의 잔영 처치 ${stageKills}/12`:'다른 세계의 파멸자 처치'):(stageKills<8?`${name} 수호자 처치 ${stageKills}/8`:`${bossName} 처치`)):gameMode==='stageClear'?(currentMap==='hiddenDungeon'?'숨겨진 균열 던전 완료':`${name} 완료`):gameMode==='gameOver'?`${name}에서 다시 도전`:`${name} 완료`;document.getElementById('quest').textContent=text}
const WORLD_SAVE_KEY='forest-end-world-saves-v1';
function readWorldSaves(){try{const data=JSON.parse(localStorage.getItem(WORLD_SAVE_KEY)||'[]');return Array.isArray(data)?data:[]}catch{return []}}
function showMenuView(viewId){document.getElementById('menu-screen').hidden=false;for(const view of document.querySelectorAll('.menu-view'))view.hidden=view.id!==viewId}
function togglePause(){if(cinematic||gameMode==='mainMenu')return;if(paused){resumeGame();return}paused=true;document.getElementById('pause-screen').hidden=false;if(currentMusic)currentMusic.pause()}
function resumeGame(){if(!paused)return;paused=false;document.getElementById('pause-screen').hidden=true;lastTime=performance.now();startCurrentMusic()}
function openMainMenu(){if(paused){paused=false;document.getElementById('pause-screen').hidden=true}finalEndingBackdropScene=null;document.getElementById('game').classList.remove('cinematic');if(gameMode!=='mainMenu')menuReturnMode=gameMode;gameMode='mainMenu';placingAnvil=false;closeShop();closePanels();document.getElementById('stage-panel').hidden=true;document.getElementById('stage-clear-panel').hidden=true;document.getElementById('game-over-panel').hidden=true;document.getElementById('boss-hud').hidden=true;showMenuView('main-menu-view')}
function saveCurrentWorld(){
  if(!currentWorldId)return;
  const saves=readWorldSaves(),at=saves.findIndex(s=>s.id===currentWorldId),world={id:currentWorldId,name:currentWorldName||`세계 ${saves.length+1}`,updatedAt:Date.now(),gameMode:gameMode==='mainMenu'?menuReturnMode:gameMode,activeStage,stageKills,kills,xp,gold,player:{...player},items:JSON.parse(JSON.stringify(items)),lobbyUnlocked,completedStages:[...completedStages],forestSecrets:forestSecrets.map(s=>s.found),hiddenGateDiscovered:hiddenGate.discovered,currentMap,boss:boss?{...boss}:null,treesSeed:randSeed,stageHazards:JSON.parse(JSON.stringify(stageHazards)),enemies:JSON.parse(JSON.stringify(enemies)),xpDrops:JSON.parse(JSON.stringify(xpDrops)),lootDrops:JSON.parse(JSON.stringify(lootDrops)),bossProjectiles:JSON.parse(JSON.stringify(bossProjectiles)),enemyProjectiles:JSON.parse(JSON.stringify(enemyProjectiles)),bossRifts:JSON.parse(JSON.stringify(bossRifts)),bossClones:JSON.parse(JSON.stringify(bossClones)),bossDomain:bossDomain?JSON.parse(JSON.stringify(bossDomain)):null,bossZone:bossZone?JSON.parse(JSON.stringify(bossZone)):null,bossSlashEffects:JSON.parse(JSON.stringify(bossSlashEffects)),bossWaves:JSON.parse(JSON.stringify(bossWaves)),playerArrows:JSON.parse(JSON.stringify(playerArrows)),anvil:anvil?{...anvil}:null,anvilPrimed,potionCooldown,skillCooldown};
  if(at>=0){world.name=saves[at].name||world.name;saves[at]=world}else saves.push(world);
  try{localStorage.setItem(WORLD_SAVE_KEY,JSON.stringify(saves));currentWorldName=world.name;if(gameMode==='mainMenu')document.getElementById('menu-notice').textContent=`${world.name} 저장 완료`;else say(`${world.name} 저장 완료`)}catch{if(gameMode==='mainMenu')document.getElementById('menu-notice').textContent='저장 공간에 접근할 수 없다';else say('저장 공간에 접근할 수 없다')}
}
function renderWorldList(){
  const list=document.getElementById('world-list');list.replaceChildren();const saves=readWorldSaves().sort((a,b)=>(b.updatedAt||0)-(a.updatedAt||0));
  if(!saves.length){const empty=document.createElement('div');empty.className='world-empty';empty.textContent='\uc800\uc7a5\ub41c \uc138\uacc4\uac00 \uc5c6\uc2b5\ub2c8\ub2e4. O\ub97c \ub20c\ub7ec \uc800\uc7a5\ud558\uc138\uc694.';list.append(empty);return}
  for(const world of saves){const row=document.createElement('div');row.className='world-row';const title=document.createElement('span'),name=document.createElement('b'),details=document.createElement('small');name.textContent=world.name||'\uc774\ub984 \uc5c6\ub294 \uc138\uacc4';const date=world.updatedAt?new Date(world.updatedAt).toLocaleString('ko-KR'):'\uc800\uc7a5 \ub0a0\uc9dc \uc5c6\uc74c',stage=world.activeStage?`${world.activeStage}\uc2a4\ud14c\uc774\uc9c0`:'\uc624\ub450\ub9c9';details.textContent=`${stage} ? \uc644\ub8cc ${world.completedStages?.length||0}/5 ? ${date}`;title.append(name,details);const actions=document.createElement('div');actions.className='world-actions';for(const [label,action] of [['\ubd88\ub7ec\uc624\uae30',()=>loadWorld(world.id)],['\ud30c\uc77c \uc800\uc7a5',()=>exportWorld(world.id)],['\uc0ad\uc81c',()=>deleteWorld(world.id)]]){const button=document.createElement('button');button.type='button';button.textContent=label;button.addEventListener('click',action);actions.append(button)}row.append(title,actions);list.append(row)}
}
function exportWorld(id){const world=readWorldSaves().find(s=>s.id===id);if(!world)return;const blob=new Blob([JSON.stringify(world,null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),link=document.createElement('a'),safeName=(world.name||'world').replace(/[\\/:*?"<>|]/g,'_');link.href=url;link.download=`${safeName}.json`;link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);document.getElementById('menu-notice').textContent=`${world.name||'\uc138\uacc4'} \ud30c\uc77c\uc744 \uc800\uc7a5\ud588\uc2b5\ub2c8\ub2e4.`}
function deleteWorld(id){const world=readWorldSaves().find(s=>s.id===id);if(!world)return;if(!confirm(`'${world.name||'\uc774\ub984 \uc5c6\ub294 \uc138\uacc4'}'\ub97c \uc0ad\uc81c\ud560\uae4c\uc694?`))return;localStorage.setItem(WORLD_SAVE_KEY,JSON.stringify(readWorldSaves().filter(s=>s.id!==id)));renderWorldList();document.getElementById('menu-notice').textContent='\uc138\uacc4\ub97c \uc0ad\uc81c\ud588\uc2b5\ub2c8\ub2e4.'}
async function importWorldFile(file){try{const world=JSON.parse(await file.text());if(!world||typeof world!=='object'||Array.isArray(world)||!world.player||typeof world.player!=='object'||!Array.isArray(world.items))throw new Error('invalid');world.id=typeof world.id==='string'&&world.id?world.id:`world-${Date.now()}-${Math.floor(Math.random()*1e6)}`;world.name=typeof world.name==='string'&&world.name?world.name:file.name.replace(/\.json$/i,'');world.updatedAt=Number(world.updatedAt)||Date.now();const saves=readWorldSaves(),at=saves.findIndex(s=>s.id===world.id);if(at>=0)saves[at]=world;else saves.push(world);localStorage.setItem(WORLD_SAVE_KEY,JSON.stringify(saves));renderWorldList();document.getElementById('menu-notice').textContent=`${world.name} \uc138\uacc4\ub97c \uac00\uc838\uc654\uc2b5\ub2c8\ub2e4. \ubaa9\ub85d\uc5d0\uc11c \ubd88\ub7ec\uc624\uae30\ub97c \ub204\ub974\uc138\uc694.`}catch{document.getElementById('menu-notice').textContent='\uc138\uacc4 \ud30c\uc77c\uc744 \uc77d\uc9c0 \ubabb\ud588\uc2b5\ub2c8\ub2e4. JSON \ud30c\uc77c\uc744 \ud655\uc778\ud558\uc138\uc694.'}}
function newWorld(){
  currentWorldId=`world-${Date.now()}-${Math.floor(Math.random()*1e6)}`;currentWorldName='';attackCooldown=0;xp=0;gold=25;activeStage=0;stageKills=0;kills=0;lobbyUnlocked=false;completedStages.clear();forestSecrets.forEach(s=>s.found=false);hiddenGate.discovered=false;boss=null;currentMap='intro';stageHazards.length=0;enemies.length=0;xpDrops.length=0;lootDrops.length=0;bossProjectiles.length=0;enemyProjectiles.length=0;bossRifts.length=0;bossClones.length=0;bossDomain=null;bossZone=null;bossSlashEffects.length=0;bossWaves.length=0;playerArrows.length=0;anvil=null;anvilPrimed=false;placingAnvil=false;potionCooldown=0;skillCooldown=0;randSeed=90731;trees.length=0;initWorld();
  Object.assign(player,{x:8.5,y:36,face:'down',hp:100,maxHp:100,moving:false,swing:0,swingFace:'down',swingLength:.3,invulnerable:0,skillEffect:0,dashTime:0,dashCooldown:0,dashX:0,dashY:0,bowCooldown:0});
  items.splice(0,items.length,{id:'sword-1',name:'숲지기 검',type:'weapon',kind:'sword',rank:0,level:1,power:2,equipped:true},{id:'armor-1',name:'여행자 갑옷',type:'armor',rank:0,level:1,defense:0,equipped:true},{id:'bow-1',name:'숲의 사냥꾼 활',type:'weapon',kind:'bow',rank:0,level:1,equipped:false},{id:'anvil',name:'휴대용 모루',type:'anvil'});
  document.getElementById('menu-screen').hidden=true;gameMode='intro';menuReturnMode='intro';document.getElementById('stage-panel').hidden=true;document.getElementById('stage-clear-panel').hidden=true;document.getElementById('game-over-panel').hidden=true;renderHealth();renderProgress();renderInventory();renderGold();updateQuest();updatePotionBar();say('새로운 세계가 시작됐다');
}
function loadWorld(id){
  const world=readWorldSaves().find(s=>s.id===id);if(!world)return;
  finalEndingBackdropScene=null;document.getElementById('game').classList.remove('cinematic');finalGates.length=0;finalPuzzleStep=0;finalPuzzleSolved=false;
  currentWorldId=world.id;currentWorldName=world.name||'이름 없는 세계';activeStage=Number(world.activeStage)||0;hiddenGate.discovered=!!world.hiddenGateDiscovered;forestSecrets.forEach((s,i)=>s.found=!!world.forestSecrets?.[i]);currentMap=world.currentMap==='hiddenDungeon'?'hiddenDungeon':world.currentMap==='village'?'village':activeStage?`stage${activeStage}`:'intro';if(currentMap==='hiddenDungeon'){activeStage=1;initHiddenDungeon()}else if(currentMap==='village'){initVillageWorld()}else if(activeStage)initStageForest(activeStage);else{stageHazards.length=0;trees.length=0;randSeed=90731;initWorld()}
  xp=Number(world.xp)||0;gold=Math.max(0,Number(world.gold)||0);stageKills=Number(world.stageKills)||0;kills=Number(world.kills)||0;lobbyUnlocked=!!world.lobbyUnlocked;completedStages.clear();for(const stage of world.completedStages||[])if(Number.isInteger(stage)&&stage>=1&&stage<=5)completedStages.add(stage);
  if(world.player&&typeof world.player==='object')Object.assign(player,world.player);player.maxHp=Math.max(100,Number(player.maxHp)||100);player.hp=clamp(Number(player.hp)||0,0,player.maxHp);
  if(Array.isArray(world.items)&&world.items.length)items.splice(0,items.length,...world.items);boss=world.boss&&typeof world.boss==='object'?world.boss:null;if(boss){const target=boss.riftBoss?7200:[1900,2850,3900,5600,26000][Math.max(0,Math.min(4,(activeStage||1)-1))];if((boss.maxHp||0)<target){const ratio=(boss.hp||0)/(boss.maxHp||target);boss.maxHp=target;boss.hp=Math.round(target*ratio)}if(activeStage===5){boss.phase=boss.phase||1;boss.crystals=Array.isArray(boss.crystals)?boss.crystals:[];boss.shielded=!!boss.shielded;boss.crystalCooldown=Number.isFinite(boss.crystalCooldown)?boss.crystalCooldown:14;boss.damageLocked=!!boss.damageLocked;boss.phaseTransition=Number(boss.phaseTransition)||0}}randSeed=Number(world.treesSeed)||randSeed;
  const restore=(key,target)=>{target.length=0;if(Array.isArray(world[key]))target.push(...world[key])};restore('stageHazards',stageHazards);restore('enemies',enemies);restore('xpDrops',xpDrops);restore('lootDrops',lootDrops);restore('bossProjectiles',bossProjectiles);restore('enemyProjectiles',enemyProjectiles);restore('bossRifts',bossRifts);restore('bossClones',bossClones);restore('bossSlashEffects',bossSlashEffects);restore('bossWaves',bossWaves);restore('playerArrows',playerArrows);bossDomain=world.bossDomain||null;bossZone=world.bossZone||null;anvil=world.anvil||null;anvilPrimed=!!world.anvilPrimed;potionCooldown=Number(world.potionCooldown)||0;skillCooldown=Number(world.skillCooldown)||0;
  const validModes=['intro','lobby','village','dungeon','stageClear','gameOver'];gameMode=validModes.includes(world.gameMode)?world.gameMode:lobbyUnlocked?'lobby':'intro';menuReturnMode=gameMode;document.getElementById('menu-screen').hidden=true;closeShop();closePanels();document.getElementById('stage-panel').hidden=gameMode!=='lobby';document.getElementById('stage-clear-panel').hidden=gameMode!=='stageClear';document.getElementById('game-over-panel').hidden=gameMode!=='gameOver';document.getElementById('boss-hud').hidden=!(gameMode==='dungeon'&&boss?.active);if(gameMode==='lobby')renderStageMap();renderHealth();renderProgress();renderInventory();renderGold();updateQuest();updatePotionBar();say(`${currentWorldName} 불러오기 완료`);
}
function gearLevel(item){return item.level||1}
function gearPower(item){const base=item.type==='weapon'?[32,48,75,115,170,245,350,500][item.rank]:[0,2,5,9,14,20,28,38][item.rank];return item.type==='weapon'?Math.round(base*(1+(gearLevel(item)-1)*.15)):base+(gearLevel(item)-1)*2}
function upgradeCost(item){const level=gearLevel(item);return 18+(level-1)*12+Math.floor(Math.pow(level-1,1.35)*5)}
function upgradeChance(item){return Math.min(.98,Math.max(.4,.9-(gearLevel(item)-1)*.025)+(forgePremium?.12:0))}function itemStat(item){return item.type==='weapon'?`공격력 ${gearPower(item)}`:item.type==='armor'?`방어력 ${gearPower(item)}`:item.type==='potion'?`회복량 ${item.heal} · 보유 ${item.quantity||1}`:item.description||'수집 아이템'}
function renderGold(){document.getElementById('gold-value').textContent=gold;const balance=document.getElementById('shop-gold');if(balance)balance.textContent=gold}
function salePrice(item){const r=Math.max(0,Math.min(7,item.rank||0)),gear=[12,30,75,180,420,950,2200,5000],treasure=[5,18,55,140,400,1100,3000,8000];if(item.type==='weapon'||item.type==='armor')return Math.round((item.type==='weapon'?gear[r]:gear[r]*.82)*(1+((item.level||1)-1)*.12));if(item.type==='potion')return Math.max(1,Math.floor((item.cost||8)*.55));return treasure[r]}
function renderShop(){
  const list=document.getElementById('shop-list');if(!list)return;list.replaceChildren();renderGold();
  document.getElementById('shop-buy-tab').classList.toggle('active',shopMode==='buy');document.getElementById('shop-sell-tab').classList.toggle('active',shopMode==='sell');
  const stock=shopMode==='buy'?marketStock:items.filter(i=>i.type==='weapon'||i.type==='armor'||i.type==='item'||i.type==='potion');
  if(!stock.length){const empty=document.createElement('p');empty.className='shop-empty';empty.textContent='판매할 장비나 던전 전리품이 없습니다.';list.append(empty);return}
  for(const item of stock){const row=document.createElement('div');row.className='shop-row';const copy=document.createElement('div'),name=document.createElement('b'),detail=document.createElement('small'),button=document.createElement('button');name.textContent=item.name;detail.textContent=shopMode==='buy'?`${item.type==='potion'?'물약':item.type==='armor'?'방어구':'무기'} · ${item.type==='potion'?`HP +${item.heal}`:rarityNames[item.rank]}`:`${item.type==='item'?'던전 보물':item.type==='potion'?'물약':item.type==='armor'?'방어구':'무기'} · ${rarityNames[item.rank||0]} · ${item.equipped?'장착 중':''}`;copy.append(name,detail);const price=shopMode==='buy'?item.cost:salePrice(item)*(item.type==='potion'?(item.quantity||1):1);button.textContent=`${shopMode==='buy'?'구매':'판매'} · ${price} G`;button.disabled=shopMode==='buy'?gold<price:item.equipped&&item.type==='anvil';button.addEventListener('click',()=>shopMode==='buy'?buyMarketItem(item):sellMarketItem(item.id));row.append(copy,button);list.append(row)}
}
function buyMarketItem(stock){if(gold<stock.cost){say('골드가 부족하다');return}gold-=stock.cost;if(stock.type==='potion'){const existing=items.find(i=>i.type==='potion'&&i.name===stock.name);if(existing)existing.quantity=(existing.quantity||1)+1;else items.push({id:`potion-${Date.now()}`,name:stock.name,type:'potion',heal:stock.heal,cost:stock.cost,quantity:1,rank:0})}else items.push({id:`shop-${Date.now()}-${Math.floor(Math.random()*9999)}`,name:stock.name,type:stock.type,kind:stock.kind,rank:stock.rank,level:1,equipped:false});renderShop();renderInventory();say(`${stock.name} 구매`)}
function sellMarketItem(id){const i=items.findIndex(item=>item.id===id);if(i<0)return;const item=items[i];if(item.type==='anvil'){say('모루는 팔 수 없다');return}const price=salePrice(item)*(item.type==='potion'?(item.quantity||1):1);if(item.equipped)item.equipped=false;items.splice(i,1);gold+=price;renderGold();renderShop();renderInventory();say(`${item.name} 판매 · +${price} G`)}
function openShop(){shopOpen=true;shopMode='buy';document.getElementById('shop-panel').hidden=false;renderShop()}
function renderInventory(){
  const grid=document.getElementById('inventory-grid');grid.innerHTML='';
  for(const item of items){
    const card=document.createElement('button');card.className='item-card';
    const isGear=item.type==='weapon'||item.type==='armor',isSkill=item.type==='skill',rank=(isGear||isSkill)?rarityNames[item.rank||0]:null,cls=(isGear||isSkill)?`rarity-${rarityClasses[item.rank||0]}`:'';
    const icon=isSkill?'✦':item.type==='potion'?'♥':item.kind==='bow'?'B':item.kind==='spear'?'P':item.kind==='axe'?'A':item.kind==='staff'?'M':item.kind==='dagger'?'D':item.type==='weapon'?'S':item.type==='armor'?'A':item.type==='anvil'?'F':'◆';
    const details=isGear?`Lv.${gearLevel(item)} · ${rank} · ${itemStat(item)}`:isSkill?`스킬 · ${rank} · ${item.description||''}`:item.type==='potion'?itemStat(item):item.type==='item'?`${rarityNames[item.rank||0]} · ${item.description||'던전 보물'}`:item.type==='anvil'?'설치 도구':item.description||'수집 아이템';
    card.innerHTML=`<span class="item-icon">${icon}</span><span class="item-copy"><span class="${cls}">${item.name}</span><small>${details}${item.equipped?' · 장착 중':''}</small></span>`;
    card.addEventListener('click',()=>{
      if(isGear){for(const other of items)if(other.type===item.type)other.equipped=false;item.equipped=true;renderInventory();say(`${item.name} 장착 · Lv.${gearLevel(item)}`)}
      else if(isSkill){for(const other of items)if(other.type==='skill')other.equipped=false;item.equipped=true;renderInventory();say(`${item.name} 장착 · ${rarityNames[item.rank||0]} · Q로 사용`)}
      else if(item.type==='potion')useInventoryPotion(item.id);
      else if(item.type==='anvil')say(anvil?'모루가 이미 설치되어 있다':'아래 버튼으로 모루를 꺼내 설치하세요');
      else say(item.description||'수집 아이템');
    });grid.append(card);
  }
  const weapon=items.find(i=>i.type==='weapon'&&i.equipped),armor=items.find(i=>i.type==='armor'&&i.equipped),skill=items.find(i=>i.type==='skill'&&i.equipped);
  document.getElementById('equipped-weapon').textContent=weapon?`${weapon.name} · Lv.${gearLevel(weapon)} · ${rarityNames[weapon.rank]}`:'없음';
  document.getElementById('equipped-armor').textContent=armor?`${armor.name} · Lv.${gearLevel(armor)} · ${rarityNames[armor.rank]}`:'없음';
  document.getElementById('equipped-skill').textContent=skill?`${skill.name} · ${rarityNames[skill.rank||0]}`:'없음';
  document.getElementById('sword').textContent=weapon&&weapon.kind==='bow'?'➶':'⚔';document.getElementById('sword').setAttribute('aria-label',weapon&&weapon.kind==='bow'?'활 쏘기':'공격');
  const place=document.getElementById('place-anvil');place.textContent=anvil?'모루 설치됨':'모루 꺼내기';place.disabled=!!anvil;
}
function useInventoryPotion(id){const item=items.find(i=>i.id===id&&i.type==='potion');if(!item)return;if(potionCooldown>0){say(`물약 재사용 대기 ${potionCooldown.toFixed(1)}초`);return}if(player.hp>=player.maxHp){say('체력이 이미 가득하다');return}player.hp=Math.min(player.maxHp,player.hp+item.heal);item.quantity=(item.quantity||1)-1;if(item.quantity<=0)items.splice(items.indexOf(item),1);potionCooldown=potionCooldownMax;renderHealth();renderInventory();updatePotionBar();say(`${item.name} 사용 · HP 회복`)}
function sameFusionGear(a,b){return a&&b&&a.id!==b.id&&a.type===b.type&&(a.type==='weapon'||a.type==='armor')&&a.name===b.name&&a.rank===b.rank}
function renderFusion(){
  const baseSelect=document.getElementById('fusion-base'),copySelect=document.getElementById('fusion-copy'),info=document.getElementById('fusion-info'),button=document.getElementById('fusion-button');
  const gear=items.filter(i=>i.type==='weapon'||i.type==='armor'),oldBase=baseSelect.value,oldCopy=copySelect.value,candidates=gear.filter(a=>(a.rank||0)<7&&gear.some(b=>sameFusionGear(a,b)));
  const fill=(select,list,selected)=>{select.replaceChildren();for(const item of list){const option=document.createElement('option');option.value=item.id;option.textContent=`${item.name} | ${rarityNames[item.rank||0]} | Lv.${gearLevel(item)}`;select.append(option)}if(list.some(i=>i.id===selected))select.value=selected};
  fill(baseSelect,candidates,oldBase);const base=gear.find(i=>i.id===baseSelect.value),copies=gear.filter(i=>sameFusionGear(base,i));fill(copySelect,copies,oldCopy);
  const material=gear.find(i=>i.id===copySelect.value);if(!base||!material){info.textContent='\uD569\uC131\uD560 \uC218 \uC788\uB294 \uC911\uBCF5 \uC7A5\uBE44\uAC00 \uC5C6\uC2B5\uB2C8\uB2E4.';button.disabled=true;return}
  info.textContent=`${rarityNames[base.rank||0]} 2\uAC1C \u2192 ${rarityNames[(base.rank||0)+1]} \uC7A5\uBE44 1\uAC1C`;button.disabled=false;
}
function fuseSelectedGear(){
  if(!forgePremium||!forgeFusionMode)return;const a=items.find(i=>i.id===document.getElementById('fusion-base').value),b=items.find(i=>i.id===document.getElementById('fusion-copy').value);if(!sameFusionGear(a,b)||(a.rank||0)>=7){renderFusion();return}
  const equipped=!!(a.equipped||b.equipped),level=Math.max(gearLevel(a),gearLevel(b)),result=makeLoot(a.type,(a.rank||0)+1);result.equipped=equipped;result.level=Math.min(MAX_GEAR_LEVEL,level);items.splice(0,items.length,...items.filter(i=>i.id!==a.id&&i.id!==b.id),result);forgeItemId=result.id;renderInventory();renderForge();say(`${result.name} | ${rarityNames[result.rank]} \uD569\uC131 \uC644\uB8CC`)
}
function renderForge(){
  const list=document.getElementById('forge-weapon-list');if(!list)return;document.getElementById('forge-upgrade-view').hidden=forgeFusionMode;document.getElementById('forge-fusion-view').hidden=!forgeFusionMode;document.getElementById('forge-fusion-open').hidden=!forgePremium||forgeFusionMode;list.hidden=forgeFusionMode;if(forgeFusionMode){renderFusion();return}list.innerHTML='';
  const gear=items.filter(i=>i.type==='weapon'||i.type==='armor');
  for(const item of gear){const button=document.createElement('button');button.className=`forge-weapon ${item.id===forgeItemId?'selected':''}`;button.innerHTML=`<span>${item.name} · Lv.${gearLevel(item)}</span><small class="rarity-${rarityClasses[item.rank]}">${rarityNames[item.rank]}</small>`;button.addEventListener('click',()=>{forgeItemId=item.id;renderForge()});list.append(button)}
  const item=gear.find(i=>i.id===forgeItemId),slot=document.getElementById('forge-slot'),info=document.getElementById('forge-info'),costLine=document.getElementById('forge-cost'),button=document.getElementById('upgrade-button');
  if(!item){slot.textContent='강화할 장비를 선택하세요';slot.classList.remove('has-item');info.textContent='장비의 희귀도는 강화해도 변하지 않습니다';costLine.textContent='경험치를 사용해 장비 레벨을 올립니다';button.disabled=true;button.textContent='강화';return}
  const level=gearLevel(item),cost=upgradeCost(item),chance=upgradeChance(item);
  slot.textContent=`${item.name} · Lv.${level} · ${rarityNames[item.rank]}`;slot.classList.add('has-item');
  info.textContent=`${itemStat(item)} → Lv.${level+1} ${item.type==='weapon'?'공격력':'방어력'} ${gearPower({...item,level:level+1})}`;
  costLine.textContent=`필요 EXP ${cost} · 보유 ${xp} · 성공 확률 ${Math.round(chance*100)}%${forgePremium?' · 대장장이 보정 +12%':''}`;
  button.disabled=level>=MAX_GEAR_LEVEL||xp<cost;button.textContent=level>=MAX_GEAR_LEVEL?'최대 레벨':'강화 시도';
}function drawAnvil(camX,camY){if(!anvil)return;const x=Math.round(anvil.x*TILE-camX),y=Math.round(anvil.y*TILE-camY);rect(x-8,y+2,16,3,'#34352e');rect(x-6,y-3,12,5,'#77766b');rect(x-4,y-6,8,4,'#a39e8b');rect(x-5,y+5,3,7,'#4d4435');rect(x+2,y+5,3,7,'#4d4435');rect(x-8,y+11,16,2,'#302d27');rect(x-2,y-2,2,2,'#d0c7ae')}
function drawXpDrops(camX,camY){for(const d of xpDrops){const bob=Math.sin(performance.now()/160+d.phase)*2,x=Math.round(d.x*TILE-camX),y=Math.round(d.y*TILE-camY+bob);rect(x-2,y-2,5,5,'#d8c87b');rect(x-1,y-3,3,2,'#a9bb79');rect(x-1,y-1,2,2,'#f1e8ba')}}
function drawLootDrops(camX,camY){for(const d of lootDrops){const bob=Math.sin(performance.now()/190+d.phase)*2,x=Math.round(d.x*TILE-camX),y=Math.round(d.y*TILE-camY+bob),rank=Math.max(0,Math.min(7,d.item.rank||0)),glow=['#e5ddc8','#72b9eb','#b783e5','#e6b34f','#ed7854','#ed5d79','#eee080','#fff4d1'][rank];ctx.globalAlpha=.14+Math.sin(performance.now()/120+d.phase)*.06;rect(x-8,y-8,16,16,glow);ctx.globalAlpha=.85;rect(x-2,y-9,4,2,glow);rect(x-7,y-2,2,4,glow);rect(x+5,y-2,2,4,glow);ctx.globalAlpha=1;if(d.item.type==='weapon'&&d.item.kind==='bow'){rect(x-5,y-7,2,3,'#a97b48');rect(x-3,y-4,2,3,'#c5b58f');rect(x-1,y-1,2,3,'#c5b58f');rect(x-3,y+2,2,3,'#c5b58f');rect(x-5,y+5,2,3,'#a97b48');rect(x+1,y-1,6,2,'#d8cfb6')}else if(d.item.type==='weapon'){rect(x-1,y-7,3,11,'#c9c3ad');rect(x-4,y-1,9,2,'#a97b48');rect(x,y+4,2,5,'#75513a')}else if(d.item.type==='armor'){rect(x-5,y-5,10,10,'#89917a');rect(x-3,y-3,6,6,'#b8ad87');rect(x-1,y-2,2,4,'#64684f')}else{rect(x-4,y-4,8,8,'#a286bd');rect(x-2,y-6,4,2,'#d2b2dd');rect(x-2,y-2,4,4,'#dbc5a0')}}}
function makeLoot(type,forcedRank=null){
  const roll=rand(),rank=forcedRank===null?(roll<.76?0:roll<.96?1:2):clamp(Math.floor(forcedRank),0,7),id=`loot-${Math.floor(performance.now())}-${Math.floor(rand()*10000)}`;
  if(type==='weapon'){
    const sets=[
      [['Forest Patrol Sword','Guardian Sword','Rusty Dagger','Hunter Longbow','Pioneer Spear'],['sword','sword','dagger','bow','spear']],
      [['Moonlight Blade','Crystal Bow','Twin Daggers','Stonebreaker Axe','Ward Spear'],['sword','bow','dagger','axe','spear']],
      [['Heartwood Sword','Starlit Longbow','Runed Spear','Root Axe','Sage Staff'],['sword','bow','spear','axe','staff']],
      [['Dusk Greatsword','Storm Longbow','Blackmoon Blades','Giantbreaker Axe','Ancient Rune Staff'],['sword','bow','dagger','axe','staff']],
      [['Dragonblood Greatsword','Thunder Bow','Riftpiercer Spear','Immortal Axe','Nebula Staff'],['sword','bow','spear','axe','staff']],
      [['Nebula Blade','Sunpiercer Bow','Abyssal Twin Blades','Skybreaker Axe','Star Staff'],['sword','bow','dagger','axe','staff']],
      [['Divine Judgment','Genesis Bow','Heavenfall Spear','Godking Axe','Creation Staff'],['sword','bow','spear','axe','staff']],
      [['Worldend Blade','Infinite Longbow','Worldtree Spear','Absolute Breaker','Origin Rod'],['sword','bow','spear','axe','staff']]
    ];const tier=Math.min(rank,7),i=Math.floor(rand()*sets[tier][0].length);return {id,name:sets[tier][0][i],type,kind:sets[tier][1][i],rank,level:1,equipped:false};
  }
  if(type==='armor'){
    const sets=[['Worn Leather Armor','Leafmail Chestplate','Traveler Coat','Forest Scout Vest'],['Moonscale Armor','Crystal Wardplate','Silver Hunter Cloak'],['Heartwood Armor','Runic Cuirass','Sage Starcloak'],['Dusk Knight Armor','Blackmoon Cloak','Stormguard Plate'],['Dragonblood Plate','Riftwalker Coat','Immortal Cuirass'],['Nebula Scale Armor','Abyss Lord Mantle','Sunward Plate'],['Divine Judgment Armor','Genesis Robe','Godking Plate'],['Worldend Armor','Infinite Mantle','Worldtree Aegis']];const tier=Math.min(rank,7);return {id,name:sets[tier][Math.floor(rand()*sets[tier].length)],type,rank,level:1,equipped:false};
  }
  const names=['Forest Crest','Small Supply Kit','Ancient Fragment'];return {id,name:names[Math.floor(rand()*names.length)],type:'item',rank,description:'Dungeon treasure'};
}
function rollSkillRank(stage=activeStage,bossDrop=false){const floor=currentMap==='hiddenDungeon'?2:stage===5?4:stage===4?3:stage===3?2:stage===2?1:0;return clamp(floor+Math.floor(rand()*(bossDrop?3:4)),floor,7)}
function makeSkillLoot(rank=rollSkillRank()){rank=clamp(Math.floor(rank),0,7);const index=Math.floor(rand()*skillKinds.length);return {id:`skill-${Date.now()}-${Math.floor(rand()*1e6)}`,name:skillNames[index],type:'skill',kind:skillKinds[index],rank,equipped:false,description:skillDescriptions[index]}}
function grantBossSkill(){const item=makeSkillLoot(rollSkillRank(activeStage,true));items.push(item);renderInventory();return item}
function drawLobby(){
  ctx.fillStyle='#30291f';ctx.fillRect(0,0,width,height);
  for(let y=0;y<height;y+=20){rect(0,y,width,18,y%40?'#69513a':'#75593d');rect(0,y+17,width,3,'#463627')}
  rect(0,0,width,height*.28,'#34352b');rect(0,height*.25,width,height*.035,'#211f1a');
  for(let x=width*.08;x<width;x+=width*.28){rect(x,0,8,height*.28,'#574331');rect(x+8,0,3,height*.28,'#292820')}
  // A broad planning table, parchment map, and candlelit lodge windows.
  const tx=width*.25,ty=height*.35,tw=width*.5,th=height*.43;
  rect(tx-14,ty+th,tw+28,18,'#392d20');rect(tx-7,ty+th+18,11,34,'#4a3726');rect(tx+tw-4,ty+th+18,11,34,'#4a3726');
  rect(tx,ty,tw,th,'#aa936a');rect(tx+7,ty+7,tw-14,th-14,'#c7b58c');
  rect(tx+tw*.18,ty+th*.24,tw*.58,3,'#69734d');rect(tx+tw*.35,ty+th*.2,3,th*.56,'#69734d');
  for(let i=0;i<5;i++){const px=tx+tw*(.18+i*.13),py=ty+th*(.25+((i*7)%5)*.1);rect(px,py,6,6,['#788454','#8a6945','#967b51'][i%3])}
  rect(width*.08,height*.1,width*.12,height*.16,'#87917a');rect(width*.085,height*.105,width*.11,height*.15,'#c5b98f');rect(width*.8,height*.1,width*.12,height*.16,'#87917a');rect(width*.805,height*.105,width*.11,height*.15,'#c5b98f');
  rect(width*.49,height*.16,5,12,'#b49356');rect(width*.485,height*.14,15,5,'#dfc27f');
}
function renderStageMap(){
  const holder=document.getElementById('stage-map');holder.innerHTML='';
  const town=document.createElement('button');town.className='stage-card village-card';town.innerHTML='<span class="stage-number">⌂</span><span class="stage-copy"><b>마을 지역</b><small>SAFE ZONE · SHOP · BLACKSMITH</small></span><span class="stage-state">⌂</span>';town.addEventListener('click',enterVillage);holder.append(town);
  for(let stage=1;stage<=5;stage++){
    const [name,theme]=stageData[stage-1],unlocked=stage===1||completedStages.has(stage-1),cleared=completedStages.has(stage);
    const card=document.createElement('button');card.className=`stage-card ${unlocked?'':'locked'} ${cleared?'cleared':''}`;
    card.innerHTML=`<span class="stage-number">${String(stage).padStart(2,'0')}</span><span class="stage-copy"><b>${name}</b><small>${theme}${cleared?' · CLEAR':unlocked?' · OPEN':' · LOCKED'}</small></span><span class="stage-state">${cleared?'✓':unlocked?'▶':'🔒'}</span>`;
    card.addEventListener('click',()=>{
      if(!unlocked){say('이전 단계를 먼저 완료해야 한다');return}
      startStage(stage);
    });holder.append(card);
  }
}
function showStageMap(){finalEndingBackdropScene=null;document.getElementById('game').classList.remove('cinematic');if(currentMap==='hiddenDungeon'){leaveHiddenDungeon();return}if(currentMap==='village')currentMap='lobby';gameMode='lobby';document.getElementById('stage-clear-panel').hidden=true;document.getElementById('game-over-panel').hidden=true;document.getElementById('stage-panel').hidden=false;document.getElementById('boss-hud').hidden=true;closeShop();closePanels();renderStageMap();updateQuest()}
function enterVillage(){if(gameMode!=='lobby')return;currentMap='village';gameMode='village';initVillageWorld();player.x=34;player.y=34;player.moving=false;document.getElementById('stage-panel').hidden=true;closePanels();closeShop();updateQuest();say('마을 지역에 도착했다')}
function enterHiddenDungeon(){
  hiddenGate.discovered=true;activeStage=1;currentMap='hiddenDungeon';gameMode='dungeon';playHiddenDungeonEntrySound();stageKills=0;enemies.length=0;xpDrops.length=0;lootDrops.length=0;bossProjectiles.length=0;enemyProjectiles.length=0;bossRifts.length=0;bossClones.length=0;bossWaves.length=0;bossDomain=null;bossZone=null;bossSlashEffects.length=0;playerArrows.length=0;initHiddenDungeon();
  player.x=7;player.y=72;player.hp=player.maxHp;player.invulnerable=1;boss={x:98,y:10,hp:7200,maxHp:7200,sonicCooldown:3,active:false,defeated:false,flash:0,face:'left',patternIndex:0,action:'idle',timer:1.2,hitOnce:false,stage:1,riftBoss:true};
  for(const [x,y] of [[15,68],[20,61],[31,63],[38,55],[29,49],[40,43],[52,48],[62,39],[54,32],[65,26],[77,17],[88,13]]){const elite=makeSwordsman(x,y,enemies.length,5);elite.hp=elite.maxHp=170;elite.riftElite=true;enemies.push(elite)}
  document.getElementById('stage-panel').hidden=true;document.getElementById('stage-clear-panel').hidden=true;document.getElementById('game-over-panel').hidden=true;document.getElementById('boss-hud').hidden=true;renderHealth();updateQuest();beginCinematic('riftEntry',3.2);
}
function leaveHiddenDungeon(){activeStage=0;currentMap='village';gameMode='village';boss=null;enemies.length=0;bossProjectiles.length=0;bossRifts.length=0;bossWaves.length=0;bossZone=null;bossDomain=null;bossClones.length=0;bossSlashEffects.length=0;stageHazards.length=0;initVillageWorld();player.x=villageDungeonGate.x;player.y=villageDungeonGate.y+3;player.hp=player.maxHp;document.getElementById('stage-clear-panel').hidden=true;document.getElementById('game-over-panel').hidden=true;document.getElementById('boss-hud').hidden=true;renderHealth();updateQuest();say('마을 숲으로 돌아왔다')}
function startStage(stage){
  if(stage<1||stage>5)return;
  const enemySets=[[[18,48],[30,45],[20,39],[23,31],[47,32],[37,24],[46,20],[57,16]],[[22,46],[41,45],[32,39],[21,34],[45,31],[35,25],[52,20],[59,15]],[[20,48],[34,45],[50,44],[66,39],[75,35],[68,28],[82,24],[96,20]],[[26,47],[49,44],[38,40],[24,35],[48,32],[40,26],[56,22],[60,15]],[[24,46],[47,42],[35,38],[23,32],[49,29],[38,23],[57,18],[58,13]]];
  activeStage=stage;currentMap=`stage${stage}`;initStageForest(stage);gameMode='dungeon';stageKills=0;kills=0;enemies.length=0;xpDrops.length=0;lootDrops.length=0;bossProjectiles.length=0;enemyProjectiles.length=0;bossRifts.length=0;bossClones.length=0;bossDomain=null;bossZone=null;bossSlashEffects.length=0;bossWaves.length=0;playerArrows.length=0;
  if(stage!==5)enemySets[stage-1].forEach((p,i)=>enemies.push(makeSwordsman(p[0],p[1],i,stage)));
  const bossX=stage===3?105:stage===5?257:69,bossY=stage===3?12:stage===5?10:9,bossHealth=[1900,2850,3900,5600,26000][stage-1];boss={x:bossX,y:bossY,heartX:bossX,heartY:bossY,hp:bossHealth,maxHp:bossHealth,active:false,defeated:false,flash:0,face:'left',patternIndex:0,action:'idle',timer:1.1,hitOnce:false,stage,phase:1,crystals:[],shielded:false,crystalCooldown:12+rand()*6,phaseTransition:0,damageLocked:false};
  if(stage===5)resetFinalDungeon();player.x=8.5;player.y=stage===5?64:46;player.hp=player.maxHp;player.dashTime=0;player.dashCooldown=0;player.bowCooldown=0;player.invulnerable=1.2;renderHealth();
  document.getElementById('stage-panel').hidden=true;document.getElementById('boss-hud').hidden=true;document.getElementById('stage-clear-panel').hidden=true;document.getElementById('game-over-panel').hidden=true;
  updateBossHud();updateQuest();say(`${stage}단계 · ${stageData[stage-1][0]}`);
}
function blocked(x,y){
  if(x<1||y<1||x>currentWorldWidth()-1||y>currentWorldHeight()-1||(currentMap==='intro'&&inWater(x,y)))return true;
  if(currentMap==='stage5'&&stagePathDistance(x,y)>3.1)return true;
  if(currentMap==='stage5'){const gate=finalGates.find(g=>g.active&&!g.cleared);if(gate&&finalRouteProgress(x,y)>gate.progress-3)return true}
  if(currentMap==='village'&&villageBuildings.some(b=>Math.abs(x-b.x)<(b.id==='inn'?2.1:1.7)&&y>b.y-2.15&&y<b.y+.15))return true;
  return trees.some(t=>Math.abs(t.blockX-x)<.42&&Math.abs(t.blockY-y)<.38);
}
function damagePlayer(amount,source='적의 공격'){
  if(player.invulnerable>0||player.hp<=0)return;
  const armor=items.find(i=>i.type==='armor'&&i.equipped),reduced=Math.max(0,amount-(armor?gearPower(armor):0));if(reduced===0)return;
  player.hp=Math.max(0,player.hp-reduced);player.invulnerable=1.05;renderHealth();say(player.hp===0?'쓰러졌다':`${source} · HP -${reduced}`);
  if(player.hp===0&&gameMode==='dungeon'){gameMode='gameOver';document.getElementById('game-over-panel').hidden=false;document.getElementById('boss-hud').hidden=true;updateQuest()}
}
function move(dx,dy,dt){
  if(dx===0&&dy===0){player.moving=false;return}
  player.moving=true;if(Math.abs(dx)>Math.abs(dy))player.face=dx<0?'left':'right';else player.face=dy<0?'up':'down';
  const speed=3.0*dt,nx=player.x+dx*speed,ny=player.y+dy*speed;
  if(!blocked(nx,player.y))player.x=nx;if(!blocked(player.x,ny))player.y=ny;
}
function equippedWeapon(){return items.find(i=>i.type==='weapon'&&i.equipped)||{rank:0,level:1,kind:'sword',power:1}}
function rollStageGearRank(stage){const roll=rand();if(stage===3)return roll<.45?2:roll<.75?3:roll<.94?4:5;if(stage===4)return roll<.4?3:roll<.75?4:roll<.94?5:6;if(stage===5)return roll<.25?4:roll<.52?5:roll<.8?6:7;return null}
function defeatEnemy(e){
  e.alive=false;e.dying=.22;e.respawnAt=0;stageKills++;kills++;updateQuest();
  const amount=6+Math.floor(rand()*11);xpDrops.push({x:e.x,y:e.y,amount,phase:rand()*8});
  if(currentMap==='hiddenDungeon'){if(rand()<.82){const dropItem=makeLoot('weapon'),tier=rand();dropItem.rank=tier<.42?2:tier<.73?3:tier<.93?4:5;lootDrops.push({x:e.x+.22,y:e.y,phase:rand()*8,item:dropItem})}else if(rand()<.62){const dropItem=makeLoot('armor');dropItem.rank=2+Math.floor(rand()*3);lootDrops.push({x:e.x+.22,y:e.y,phase:rand()*8,item:dropItem})}}else if(rand()<((activeStage===3||activeStage===4||activeStage===5)?.64:.52)){const highStage=activeStage===3||activeStage===4||activeStage===5,types=highStage?['weapon','weapon','armor']:['weapon','armor','item'],type=types[Math.floor(rand()*types.length)],rank=(type==='weapon'||type==='armor')?rollStageGearRank(activeStage):null,dropItem=makeLoot(type,rank);lootDrops.push({x:e.x+.22,y:e.y,phase:rand()*8,item:dropItem})}
  const firstSkillDrop=!items.some(item=>item.type==='skill')&&!lootDrops.some(drop=>drop.item.type==='skill');if(firstSkillDrop||rand()<.14){const skill=makeSkillLoot(rollSkillRank(activeStage));lootDrops.push({x:e.x+.22,y:e.y-.18,phase:rand()*8,item:skill})}
  if(activeStage!==5&&stageKills>=(currentMap==='hiddenDungeon'?12:8)&&boss&&!boss.active){boss.active=true;boss.timer=.6;updateBossHud();updateQuest();if(currentMap==='hiddenDungeon'){document.getElementById('boss-hud').hidden=true;beginCinematic('bossArrival',4.2)}else{document.getElementById('boss-hud').hidden=false;say('\uAE38\uC774 \uC5F4\uB838\uB2E4 \u00B7 '+stageData[activeStage-1][2]+' \uB4F1\uC7A5')}}
  else say(`${e.type==='voidEye'?'공허 눈알':e.type==='darkWarrior'?'암흑 전사':'검사'}를 쓰러뜨렸다 · 경험치가 떨어졌다`);
}
function hitEnemy(e,damage,dx,dy){const dealt=Math.min(e.hp,Math.round(damage));e.hp=Math.max(0,e.hp-damage);e.flash=.24;e.pushX=dx*.42;e.pushY=dy*.42;hitStop=Math.max(hitStop,.045);cameraShake=Math.max(cameraShake,.09);damageTexts.push({x:e.x*TILE,y:e.y*TILE-16,value:dealt,life:.62,max:.62,boss:false});burst(e.x*TILE,e.y*TILE-4);if(e.hp<=0)defeatEnemy(e)}
function updateEnemies(dt){
  const speeds=[.82,.68,.74,1.08,.92],damage=[10,11,12,14,22];
  for(const e of enemies){if(!e.alive){e.dying=Math.max(0,e.dying-dt);continue}e.flash=Math.max(0,e.flash-dt);e.swing=Math.max(0,e.swing-dt);e.attackCooldown-=dt;e.teleportCooldown-=dt;
    let dx=player.x-e.x,dy=player.y-e.y,d=Math.hypot(dx,dy);if(e.finalDormant){if(d>4.8)continue;e.finalDormant=false;burst(e.x*TILE,e.y*TILE,'#c5ae7c')}if(d>7)continue;e.face=dx<0?'left':'right';
    if(e.type==='voidEye'){
      if(d>5.2){const nx=e.x+dx/d*.5*dt,ny=e.y+dy/d*.5*dt;if(!blocked(nx,e.y))e.x=nx;if(!blocked(e.x,ny))e.y=ny}
      else if(d<2.7){const nx=e.x-dx/d*.55*dt,ny=e.y-dy/d*.55*dt;if(!blocked(nx,e.y))e.x=nx;if(!blocked(e.x,ny))e.y=ny}
      if(d>1.5&&e.attackCooldown<=0){e.attackCooldown=2.5+rand()*.65;e.swing=.18;enemyProjectiles.push({x:e.x,y:e.y,vx:dx/d*6.1,vy:dy/d*6.1,life:3})}
      else if(d<=1.5&&e.attackCooldown<=0){e.attackCooldown=1.8;damagePlayer(7,'공허 눈알의 충돌')}
      continue;
    }
    if(e.type==='graveArcher'){
      if(d>5.8){const nx=e.x+dx/d*.76*dt,ny=e.y+dy/d*.76*dt;if(!blocked(nx,e.y))e.x=nx;if(!blocked(e.x,ny))e.y=ny}
      else if(d<3.1){const nx=e.x-dx/d*.82*dt,ny=e.y-dy/d*.82*dt;if(!blocked(nx,e.y))e.x=nx;if(!blocked(e.x,ny))e.y=ny}
      if(d>1.5&&d<7.2&&e.attackCooldown<=0){e.attackCooldown=2.25+rand()*.65;e.swing=.22;enemyProjectiles.push({type:'bone',x:e.x,y:e.y-.2,vx:dx/d*5.1,vy:dy/d*5.1,life:3.4,damage:11})}
      else if(d<=1.5&&e.attackCooldown<=0){e.attackCooldown=1.8;e.swing=.24;damagePlayer(9,'Bone Archer strike')}
      continue;
    }
    if(e.type==='cryptBrute'){
      if(d>1.35){const nx=e.x+dx/d*.54*dt,ny=e.y+dy/d*.54*dt;if(!blocked(nx,e.y))e.x=nx;if(!blocked(e.x,ny))e.y=ny}
      if(d<1.65&&e.attackCooldown<=0){e.attackCooldown=2.7;e.swing=.42;cameraShake=Math.max(cameraShake,.13);damagePlayer(e.riftElite?25:20,'Crypt Brute slam')}
      continue;
    }
    if(e.stage===4){if(d>1.25){const speed=speeds[3]*dt,nx=e.x+dx/d*speed,ny=e.y+dy/d*speed;if(!blocked(nx,e.y))e.x=nx;if(!blocked(e.x,ny))e.y=ny}if(d>1.3&&d<5.8&&e.attackCooldown<=0){e.attackCooldown=2.05+rand()*.7;e.swing=.25;enemyProjectiles.push({type:'electric',x:e.x,y:e.y,vx:dx/d*5.7,vy:dy/d*5.7,life:3,damage:9})}else if(d<=1.3&&e.attackCooldown<=0){e.attackCooldown=1.9;e.swing=.25;damagePlayer(10,'\uC804\uAE30 \uCC3D \uCC0C\uB974\uAE30')}continue}
    if(e.type==='riftWraith'&&d>3&&d<6.8&&e.teleportCooldown<=0){const side=rand()<.5?-1:1,nx=clamp(player.x+side*2.4,2,currentWorldWidth()-2),ny=clamp(player.y+(rand()-.5)*2.5,2,currentWorldHeight()-2);if(!blocked(nx,ny)){burst(e.x*TILE,e.y*TILE,'#bea0ce');e.x=nx;e.y=ny;burst(e.x*TILE,e.y*TILE,'#bea0ce');e.teleportCooldown=4.4;dx=player.x-e.x;dy=player.y-e.y;d=Math.hypot(dx,dy)}}
    if(d>1.05){const base=e.type==='riftWraith'?1.18:speeds[e.stage-1],speed=base*(e.riftElite?1.12:1)*dt,nx=e.x+dx/d*speed,ny=e.y+dy/d*speed;if(!blocked(nx,e.y))e.x=nx;if(!blocked(e.x,ny))e.y=ny}
    if(d<1.32&&e.attackCooldown<=0){e.attackCooldown=2.15-Math.min(.45,(e.stage-1)*.1);e.swing=.25;damagePlayer(damage[e.stage-1]+(e.riftElite?7:0),'스테이지 수호자의 베기')}
  }
}function updateBossHud(){if(!boss)return;document.getElementById('boss-health-fill').style.width=`${Math.max(0,boss.hp)/boss.maxHp*100}%`;document.querySelector('#boss-hud b').textContent=activeStage===5?`심연의 왕 · ${boss.phase||1}페이즈${boss.shielded?' · 결계':''}`:boss.riftBoss?'균열의 파멸자':stageData[activeStage-1][2]}
function finishStage(){
  if(!boss||boss.defeated)return;boss.defeated=true;bossZone=null;bossDomain=null;bossRifts.length=0;bossClones.length=0;bossProjectiles.length=0;enemyProjectiles.length=0;if(activeStage===5){boss.deathTime=0;boss.action='death';gameMode='endingCinematic';document.getElementById('boss-hud').hidden=true;startFinalBossCutsceneMusic();beginCinematic('finalBossDeath',7.1);return}const skillReward=grantBossSkill();boss.active=false;gameMode='stageClear';if(currentMap!=='hiddenDungeon')completedStages.add(activeStage);document.getElementById('stage-clear-panel').hidden=false;document.getElementById('boss-hud').hidden=true;
  if(currentMap==='hiddenDungeon'){document.querySelector('#stage-clear-panel h2').textContent='균열 너머의 승리';document.querySelector('#stage-clear-panel p').textContent=`이 세계의 수호자를 쓰러뜨렸다 · 스킬 ${rarityNames[skillReward.rank]} 획득 · 보상 EXP +80`;xp+=80;const reward=makeLoot(rand()<.5?'weapon':'armor');reward.rank=Math.max(2,reward.rank);items.push(reward);renderProgress();renderInventory();updateQuest();say(`${skillReward.name} 스킬 획득`);return}
  document.querySelector('#stage-clear-panel h2').textContent=`${stageData[activeStage-1][0]} 정복`;document.querySelector('#stage-clear-panel p').textContent=`${stageData[activeStage-1][2]}를 쓰러뜨렸다.`;
  document.querySelector('#stage-clear-panel p').textContent+=` · ${skillReward.name} (${rarityNames[skillReward.rank]})`;xp+=25+activeStage*10;const rewardType=rand()<.68?'weapon':'armor',rewardRank=rollStageGearRank(activeStage);const reward=makeLoot(rewardType,rewardRank===null?Math.max(Math.floor((activeStage+1)/2),0):rewardRank);items.push(reward);renderProgress();renderInventory();updateQuest();say(`${skillReward.name} 스킬 획득 · ${rarityNames[skillReward.rank]}`);
}
function finishFinalEnding(){if(!boss)return;finalEndingBackdropScene={type:'villagePeace',time:9.2,duration:9.2};document.getElementById('game').classList.add('cinematic');bossMusic.volume=.42;backgroundMusic.volume=.32;boss.active=false;gameMode='stageClear';completedStages.add(5);document.getElementById('stage-clear-panel').hidden=false;document.getElementById('boss-hud').hidden=true;document.querySelector('#stage-clear-panel h2').textContent='\uB9C8\uCE68\uB0B4, \uB9C8\uC744\uC5D0 \uD3C9\uD654\uAC00 \uCC3E\uC544\uC654\uB2E4.';document.querySelector('#stage-clear-panel p').textContent='\uC2EC\uC5F0\uC758 \uC655\uC744 \uBB34\uB108\uB728\uB9AC\uACE0 \uB9C8\uC9C0\uB9C9 \uC131\uCC44\uB97C \uC815\uBCF5\uD588\uB2E4 \u00B7 \uBCF4\uC0C1 EXP +100';xp+=100;const skillReward=makeSkillLoot(7);items.push(skillReward);const reward=makeLoot(rand()<.55?'weapon':'armor',6);items.push(reward);document.querySelector('#stage-clear-panel p').textContent+=` · ${skillReward.name} (종결)`;renderProgress();renderInventory();updateQuest();say('\uB9C8\uCE68\uB0B4, \uB9C8\uC744\uC5D0 \uD3C9\uD654\uAC00 \uCC3E\uC544\uC654\uB2E4.')}
function hitCrystal(crystal,damage){if(!boss?.shielded||!crystal)return;crystal.hp=Math.max(0,crystal.hp-Math.max(1,Math.round(damage)));crystal.flash=.18;hitStop=Math.max(hitStop,.035);burst(crystal.x*TILE,crystal.y*TILE,'#a9f6ff');if(crystal.hp<=0){boss.crystals=boss.crystals.filter(c=>c!==crystal);cameraShake=Math.max(cameraShake,.12);burst(crystal.x*TILE,crystal.y*TILE,'#fff1b0');if(!boss.crystals.length){boss.shielded=false;cameraShake=Math.max(cameraShake,.38);boss.timer=Math.min(boss.timer,.48);say('\uACB0\uACC4 \uD06C\uB9AC\uC2A4\uD0C8\uC774 \uC804\uBD80 \uD30C\uAD34\uB410\uB2E4 \u00B7 \uC655\uC774 \uCDE8\uC57D\uD574\uC84C\uB2E4');updateBossHud()}}}
function hitBoss(damage){if(!boss||!boss.active||boss.defeated)return;if(boss.shielded){say('\uD06C\uB9AC\uC2A4\uD0C8 \uACB0\uACC4\uB97C \uBA3C\uC800 \uBD80\uC218\uC138\uC694');return}if(boss.damageLocked)return;const dealt=Math.min(boss.hp,Math.round(damage));boss.hp=Math.max(0,boss.hp-damage);boss.flash=.2;hitStop=Math.max(hitStop,.065);cameraShake=Math.max(cameraShake,.14);const hx=(activeStage===2?boss.heartX:boss.x)*TILE,hy=(activeStage===2?boss.heartY:boss.y)*TILE-18;damageTexts.push({x:hx,y:hy,value:dealt,life:.8,max:.8,boss:true});burst(hx,hy+6);if(activeStage===5&&boss.hp<=0&&boss.phase===1){boss.phase=2;boss.hp=boss.maxHp;boss.damageLocked=true;boss.phaseTransition=2.4;boss.action='phaseShift';boss.timer=2.4;boss.patternIndex=0;boss.crystalCooldown=8;boss.crystals.length=0;boss.shielded=false;cameraShake=Math.max(cameraShake,.8);burst(boss.x*TILE,boss.y*TILE,'#f1c7ff');say('\uC131\uC774 \uD754\uB4E4\uB9B0\uB2E4 \u00B7 \uC2EC\uC5F0\uC758 \uC655\uC774 \uBCF8\uBAA8\uC2B5\uC744 \uB4DC\uB7EC\uB0B8\uB2E4');updateBossHud();return}updateBossHud();if(boss.hp===0)finishStage()}
function dash(){if(cinematic)return;
  if(player.hp<=0||inventoryOpen||forgeOpen||statsOpen||!(gameMode==='intro'||gameMode==='dungeon'||gameMode==='village')||player.dashCooldown>0)return;
  let dx=(held.has('ArrowRight')||held.has('d')?1:0)-(held.has('ArrowLeft')||held.has('a')?1:0),dy=(held.has('ArrowDown')||held.has('s')?1:0)-(held.has('ArrowUp')||held.has('w')?1:0),length=Math.hypot(dx,dy);
  if(!length){dx=player.face==='left'?-1:player.face==='right'?1:0;dy=player.face==='up'?-1:player.face==='down'?1:0;length=1}
  player.dashX=dx/length;player.dashY=dy/length;player.dashTime=.2;player.dashCooldown=1.1;player.invulnerable=Math.max(player.invulnerable,.24);effects.push({kind:'ring',x:player.x*TILE,y:player.y*TILE,life:.22,max:.22});
}
function shootArrow(){
  if(player.bowCooldown>0)return;const weapon=equippedWeapon(),dx=player.face==='left'?-1:player.face==='right'?1:0,dy=player.face==='up'?-1:player.face==='down'?1:0;
  playerArrows.push({x:player.x+dx*.65,y:player.y+dy*.65,vx:dx*10.5,vy:dy*10.5,life:3,damage:gearPower(weapon)});player.bowCooldown=.55;player.swing=.14;player.swingFace=player.face;
}
function attack(){if(cinematic)return;
  if(player.hp<=0||inventoryOpen||forgeOpen||statsOpen||gameMode!=='dungeon')return;
  if(equippedWeapon().kind==='bow'){shootArrow();return}
  if(attackCooldown>0)return;attackCooldown=.26;
  player.swing=.3;player.swingLength=.3;player.swingFace=player.face;
  const dx=player.swingFace==='left'?-1:player.swingFace==='right'?1:0,dy=player.swingFace==='up'?-1:player.swingFace==='down'?1:0;
  if(boss?.shielded){let target=null,best=2.75;for(const crystal of boss.crystals){const vx=crystal.x-player.x,vy=crystal.y-player.y,dist=Math.hypot(vx,vy);if(dist<best&&vx*dx+vy*dy>-.25){target=crystal;best=dist}}if(target)hitCrystal(target,gearPower(equippedWeapon()));else say('\uD06C\uB9AC\uC2A4\uD0C8\uC5D0 \uB354 \uAC00\uAE4C\uC774 \uAC00\uC11C \uACB0\uACC4\uB97C \uD30C\uAD34\uD558\uC138\uC694');return}
  let target=null,best=1.8;
  for(const e of enemies){if(!e.alive)continue;const vx=e.x-player.x,vy=e.y-player.y,dist=Math.hypot(vx,vy),facing=vx*dx+vy*dy;if(dist<best&&facing>-.15){best=dist;target=e}}
  if(target)hitEnemy(target,gearPower(equippedWeapon()),dx,dy);
  else if(boss&&boss.active){const tx=activeStage===2?boss.heartX:boss.x,ty=activeStage===2?boss.heartY:boss.y,vx=tx-player.x,vy=ty-player.y;if(Math.hypot(vx,vy)<2.4&&vx*dx+vy*dy>-.1)hitBoss(gearPower(equippedWeapon()))}
}
function updatePlayerArrows(dt){
  for(let i=playerArrows.length-1;i>=0;i--){const p=playerArrows[i];p.x+=p.vx*dt;p.y+=p.vy*dt;p.life-=dt;if(p.life<=0||blocked(p.x,p.y)){playerArrows.splice(i,1);continue}
    if(boss?.shielded){const crystal=boss.crystals.find(c=>Math.hypot(c.x-p.x,c.y-p.y)<.72);if(crystal){hitCrystal(crystal,p.damage);playerArrows.splice(i,1);continue}}
    const target=enemies.find(e=>e.alive&&Math.hypot(e.x-p.x,e.y-p.y)<.62);
    if(target){hitEnemy(target,p.damage,p.vx/10.5,p.vy/10.5);playerArrows.splice(i,1);continue}
    const tx=activeStage===2&&boss?boss.heartX:boss?.x,ty=activeStage===2&&boss?boss.heartY:boss?.y;
    if(boss&&boss.active&&!boss.defeated&&Math.hypot(tx-p.x,ty-p.y)<.8){hitBoss(p.damage);playerArrows.splice(i,1)}
  }
}
function drawPlayerArrows(camX,camY){for(const p of playerArrows){const x=p.x*TILE-camX,y=p.y*TILE-camY;ctx.save();ctx.translate(x,y);ctx.rotate(Math.atan2(p.vy,p.vx));rect(-7,-1,13,2,p.color||'#8e704b');rect(5,-2,4,4,p.color||'#d8cfb6');rect(-8,-2,3,4,'#b8a77f');ctx.restore()}}function useSkill(){if(cinematic)return;
  if(player.hp<=0||inventoryOpen||forgeOpen||statsOpen||gameMode!=='dungeon')return;
  const skill=items.find(i=>i.type==='skill'&&i.equipped);if(!skill){say('\uC7A5\uCC29\uD55C \uC2A4\uD0AC\uC774 \uC5C6\uB2E4 \u00B7 \uC2A4\uD0AC \uB4DC\uB86D\uC744 \uCC3E\uC544\uB77C');return}
  if(skillCooldown>0){say(`Skill recharging ${skillCooldown.toFixed(1)}s`);return}
  const weapon=equippedWeapon(),kind=skill.kind||'cleave',rank=clamp(skill.rank||0,0,7),power=gearPower(weapon)*skillRankPower[rank],color=skillRankColors[rank],dx=player.face==='left'?-1:player.face==='right'?1:0,dy=player.face==='up'?-1:player.face==='down'?1:0,px=player.x*TILE,py=player.y*TILE;
  player.swing=.52;player.swingLength=.52;player.swingFace=player.face;player.skillEffect=.55;
  effects.push({kind:'ring',x:px,y:py,life:.34,max:.34,color,scale:.42});
  if(rank>=1)effects.push({kind:'ring',x:px,y:py,life:.42+rank*.035,max:.42+rank*.035,color,scale:.55+rank*.13});
  if(rank>=4)effects.push({kind:'slam',x:px,y:py,life:.48,max:.48,color,scale:.65+rank*.1});
  if(rank>=6){for(let i=0;i<8;i++){const a=i*Math.PI/4;effects.push({x:px,y:py,vx:Math.cos(a)*(45+rank*4),vy:Math.sin(a)*(45+rank*4),life:.48,max:.48,color,size:rank>=7?4:3})}}
  if(rank>=7){for(let i=0;i<8;i++)effects.push({kind:'line',x:px,y:py,angle:i*Math.PI/4,life:.42,max:.42,color})}
  const damageables=enemies.filter(e=>e.alive),bossTarget=()=>activeStage===2&&boss?{x:boss.heartX,y:boss.heartY}:{x:boss?.x,y:boss?.y};
  const hitBossIf=(test,mult)=>{if(boss&&boss.active&&!boss.defeated){if(boss.shielded){const c=boss.crystals.find(crystal=>test(crystal.x-player.x,crystal.y-player.y));if(c)hitCrystal(c,power*mult);return}const t=bossTarget();if(test(t.x-player.x,t.y-player.y))hitBoss(power*mult)}};
  if(kind==='volley'){
    skillCooldown=8.2;
    for(let i=-2;i<=2;i++){const a=Math.atan2(dy,dx)+i*.115;playerArrows.push({x:player.x+dx*.45,y:player.y+dy*.45,vx:Math.cos(a)*12,vy:Math.sin(a)*12,life:2.4,damage:power*1.65,pierce:rank>=4?2:1,skill:true,color})}
    say(`${skill.name} · ${rarityNames[rank]}`);return;
  }
  if(kind==='lance'){
    skillCooldown=7.2;effects.push({kind:'line',x:px,y:py,angle:Math.atan2(dy,dx),life:.42,max:.42,color});
    const lance=(vx,vy)=>{const along=vx*dx+vy*dy,side=Math.abs(vx*dy-vy*dx);return along>.2&&along<5.8+rank*.28&&side<.82+rank*.08};
    damageables.filter(e=>lance(e.x-player.x,e.y-player.y)).forEach(e=>hitEnemy(e,power*2.8,dx,dy));hitBossIf(lance,2.8);say(`${skill.name} · ${rarityNames[rank]}`);return;
  }
  if(kind==='earthshatter'){
    skillCooldown=8.8;const radius=4.25+rank*.16;
    for(const e of damageables){const vx=e.x-player.x,vy=e.y-player.y,d=Math.hypot(vx,vy);if(d<radius){hitEnemy(e,power*3.1,vx/(d||1),vy/(d||1));const nx=e.x+vx/(d||1)*1.15,ny=e.y+vy/(d||1)*1.15;if(!blocked(nx,e.y))e.x=nx;if(!blocked(e.x,ny))e.y=ny}}
    hitBossIf((vx,vy)=>Math.hypot(vx,vy)<radius,3.1);say(`${skill.name} · ${rarityNames[rank]}`);return;
  }
  if(kind==='astral'){
    skillCooldown=7.8;effects.push({kind:'ring',x:player.x*TILE,y:player.y*TILE,life:.55,max:.55,color:'#dba8ff'});
    const range=8+rank*.3,targets=damageables.filter(e=>Math.hypot(e.x-player.x,e.y-player.y)<range).sort((a,b)=>Math.hypot(a.x-player.x,a.y-player.y)-Math.hypot(b.x-player.x,b.y-player.y)).slice(0,5+Math.floor(rank/2));
    if(boss&&boss.active){const t=bossTarget();if(Math.hypot(t.x-player.x,t.y-player.y)<9+rank*.3)targets.push({x:t.x,y:t.y,_boss:true})}
    targets.forEach(t=>{const vx=t.x-player.x,vy=t.y-player.y,d=Math.hypot(vx,vy)||1;playerArrows.push({x:player.x,y:player.y,vx:vx/d*8.5,vy:vy/d*8.5,life:1.3,damage:power*2.15,skill:true,magic:true,color})});
    for(let i=0;i<8;i++){const a=i*Math.PI/4;effects.push({x:px,y:py,vx:Math.cos(a)*(44+rank*4),vy:Math.sin(a)*(44+rank*4),life:.36,max:.36,color,size:3})}say(`${skill.name} · ${rarityNames[rank]}`);return;
  }
  if(kind==='phantom'){
    skillCooldown=6.8;const tx=player.x+dx*2.25,ty=player.y+dy*2.25;if(!blocked(tx,ty)){player.x=tx;player.y=ty}effects.push({kind:'line',x:(player.x-dx*1.8)*TILE,y:(player.y-dy*1.8)*TILE,angle:Math.atan2(dy,dx),life:.48,max:.48,color:'#d9c1ff'});
    damageables.filter(e=>{const vx=e.x-player.x,vy=e.y-player.y;return Math.hypot(vx,vy)<2.5+rank*.1&&vx*dx+vy*dy>-.5}).forEach(e=>hitEnemy(e,power*3.2,dx,dy));hitBossIf((vx,vy)=>Math.hypot(vx,vy)<2.8+rank*.1&&vx*dx+vy*dy>-.5,3.2);say(`${skill.name} · ${rarityNames[rank]}`);return;
  }
  skillCooldown=7.4;effects.push({kind:'arc',x:player.x*TILE,y:player.y*TILE,angle:Math.atan2(dy,dx),life:.5,max:.5,color:'#ffe7a1'});
  const cleave=(vx,vy)=>Math.hypot(vx,vy)<3.5+rank*.14&&vx*dx+vy*dy>-.55;
  damageables.filter(e=>cleave(e.x-player.x,e.y-player.y)).forEach(e=>hitEnemy(e,power*2.6,dx,dy));hitBossIf(cleave,2.6);say(`${skill.name} · ${rarityNames[rank]}`);
}
function drinkPotion(){if(cinematic)return;
  if(player.hp<=0||inventoryOpen||forgeOpen||statsOpen)return;
  if(potionCooldown>0){say(`물약 쿨타임 ${potionCooldown.toFixed(1)}초`);return}
  if(player.hp>=player.maxHp){say('체력이 가득 찼다');return}
  player.hp=Math.min(player.maxHp,player.hp+25);potionCooldown=potionCooldownMax;renderHealth();updatePotionBar();say('물약을 사용했다');
}
function updateBoss(dt){
  if(!boss||!boss.active||boss.defeated)return;boss.flash=Math.max(0,boss.flash-dt);boss.timer-=dt;
  const vx=player.x-boss.x,vy=player.y-boss.y,d=Math.hypot(vx,vy)||1;boss.face=vx<0?'left':'right';
  for(const c of boss.crystals||[])c.flash=Math.max(0,(c.flash||0)-dt);
  if(activeStage===5&&boss.damageLocked){boss.phaseTransition=Math.max(0,boss.phaseTransition-dt);boss.flash=Math.max(boss.flash,.06);cameraShake=Math.max(cameraShake,.08);if(boss.phaseTransition<=0){boss.damageLocked=false;boss.action='idle';boss.timer=.55;say('\uC2EC\uC5F0\uC758 \uC655 \u00B7 2\uD398\uC774\uC988 \uC2DC\uC791')}return}
  boss.sonicCooldown=Math.max(0,(boss.sonicCooldown??2.5)-dt);
  if(boss.action==='sonicWindup'){boss.sonicTimer-=dt;if(boss.sonicTimer<=0){boss.action='sonicActive';boss.sonicTimer=1.45;boss.sonicPulse=.08;burst(boss.x*TILE,boss.y*TILE,'#8deaff')}return}
  if(boss.action==='sonicActive'){boss.sonicTimer-=dt;boss.sonicPulse-=dt;if(boss.sonicPulse<=0){bossWaves.push({type:'sonic',x:boss.x,y:boss.y,radius:.7,speed:boss.phase===2?12.2:10.8,life:.92,hit:false,damage:boss.phase===2?23:16});boss.sonicPulse=boss.phase===2?.34:.43}if(boss.sonicTimer<=0){boss.action='idle';boss.timer=.48}return}
  if(boss.action==='idle'&&d<3.7&&boss.sonicCooldown<=0){boss.action='sonicWindup';boss.sonicTimer=boss.phase===2?.68:.9;boss.sonicCooldown=boss.phase===2?5.2:7.2;boss.timer=.9;return}
  if(boss.riftBoss){
    if(boss.action==='singularity'){
      boss.singularityTime-=dt;boss.singularityPulse-=dt;
      const gx=boss.x-player.x,gy=boss.y-player.y,gd=Math.hypot(gx,gy)||1;
      if(gd<12){const pull=Math.min(.8,dt*(boss.hp<1900?1.05:.68));const nx=player.x+gx/gd*pull,ny=player.y+gy/gd*pull;if(!blocked(nx,player.y))player.x=nx;if(!blocked(player.x,ny))player.y=ny}
      if(boss.singularityPulse<=0){bossWaves.push({x:boss.x,y:boss.y,radius:.5,speed:boss.hp<1900?5.5:4.2,life:2.5,hit:false,damage:16});boss.singularityPulse=boss.hp<1900?.42:.68}
      if(boss.singularityTime<=0){boss.action='idle';boss.timer=.42}return;
    }
    for(let i=bossClones.length-1;i>=0;i--){const echo=bossClones[i];echo.fireIn-=dt;echo.life-=dt;if(echo.fireIn<=0&&echo.life>0){const angle=Math.atan2(player.y-echo.y,player.x-echo.x);bossProjectiles.push({type:'beam',x:echo.x,y:echo.y,angle,length:Math.max(width/TILE,height/TILE)*1.25,life:.72,tick:0});echo.fireIn=boss.hp<1900?.78:1.1}if(echo.life<=0)bossClones.splice(i,1)}
    if(boss.action==='idle'&&boss.timer<=0){const patterns=['hunt','collapse','echo','singularity'];boss.action=`${patterns[boss.patternIndex++%patterns.length]}Windup`;boss.timer=boss.hp<1900?.62:.95;return}
    if(boss.action==='huntWindup'&&boss.timer<=0){const oldX=boss.x,oldY=boss.y,side=rand()<.5?-1:1;boss.x=clamp(player.x+side*3.4,3,currentWorldWidth()-3);boss.y=clamp(player.y+(rand()-.5)*3,3,currentWorldHeight()-3);burst(oldX*TILE,oldY*TILE,'#a57ac2');burst(boss.x*TILE,boss.y*TILE,'#ead9f4');const angle=Math.atan2(player.y-boss.y,player.x-boss.x);for(let i=-2;i<=2;i++){const a=angle+i*.18;bossProjectiles.push({x:boss.x,y:boss.y,vx:Math.cos(a)*7.5,vy:Math.sin(a)*7.5,life:4,damage:18})}boss.action='idle';boss.timer=.28;return}
    if(boss.action==='collapseWindup'&&boss.timer<=0){const w=17,h=11;bossZone={x:clamp(player.x-w/2,1,currentWorldWidth()-w-1),y:clamp(player.y-h/2,1,currentWorldHeight()-h-1),w,h,warning:.85,active:4.5,tick:0,riftDamage:13};boss.action='idle';boss.timer=.38;return}
    if(boss.action==='echoWindup'&&boss.timer<=0){bossClones.length=0;for(let i=0;i<4;i++){const a=i*Math.PI/2+Math.PI/4;bossClones.push({x:clamp(player.x+Math.cos(a)*7,2,currentWorldWidth()-2),y:clamp(player.y+Math.sin(a)*5,2,currentWorldHeight()-2),fireIn:.65+i*.28,life:3.5,riftEcho:true})}boss.action='idle';boss.timer=.42;return}
    if(boss.action==='singularityWindup'&&boss.timer<=0){boss.action='singularity';boss.singularityTime=4.4;boss.singularityPulse=.28;burst(boss.x*TILE,boss.y*TILE,'#d7b5ed');return}
    return;
  }
  if(activeStage===5){
    boss.crystalCooldown=Math.max(0,(boss.crystalCooldown??16)-dt);
    if(boss.action==='crystalWindup'&&boss.timer<=0){const count=4+Math.floor(rand()*3),radius=2.15;boss.crystals=[];for(let i=0;i<count;i++){const a=i*Math.PI*2/count+Math.PI/4+(rand()-.5)*.16,x=clamp(boss.x+Math.cos(a)*radius,2,currentWorldWidth()-2),y=clamp(boss.y+Math.sin(a)*radius,2,currentWorldHeight()-2),hp=boss.phase===2?1500:1050;boss.crystals.push({x,y,hp,maxHp:hp,phase:rand()*Math.PI*2,flash:0})}boss.shielded=true;boss.crystalCooldown=boss.phase===2?12+rand()*5:17+rand()*6;boss.action='idle';boss.timer=.7;cameraShake=Math.max(cameraShake,.28);updateBossHud();say(`\uD06C\uB9AC\uC2A4\uD0C8 ${count}\uAC1C \uC0DD\uC131 \u00B7 \uD06C\uB9AC\uC2A4\uD0C8\uC744 \uBD80\uC218\uAE30\uC804\uAE4C\uC9C0 \uC655\uC774 \uBB34\uC801`);return}
    if(!boss.shielded&&boss.crystalCooldown<=0&&boss.action==='idle'){boss.action='crystalWindup';boss.timer=.9;return}
    if(boss.action==='idle'&&boss.timer<=0){const actions=boss.phase===2?['thunder','radial','sword','impale','crosscut','soulRain','blackout']:['thunder','radial','sword','impale'];boss.action=`${actions[boss.patternIndex++%actions.length]}Windup`;boss.timer=boss.phase===2?.72:1.05;return}
    if(boss.action.endsWith('Windup')&&boss.timer<=0){
      if(boss.action==='thunderWindup'){const count=boss.phase===2?13:9;for(let i=0;i<count;i++){const a=i*Math.PI*2/count+(boss.phase===2?performance.now()/950:0),spread=i===0?0:boss.phase===2?2:1.5;bossWaves.push({type:'thunder',x:clamp(player.x+Math.cos(a)*spread,2,stageWorldWidth()-2),y:clamp(player.y+Math.sin(a)*spread,2,currentWorldHeight()-2),warning:(boss.phase===2?.62:.82)+(i%3)*.08,life:1.25,hit:false,damage:boss.phase===2?34:28})}cameraShake=Math.max(cameraShake,.32)}
      else if(boss.action==='radialWindup'){const rotation=performance.now()/700,count=boss.phase===2?28:20;for(let i=0;i<count;i++)bossProjectiles.push({type:'beam',x:boss.x,y:boss.y,angle:rotation+i*Math.PI*2/count,length:Math.max(width/TILE,height/TILE)*1.5,life:boss.phase===2?1.15:.8,tick:0,damage:boss.phase===2?25:20});cameraShake=Math.max(cameraShake,.22)}
      else if(boss.action==='swordWindup'){const angle=Math.atan2(vy,vx),px=player.x-boss.x,py=player.y-boss.y;bossSlashEffects.push({x:boss.x*TILE,y:boss.y*TILE-14,angle,life:.95,max:.95,wide:2.9,finalSword:true});if(Math.hypot(px,py)<8.8&&(px*Math.cos(angle)+py*Math.sin(angle))>0&&Math.abs(px*Math.sin(angle)-py*Math.cos(angle))<5.5)damagePlayer(38,'심연왕의 대검 휘두르기')}
      else if(boss.action==='impaleWindup'){const count=boss.phase===2?10:7;for(let i=0;i<count;i++)bossWaves.push({x:boss.x,y:boss.y,radius:.35+i*.08,speed:boss.phase===2?5.1+i*.28:4.3+i*.24,life:2.8,hit:false,damage:boss.phase===2?38:30,finalShock:true});cameraShake=Math.max(cameraShake,.58);burst(boss.x*TILE,boss.y*TILE,boss.phase===2?'#d18aff':'#e9b970')}
      else if(boss.action==='crosscutWindup'){const angle=Math.atan2(vy,vx),px=player.x-boss.x,py=player.y-boss.y;for(const a of [angle,angle+Math.PI/2])bossSlashEffects.push({x:boss.x*TILE,y:boss.y*TILE-14,angle:a,life:1.1,max:1.1,wide:3.8,finalSword:true});const hit=[angle,angle+Math.PI/2].some(a=>{const along=px*Math.cos(a)+py*Math.sin(a),side=Math.abs(-px*Math.sin(a)+py*Math.cos(a));return along>0&&along<9&&side<1.8});if(hit)damagePlayer(34,'\uC2ED\uC790\uD615 \uD750\uB9BF\uAC80')}
      else if(boss.action==='soulRainWindup'){for(let i=0;i<9;i++){const a=i*Math.PI*2/9+(i%2)*.12,x=clamp(player.x+Math.cos(a)*(1.3+(i%3)*.45),2,stageWorldWidth()-2),y=clamp(player.y+Math.sin(a)*(1.1+(i%3)*.4),2,currentWorldHeight()-2);bossWaves.push({type:'thunder',x,y,warning:.55+(i%3)*.1,life:1.3,hit:false,damage:24})}cameraShake=Math.max(cameraShake,.25)}
      else if(boss.action==='blackoutWindup'){const w=11,h=7;bossZone={x:clamp(player.x-w/2,1,currentWorldWidth()-w-1),y:clamp(player.y-h/2,1,currentWorldHeight()-h-1),w,h,warning:.95,active:3.6,tick:0,riftDamage:17};for(let i=0;i<6;i++)bossWaves.push({x:boss.x,y:boss.y,radius:.55+i*.2,speed:4.5+i*.28,life:2.2,hit:false,damage:18});cameraShake=Math.max(cameraShake,.3)}
      boss.action='idle';boss.timer=boss.phase===2?.5:.92;return;
    }
    return;
  }
  if(activeStage===3){
    for(const c of bossClones){if(c.fireIn>0){c.fireIn-=dt;if(c.fireIn<=0){bossProjectiles.push({type:'laser',x:c.x,y:c.y,angle:c.angle,length:Math.max(width/TILE,height/TILE)*1.25,life:.68,tick:0});c.fireIn=-1}}else c.life-=dt}
    for(let i=bossClones.length-1;i>=0;i--)if(bossClones[i].life<0)bossClones.splice(i,1);
    if(boss.action==='idle'&&boss.timer<=0){const actions=['rift','radial','clones','domain'];boss.action=`${actions[boss.patternIndex++%actions.length]}Windup`;boss.timer=boss.action==='clonesWindup'?1.25:boss.action==='domainWindup'?1.15:.95;return}
    if(boss.action==='riftWindup'&&boss.timer<=0){const angle=Math.atan2(vy,vx);for(const offset of [-.28,.28])bossRifts.push({x:boss.x,y:boss.y,angle:angle+offset,length:Math.max(width/TILE,height/TILE)*.9,warning:.72,active:1.05,hit:false});boss.action='idle';boss.timer=1.0;return}
    if(boss.action==='radialWindup'&&boss.timer<=0){for(let i=0;i<14;i++)bossProjectiles.push({type:'beam',x:boss.x,y:boss.y,angle:i*Math.PI*2/14,length:Math.max(width/TILE,height/TILE)*1.5,life:.62,tick:0});burst(boss.x*TILE,boss.y*TILE,'#f05b79');boss.action='idle';boss.timer=1.1;return}
    if(boss.action==='clonesWindup'&&boss.timer<=0){bossClones.length=0;for(let i=0;i<4;i++){const angle=-Math.PI/4+i*Math.PI/2,x=clamp(boss.x+Math.cos(angle)*4.4,2,stageWorldWidth()-2),y=clamp(boss.y+Math.sin(angle)*3.6,2,WORLD_H-2);bossClones.push({x,y,angle:Math.atan2(player.y-y,player.x-x),fireIn:.82,life:1.65})}bossClones.push({x:boss.x,y:boss.y,angle:Math.atan2(player.y-boss.y,player.x-boss.x),fireIn:.82,life:1.65,core:true});boss.action='idle';boss.timer=1.35;return}
    if(boss.action==='domainWindup'&&boss.timer<=0){const vw=width/TILE,vh=height/TILE,w=Math.min(vw*.62,15),h=Math.min(vh*.62,11),x=clamp(cameraX/TILE+(vw-w)/2,1,stageWorldWidth()-w-1),y=clamp(cameraY/TILE+(vh-h)/2,1,WORLD_H-h-1),nodes=[];for(let i=0;i<9;i++)nodes.push({x:x+1+rand()*(w-2),y:y+1+rand()*(h-2),phase:rand()*Math.PI*2});bossDomain={x,y,w,h,nodes,warning:1.05,active:3.8,tick:0};boss.action='idle';boss.timer=1.15;return}
    return;
  }
  if(activeStage===4){
    if(boss.action==='godstorm'){
      boss.thunderTick=(boss.thunderTick||0)-dt;
      if(boss.thunderTick<=0){const tx=clamp(player.x+(rand()-.5)*2.8,2,currentWorldWidth()-2),ty=clamp(player.y+(rand()-.5)*2.4,2,currentWorldHeight()-2);bossWaves.push({type:'thunder',x:tx,y:ty,warning:.72,life:1.05,hit:false,damage:10});boss.thunderTick=.82;boss.thunderCount=(boss.thunderCount||0)+1}
      if(boss.timer<=0){boss.action='idle';boss.timer=.72;boss.thunderCount=0}return;
    }
    if(boss.action==='idle'&&boss.timer<=0){const actions=['whip','current','godstorm','blade','grenade'];const action=actions[boss.patternIndex++%actions.length];boss.action=`${action}Windup`;boss.timer=action==='godstorm'?1.0:action==='current'?1.05:.78;return}
    if(boss.action.endsWith('Windup')&&boss.timer<=0){
      if(boss.action==='whipWindup'){const angle=Math.atan2(vy,vx),px=player.x-boss.x,py=player.y-boss.y;bossSlashEffects.push({x:boss.x*TILE,y:boss.y*TILE-8,angle,life:.62,max:.62,wide:1.75,electric:true});if(Math.hypot(px,py)<7.2&&(px*Math.cos(angle)+py*Math.sin(angle))>0&&Math.abs(px*Math.sin(angle)-py*Math.cos(angle))<2.25)damagePlayer(15,'\uC804\uC120 \uCC44\uCC0D');}
      else if(boss.action==='currentWindup'){const w=17,h=5,x=clamp(player.x-w/2,1,currentWorldWidth()-w-1),y=clamp(player.y-h/2,1,currentWorldHeight()-h-1);bossZone={x,y,w,h,warning:.95,active:3.4,tick:.1,electric:true,electricDamage:9};}
      else if(boss.action==='godstormWindup'){boss.action='godstorm';boss.timer=3.7;boss.thunderTick=.12;boss.thunderCount=0;burst(boss.x*TILE,boss.y*TILE,'#9afaff');return}
      else if(boss.action==='bladeWindup'){const angle=Math.atan2(vy,vx);for(let i=-1;i<=1;i++){const a=angle+i*.24;bossProjectiles.push({type:'blade',x:boss.x,y:boss.y,vx:Math.cos(a)*6.5,vy:Math.sin(a)*6.5,life:3.4,damage:13})}}
      else if(boss.action==='grenadeWindup'){for(let i=-1;i<=1;i++){const angle=Math.atan2(vy,vx)+i*.2;bossProjectiles.push({type:'grenade',x:boss.x,y:boss.y,vx:Math.cos(angle)*4.2,vy:Math.sin(angle)*4.2,life:1.15,damage:16})}}
      boss.action='idle';boss.timer=.82;return;
    }
    return;
  }
  if(activeStage===2){
    const orbit=performance.now()/1000;boss.heartX=clamp(boss.x+Math.cos(orbit*.82)*3.1,2,WORLD_W-2);boss.heartY=clamp(boss.y+Math.sin(orbit*1.17)*2.25,2,WORLD_H-2);
    if(boss.action==='idle'&&boss.timer<=0){const patterns=['zone','laser','portal','laser'];boss.action=`${patterns[boss.patternIndex++%patterns.length]}Windup`;boss.timer=boss.action==='zoneWindup'?1.05:boss.action==='laserWindup'?.9:1.15;return}
    if(boss.action==='zoneWindup'&&boss.timer<=0){const vw=width/TILE,vh=height/TILE,w=Math.min(9,Math.max(2.5,vw*.52),vw-.6),h=Math.min(6,Math.max(2,vh*.48),vh-.6),minX=Math.max(1,cameraX/TILE),maxX=Math.min(WORLD_W-w-1,(cameraX+width)/TILE-w),minY=Math.max(1,cameraY/TILE),maxY=Math.min(WORLD_H-h-1,(cameraY+height)/TILE-h);let zx=minX+rand()*Math.max(0,maxX-minX),zy=minY+rand()*Math.max(0,maxY-minY);if(player.x>=zx-.5&&player.x<=zx+w+.5)zx=clamp(player.x<zx+w/2?zx+Math.min(w+1,3):zx-Math.min(w+1,3),minX,maxX);bossZone={x:zx,y:zy,w,h,warning:.9,active:2.2,tick:0};boss.action='idle';boss.timer=.8;return}
    if(boss.action==='laserWindup'&&boss.timer<=0){const angle=Math.atan2(player.y-boss.y,player.x-boss.x);bossProjectiles.push({type:'laser',x:boss.x,y:boss.y,angle,length:Math.max(width/TILE,height/TILE)*1.2,life:.82,tick:0});boss.action='idle';boss.timer=.85;return}
    if(boss.action==='portalWindup'&&boss.timer<=0){if(enemies.filter(e=>e.alive).length<5){for(let i=0;i<2&&enemies.filter(e=>e.alive).length<5;i++){const side=i===0?-1:1,x=clamp(boss.x+side*(2.8+rand()),2,WORLD_W-2),y=clamp(boss.y+1.7+rand()*1.5,2,WORLD_H-2),enemy=makeSwordsman(x,y,stageKills+i,2);enemy.teleportCooldown=999;enemies.push(enemy)}}burst(boss.x*TILE,boss.y*TILE,'#b979e6');boss.action='idle';boss.timer=1.05;return}
    return;
  }
  if(boss.action==='idle'&&boss.timer<=0){const patterns=[['charge','sweep','volley','slam'],['volley','sweep','charge','volley'],['slam','charge','slam','sweep'],['charge','charge','sweep','volley'],['volley','slam','charge','sweep','volley']][activeStage-1],pattern=patterns[boss.patternIndex++%patterns.length];boss.action=`${pattern}Windup`;boss.timer=(pattern==='charge'?.65:pattern==='sweep'?.8:pattern==='slam'?1.05:.75)*Math.max(.78,1-(activeStage-1)*.045);boss.hitOnce=false;return}
  if(boss.action==='chargeWindup'&&boss.timer<=0){boss.action='charge';boss.timer=.78;boss.vx=vx/d*7.2;boss.vy=vy/d*7.2;return}
  if(boss.action==='charge'){const oldX=boss.x,oldY=boss.y;boss.x=clamp(boss.x+boss.vx*dt,2,stageWorldWidth()-2);boss.y=clamp(boss.y+boss.vy*dt,2,WORLD_H-2);bossSlashEffects.push({x:oldX*TILE,y:oldY*TILE,angle:Math.atan2(boss.vy,boss.vx),life:.28,max:.28,wide:1.6});if(!boss.hitOnce&&Math.hypot(player.x-boss.x,player.y-boss.y)<1.45){boss.hitOnce=true;damagePlayer(12,'돌진 베기')}if(boss.timer<=0){boss.action='idle';boss.timer=.55}return}
  if(boss.action==='sweepWindup'&&boss.timer<=0){const angle=Math.atan2(vy,vx);bossSlashEffects.push({x:boss.x*TILE,y:boss.y*TILE-8,angle,life:.85,max:.85,wide:2.6});const px=player.x-boss.x,py=player.y-boss.y;if(Math.hypot(px,py)<6.5&&(px*Math.cos(angle)+py*Math.sin(angle))>0)damagePlayer(12,'광역 잔상 참격');boss.action='idle';boss.timer=.8;return}
  if(boss.action==='volleyWindup'&&boss.timer<=0){const angle=Math.atan2(vy,vx),count=activeStage===5?4:3,spread=activeStage===2?.22:.17;for(let i=-count;i<=count;i++){const a=angle+i*spread;bossProjectiles.push({x:boss.x,y:boss.y-.2,vx:Math.cos(a)*(5.6+activeStage*.12),vy:Math.sin(a)*(5.6+activeStage*.12),life:5})}boss.action='idle';boss.timer=.9;return}
  if(boss.action==='slamWindup'&&boss.timer<=0){const waveCount=activeStage===5?5:activeStage===4?4:3;for(let i=0;i<waveCount;i++)bossWaves.push({x:boss.x,y:boss.y,radius:.65+i*.75,speed:4.3+i*.32,life:2.5,hit:false});bossSlashEffects.push({x:boss.x*TILE,y:boss.y*TILE,angle:0,life:.9,max:.9,wide:4.3});if(Math.hypot(player.x-boss.x,player.y-boss.y)<5.7)damagePlayer(14+activeStage,'Stage boss slam');boss.action='idle';boss.timer=1;return}
}
function updateEnemyProjectiles(dt){for(let i=enemyProjectiles.length-1;i>=0;i--){const p=enemyProjectiles[i];p.x+=p.vx*dt;p.y+=p.vy*dt;p.life-=dt;if(p.life<=0||blocked(p.x,p.y)){enemyProjectiles.splice(i,1);continue}if(Math.hypot(player.x-p.x,player.y-p.y)<.48){damagePlayer(p.damage||7,p.type==='bone'?'Grave archer bone bolt':'눈알의 작은 레이저');enemyProjectiles.splice(i,1)}}}
function drawEnemyProjectiles(camX,camY){for(const p of enemyProjectiles){const x=p.x*TILE-camX,y=p.y*TILE-camY;ctx.save();ctx.translate(x,y);ctx.rotate(Math.atan2(p.vy,p.vx));if(p.type==='electric'){ctx.globalAlpha=.35;rect(-11,-7,20,14,'#52e4e8');ctx.globalAlpha=1;rect(-9,-2,13,4,'#9cf7ee');rect(1,-4,6,8,'#dafcff');rect(5,-2,4,4,'#fff8d8')}else if(p.type==='bone'){ctx.globalAlpha=.38;rect(-13,-5,19,10,'#d8d0bc');rect(-10,-2,16,4,'#eee5d0');rect(3,-4,5,8,'#b7ad9d');rect(6,-2,4,4,'#fff4df')}else{ctx.globalAlpha=.65;rect(-17,-2,18,4,'#713ca0');ctx.globalAlpha=1;rect(-4,-3,8,6,'#ac67e0');rect(-2,-1,4,2,'#f4ddff')}ctx.restore()}}
function updateBossProjectiles(dt){
  for(let i=bossProjectiles.length-1;i>=0;i--){const p=bossProjectiles[i];
    if(p.type==='grenade'){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=Math.max(0,1-dt*.7);p.vy*=Math.max(0,1-dt*.7);p.life-=dt;if(p.life<=0){burst(p.x*TILE,p.y*TILE,'#83f6f1');cameraShake=Math.max(cameraShake,.18);if(Math.hypot(player.x-p.x,player.y-p.y)<2.25)damagePlayer(p.damage,'\uC804\uB958 \uC218\uB958\uD0C4');bossProjectiles.splice(i,1)}continue}
    if(p.type==='laser'||p.type==='beam'){p.life-=dt;p.tick=Math.max(0,p.tick-dt);const dx=player.x-p.x,dy=player.y-p.y,along=dx*Math.cos(p.angle)+dy*Math.sin(p.angle),side=Math.abs(-dx*Math.sin(p.angle)+dy*Math.cos(p.angle));if(p.life>0&&p.tick<=0&&along>0&&along<p.length&&side<(p.type==='beam'?.42:.62)){damagePlayer(p.damage||(p.type==='beam'?(currentMap==='hiddenDungeon'?14:8):7),p.type==='beam'?'360° Laser':activeStage===3?'Clone laser':'Boss laser');p.tick=.55}if(p.life<=0)bossProjectiles.splice(i,1);continue}
    p.x+=p.vx*dt;p.y+=p.vy*dt;p.life-=dt;if(p.life<=0||p.x<0||p.y<0||p.x>currentWorldWidth()||p.y>currentWorldHeight()){bossProjectiles.splice(i,1);continue}if(Math.hypot(player.x-p.x,player.y-p.y)<.65){damagePlayer(p.damage||8,'날아오는 칼날');bossProjectiles.splice(i,1)}}
  for(let i=bossRifts.length-1;i>=0;i--){const r=bossRifts[i];if(r.warning>0)r.warning-=dt;else{r.active-=dt;const dx=player.x-r.x,dy=player.y-r.y,along=dx*Math.cos(r.angle)+dy*Math.sin(r.angle),side=Math.abs(-dx*Math.sin(r.angle)+dy*Math.cos(r.angle));if(!r.hit&&along>0&&along<r.length&&side<.58){r.hit=true;damagePlayer(11,'차원 균열');burst(player.x*TILE,player.y*TILE,'#c279ed')}if(r.active<=0)bossRifts.splice(i,1)}}
  if(bossDomain){if(bossDomain.warning>0)bossDomain.warning-=dt;else{bossDomain.active-=dt;bossDomain.tick-=dt;const inside=player.x>bossDomain.x&&player.x<bossDomain.x+bossDomain.w&&player.y>bossDomain.y&&player.y<bossDomain.y+bossDomain.h;if(inside&&bossDomain.tick<=0){damagePlayer(7,'차원의 눈 영역');bossDomain.tick=.8}if(bossDomain.active<=0)bossDomain=null}}
  if(bossZone){if(bossZone.warning>0)bossZone.warning-=dt;else{bossZone.active-=dt;bossZone.tick-=dt;const inside=player.x>bossZone.x&&player.x<bossZone.x+bossZone.w&&player.y>bossZone.y&&player.y<bossZone.y+bossZone.h;if(inside&&bossZone.tick<=0){damagePlayer(bossZone.electric?bossZone.electricDamage||9:bossZone.riftDamage||6,bossZone.electric?'\uC804\uB958\uAC00 \uD750\uB974\uB294 \uBC14\uB2E5':'\uACF5\uD5C8 \uC601\uC5ED');bossZone.tick=bossZone.electric?.72:bossZone.riftDamage?.58:.72}if(bossZone.active<=0)bossZone=null}}
  for(let i=bossSlashEffects.length-1;i>=0;i--){bossSlashEffects[i].life-=dt;if(bossSlashEffects[i].life<=0)bossSlashEffects.splice(i,1)}
  for(let i=bossWaves.length-1;i>=0;i--){const w=bossWaves[i];if(w.type==='thunder'){w.warning-=dt;w.life-=dt;if(w.warning<=0&&!w.hit){w.hit=true;if(Math.hypot(player.x-w.x,player.y-w.y)<1.12){damagePlayer(w.damage,'\uB1C0\uB77D');burst(w.x*TILE,w.y*TILE,'#d5ffff');cameraShake=Math.max(cameraShake,.24)}}if(w.life<=0)bossWaves.splice(i,1);continue}const prev=w.radius;w.radius+=w.speed*dt;w.life-=dt;const distance=Math.hypot(player.x-w.x,player.y-w.y);if(!w.hit&&distance>=prev&&distance<w.radius+.32){w.hit=true;if(w.type==='sonic'){if(player.invulnerable<=0){damagePlayer(w.damage,'Ultrasonic blast');const dx=player.x-w.x,dy=player.y-w.y,d=Math.hypot(dx,dy)||1;for(let n=0;n<16;n++){const nx=player.x+dx/d*.34,ny=player.y+dy/d*.34;if(blocked(nx,player.y)||blocked(player.x,ny))break;player.x=nx;player.y=ny}player.invulnerable=Math.max(player.invulnerable,.72);cameraShake=Math.max(cameraShake,.42);burst(player.x*TILE,player.y*TILE,'#9cefff')}}else damagePlayer(w.damage||8,'Boss shockwave')}if(w.life<=0||w.radius>10)bossWaves.splice(i,1)}
}
function drawBossAttacks(camX,camY){
  if(boss?.active&&activeStage===5){const x=boss.x*TILE-camX,y=boss.y*TILE-camY,pulse=.45+.25*Math.sin(performance.now()/65);if(boss.action==='crystalWindup'){ctx.globalAlpha=.65;for(let i=0;i<6;i++){const a=i*Math.PI/3+Math.PI/4,r=2.15*TILE;ctx.beginPath();ctx.arc(x+Math.cos(a)*r,y+Math.sin(a)*r,9+Math.sin(performance.now()/75+i)*2,0,Math.PI*2);ctx.strokeStyle=boss.phase===2?'#e0a4ff':'#a7f6ff';ctx.lineWidth=2;ctx.stroke()}ctx.globalAlpha=1}else if(boss.action==='crosscutWindup'){ctx.save();ctx.translate(x,y);ctx.rotate(Math.atan2(player.y-boss.y,player.x-boss.x));ctx.globalAlpha=pulse;rect(-150,-2,300,4,'#ffe2a1');ctx.rotate(Math.PI/2);rect(-150,-2,300,4,'#d98cff');ctx.restore();ctx.globalAlpha=1}else if(boss.action==='soulRainWindup'){const px=player.x*TILE-camX,py=player.y*TILE-camY;ctx.globalAlpha=.68;for(let i=0;i<9;i++){const a=i*Math.PI*2/9+(i%2)*.12,px2=px+Math.cos(a)*(1.3+(i%3)*.45)*TILE,py2=py+Math.sin(a)*(1.1+(i%3)*.4)*TILE;ctx.beginPath();ctx.arc(px2,py2,8+Math.sin(performance.now()/55+i)*2,0,Math.PI*2);ctx.strokeStyle='#f5c9ff';ctx.lineWidth=2;ctx.stroke()}ctx.globalAlpha=1}else if(boss.action==='blackoutWindup'||(bossZone?.riftDamage&&bossZone.active>0)){const z=bossZone||{x:clamp(player.x-5.5,1,currentWorldWidth()-12),y:clamp(player.y-3.5,1,currentWorldHeight()-8),w:11,h:7,warning:1};const zx=z.x*TILE-camX,zy=z.y*TILE-camY;ctx.globalAlpha=z.warning>0?.35:.2;rect(zx,zy,z.w*TILE,z.h*TILE,z.warning>0?'#9b64b4':'#312036');ctx.globalAlpha=.8;ctx.strokeStyle='#d59be8';ctx.lineWidth=2;ctx.strokeRect(zx,zy,z.w*TILE,z.h*TILE);ctx.globalAlpha=1}}
  if(boss?.active&&activeStage===5){const x=boss.x*TILE-camX,y=boss.y*TILE-camY,a=Math.atan2(player.y-boss.y,player.x-boss.x);if(boss.action==='thunderWindup'){const px=player.x*TILE-camX,py=player.y*TILE-camY,count=boss.phase===2?13:9;ctx.save();ctx.globalAlpha=.48;for(let i=0;i<count;i++){const q=i*Math.PI*2/count,spread=i===0?0:24+Math.sin(performance.now()/55+i)*3;ctx.beginPath();ctx.arc(px+Math.cos(q)*spread,py+Math.sin(q)*spread,12+Math.sin(performance.now()/60+i)*2,0,Math.PI*2);ctx.strokeStyle=boss.phase===2?'#d79dff':'#ffe8a2';ctx.lineWidth=2;ctx.stroke()}ctx.restore()}else if(boss.action==='radialWindup'){ctx.save();ctx.translate(x,y);ctx.rotate(performance.now()/700);ctx.globalAlpha=.38;const count=boss.phase===2?28:20;for(let i=0;i<count;i++){ctx.rotate(Math.PI*2/count);rect(0,-2,Math.max(width,height)*1.18,4,boss.phase===2?'#c575ef':'#ef6f56')}ctx.restore();ctx.globalAlpha=1}else if(boss.action==='swordWindup'){ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.globalAlpha=.5;ctx.beginPath();ctx.arc(0,0,94,-1.45,1.45);ctx.strokeStyle='#e6bd74';ctx.lineWidth=5;ctx.stroke();ctx.restore();ctx.globalAlpha=1}else if(boss.action==='impaleWindup'){ctx.globalAlpha=.42;for(let i=0;i<(boss.phase===2?10:6);i++){ctx.beginPath();ctx.arc(x,y,12+i*13+Math.sin(performance.now()/60+i)*3,0,Math.PI*2);ctx.strokeStyle=i%2?'#e8c278':'#d4544d';ctx.lineWidth=2;ctx.stroke()}ctx.globalAlpha=1}}
  if(boss?.active&&(boss.action==='sonicWindup'||boss.action==='sonicActive')){const x=boss.x*TILE-camX,y=boss.y*TILE-camY,pulse=1+Math.sin(performance.now()/55)*.12;ctx.save();ctx.globalAlpha=boss.action==='sonicWindup'?.42:.7;ctx.strokeStyle='#a1efff';ctx.lineWidth=boss.action==='sonicWindup'?2:3;for(let i=0;i<3;i++){const r=(18+i*11)*pulse;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.stroke()}for(let i=0;i<12;i++){const a=i*Math.PI/6+performance.now()/240;rect(x+Math.cos(a)*31-2,y+Math.sin(a)*31-2,5,5,'#d8fbff')}ctx.restore()}
  if(boss?.riftBoss){for(const c of bossClones){const ex=c.x*TILE-camX,ey=c.y*TILE-camY;ctx.globalAlpha=.35;rect(ex-12,ey-12,24,24,'#75578a');ctx.globalAlpha=.9;rect(ex-7,ey-8,14,16,'#30253d');rect(ex-4,ey-3,8,6,'#cf9de8');rect(ex-2,ey-2,4,4,'#fff1ff')}ctx.globalAlpha=1}
  if(boss?.riftBoss){
    for(const c of bossClones){const ex=c.x*TILE-camX,ey=c.y*TILE-camY;ctx.globalAlpha=.35;rect(ex-12,ey-12,24,24,'#75578a');ctx.globalAlpha=.9;rect(ex-7,ey-8,14,16,'#30253d');rect(ex-4,ey-3,8,6,'#cf9de8');rect(ex-2,ey-2,4,4,'#fff1ff')}ctx.globalAlpha=1;
    if(boss.active){const x=boss.x*TILE-camX,y=boss.y*TILE-camY;
      if(boss.action==='huntWindup'){const px=player.x*TILE-camX,py=player.y*TILE-camY;ctx.globalAlpha=.4;for(let i=0;i<4;i++){const a=i*Math.PI/2+performance.now()/500;rect(px+Math.cos(a)*22-3,py+Math.sin(a)*22-3,6,6,'#e2c8f1')}ctx.globalAlpha=1}
      else if(boss.action==='collapseWindup'){const w=17*TILE,h=11*TILE,px=clamp(player.x*TILE-camX-w/2,16,width-w-16),py=clamp(player.y*TILE-camY-h/2,16,height-h-16);ctx.globalAlpha=.2+Math.sin(performance.now()/65)*.12;ctx.fillStyle='#79548e';ctx.fillRect(px,py,w,h);ctx.globalAlpha=.8;ctx.strokeStyle='#e0c3f3';ctx.lineWidth=3;ctx.strokeRect(px+1,py+1,w-2,h-2);ctx.globalAlpha=1}
      else if(boss.action==='echoWindup'){ctx.globalAlpha=.42;for(let i=0;i<4;i++){const a=i*Math.PI/2+Math.PI/4,px=player.x*TILE-camX+Math.cos(a)*112,py=player.y*TILE-camY+Math.sin(a)*80;rect(px-8,py-8,16,16,'#c39bdb')}ctx.globalAlpha=1}
      else if(boss.action==='singularityWindup'||boss.action==='singularity'){const active=boss.action==='singularity';ctx.globalAlpha=active?.5:.25;for(let ring=0;ring<5;ring++){const r=(active?18+((performance.now()/18+ring*19)%95):18+ring*12);for(let i=0;i<24;i++){const a=i*Math.PI/12+performance.now()/400;rect(x+Math.cos(a)*r-2,y+Math.sin(a)*r-2,4,4,i%3?'#9d79bb':'#f0dcff')}}ctx.globalAlpha=1}
    }
  }
  const effectColors=currentMap==='hiddenDungeon'?['#906bae','#e7d6f4']:[['#a94f3d','#fff0bd'],['#67a9ba','#e5ffff'],['#9b8050','#fff1ba'],['#4c9ca3','#c5ffff'],['#8851a0','#f0d7ff']][activeStage-1]||['#a94f3d','#fff0bd'];
  for(const s of bossSlashEffects){const fade=clamp(s.life/s.max,0,1),cx=s.x-camX,cy=s.y-camY;ctx.globalAlpha=fade;const spread=s.wide||.86;for(let i=0;i<=30;i++){const a=s.angle-spread+i*spread*2/30,r=s.electric?112+(i%3)*5:90+(i%3)*3,color=s.electric?(i%4===0?'#f3ffff':'#67e7e8'):i%4===0?effectColors[1]:'#d9c995';rect(cx+Math.cos(a)*r-2,cy+Math.sin(a)*r-2,5,5,color);if(i%3===0)rect(cx+Math.cos(a)*(r-(s.electric?10:10))-1,cy+Math.sin(a)*(r-10)-1,3,3,s.electric?'#fff6bf':effectColors[0])}}
  ctx.globalAlpha=1;
  for(const p of bossProjectiles){const x=p.x*TILE-camX,y=p.y*TILE-camY;if(p.type==='grenade'){ctx.globalAlpha=.35;rect(x-12,y-12,24,24,'#67e1df');ctx.globalAlpha=.95;rect(x-7,y-7,14,14,'#438b91');rect(x-4,y-4,8,8,'#bdffff');rect(x-1,y-1,3,3,'#fff4be');ctx.globalAlpha=1;continue}if(p.type==='blade'){ctx.save();ctx.translate(x,y);ctx.rotate(Math.atan2(p.vy,p.vx));ctx.globalAlpha=.35;rect(-15,-8,30,16,'#67e1df');ctx.globalAlpha=1;rect(-12,-3,20,6,'#80eff0');rect(5,-6,10,12,'#dbffff');rect(12,-2,5,4,'#fffbd2');ctx.restore();continue}if(p.type==='laser'||p.type==='beam'){ctx.save();ctx.translate(x,y);ctx.rotate(p.angle);ctx.globalAlpha=.8;rect(0,p.type==='beam'?-5:-7,p.length*TILE,p.type==='beam'?10:14,p.type==='beam'?(currentMap==='hiddenDungeon'?'#654578':'#bd294d'):'#822dba');rect(0,-2,p.length*TILE,4,p.type==='beam'?(currentMap==='hiddenDungeon'?'#d6b4ed':'#ffcf4f'):'#dfa8ff');rect(0,-1,p.length*TILE,2,'#fff0ff');ctx.restore();ctx.globalAlpha=1;continue}ctx.save();ctx.translate(x,y);ctx.rotate(Math.atan2(p.vy,p.vx));rect(-8,-2,16,4,'#bdb6a0');rect(-4,-4,8,8,currentMap==='hiddenDungeon'?'#a57ac2':effectColors[0]);rect(4,-1,5,2,currentMap==='hiddenDungeon'?'#e2c8f1':effectColors[1]);ctx.restore()}
  for(const w of bossWaves){const x=w.x*TILE-camX,y=w.y*TILE-camY;if(w.type==='thunder'){const warning=w.warning>0;ctx.globalAlpha=warning?.4:.96;const r=warning?20+Math.sin(performance.now()/55)*4:13;for(let i=0;i<12;i++){const a=i*Math.PI/6;rect(x+Math.cos(a)*r-2,y+Math.sin(a)*r-2,5,5,warning?'#65d5dc':'#f5ffff')}if(!warning){for(let i=0;i<5;i++){const sx=x-10+i*5,sy=y-44+(i%2)*7;for(let n=0;n<5;n++)rect(sx+(n%2?3:-2),sy+n*7,4,7,n%2?'#fffbd0':'#8cfbff')}}ctx.globalAlpha=1;continue}const r=w.radius*TILE;ctx.globalAlpha=clamp(w.life/.45,0,1);for(let i=0;i<48;i+=2){const a=i*Math.PI/24;rect(x+Math.cos(a)*r-2,y+Math.sin(a)*r-2,5,5,w.type==='sonic'?(i%4?'#69dff4':'#e6ffff'):i%4?effectColors[0]:effectColors[1])}}ctx.globalAlpha=1;
  if(bossZone){const x=bossZone.x*TILE-camX,y=bossZone.y*TILE-camY,w=bossZone.w*TILE,h=bossZone.h*TILE,warning=bossZone.warning>0;ctx.save();ctx.globalAlpha=warning?(Math.sin(performance.now()/75)>.0?.5:.2):.72;const gradient=ctx.createLinearGradient(x,y,x+w,y+h);gradient.addColorStop(0,bossZone.electric?'#24565c':'#4e157a');gradient.addColorStop(.5,bossZone.electric?'#438f94':'#9a37ce');gradient.addColorStop(1,bossZone.electric?'#203c48':'#42136f');ctx.fillStyle=gradient;ctx.fillRect(x,y,w,h);ctx.strokeStyle=warning?(bossZone.electric?'#b5ffff':'#e4baff'):(bossZone.electric?'#67e7e8':'#d58aff');ctx.lineWidth=3;ctx.strokeRect(x+1.5,y+1.5,w-3,h-3);ctx.globalAlpha=warning?.7:.35;ctx.strokeStyle=bossZone.electric?'#a9ffff':'#f1d8ff';ctx.lineWidth=1;for(let gx=x+10;gx<x+w;gx+=20){ctx.beginPath();ctx.moveTo(gx,y);ctx.lineTo(gx,y+h);ctx.stroke()}ctx.restore()}
  for(const r of bossRifts){const x=r.x*TILE-camX,y=r.y*TILE-camY;ctx.save();ctx.translate(x,y);ctx.rotate(r.angle);ctx.globalAlpha=r.warning>0?.38:.9;rect(0,-7,r.length*TILE,14,'#35134b');for(let n=0;n<r.length*TILE;n+=8){const zig=Math.sin(n/9+performance.now()/90)*5;rect(n,zig-3,7,6,n%3?'#9d3bc9':'#e5b0ff');rect(n+2,zig-1,4,2,'#fff0ff')}ctx.restore();ctx.globalAlpha=1}
  if(bossDomain){const x=bossDomain.x*TILE-camX,y=bossDomain.y*TILE-camY,w=bossDomain.w*TILE,h=bossDomain.h*TILE,warning=bossDomain.warning>0;ctx.save();ctx.globalAlpha=warning?.35:.78;const g=ctx.createLinearGradient(x,y,x+w,y+h);g.addColorStop(0,'#29142e');g.addColorStop(.48,'#59233f');g.addColorStop(1,'#21162f');ctx.fillStyle=g;ctx.fillRect(x,y,w,h);ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip();if(!warning){for(let i=0;i<bossDomain.nodes.length;i++){const a=bossDomain.nodes[i],b=bossDomain.nodes[(i+3)%bossDomain.nodes.length],ax=a.x*TILE-camX,ay=a.y*TILE-camY,bx=b.x*TILE-camX,by=b.y*TILE-camY;for(let n=0;n<=16;n++){const t=n/16,px=ax+(bx-ax)*t,py=ay+(by-ay)*t+Math.sin(t*18+performance.now()/100+i)*5;rect(px-2,py-1,5,3,n%3?'#f34c3b':'#ffdf55')}}for(let i=0;i<bossDomain.nodes.length;i++){const a=bossDomain.nodes[i],cx=a.x*TILE-camX+Math.sin(performance.now()/250+a.phase)*3,cy=a.y*TILE-camY+Math.cos(performance.now()/220+a.phase)*2;ctx.globalAlpha=.3;rect(cx-11,cy-10,22,20,'#e14456');ctx.globalAlpha=.9;rect(cx-7,cy-6,14,12,'#8c1f3e');rect(cx-5,cy-4,10,8,'#ff4b36');rect(cx-3,cy-3,6,6,'#ffbe42');rect(cx-1,cy-2,3,4,'#170f20')}}ctx.restore();ctx.globalAlpha=1;ctx.strokeStyle=warning?'#dcb6f3':'#efbd55';ctx.lineWidth=3;ctx.strokeRect(x+1.5,y+1.5,w-3,h-3)}
  if(boss&&activeStage===4&&boss.active){const x=boss.x*TILE-camX,y=boss.y*TILE-camY,a=Math.atan2(player.y-boss.y,player.x-boss.x);if(boss.action==='whipWindup'){ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.globalAlpha=.38;for(let i=0;i<15;i++){const q=-1.15+i*2.3/14,r=18+i*5;rect(Math.cos(q)*r-3,Math.sin(q)*r-2,7,4,i%3?'#68e8e7':'#f2ffff')}ctx.restore();ctx.globalAlpha=1}else if(boss.action==='bladeWindup'){ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.globalAlpha=.42;for(let i=-1;i<=1;i++){ctx.save();ctx.rotate(i*.24);rect(12,-4,Math.max(width,height)*.55,8,'#52cbd0');rect(14,-1,Math.max(width,height)*.52,2,'#e5ffff');ctx.restore()}ctx.restore();ctx.globalAlpha=1}else if(boss.action==='grenadeWindup'){const px=player.x*TILE-camX,py=player.y*TILE-camY;ctx.globalAlpha=.55;for(let i=-1;i<=1;i++){ctx.strokeStyle='#8df5ed';ctx.lineWidth=2;ctx.beginPath();ctx.arc(px+i*22,py+i*9,13+Math.sin(performance.now()/60+i)*2,0,Math.PI*2);ctx.stroke()}ctx.globalAlpha=1}else if(boss.action==='currentWindup'){const w=17*TILE,h=5*TILE,px=clamp(player.x*TILE-camX-w/2,4,width-w-4),py=clamp(player.y*TILE-camY-h/2,4,height-h-4);ctx.globalAlpha=.25+Math.sin(performance.now()/70)*.18;ctx.fillStyle='#337e8a';ctx.fillRect(px,py,w,h);ctx.globalAlpha=.9;ctx.strokeStyle='#9effff';ctx.lineWidth=3;ctx.strokeRect(px+1,py+1,w-2,h-2);for(let i=0;i<8;i++){const sx=px+12+i*24,sy=py+Math.sin(i+performance.now()/80)*8;rect(sx,sy,5,12,'#d9ffff')}ctx.globalAlpha=1}else if(boss.action==='godstormWindup'||boss.action==='godstorm'){const px=player.x*TILE-camX,py=player.y*TILE-camY;ctx.globalAlpha=.34;for(let i=0;i<4;i++){const ox=Math.cos(i*Math.PI/2+performance.now()/180)*21,oy=Math.sin(i*Math.PI/2+performance.now()/180)*17;rect(px+ox-5,py+oy-4,10,8,'#4dcbd5')}ctx.globalAlpha=1}}
  if(boss&&activeStage===3&&boss.active){const x=boss.x*TILE-camX,y=boss.y*TILE-camY;if(boss.action==='radialWindup'){ctx.save();ctx.translate(x,y);ctx.globalAlpha=.4;for(let i=0;i<24;i++){ctx.rotate(Math.PI/12);rect(0,-2,Math.max(width,height)*1.25,4,'#f05b79')}ctx.restore();ctx.globalAlpha=1}else if(boss.action==='riftWindup'){const a=Math.atan2(player.y-boss.y,player.x-boss.x);for(const offset of [-.28,.28]){ctx.save();ctx.translate(x,y);ctx.rotate(a+offset);ctx.globalAlpha=.55;rect(0,-3,Math.max(width,height)*1.2,6,'#bd64e9');rect(0,-1,Math.max(width,height)*1.2,2,'#f1d8ff');ctx.restore()}ctx.globalAlpha=1}else if(boss.action==='clonesWindup'){ctx.globalAlpha=.45;for(let i=0;i<4;i++){const a=-Math.PI/4+i*Math.PI/2;rect(x+Math.cos(a)*72-11,y+Math.sin(a)*58-9,22,18,'#a83e9d')}ctx.globalAlpha=1}else if(boss.action==='domainWindup'){const w=Math.min(width*.62,15*TILE),h=Math.min(height*.62,11*TILE);ctx.globalAlpha=.3+Math.sin(performance.now()/70)*.15;ctx.strokeStyle='#d992f4';ctx.lineWidth=4;ctx.strokeRect((width-w)/2,(height-h)/2,w,h);ctx.globalAlpha=1}}
  if(boss&&activeStage===2&&boss.active&&boss.action==='laserWindup'){const x=boss.x*TILE-camX,y=boss.y*TILE-camY,a=Math.atan2(player.y-boss.y,player.x-boss.x);ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.globalAlpha=.42;rect(0,-5,Math.max(width,height)*1.3,10,'#b43df0');rect(0,-1,Math.max(width,height)*1.3,2,'#f3d4ff');ctx.restore();ctx.globalAlpha=1}
  if(boss&&activeStage===2&&boss.active&&boss.action==='portalWindup'){const x=boss.x*TILE-camX,y=boss.y*TILE-camY;ctx.globalAlpha=.55;for(let i=0;i<24;i++){const a=i*Math.PI/12,r=14+Math.sin(performance.now()/80+i)*3;rect(x+Math.cos(a)*r-3,y+Math.sin(a)*r-3,6,6,i%3?'#7a3a9e':'#e5b5ff')}ctx.globalAlpha=1}
  if(boss&&boss.active&&boss.action.endsWith('Windup')&&activeStage!==2&&activeStage!==4){const x=boss.x*TILE-camX,y=boss.y*TILE-camY,a=Math.atan2(player.y-boss.y,player.x-boss.x);ctx.globalAlpha=.36;ctx.save();ctx.translate(x,y);ctx.rotate(a);if(boss.action==='chargeWindup'){rect(8,-9,112,18,'#a94f3d');rect(8,-3,112,6,'#dfbf80')}else if(boss.action==='sweepWindup'){for(let i=0;i<=32;i++){const t=-1.55+i*3.1/32;rect(Math.cos(t)*105-3,Math.sin(t)*105-3,7,7,i%4?'#b75b43':'#e4cc91')}}else if(boss.action==='volleyWindup'){for(let i=-3;i<=3;i++){const q=i*.17;for(let n=1;n<=5;n++)rect(Math.cos(q)*n*18-2,Math.sin(q)*n*18-2,4,4,'#d4a66f')}}else if(boss.action==='slamWindup'){for(let i=0;i<56;i+=2){const q=i*Math.PI/28;rect(Math.cos(q)*88-3,Math.sin(q)*88-3,7,7,i%4?'#a94f3d':'#e4cc91')}}ctx.restore();ctx.globalAlpha=1}
}function collectXpDrop(drop){
  xp+=drop.amount;const before=levelInfo().level;renderProgress();const after=levelInfo().level;
  say(after>before?`레벨 업! LV ${after} · EXP +${drop.amount}`:`EXP +${drop.amount}`);
}
function renderStats(){const cost=25+Math.floor((player.maxHp-100)/20)*15;document.getElementById('stats-health').textContent=`${player.hp} / ${player.maxHp}`;document.getElementById('stats-xp').textContent=xp;const button=document.getElementById('upgrade-health');button.textContent=`최대 체력 +20 · EXP ${cost}`;button.disabled=xp<cost}
function openStats(){statsOpen=true;inventoryOpen=false;forgeOpen=false;document.getElementById('inventory-panel').hidden=true;document.getElementById('forge-panel').hidden=true;document.getElementById('stats-panel').hidden=false;renderStats()}
function openInventory(){inventoryOpen=true;statsOpen=false;forgeOpen=false;placingAnvil=false;document.getElementById('stats-panel').hidden=true;document.getElementById('inventory-panel').hidden=false;document.getElementById('forge-panel').hidden=true;renderInventory()}
function openForge(premium=false){forgePremium=premium;forgeFusionMode=false;forgeOpen=true;inventoryOpen=false;statsOpen=false;placingAnvil=false;anvilPrimed=false;document.getElementById('stats-panel').hidden=true;document.getElementById('inventory-panel').hidden=true;document.getElementById('forge-panel').hidden=false;renderForge()}
function closePanels(){if(forgeOpen)anvilPrimed=true;forgeFusionMode=false;inventoryOpen=false;forgeOpen=false;forgePremium=false;statsOpen=false;document.getElementById('inventory-panel').hidden=true;document.getElementById('forge-panel').hidden=true;document.getElementById('stats-panel').hidden=true}
function interactVillage(npc){
  if(npc.role==='merchant'){openShop();return}
  if(npc.role==='smith'){if(gold<10){say('대장장이 이용료는 10 G입니다. 골드가 부족하다');return}gold-=10;renderGold();openForge(true);say('최고급 모루 사용 · 10 G · 강화 확률 상승');return}
  const lines=villagerTalk[npc.id]||['마을에 온 것을 환영해.'];say(lines[npc.talk%lines.length]);npc.talk++;
}
function closeShop(){shopOpen=false;document.getElementById('shop-panel').hidden=true}
function toggleInventory(){if(inventoryOpen||forgeOpen||statsOpen){closePanels();return}openInventory()}function interact(){if(cinematic)return;
  if(inventoryOpen||forgeOpen||shopOpen)return;
  if(gameMode==='dungeon'&&currentMap==='stage5'&&interactFinalDungeon())return;
  if(gameMode==='village'){const gateDistance=Math.hypot(player.x-villageDungeonGate.x,player.y-villageDungeonGate.y);if(gateDistance<2.5){enterHiddenDungeon();return}if(gateDistance<5.5&&!hiddenGate.discovered){hiddenGate.discovered=true;say('나무 사이에서 오래된 균열의 문을 발견했다');return}if(gateDistance<5.5){say('F를 눌러 숨겨진 균열 스테이지에 입장');return}if(Math.hypot(player.x-34,player.y-46)<2.4){showStageMap();return}const npc=villageNpcs.map(n=>({n,d:Math.hypot(player.x-n.x,player.y-n.y)})).sort((a,b)=>a.d-b.d)[0];if(npc&&npc.d<1.8){interactVillage(npc.n);return}say('주민 가까이에서 F를 누르거나 남쪽 출구로 가세요');return}
  if(gameMode==='intro'){
    if(Math.hypot(player.x-CABIN_X,player.y-CABIN_Y)>3){const secret=forestSecrets.find(s=>!s.found&&Math.hypot(player.x-s.x,player.y-s.y)<1.8);if(!secret){say('오두막 가까이 가야 한다');return}secret.found=true;const reward={satchel:14,marker:9,fireflies:18,mushrooms:12}[secret.kind];xp+=reward;if(secret.kind==='satchel')items.push({id:`field-note-${Date.now()}`,name:'젖은 탐험 일지',type:'item',rank:0,description:'누군가 숲속 샘을 기록해 두었다'});if(secret.kind==='mushrooms')items.push({id:`moon-cap-${Date.now()}`,name:'달빛 버섯 표본',type:'item',rank:0,description:'희미하게 빛나는 숲의 버섯'});renderProgress();renderInventory();say(secret.kind==='satchel'?'낡은 배낭을 찾았다 · EXP +14':secret.kind==='marker'?'이끼 낀 돌에 방향 표식이 남아 있다 · EXP +9':secret.kind==='fireflies'?'반딧불이 샘을 발견했다 · EXP +18':'달빛 버섯을 채집했다 · EXP +12');return}
    lobbyUnlocked=true;showStageMap();say('오두막에 도착했다 · 로비 잠금 해제');return;
  }
  if(gameMode==='dungeon'&&currentMap==='hiddenDungeon'&&Math.hypot(player.x-7,player.y-72)<2.5){leaveHiddenDungeon();return}
  if(gameMode==='lobby'){document.getElementById('stage-panel').hidden=false;renderStageMap();return}
  if(gameMode==='stageClear'){showStageMap();return}
  if(gameMode!=='dungeon')return;
  if(!anvil){say(placingAnvil?'바닥을 클릭해 모루를 놓으세요':'모루를 인벤토리에서 꺼내 설치하세요');return}
  if(Math.hypot(player.x-anvil.x,player.y-anvil.y)>2.2){say('모루 가까이 가야 한다');return}
  if(anvilPrimed){anvil=null;anvilPrimed=false;say('모루를 챙겼다');renderInventory()}else openForge();
}
function frame(now){
  const rawDt=paused?0:Math.min(.045,(now-lastTime)/1000||0);lastTime=now;hitStop=Math.max(0,hitStop-rawDt);const dt=hitStop>0?0:rawDt;cameraShake=Math.max(0,cameraShake-rawDt);
  syncMusic();
  if(!cinematic)postCinematicFade=Math.max(0,postCinematicFade-dt);const cinematicFrame=cinematic;if(cinematicFrame&&((cinematicFrame.time+=dt)>=cinematicFrame.duration)){if(cinematicFrame.type==='bossArrival')document.getElementById('boss-hud').hidden=false;if(cinematicFrame.type==='finalBossDeath'){beginCinematic('villagePeace',9.2)}else{document.getElementById('game').classList.remove('cinematic');cinematic=null;postCinematicFade=.4;if(cinematicFrame.type==='villagePeace')finishFinalEnding()}}
  potionCooldown=Math.max(0,potionCooldown-dt);skillCooldown=Math.max(0,skillCooldown-dt);attackCooldown=Math.max(0,attackCooldown-dt);player.dashCooldown=Math.max(0,player.dashCooldown-dt);player.bowCooldown=Math.max(0,player.bowCooldown-dt);updatePotionBar();
  const playing=gameMode==='intro'||gameMode==='dungeon'||gameMode==='village';
  if(playing&&player.hp>0&&!inventoryOpen&&!forgeOpen&&!statsOpen&&!shopOpen&&!cinematicFrame){if(player.dashTime>0){const step=11*dt,nx=player.x+player.dashX*step,ny=player.y+player.dashY*step;if(!blocked(nx,player.y))player.x=nx;if(!blocked(player.x,ny))player.y=ny;player.moving=true;player.dashTime=Math.max(0,player.dashTime-dt)}else{const dx=(held.has('ArrowRight')||held.has('d')?1:0)-(held.has('ArrowLeft')||held.has('a')?1:0);const dy=(held.has('ArrowDown')||held.has('s')?1:0)-(held.has('ArrowUp')||held.has('w')?1:0);const mag=Math.hypot(dx,dy)||1;move(dx/mag,dy/mag,dt)}}else player.moving=false;
  player.swing=Math.max(0,player.swing-dt);player.skillEffect=Math.max(0,player.skillEffect-dt);player.invulnerable=Math.max(0,player.invulnerable-dt);
  if(gameMode==='dungeon'&&player.hp>0&&!inventoryOpen&&!forgeOpen&&!statsOpen&&!cinematicFrame){updateEnemies(dt);if(activeStage===5){updateFinalDungeon();updateFinalQuest()}updateEnemyProjectiles(dt);updateBoss(dt);updateBossProjectiles(dt);updatePlayerArrows(dt);updateStageHazards(dt)}
  if(gameMode==='dungeon'&&player.hp>0&&!inventoryOpen&&!forgeOpen&&!cinematicFrame){
    for(let i=xpDrops.length-1;i>=0;i--)if(Math.hypot(xpDrops[i].x-player.x,xpDrops[i].y-player.y)<.72){const [drop]=xpDrops.splice(i,1);collectXpDrop(drop)}
    for(let i=lootDrops.length-1;i>=0;i--)if(Math.hypot(lootDrops[i].x-player.x,lootDrops[i].y-player.y)<.82){const [drop]=lootDrops.splice(i,1);items.push(drop.item);renderInventory();say(`${drop.item.name} 획득`)}
  }
  if(gameMode==='lobby'){drawLobby();requestAnimationFrame(frame);return}
  if(cinematicFrame||cinematic){drawCinematic(cinematicFrame||cinematic);requestAnimationFrame(frame);return}
  if(finalEndingBackdropScene){finalEndingBackdropScene.time+=rawDt;drawCinematic(finalEndingBackdropScene);requestAnimationFrame(frame);return}
  cameraX=clamp(player.x*TILE-width/2,0,currentWorldWidth()*TILE-width);cameraY=clamp(player.y*TILE-height/2,0,currentWorldHeight()*TILE-height);
  if(cameraShake>0){const power=cameraShake*54;cameraX+=Math.round((Math.random()-.5)*power);cameraY+=Math.round((Math.random()-.5)*power)}
  drawGround(cameraX,cameraY);
  drawFinalDungeon(cameraX,cameraY);
  if(gameMode==='dungeon')drawStageHazards(cameraX,cameraY);
  if(gameMode==='intro')drawCabin(cameraX,cameraY);
  if(currentMap==='hiddenDungeon')drawRiftExit(cameraX,cameraY);
  drawXpDrops(cameraX,cameraY);drawLootDrops(cameraX,cameraY);
  const things=[...trees.filter(t=>t.x*TILE-cameraX>-48&&t.x*TILE-cameraX<width+48&&t.y*TILE-cameraY>-64&&t.y*TILE-cameraY<height+32).map(t=>({y:t.y*TILE,draw:()=>drawTree(t,cameraX,cameraY)})),...(gameMode==='intro'?forestSecrets.filter(s=>!s.found).map(s=>({y:s.y*TILE,draw:()=>drawForestSecret(s,cameraX,cameraY)})):[]),...enemies.filter(e=>e.alive||e.dying>0).map(e=>({y:e.y*TILE,draw:()=>drawEnemy(e,cameraX,cameraY)})),...(anvil?[{y:anvil.y*TILE+5,draw:()=>drawAnvil(cameraX,cameraY)}]:[]),...(boss&&boss.active&&!boss.defeated?[{y:boss.y*TILE,draw:()=>boss.riftBoss?drawRiftBoss(cameraX,cameraY):drawBoss(cameraX,cameraY)}]:[]),{y:player.y*TILE,draw:()=>drawHero(cameraX,cameraY)}];
  if(gameMode==='village'){things.push({y:46*TILE,draw:()=>drawVillageExit(cameraX,cameraY)},{y:villageDungeonGate.y*TILE+4,draw:()=>drawVillageHiddenGate(cameraX,cameraY)});for(const b of villageBuildings)things.push({y:(b.y+1)*TILE,draw:()=>drawVillageBuilding(b,cameraX,cameraY)});for(const n of villageNpcs)things.push({y:n.y*TILE,draw:()=>drawVillageNpc(n,cameraX,cameraY)})}
  things.sort((a,b)=>a.y-b.y).forEach(o=>o.draw());if(boss?.active&&activeStage===5){drawFinalBossPhaseAura(cameraX,cameraY);drawFinalBossCrystals(cameraX,cameraY)}
  drawSlash(cameraX,cameraY);drawEffects(dt,cameraX,cameraY);drawDamageTexts(rawDt,cameraX,cameraY);if(gameMode==='dungeon')drawBossAttacks(cameraX,cameraY);drawEnemyProjectiles(cameraX,cameraY);drawPlayerArrows(cameraX,cameraY);
  const v=ctx.createRadialGradient(width/2,height/2,height*.15,width/2,height/2,Math.max(width,height)*.72);v.addColorStop(0,'#10170f00');v.addColorStop(1,activeStage===3?'#07071366':activeStage===4?'#07131766':'#10170f55');ctx.fillStyle=v;ctx.fillRect(0,0,width,height);
  if(postCinematicFade>0){ctx.globalAlpha=clamp(postCinematicFade/.4,0,1);rect(0,0,width,height,'#05050a');ctx.globalAlpha=1}
  requestAnimationFrame(frame);
}
addEventListener('keydown',e=>{
  const key=e.key.length===1?e.key.toLowerCase():e.key;
  if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight',' ','Spacebar'].includes(e.key))e.preventDefault();
  if(cinematic)return;if(shopOpen&&key!=='Escape')return;
  if(key==='Escape'&&!e.repeat){if(paused){resumeGame();return}if(shopOpen){closeShop();return}if(inventoryOpen||forgeOpen||statsOpen){closePanels();return}if(placingAnvil){placingAnvil=false;say('Anvil placement canceled');return}if(gameMode==='mainMenu'){if(!document.getElementById('load-world-view').hidden)showMenuView('world-choice-view');else if(!document.getElementById('world-choice-view').hidden)showMenuView('main-menu-view');return}togglePause();return}
  if(paused)return;
  if(key==='i'&&!e.repeat){toggleInventory();return}
  if((e.code==='Space'||key===' ')&&!e.repeat){dash();return}
  if(key==='o'&&!e.repeat){saveCurrentWorld();return}
  if(key==='m'&&!e.repeat){if(gameMode!=='mainMenu')openMainMenu();return}
  if(key==='f'&&!e.repeat){interact();return}
  if(key==='e'&&!e.repeat){drinkPotion();return}
  if(key==='q'&&!e.repeat){useSkill();return}
  if(key==='t'&&!e.repeat){attack();return}
  if(['w','a','s','d','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(key)&&!inventoryOpen&&!forgeOpen&&!statsOpen&&!shopOpen)held.add(key);
});
addEventListener('keyup',e=>held.delete(e.key.length===1?e.key.toLowerCase():e.key));
addEventListener('blur',()=>held.clear());
canvas.addEventListener('pointerdown',e=>{
  if(e.button!==0||cinematic)return;
  const bounds=canvas.getBoundingClientRect(),sx=(e.clientX-bounds.left)*canvas.width/bounds.width,sy=(e.clientY-bounds.top)*canvas.height/bounds.height;
  if(placingAnvil){const tx=Math.floor((sx+cameraX)/TILE)+.5,ty=Math.floor((sy+cameraY)/TILE)+.5;if(blocked(tx,ty)){say('그곳에는 모루를 놓을 수 없다');return}anvil={x:tx,y:ty};placingAnvil=false;anvilPrimed=false;say('모루를 설치했다 · 클릭 또는 F로 사용');return}
  if(gameMode==='lobby'){document.getElementById('stage-panel').hidden=false;renderStageMap();return}
  if(gameMode==='intro'&&Math.hypot(sx-(CABIN_X*TILE-cameraX),sy-(CABIN_Y*TILE-cameraY))<42){interact();return}
  if(anvil){const ax=anvil.x*TILE-cameraX,ay=anvil.y*TILE-cameraY;if(Math.hypot(sx-ax,sy-ay)<18){if(anvilPrimed){anvil=null;anvilPrimed=false;say('모루를 챙겼다')}else openForge();return}}
  if(gameMode==='dungeon')attack();
});
document.getElementById('place-anvil').addEventListener('click',()=>{if(anvil)return;closePanels();placingAnvil=true;say('바닥을 클릭해 모루를 설치하세요')});
document.getElementById('close-inventory').addEventListener('click',closePanels);
document.getElementById('stats-open').addEventListener('click',openStats);
document.getElementById('close-stats').addEventListener('click',closePanels);
document.getElementById('upgrade-health').addEventListener('click',()=>{const cost=25+Math.floor((player.maxHp-100)/20)*15;if(xp<cost)return;const before=levelInfo().level;xp-=cost;player.maxHp+=20;player.hp+=20;renderHealth();renderProgress();renderStats();const after=levelInfo().level;say(after<before?'Health increased; level decreased.':'Maximum health: '+player.maxHp)});
document.getElementById('close-forge').addEventListener('click',closePanels);
document.getElementById('forge-fusion-open').addEventListener('click',()=>{forgeFusionMode=true;renderForge()});
document.getElementById('fusion-back').addEventListener('click',()=>{forgeFusionMode=false;renderForge()});
document.getElementById('fusion-base').addEventListener('change',renderFusion);
document.getElementById('fusion-copy').addEventListener('change',renderFusion);
document.getElementById('fusion-button').addEventListener('click',fuseSelectedGear);
document.getElementById('close-shop').addEventListener('click',closeShop);
document.getElementById('shop-buy-tab').addEventListener('click',()=>{shopMode='buy';renderShop()});
document.getElementById('shop-sell-tab').addEventListener('click',()=>{shopMode='sell';renderShop()});
document.getElementById('close-stage-map').addEventListener('click',()=>{document.getElementById('stage-panel').hidden=true});
document.getElementById('bag-button').addEventListener('click',toggleInventory);
document.getElementById('main-menu-button').addEventListener('click',openMainMenu);
document.getElementById('pause-button').addEventListener('click',togglePause);
document.getElementById('resume-button').addEventListener('click',resumeGame);
document.getElementById('pause-menu-button').addEventListener('click',()=>{resumeGame();openMainMenu()});
document.getElementById('return-lobby').addEventListener('click',showStageMap);
document.getElementById('retry-stage').addEventListener('click',()=>currentMap==='hiddenDungeon'?enterHiddenDungeon():startStage(activeStage));
document.getElementById('play-button').addEventListener('click',()=>showMenuView('world-choice-view'));
document.getElementById('new-world-button').addEventListener('click',newWorld);
document.getElementById('load-world-button').addEventListener('click',()=>{renderWorldList();showMenuView('load-world-view')});
document.getElementById('import-world-button').addEventListener('click',()=>document.getElementById('import-world-file').click());
document.getElementById('import-world-file').addEventListener('change',async e=>{const file=e.target.files?.[0];if(file)await importWorldFile(file);e.target.value=''});
document.getElementById('back-to-title').addEventListener('click',()=>showMenuView('main-menu-view'));
document.getElementById('back-to-world-choice').addEventListener('click',()=>showMenuView('world-choice-view'));
document.getElementById('upgrade-button').addEventListener('click',()=>{
  const item=items.find(i=>i.id===forgeItemId&&(i.type==='weapon'||i.type==='armor'));if(!item)return;
  const level=gearLevel(item);if(level>=MAX_GEAR_LEVEL)return;const cost=upgradeCost(item);if(xp<cost)return;
  xp-=cost;if(rand()<upgradeChance(item)){item.level=level+1;say(`${item.name} 강화 성공 · Lv.${item.level} · ${rarityNames[item.rank]} 유지`)}else say(`${item.name} 강화 실패 · 레벨과 등급 유지`);
  renderProgress();renderInventory();renderForge();
});document.querySelectorAll('.dpad button').forEach(button=>{
  const key=button.dataset.key;
  button.addEventListener('pointerdown',e=>{e.preventDefault();held.add(key);button.setPointerCapture(e.pointerId)});
  const release=()=>held.delete(key);button.addEventListener('pointerup',release);button.addEventListener('pointercancel',release);button.addEventListener('lostpointercapture',release);
});
document.getElementById('sword').addEventListener('pointerdown',e=>{e.preventDefault();attack()});
document.getElementById('dash-button').addEventListener('pointerdown',e=>{e.preventDefault();dash()});
document.getElementById('interact-button').addEventListener('pointerdown',e=>{e.preventDefault();interact()});
document.getElementById('skill-button').addEventListener('pointerdown',e=>{e.preventDefault();useSkill()});
document.getElementById('potion-button').addEventListener('pointerdown',e=>{e.preventDefault();drinkPotion()});

renderHealth();renderProgress();renderInventory();renderGold();updateQuest();updatePotionBar();requestAnimationFrame(frame);
