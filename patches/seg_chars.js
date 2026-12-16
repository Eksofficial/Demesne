// ---------- characters: KayKit farmer, Quaternius dog and cows ----------
function rigged(n){const o=mclone(n);o.traverse(c=>{if(c.isMesh){c.castShadow=true;c.receiveShadow=true;c.frustumCulled=false}});return o}
function clipsOf(n){const m={};MD[n].anims.forEach(a=>{m[a.name.replace(/^.*\|/,'')]=a});return m}
const player=new THREE.Group();scene.add(player);
{const body=rigged('Rogue');body.traverse(c=>{if(/^(Knife|Knife_Offhand|1H_Crossbow|2H_Crossbow|Throwable|Rogue_Cape)$/.test(c.name))c.visible=false});
 recolor(body,{});body.scale.setScalar(.95);player.add(body);
 const mixer=new THREE.AnimationMixer(body),CL=clipsOf('Rogue'),A={};
 for(const n of['Idle','Walking_A','Running_A','1H_Melee_Attack_Chop','2H_Melee_Attack_Chop','PickUp','Interact','Use_Item','Cheer'])if(CL[n])A[n]=mixer.clipAction(CL[n]);
 let hand=null;body.traverse(c=>{if(c.name==='handslotr')hand=c});const tool=new THREE.Group();(hand||body).add(tool);
 player.userData={mixer,A,tool,cur:A.Idle};A.Idle.play()}
player.position.set(-1.6,hgt(-1.6,-2.8),-2.8);player.rotation.y=Math.PI*.9;
function anim(name,o={}){const u=player.userData,a=u.A[name];if(!a)return;if(u.cur===a&&!o.once)return;
 a.reset();a.enabled=true;a.setEffectiveWeight(1);a.timeScale=o.dur?a.getClip().duration/o.dur:(o.speed||1);
 if(o.once){a.setLoop(THREE.LoopOnce,1);a.clampWhenFinished=true}else a.setLoop(THREE.LoopRepeat,Infinity);
 a.play();if(u.cur&&u.cur!==a)u.cur.crossFadeTo(a,o.fade||.16,false);u.cur=a}
function beast(n,h){const g=new THREE.Group(),d=rigged(n),b=mbox(n),s=h/(b.max.y-b.min.y);d.scale.setScalar(s);d.position.y=-b.min.y*s;g.add(d);
 const mx=new THREE.AnimationMixer(d),CL=clipsOf(n),A={};for(const[k,c]of[['idle','Idle'],['walk','Walk'],['run','Gallop'],['eat','Eating'],['idle2','Idle_2']])if(CL[c])A[k]=mx.clipAction(CL[c]);
 g.userData={mx,A,cur:'idle'};A.idle.play();mx.update(Math.random()*3);return g}
function beastAnim(o,k,ts=1){const u=o.userData;if(!u.A[k])return;u.A[k].timeScale=ts;if(u.cur===k)return;const a=u.A[k];a.reset();a.play();u.A[u.cur].crossFadeTo(a,.3,false);u.cur=k}
const dog=beast('ShibaInu',.78);dog.position.set(0,0,-4);scene.add(dog);
const sheep=[];for(const[x,z,n,h]of[[-15,-8,'Cow',1.5],[-16,-4,'Alpaca',1.7],[-14.5,-1,'Cow',1.45]]){const g=beast(n,h);Object.assign(g.userData,{tx:x,tz:z,wait:R(0,3)});g.position.set(x,hgt(x,z),z);scene.add(g);sheep.push(g)}
