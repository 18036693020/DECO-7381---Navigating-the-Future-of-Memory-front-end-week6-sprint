// js/s7.js
(function (global) {
  const CHAR_DELAY = 38;
  const LINE_BREAK_DELAY = 420;

  let typingTimers = [];
  let typingTarget = null;
  let fullText = '';

  function schedule(fn, delay) {
    const timer = setTimeout(fn, delay);
    typingTimers.push(timer);
    return timer;
  }

  function clearTimers() {
    typingTimers.forEach(clearTimeout);
    typingTimers = [];
  }

  function typeNext(index) {
    if (!typingTarget) return;

    typingTarget.textContent = fullText.slice(0, index + 1);

    if (index + 1 >= fullText.length) {
      if (document.getElementById('scene8')) {
        schedule(() => global.showScene?.(8), 1200);
      }
      return;
    }

    const delay = fullText[index] === '\n' ? LINE_BREAK_DELAY : CHAR_DELAY;
    schedule(() => typeNext(index + 1), delay);
  }

  const module = {
    init() {
      typingTarget = document.getElementById('typingText');
      if (!typingTarget) return;

      fullText = (typingTarget.dataset.text || typingTarget.textContent || '').trim();
      if (!fullText) return;

      typingTarget.textContent = '';
      clearTimers();

      schedule(() => typeNext(0), 360);
    },
    destroy() {
      clearTimers();
      if (typingTarget && fullText) {
        typingTarget.textContent = fullText;
      }
      typingTarget = null;
    },
  };

  global.Scenes = global.Scenes || {};
  global.Scenes.scene7 = module;
})(window);
