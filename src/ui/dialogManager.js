import { PROFILE, PROJECTS, SKILLS, RESUME, CONTACT } from '../data/portfolioData.js';
import { closeTopLayer, attachLightDismissFallback } from './modalTransitions.js';
import {
  downloadResumeText,
  buildProjectHtml,
  buildSkillsHtml,
  buildResumeHtml,
  buildAboutHtml,
  buildTerminalHtml,
  buildContactHtml
} from './modalTemplates.js';

/**
 * Ordered list of all cupboard/portfolio files so the user can step through
 * them smoothly with the `‹ Prev` and `Next ›` buttons inside any modal.
 */
const FILE_SEQUENCE = [
  ...SKILLS.map((s) => ({ kind: 'skill', payload: s, accent: s.color, locker: 'skills' })),
  { kind: 'about', payload: null, accent: '#8b5cf6', locker: 'about' },
  { kind: 'resume', payload: null, accent: '#eab308', locker: 'about' },
  { kind: 'contact', payload: null, accent: '#f43f5e', locker: 'about' },
  ...PROJECTS.map((p) => ({ kind: 'project', payload: p, accent: p.color, locker: 'projects' }))
];

/**
 * Controls the native `<dialog>` modal window, Prev/Next stepping,
 * and interactive event bindings inside each modal view.
 */
export function createDialogManager({
  onSelectAvatarPreset,
  getAvatarPresetIndex,
  onSetVisitorName,
  getVisitorName,
  onTriggerEmote,
  onJumpToFile,
  onToggleCupboard,
  onToggleLocker,
  onToggleNight,
  onQuestEvent,
  onAnnounce
}) {
  const dialog = document.getElementById('file-dialog');
  const fileTagEl = document.getElementById('dialog-file-tag');
  const titleEl = document.getElementById('dialog-title');
  const bodyEl = document.getElementById('dialog-body');
  const closeBtn = document.getElementById('dialog-close-btn');
  const prevBtn = document.getElementById('dialog-prev-btn');
  const nextBtn = document.getElementById('dialog-next-btn');

  let currentSequenceIdx = 0;

  // Wire Modern Web Guidance dismiss & cleanup behavior
  attachLightDismissFallback(dialog, () => closeTopLayer(dialog));
  dialog.addEventListener('cancel', (e) => {
    e.preventDefault();
    closeTopLayer(dialog);
  });
  dialog.addEventListener('close', () => {
    dialog.returnValue = '';
    dialog.removeAttribute('data-closing');
  });
  closeBtn.addEventListener('click', () => closeTopLayer(dialog));

  function stepFile(delta) {
    const nextIdx = (currentSequenceIdx + delta + FILE_SEQUENCE.length) % FILE_SEQUENCE.length;
    const item = FILE_SEQUENCE[nextIdx];
    if (item.locker) onToggleLocker?.(item.locker, true);
    open(item);
  }

  prevBtn?.addEventListener('click', () => stepFile(-1));
  nextBtn?.addEventListener('click', () => stepFile(1));

  function renderView({ tag, title, html }) {
    fileTagEl.textContent = tag;
    titleEl.textContent = title;
    bodyEl.innerHTML = html;
  }

  function bindProjectEvents() {
    bodyEl.querySelectorAll('[data-proj-switch]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const targetProj = PROJECTS.find((p) => p.id === btn.getAttribute('data-proj-switch'));
        if (targetProj) open({ kind: 'project', payload: targetProj });
      });
    });
  }

  function bindResumeEvents() {
    document.getElementById('btn-download-resume')?.addEventListener('click', () => {
      downloadResumeText();
      onAnnounce('Downloaded Shubham_Patel_Resume.txt');
    });
    document.getElementById('btn-print-resume')?.addEventListener('click', () => window.print());
  }

  function bindAboutEvents() {
    const nameForm = document.getElementById('visitor-name-form');
    const nameInput = document.getElementById('visitor-name-input');
    const replyBox = document.getElementById('avatar-chat-reply');

    nameForm?.addEventListener('submit', (e) => {
      e.preventDefault();
      const val = nameInput?.value.trim() || '';
      onSetVisitorName(val);
      if (replyBox) {
        replyBox.textContent = val
          ? `Shubham's Avatar waved at you: "Awesome to meet you, ${val}! Click the floor to walk me around!"`
          : `Shubham's Avatar: "Welcome! Feel free to open my Cupboard and inspect my projects & resume!"`;
      }
    });

    bodyEl.querySelectorAll('[data-chat]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const action = btn.getAttribute('data-chat');
        const name = getVisitorName() || 'friend';
        if (action === 'highfive') {
          onTriggerEmote('highfive', `High five, ${name}! 500+ DSA & full-stack energy!`);
          if (replyBox) replyBox.textContent = `Shubham's Avatar jumped & waved: "High five, ${name}! Let's build something awesome!"`;
        } else if (action === 'dance') {
          onTriggerEmote('dance', `/e dance! FinxThon'24 Top 6 energy, ${name}!`);
          if (replyBox) replyBox.textContent = `Shubham's Avatar started dancing in 3D! "/e dance!"`;
        } else if (action === 'fav-project') {
          if (replyBox) replyBox.textContent = `Opening AI-Powered Code Review Platform from the Cupboard...`;
          onJumpToFile({ kind: 'project', payload: PROJECTS[0] });
        } else if (action === 'skills') {
          if (replyBox) replyBox.textContent = `Opening Shubham's Technical Skills Matrix from the Cupboard...`;
          onJumpToFile({ kind: 'skill', payload: SKILLS[0] });
        }
      });
    });

    bodyEl.querySelectorAll('[data-preset-idx]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.getAttribute('data-preset-idx'));
        onSelectAvatarPreset(idx);
        bodyEl.querySelectorAll('[data-preset-idx]').forEach((other, i) => {
          other.setAttribute('aria-pressed', String(i === idx));
        });
        onAnnounce(`Switched avatar outfit to ${PROFILE.avatarPresets[idx].name}`);
      });
    });
  }

  function bindTerminalEvents() {
    const output = document.getElementById('terminal-output');
    const form = document.getElementById('terminal-form');
    const input = document.getElementById('terminal-input');

    function runCommand(raw) {
      const cmd = raw.trim().toLowerCase();
      let reply = '';
      if (cmd === 'help') {
        reply = 'Available commands: whoami, ls projects/, achievements, open cupboard, toggle neon, /e dance, clear';
      } else if (cmd === 'whoami') {
        reply = `${PROFILE.name} — B.Tech IT (2022-2026), G. L. Bajaj Institute of Technology and Management\nLocation: ${PROFILE.location} | Email: ${PROFILE.email}`;
      } else if (cmd === 'projects' || cmd === 'ls projects/') {
        reply = PROJECTS.map((p, i) => `0${i + 1}. ${p.fileName} (${p.category})`).join('\n');
      } else if (cmd === 'achievements') {
        reply = RESUME.achievements.map((a) => `* ${a}`).join('\n');
      } else if (cmd === 'cupboard' || cmd === 'open cupboard') {
        onToggleCupboard(true);
        reply = '> Portfolio Cupboard doors opened in 3D room!';
      } else if (cmd === 'neon' || cmd === 'toggle neon') {
        onToggleNight();
        reply = '> Toggled bedroom Light / Dark Glass lighting!';
      } else if (cmd === 'dance' || cmd === '/e dance') {
        onTriggerEmote('dance', '/e dance triggered from Dev Terminal!');
        reply = '> Avatar is dancing in the 3D bedroom!';
      } else if (cmd === 'clear') {
        if (output) output.textContent = 'ShubhamOS terminal cleared.';
        return;
      } else {
        reply = `Unknown command "${raw}". Try "help", "whoami", "ls projects/", "achievements", "open cupboard", "toggle neon", or "/e dance".`;
      }
      if (output) {
        output.textContent += `\n$ ${raw}\n${reply}`;
        output.scrollTop = output.scrollHeight;
      }
    }

    bodyEl.querySelectorAll('[data-cmd]').forEach((btn) => {
      btn.addEventListener('click', () => runCommand(btn.getAttribute('data-cmd')));
    });
    form?.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!input?.value.trim()) return;
      runCommand(input.value);
      input.value = '';
    });
  }

  function bindContactEvents() {
    const form = document.getElementById('contact-form');
    const status = document.getElementById('contact-form-status');
    form?.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('contact-name')?.value || 'Friend';
      if (status) {
        status.hidden = false;
        status.textContent = `Transmission queued! Thanks ${name}, Shubham's desk walkie-talkie received your note (${CONTACT.email}).`;
      }
      onAnnounce('Message queued in contact mailbox');
      form.reset();
    });
  }

  function open({ kind, payload }) {
    let accent = '#38bdf8';
    const seqIndex = FILE_SEQUENCE.findIndex((item) => {
      if (item.kind !== kind) return false;
      if (kind === 'project') return item.payload?.id === (payload?.id || PROJECTS[0].id);
      if (kind === 'skill') return item.payload?.id === (payload?.id || SKILLS[0].id);
      return true;
    });
    if (seqIndex >= 0) {
      currentSequenceIdx = seqIndex;
      accent = FILE_SEQUENCE[seqIndex].accent;
    } else if (kind === 'terminal') {
      accent = '#4ade80';
    }
    dialog.style.setProperty('--dialog-accent', accent);

    if (kind === 'project') {
      onQuestEvent?.('project');
      renderView(buildProjectHtml(payload || PROJECTS[0]));
      bindProjectEvents();
    } else if (kind === 'skill') {
      renderView(buildSkillsHtml(payload || null));
    } else if (kind === 'resume') {
      renderView(buildResumeHtml());
      bindResumeEvents();
    } else if (kind === 'about') {
      onQuestEvent?.('about');
      renderView(buildAboutHtml({ activeIdx: getAvatarPresetIndex(), visitor: getVisitorName() }));
      bindAboutEvents();
    } else if (kind === 'terminal') {
      renderView(buildTerminalHtml());
      bindTerminalEvents();
    } else if (kind === 'contact') {
      renderView(buildContactHtml());
      bindContactEvents();
    }

    if (!dialog.open) dialog.showModal();
    closeBtn.focus();
    onAnnounce(`Opened ${titleEl.textContent}`);
  }

  return {
    open,
    close: () => closeTopLayer(dialog)
  };
}
