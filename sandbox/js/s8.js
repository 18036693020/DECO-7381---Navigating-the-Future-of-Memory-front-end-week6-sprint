// js/s8.js
(function (global) {
  let root;
  let taskBtn;
  let missionPopup;
  let missionCloseBtn;
  let missionAcknowledgeBtn;
  let yourTaskPopup;
  let yourTaskCloseBtn;
  let completeBtn;

  function showPopup(popup) {
    if (!popup) return;
    popup.classList.remove('hidden');
    popup.removeAttribute('aria-hidden');
    requestAnimationFrame(() => popup.classList.add('show-popup'));
  }

  function hidePopup(popup) {
    if (!popup) return;
    popup.classList.remove('show-popup');
    popup.setAttribute('aria-hidden', 'true');
    popup.classList.add('hidden');
  }

  function revealTaskButton() {
    taskBtn?.classList.remove('hidden');
    taskBtn?.removeAttribute('aria-hidden');
  }

  function concealTaskButton() {
    taskBtn?.classList.add('hidden');
    taskBtn?.setAttribute('aria-hidden', 'true');
  }

  function openMission() {
    concealTaskButton();
    hidePopup(yourTaskPopup);
    showPopup(missionPopup);
    missionAcknowledgeBtn?.focus();
  }

  function closeMission() {
    hidePopup(missionPopup);
    revealTaskButton();
    taskBtn?.focus();
  }

  function openYourTask() {
    hidePopup(missionPopup);
    showPopup(yourTaskPopup);
    completeBtn?.focus();
  }

  function closeYourTask() {
    hidePopup(yourTaskPopup);
    revealTaskButton();
    taskBtn?.focus();
  }

  function completeTask() {
    hidePopup(yourTaskPopup);
    revealTaskButton();
    global.showScene?.(10);
  }

  const module = {
    init() {
      root = document.getElementById('scene8');
      if (!root) return;

      taskBtn = document.getElementById('taskBtn');
      missionPopup = document.getElementById('missionPopup');
      yourTaskPopup = document.getElementById('yourTaskPopup');
      missionCloseBtn = root.querySelector('[data-action="close-mission"]');
      missionAcknowledgeBtn = root.querySelector('[data-action="acknowledge-mission"]');
      yourTaskCloseBtn = root.querySelector('[data-action="close-your-task"]');
      completeBtn = root.querySelector('[data-action="complete-task"]');

      hidePopup(missionPopup);
      hidePopup(yourTaskPopup);

      revealTaskButton();

      taskBtn?.addEventListener('click', openMission);
      missionCloseBtn?.addEventListener('click', closeMission);
      missionAcknowledgeBtn?.addEventListener('click', openYourTask);
      yourTaskCloseBtn?.addEventListener('click', closeYourTask);
      completeBtn?.addEventListener('click', completeTask);
    },
    destroy() {
      taskBtn?.removeEventListener('click', openMission);
      missionCloseBtn?.removeEventListener('click', closeMission);
      missionAcknowledgeBtn?.removeEventListener('click', openYourTask);
      yourTaskCloseBtn?.removeEventListener('click', closeYourTask);
      completeBtn?.removeEventListener('click', completeTask);

      hidePopup(missionPopup);
      hidePopup(yourTaskPopup);
      revealTaskButton();

      root = null;
      taskBtn = null;
      missionPopup = null;
      missionCloseBtn = null;
      missionAcknowledgeBtn = null;
      yourTaskPopup = null;
      yourTaskCloseBtn = null;
      completeBtn = null;
    },
  };

  global.Scenes = global.Scenes || {};
  global.Scenes.scene8 = module;
})(window);
