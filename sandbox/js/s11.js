(function (global) {
  let onWaxClick;

  function init() {
    const root = document.getElementById('scene11');
    if (!root) return;

    // 找到羊皮紙與蠟封按鈕
    const parchment = root.querySelector('.parchment');
    const waxSeal = root.querySelector('#waxSeal') || root.querySelector('.wax-seal');
    if (!parchment || !waxSeal) return;

    // 準備 WebGL（若支援）
    if (global.S11WebGL?.isSupported()) {
      global.S11WebGL.init(root);
    }

    // 先清掉舊的綁定（保險）
    destroy();

    onWaxClick = () => {
      if (parchment.classList.contains('sealed') || parchment.classList.contains('tied')) return; // 避免重複觸發

      if (global.S11WebGL?.isSupported()) {
        // WebGL 路徑：使用捲動著色器
        global.S11WebGL.init(root); // 保險再 init 一次
        const ok = global.S11WebGL.play();
        if (ok === false) {
          // 若因任何原因未能啟動 WebGL，退回 CSS
          parchment.classList.add('sealed');
        }
      } else {
        // Fallback：純 CSS 動畫
        parchment.classList.add('sealed');
      }
    };

    waxSeal.addEventListener('click', onWaxClick);
  }

  function destroy() {
    const root = document.getElementById('scene11');
    const waxSeal = root?.querySelector('#waxSeal') || root?.querySelector('.wax-seal');
    if (waxSeal && onWaxClick) waxSeal.removeEventListener('click', onWaxClick);
    onWaxClick = null;

    // 釋放 WebGL 資源
    if (global.S11WebGL) {
      global.S11WebGL.destroy();
    }
  }

  global.Scenes = global.Scenes || {};
  global.Scenes.scene11 = { init, destroy };
})(window);
