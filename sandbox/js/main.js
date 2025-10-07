// js/main.js
(function (global) {
  const sceneCount = 5;
  global.Scenes = global.Scenes || {};

  for (let i = 1; i <= sceneCount; i += 1) {
    const key = `scene${i}`;
    if (!global.Scenes[key]) {
      global.Scenes[key] = { init() {}, destroy() {} };
    }
  }

  let current = { destroy() {} };

  function showScene(n) {
    current.destroy?.();

    document.querySelectorAll('.scene').forEach((section) => {
      section.classList.remove('active');
    });

    const next = document.getElementById(`scene${n}`);
    if (next) next.classList.add('active');

    const mod = global.Scenes[`scene${n}`] || { init() {}, destroy() {} };
    current = mod;
    mod.init?.();
  }

  global.showScene = showScene;

  document.addEventListener('DOMContentLoaded', () => showScene(1));
})(window);
