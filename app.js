const CAT_PHOTOS = Object.fromEntries(['波斯猫','布偶猫','暹罗猫','缅因猫','阿什拉猫','孟加拉豹猫','俄罗斯蓝猫'].map(breed=>[breed,CatArt.portrait(breed)]));
const CATS = Object.keys(CAT_PHOTOS);
const MESSAGES = ['它把尾巴绕到你手腕上了。', '它假装路过，其实一直在看你。', '今天的第一声呼噜，送给你。', '它叼来了一个不知道从哪儿找到的小玩具。'];
const START_BOARD = ['fish','fish','paw','yarn','fish','paw','paw','yarn','yarn'];
const baseState = { screen: 'home', cat: null, selectedBreed: '布偶猫', catName: '', affection: 18, energy: 72, coins: 30, day: 1, decor: 'soft', unlockedDecor: [], secondCat: false, secondChoice: '俄罗斯蓝猫', today: { touch: false, feed: false, play: false }, life: { found: false, bed: false, toy: false }, merge: { board: START_BOARD.slice(), selected: null, score: 0 } };
let state = loadState();
let deferredInstall = null;
let activeScene = null;
let soundEnabled = false;

function loadState() {
  try { const saved = JSON.parse(localStorage.getItem('after-work-cat-state')); return saved ? { ...structuredClone(baseState), ...saved, today: { ...baseState.today, ...(saved.today || {}) }, life: { ...baseState.life, ...(saved.life || {}) }, merge: { ...baseState.merge, ...(saved.merge || {}) } } : structuredClone(baseState); } catch { return structuredClone(baseState); }
}
function saveState() { localStorage.setItem('after-work-cat-state', JSON.stringify(state)); }
function escapeHtml(value) { return String(value).replace(/[&<>'"]/g, ch => ({ '&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;' }[ch])); }
function photo(breed = state.cat || '布偶猫') { return CAT_PHOTOS[breed] || CAT_PHOTOS['布偶猫']; }
function render() {
  activeScene?.destroy(); activeScene=null;
  document.querySelector('#app').innerHTML = state.cat ? renderShell() : renderAdoption(); bind();
  const canvas=document.querySelector('#cat-canvas');
  if(canvas){activeScene=CatArt.mount(canvas,{breed:state.cat||state.selectedBreed,decor:state.decor,second:state.secondCat?state.secondChoice:null,onInteract(mode){
    if(!state.cat)return;const key={pet:'touch',feed:'feed',play:'play'}[mode];
    if(key&&!state.today[key]){state.today[key]=true;state.affection=Math.min(100,state.affection+3);if(key==='feed')state.energy=Math.min(100,state.energy+12);saveState();updateCompanionUI();}
  }});activeScene.setSound(soundEnabled);}
}
function sceneMarkup(preview=false){return `<section class="anime-scene ${preview?'preview-scene':''}"><canvas id="cat-canvas" aria-label="互动猫咪：点击头部摸摸，选择逗猫后按住拖动羽毛" role="img"></canvas><div class="scene-weather">☀ <span>落日小客厅</span></div><span class="scene-live"><i></i> 在你身边</span><button class="sound-toggle" data-action="sound" aria-label="${soundEnabled?'关闭':'开启'}音效">${soundEnabled?'♫ 音效开':'♪ 音效关'}</button><div class="scene-name">${escapeHtml(state.catName||'等你取名字')}<small>${state.cat||state.selectedBreed} / 爱贴贴 · 小捣蛋</small></div></section><p id="scene-caption" class="scene-caption">${preview?'选一只猫，再给它一个名字。':'摸摸它的头，或选一个小互动。'}</p>`;}
function updateCompanionUI(){const count=Object.values(state.today).filter(Boolean).length;const tally=document.querySelector('#daily-tally');if(tally)tally.textContent=`${count}/3`;const fill=document.querySelector('#daily-fill');if(fill)fill.style.width=`${count/3*100}%`;document.querySelectorAll('.quick-card[data-action]').forEach(b=>{const key={touch:'touch',feed:'feed','play-cat':'play'}[b.dataset.action];b.classList.toggle('done',!!state.today[key]);});}
function renderAdoption() {
  const selected = state.selectedBreed || '布偶猫';
  return `<div class="onboarding page-pad"><p class="eyebrow">下班后，我和猫 / 遇见篇</p><h1>今天起，一起生活。</h1><p class="lede">有一只猫，想把呼噜声分你一半。</p>${sceneMarkup(true)}<div class="breed-grid">${CATS.map(breed => `<button class="breed-card ${breed === selected ? 'selected' : ''}" data-breed="${breed}" aria-pressed="${breed===selected}"><img src="${CAT_PHOTOS[breed]}" alt="${breed}"><span>${breed}</span></button>`).join('')}</div><label class="name-field">给它取个名字 <input id="cat-name" maxlength="8" placeholder="比如：糯米" value="${escapeHtml(state.catName)}"></label><button class="button button-primary full" data-action="adopt">带它回家 <span>→</span></button><p class="microcopy">首只猫咪免费领养 · 每天都有人等你回家</p></div>`;
}
function renderShell() {
  const screens = { home: renderHome, play: renderPlay, life: renderLife, merge: renderMerge, decor: renderDecor, second: renderSecond, album: renderAlbum };
  return `<div class="app-shell">${screens[state.screen] ? screens[state.screen]() : renderHome()}${renderNav()}</div>`;
}
function renderHome() {
  const completed = Object.values(state.today).filter(Boolean).length;
  return `<div class="home page-pad"><header class="topbar"><div><p class="eyebrow">第 ${state.day} 天 / ${greeting()}</p><h1>下班后，我和猫</h1></div><button class="avatar-button" data-screen="second" aria-label="猫咪伙伴">${state.secondCat?'双猫':'＋ 猫'}</button></header>${sceneMarkup()}<section class="quick-actions"><button data-action="touch" class="quick-card ${state.today.touch?'done':''}"><span class="quick-icon">♡</span><strong>摸摸它</strong><small>眯眼蹭蹭</small></button><button data-action="feed" class="quick-card ${state.today.feed?'done':''}"><span class="quick-icon">◒</span><strong>开饭啦</strong><small>低头吃饭</small></button><button data-action="play-cat" class="quick-card ${state.today.play?'done':''}"><span class="quick-icon">✧</span><strong>逗猫棒</strong><small>按住拖着玩</small></button></section><div class="room-tools"><button data-action="sleep">☾ 陪它打个盹</button><button data-screen="play">更多小游戏 →</button></div><section class="progress-card"><div><span>今天的小陪伴</span><strong><b id="daily-tally">${completed}/3</b> <em>一点点，也很幸福</em></strong></div><div class="progress"><i id="daily-fill" style="width:${completed/3*100}%"></i></div></section><p class="version-note">互动动画版 0.2 · 把今天慢下来</p></div>`;
}
function renderPlay() {
  return `<div class="page-pad inner-page"><header class="subhead"><button class="back-button" data-screen="home">‹</button><div><p class="eyebrow">按你的心情来</p><h2>今天玩点什么</h2></div></header><div class="play-intro"><img src="${photo()}" alt="猫咪看着你"><p>通勤、午休、下班后，都能陪它一会儿。想玩多久都可以。</p></div><div class="play-list"><button data-screen="home" data-action="touch" class="play-option sage"><div class="option-copy"><span class="option-kicker">陪伴 · 1 分钟</span><h3>陪猫玩一会儿</h3><p>摸摸、喂食、让它追羽毛</p><b>去陪它 →</b></div><span class="option-art">♡</span></button><button data-screen="life" class="play-option apricot"><div class="option-copy"><span class="option-kicker">生活 · 3 分钟</span><h3>生活小关卡</h3><p>找玩具、收猫窝、整理小家</p><b>去看看 →</b></div><span class="option-art">⌂</span></button><button data-screen="merge" class="play-option blue"><div class="option-copy"><span class="option-kicker">益智 · 5 分钟</span><h3>消除与合成</h3><p>消一消，合出可爱小物</p><b>玩一局 →</b></div><span class="option-art">✦</span></button></div></div>`;
}
function renderLife() {
  const items = [['found','找到藏起来的玩具','它的羽毛棒在沙发后面'],['bed','收好柔软的小窝','把小毯子抖一抖'],['toy','把玩具放回篮子','鱼鱼和毛线球都回家']];
  const done = items.filter(([key]) => state.life[key]).length;
  return `<div class="page-pad inner-page"><header class="subhead"><button class="back-button" data-screen="play">‹</button><div><p class="eyebrow">生活小关卡 · ${done}/3</p><h2>把小家收拾好</h2></div></header><div class="life-photo"><img src="assets/anime-room.webp" alt="动漫小家"><span>它在旁边认真监工</span></div><div class="checklist">${items.map(([key,title,desc]) => `<button class="check-item ${state.life[key] ? 'checked' : ''}" data-action="life" data-key="${key}"><span class="check-circle">${state.life[key] ? '✓' : ''}</span><span><strong>${title}</strong><small>${desc}</small></span><i>›</i></button>`).join('')}</div>${done === 3 ? `<div class="reward-banner"><span>✦</span><div><strong>小家变得软乎乎</strong><small>获得 10 枚小鱼干，猫咪的亲密 + 6</small></div></div>` : '<p class="microcopy">每完成一件，小家就更像你们的家。</p>'}</div>`;
}
function renderMerge() {
  const labels = { fish:'🐟', yarn:'🧶', paw:'🐾', bowl:'🥣' };
  return `<div class="page-pad inner-page"><header class="subhead"><button class="back-button" data-screen="play">‹</button><div><p class="eyebrow">消除与合成 · ${state.merge.score} 分</p><h2>合出一份小礼物</h2></div></header><p class="merge-help">先点一个，再点旁边相同的图案。合成后会变成猫咪喜欢的小物。</p><div class="merge-board">${state.merge.board.map((item,i) => `<button class="merge-tile ${state.merge.selected === i ? 'selected' : ''}" data-action="merge" data-index="${i}">${labels[item]}</button>`).join('')}</div><div class="merge-result"><span>今日礼物</span><strong>${state.merge.score > 0 ? '一团香香的毛线' : '还没有合成'}</strong><small>${state.merge.score > 0 ? '它已经叼走啦' : '猫咪在旁边等着'}</small></div><button class="button button-soft full" data-action="reset-merge">换一盘</button></div>`;
}
function renderDecor() {
  const items = [['soft','奶油软垫','免费体验','🧺'],['sunset','落日窗帘','¥ 6 体验价','🌇'],['holiday','节日小客厅','¥ 12 体验价','🎄']];
  return `<div class="page-pad inner-page"><header class="subhead"><button class="back-button" data-screen="home">‹</button><div><p class="eyebrow">小家 · 慢慢布置</p><h2>让它住得更舒服</h2></div></header>${sceneMarkup()}<div class="decor-list">${items.map(([key,title,price,emoji]) => `<button data-action="decor" data-key="${key}" class="decor-item ${state.decor === key ? 'active' : ''}"><span class="decor-emoji">${emoji}</span><span><strong>${title}</strong><small>${price}</small></span><i>${state.decor === key ? '使用中' : '体验'}</i></button>`).join('')}</div><p class="microcopy">付费装扮先做体验版，喜欢哪一套可以告诉我。</p></div>`;
}
function renderSecond() {
  if (state.secondCat) return `<div class="page-pad inner-page"><header class="subhead"><button class="back-button" data-screen="home">‹</button><div><p class="eyebrow">小家 · 双猫生活</p><h2>第二份热闹</h2></div></header>${sceneMarkup()}<div class="reward-banner"><span>♡</span><div><strong>${state.catName || '小猫'} + ${state.secondChoice}</strong><small>两只猫会各自发现小家的角落。</small></div></div><button data-screen="home" class="button button-primary full">回到小家</button></div>`;
  return `<div class="page-pad inner-page"><header class="subhead"><button class="back-button" data-screen="home">‹</button><div><p class="eyebrow">小家 · 可选解锁</p><h2>给小家添一位伙伴</h2></div></header><div class="second-hero"><img src="${CAT_PHOTOS['俄罗斯蓝猫']}" alt="俄罗斯蓝猫"><div><span class="pill">双猫生活预览</span><h3>第二只猫，第二份热闹</h3><p>看一段短广告，解锁第二个领养名额。</p></div></div><div class="choice-row">${['俄罗斯蓝猫','缅因猫','孟加拉豹猫'].map(breed => `<button class="mini-cat ${state.secondChoice === breed ? 'selected' : ''}" data-action="second-choice" data-breed="${breed}"><img src="${CAT_PHOTOS[breed]}" alt="${breed}"><span>${breed}</span></button>`).join('')}</div><button data-action="ad" class="button button-primary full">▶ 观看广告，解锁名额</button><button data-screen="home" class="button button-quiet full">先陪现在的它</button><p class="microcopy">这里是广告流程占位，实际投放前会接入广告平台。</p></div>`;
}
function renderAlbum() { return `<div class="page-pad inner-page"><header class="subhead"><button class="back-button" data-screen="home">‹</button><div><p class="eyebrow">相册 · 你们的日常</p><h2>它今天又做了什么</h2></div></header><div class="album-grid"><figure><img src="${photo()}" alt="猫咪照片"><figcaption>第一次叼袜子给你</figcaption></figure><figure><img src="${photo()}" alt="猫咪睡觉"><figcaption>陪你把晚风吹完</figcaption></figure></div><div class="empty-note">每天陪它一点点，这里会慢慢有更多故事。</div></div>`; }
function renderNav() { return `<nav class="bottom-nav"><button data-screen="home" class="${state.screen === 'home' ? 'active' : ''}"><span>⌂</span>小家</button><button data-screen="play" class="${['play','life','merge'].includes(state.screen) ? 'active' : ''}"><span>✦</span>玩耍</button><button data-screen="decor" class="${state.screen === 'decor' ? 'active' : ''}"><span>⌁</span>装扮</button><button data-screen="album" class="${state.screen === 'album' ? 'active' : ''}"><span>▧</span>相册</button></nav>`; }
function greeting() { const hour = new Date().getHours(); return hour < 12 ? '早上好' : hour < 18 ? '午休好' : '欢迎回来'; }
function bind() {
  document.querySelectorAll('[data-screen]').forEach(el => el.addEventListener('click', () => { state.screen = el.dataset.screen; saveState(); render(); window.scrollTo({top:0,behavior:'smooth'}); }));
  document.querySelectorAll('[data-breed]').forEach(el => el.addEventListener('click', () => { state.selectedBreed = el.dataset.breed; render(); }));
  const name = document.querySelector('#cat-name'); if (name) name.addEventListener('input', e => state.catName = e.target.value);
  document.querySelectorAll('[data-action]').forEach(el => el.addEventListener('click', () => action(el.dataset.action, el.dataset)));
}
function action(type, data) {
  if (type === 'adopt') { state.cat = state.selectedBreed || '布偶猫'; state.catName = (document.querySelector('#cat-name')?.value || '').trim() || '糯米'; state.screen='home'; state.day=1; saveState(); render(); toast(`欢迎${state.catName}回家。`); return; }
  if (['touch','feed','play-cat','sleep'].includes(type)) { if(!activeScene){state.screen='home';render();}activeScene?.trigger({touch:'pet',feed:'feed','play-cat':'play',sleep:'sleep'}[type]);return; }
  if (type === 'sound') { soundEnabled=!soundEnabled;activeScene?.setSound(soundEnabled);const button=document.querySelector('.sound-toggle');if(button){button.textContent=soundEnabled?'♫ 音效开':'♪ 音效关';button.setAttribute('aria-label',soundEnabled?'关闭音效':'开启音效');}return; }
  if (type === 'life') { if(state.life[data.key]){toast('这件小事已经完成啦。');return;}state.life[data.key] = true; state.affection = Math.min(100,state.affection+2); if (Object.values(state.life).every(Boolean)) { state.coins += 10; state.today.play=true; } saveState(); render(); toast('完成啦，它满意地甩了甩尾巴。'); return; }
  if (type === 'merge') { merge(Number(data.index)); return; }
  if (type === 'reset-merge') { state.merge.board = START_BOARD.slice(); state.merge.selected=null; saveState(); render(); return; }
  if (type === 'decor') { state.decor=data.key; saveState(); render(); toast(data.key === 'soft' ? '奶油软垫已铺好。' : '先试试看，喜欢再考虑购买。'); return; }
  if (type === 'second-choice') { state.secondChoice=data.breed; saveState(); render(); return; }
  if (type === 'ad') { runAd(); }
}
function merge(index) {
  const selected = state.merge.selected;
  if (selected === null) { state.merge.selected=index; render(); return; }
  const adjacent = Math.abs(index%3-selected%3)+Math.abs(Math.floor(index/3)-Math.floor(selected/3))===1;
  if (adjacent && state.merge.board[index] === state.merge.board[selected]) { state.merge.board[index] = 'bowl'; state.merge.board[selected] = 'paw'; state.merge.score += 10; state.affection += 3; state.today.play = true; toast('合成成功！猫咪获得一只小碗。'); }
  else toast('找相邻、相同的图案试试看。');
  state.merge.selected=null; saveState(); render();
}
function runAd() { const button=document.querySelector('[data-action="ad"]'); if (!button) return; let seconds=3; button.disabled=true; button.textContent=`广告播放中 ${seconds}s`; const timer=setInterval(()=>{ seconds--; button.textContent=seconds?`广告播放中 ${seconds}s`:'解锁中…'; if(seconds<=0){clearInterval(timer);state.secondCat=true;saveState();render();toast(`欢迎${state.secondChoice}来到小家。`);}},1000); }
function toast(message) { const el=document.querySelector('#toast'); if (!el) return; el.textContent=message; el.classList.add('show'); clearTimeout(window.__toast); window.__toast=setTimeout(()=>el.classList.remove('show'),2400); }
window.render_game_to_text = () => JSON.stringify({ screen:state.cat ? state.screen : 'adoption', cat:state.cat, selectedBreed:state.selectedBreed, catName:state.catName, affection:state.affection, energy:state.energy, day:state.day, secondCat:state.secondCat, today:state.today, life:state.life, mergeScore:state.merge.score,animation:activeScene?.snapshot()||null });
window.advanceTime = ms => { activeScene?.advance(ms); };
window.addEventListener('beforeinstallprompt', event => { event.preventDefault(); deferredInstall=event; document.querySelector('#install-tip').hidden=false; });
document.querySelector('#install-btn').addEventListener('click', async () => { if (deferredInstall) { deferredInstall.prompt(); await deferredInstall.userChoice; deferredInstall=null; } document.querySelector('#install-tip').hidden=true; });
document.querySelector('#install-close').addEventListener('click', () => document.querySelector('#install-tip').hidden=true);
if ('serviceWorker' in navigator) window.addEventListener('load', () => navigator.serviceWorker.register('./service-worker.js').catch(()=>{}));
if('serviceWorker' in navigator){const hadController=!!navigator.serviceWorker.controller;let refreshing=false;navigator.serviceWorker.addEventListener('controllerchange',()=>{if(hadController&&!refreshing){refreshing=true;window.location.reload();}});}
document.addEventListener('keydown',e=>{if(e.key==='f'&&!['INPUT','TEXTAREA'].includes(document.activeElement.tagName)){if(document.fullscreenElement)document.exitFullscreen?.();else document.querySelector('.anime-scene')?.requestFullscreen?.();}});
render();
