// Diagnostic rendering of the actual Android command streams, not store imagery.
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'../..');
const {createCanvas,loadImage}=require(path.join(root,'dist/render-tools/node_modules/@napi-rs/canvas'));
const measure=createCanvas(1,1).getContext('2d');
global.__fcMeasureText=(text,size)=>{measure.font=`500 ${size}px Arial`;return measure.measureText(text).width;};
const rules=require('./build/generated/teavm/js/face-chaos-rules.js');
const names=['animal_atlas','animal_choir_atlas','collection_atlas','emoji_atlas','emoji_extra_atlas','escape_atlas','garden_music_atlas','voice_atlas'];
const rgba=n=>{n>>>=0;return `rgba(${n>>>16&255},${n>>>8&255},${n&255},${(n>>>24)/255})`;};
function paint(c,p){c.globalAlpha=1;c.fillStyle=c.strokeStyle=rgba(p[0]);c.lineWidth=p[2];c.lineCap=['butt','round','square'][p[5]];c.font=`500 ${p[3]}px Arial`;c.textAlign=['left','center','right'][p[4]];c.shadowBlur=p[6];c.shadowOffsetX=p[7];c.shadowOffsetY=p[8];c.shadowColor=rgba(p[9]);
 if(p[10]){const s=p[10],g=s[0]===0?c.createLinearGradient(...s.slice(1,5)):c.createRadialGradient(s[1],s[2],0,s[1],s[2],s[3]);s[5].forEach((color,i)=>g.addColorStop(s[6]?.[i]??i/(s[5].length-1),rgba(color)));c.fillStyle=c.strokeStyle=g;c.globalAlpha=(p[0]>>>24)/255;}}
function draw(c,commands,images){for(const a of commands){const op=a[0];
 if(op===0)c.save();else if(op===1)c.restore();else if(op===2)c.translate(a[1],a[2]);else if(op===3)c.scale(a[1],a[2]);else if(op===4){c.translate(a[2],a[3]);c.rotate(a[1]*Math.PI/180);c.translate(-a[2],-a[3]);}
 else if(op===5){c.beginPath();c.rect(a[1],a[2],a[3]-a[1],a[4]-a[2]);c.clip();}
 else if(op===6){c.save();c.fillStyle=rgba(a[1]);c.fillRect(0,0,390,844);c.restore();}
 else if(op>=7&&op<=11){const p=op===11?a[2]:a[7];c.save();paint(c,p);c.beginPath();
  if(op===7)c.rect(a[1],a[2],a[3]-a[1],a[4]-a[2]);
  if(op===8)c.roundRect(a[1],a[2],a[3]-a[1],a[4]-a[2],Math.max(0,Math.min(a[5],Math.abs(a[3]-a[1])/2,Math.abs(a[4]-a[2])/2)));
  if(op===9)c.ellipse((a[1]+a[3])/2,(a[2]+a[4])/2,Math.abs(a[3]-a[1])/2,Math.abs(a[4]-a[2])/2,0,0,Math.PI*2);
  if(op===10){c.moveTo(a[1],a[2]);c.lineTo(a[3],a[4]);}
  if(op===11)for(const s of a[1]){if(s[0]===0)c.moveTo(s[1],s[2]);else if(s[0]===1)c.lineTo(s[1],s[2]);else if(s[0]===2)c.quadraticCurveTo(...s.slice(1));else if(s[0]===3)c.bezierCurveTo(...s.slice(1));else c.closePath();}
  if(p[1]!==1&&op!==10)c.fill();if(p[1]!==0||op===10)c.stroke();c.restore();
 }else if(op===12){c.save();paint(c,a[4]);c.fillText(a[1],a[2],a[3]);c.restore();}
 else if(op===13){c.save();paint(c,a[10]);c.globalAlpha=(a[10][0]>>>24)/255;c.drawImage(images[a[1]],a[2],a[3],a[4]-a[2],a[5]-a[3],a[6],a[7],a[8]-a[6],a[9]-a[7]);c.restore();}
}}
(async()=>{
 const images=await Promise.all(names.map(name=>loadImage(path.join(root,'android-app/app/src/main/res/drawable-nodpi',name+'.png'))));
 const catalog=JSON.parse(rules.catalog()),out=path.join(root,'dist/android-port-reference');fs.mkdirSync(out,{recursive:true});
 const sheet=createCanvas(1170,1800),sc=sheet.getContext('2d');sc.fillStyle='#eaf4ee';sc.fillRect(0,0,1170,1800);
 for(let mode=0;mode<15;mode++){
  const owner=rules.create(mode,321,1,0);rules.face(owner,true,true);rules.sound(owner,0,true);for(let i=0;i<65;i++)rules.step(owner,.05);
  const commands=JSON.parse(rules.render(844,59,145,-1,-1,-1,0));
  const overlay=createCanvas(390,844),oc=overlay.getContext('2d');draw(oc,commands,images);
  if(oc.getImageData(195,200,1,1).data[3]!==0)throw new Error(`Mode ${mode} hides the player's central camera area`);
  const canvas=createCanvas(390,844),c=canvas.getContext('2d');c.fillStyle='#bdd6ce';c.fillRect(0,0,390,844);c.drawImage(overlay,0,0);
  fs.writeFileSync(path.join(out,`${mode}.png`),canvas.toBuffer('image/png'));
  const x=mode%3*390,y=Math.floor(mode/3)*360;sc.fillStyle='#173e42';sc.font='bold 18px Arial';sc.fillText(catalog[mode].name,x+12,y+24);sc.drawImage(canvas,0,410,390,330,x,y+30,390,330);
 }
 fs.writeFileSync(path.join(out,'all-games.png'),sheet.toBuffer('image/png'));console.log('Rendered all 15 original Android scenes; all preserve a transparent central camera area');
})();
