import { PROJECTS, SKILLS } from '../data/portfolioData.js';

/**
 * Manages all HUD controls and floating UI overlays outside the `<dialog>`:
 * - Top Navbar: 3 Locker buttons (`Skills`, `About Me`, `Projects`), `Cupboard`, `Light/Dark Glass`
 * - Bottom Dock: `Room View`, `Open Cupboard`, `Walk Avatar`, `Dev Desk`, `Pause Motion`
 * - Collapsible Room Quests tracker (`0 / 4 Completed`)
 * - Contextual Open-Locker Quick-Pick bar (appears when a locker is focused)
 * - Quick Emotes (`Wave`, `Jump`, `Dance`) & On-screen Walk D-Pad
 * - 3D-tracked Speech Bubble, Hover Pill, and `[E]` Proximity Prompt
 */
export function createHudController({ getScene, dialogManager }) {
  const speechBubble = document.getElementById('avatar-speech');
  const speechText = document.getElementById('avatar-speech-text');
  const visitorGreeting = document.getElementById('visitor-greeting');
  const hoverPill = document.getElementById('hover-pill');
  const hoverLabel = document.getElementById('hover-label');
  const hoverHint = document.getElementById('hover-hint');
  const proximityPrompt = document.getElementById('proximity-prompt');
  const proximityText = document.getElementById('proximity-text');
  const walkControls = document.getElementById('walk-controls');
  const lockerQuickBar = document.getElementById('locker-quick-bar');
  const liveAnnouncer = document.getElementById('live-announcer');

  const cupboardToggleBtn = document.getElementById('btn-cupboard-toggle');
  const nightToggleBtn = document.getElementById('btn-night-toggle');
  const motionToggleBtn = document.getElementById('btn-motion-toggle');
  const navResumeBtn = document.getElementById('btn-nav-resume');
  const navContactBtn = document.getElementById('btn-nav-contact');
  const modeButtons = document.querySelectorAll('[data-mode]');
  const lockerNavButtons = document.querySelectorAll('[data-locker]');

  const questCollapseBtn = document.getElementById('btn-quest-collapse');
  const questBody = document.getElementById('quest-body');
  const questProgressText = document.getElementById('quest-progress-text');
  const questBarFill = document.getElementById('quest-bar-fill');
  const questItems = document.querySelectorAll('.quest-item');

  const completedQuests = new Set();
  let lastQuickLocker = null;

  function announce(message) {
    if (!liveAnnouncer) return;
    liveAnnouncer.textContent = '';
    requestAnimationFrame(() => {
      liveAnnouncer.textContent = message;
    });
  }

  function recordQuest(key) {
    if (!key || completedQuests.has(key)) return;
    completedQuests.add(key);

    questItems.forEach((btn) => {
      const done = completedQuests.has(btn.dataset.quest);
      btn.classList.toggle('is-done', done);
      const check = btn.querySelector('.quest-check');
      if (check) check.textContent = done ? '✓' : '○';
    });

    const count = completedQuests.size;
    if (questProgressText) {
      questProgressText.textContent = count === 4 ? '4 / 4 All Quests Done!' : `${count} / 4 Completed`;
    }
    if (questBarFill) {
      questBarFill.style.width = `${Math.round((count / 4) * 100)}%`;
    }
    if (count === 4) {
      getScene()?.dance('All 4 Room Quests Complete! You are a Master Explorer!');
      announce('All 4 room quests completed!');
    }
  }

  function renderLockerQuickBar(state) {
    if (!lockerQuickBar) return;
    const active = state.mode === 'cupboard' ? state.activeLocker : null;
    if (!active || !state.lockers?.[active]) {
      lockerQuickBar.hidden = true;
      lastQuickLocker = null;
      return;
    }
    if (lastQuickLocker === active) {
      lockerQuickBar.hidden = false;
      return;
    }
    lastQuickLocker = active;

    let buttonsHtml = '';
    if (active === 'skills') {
      buttonsHtml = SKILLS.map(
        (s, i) =>
          `<button type="button" class="dock-chip" data-quick-kind="skill" data-quick-idx="${i}">
            <span class="chip-dot" style="--dot:${s.color}"></span>${s.title}
          </button>`
      ).join('');
    } else if (active === 'projects') {
      buttonsHtml = PROJECTS.map(
        (p, i) =>
          `<button type="button" class="dock-chip" data-quick-kind="project" data-quick-idx="${i}">
            <span class="chip-dot" style="--dot:${p.color}"></span>${p.shortLabel}
          </button>`
      ).join('');
    } else if (active === 'about') {
      buttonsHtml = `
        <button type="button" class="dock-chip" data-quick-kind="about">
          <span class="chip-dot" style="--dot:#8b5cf6"></span>About &amp; Avatar
        </button>
        <button type="button" class="dock-chip" data-quick-kind="resume">
          <span class="chip-dot" style="--dot:#eab308"></span>Shubham_Resume.pdf
        </button>
        <button type="button" class="dock-chip" data-quick-kind="contact">
          <span class="chip-dot" style="--dot:#ec4899"></span>Contact &amp; Links
        </button>
      `;
    }

    lockerQuickBar.innerHTML = buttonsHtml;
    lockerQuickBar.hidden = false;

    lockerQuickBar.querySelectorAll('[data-quick-kind]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const kind = btn.dataset.quickKind;
        const idx = Number(btn.dataset.quickIdx || 0);
        if (kind === 'skill') dialogManager.open({ kind: 'skill', payload: SKILLS[idx] });
        else if (kind === 'project') dialogManager.open({ kind: 'project', payload: PROJECTS[idx] });
        else dialogManager.open({ kind });
      });
    });
  }

  function syncHudState(state) {
    modeButtons.forEach((btn) => {
      const active = btn.dataset.mode === state.mode;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', String(active));
    });

    lockerNavButtons.forEach((btn) => {
      const key = btn.dataset.locker;
      const active = state.activeLocker === key && Boolean(state.lockers?.[key]);
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', String(active));
    });

    if (cupboardToggleBtn) {
      cupboardToggleBtn.textContent = state.cupboardOpen ? 'Cupboard: Open' : 'Cupboard: Closed';
      cupboardToggleBtn.setAttribute('aria-pressed', String(state.cupboardOpen));
    }

    if (nightToggleBtn) {
      nightToggleBtn.textContent = state.nightMode ? '🌙 Dark Glass' : '☀️ Light Glass';
      nightToggleBtn.setAttribute('aria-pressed', String(state.nightMode));
    }
    document.documentElement.dataset.theme = state.nightMode ? 'dark' : 'light';

    if (motionToggleBtn) {
      const paused = state.motionPaused || state.reducedMotion;
      motionToggleBtn.textContent = paused ? 'Resume Motion' : 'Pause Motion';
    }

    if (walkControls) walkControls.hidden = state.mode !== 'walk';

    if (visitorGreeting) {
      visitorGreeting.textContent = state.visitorName
        ? `Welcome, ${state.visitorName}! • Shubham's 3D Room`
        : 'SWE • Full-Stack • DevOps';
    }

    renderLockerQuickBar(state);
  }

  function bindEvents() {
    // Top 3 Locker Buttons (Skills | About Me | Projects) + 1-Click Resume & Contact
    lockerNavButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        getScene()?.focusLocker(btn.dataset.locker);
        announce(`Opened ${btn.textContent.trim()} locker in 3D cupboard`);
      });
    });

    navResumeBtn?.addEventListener('click', () => {
      dialogManager.open({ kind: 'resume' });
      announce('Opened Shubham Patel Resume PDF viewer');
    });

    navContactBtn?.addEventListener('click', () => {
      dialogManager.open({ kind: 'contact' });
      announce('Opened Contact and social links');
    });

    // Bottom Mode Buttons (Room View | Open Cupboard | Walk Avatar | Dev Desk)
    modeButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        getScene()?.setMode(btn.dataset.mode);
        announce(`Switched to ${btn.textContent.trim()}`);
      });
    });

    // Top Utility Buttons & Pause Motion
    cupboardToggleBtn?.addEventListener('click', () => {
      const scene = getScene();
      scene?.toggleCupboard();
      announce(scene?.getState().cupboardOpen ? 'Portfolio cupboard opened' : 'Portfolio cupboard closed');
    });

    nightToggleBtn?.addEventListener('click', () => {
      const scene = getScene();
      scene?.toggleNightMode();
      announce(scene?.getState().nightMode ? 'Switched to Dark Glass mode' : 'Switched to Light Glass mode');
    });

    motionToggleBtn?.addEventListener('click', () => {
      const scene = getScene();
      const next = !scene?.getState().motionPaused;
      scene?.setMotionPaused(next);
      announce(next ? 'Ambient 3D motion paused' : 'Ambient 3D motion resumed');
    });

    proximityPrompt?.addEventListener('click', () => getScene()?.triggerClosestProximity());

    // Quest Tracker Collapse & Shortcut Clicks
    questCollapseBtn?.addEventListener('click', () => {
      if (!questBody) return;
      const expanded = questCollapseBtn.getAttribute('aria-expanded') === 'true';
      questCollapseBtn.setAttribute('aria-expanded', String(!expanded));
      questCollapseBtn.setAttribute('aria-label', expanded ? 'Expand room quests' : 'Collapse room quests');
      questCollapseBtn.textContent = expanded ? '▸' : '▾';
      questBody.hidden = expanded;
    });

    questItems.forEach((btn) => {
      btn.addEventListener('click', () => {
        const q = btn.dataset.quest;
        const scene = getScene();
        if (q === 'cupboard') scene?.setMode('cupboard');
        else if (q === 'project') scene?.focusLocker('projects');
        else if (q === 'walk') scene?.setMode('walk');
        else if (q === 'about') scene?.focusLocker('about');
      });
    });

    // Quick Emotes
    document.getElementById('btn-quick-wave')?.addEventListener('click', () => {
      getScene()?.wave('Hey there! Welcome to my 3D portfolio bedroom!');
    });
    document.getElementById('btn-quick-jump')?.addEventListener('click', () => getScene()?.jump());
    document.getElementById('btn-quick-dance')?.addEventListener('click', () => getScene()?.dance('/e dance!'));

    // Walk Mode On-Screen D-Pad
    document.querySelectorAll('.dpad-btn').forEach((btn) => {
      const [mx, mz] = (btn.dataset.move || '0,0').split(',').map(Number);
      const startMove = (e) => {
        e.preventDefault();
        getScene()?.setVirtualMove(mx, mz);
      };
      const stopMove = () => getScene()?.setVirtualMove(0, 0);
      btn.addEventListener('pointerdown', startMove);
      btn.addEventListener('pointerup', stopMove);
      btn.addEventListener('pointerleave', stopMove);
      btn.addEventListener('pointercancel', stopMove);
    });

    document.getElementById('btn-jump')?.addEventListener('click', () => getScene()?.jump());
    document.getElementById('btn-dance')?.addEventListener('click', () => getScene()?.dance('/e dance!'));
  }

  return {
    announce,
    recordQuest,
    syncHudState,
    bindEvents,
    setHover: (hover) => {
      if (!hover) {
        hoverPill.hidden = true;
        return;
      }
      hoverLabel.textContent = hover.label;
      hoverHint.textContent = hover.hint;
      hoverPill.hidden = false;
    },
    setProximity: (prox) => {
      if (!prox) {
        proximityPrompt.hidden = true;
        return;
      }
      proximityText.textContent = prox.actionText || prox.label;
      proximityPrompt.hidden = false;
    },
    setSpeech: (text) => {
      if (!speechBubble || !speechText) return;
      if (!text) {
        speechBubble.hidden = true;
        return;
      }
      speechText.textContent = text;
      speechBubble.hidden = false;
    },
    setBubblePosition: (pos) => {
      if (!speechBubble || speechBubble.hidden || !pos) return;
      const clampedX = Math.max(135, Math.min(window.innerWidth - 135, pos.x));
      const clampedY = Math.max(96, Math.min(window.innerHeight - 90, pos.y));
      speechBubble.style.left = `${clampedX}px`;
      speechBubble.style.top = `${clampedY}px`;
    }
  };
}
