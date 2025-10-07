// js/main-partB.js
(function (global) {
  const registry = (global.Scenes = global.Scenes || {});
  const noopModule = { init() {}, destroy() {} };

  let sceneElements = [];
  let currentId = null;
  let initialized = false;

  function ensureSceneRegistry() {
    if (initialized) return;

    sceneElements = Array.from(document.querySelectorAll('.scene[id^="scene"]'));
    sceneElements.forEach((el) => {
      if (!registry[el.id]) {
        registry[el.id] = noopModule;
      }
      if (!el.classList.contains('active')) {
        el.setAttribute('aria-hidden', 'true');
      }
    });

    initialized = true;
  }

  function activateScene(nextId) {
    if (!nextId) return;

    if (currentId === nextId) return;

    if (currentId && registry[currentId]) {
      registry[currentId].destroy?.();
    }

    sceneElements.forEach((el) => {
      const isTarget = el.id === nextId;
      el.classList.toggle('active', isTarget);
      if (isTarget) {
        el.removeAttribute('aria-hidden');
      } else {
        el.setAttribute('aria-hidden', 'true');
      }
    });

    (registry[nextId] || noopModule).init?.();
    currentId = nextId;
  }

  function resolveSceneId(target) {
    if (typeof target === 'string') {
      return target.startsWith('scene') ? target : `scene${target}`;
    }
    if (typeof target === 'number') {
      return `scene${target}`;
    }
    return null;
  }

  function showScene(target) {
    ensureSceneRegistry();

    const nextId = resolveSceneId(target);
    if (!nextId) return;

    const nextEl = document.getElementById(nextId);
    if (!nextEl) return;

    if (!registry[nextId]) {
      registry[nextId] = noopModule;
    }

    activateScene(nextId);
  }

  global.showScene = showScene;

  document.addEventListener('DOMContentLoaded', () => {
    ensureSceneRegistry();

    const firstActive = sceneElements.find((el) => el.classList.contains('active'));
    const firstScene = firstActive?.id || sceneElements[0]?.id;

    if (firstScene) {
      activateScene(firstScene);
    }
  });
})(window);
