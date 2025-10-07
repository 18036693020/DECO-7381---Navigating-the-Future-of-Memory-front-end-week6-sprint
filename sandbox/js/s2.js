// js/s2.js — Scene 2: 任意点击即跳转到 Scene 3（含移动端触摸）
(function (global) {
  let onAnyClick;
  let onAnyTouch;

  function init() {
    const root = document.getElementById('scene2');
    if (!root) return;

    // 触发一次打字机效果（如果有该元素）
    const tw = root.querySelector('.typewriter');
    if (tw) {
      tw.classList.remove('type-effect'); // 复位
      // 下一帧再加，确保动画能够从头开始
      requestAnimationFrame(() => tw.classList.add('type-effect'));
    }

    // 任意点击/触摸 → 跳转 Scene 3
    onAnyClick = () => {
      // 若有全局场景切换函数
      if (typeof window.showScene === 'function') {
        window.showScene(3);
      } else {
        // 兜底：直接显示 scene3（如果你没有统一的切换逻辑）
        const s2 = document.getElementById('scene2');
        const s3 = document.getElementById('scene3');
        if (s2) s2.classList.remove('active');
        if (s3) s3.classList.add('active');
        // 若定义了 Scene3.init 则调用
        try { window.Scenes?.scene3?.init?.(); } catch (_) {}
      }
    };

    onAnyTouch = (e) => {
      // 防止触摸也触发 click 的双触发，可视需要阻止默认
      e.preventDefault();
      onAnyClick();
    };

    // 监听整个 Scene2（而不是 document），避免影响其它场景
    root.addEventListener('click', onAnyClick);
    root.addEventListener('touchstart', onAnyTouch, { passive: false });
  }

  function destroy() {
    const root = document.getElementById('scene2');
    if (root) {
      if (onAnyClick) root.removeEventListener('click', onAnyClick);
      if (onAnyTouch) root.removeEventListener('touchstart', onAnyTouch, { passive: false });
    }
    onAnyClick = null;
    onAnyTouch = null;
  }

  global.Scenes = global.Scenes || {};
  global.Scenes.scene2 = { init, destroy };
})(window);
