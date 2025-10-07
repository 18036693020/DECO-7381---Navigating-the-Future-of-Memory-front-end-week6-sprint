(function () {
  const cfg = {
    fadeAudioMs: 900,   // 聲音淡出時長
    darkenMs: 900,      // 畫面變暗時長（配合 CSS #vid transition）
    handoffDelayMs: 1200 // 轉場畫面顯示多久後跳轉
  };

  function qs(id){ return document.getElementById(id); }
  function setStatus(msg){ const s = qs('status'); if(s) s.textContent = msg || ''; }

  function ready(fn){
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', fn, { once: true });
    } else { fn(); }
  }

  ready(() => {
    const gate   = qs('gate');
    const btn    = qs('playBtn');
    const vid    = qs('vid');
    const handoff= qs('handoff');
    const skip   = qs('skipBtn');

    if (!gate || !btn || !vid || !handoff) {
      alert('Init error: missing required elements.');
      return;
    }

    const targetUrl = btn.dataset?.target || 'partA.html';

    // 影片結束 → 柔和進入 handoff → 跳轉
    vid.addEventListener('ended', () => beginHandoff(targetUrl));

    vid.addEventListener('canplay', () => setStatus(''));
    vid.addEventListener('error', () => {
      setStatus('⚠️ 無法載入影片：請確認 demo.mp4 路徑。');
      vid.setAttribute('controls','controls');
    });

    // 確認提示後開始
    btn.addEventListener('click', handleStart);

    // 鍵盤啟動
    btn.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); btn.click(); }
    });

    // Skip 直接跳
    if (skip) skip.addEventListener('click', () => location.href = targetUrl);

    async function handleStart(e){
      if (gate.style.display === 'none') return;
      e.preventDefault();
      setStatus('Starting…');

      // 關閉黑門
      gate.style.display = 'none';

      // 嘗試全螢幕
      await tryFullscreen(vid).catch(()=>{});

      // 播放
      try {
        await vid.play();
        setStatus('');
      } catch {
        vid.setAttribute('controls', 'controls');
        setStatus('🔈 按播放鍵開始影片（瀏覽器阻擋了自動播放）');
      }
    }

    async function beginHandoff(url){
      // 1) 音量淡出
      await fadeVolume(vid, cfg.fadeAudioMs);

      // 2) 畫面變暗（套用 CSS filter）
      vid.style.filter = 'brightness(0)';
      await wait(cfg.darkenMs);

      // 3) 顯示 handoff overlay
      handoff.classList.add('show');
      handoff.setAttribute('aria-hidden','false');

      // 4) 等待片刻 → 導向 Part A
      await wait(cfg.handoffDelayMs);
      location.href = url;
    }

    function wait(ms){ return new Promise(r => setTimeout(r, ms)); }

    async function fadeVolume(video, ms){
      const steps = 18;
      const dt = ms / steps;
      const start = video.volume;
      for (let i=1;i<=steps;i++){
        video.volume = Math.max(0, start * (1 - i/steps));
        await wait(dt);
      }
      // 靜音停止
      video.muted = true;
      try { video.pause(); } catch {}
    }

    function tryFullscreen(el){
      return new Promise(async (resolve,reject)=>{
        const reqFS = el.requestFullscreen || el.webkitRequestFullscreen || el.msRequestFullscreen;
        const iosFS = el.webkitEnterFullscreen;
        try {
          if (reqFS) { await reqFS.call(el); resolve(); }
          else if (iosFS) { iosFS.call(el); resolve(); }
          else { resolve(); }
        } catch (e){ reject(e); }
      });
    }

    // 初始提示
    setStatus('Ready');
  });
})();
