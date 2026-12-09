const CAT_PHOTOS = {
  '波斯猫': 'https://images.unsplash.com/photo-1573865526739-10659fec78a5?w=1200&q=85&auto=format&fit=crop',
  '布偶猫': 'https://images.unsplash.com/photo-1518791841217-8f162f1e1131?w=1200&q=85&auto=format&fit=crop',
  '暹罗猫': 'https://images.unsplash.com/photo-1519052537078-e6302a4968d4?w=1200&q=85&auto=format&fit=crop',
  '缅因猫': 'https://images.unsplash.com/photo-1513245543132-31f507417b26?w=1200&q=85&auto=format&fit=crop',
  '阿什拉猫': 'https://images.unsplash.com/photo-1533738363-b7f9aef128ce?w=1200&q=85&auto=format&fit=crop',
  '孟加拉豹猫': 'https://images.unsplash.com/photo-1543852786-1cf6624b9987?w=1200&q=85&auto=format&fit=crop',
  '俄罗斯蓝猫': 'https://images.unsplash.com/photo-1548802673-380ab8ebc7b7?w=1200&q=85&auto=format&fit=crop'
};
const CATS = Object.keys(CAT_PHOTOS);
const MESSAGES = ['它把尾巴绕到你手腕上了。', '它假装路过，其实一直在看你。', '今天的第一声呼噜，送给你。', '它叼来了一个不知道从哪儿找到的小玩具。'];
const START_BOARD = ['fish','fish','paw','yarn','fish','paw','paw','yarn','yarn'];
const baseState = { screen: 'home', cat: null, selectedBreed: '布偶猫', catName: '', affection: 18, energy: 72, coins: 30, day: 1, decor: 'soft', unlockedDecor: [], secondCat: false, secondChoice: '俄罗斯蓝猫', today: { touch: false, feed: false, play: false }, life: { found: false, bed: false, toy: false }, merge: { board: START_BOARD.slice(), selected: null, score: 0 } };
let state = loadState();
let deferredInstall = null;

function loadState() {
  try { const saved = JSON.parse(localStorage.getItem('after-work-cat-state')); return saved ? { ...structuredClone(baseState), ...saved, today: { ...baseState.today, ...(saved.today || {}) }, life: { ...baseState.life, ...(saved.life || {}) }, merge: { ...baseState.merge, ...(saved.merge || {}) } } : structuredClone(baseState); } catch { return structuredClone(baseState); }
}
function saveState() { localStorage.setItem('after-work-cat-state', JSON.stringify(state)); }
function escapeHtml(value) { return String(value).replace(/[&<>'"]/g, ch => ({ '&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;' }[ch])); }
function photo(breed = state.cat || '布偶猫') { return CAT_PHOTOS[breed] || CAT_PHOTOS['布偶猫']; }
function render() { document.querySelector('#app').innerHTML = state.cat ? renderShell() : renderAdoption(); bind(); }
function renderAdoption() {
  const selected = state.selectedBreed || '布偶猫';
  return `<div class="onboarding page-pad"><div class="brand-mark">☼</div><p class="eyebrow">下班后 · 一小会儿</p><h1>遇见你的第一只猫</h1><p class="lede">选一位，慢慢成为家人。它会记得你每次回来。</p><div class="adopt-hero"><img src="${photo(selected)}" alt="${selected}的真实猫照片"><div class="photo-shade"></div><div class="hero-caption"><span>今天也来陪它一会儿</span><strong>${selected}</strong></div></div><div class="breed-grid">${CATS.map(breed => `<button class="breed-card ${breed === selected ? 'selected' : ''}" data-breed="${breed}"><img src="${CAT_PHOTOS[breed]}" alt="${breed}"><span>${breed}</span></button>`).join('')}</div><label class="name-field">给它取个名字 <input id="cat-name" maxlength="8" placeholder="比如：糯米" value="${escapeHtml(state.catName)}"></label><button class="button button-primary full" data-action="adopt">就选它了 <span>→</span></button><p class="microcopy">首只猫咪免费领养 · 第二只猫以后可自愿解锁</p></div>`;
}
function renderShell() {
  const screens = { home: renderHome, play: renderPlay, life: renderLife, merge: renderMerge, decor: renderDecor, second: renderSecond, album: renderAlbum };
  return `<div class="app-shell">${screens[state.screen] ? screens[state.screen]() : renderHome()}${renderNav()}</div>`;
}
function renderHome() {
  const completed = Object.values(state.today).filter(Boolean).length;
  return `<div class="home page-pad"><header class="topbar"><div><p class="eyebrow">第 ${state.day} 天 · ${greeting()}</p><h1>下班啦，${escapeHtml(state.catName || '朋友')}</h1></div><button class="avatar-button" data-screen="second" aria-label="猫咪伙伴"><span>${state.secondCat ? '🐾🐾' : '🐾'}</span></button></header><section class="home-photo"><img src="${photo()}" alt="${state.cat}的真实猫照片"><div class="photo-gradient"></div><div class="cat-note"><span class="status-dot"></span>${state.secondCat ? '两只猫正在研究同一团毛线' : '它听见钥匙声，已经跑到门边'}</div><div class="cat-nameplate"><strong>${escapeHtml(state.catName || '小猫')}</strong><span>${state.cat} · 爱贴贴 / 小捣蛋</span></div></section><section class="quick-actions"><button data-action="touch" class="quick-card ${state.today.touch ? 'done' : ''}"><span class="quick-icon">♡</span><strong>摸摸它</strong><small>${state.today.touch ? '它在呼噜' : '靠近一点'}</small></button><button data-action="feed" class="quick-card ${state.today.feed ? 'done' : ''}"><span class="quick-icon">◒</span><strong>开饭啦</strong><small>${state.today.feed ? '碗空了' : '给它一点能量'}</small></button><button data-screen="play" class="quick-card ${state.today.play ? 'done' : ''}"><span class="quick-icon">✦</span><strong>逗猫玩</strong><small>${state.today.play ? '玩得很开心' : '选个小游戏'}</small></button></section><section class="progress-card"><div><span>今天陪伴进度</span><strong>${completed}/3 <em>${completed === 3 ? '今天很圆满' : '还差一点点'}</em></strong></div><div class="progress"><i style="width:${completed / 3 * 100}%"></i></div><button data-screen="play" class="text-button">今天玩点什么 <span>→</span></button></section><section class="tiny-story"><span class="story-emoji">☁</span><p>${MESSAGES[(state.affection + state.day) % MESSAGES.length]}</p><button data-screen="album" aria-label="打开相册">›</button></section></div>`;
}
function renderPlay() {
  return `<div class="page-pad inner-page"><header class="subhead"><button class="back-button" data-screen="home">‹</button><div><p class="eyebrow">按你的心情来</p><h2>今天玩点什么</h2></div></header><div class="play-intro"><img src="${photo()}" alt="猫咪看着你"><p>通勤、午休、下班后，都能陪它一会儿。想玩多久都可以。</p></div><div class="play-list"><button data-screen="home" data-action="touch" class="play-option sage"><div class="option-copy"><span class="option-kicker">陪伴 · 1 分钟</span><h3>陪猫玩一会儿</h3><p>摸摸、喂食、让它追羽毛</p><b>去陪它 →</b></div><span class="option-art">♡</span></button><button data-screen="life" class="play-option apricot"><div class="option-copy"><span class="option-kicker">生活 · 3 分钟</span><h3>生活小关卡</h3><p>找玩具、收猫窝、整理小家</p><b>去看看 →</b></div><span class="option-art">⌂</span></button><button data-screen="merge" class="play-option blue"><div class="option-copy"><span class="option-kicker">益智 · 5 分钟</span><h3>消除与合成</h3><p>消一消，合出可爱小物</p><b>玩一局 →</b></div><span class="option-art">✦</span></button></div></div>`;
}
function renderLife() {
  const items = [['found','找到藏起来的玩具','它的羽毛棒在沙发后面'],['bed','收好柔软的小窝','把小毯子抖一抖'],['toy','把玩具放回篮子','鱼鱼和毛线球都回家']];
  const done = items.filter(([key]) => state.life[key]).length;
  return `<div class="page-pad inner-page"><header class="subhead"><button class="back-button" data-screen="play">‹</button><div><p class="eyebrow">生活小关卡 · ${done}/3</p><h2>把小家收拾好</h2></div></header><div class="life-photo"><img src="https://images.unsplash.com/photo-1592194996308-7b43878e84a6?w=1200&q=85&auto=format&fit=crop" alt="猫咪在家里的活动场景"><span>它在旁边认真监工</span></div><div class="checklist">${items.map(([key,title,desc]) => `<button class="check-item ${state.life[key] ? 'checked' : ''}" data-action="life" data-key="${key}"><span class="check-circle">${state.life[key] ? '✓' : ''}</span><span><strong>${title}</strong><small>${desc}</small></span><i>›</i></button>`).join('')}</div>${done === 3 ? `<div class="reward-banner"><span>✦</span><div><strong>小家变得软乎乎</strong><small>获得 10 枚小鱼干，猫咪的亲密 + 6</small></div></div>` : '<p class="microcopy">每完成一件，小家就更像你们的家。</p>'}</div>`;
}
function renderMerge() {
  const labels = { fish:'🐟', yarn:'🧶', paw:'🐾', bowl:'🥣' };
  return `<div class="page-pad inner-page"><header class="subhead"><button class="back-button" data-screen="play">‹</button><div><p class="eyebrow">消除与合成 · ${state.merge.score} 分</p><h2>合出一份小礼物</h2></div></header><p class="merge-help">先点一个，再点旁边相同的图案。合成后会变成猫咪喜欢的小物。</p><div class="merge-board">${state.merge.board.map((item,i) => `<button class="merge-tile ${state.merge.selected === i ? 'selected' : ''}" data-action="merge" data-index="${i}">${labels[item]}</button>`).join('')}</div><div class="merge-result"><span>今日礼物</span><strong>${state.merge.score > 0 ? '一团香香的毛线' : '还没有合成'}</strong><small>${state.merge.score > 0 ? '它已经叼走啦' : '猫咪在旁边等着'}</small></div><button class="button button-soft full" data-action="reset-merge">换一盘</button></div>`;
}
function renderDecor() {
  const items = [['soft','奶油软垫','免费体验','🧺'],['sunset','落日窗帘','¥ 6 体验价','🌇'],['holiday','节日小客厅','¥ 12 体验价','🎄']];
  return `<div class="page-pad inner-page"><header class="subhead"><button class="back-button" data-screen="home">‹</button><div><p class="eyebrow">小家 · 慢慢布置</p><h2>让它住得更舒服</h2></div></header><div class="decor-preview ${state.decor}"><img src="${photo()}" alt="猫咪和小窝"><div class="decor-label">${state.decor === 'holiday' ? '节日小客厅' : state.decor === 'sunset' ? '落日窗帘' : '奶油软垫'}<small>当前体验中的小家</small></div></div><div class="decor-list">${items.map(([key,title,price,emoji]) => `<button data-action="decor" data-key="${key}" class="decor-item ${state.decor === key ? 'active' : ''}"><span class="decor-emoji">${emoji}</span><span><strong>${title}</strong><small>${price}</small></span><i>${state.decor === key ? '使用中' : '体验'}</i></button>`).join('')}</div><p class="microcopy">付费装扮先做体验版，喜欢哪一套可以告诉我。</p></div>`;
}
function renderSecond() {
  if (state.secondCat) return `<div class="page-pad inner-page"><header class="subhead"><button class="back-button" data-screen="home">‹</button><div><p class="eyebrow">小家 · 双猫生活</p><h2>第二份热闹</h2></div></header><div class="double-photo"><img src="${photo()}" alt="第一只猫"><img src="${CAT_PHOTOS[state.secondChoice]}" alt="第二只猫"><span>它们正在分享一团毛线</span></div><div class="reward-banner"><span>♡</span><div><strong>${state.catName || '小猫'} + ${state.secondChoice}</strong><small>两只猫会各自发现小家的角落。</small></div></div><button data-screen="home" class="button button-primary full">回到小家</button></div>`;
  return `<div class="page-pad inner-page"><header class="subhead"><button class="back-button" data-screen="home">‹</button><div><p class="eyebrow">小家 · 可选解锁</p><h2>给小家添一位伙伴</h2></div></header><div class="second-hero"><img src="${CAT_PHOTOS['俄罗斯蓝猫']}" alt="俄罗斯蓝猫"><div><span class="pill">双猫生活预览</span><h3>第二只猫，第二份热闹</h3><p>看一段短广告，解锁第二个领养名额。</p></div></div><div class="choice-row">${['俄罗斯蓝猫','缅因猫','孟加拉豹猫'].map(breed => `<button class="mini-cat ${state.secondChoice === breed ? 'selected' : ''}" data-action="second-choice" data-breed="${breed}"><img src="${CAT_PHOTOS[breed]}" alt="${breed}"><span>${breed}</span></button>`).join('')}</div><button data-action="ad" class="button button-primary full">▶ 观看广告，解锁名额</button><button data-screen="home" class="button button-quiet full">先陪现在的它</button><p class="microcopy">这里是广告流程占位，实际投放前会接入广告平台。</p></div>`;
}
function renderAlbum() { return `<div class="page-pad inner-page"><header class="subhead"><button class="back-button" data-screen="home">‹</button><div><p class="eyebrow">相册 · 你们的日常</p><h2>它今天又做了什么</h2></div></header><div class="album-grid"><figure><img src="${photo()}" alt="猫咪照片"><figcaption>第一次叼袜子给你</figcaption></figure><figure><img src="https://images.unsplash.com/photo-1495360010541-f48722b34f7d?w=900&q=85&auto=format&fit=crop" alt="猫咪睡觉"><figcaption>陪你把晚风吹完</figcaption></figure></div><div class="empty-note">每天陪它一点点，这里会慢慢有更多故事。</div></div>`; }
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
  if (type === 'touch') { state.affection += 3; state.today.touch = true; saveState(); render(); toast(MESSAGES[state.affection % MESSAGES.length]); return; }
  if (type === 'feed') { state.energy = Math.min(100,state.energy+12); state.affection += 2; state.today.feed = true; saveState(); render(); toast('它吃饱后，在你脚边坐下了。'); return; }
  if (type === 'life') { state.life[data.key] = true; state.affection += 2; if (Object.values(state.life).every(Boolean)) { state.coins += 10; state.today.play=true; } saveState(); render(); toast(state.life[data.key] ? '完成啦，它满意地甩了甩尾巴。' : ''); return; }
  if (type === 'merge') { merge(Number(data.index)); return; }
  if (type === 'reset-merge') { state.merge.board = START_BOARD.slice(); state.merge.selected=null; saveState(); render(); return; }
  if (type === 'decor') { state.decor=data.key; saveState(); render(); toast(data.key === 'soft' ? '奶油软垫已铺好。' : '先试试看，喜欢再考虑购买。'); return; }
  if (type === 'second-choice') { state.secondChoice=data.breed; saveState(); render(); return; }
  if (type === 'ad') { runAd(); }
}
function merge(index) {
  const selected = state.merge.selected;
  if (selected === null) { state.merge.selected=index; render(); return; }
  const adjacent = [index-1,index+1,index-3,index+3].includes(selected) && index >= 0 && index < 9;
  if (adjacent && state.merge.board[index] === state.merge.board[selected]) { state.merge.board[index] = 'bowl'; state.merge.board[selected] = 'paw'; state.merge.score += 10; state.affection += 3; state.today.play = true; toast('合成成功！猫咪获得一只小碗。'); }
  else toast('找相邻、相同的图案试试看。');
  state.merge.selected=null; saveState(); render();
}
function runAd() { const button=document.querySelector('[data-action="ad"]'); if (!button) return; let seconds=3; button.disabled=true; button.textContent=`广告播放中 ${seconds}s`; const timer=setInterval(()=>{ seconds--; button.textContent=seconds?`广告播放中 ${seconds}s`:'解锁中…'; if(seconds<=0){clearInterval(timer);state.secondCat=true;saveState();render();toast(`欢迎${state.secondChoice}来到小家。`);}},1000); }
function toast(message) { const el=document.querySelector('#toast'); if (!el) return; el.textContent=message; el.classList.add('show'); clearTimeout(window.__toast); window.__toast=setTimeout(()=>el.classList.remove('show'),2400); }
window.render_game_to_text = () => JSON.stringify({ screen:state.cat ? state.screen : 'adoption', cat:state.cat, selectedBreed:state.selectedBreed, catName:state.catName, affection:state.affection, energy:state.energy, day:state.day, secondCat:state.secondCat, today:state.today, life:state.life, mergeScore:state.merge.score });
window.advanceTime = ms => { if (ms > 0) render(); };
window.addEventListener('beforeinstallprompt', event => { event.preventDefault(); deferredInstall=event; document.querySelector('#install-tip').hidden=false; });
document.querySelector('#install-btn').addEventListener('click', async () => { if (deferredInstall) { deferredInstall.prompt(); await deferredInstall.userChoice; deferredInstall=null; } document.querySelector('#install-tip').hidden=true; });
document.querySelector('#install-close').addEventListener('click', () => document.querySelector('#install-tip').hidden=true);
if ('serviceWorker' in navigator) window.addEventListener('load', () => navigator.serviceWorker.register('./service-worker.js').catch(()=>{}));
render();
