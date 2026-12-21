// Model loading for Furrow & Fold.
// Models: KayKit by Kay Lousberg (kaylousberg.com) and Quaternius (quaternius.com), both CC0.
window.MODEL_LIST=[
 'char/Rogue_slim.glb','char/Axe.glb',
 'char/Sword.glb','char/vMage.glb','char/vBarbarian.glb','char/vKnight.glb','q/Cow.glb','q/Alpaca.glb','q/Donkey.glb','q/Horse.glb',
 'q/CommonTree_1.glb','q/CommonTree_2.glb','q/CommonTree_3.glb','q/CommonTree_4.glb','q/CommonTree_5.glb',
 'q/CommonTree_Autumn_1.glb','q/CommonTree_Autumn_2.glb','q/CommonTree_Autumn_3.glb','q/CommonTree_Autumn_4.glb',
 'q/BirchTree_Autumn_1.glb','q/PineTree_1.glb','q/PineTree_3.glb','q/PineTree_Autumn_2.glb',
 'q/Bush_1.glb','q/Bush_2.glb','q/BushBerries_1.glb','q/Grass.glb','q/Grass_2.glb','q/Grass_Short.glb','q/Flowers.glb','q/Plant_1.glb','q/Plant_3.glb',
 'q/Rock_3.glb','q/Rock_5.glb','q/Rock_Moss_4.glb','q/Rock_Moss_6.glb','q/TreeStump.glb','q/WoodLog.glb',
 'q/cr_Beet_2.glb','q/cr_Beet_3.glb','q/cr_Beet_4.glb','q/cr_Carrot_2.glb','q/cr_Carrot_3.glb','q/cr_Carrot_4.glb',
 'q/cr_Pumpkin_2.glb','q/cr_Pumpkin_3.glb','q/cr_Pumpkin_4.glb','q/cr_Mushroom_2.glb',
 'q/mv_House_1.glb','q/mv_Well.glb','q/mv_Cart.glb','q/mv_Barrel.glb','q/mv_Crate.glb','q/mv_Hay.glb','q/mv_Fence.glb','q/mv_Bonfire.glb','q/mv_Bags.glb','q/mv_Bench_1.glb',
 'q/sv_Shovel.glb','hex/fence_wood_straight.glb'
];
// Loads each model from mdl/<name>.js (the model packed as a data URI), 6 at a time.
// Each model gets 25 s and one retry; anything still missing is named on the loading button.
window.loadModels=function(onProgress,onSlow){
 const L=new THREE.GLTFLoader();const out={};let done=0;const n=MODEL_LIST.length;const pending=new Set();
 const keyOf=p=>p.replace(/^.*\//,'').replace(/\.(glb|gltf)$/,'');
 // voxel models are built in code (see vox/). That takes a while, so pause now and then to let the loading screen repaint.
 const left=[];let since=performance.now();
 const total=n+(window.VOXGEN?Object.keys(VOXGEN).filter(k=>!MODEL_LIST.some(p=>keyOf(p)===k)).length:0);let built=0;
 const breathe=async()=>{built++;if(document.hidden||performance.now()-since<80)return;if(onProgress)onProgress(built/total);await new Promise(r=>setTimeout(r));since=performance.now()};
 async function voxels(){
  // first the same names the game already asks for, then the extra voxel-only models (vx_*); always in this order
  for(const p of MODEL_LIST){const k=keyOf(p);if(window.VOXGEN&&window.VOXGEN[k]){try{out[k]=window.VOXGEN[k]();done++;await breathe();continue}catch(e){console.error('voxel model '+k,e)}}left.push(p)}
  if(window.VOXGEN)for(const k in VOXGEN){if(!out[k]){try{out[k]=VOXGEN[k]()}catch(e){console.error('voxel model '+k,e)}await breathe()}}
  if(onProgress)onProgress(done/n);
 }
 function once(path,tryN){return new Promise((res,rej)=>{
  const key=keyOf(path);let fin=false;const end=(f,v)=>{if(fin)return;fin=true;clearTimeout(tm);f(v)};
  const tm=setTimeout(()=>end(rej,new Error('timed out: '+key)),25000);
  const go=()=>{const uri=window.__MDL&&window.__MDL[key];if(!uri)return end(rej,new Error('no data: '+key));
   try{L.load(uri,g=>end(res,g),undefined,e=>end(rej,new Error('could not read '+key)))}catch(e){end(rej,e)}};
  if(window.__MDL&&window.__MDL[key])return go();
  const sc=document.createElement('script');sc.src='mdl/'+key+'.js'+(tryN?'?r='+tryN:'');sc.onload=go;sc.onerror=()=>end(rej,new Error('could not fetch '+key));document.head.appendChild(sc)})}
 function one(path){const key=keyOf(path);pending.add(key);
  return once(path,0).catch(()=>once(path,1)).then(g=>{
   g.scene.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;
    const ms=Array.isArray(o.material)?o.material:[o.material];ms.forEach(m=>{if(m.isMeshStandardMaterial){m.metalness=0;m.roughness=Math.max(m.roughness,.82);m.envMapIntensity=0}})}});
   out[key]={scene:g.scene,anims:g.animations};if(window.__MDL)delete window.__MDL[key];pending.delete(key);done++;if(onProgress)onProgress(done/n)})}
 const slow=setInterval(()=>{if(onSlow&&pending.size)onSlow([...pending])},12000);
 return voxels().then(()=>{const queue=left.slice();return Promise.all([...Array(6)].map(async()=>{while(queue.length)await one(queue.shift())}))}).then(()=>{clearInterval(slow);return out},e=>{clearInterval(slow);throw new Error((e&&e.message)||'load failed')})};
