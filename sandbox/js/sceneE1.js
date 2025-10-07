(function (global) {
  const SceneE1 = {
    init(next) {
      const root = document.getElementById('sceneE1');
      root.classList.add('active');
      const text = document.getElementById('storyText');

      const segments = [
        "The Client: The Wounded Soldier",
        "He came to you seeking peace...",
        "You adjusted the memory...",
        "Now the story is complete."
      ];

      let i = 0;
      const timer = setInterval(() => {
        if (i >= segments.length) {
          clearInterval(timer);
          setTimeout(() => {
            root.classList.remove('active');
            next && next();
          }, 1000);
        } else {
          const p = document.createElement('p');
          p.textContent = segments[i++];
          text.appendChild(p);
        }
      }, 1500);
    }
  };
  global.Scenes = global.Scenes || {};
  global.Scenes.sceneE1 = SceneE1;
})(window);
