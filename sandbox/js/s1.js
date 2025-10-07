// js/s1.js
(function (global) {
  let onEnter, onClick, toS3Timer;

  // 依你的 scene2.css 打字動畫時長微調（6 秒左右）
  const GREETING_ANIM_MS = 6200;

  function startFlow() {
    const input = document.getElementById('playerName');
    const name = (input?.value || '').trim();
    if (!name) {
      alert('Please enter your name to continue!');
      input?.focus();
      return;
    }

    // 進 Scene 2 並帶入名字
    global.showScene?.(2);
    const nameSpan = document.getElementById('playerNameDisplay');
    if (nameSpan) nameSpan.textContent = name;

    // 觸發打字動畫（如果有需要 class 觸發）
    const greetingText = document.getElementById('greetingText');
    if (greetingText) {
      greetingText.style.opacity = '1';
      greetingText.classList.add('type-effect');
    }

    // 等動畫跑完再進 Scene 3
    clearTimeout(toS3Timer);
    toS3Timer = setTimeout(() => global.showScene?.(3), GREETING_ANIM_MS);
  }

  function init() {
    const root = document.getElementById('scene1');
    if (!root) return;

    const input = document.getElementById('playerName');
    const btn   = root.querySelector('.btn') || root.querySelector('button');

    onEnter = (e) => {
      if (document.getElementById('scene1')?.classList.contains('active') && e.key === 'Enter') {
        e.preventDefault();
        startFlow();
      }
    };
    document.addEventListener('keydown', onEnter);

    onClick = () => startFlow();
    btn?.addEventListener('click', onClick);

    input?.focus();
  }

  function destroy() {
    document.removeEventListener('keydown', onEnter);
    const root = document.getElementById('scene1');
    (root?.querySelector('.btn') || root?.querySelector('button'))?.removeEventListener('click', onClick);
    clearTimeout(toS3Timer);
    onEnter = onClick = null;
  }

  global.Scenes = global.Scenes || {};
  global.Scenes.scene1 = { init, destroy };
})(window);
