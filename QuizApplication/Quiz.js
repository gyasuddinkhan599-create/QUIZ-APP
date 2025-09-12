 // ========= Data =========
    const QUESTIONS = [
      {q:"What does HTML stand for?", a:["Hyper Text Markup Language","Home Tool Markup Language","Hyperlinks and Text Markup Language","None"], c:0, exp:"HTML stands for Hyper Text Markup Language."},
      {q:"Which tag creates a hyperlink?", a:["<link>","<a>","<href>","<hyper>"], c:1, exp:"Use <a href=...> for hyperlinks."},
      {q:"Which tag inserts a line break?", a:["<break>","<br>","<lb>","<nl>"], c:1, exp:"<br> inserts a line break."},
      {q:"Which HTML tag is used to display images?", a:["<picture>","<image>","<img>","<src>"], c:2, exp:"<img src=... alt=...> displays images."},
      {q:"Choose correct HTML for largest heading:", a:["<head>","<h6>","<heading>","<h1>"], c:3, exp:"<h1> is the largest heading."},
      {q:"What is the correct HTML for a checkbox?", a:["<input type='check'>","<check>","<input type='checkbox'>","<checkbox>"], c:2, exp:"Use input type='checkbox'."},
      {q:"Which HTML attribute specifies alternate text for an image?", a:["title","alt","src","longdesc"], c:1, exp:"The alt attribute provides alternative text."},
      {q:"How to create an email link?", a:["<a href='email'>","<a href='mailto:example@mail.com'>","<mail>","<email>"], c:1, exp:"Use the mailto: scheme."},
      {q:"Default font-size of <h1> in most browsers?", a:["3em","2em","2.17em","1.5em"], c:1, exp:"User-agent styles typically set h1 ≈ 2em."},
      {q:"Which HTML tag defines a table row?", a:["<td>","<row>","<th>","<tr>"], c:3, exp:"<tr> wraps each table row."},
      // CSS (5)
      {q:"Which property changes text color in CSS?", a:["text-color","color","font-color","background-color"], c:1, exp:"Use color to set text color."},
      {q:"Which CSS property controls text size?", a:["font-size","text-style","text-size","font-style"], c:0, exp:"font-size controls size."},
      {q:"Which CSS property changes background color?", a:["color","background","background-color","bgcolor"], c:2, exp:"background-color sets the background color."},
      {q:"Which is the correct CSS syntax?", a:["body:color=black;","{body;color:black;}","body {color: black;}","body = black;"], c:2, exp:"Selector { property: value; }"},
      {q:"Which property makes text bold in CSS?", a:["font-style:bold;","style:bold;","font-weight:bold;","weight:bold;"], c:2, exp:"font-weight: bold; makes text bold."},
      // JS (5)
      {q:"Which symbol starts a single-line comment in JavaScript?", a:["//","<!-- -->","**","/* */"], c:0, exp:"// is for single-line comments."},
      {q:"How do you show 'Hello World' in an alert box?", a:["alert('Hello World');","msg('Hello World');","alertBox('Hello World');","msgBox('Hello World');"], c:0, exp:"Use alert('...')."},
      {q:"Which operator assigns a value?", a:["=","==","===","<=>"], c:0, exp:"= is the assignment operator."},
      {q:"Which function converts string to integer?", a:["parseInt()","toInteger()","int()","stringToInt()"], c:0, exp:"parseInt('42', 10) converts to an integer."},
      {q:"How do you call a function named myFunction?", a:["call myFunction()","myFunction()","Call.myFunction()","execute myFunction"], c:1, exp:"Invoke by writing myFunction()."},
    ];

    // ========= State =========
    const app = document.getElementById('app');
    const panel = document.getElementById('panel');
    const bar = document.getElementById('progressBar');
    const tmr = document.getElementById('timer');
    const streakEl = document.getElementById('streak');
    const scoreEl = document.getElementById('score');
    const startEl = document.getElementById('start');
    const lbEl = document.getElementById('leaderboard');
    const statsEl = document.getElementById('stats');
    const toast = document.getElementById('toast');
    const confetti = document.getElementById('confetti');
    const sndCorrect = document.getElementById('snd-correct');
    const sndWrong = document.getElementById('snd-wrong');
    const muteBtn = document.getElementById('muteBtn');

    let USER = { name: '', xp: 0, best: 0, plays: 0 };
    let GAME = { idx: 0, order: [], score: 0, streak: 0, secs: 15, lock: false, answers: [] };
    let MUTED = JSON.parse(localStorage.getItem('muted')||'false');
    setMute(MUTED);

    // ========= Leaderboard / Stats =========
    function getLB(){ return JSON.parse(localStorage.getItem('leaderboard')||'[]'); }
    function setLB(list){ localStorage.setItem('leaderboard', JSON.stringify(list)); }
    function renderLB(){
      const lb = getLB();
      if(lb.length===0){ lbEl.innerHTML = '<li>No scores yet. Be the first! 🎉</li>'; return; }
      lbEl.innerHTML = lb.slice(0,10).map((e,i)=>`<li>${i+1}. ${e.name} — <b>${e.score}</b> / ${QUESTIONS.length} <span style="color:var(--muted);font-size:12px">(${new Date(e.at).toLocaleDateString()})</span></li>`).join('');
    }
    renderLB();

    function renderStats(){
      const saved = JSON.parse(localStorage.getItem('user:'+USER.name)||'null');
      const data = saved || USER;
      statsEl.innerHTML = `<div class="grid" style="grid-template-columns:repeat(2,1fr)">
        <div class="badge">⭐ Best: <b>${data.best||0}</b></div>
        <div class="badge">🕹️ Plays: <b>${data.plays||0}</b></div>
        <div class="badge">⚡ XP: <b>${data.xp||0}</b></div>
        <div class="badge">🔥 Longest Streak: <b>${data.longestStreak||0}</b></div>
      </div>`;
    }

    // ========= UI Helpers =========
    function showToast(text){
      toast.innerHTML = `<div class="msg">${text}</div>`;
      setTimeout(()=>toast.innerHTML='', 1400);
    }
    function popConfetti(count=40){
      for(let i=0;i<count;i++){
        const s = document.createElement('span');
        s.textContent = ['🎉','✨','🎊','💫','⭐'][Math.floor(Math.random()*5)];
        s.style.left = Math.random()*100+'%';
        s.style.animationDelay = (Math.random()*0.6)+'s';
        confetti.appendChild(s);
        setTimeout(()=>s.remove(), 2500);
      }
    }
    function setMute(v){ MUTED = v; localStorage.setItem('muted', JSON.stringify(MUTED)); muteBtn.setAttribute('aria-pressed', String(!MUTED)); muteBtn.textContent = MUTED? '🔇 Muted' : '🔊 Sound'; }

    // ========= Start / How =========
    document.getElementById('startBtn').addEventListener('click', start);
    document.getElementById('howBtn').addEventListener('click', ()=>{
      showToast('Answer quickly for bonus streaks!');
    });
    muteBtn.addEventListener('click', ()=> setMute(!MUTED));

    function start(){
      const name = document.getElementById('username').value.trim();
      if(!name){ showToast('Please enter your name'); return; }
      USER.name = name;
      USER = { ...(JSON.parse(localStorage.getItem('user:'+name)||'{}')), name };
      renderStats();
      GAME = { idx: 0, order: shuffle([...Array(QUESTIONS.length).keys()]), score: 0, streak: 0, secs: 15, lock:false, answers: [] };
      renderQuestion();
    }

    // ========= Quiz =========
    let tick; // interval id

    function renderQuestion(){
      clearInterval(tick);
      const qi = GAME.order[GAME.idx];
      const q = QUESTIONS[qi];
      GAME.secs = 15; GAME.lock=false;
      bar.style.width = `${(GAME.idx/QUESTIONS.length)*100}%`;
      tmr.innerHTML = `⏳ <b>${GAME.secs}s</b>`;
      streakEl.innerHTML = `🔥 Streak: <b>${GAME.streak}</b>`;
      scoreEl.innerHTML = `⭐ Score: <b>${GAME.score}</b>`;

      panel.innerHTML = `
        <div class="question" role="group" aria-labelledby="qtitle">
          <div class="q-head">
            <div class="q-title" id="qtitle">Q${GAME.idx+1}. ${escapeHTML(q.q)}</div>
            <div class="q-sub">Choose the best option</div>
            <img class="q-media" id="qimg" alt="Question image" />
          </div>
          <ul class="options" id="opts" role="listbox" aria-label="Options">
            ${q.a.map((text,i)=>`<li class="option">
              <label class="opt" data-i="${i}">
                <div class="key">${i+1}</div>
                <div>${escapeHTML(text)}</div>
                <input type="radio" name="opt" value="${i}" aria-label="Option ${i+1}">
              </label>
            </li>`).join('')}
          </ul>
        </div>
        <div class="controls">
          <div class="left">
            <button class="btn pill" id="fiftyBtn" title="Remove two wrong options">🧠 50/50</button>
            <button class="btn pill" id="skipBtn" title="Skip this question (no score)">⏭️ Skip</button>
          </div>
          <div class="right">
            <button class="btn" id="submitBtn">Submit</button>
          </div>
        </div>
        <div class="explain" id="explain"></div>
      `;

      // optional image support (if q.img)
      if(q.img){ const im = document.getElementById('qimg'); im.src = q.img; im.style.display='block'; }

      // timer
      tick = setInterval(()=>{
        GAME.secs--; tmr.innerHTML = `⏳ <b>${Math.max(GAME.secs,0)}s</b>`;
        if(GAME.secs <= 0){ clearInterval(tick); lockAndReveal(-1, q.c, q.exp); }
      },1000);

      // events
      document.getElementById('submitBtn').onclick = ()=>submit(q);
      document.getElementById('skipBtn').onclick = ()=>{ clearInterval(tick); lockAndReveal(-1, q.c, q.exp, true); };
      document.getElementById('fiftyBtn').onclick = ()=>fifty(q.c);

      // keyboard shortcuts
      onkeydown = (e)=>{
        if(GAME.lock && e.key==='Enter'){ next(); return; }
        const n = parseInt(e.key,10);
        if(n>=1 && n<=4){ const el = document.querySelector(`.opt[data-i="${n-1}"] input`); if(el){ el.checked = true; flashPick(n-1); } }
        if(e.key==='Enter' && !GAME.lock) submit(q);
      };

      // clicking options visual pick
      document.querySelectorAll('.opt').forEach(el=>{
        el.addEventListener('click', ()=>{
          el.querySelector('input').checked = true; flashPick(+el.dataset.i);
        });
      });
    }

    function flashPick(i){
      document.querySelectorAll('.opt').forEach(o=>o.style.transform='');
      const el = document.querySelector(`.opt[data-i="${i}"]`); if(el){ el.style.transform='scale(1.01)'; }
    }

    function submit(q){
      if(GAME.lock) return; // already checked
      const picked = document.querySelector('input[name="opt"]:checked');
      const choice = picked ? +picked.value : -1;
      clearInterval(tick);
      lockAndReveal(choice, q.c, q.exp);
    }

    function lockAndReveal(choice, correct, exp, skipped=false){
      GAME.lock = true;
      const opts = [...document.querySelectorAll('.opt')];
      opts.forEach((el,i)=>{
        el.classList.remove('correct','wrong');
        if(i===correct) el.classList.add('correct');
        if(choice===i && i!==correct) el.classList.add('wrong');
      });

      let gained = 0;
      if(choice===correct){
        // streak-based bonus: +1 base, +1 bonus after 3+
        GAME.streak++; gained = 1 + (GAME.streak>=3 ? 1 : 0);
        GAME.score += gained; if(!MUTED) sndCorrect.play().catch(()=>{});
        if(GAME.streak===3 || GAME.streak===5) showToast(`🔥 Streak ${GAME.streak}! +${gained}`);
      } else {
        if(!skipped) { if(!MUTED) sndWrong.play().catch(()=>{}); }
        GAME.streak = 0;
      }
      GAME.answers.push({ qi: GAME.order[GAME.idx], choice, correct, gained, exp });

      // update HUD
      streakEl.innerHTML = `🔥 Streak: <b>${GAME.streak}</b>`;
      scoreEl.innerHTML = `⭐ Score: <b>${GAME.score}</b>`;

      const ex = document.getElementById('explain');
      ex.style.display = 'block';
      ex.innerHTML = `<b>${choice===correct? '✅ Correct':'❌ '+(skipped?'Skipped':'Wrong')}</b> — ${escapeHTML(exp)}<br>
        <small style="color:var(--muted)">Press <b>Enter</b> for next</small>`;

      // change submit -> next
      const btn = document.getElementById('submitBtn');
      btn.textContent = GAME.idx===QUESTIONS.length-1 ? 'Finish' : 'Next';
      btn.onclick = next;
    }

    function next(){
      GAME.idx++;
      if(GAME.idx >= QUESTIONS.length) finish(); else renderQuestion();
    }

    function fifty(correct){
      const toHide = [];
      while(toHide.length<2){ const i = Math.floor(Math.random()*4); if(i!==correct && !toHide.includes(i)) toHide.push(i); }
      toHide.forEach(i=>{ const el = document.querySelector(`.opt[data-i="${i}"]`); if(el){ el.style.opacity=.4; el.style.pointerEvents='none'; el.querySelector('.key').textContent='×'; } });
      document.getElementById('fiftyBtn').disabled = true; document.getElementById('fiftyBtn').style.opacity=.6;
    }

    function finish(){
      onkeydown = null; clearInterval(tick);
      // compute badges
      const perfect = GAME.score >= QUESTIONS.length + Math.max(0, Math.floor((QUESTIONS.length-3)/3));
      const fast = GAME.answers.filter(a=>a.gained>1).length>=3;
      const longest = Math.max(0,...GAME.answers.map((a,i)=>{
        // recompute streaks
        return 0; // placeholder; we track streak live
      }));

      // update user stats
      const key = 'user:'+USER.name;
      const prev = JSON.parse(localStorage.getItem(key)||'{}');
      const newStats = {
        name: USER.name,
        plays: (prev.plays||0)+1,
        best: Math.max(prev.best||0, GAME.score),
        xp: (prev.xp||0) + GAME.score*10 + (GAME.streak>=3?20:0),
        longestStreak: Math.max(prev.longestStreak||0, GAME.streak||0)
      };
      localStorage.setItem(key, JSON.stringify(newStats));

      // leaderboard
      const lb = getLB();
      lb.push({ name: USER.name, score: GAME.score, at: Date.now() });
      lb.sort((a,b)=> b.score - a.score || a.at - b.at);
      setLB(lb.slice(0, 50)); // keep top 50 locally
      renderLB(); renderStats();

      // confetti for good rounds
      if(GAME.score >= Math.ceil(QUESTIONS.length*0.7)) popConfetti();

      bar.style.width = '100%';
      tmr.innerHTML = '⏳ Done';

      // review items
      const review = GAME.answers.map((a,i)=>{
        const qq = QUESTIONS[a.qi];
        const your = a.choice>=0 ? escapeHTML(qq.a[a.choice]) : '<i>—</i>';
        return `<div class="card" style="margin:6px 0">
          <div style="display:flex;justify-content:space-between;gap:10px"><b>Q${i+1}.</b>
            <span class="badge">${a.choice===a.correct?'✅ Correct':'❌ Wrong'}</span>
          </div>
          <div style="margin:6px 0">${escapeHTML(qq.q)}</div>
          <div style="font-size:13px;color:var(--muted)">Your answer: <b>${your}</b> • Correct: <b>${escapeHTML(qq.a[a.correct])}</b></div>
          <div style="margin-top:6px">💡 ${escapeHTML(a.exp)}</div>
        </div>`;
      }).join('');

      panel.innerHTML = `
        <div class="question" style="padding:20px">
          <h2 style="margin:0 0 6px">🎉 Well done, ${escapeHTML(USER.name)}!</h2>
          <p style="color:var(--muted);margin:0 0 10px">You scored <b>${GAME.score}</b> / ${QUESTIONS.length}</p>
          <div class="grid" style="margin:10px 0">
            <div class="badge">🔥 Streak: <b>${GAME.streak}</b></div>
            <div class="badge">⚡ XP Earned: <b>${GAME.score*10}</b></div>
            ${perfect?'<div class="badge">🏅 Perfect Round</div>':''}
            ${fast?'<div class="badge">⏩ Speedster</div>':''}
          </div>
          <div class="row" style="margin:10px 0">
            <button class="btn" id="againBtn">🔁 Play Again</button>
            <button class="btn" id="shareBtn">📣 Share Score</button>
            <button class="btn" id="reviewBtn">📘 Review Answers</button>
          </div>
        </div>
        <div id="review" style="display:none; padding:0 20px 20px">${review}</div>
      `;

      document.getElementById('againBtn').onclick = ()=>{ location.reload(); };
      document.getElementById('reviewBtn').onclick = ()=>{
        const r = document.getElementById('review');
        r.style.display = r.style.display==='none' ? 'block' : 'none';
      };
      document.getElementById('shareBtn').onclick = shareScore;
    }

    async function shareScore(){
      const text = `${USER.name} scored ${GAME.score}/${QUESTIONS.length} in Gyasuddin's Quiz! Try to beat me 🔥`;
      const url = location.href;
      if(navigator.share){ try { await navigator.share({ title: 'Quiz Score', text, url }); } catch(e){} }
      else {
        try { await navigator.clipboard.writeText(text + ' ' + url); showToast('Copied to clipboard!'); } catch(e){ showToast('Copy failed'); }
      }
    }

    function shuffle(arr){ for(let i=arr.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [arr[i],arr[j]]=[arr[j],arr[i]]; } return arr; }
    function escapeHTML(s){ return String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;','\'':'&#39;'}[c])); }

    // ========= Simple Analytics (local) =========
    const ANALYTICS_KEY = 'qa-events';
    function track(event, data={}){
      const list = JSON.parse(localStorage.getItem(ANALYTICS_KEY)||'[]');
      list.push({ t: Date.now(), event, ...data });
      localStorage.setItem(ANALYTICS_KEY, JSON.stringify(list.slice(-500)));
    }
    track('page_open');
