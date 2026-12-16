function makeTree(x,z,kind){const nm=pick(TREES[kind]),y=hgt(x,z);const g=model(nm,treeH(nm)*.92);g.userData.inner.rotation.y=R(0,6.28);
 const lp=nm.includes('Autumn')||nm.includes('Birch')?LEAFPAL.Orange:LEAFPAL.Green;g.userData.inner.traverse(c=>{if(c.isMesh&&/Green|Orange|Yellow/.test(c.material.name)){c.material=c.material.clone();c.material.color=C(pick(lp))}});
 g.position.set(x,y-.05,z);scene.add(g);
 const t={x,z,y,g,hp:3,alive:true,fall:0,dir:0,shake:0,kind,leaf:lp};choppable.push(t);solids.push(t);t.r=.55;return t}
