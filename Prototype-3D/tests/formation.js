const fs=require('fs');const S=new Function(fs.readFileSync(process.argv[2],'utf8').split('<script id="sim">')[1].split('</script>')[0]+';return SIM;')();
// attack order: how far from the nearest enemy does each battle's squad lose its formation?
const br=[];let swaps=0,T=0,bad=0;for(let s=1;s<=60;s++){const g=S.create({seed:s*7919,enemies:4});const ids=g.jets.filter(j=>j.side==='F').map(j=>j.id);S.stance(g,ids,'engage');let o=null,n=0,done=0;const last={};
 while(!g.over&&g.t<200){if(g.prompt)S.answer(g,'fire');if(n++%15==0&&!o){const E=S.flying(g,'E').filter(e=>S.visible(g,e)&&!e.gone);if(E.length){o=E[0].id;S.order(g,ids,{type:'attack',target:o})}}S.step(g,1/30);
  const F=S.flying(g,'F');const near=Math.min(99,...S.flying(g,'E').flatMap(e=>F.map(f=>S.dist(e,f))));const form=F.filter(j=>j.form&&g.t-j.formT<.5).length;
  F.forEach(j=>{if(j.form&&g.t-j.formT<.5){if(last[j.id]!=null&&last[j.id]!==(j.fs!=null?j.fs:j.formN)+'')swaps++;last[j.id]=(j.fs!=null?j.fs:j.formN)+''}});
  if(o&&!done&&g.t>8&&form<F.length-1){done=1;br.push(near)}if(near>14&&g.t>12){T+=1/30;if(form<F.length-1)bad+=1/30}}}
br.sort((a,b)=>a-b);console.log('place in formation changed',swaps,'times | formation breaks with the nearest enemy at (km): median',br[br.length>>1].toFixed(0),'min',br[0].toFixed(0),'max',br[br.length-1].toFixed(0),'| nobody within 14 km but not in formation',(100*bad/T).toFixed(0)+'% of the time');
