(function (global) {
  const SceneE2 = {
    init(next) {
      const root = document.getElementById('sceneE2');
      root.classList.add('active');
      const lines = root.querySelectorAll('.line');

      lines.forEach((line, i) => {
        setTimeout(() => line.classList.add('show'), i * 1200);
      });

      setTimeout(() => {
        root.classList.remove('active');
        next && next();
      }, lines.length * 1200 + 1500);
    }
  };
  global.Scenes = global.Scenes || {};
  global.Scenes.sceneE2 = SceneE2;
})(window);
