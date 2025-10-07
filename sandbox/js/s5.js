// js/s5.js
(function (global) {
  let timer;

  function init() {
    const root = document.getElementById('scene5');
    if (!root) return;

    // 关键：仅在初始化时显示本场景
    root.classList.add('active');

    clearTimeout(timer);
    timer = setTimeout(() => {
      const target = new URL('partB.html', window.location.href);
      window.location.assign(target.href);
    }, 2000);
  }

  function destroy() {
    const root = document.getElementById('scene5');
    if (root) root.classList.remove('active');

    clearTimeout(timer);
    timer = null;
  }

  global.Scenes = global.Scenes || {};
  global.Scenes.scene5 = { init, destroy };
})(window);
