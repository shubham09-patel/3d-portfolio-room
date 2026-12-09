import { PROFILE, PROJECTS, SKILLS, RESUME, CONTACT } from '../data/portfolioData.js';

/** Escapes dynamic text before inserting into HTML template strings (prevents XSS). */
export function escapeHtml(str) {
  return String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

/** Generates and downloads a clean plain-text copy of Shubham Patel's resume. */
export function downloadResumeText() {
  const lines = [
    `${PROFILE.name.toUpperCase()}`,
    `${PROFILE.location} | ${PROFILE.phone} | ${PROFILE.email}`,
    '',
    'PROFESSIONAL SUMMARY',
    RESUME.summary,
    '',
    'TECHNICAL SKILLS',
    ...RESUME.skillGroups.map((g) => `* ${g.label}: ${g.value}`),
    '',
    'PROJECTS',
    ...PROJECTS.flatMap((p) => [
      `* ${p.title} (${p.subtitle})`,
      `  Tech Stack: ${p.stack.join(', ')}`,
      ...p.highlights.map((h) => `  - ${h}`)
    ]),
    '',
    'OPEN-SOURCE CONTRIBUTIONS',
    ...RESUME.openSource.map((os) => `* ${os.project}: ${os.description}`),
    '',
    'EDUCATION',
    ...RESUME.education.map((ed) => `* ${ed.school} — ${ed.degree} (${ed.year})`),
    '',
    'ACHIEVEMENTS',
    ...RESUME.achievements.map((a) => `* ${a}`)
  ];
  const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'Shubham_Patel_Resume.txt';
  a.click();
  URL.revokeObjectURL(url);
}

/** Builds HTML for an individual Project Case Study modal. */
export function buildProjectHtml(proj) {
  return {
    tag: `PROJECTS LOCKER / ${proj.section.toUpperCase()} / ${proj.fileName}`,
    title: proj.title,
    html: `
      <div class="action-row" style="margin-top: 0; margin-bottom: 10px;">
        ${PROJECTS.map(
          (p) => `
            <button type="button" class="preset-btn" data-proj-switch="${escapeHtml(p.id)}" aria-pressed="${p.id === proj.id}">
              <span class="swatch" style="background:${escapeHtml(p.color)}"></span>
              <span>${escapeHtml(p.shortLabel)}</span>
            </button>
          `
        ).join('')}
      </div>
      <div class="action-row project-cta-row">
        <a class="btn-primary" href="${escapeHtml(proj.demoUrl || 'https://example.com/demo')}" target="_blank" rel="noopener noreferrer">${(proj.demoUrl || '').includes('linkedin.com') ? '🎬 Live Video Demo' : '🚀 Live Demo'}</a>
        <a class="btn-secondary" href="${escapeHtml(proj.repoUrl || 'https://github.com/shubham09-patel')}" target="_blank" rel="noopener noreferrer">💻 GitHub Repo</a>
      </div>
      <div class="meta-row">
        <span class="pill-badge pill-badge--accent">${escapeHtml(proj.category)}</span>
        <span class="pill-badge">${escapeHtml(proj.year)}</span>
        ${proj.metrics.map((m) => `<span class="pill-badge">${escapeHtml(m)}</span>`).join('')}
      </div>
      <p>${escapeHtml(proj.summary)}</p>
      <div class="card-grid">
        <section class="info-card">
          <h2>Key Implementation</h2>
          <ul>
            ${proj.highlights.map((h) => `<li>${escapeHtml(h)}</li>`).join('')}
          </ul>
        </section>
        <section class="info-card">
          <h2>Tech Stack</h2>
          <div class="meta-row">
            ${proj.stack.map((tech) => `<span class="pill-badge">${escapeHtml(tech)}</span>`).join('')}
          </div>
          <p class="brand-subtitle" style="margin-top: 12px;">Stored in Projects Locker • ${escapeHtml(proj.section)}</p>
        </section>
      </div>
    `
  };
}

/** Builds HTML for the 6-section Skills Locker modal. */
export function buildSkillsHtml(focusSkill) {
  const orderedSkills = focusSkill
    ? [focusSkill, ...SKILLS.filter((s) => s.id !== focusSkill.id)]
    : SKILLS;

  return {
    tag: focusSkill ? `SKILLS LOCKER / ${focusSkill.title.toUpperCase()}` : 'SKILLS LOCKER / ALL 6 SECTIONS',
    title: focusSkill ? `${focusSkill.title} (${focusSkill.badge})` : 'Technical Skills Locker',
    html: `
      <p>6 dedicated skill sections inside the Skills Locker: Frontend, Backend, DevOps &amp; Cloud, Databases, Mobile Development, and CS Basics.</p>
      <div class="card-grid">
        ${orderedSkills
          .map((cat) => {
            const isFocused = focusSkill && focusSkill.id === cat.id;
            return `
              <section class="info-card" style="${isFocused ? `border-color: ${escapeHtml(cat.color)}; box-shadow: 0 0 0 2px ${escapeHtml(cat.color)};` : ''}">
                <h2>${escapeHtml(cat.title)}</h2>
                <div class="meta-row">
                  <span class="pill-badge pill-badge--accent">${escapeHtml(cat.badge)}</span>
                  <span class="pill-badge">Level ${cat.level}%</span>
                </div>
                ${cat.items
                  .map(
                    (item) => `
                      <div class="skill-bar-row">
                        <div class="skill-bar-label">
                          <span>${escapeHtml(item.name)}</span>
                          <strong>${item.score}%</strong>
                        </div>
                        <div class="skill-track" role="progressbar" aria-valuenow="${item.score}" aria-valuemin="0" aria-valuemax="100" aria-label="${escapeHtml(item.name)} proficiency">
                          <div class="skill-fill" style="width: ${item.score}%; --bar-color: ${escapeHtml(cat.color)};"></div>
                        </div>
                      </div>
                    `
                  )
                  .join('')}
              </section>
            `;
          })
          .join('')}
      </div>
    `
  };
}

/** Builds HTML for the complete Resume modal (Summary, Skills, Projects, Open-Source, Education, Achievements). */
export function buildResumeHtml() {
  return {
    tag: `ABOUT ME LOCKER / ${RESUME.fileName}`,
    title: `${PROFILE.name} — Resume`,
    html: `
      <div class="meta-row">
        <span class="pill-badge pill-badge--accent">${escapeHtml(RESUME.headline)}</span>
        <span class="pill-badge">${escapeHtml(PROFILE.location)}</span>
        <span class="pill-badge">${escapeHtml(PROFILE.phone)}</span>
        <span class="pill-badge">${escapeHtml(PROFILE.email)}</span>
      </div>
      <section class="info-card">
        <h2>Professional Summary</h2>
        <p>${escapeHtml(RESUME.summary)}</p>
      </section>
      <div class="card-grid">
        <section class="info-card">
          <h2>Technical Skills</h2>
          <ul>
            ${RESUME.skillGroups.map((g) => `<li><strong>${escapeHtml(g.label)}:</strong> ${escapeHtml(g.value)}</li>`).join('')}
          </ul>
        </section>
        <section class="info-card">
          <h2>Education &amp; Achievements</h2>
          <ul>
            ${RESUME.education.map((ed) => `<li><strong>${escapeHtml(ed.school)}</strong><br>${escapeHtml(ed.degree)} (${escapeHtml(ed.year)})</li>`).join('')}
          </ul>
          <h3 style="margin-top: 12px;">Achievements</h3>
          <ul>
            ${RESUME.achievements.map((a) => `<li>${escapeHtml(a)}</li>`).join('')}
          </ul>
        </section>
      </div>
      <section class="info-card">
        <h2>Projects</h2>
        <ul>
          ${PROJECTS.map((p) => `<li><strong>${escapeHtml(p.title)}</strong> (${escapeHtml(p.subtitle)}) — <em>${escapeHtml(p.stack.join(', '))}</em></li>`).join('')}
        </ul>
      </section>
      <section class="info-card" style="margin-top: 12px;">
        <h2>Open-Source Contributions</h2>
        <ul>
          ${RESUME.openSource.map((os) => `<li><strong>${escapeHtml(os.project)}:</strong> ${escapeHtml(os.description)}</li>`).join('')}
        </ul>
      </section>
      <div class="action-row">
        <button type="button" id="btn-download-resume" class="btn-primary">Download Resume (.txt)</button>
        <button type="button" id="btn-print-resume" class="btn-secondary">Print / Save PDF</button>
      </div>
    `
  };
}

/** Builds HTML for the Interactive About Me & Avatar Outfit Customizer modal. */
export function buildAboutHtml({ activeIdx, visitor }) {
  const greetingLine = visitor
    ? `Hey ${visitor}! I'm Shubham Patel—welcome to my 3D bedroom! Pick an option below to interact!`
    : `Hey visitor! Tell me your name or click a prompt below so Shubham's Roblox avatar reacts live!`;

  return {
    tag: 'ABOUT ME LOCKER / INTERACTIVE BIO & AVATAR',
    title: `${PROFILE.name} (${PROFILE.location})`,
    html: `
      <p><strong>${escapeHtml(PROFILE.title)}</strong></p>
      <p>${escapeHtml(PROFILE.bio)}</p>
      <section class="info-card">
        <h2>Interactive Avatar Chat</h2>
        <form id="visitor-name-form" class="inline-name-row">
          <label for="visitor-name-input" class="visually-hidden">Your name</label>
          <input id="visitor-name-input" type="text" autocomplete="given-name" value="${escapeHtml(visitor)}" placeholder="Type your name so Shubham greets you..." />
          <button type="submit" class="btn-primary">Say Hi!</button>
        </form>
        <div class="action-row">
          <button type="button" class="btn-secondary" data-chat="highfive">👋 High Five &amp; Jump</button>
          <button type="button" class="btn-secondary" data-chat="dance">🕺 Victory Dance</button>
          <button type="button" class="btn-secondary" data-chat="fav-project">📦 Featured SaaS Project</button>
          <button type="button" class="btn-secondary" data-chat="skills">💎 Tech Stack &amp; Cloud</button>
        </div>
        <div id="avatar-chat-reply" class="chat-reply-box" aria-live="polite">${escapeHtml(greetingLine)}</div>
      </section>
      <div class="card-grid">
        ${PROFILE.stats
          .map(
            (s) => `
              <div class="info-card">
                <div style="font-size: 1.35rem; font-weight: 800; color: var(--accent-blue);">${escapeHtml(s.value)}</div>
                <div>${escapeHtml(s.label)}</div>
              </div>
            `
          )
          .join('')}
      </div>
      <section class="info-card">
        <h2>Open-Source &amp; Hackathon Highlights</h2>
        <ul>
          ${RESUME.openSource.map((os) => `<li><strong>${escapeHtml(os.project)}:</strong> ${escapeHtml(os.description)}</li>`).join('')}
          ${RESUME.achievements.map((a) => `<li>${escapeHtml(a)}</li>`).join('')}
        </ul>
      </section>
      <section class="info-card" style="margin-top: 12px;">
        <h2>Customize Your 3D Roblox Avatar Outfit</h2>
        <p>Pick a brick color palette and watch Shubham's blocky character update live:</p>
        <div class="action-row" id="avatar-preset-row">
          ${PROFILE.avatarPresets
            .map(
              (preset, idx) => `
                <button type="button" class="preset-btn" data-preset-idx="${idx}" aria-pressed="${idx === activeIdx}">
                  <span class="swatch" style="background:${escapeHtml(preset.torso)}"></span>
                  <span>${escapeHtml(preset.name)}</span>
                </button>
              `
            )
            .join('')}
        </div>
      </section>
    `
  };
}

/** Builds HTML for the ShubhamOS Interactive Terminal modal (opened from Desk Monitors). */
export function buildTerminalHtml() {
  return {
    tag: 'DEV DESK / DUAL MONITORS / ShubhamOS_Terminal',
    title: 'ShubhamOS Interactive Terminal',
    html: `
      <p>Run commands on Shubham's bedroom monitors—commands control the 3D room too!</p>
      <div class="action-row" style="margin-bottom: 12px;">
        <button type="button" class="btn-secondary" data-cmd="whoami">whoami</button>
        <button type="button" class="btn-secondary" data-cmd="ls projects/">ls projects/</button>
        <button type="button" class="btn-secondary" data-cmd="achievements">achievements</button>
        <button type="button" class="btn-secondary" data-cmd="open cupboard">open cupboard</button>
        <button type="button" class="btn-secondary" data-cmd="toggle neon">toggle neon</button>
        <button type="button" class="btn-secondary" data-cmd="/e dance">/e dance</button>
      </div>
      <div id="terminal-output" class="terminal-screen" aria-live="polite">ShubhamOS v2.6 (Noida, U.P.) ready. Click a command above or type "help" below.</div>
      <form id="terminal-form" class="inline-name-row" style="margin-top: 12px;">
        <label for="terminal-input" class="visually-hidden">Terminal command</label>
        <input id="terminal-input" type="text" placeholder="Type command (help, whoami, ls projects/, achievements, open cupboard, toggle neon, /e dance)..." />
        <button type="submit" class="btn-primary">Run</button>
      </form>
    `
  };
}

/** Builds HTML for the Contact & Socials Mailbox modal. */
export function buildContactHtml() {
  return {
    tag: `ABOUT ME LOCKER / ${CONTACT.fileName}`,
    title: `Contact ${PROFILE.name}`,
    html: `
      <div class="meta-row">
        <span class="pill-badge pill-badge--accent">${escapeHtml(CONTACT.availability)}</span>
        <span class="pill-badge">${escapeHtml(CONTACT.location)}</span>
      </div>
      <div class="action-row" style="margin-top: 8px; margin-bottom: 14px;">
        <a class="btn-primary" href="mailto:${escapeHtml(CONTACT.email)}">${escapeHtml(CONTACT.email)}</a>
        <a class="btn-secondary" href="tel:${escapeHtml(CONTACT.phone.replaceAll(' ', ''))}">${escapeHtml(CONTACT.phone)}</a>
        ${CONTACT.socials
          .map(
            (soc) =>
              `<a class="btn-secondary" href="${escapeHtml(soc.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(soc.label)} (${escapeHtml(soc.handle)})</a>`
          )
          .join('')}
      </div>
      <form id="contact-form" class="contact-form">
        <div>
          <label for="contact-name">Your Name</label>
          <input id="contact-name" name="name" type="text" autocomplete="name" required placeholder="Recruiter / Team Lead / Builder" />
        </div>
        <div>
          <label for="contact-email">Email Address</label>
          <input id="contact-email" name="email" type="email" autocomplete="email" required placeholder="you@company.com" />
        </div>
        <div>
          <label for="contact-msg">Message</label>
          <textarea id="contact-msg" name="message" rows="3" required placeholder="Hi Shubham, we'd love to discuss a Software Engineer / Full-Stack / DevOps opportunity!"></textarea>
        </div>
        <div class="action-row" style="margin-top: 4px;">
          <button type="submit" class="btn-primary">Send Mailbox Message</button>
        </div>
        <p id="contact-form-status" class="form-status" hidden></p>
      </form>
    `
  };
}
