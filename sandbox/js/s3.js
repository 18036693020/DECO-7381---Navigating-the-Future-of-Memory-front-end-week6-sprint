// js/s3.js — Hover 可翻转；点击后锁定在反面并选中；显示 Overlay（无漂浮动画版）
(function (global) {
  const Scene3 = {
    timers: [],
    cleanupFns: [],
    cfg: {
      baseDelay: 900,   // 背景先暗一下
      revealGap: 600    // 每张卡出场间隔
    },

    init() {
      const root = document.getElementById('scene3');
      if (!root) return;

      const cards = Array.from(root.querySelectorAll('.memory-card'));
      if (!cards.length) return;

      // 复位 & 背景变暗
      root.classList.remove('dimmed');
      cards.forEach((mc) => {
        mc.classList.remove('show', 'selected', 'flipped', 'locked');
        mc.style.animation = 'none';              // 明确禁止动画
        mc.style.transform = 'translateY(22px)';  // 入场位移
      });
      requestAnimationFrame(() => root.classList.add('dimmed'));

      // 依次淡入（只做 opacity/transform 的过渡，不再附加任何动画）
      cards.forEach((mc, i) => {
        const revealT = setTimeout(() => {
          mc.classList.add('show');               // 触发 CSS 里的过渡
          mc.style.animation = 'none';            // 再次确保无动画
        }, this.cfg.baseDelay + i * this.cfg.revealGap);
        this.timers.push(revealT);
      });

      // 点击：单选 + 翻转并锁定（保持反面）
      cards.forEach((mc) => {
        const onClick = (ev) => {
          ev.stopPropagation();
          if (mc.classList.contains('locked')) return;

          cards.forEach(c => {
            if (c !== mc) c.classList.remove('selected', 'flipped', 'locked');
          });

          mc.classList.add('selected', 'flipped', 'locked');

          // 显示 Overlay
          const ov  = document.getElementById('s3Overlay');
          const btn = document.getElementById('s3ReadyBtn');
          if (ov) {
            ov.classList.add('show');
            ov.setAttribute('aria-hidden', 'false');

            const onBtnClick = () => {
              ov.classList.remove('show');
              ov.setAttribute('aria-hidden', 'true');
              window.showScene?.(5);
              btn?.removeEventListener('click', onBtnClick);
            };
            btn?.addEventListener('click', onBtnClick);
            this.cleanupFns.push(() => btn?.removeEventListener('click', onBtnClick));
          }
        };

        mc.addEventListener('click', onClick);
        this.cleanupFns.push(() => mc.removeEventListener('click', onClick));
      });

      // 点击空白处（可选）：清除选中与 Overlay
      const onBlank = (e) => {
        if (!e.target.closest('.memory-card')) {
          cards.forEach(c => c.classList.remove('selected', 'flipped', 'locked'));
          const ov = document.getElementById('s3Overlay');
          ov?.classList.remove('show');
          ov?.setAttribute('aria-hidden', 'true');
        }
      };
      root.addEventListener('click', onBlank);
      this.cleanupFns.push(() => root.removeEventListener('click', onBlank));
    },

    destroy() {
      this.timers.forEach(clearTimeout);
      this.timers = [];
      (this.cleanupFns || []).forEach(fn => { try { fn(); } catch {} });
      this.cleanupFns = [];

      const root = document.getElementById('scene3');
      root?.classList.remove('dimmed');
      root?.querySelectorAll('.memory-card').forEach(mc => {
        mc.classList.remove('show', 'selected', 'flipped', 'locked');
        mc.style.animation = 'none';
        mc.style.transform = 'translateY(22px)';
      });

      const ov = document.getElementById('s3Overlay');
      ov?.classList.remove('show');
      ov?.setAttribute('aria-hidden', 'true');
    }
  };

  global.Scenes = global.Scenes || {};
  global.Scenes.scene3 = Scene3;
})(window);
