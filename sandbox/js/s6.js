// js/s6.js
(function (global) {
  let beginBtn;
  let exitBtn;

  function handleBegin() {
    global.showScene?.(7);
  }

  function handleExit() {
    alert('Exit pressed!');
  }

  const module = {
    init() {
      const root = document.getElementById('scene6');
      if (!root) return;

      beginBtn = document.getElementById('beginSessionBtn');
      exitBtn = root.querySelector('.exit-btn');

      beginBtn?.addEventListener('click', handleBegin);
      exitBtn?.addEventListener('click', handleExit);

      beginBtn?.focus();
    },
    destroy() {
      beginBtn?.removeEventListener('click', handleBegin);
      exitBtn?.removeEventListener('click', handleExit);
      beginBtn = exitBtn = null;
    },
  };

  global.Scenes = global.Scenes || {};
  global.Scenes.scene6 = module;
})(window);
