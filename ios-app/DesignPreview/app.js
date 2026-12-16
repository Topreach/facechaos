/* Interface simulation only: no camera, microphone, payment, file or social APIs. */
(() => {
  'use strict';
  const games = window.FaceChaosCatalog.games;
  const app = document.getElementById('app');
  const main = document.getElementById('main-screen');
  const sheetLayer = document.getElementById('sheet-layer');
  const device = document.getElementById('device');
  const state = {
    view: 'welcome', device: 'phone', landscape: false, language: (['en','ar','fr','es','pt'].includes(navigator.language.slice(0,2)) ? navigator.language.slice(0,2) : 'en'), draftLanguage: (['en','ar','fr','es','pt'].includes(navigator.language.slice(0,2)) ? navigator.language.slice(0,2) : 'en'),
    game: null, pendingGame: 0, phase: 'idle', stage: 1, matched: 0, coins: 0, lives: 1,
    recordChoice: false, recording: 'off', seconds: 0, sheets: [], suspension: null,
    category: 'all', selectedClip: null, clipPlaying: false, clipPosition: 0,
    look: 'natural', intensity: 55, warmth: 0, comparing: false, pro: false,
    best: {0: 12, 4: 8, 13: 14}, countdown: 0, countdownDeadline: 0, switchDestination: 'games',
    clips: [
      {id: 'demo-1', game: 4, name: 'Melody Hop', seconds: 18, date: 'Today · 10:42', sample: true},
      {id: 'demo-2', game: 0, name: 'Emoji Gates', seconds: 27, date: 'Today · 10:36', sample: true}
    ]
  };
  const locale = () => state.language || (['en','ar','fr','es','pt'].includes(navigator.language.slice(0,2)) ? navigator.language.slice(0,2) : 'en');
  const text = value => window.FaceChaosStrings[locale()]?.[value] || value;
  const esc = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const t = value => esc(text(value));
  const game = () => games.find(g => g.id === state.game);
  const stage = () => game()?.stages[state.stage-1];
  const time = seconds => `${Math.floor(seconds/60)}:${String(Math.floor(seconds%60)).padStart(2,'0')}`;
  const icon = type => ({menu:'<svg viewBox="0 0 24 24"><circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/></svg>',game:'<svg viewBox="0 0 24 24"><path d="M7 7h10c3 0 5 11 2 11-2 0-3-4-5-4h-4c-2 0-3 4-5 4C2 18 4 7 7 7Z"/><path d="M7 9v5m-2-2h4m7-2h.01m2 3h.01"/></svg>'}[type] || type);
  const brand = () => '<div class="app-brand"><span class="brand-mark">◡</span>Face Chaos</div>';
  let toastTimer;
  function toast(message) {
    const target = document.getElementById('toast');
    target.textContent = message; target.classList.add('show');
    clearTimeout(toastTimer); toastTimer = setTimeout(() => target.classList.remove('show'), 2800);
  }
  function suspend() {
    if (state.suspension) return;
    state.suspension = {game: state.game, phase: state.phase, recording: state.recording, countdownRemaining: Math.max(0,state.countdownDeadline-performance.now())};
    if (state.phase === 'running') state.phase = 'paused';
    if (state.recording === 'recording') state.recording = 'paused';
  }
  function resumeSuspended() {
    const previous = state.suspension; state.suspension = null;
    if (!previous || previous.game !== state.game) return;
    if (state.phase === 'countdown' && previous.phase === 'countdown') state.countdownDeadline=performance.now()+previous.countdownRemaining;
    if (state.phase === 'paused' && previous.phase === 'running') state.phase = 'running';
    if (state.recording === 'paused' && previous.recording === 'recording') state.recording = 'recording';
  }
  function openSheet(name, replace = false) {
    suspend();
    state.sheets = replace ? [name] : [...state.sheets, name];
    if (name === 'language') state.draftLanguage = state.language;
    if (name !== 'review') state.clipPlaying = false;
    render();
    requestAnimationFrame(() => sheetLayer.querySelector('button,input')?.focus({preventScroll:true}));
  }
  function closeSheet() {
    if (state.sheets[state.sheets.length-1] === 'review') state.clipPlaying = false;
    if (state.comparing) {state.comparing = false; updateLook();}
    if(state.sheets[state.sheets.length-1]==='switch')state.sheets=[];else state.sheets.pop();
    if (!state.sheets.length) resumeSuspended();
    render();
  }
  function closeAll() {
    state.sheets = []; resumeSuspended(); render();
  }
  function recordTake() {
    if (state.recording === 'off') return null;
    const clip = {id: `demo-${Date.now()}`, game: state.game, name: game()?.name || text('Camera only'), seconds: Math.max(1,Math.round(state.seconds)), date: 'Just now', sample: true};
    state.clips.unshift(clip); state.recording = 'off'; state.seconds = 0;
    if (state.suspension) state.suspension.recording = 'off';
    return clip;
  }
  function beginRound(nextStage = 1) {
    const carried = nextStage > 1 ? state.coins : 0;
    state.stage = nextStage; state.matched = 0; state.misses = 0; state.coins = carried; state.lives = stage().lives;
    state.phase = 'countdown'; state.countdown = 3; state.countdownDeadline = performance.now()+3000;
    if (state.recording === 'off' && state.recordChoice) {state.recording = 'recording'; state.seconds = 0;}
    render();
  }
  function startSelected() {
    state.game = state.pendingGame; state.view = 'camera'; state.sheets = []; state.suspension = null;
    beginRound(1);
  }
  function primary() {
    if (state.game === null) {
      if (state.recording === 'off') {state.recording = 'recording'; state.seconds = 0;}
      else state.recording = state.recording === 'recording' ? 'paused' : 'recording';
      render(); return;
    }
    if (state.phase === 'running') {state.phase = 'paused'; if (state.recording === 'recording') state.recording = 'paused';}
    else if (state.phase === 'paused') {state.phase = 'running'; if (state.recording === 'paused') state.recording = 'recording';}
    else if (state.phase === 'failed' || state.phase === 'stopped') beginRound(1);
    else if (state.phase === 'won') beginRound(state.stage < 5 ? state.stage+1 : 1);
    render();
  }
  function stop() {
    const clip = recordTake();
    if (state.game !== null) state.phase = 'stopped';
    if (clip) {state.selectedClip = clip.id; state.clipPosition = 0; openSheet('review', true);}
    else {render(); toast('Round stopped. Press the circle to play again.');}
  }
  function askSwitch(destination) {
    state.switchDestination = destination;
    if (state.game !== null && !['failed','won','stopped','idle'].includes(state.phase)) openSheet('switch');
    else if (state.recording !== 'off') openSheet('switch');
    else if (destination === 'games') openSheet('games');
    else {state.game = null; state.phase = 'idle'; closeAll();}
  }
  function confirmSwitch() {
    recordTake(); state.game = null; state.phase = 'idle'; state.coins = 0; state.matched = 0;
    state.suspension = null; state.sheets = state.switchDestination === 'games' ? ['games'] : [];
    render();
  }
  function simulate(kind) {
    if (state.game === null || state.view !== 'camera') {toast('Choose a game and press Start, or open Play & record in the design navigation.'); return;}
    if (state.phase !== 'running' || state.sheets.length) {toast('Resume the round and close the panel to try a game action.'); return;}
    const g = game();
    if (kind === 'fail') {
      state.misses = (state.misses || 0)+1;
      const immediate = g.singleLife || g.id === 6 || g.id === 12;
      if (immediate) state.lives = 0; else state.lives = Math.max(0,state.lives-1);
      const impossible = [9,11].includes(g.id) && state.misses > (state.stage === 5 ? 0 : 1);
      if (state.lives === 0 || impossible) {
        state.phase = 'failed'; state.best[g.id] = Math.max(state.best[g.id] || 0,state.coins);
      } else toast(text('Missed! %1$d lives left').replace('%1$d',state.lives));
    } else {
      const amount = g.id === 12 ? 25 : 1;
      const previous = state.matched;
      state.matched = kind === 'complete' ? stage().goal : Math.min(stage().goal,state.matched+amount);
      const reward = g.id === 12 ? Math.ceil((state.matched-previous)/25) : g.id === 5 ? Math.floor(state.matched/2)-Math.floor(previous/2) : state.matched-previous;
      state.coins += reward;
      state.best[g.id] = Math.max(state.best[g.id] || 0,state.coins);
      if (state.matched >= stage().goal) state.phase = 'won';
    }
    render();
  }
  function cue(g) {
    const choices = {
      0:['Open your mouth','Smile with lips closed','Show your teeth','Open both eyes wide','Scrunch your face briefly'],
      1:['Short sound: jump','Smile with lips closed','Show your teeth'],2:['Smile to plant a seed','Blink once to bloom'],
      3:['Hum gently to rise','Stay quiet to drift down'],4:['Short sound: low hop','Stronger sound: higher hop'],
      5:['Smile to create a spark','Hum gently to collect a star'],6:['Open your mouth for the treat','Pepper: keep your mouth closed'],
      7:['Smile when the block is centred'],8:['Hum gently to charge','Go quiet to launch now'],9:['Copy two short woofs','Copy one longer meow','Copy three short tweets'],
      10:['Watch and remember','Repeat the face sequence'],11:['Hum in the gold range to fly'],12:['Sound volume controls your speed'],
      13:['Move your head LEFT','Move your head RIGHT','Return to the middle lane'],14:['Which country is this?']
    };
    const list = choices[g.id]; return text(list[state.matched%list.length]);
  }
  function welcome() {
    return `<section class="welcome"><button class="welcome-language" data-action="language">${t('Language')}</button><div class="welcome-inner">${brand()}
      <div class="welcome-hero"><div class="hero-orbit"></div><span class="spark a">✦</span><span class="spark b">✦</span><div class="hero-face"></div><span class="sticker a">🎵</span><span class="sticker b">🏁</span><span class="sticker c">15 games</span></div>
      <h2>${t('Make a face.')}<br><em>${t('Make a moment.')}</em></h2><p>${t('15 little games. One very expressive you.')}</p>
      <div class="steps"><span><b>🎮</b>${t('Choose')}</span><span><b>😊</b>${t('React')}</span><span><b>◉</b>${t('Record')}</span></div>
      <button class="primary" data-action="camera-permission">${t('Open camera')} <span aria-hidden="true">↗</span></button><div class="fineprint">${t('Your camera opens next. Recording is always your choice.')}</div></div></section>`;
  }
  function gameScene(g) {
    const isResult = ['failed','won','stopped'].includes(state.phase);
    const bg = [3].includes(g.id) ? 'sky' : [8,10,11].includes(g.id) ? 'space' : g.id === 4 ? 'fire' : [12,13].includes(g.id) ? 'road' : '';
    const objects = ['🚪','🏰','🌸','☁️','🎵','⭐','🍓','▰','🪐','🐶','🃏','🪷','🏁','🚙','🇬🇧'];
    const players = ['😮','😊','🪴','🐦','😊','✨','😊','▰','🚀','🎵','😊','✨','🏎️','🚙','🌍'];
    let title = state.phase === 'failed' ? 'Mission failed' : state.phase === 'stopped' ? 'Round stopped' : state.stage < 5 ? `Stage ${state.stage} complete!` : 'All stages complete!';
    if (state.phase === 'won' && locale() !== 'en') title = state.stage < 5 ? text('Stage %1$d complete!').replace('%1$d',state.stage) : text('All stages complete!');
    const result = isResult ? `<div class="result-card"><div class="result-stars">${state.phase==='won'?'★★★':'✦'}</div><strong>${t(title)}</strong><p>${state.coins} coins · Best ${state.best[g.id] || 0}</p><small>${state.phase==='won'&&state.stage<5?t('Next stage'):t('Try again')} ${state.phase==='won'&&state.stage<5?'':t('from Stage 1')} · ${t('tap the circle')}</small></div>` : '';
    const goal = g.id === 2 ? stage().goal/2 : stage().goal;
    const progress = g.id === 2 ? Math.floor(state.matched/2) : state.matched;
    const cueText = isResult ? title : state.phase === 'paused' ? 'Paused' : state.phase === 'countdown' ? `${text('Ready')} ${state.countdown}` : cue(g);
    return `<div class="game-stack"><div class="cue"><small>${esc(g.name.toUpperCase())} · ${stage().speed.toFixed(2)}×</small><strong>${t(cueText)}</strong><span class="cue-hint">${isResult ? t('Try again')+' · '+state.coins+' coins' : t('Keep your face comfortable. Relax between cues.')}</span></div>
      <div class="game-scene ${bg} ${state.phase==='running'?'playing':''} ${state.phase==='failed'?'failed':''}"><span class="scene-world">${t('Stage')} ${state.stage} · ${progress} / ${goal}</span><div class="scene-stars"><span>✦</span><span>✧</span><span>✦</span></div><div class="floor"></div><span class="scene-player">${players[g.id]}</span><span class="scene-object">${objects[g.id]}</span>
      ${state.phase==='paused'?`<div class="paused-sign" aria-label="${t('Paused')}">Ⅱ</div>`:''}${result}
      <div class="scene-progress">${Array.from({length:Math.min(12,goal)},(_,i)=>`<i class="${i/Math.min(12,goal)<progress/goal?'done':''}"></i>`).join('')}</div>${!state.pro?'<span class="sample-watermark">FACE CHAOS</span>':''}</div></div>`;
  }
  function camera() {
    const g = game();
    const activeRecording = state.recording !== 'off';
    let label, symbol;
    if (!g) {label = !activeRecording ? 'Record' : state.recording === 'paused' ? 'Resume' : 'Pause'; symbol = !activeRecording ? '' : state.recording === 'paused' ? '▶' : 'Ⅱ';}
    else if (state.phase === 'failed' || state.phase === 'stopped') {label = 'Try again'; symbol = '↻';}
    else if (state.phase === 'won') {label = state.stage < 5 ? 'Next stage' : 'Play again'; symbol = state.stage < 5 ? '→' : '↻';}
    else {label = state.phase === 'paused' ? 'Resume' : state.phase === 'countdown' ? 'Ready' : 'Pause'; symbol = state.phase === 'paused' ? '▶' : state.phase === 'countdown' ? state.countdown : 'Ⅱ';}
    return `<section class="camera"><img class="camera-photo" id="camera-photo" src="assets/demo-player.png" alt="Fictional demo player; no live camera"><div class="camera-shade"></div>
      <div class="camera-top">${brand()}<button class="round-control" data-action="menu" aria-label="${t('Game options')}">${icon('menu')}</button></div>
      ${activeRecording?`<div class="record-badge"><i></i><span id="record-time">${state.recording==='paused'?t('Paused')+' · ':''}${time(state.seconds)}</span></div>`:''}
      ${g?`<div class="game-hud"><span>${'♥'.repeat(state.lives) || '♡'}</span><b>${g.id===2?Math.floor(state.matched/2):state.matched} / ${g.id===2?stage().goal/2:stage().goal}</b></div><div class="wallet">◉ ${state.coins}</div>`:`<button class="look-control" data-action="look">✦ ${t('Camera look')}</button><div class="camera-hint">${t('Choose your next little adventure.')}<small>${t('Games')} · ${t('Face')} · ${t('Sound')}</small></div>`}
      ${g?gameScene(g):''}
      <div class="camera-controls"><button class="camera-side games" data-action="games">🎮 ${t('Games')}</button><div class="capture-wrap"><button class="capture" data-action="primary" ${state.phase==='countdown'?'disabled':''} aria-label="${t(label)}"><span class="capture-inner ${g?'game':''}">${symbol}</span></button><span class="capture-label">${t(label)}</span></div>
      <button class="camera-side ${activeRecording || (g&&!['stopped','failed','won'].includes(state.phase))?'stop':''}" data-action="${activeRecording || (g&&!['stopped','failed','won'].includes(state.phase))?'stop':'clips'}">${activeRecording || (g&&!['stopped','failed','won'].includes(state.phase))?'■ '+t('Stop'):'▣ '+t('Clip')}</button></div></section>`;
  }
  function button(action, label, secondary=false, extra='') {return `<button class="${secondary?'secondary':'primary'}" data-action="${action}" ${extra}>${t(label)}</button>`;}
  function policy(g) {
    if (g.singleLife) return text('One life: the first collision or failed obstacle ends the round.');
    if (g.id===6) return text('Eating a pepper ends the round. Missed treats cost a life; an unreachable target also ends the round.');
    if (g.id===12) return text('Beat the computer to the finish. If the computer finishes first, the mission fails.');
    return text('You have %1$d lives. Each missed cue costs a life; losing all lives ends the round.').replace('%1$d',g.stages[0].lives);
  }
  function getSheetContent(name) {
    if (name === 'permission') return {title:'Camera access',subtitle:'',art:'◉',small:true,body:`<div class="permission-card"><span class="art">😊</span><h3>${t('Your face is the controller.')}</h3><p>${t('Face Chaos uses your camera for the selfie preview and facial controls. Recordings start only when you choose.')}</p></div>`,footer:button('allow-camera','Continue')};
    if (name === 'games') {
      const filtered = games.filter(g => state.category==='all'||g.category===state.category);
      return {title:'Games',subtitle:'Choose your next little adventure.',art:'🎮',body:`<div class="category-strip">${['all','face','sound','head'].map(type=>`<button data-category="${type}" class="${state.category===type?'active':''}" aria-pressed="${state.category===type}">${t(type[0].toUpperCase()+type.slice(1))}</button>`).join('')}</div><div class="games-grid">${filtered.map(g=>`<button class="game-card" data-game="${g.id}" style="background:${g.color}"><span class="art">${g.icon}</span><span class="type">${t(g.category[0].toUpperCase()+g.category.slice(1))}</span><b>${esc(g.name)}</b><small>${esc(g.description)}</small></button>`).join('')}</div>`,footer:button('close','Done',true)};
    }
    if (name === 'brief') {
      const g=games[state.pendingGame];
      return {title:g.name,subtitle:'A little practice, then you’re in.',art:g.icon,body:`<div class="brief-hero" style="background:${g.color}"><span class="art">${g.icon}</span><div><b>${esc(g.description)}</b><small>5 ${t('Stages')} · ${g.stages[0].goal} ${t('Target')}</small></div></div>
      <p class="section-note">${esc(window.FaceChaosInstructions[g.id][locale()])}</p><div class="instruction-list"><div class="instruction-row"><span class="number">1</span><p>${t('Choose')} · ${t(g.category[0].toUpperCase()+g.category.slice(1))}</p></div><div class="instruction-row"><span class="number">2</span><p>${t('Keep your face comfortable. Relax between cues.')}</p></div><div class="instruction-row"><span class="number">3</span><p>${t('Follow the cue')} · ${t('Good job! +1 coin')}</p></div></div><div class="policy-note">${esc(policy(g))}</div><label class="toggle-row"><span>${t('Record my round (silent)')}<small>${t('Recording is always your choice.')}</small></span><input type="checkbox" id="record-choice" ${state.recordChoice?'checked':''}></label>`,footer:button('start','Start')};
    }
    if (name === 'menu') return {title:'Face Chaos',subtitle:'Your play space',art:'✦',body:`<div class="menu-list">${[['games','🎮','Games','Choose a game'],['records','▣','My recordings','Replay, save and share your best moments'],['storage','▷','Your videos','Keep, replay and share your moments.'],['look','✦','Camera look','A little glow. Still you.'],['language','◎','Language','Play in your own words'],['pro','★','Face Chaos Pro','One purchase. More little moments.'],['camera-only','◉','Camera only','Close game'],['privacy','◇','Privacy policy','How your camera, voice and clips are used']].map(([action,art,title,sub])=>`<button class="menu-item" data-action="${action}"><span class="menu-icon">${art}</span><span><b>${t(title)}</b><small>${t(sub)}</small></span><span class="arrow">›</span></button>`).join('')}</div>`,footer:button('close','Done',true)};
    if (name === 'storage') return {title:'Your videos',subtitle:'Keep, replay and share your moments.',art:'▷',body:`<div class="video-info mint"><h3>${t('Original recordings')}</h3><p>${t('Your recordings stay in this app until you choose to share or save a copy. Uninstalling the app removes these originals.')}</p></div><div class="video-info lavender"><h3>${t('Save to Photos')}</h3><p>${t('Save creates a separate copy in Photos. Deleting an original in the app does not delete exported copies.')}</p></div><p class="section-note">${t('Design preview: sample clips only. No video file is recorded, saved or shared.')}</p>`,footer:button('records','My recordings')+button('close','Done',true)};
    if (name === 'records') return {title:'My recordings',subtitle:'Your best moments, ready to replay',art:'▣',body:state.clips.length?state.clips.map(clip=>`<button class="library-row" data-clip="${esc(clip.id)}"><span class="clip-thumb"><img src="assets/demo-player.png" alt=""><span>▶ ${time(clip.seconds)}</span></span><span><b>${esc(clip.name)}</b><small>${esc(clip.date)}</small><small>${time(clip.seconds)} · Demo clip</small></span><span class="arrow">›</span></button>`).join(''):`<div class="empty-state"><span class="art">▣</span><h3>${t('Your first clip starts here')}</h3><p>${t('No clips yet. Turn on Record video, choose a game and press Start. Finished recordings will appear here.')}</p></div>`,footer:button('close','Done',true)};
    if (name === 'review') {
      const clip = state.clips.find(c=>c.id===state.selectedClip);
      if (!clip) return {title:'My recordings',body:`<p>${t('No clips yet')}</p>`,footer:button('close','Done',true)};
      return {title:'Review your clip',subtitle:clip.name,art:'▷',body:`<div class="review-frame"><img src="assets/demo-player.png" alt="Fictional design-preview recording"><button data-action="play-clip" aria-label="${t(state.clipPlaying?'Pause':state.clipPosition>=clip.seconds?'Replay':'Play recording')}">${state.clipPlaying?'Ⅱ':'▶'}</button><div class="review-game">${clip.game!==null?games[clip.game].icon:'◉'} <small>${esc(clip.name)}</small></div></div><div class="clip-metadata"><span id="clip-progress">${time(state.clipPosition)} / ${time(clip.seconds)}</span><span>Sample preview · silent</span></div><label class="clip-seek-label">${t('Video position')}<input class="clip-seek" id="clip-seek" type="range" min="0" max="${clip.seconds}" step="0.1" value="${state.clipPosition}" aria-label="${t('Video position')}"></label><p class="section-note">${t('Silent video. Save keeps a Photos copy; Share lets you choose where to post.')}</p><button class="danger-link" data-action="delete-clip">${t('Delete this clip')}</button>`,footer:button('save-photos','Save to Photos')+button('share','Share',true)};
    }
    if (name === 'language') return {title:'Language',subtitle:'Play in your own words',art:'◎',body:`<p class="section-note">${t(state.game===null?'Choose your language, then tap Apply. Device language follows your phone settings.':'Changing language restarts the current round. Saved coins and records remain. Country-name answers are still English.')}</p><div class="language-options">${[['',text('Use phone language')],['en','English'],['ar','العربية'],['fr','Français'],['es','Español'],['pt','Português']].map(([code,label])=>`<label class="language-option"><input type="radio" name="preview-language" value="${code}" ${state.draftLanguage===code?'checked':''}><span class="native-name" dir="auto">${esc(label)}</span></label>`).join('')}</div>`,footer:button('close','Cancel',true)+button('apply-language','Apply language',false,state.draftLanguage===state.language?'disabled':'')};
    if (name === 'look') return {title:'Camera look',subtitle:'A little glow. Still you.',art:'✦',small:true,body:`<p class="section-note">${t('Choose Natural or Smooth. Adjust intensity; hold below for the original.')}</p><div class="look-options">${[['off','⊘','Off'],['natural','☀','Natural'],['smooth','☺','Smooth']].map(([value,art,label])=>`<button class="look-option ${state.look===value?'active':''}" data-look="${value}" aria-pressed="${state.look===value}"><span class="art">${art}</span>${t(label)}</button>`).join('')}</div><div class="slider-row"><label>${t('Intensity')} <span id="intensity-value">${state.intensity}%</span><input id="look-intensity" type="range" min="0" max="100" value="${state.intensity}" ${state.look==='off'?'disabled':''}></label><label>${t('Warmth')} <span id="warmth-value">${state.warmth}</span><input id="look-warmth" type="range" min="-50" max="50" value="${state.warmth}" ${state.look==='off'?'disabled':''}></label></div><button class="compare" data-action="compare" id="compare">${t('Hold to see original')}</button>`,footer:button('close','Done')};
    if (name === 'share') return {title:'Share your game video',subtitle:'Share a little Face Chaos',art:'↗',body:`<p class="section-note">${t('Choose an app to prepare your clip. You decide whether to post it.')}</p><div class="sharing-grid">${[['TikTok','♪','#213e42','#fffaf0'],['Instagram','◎','#f1dfe8','#8d547f'],['YouTube','▶','#fce4dc','#bf554c'],['Other apps','↗','#dceee4','#29675e']].map(([label,symbol,bg,fg])=>`<button class="share-tile" data-social="${label}" style="background:${bg};color:${fg}"><span class="art">${symbol}</span>${t(label)}</button>`).join('')}</div>`,footer:button('close','Cancel',true)};
    if (name === 'switch') return {title:'Close game',small:true,body:`<div class="confirm-body"><span class="art">🎮</span><h3>${t('Close this game?')}</h3><p>${t('Your round will end. An active recording will be saved before you switch.')}</p></div>`,footer:button('close','Keep playing',true)+button('confirm-switch','Close game')};
    if (name === 'delete') return {title:'Delete this clip',small:true,body:`<div class="confirm-body"><span class="art">▣</span><h3>${t('Delete this local clip?')}</h3><p>A copy already saved to Photos will remain.</p></div>`,footer:button('close','Keep',true)+button('confirm-delete','Delete')};
    if (name === 'pro') return {title:'Face Chaos Pro',art:'★',body:`<div class="paywall"><div class="art">✨</div><h3>${t('One purchase. More little moments.')}</h3><ul><li>All 15 games, five stages each</li><li>Record without the Face Chaos watermark</li><li>A single purchase, no subscription</li></ul><p class="purchase-note">One-time purchase · localized App Store price<br>Purchase screen concept; monetization is not active.</p><button class="back-link" data-action="restore">${t('Restore purchases')}</button></div>`,footer:button('demo-purchase','Unlock Pro')};
    if (name === 'privacy') return {title:'Privacy policy',art:'◇',body:'<p class="section-note">The iOS application is designed to process facial movements and sound on your device. Recording is optional. Clips stay in the app until you choose Save to Photos or Share.</p><p class="section-note">This interface preview uses a fictional photo. It does not access your camera, microphone, recordings or account.</p>',footer:button('close','Done',true)};
    return {title:'Face Chaos',body:'',footer:button('close','Done',true)};
  }
  function renderSheet() {
    const name = state.sheets[state.sheets.length-1];
    sheetLayer.classList.toggle('open',Boolean(name)); main.inert = Boolean(name);
    if (!name) {sheetLayer.innerHTML=''; return;}
    const content = getSheetContent(name);
    sheetLayer.innerHTML = `<div class="sheet-scrim" data-action="close" aria-hidden="true"></div><section class="sheet ${content.small?'small':''}" role="dialog" aria-modal="true" aria-labelledby="sheet-title"><div class="grabber"></div><div class="sheet-heading">${state.sheets.length>1?'<button class="back" data-action="close" aria-label="Back">‹</button>':content.art?`<div class="sheet-art" aria-hidden="true">${content.art}</div>`:''}<div><h2 id="sheet-title">${t(content.title)}</h2>${content.subtitle?`<p>${t(content.subtitle)}</p>`:''}</div><button class="close" data-action="close" aria-label="${t('Close')}">×</button></div><div class="sheet-content">${content.body}</div><div class="sheet-footer">${content.footer}</div></section>`;
  }
  function updateLook() {
    const image = document.getElementById('camera-photo');
    if (image) image.style.filter = state.comparing || state.look==='off' ? 'none' : `brightness(${1+state.intensity/100*.21}) saturate(${1+state.warmth/500}) contrast(1.04) ${state.look==='smooth'?`blur(${state.intensity/100*.25}px)`:''}`;
    const sheet=sheetLayer.querySelector('.sheet'); if (sheet) sheet.style.opacity=state.comparing?'.07':'1';
  }
  function fit() {
    const dimensions={phone:[390,844],small:[375,667],tablet:[820,1180],split:[375,1024]};
    let [width,height]=dimensions[state.device]; if(state.landscape)[width,height]=[height,width];
    device.dataset.size=state.device==='split'?'tablet':state.device; device.dataset.landscape=String(state.landscape);
    const border=['tablet','split'].includes(state.device)?28:24;
    device.style.width=`${width+border}px`;device.style.height=`${height+border}px`;device.style.setProperty('--screen-h',`${height}px`);
    const outer=document.getElementById('device-stage'),box=document.getElementById('device-fit');
    const available=outer.clientWidth-10;const maxHeight=Math.max(570,Math.min(1000,window.innerHeight-185));
    const scale=Math.min(1,available/(width+border),maxHeight/(height+border));
    device.style.transform=`scale(${scale})`;box.style.width=`${(width+border)*scale}px`;box.style.height=`${(height+border)*scale}px`;
    document.querySelectorAll('[data-device]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.device===state.device)));
    document.getElementById('preview-caption').textContent=`${state.sheets[state.sheets.length-1]||state.view} · ${state.device==='split'?'iPad window':state.device==='tablet'?'iPad':state.device==='small'?'Small iPhone':'iPhone'} ${state.landscape?'landscape':'portrait'}`;
  }
  function render() {
    app.lang=locale(); app.dir=locale()==='ar'?'rtl':'ltr';
    main.innerHTML=state.view==='welcome'?welcome():camera(); renderSheet(); updateLook(); fit();
  }
  function preview(view) {
    state.sheets=[];state.suspension=null;state.recording='off';state.seconds=0;state.comparing=false;state.clipPlaying=false;
    state.view=view==='welcome'?'welcome':'camera';state.game=null;state.phase='idle';state.stage=1;state.coins=0;state.matched=0;state.misses=0;
    if(view==='play'){state.game=0;state.phase='running';state.lives=1;state.recordChoice=true;state.recording='recording';}
    else if(view==='games')state.sheets=['games'];
    else if(view==='records')state.sheets=['records'];
    else if(view==='language'){state.sheets=['language'];state.draftLanguage=state.language;}
    document.querySelectorAll('[data-preview]').forEach(button=>button.classList.toggle('selected',button.dataset.preview===view));render();
  }
  const actions = {
    close:closeSheet,'camera-permission':()=>openSheet('permission'),'allow-camera':()=>{state.view='camera';closeAll();},menu:()=>openSheet('menu'),
    games:()=>askSwitch('games'),language:()=>{if(state.recording!=='off'){toast('Stop recording before changing language.');return;}openSheet('language',true);},look:()=>openSheet('look',true),records:()=>openSheet('records',true),storage:()=>openSheet('storage',true),
    clips:()=>{if(state.clips.length){state.selectedClip=state.clips[0].id;state.clipPosition=0;openSheet('review');}else openSheet('records');},
    start:startSelected,primary,stop,'confirm-switch':confirmSwitch,'camera-only':()=>{state.sheets=[];resumeSuspended();askSwitch('camera');},
    'apply-language':()=>{state.language=state.draftLanguage;state.sheets=[];state.suspension=null;if(state.game!==null){state.phase='paused';state.stage=1;state.coins=0;state.matched=0;state.misses=0;state.lives=stage().lives;}render();},
    'play-clip':()=>{const clip=state.clips.find(c=>c.id===state.selectedClip);if(!clip)return;if(!state.clipPlaying&&state.clipPosition>=clip.seconds)state.clipPosition=0;state.clipPlaying=!state.clipPlaying;renderSheet();},'save-photos':()=>toast('Design preview — no video file was created or saved.'),share:()=>{state.clipPlaying=false;openSheet('share');},
    'delete-clip':()=>openSheet('delete'),'confirm-delete':()=>{state.clips=state.clips.filter(c=>c.id!==state.selectedClip);state.selectedClip=null;state.sheets=['records'];render();toast('Demo clip removed from this preview only.');},
    pro:()=>openSheet('pro',true),'demo-purchase':()=>toast('Purchase-screen concept — no payment processed.'),restore:()=>toast('Design preview — no App Store account accessed.'),privacy:()=>openSheet('privacy',true),compare:()=>{}
  };
  app.addEventListener('click',event=>{
    const button=event.target.closest('button,[data-action]');if(!button||button.disabled)return;
    if(button.dataset.action){actions[button.dataset.action]?.();return;}
    if(button.dataset.game!==undefined){state.pendingGame=Number(button.dataset.game);state.sheets=['brief'];render();return;}
    if(button.dataset.category){state.category=button.dataset.category;renderSheet();return;}
    if(button.dataset.clip){state.selectedClip=button.dataset.clip;state.clipPosition=0;state.clipPlaying=false;openSheet('review');return;}
    if(button.dataset.look){state.look=button.dataset.look;renderSheet();updateLook();return;}
    if(button.dataset.social){toast(`Design preview — no ${button.dataset.social} app opened or clip shared.`);return;}
  });
  app.addEventListener('change',event=>{
    if(event.target.id==='record-choice')state.recordChoice=event.target.checked;
    if(event.target.name==='preview-language'){state.draftLanguage=event.target.value;sheetLayer.querySelector('[data-action="apply-language"]').disabled=state.draftLanguage===state.language;}
  });
  app.addEventListener('input',event=>{
    if(event.target.id==='clip-seek'){const clip=state.clips.find(c=>c.id===state.selectedClip);const position=Number(event.target.value);if(clip&&Number.isFinite(position)){state.clipPosition=Math.max(0,Math.min(clip.seconds,position));state.clipPlaying=false;event.target.value=state.clipPosition;const counter=document.getElementById('clip-progress');if(counter)counter.textContent=`${time(state.clipPosition)} / ${time(clip.seconds)}`;const control=sheetLayer.querySelector('[data-action="play-clip"]');if(control){control.textContent='\u25b6';control.setAttribute('aria-label',text(state.clipPosition>=clip.seconds?'Replay':'Play recording'));}}}
    if(event.target.id==='look-intensity'){state.intensity=Number(event.target.value);document.getElementById('intensity-value').textContent=`${state.intensity}%`;updateLook();}
    if(event.target.id==='look-warmth'){state.warmth=Number(event.target.value);document.getElementById('warmth-value').textContent=state.warmth;updateLook();}
  });
  app.addEventListener('pointerdown',event=>{if(event.target.closest('#compare')){state.comparing=true;event.target.setPointerCapture?.(event.pointerId);updateLook();}});
  for(const name of ['pointerup','pointercancel','lostpointercapture'])app.addEventListener(name,()=>{if(state.comparing){state.comparing=false;updateLook();}});
  app.addEventListener('keydown',event=>{if(event.target.id==='compare'&&(event.key===' '||event.key==='Enter')){event.preventDefault();state.comparing=true;updateLook();}});
  app.addEventListener('keyup',event=>{if(event.target.id==='compare'){state.comparing=false;updateLook();}});
  document.addEventListener('keydown',event=>{
    if(!state.sheets.length)return;
    if(event.key==='Escape'){event.preventDefault();closeSheet();}
    if(event.key==='Tab'){const items=[...sheetLayer.querySelectorAll('button:not(:disabled),input:not(:disabled)')];const first=items[0],last=items[items.length-1];if(event.shiftKey&&document.activeElement===first){event.preventDefault();last?.focus();}else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first?.focus();}}
  });
  document.querySelectorAll('[data-preview]').forEach(button=>button.addEventListener('click',()=>preview(button.dataset.preview)));
  document.querySelectorAll('[data-device]').forEach(button=>button.addEventListener('click',()=>{state.device=button.dataset.device;fit();}));
  document.querySelectorAll('[data-simulate]').forEach(button=>button.addEventListener('click',()=>simulate(button.dataset.simulate)));
  document.getElementById('rotate').addEventListener('click',()=>{state.landscape=!state.landscape;fit();});
  document.getElementById('reset-preview').addEventListener('click',()=>{state.language='en';state.look='natural';state.intensity=55;state.warmth=0;state.category='all';preview('welcome');});
  document.querySelector('.studio-brand').addEventListener('click',event=>{event.preventDefault();preview('welcome');});
  window.addEventListener('resize',fit);
  let lastTick=performance.now();
  setInterval(()=>{
    const now=performance.now(),delta=Math.min(1,(now-lastTick)/1000);lastTick=now;
    if(state.phase==='countdown'&&!state.sheets.length){const left=Math.max(0,Math.ceil((state.countdownDeadline-now)/1000));if(left!==state.countdown){state.countdown=left;if(left===0)state.phase='running';render();}}
    if(state.recording==='recording'){state.seconds+=delta;const counter=document.getElementById('record-time');if(counter)counter.textContent=time(state.seconds);if(state.seconds>=120){recordTake();render();toast('Demo clip ready — the preview take reached two minutes.');}}
    if(state.clipPlaying&&state.sheets[state.sheets.length-1]==='review'){const clip=state.clips.find(c=>c.id===state.selectedClip);if(clip){state.clipPosition=Math.min(clip.seconds,state.clipPosition+delta);const counter=document.getElementById('clip-progress');if(counter)counter.textContent=`${time(state.clipPosition)} / ${time(clip.seconds)}`;const seek=document.getElementById('clip-seek');if(seek)seek.value=state.clipPosition;if(state.clipPosition>=clip.seconds){state.clipPlaying=false;renderSheet();}}}
  },200);
  window.FaceChaosDesign=Object.freeze({snapshot:()=>({view:state.view,sheet:state.sheets[state.sheets.length-1]||null,game:state.game,stage:state.stage,phase:state.phase,coins:state.coins,lives:state.lives,recording:state.recording,seconds:state.seconds,clipPosition:state.clipPosition,clipPlaying:state.clipPlaying,clips:state.clips.length,language:state.language,device:state.device,landscape:state.landscape}),preview,simulate});
  render();
})();
