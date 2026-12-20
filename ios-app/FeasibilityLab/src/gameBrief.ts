/** Verbatim port of Android MainActivity.showGameBrief (English branch) and
    GameSections routes. The Android source is the reference - keep text identical. */

export type StepArt={mode:number;action:number};
export type BriefStep={n:string;title:string;copy:string;color:string;art?:StepArt;afterArt?:StepArt};
export type BriefBody={intro?:{text:string;color:string};steps:BriefStep[];guideGrid?:boolean};
export type Section={name:string;brief:string};

const C={mint:'#BFE9DF',lilac:'#E4D4FF',peach:'#FFDDBC',lemon:'#FFE8AC',gold:'#FFE9B5',rose:'#FFD6E7',violet:'#E1D1FF',sky:'#BCEBF9',plum:'#DDD1F5',salmon:'#FFDFD1',sage:'#D9EADB',mauve:'#EAD9FF',fern:'#D4E9DC',coral:'#FFD4BD',jade:'#CDEAD8',foam:'#D4F0E8',cream:'#FFE5A4',indigo:'#D8D4F6'};

/** Android GameSections.at(mode, stage): seven named sections per journey game. */
export const SECTIONS:Record<number,Section[]>={
 0:[{name:'Petal Parade',brief:'Learn five expressions: mouth, smile, teeth, wide eyes and face squeeze.'},{name:'Dune Doorways',brief:'Read a different face order as the gates arrive faster.'},{name:'Crystal Crossing',brief:'Watch the gate carefully; the order changes again.'},{name:'Neon Portals',brief:'Faster portals leave less time to match and relax.'},{name:'Ember Arches',brief:'One life: match every gate in the final parade.'},{name:'Cosmic Carnival',brief:'A remixed parade of all five faces at master speed.'},{name:'Legend Lane',brief:'The last gates fly in fastest - keep every expression sharp.'}],
 1:[{name:'Cookie Trail',brief:'Learn low and high jumps, smile shields and cookie chomps.'},{name:'Bramble Bakery',brief:'Jump the thorn bundles, shield the seeds and chomp cookies.'},{name:'Frosted Citadel',brief:'Ice hurdles and snow crystals arrive in tighter action windows.'},{name:'Clockwork Kitchen',brief:'Jump gear hurdles and block cog projectiles at a faster pace.'},{name:'Dragon Oven',brief:'Clear ember hurdles and fire sparks with one life.'},{name:'Candy Volcano',brief:'Sugar-rush hurdles with the tightest action windows yet.'},{name:'Sky Bakery',brief:'The last batch of cookies flies past at legend speed.'}],
 2:[{name:'Daisy Courtyard',brief:'Smile to plant, blink to bloom: grow six flowers.'},{name:'Rainforest Nursery',brief:'Plant a lush garden with a shorter response window.'},{name:'Oasis Conservatory',brief:'Grow an oasis using the same comfortable smile and blink.'},{name:'Snowdrop Glasshouse',brief:'Bring colour to the winter garden before each cue expires.'},{name:'Moonflower Terrace',brief:'Complete the final garden with one life.'},{name:'Aurora Greenhouse',brief:'Polar blooms ask for faster smiles and blinks.'},{name:'Starlight Botanical',brief:'The last beds bloom only for legend gardeners.'}],
 4:[{name:'Simple - Ember Trail',brief:'Gentle short sounds cross the first scrolling gaps and small steps.'},{name:'Difficult - Fire River',brief:'Higher ledges and twin fire pits require more sound power.'},{name:'Hard - Furnace Canyon',brief:'Tall towers mix with changing heights and faster approaching gaps.'},{name:'Extreme - Inferno Waltz',brief:'Drifting ledges, narrow towers and fast fire pits demand precise short sounds.'},{name:'Finale - Neon Volcano',brief:'The fastest mixed course: clear all eight obstacles with one life.'},{name:'Master - Magma Spiral',brief:'Taller towers and hotter pits for master-level sound control.'},{name:'Legend - Ember Crown',brief:'The legend course: the tallest course with one life.'}],
 5:[{name:'Moonlight Duet',brief:'Smile, then hum to light three star pairs.'},{name:'Aurora Dance',brief:'Light a different constellation before each cue expires.'},{name:'Sunset Serenade',brief:'Smile and sound remain separate turns at a faster pace.'},{name:'Nebula Waltz',brief:'Follow the new constellation through shorter cue windows.'},{name:'Starlight Crown',brief:'Light the final constellation with one life.'},{name:'Solar Encore',brief:'Encore pairs with the shortest cue windows yet.'},{name:'Cosmic Finale',brief:'Finish the constellation at legend speed with one life.'}],
 6:[{name:'Berry Picnic',brief:'Catch berries and stay closed for peppers.'},{name:'Forest Feast',brief:'The pepper order changes: watch each incoming item.'},{name:'Sunset Boardwalk',brief:'A new treat order and shorter catch window test your timing.'},{name:'Frost Fair',brief:'Catch berries in the faster winter parade.'},{name:'Midnight Market',brief:'Catch all six berries and avoid every pepper with one life.'},{name:'Candy Rush Parade',brief:'A sweeter order: peppers hide between back-to-back treats.'},{name:'Final Feast',brief:'The last parade: every treat, no peppers, one life.'}],
 7:[{name:'Garden Workshop',brief:'Smile when the block reaches the centre guide.'},{name:'Harbour Heights',brief:'Build higher as the blocks move faster.'},{name:'Canyon Columns',brief:'The block motion gains a second sway; watch the guide.'},{name:'Crystal Spire',brief:'Place blocks accurately with a narrower overlap window.'},{name:'Skyline Summit',brief:'Place all eight blocks with one life.'},{name:'Starlight Tower',brief:'Blocks sway harder above the clouds.'},{name:'Crown Skyline',brief:'The final tower needs legend-level timing.'}],
 8:[{name:'Moon Dock',brief:'Charge gently, then go quiet inside the gold launch zone.'},{name:'Coral Orbit',brief:'A different destination changes the required power.'},{name:'Amber Belt',brief:'The landing power window gets narrower.'},{name:'Ice Satellite',brief:'Launch to the frozen satellite at a faster pace.'},{name:'Solar Beacon',brief:'Land all six launches with one life.'},{name:'Meteor Gate',brief:'Thread the meteor gates with a narrower gold zone.'},{name:'Nova Finale',brief:'The last rockets need a legend\'s gentle hum.'}],
 11:[{name:'Twilight Pond',brief:'Hold a gentle sound in gold to light the lanterns.'},{name:'Fern Hollow',brief:'Keep the sound steady for slightly longer.'},{name:'Desert Lanterns',brief:'Light the oasis without raising your voice.'},{name:'Winter Lights',brief:'Stay inside the tighter sound range in the winter garden.'},{name:'Aurora Sanctuary',brief:'Light all six lanterns with one life.'},{name:'Starlit Grove',brief:'The grove\'s gold band is the narrowest yet.'},{name:'Celestial Lanterns',brief:'Light the last lanterns with a legend\'s steady hum.'}],
 12:[{name:'Palm Coast Circuit',brief:'Learn to control speed and beat the CPU over 450 metres.'},{name:'Dune Sprint',brief:'The desert opponent sets a stronger pace.'},{name:'Alpine Circuit',brief:'Keep your throttle steady against a faster CPU.'},{name:'Neon City Cup',brief:'Race the city lights against the stronger rival.'},{name:'Volcanic Grand Prix',brief:'Beat the fastest CPU to win the final cup.'},{name:'Cosmic Speedway',brief:'The rival car runs at master pace.'},{name:'Crown Grand Prix',brief:'One lap against the fastest CPU ever built.'}],
 13:[{name:'Palm Boulevard',brief:'Calibrate, then move toward each clear lane.'},{name:'Desert Freightway',brief:'Traffic comes faster through the dunes.'},{name:'Alpine Pass',brief:'Two lanes can be blocked; read the remaining opening.'},{name:'Neon Metro',brief:'Dodge the faster city traffic with precise head steering.'},{name:'Ember Expressway',brief:'Clear every traffic wave with one life.'},{name:'Starlight Freeway',brief:'Two-lane blocks arrive at master speed.'},{name:'Chaos Highway',brief:'The final freeway - read every gap instantly.'}],
};

/** Android AnimalPatterns.ALL - shown in the Animal Choir guide grid (English). */
export const ANIMAL_NAMES=['Dog','Cat','Bird','Cow','Sheep','Duck','Owl','Frog','Rooster','Lion','Monkey','Elephant'];
export const ANIMAL_CHOIR='Choir: Dog, Cat, Bird, Cow, Sheep, Duck, Owl, Frog, Rooster, Lion, Monkey, Elephant';

function generic(color:string,stageRules:string,controlBrief:string):BriefBody {
 return {steps:[
  {n:'1',title:'Your mission',copy:stageRules,color},
  {n:'2',title:'Make your move',copy:controlBrief,color:C.mint},
  {n:'3',title:'Follow the cue',copy:'Watch the next-action prompt. Keep each movement comfortable. A missed round? Try again!',color:C.lilac}]};
}

/** The numbered tutorial cards Android renders for a game brief (stage 1). */
export function tutorialBody(mode:number,color:string,goal:number,stageRules:string,controlBrief:string):BriefBody {
 switch(mode){
  case 0:return {steps:[
   {n:'1',title:'Open mouth',copy:'Open your mouth comfortably without showing teeth, then relax.',color},
   {n:'2',title:'Closed-lip smile',copy:'Smile with your lips together, then return to neutral.',color:C.mint},
   {n:'3',title:'Show teeth',copy:'Make your front teeth visible. Either tooth row counts. Relax afterwards.',color:C.lilac},
   {n:'4',title:'Eyes wide open',copy:'Open both eyes wide while keeping your mouth relaxed. Hold briefly, then relax.',color:C.mint,afterArt:{mode:0,action:3}},
   {n:'5',title:'Face squeeze',copy:'Gently scrunch your face: squeeze both eyes shut and bunch your cheeks or nose for a brief moment, then relax. A normal blink does not count. Keep it comfortable.',color:C.peach,afterArt:{mode:0,action:4}}]};
  case 1:return {intro:{text:'Follow each face popup. Every correct response earns 1 coin. You have 3 lives.',color:'#713E2B'},steps:[
   {n:'1',title:'Sound-powered jumps',copy:'Make a short soft sound for low hurdles, a stronger comfortable sound for tall hurdles. Wait for the highlighted window; go quiet between jumps. Without a microphone, tap for low jumps or hold briefly and release for high jumps during the window.',color,art:{mode:1,action:0}},
   {n:'2',title:'Smile with lips closed',copy:'When the smile popup appears, smile with lips together to block the incoming projectiles. Face mode detects this expression; with face mode off, tap when the popup lights up.',color:C.mint,art:{mode:1,action:1}},
   {n:'3',title:'Show your teeth',copy:'When the teeth popup appears, show your teeth comfortably to bite the biscuit. Face mode detects this expression; with face mode off, tap when the popup lights up.',color:C.lilac,art:{mode:1,action:2}}]};
  case 3:return {intro:{text:'Explore five worlds. Clear the stage target from eight obstacles; later stages speed up and add moving hazards. Each safe gap earns one coin.',color:'#214F67'},steps:[
   {n:'1',title:'Hum gently to rise',copy:'A quiet mmm lifts your aviator. Use short sounds to steer toward the star. In touch practice, hold the screen instead.',color:C.sky,art:{mode:3,action:0}},
   {n:'2',title:'Stay quiet to drift down',copy:'Stop humming and let the aviator float down. In touch practice, release the screen. Avoid shouting or holding your breath.',color:C.plum,art:{mode:3,action:1}},
   {n:'3',title:'Clear each world',copy:'Cloud Meadow has hoops; Jungle Ruins has vines and thorns; Clockwork Canyon has pistons and wind; Frost Caverns has drifting ice; Ember Keep has lava and firebars. Follow each safe gap. Collect a coin for every clear.',color:C.lemon,art:{mode:3,action:2}}]};
  case 4:return {steps:[
   {n:'1',title:'Listen to your jump',copy:'Microphone starts enabled. Stay quiet briefly to calibrate, then make a soft short sound for a low hop or a stronger comfortable sound for a high hop. Volume controls height, not musical pitch.',color},
   {n:'2',title:'Wait, sound, then quiet',copy:'Make your short sound during the highlighted window. Go quiet between hops so the next jump can respond.',color},
   {n:'3',title:'Clear the higher notes',copy:'The course moves toward you: ember gaps, steps, twin fire pits, towers and drifting ledges. Increase sound power gradually as platform heights rise. Some later steps have an overhang, so too much power can also cause a fall. Cross the fire and reach the next platform. A weak, missing or mistimed jump falls into the flames and costs one life. Timing and comfortable sound strength both matter. No shouting is needed.',color}]};
  case 5:return {intro:{text:'Complete 3 duets: smile, then sound. Six cues in total. Each completed pair earns 1 coin; three missed cues ends the round.',color:'#5E3979'},steps:[
   {n:'1',title:'Smile for a spark',copy:'Smile with lips together. Facial recognition is still a preview: tap your character to create the spark.',color:C.rose,art:{mode:5,action:0}},
   {n:'2',title:'Then hum for a star',copy:'Wait for the sound cue. Be quiet briefly, then make one gentle mmm to light the star. If microphone mode is off, tap the star to simulate the hum.',color:C.violet,art:{mode:5,action:1}},
   {n:'3',title:'Light the constellation',copy:'Alternate smile and sound, one cue at a time. Complete three pairs to win. Each pair shows Good job! and earns a saved coin.',color:C.lemon,art:{mode:5,action:2}}]};
  case 6:return {steps:[
   {n:'1',title:'Catch the strawberries',copy:'Open your mouth only when a strawberry reaches the catch window. In this preview, tap at the right time.',color,art:{mode:6,action:0}},
   {n:'2',title:'Avoid the peppers',copy:'Keep your mouth closed and do nothing for peppers. Tapping a pepper costs a heart.',color:C.salmon,art:{mode:6,action:1}},
   {n:'3',title:'Fill your snack bowl',copy:`Catch at least ${goal} of 6 treats. There are 3 peppers to avoid. Watch your remaining lives; every treat earns one coin.`,color:C.gold,art:{mode:6,action:2}}]};
  case 7:return {steps:[
   {n:'1',title:'Watch the block',copy:'A new block slides across your tower. Wait until it overlaps the gold centre mark.',color,art:{mode:7,action:0}},
   {n:'2',title:'Smile to place it',copy:'Smile with lips together when the block is aligned. In this preview, tap to simulate the smile.',color:C.sage,art:{mode:7,action:1}},
   {n:'3',title:'Build your tower',copy:`Place at least ${goal} of 8 blocks. Watch your remaining lives. Each placed block earns one coin.`,color:C.gold,art:{mode:7,action:2}}]};
  case 8:return {steps:[
   {n:'1',title:'Hum to charge',copy:'This game uses sound only. Stay quiet for calibration, then hum mmm to fill the power meter. No shouting and nothing to hold.',color,art:{mode:8,action:0}},
   {n:'2',title:'Go quiet in gold',copy:'Stop humming when the meter reaches the gold zone. Quiet launches the rocket. Watch the flight: too little power falls short, too much flies past.',color:C.gold,art:{mode:8,action:1}},
   {n:'3',title:'Reach the next destination',copy:`Land at least ${goal} of 6 rockets. Watch your remaining lives. A successful landing earns one coin after the flight. Pausing clears an unlaunched charge and preserves a flight already in progress.`,color:C.sage,art:{mode:8,action:2}}]};
  case 9:return {guideGrid:true,steps:[
   {n:'1',title:'Dog: woof, woof',copy:'Make two short woofs with a brief quiet gap. The two beat markers light up as your calls are heard. Match the rhythm; it does not classify the animal.',color,art:{mode:9,action:0}},
   {n:'2',title:'Cat: one meow',copy:'Make one longer gentle meow, about a second, then go quiet. Use Hear pattern during play to listen again; the microphone and round pause during the example.',color:C.mauve,art:{mode:9,action:1}},
   {n:'3',title:'Bird: three tweets',copy:`Meet 12 animals as you progress. Match ${goal} of ${Math.min(12,4+1*2)} patterns in this stage. Mixed short/long calls arrive later. Each match earns one coin.`,color:C.fern,art:{mode:9,action:2}}]};
  case 10:return {steps:[
   {n:'1',title:'Watch the faces',copy:'Remember each expression in order. Sequence lengths are shown in the stage target above; later stages use longer sequences.',color,art:{mode:10,action:0}},
   {n:'2',title:'Repeat the order',copy:'When the pictures disappear, tap the illustrated face cards below to repeat the sequence. There is no automatic facial detection yet.',color:C.mauve,art:{mode:10,action:1}},
   {n:'3',title:'Remember all three',copy:'Complete three sequences to win. A wrong face or timeout costs a heart and replays the sequence. Each completed sequence earns one coin.',color:C.gold,art:{mode:10,action:2}}]};
  case 11:return {steps:[
   {n:'1',title:'Hum to fly',copy:'Stay quiet for the first second to calibrate. Then make a soft mmm or aaa. Your sound moves the firefly toward the glowing lantern; no touching.',color,art:{mode:11,action:0}},
   {n:'2',title:'Guide the firefly',copy:'Keep the sound meter inside gold to move forward. Quiet or out-of-range sound makes the firefly drift back. Reach a lantern to light it and earn one coin. No shouting.',color:C.gold,art:{mode:11,action:1}},
   {n:'3',title:'Light the garden',copy:`Light at least ${goal} of 6 lanterns. Rest between lanterns. Each lantern earns a coin; watch your remaining lives.`,color:C.fern,art:{mode:11,action:2}}]};
  case 12:return {steps:[
   {n:'1',title:'Your sound is the accelerator',copy:'A soft sound gives less power. A stronger comfortable sound gives more speed. Quiet lets your car coast; no shouting is required.',color},
   {n:'2',title:'Beat the computer',copy:'The coral CPU car changes its pace. Watch both progress bars and cross the finish first. You earn a coin at every quarter of the track.',color:C.coral},
   {n:'3',title:'Race your way',copy:'Sound controls start enabled. Stay quiet for the first second to calibrate, then make a comfortable hum to accelerate. Without a microphone, hold to accelerate and release to coast. Each stage is faster and the CPU gets stronger.',color:C.jade}]};
  case 13:return {steps:[
   {n:'1',title:'Calibrate your centred head',copy:'Look at the front camera and hold your head comfortably centred. Head steering has its own calibration; you do not need to smile or open your mouth.',color},
   {n:'2',title:'Move toward the clear lane',copy:'Move your head left or right to dodge oncoming cars. Return to centre for the middle lane. Follow the clear-lane popup above your head.',color:C.foam},
   {n:'3',title:'Survive the traffic',copy:'Later stages bring faster cars and two blocked lanes. Camera tracking loss freezes traffic; a short recovery pause lets you steer when tracking returns. Turn head mode off for touch steering.',color:C.peach}]};
  case 14:return {steps:[
   {n:'1',title:'See the flag',copy:'A country flag arrives below your face. The answer stays hidden. Watch the time bar and name the country in English.',color},
   {n:'2',title:'Say the country name',copy:'Wait for Listening, then say one country clearly. A correct answer shows Good job!, earns one coin and brings the next flag. Tap the card to retry speech or type.',color:C.cream},
   {n:'3',title:'Travel through seven stages',copy:'Later stages introduce more countries and shorten the answer time. Wrong answers or timeouts cost a life. The last stage has one life.',color:C.indigo}]};
  default:return mode>=15?{steps:[
   {n:'1',title:'Read the question',copy:'A question card appears below your face. Read it, then answer before the time bar runs out.',color},
   {n:'2',title:'Say A, B or C',copy:'Tap the card, choose Speak answer, then say A, B or C - or speak the full answer. A correct answer shows praise and earns one coin. Some games have no wrong answers at all - every pick is praised.',color:C.cream},
   {n:'3',title:'Finish the round',copy:`Answer ${goal} questions to clear the stage. Wrong answers and timeouts cost a life; later stages ask harder questions faster.`,color:C.indigo}]}:generic(color,stageRules,controlBrief);
 }
}

/** The ALL-CAPS note Android appends under the tutorial cards (English only). */
export function previewNote(mode:number):string {
 switch(mode){
  case 14:return 'SPOKEN COUNTRY NAMES: Android speech recognition checks words, not loudness. On-device recognition is preferred; otherwise your phone speech provider may process audio online. English only for this first version. No audio is saved by Face Chaos. Typed answers always work without a microphone.';
  case 12:return 'SOUND RACE: live microphone is enabled by default for this game. Keep quiet for the first second, then hum or say aaa. Sound volume controls speed. Touch mode: hold the accelerator. You race a local computer opponent, not an online player.';
  case 13:return 'HEAD STEERING: calibrate centred, then move left/right. Touch mode: tap a screen third to choose a lane. Reverse steering is available in Game options > Input method.';
  case 9:return 'ANIMAL RHYTHM: microphone starts enabled for this game. Stay quiet for calibration, then copy the current animal rhythm. There are twelve animals and later stages mix short and long calls. Hear pattern pauses the round and microphone. This checks rhythm, not animal identity; touch rhythm practice is available when sound is off.';
  case 10:return 'FACE MEMORY: repeat by making each expression, returning to neutral between faces. Switch face mode off to use the illustrated cards.';
  case 11:return 'SOUND ONLY: your phone microphone controls the firefly. Hum in the gold range to fly to a lantern. Go quiet to rest. Touching the screen does not move it.';
  case 5:return 'FACE + OPTIONAL SOUND: smile for a spark, then make a fresh sound. With face or sound off, use touch for that action.';
  case 8:return 'COMET LAUNCH - SOUND ONLY: hum gently to charge, then go quiet in gold. Watch the full flight and landing before earning a coin. Nothing to hold or press during play.';
  case 3:return 'VOICE MODE: optional microphone sound-level control. Touch practice: hold to rise, release to drift down.';
  case 0:case 1:case 2:case 4:return mode===0||mode===2?'FACE CONTROLS: enable facial expressions below, or switch off for touch. Teeth baring is experimental.':'JUMP CONTROLS: touch is ready by default: quick tap = low jump; hold briefly and release = high jump. Optional sound: soft = low; stronger = high. Keep quiet for the first second to set the noise baseline. No shouting. Expression Escape supports face controls; teeth detection is experimental.';
  default:return mode>=15?'SPOKEN QUIZ ANSWERS: tap the card, choose Speak answer, then say A, B or C clearly - or speak the full answer. On-device speech recognition is preferred; English only for this first version. No audio is saved by Face Chaos. Typed answers always work without a microphone. Questions are general knowledge for fun - not professional advice.':mode===6||mode===7?'FACE MODE: open mouth for treats or smile to place blocks. Switch face mode off for touch control.':'Choose face, optional sound or touch controls below.';
 }
}

/** Notes shown under the input switches (English only), verbatim from showGameBrief. */
export const FACE_NOTE='Look at the front camera and relax for neutral calibration. Return to neutral between expressions. Face tracking loss freezes face actions. Teeth baring is experimental; use Face check to compare it with mouth opening and smiles. Switch off for touch-only play.';
export const HEAD_NOTE='Keep your head centred during calibration. Move comfortably toward the clear lane. Tracking loss freezes traffic. Switch off for touch steering.';
export const MIC_REQUIRED_NOTE='Microphone required - sound controls only. Nothing to tap during flight.';
export const SOUND_NOTE='Stay quiet for the first second to set the sound level. Microphone samples stay on this phone and are discarded. Video clips remain silent. Switch off to play entirely by touch. No external microphone or headset is needed for sound mode; the phone microphone is enough.';
export const SPOKEN_SWITCH='Say country names (microphone)';
