const fs=require('node:fs');
const path=require('node:path');
const crypto=require('node:crypto');
const rules=require('./build/generated/teavm/js/face-chaos-rules.js');
const root=path.resolve(__dirname,'../..');
const catalogPath=path.join(root,'ios-app/FeasibilityLab/src/gameCatalog.json');
const old=JSON.parse(fs.readFileSync(catalogPath,'utf8'));
const catalog=JSON.parse(rules.catalog()).map(game=>({...old.find(g=>g.id===game.id),...game}));
fs.writeFileSync(catalogPath,JSON.stringify(catalog,null,2)+'\n');
const names=['MiniGame','RacingGame','GameSections','GamePolicy','StageRules','AnimalPatterns','AnimalGuide','MelodyCourse','VoiceCourse','GameCatalog','EmojiGatesRenderer','GateExtraArt','EscapeArt','VoiceArt','VoiceCourseArt','DuetArt','CollectionArt','ExtrasArt','RacingArt','SectionArt','FlagArt','InstructionPanel','OverlayLayout','TutorialArt','SoundEvents','FaceSignals','HeadSignals','FaceGameInput','TeethEvidence','SoundGate'];
const files=names.map(name=>path.join('android-app/app/src/main/java/com/facechaos/mobile',name+'.java'));
for(const file of fs.readdirSync(path.join(root,'android-app/app/src/main/res/drawable-nodpi')))if(file.endsWith('atlas.png'))files.push('android-app/app/src/main/res/drawable-nodpi/'+file);
for(const file of fs.readdirSync(path.join(root,'android-app/app/src/main/res/raw')))if(file.endsWith('.wav'))files.push('android-app/app/src/main/res/raw/'+file);
files.push('android-app/app/src/main/assets/face_landmarker.task','android-app/app/src/main/res/drawable/app_icon.xml');
const manifest=Object.fromEntries(files.map(file=>[file,crypto.createHash('sha256').update(fs.readFileSync(path.join(root,file))).digest('hex')]));
fs.writeFileSync(path.join(root,'ios-app/FeasibilityLab/modules/face-chaos-lab/ios/Resources/android-source-manifest.json'),JSON.stringify(manifest,null,2)+'\n');
for(let animal=0;animal<12;animal++){
 const samples=JSON.parse(rules.guideSamples(animal)),wav=Buffer.alloc(44+samples.length*2);
 wav.write('RIFF',0);wav.writeUInt32LE(wav.length-8,4);wav.write('WAVEfmt ',8);wav.writeUInt32LE(16,16);wav.writeUInt16LE(1,20);wav.writeUInt16LE(1,22);wav.writeUInt32LE(16000,24);wav.writeUInt32LE(32000,28);wav.writeUInt16LE(2,32);wav.writeUInt16LE(16,34);wav.write('data',36);wav.writeUInt32LE(samples.length*2,40);samples.forEach((s,i)=>wav.writeInt16LE(s,44+i*2));
 fs.writeFileSync(path.join(root,'ios-app/FeasibilityLab/modules/face-chaos-lab/ios/Resources',`guide_${animal}.wav`),wav);
}
console.log(`Exported original Android instructions and ${files.length} source/asset hashes`);
