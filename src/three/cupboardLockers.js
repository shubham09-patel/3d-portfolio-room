import * as THREE from 'three';
import { PROJECTS, SKILLS } from '../data/portfolioData.js';
import { createStudTexture, createLabelTexture, createResumePageTexture } from './textures.js';

/**
 * Builds the Expanded 3-Locker 3D Portfolio Cupboard:
 * - Left Locker (`skills`, width 1.30): 6 spinning glowing Skill Cubes across 3 shelves
 *   (Frontend, Backend, DevOps, Databases, Mobile/macOS, CS Basics)
 * - Center Locker (`about`, width 1.30): About Me crate, Golden Resume Clipboard, Contact crate
 * - Right Locker (`projects`, EXTRA-WIDE width 2.00): 7 Project Cartridges across 3 category shelves
 *   (Top: SwiftUI macOS & iOS — InspoBox, DayLedger, SwiftBite;
 *    Middle: Web & Full-Stack — macOS Portfolio & Questify;
 *    Bottom: AI & NLP — MCQ Generator & AI Recruiter Voice Agent)
 * - 3 individual hinged locker doors (`skills`, `about`, `projects`) that swing smoothly!
 */
export function buildCupboardLockers({ scene, registerInteractable }) {
  const animatedSpinners = [];

  const cupboardGroup = new THREE.Group();
  cupboardGroup.name = 'PortfolioCupboard3Lockers';
  cupboardGroup.position.set(0.25, 0, -4.05);
  scene.add(cupboardGroup);

  const cupWidth = 5.0;
  const cupHeight = 4.05;
  const cupDepth = 1.32;

  // Materials
  const cupOuterMat = new THREE.MeshStandardMaterial({
    map: createStudTexture('#f59e0b', { repeatX: 6, repeatY: 5, studContrast: 0.08 }),
    roughness: 0.45
  });
  const cupTrimMat = new THREE.MeshStandardMaterial({
    color: '#f8fafc',
    roughness: 0.35,
    metalness: 0.1
  });
  const cupInnerMat = new THREE.MeshStandardMaterial({
    color: '#1e293b',
    roughness: 0.65
  });
  // Transparent invisible hitbox material for forgiving clicking inside shelf slots
  const hitboxMat = new THREE.MeshBasicMaterial({
    transparent: true,
    opacity: 0,
    depthWrite: false,
    side: THREE.DoubleSide
  });

  // Outer Frame & 2 Vertical Locker Dividers
  const cupBack = new THREE.Mesh(new THREE.BoxGeometry(cupWidth, cupHeight, 0.12), cupInnerMat);
  cupBack.position.set(0, cupHeight / 2, -cupDepth / 2 + 0.06);
  cupBack.receiveShadow = true;

  const sideGeo = new THREE.BoxGeometry(0.12, cupHeight, cupDepth);
  const cupLeftSide = new THREE.Mesh(sideGeo, cupOuterMat);
  cupLeftSide.position.set(-cupWidth / 2 + 0.06, cupHeight / 2, 0);
  cupLeftSide.castShadow = true;
  cupLeftSide.receiveShadow = true;

  const cupRightSide = new THREE.Mesh(sideGeo, cupOuterMat);
  cupRightSide.position.set(cupWidth / 2 - 0.06, cupHeight / 2, 0);
  cupRightSide.castShadow = true;
  cupRightSide.receiveShadow = true;

  const divGeo = new THREE.BoxGeometry(0.08, cupHeight - 0.2, cupDepth - 0.14);
  const divLeft = new THREE.Mesh(divGeo, cupTrimMat);
  divLeft.position.set(-1.04, cupHeight / 2, -0.02);
  const divRight = new THREE.Mesh(divGeo, cupTrimMat);
  divRight.position.set(0.34, cupHeight / 2, -0.02);

  const cupTop = new THREE.Mesh(new THREE.BoxGeometry(cupWidth + 0.2, 0.2, cupDepth + 0.12), cupTrimMat);
  cupTop.position.set(0, cupHeight + 0.05, 0.04);
  cupTop.castShadow = true;

  const cupBottom = new THREE.Mesh(new THREE.BoxGeometry(cupWidth, 0.22, cupDepth), cupTrimMat);
  cupBottom.position.set(0, 0.11, 0);
  cupBottom.receiveShadow = true;

  cupboardGroup.add(cupBack, cupLeftSide, cupRightSide, divLeft, divRight, cupTop, cupBottom);

  // Top Header Sign above Cupboard
  const headerSign = new THREE.Mesh(
    new THREE.BoxGeometry(4.1, 0.4, 0.12),
    new THREE.MeshBasicMaterial({
      map: createLabelTexture({
        title: 'PORTFOLIO LOCKERS',
        subtitle: 'SKILLS  •  ABOUT ME  •  7 PROJECTS',
        bg: '#0f172a',
        accent: '#38bdf8',
        width: 720,
        height: 128
      })
    })
  );
  headerSign.position.set(0, cupHeight + 0.35, 0.1);
  cupboardGroup.add(headerSign);

  // Horizontal Shelves + Cyan LED Accent Strips
  const shelfY = [0.8, 1.88, 2.95];
  shelfY.forEach((y) => {
    const shelf = new THREE.Mesh(new THREE.BoxGeometry(cupWidth - 0.24, 0.09, cupDepth - 0.16), cupOuterMat);
    shelf.position.set(0, y, 0.02);
    shelf.castShadow = true;
    shelf.receiveShadow = true;

    const led = new THREE.Mesh(
      new THREE.BoxGeometry(cupWidth - 0.36, 0.03, 0.05),
      new THREE.MeshBasicMaterial({ color: '#38bdf8' })
    );
    led.position.set(0, y - 0.055, cupDepth / 2 - 0.15);
    cupboardGroup.add(shelf, led);
  });

  // Interior Header Plaques (SKILLS | ABOUT ME | PROJECTS)
  [
    { x: -1.73, w: 1.12, title: 'SKILLS', accent: '#34d399' },
    { x: -0.35, w: 1.12, title: 'ABOUT ME', accent: '#facc15' },
    { x: 1.38, w: 1.72, title: 'PROJECTS (7)', accent: '#60a5fa' }
  ].forEach((h) => {
    const plaque = new THREE.Mesh(
      new THREE.PlaneGeometry(h.w, 0.2),
      new THREE.MeshBasicMaterial({
        map: createLabelTexture({ title: h.title, bg: '#0f172a', accent: h.accent, width: 384, height: 72 })
      })
    );
    plaque.position.set(h.x, 3.84, -cupDepth / 2 + 0.13);
    cupboardGroup.add(plaque);
  });

  // ========================================================
  // LOCKER 1 (LEFT, center x = -1.73): 6 SKILL SECTIONS
  // ========================================================
  const skillPositions = [
    { x: -2.03, y: 3.24 }, // Frontend
    { x: -1.43, y: 3.24 }, // Backend
    { x: -2.03, y: 2.18 }, // DevOps
    { x: -1.43, y: 2.18 }, // Databases
    { x: -2.03, y: 1.12 }, // Mobile / macOS
    { x: -1.43, y: 1.12 }  // CS Basics
  ];

  SKILLS.forEach((skill, index) => {
    const pos = skillPositions[index];
    if (!pos) return;

    const skillGroup = new THREE.Group();
    skillGroup.position.set(pos.x, pos.y, 0.1);
    cupboardGroup.add(skillGroup);

    const base = new THREE.Mesh(
      new THREE.BoxGeometry(0.46, 0.12, 0.42),
      new THREE.MeshStandardMaterial({ color: '#0f172a', roughness: 0.4 })
    );
    base.position.y = -0.22;

    const cube = new THREE.Mesh(
      new THREE.BoxGeometry(0.28, 0.28, 0.28),
      new THREE.MeshStandardMaterial({
        color: skill.color,
        emissive: skill.color,
        emissiveIntensity: 0.45,
        roughness: 0.2,
        metalness: 0.2
      })
    );
    cube.position.y = 0.04;
    cube.castShadow = true;
    animatedSpinners.push({ mesh: cube, speed: 0.9 + index * 0.14, baseY: 0.04 });

    const badge = new THREE.Mesh(
      new THREE.PlaneGeometry(0.44, 0.11),
      new THREE.MeshBasicMaterial({
        map: createLabelTexture({
          title: skill.shortLabel || skill.title.toUpperCase(),
          bg: '#0f172a',
          accent: skill.color,
          width: 256,
          height: 76
        })
      })
    );
    badge.position.set(0, -0.22, 0.215);

    const skillHitbox = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.82, 0.64), hitboxMat);
    skillHitbox.position.set(0, 0.05, 0.08);
    skillGroup.add(base, cube, badge, skillHitbox);

    registerInteractable({
      id: skill.id,
      kind: 'skill',
      locker: 'skills',
      label: `${skill.title} (${skill.badge})`,
      hint: 'Click to inspect Skill Section',
      group: skillGroup,
      payload: skill,
      hoverPopZ: 0.18,
      hoverScale: 1.1,
      walkTo: new THREE.Vector3(-1.45, 0, -2.25),
      faceAt: new THREE.Vector3(-1.45, 0, -4.05)
    });
  });

  // ========================================================
  // LOCKER 2 (CENTER, center x = -0.35): ABOUT ME, RESUME CV & CONTACT
  // ========================================================
  const archiveGroup = new THREE.Group();
  archiveGroup.position.set(-0.35, 3.24, 0.1);
  cupboardGroup.add(archiveGroup);

  const crate = new THREE.Mesh(
    new THREE.BoxGeometry(0.98, 0.44, 0.58),
    new THREE.MeshStandardMaterial({
      map: createStudTexture('#8b5cf6', { repeatX: 3, repeatY: 2, studContrast: 0.12 }),
      roughness: 0.4
    })
  );
  crate.castShadow = true;

  const crateLabel = new THREE.Mesh(
    new THREE.PlaneGeometry(0.88, 0.34),
    new THREE.MeshBasicMaterial({
      map: createLabelTexture({
        title: 'ABOUT ME',
        subtitle: 'BIO + AVATAR',
        bg: '#0f172a',
        accent: '#c4b5fd',
        width: 384,
        height: 160
      })
    })
  );
  crateLabel.position.set(0, 0, 0.295);

  const aboutHitbox = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.82, 0.68), hitboxMat);
  aboutHitbox.position.set(0, 0.05, 0.08);
  archiveGroup.add(crate, crateLabel, aboutHitbox);

  registerInteractable({
    id: 'archive-about',
    kind: 'about',
    locker: 'about',
    label: 'About_Me_&_Avatar.box',
    hint: 'Click to chat with Shubham & customize Avatar',
    group: archiveGroup,
    hoverPopZ: 0.2,
    hoverScale: 1.07,
    walkTo: new THREE.Vector3(-0.1, 0, -2.25),
    faceAt: new THREE.Vector3(-0.1, 0, -4.05)
  });

  // Middle Shelf: Golden Resume Clipboard
  const resumeGroup = new THREE.Group();
  resumeGroup.position.set(-0.35, 2.34, 0.12);
  resumeGroup.rotation.x = -0.16;
  cupboardGroup.add(resumeGroup);

  const board = new THREE.Mesh(
    new THREE.BoxGeometry(0.68, 0.78, 0.08),
    new THREE.MeshStandardMaterial({ color: '#f59e0b', roughness: 0.3, metalness: 0.35 })
  );
  board.castShadow = true;

  const clip = new THREE.Mesh(
    new THREE.BoxGeometry(0.26, 0.1, 0.11),
    new THREE.MeshStandardMaterial({ color: '#e2e8f0', metalness: 0.6, roughness: 0.25 })
  );
  clip.position.set(0, 0.37, 0.02);

  const paper = new THREE.Mesh(
    new THREE.PlaneGeometry(0.56, 0.66),
    new THREE.MeshBasicMaterial({ map: createResumePageTexture() })
  );
  paper.position.set(0, -0.02, 0.045);

  const resumeHitbox = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.86, 0.62), hitboxMat);
  resumeHitbox.position.set(0, 0, 0.1);
  resumeGroup.add(board, clip, paper, resumeHitbox);

  registerInteractable({
    id: 'resume-file',
    kind: 'resume',
    locker: 'about',
    label: 'Shubham_Patel_Resume.pdf',
    hint: 'Click to read & download Resume',
    group: resumeGroup,
    hoverPopZ: 0.22,
    hoverScale: 1.08,
    walkTo: new THREE.Vector3(-0.1, 0, -2.25),
    faceAt: new THREE.Vector3(-0.1, 0, -4.05)
  });

  // Bottom Shelf: Contact & Socials Box
  const lockerContactGroup = new THREE.Group();
  lockerContactGroup.position.set(-0.35, 1.14, 0.1);
  cupboardGroup.add(lockerContactGroup);

  const lcBox = new THREE.Mesh(
    new THREE.BoxGeometry(0.92, 0.44, 0.56),
    new THREE.MeshStandardMaterial({
      map: createStudTexture('#ec4899', { repeatX: 2, repeatY: 2, studContrast: 0.1 }),
      roughness: 0.38
    })
  );
  lcBox.castShadow = true;

  const lcLabel = new THREE.Mesh(
    new THREE.PlaneGeometry(0.84, 0.34),
    new THREE.MeshBasicMaterial({
      map: createLabelTexture({
        title: 'CONTACT',
        subtitle: 'LINKS & MESSAGE',
        bg: '#0f172a',
        accent: '#f9a8d4',
        width: 384,
        height: 160
      })
    })
  );
  lcLabel.position.set(0, 0, 0.285);

  const contactHitbox = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.82, 0.68), hitboxMat);
  contactHitbox.position.set(0, 0.05, 0.08);
  lockerContactGroup.add(lcBox, lcLabel, contactHitbox);

  registerInteractable({
    id: 'locker-contact',
    kind: 'contact',
    locker: 'about',
    label: 'Contact_&_Socials.box',
    hint: 'Click to view email, phone, links & send a message',
    group: lockerContactGroup,
    hoverPopZ: 0.2,
    hoverScale: 1.07,
    walkTo: new THREE.Vector3(-0.1, 0, -2.25),
    faceAt: new THREE.Vector3(-0.1, 0, -4.05)
  });

  // ========================================================
  // LOCKER 3 (RIGHT — EXPANDED WIDTH 2.00, center x = +1.38): 7 PROJECTS
  // ========================================================
  const projectSlots = [
    { x: 0.72, y: 3.24, w: 0.56, h: 0.52 }, // 01 InspoBox (macOS Apps)
    { x: 1.38, y: 3.24, w: 0.56, h: 0.52 }, // 02 DayLedger (macOS Apps)
    { x: 2.04, y: 3.24, w: 0.56, h: 0.52 }, // 03 SwiftBite (iOS Apps)
    { x: 0.88, y: 2.18, w: 0.78, h: 0.52 }, // 04 macOS Inspired Portfolio (Web & Full-Stack)
    { x: 1.88, y: 2.18, w: 0.78, h: 0.52 }, // 05 Questify (Web & Full-Stack)
    { x: 0.88, y: 1.12, w: 0.78, h: 0.52 }, // 06 MCQ Generator (AI & NLP)
    { x: 1.88, y: 1.12, w: 0.78, h: 0.52 }  // 07 AI Recruiter Voice Agent (AI & NLP)
  ];

  [
    { y: 2.95, text: 'SWIFTUI • macOS & iOS' },
    { y: 1.88, text: 'WEB & FULL-STACK RPG' },
    { y: 0.8, text: 'AI, NLP & VOICE AGENT' }
  ].forEach((lbl) => {
    const strip = new THREE.Mesh(
      new THREE.PlaneGeometry(1.78, 0.11),
      new THREE.MeshBasicMaterial({
        map: createLabelTexture({
          title: lbl.text,
          bg: '#0f172a',
          accent: '#38bdf8',
          width: 512,
          height: 64,
          compact: true
        })
      })
    );
    strip.position.set(1.38, lbl.y - 0.005, cupDepth / 2 - 0.03);
    cupboardGroup.add(strip);
  });

  PROJECTS.forEach((proj, index) => {
    const slot = projectSlots[index];
    if (!slot) return;

    const folderGroup = new THREE.Group();
    folderGroup.position.set(slot.x, slot.y, 0.1);
    cupboardGroup.add(folderGroup);

    const bodyMat = new THREE.MeshStandardMaterial({
      map: createStudTexture(proj.color, { repeatX: 2, repeatY: 2, studContrast: 0.12 }),
      emissive: proj.color,
      emissiveIntensity: 0.08,
      roughness: 0.34
    });
    const body = new THREE.Mesh(new THREE.BoxGeometry(slot.w, slot.h, 0.58), bodyMat);
    body.castShadow = true;

    const tabMat = new THREE.MeshStandardMaterial({
      color: proj.accent,
      emissive: proj.accent,
      emissiveIntensity: 0.06,
      roughness: 0.3
    });
    const tab = new THREE.Mesh(new THREE.BoxGeometry(slot.w * 0.44, 0.08, 0.3), tabMat);
    tab.position.set(-slot.w * 0.22, slot.h / 2 + 0.04, -0.05);

    const spine = new THREE.Mesh(
      new THREE.PlaneGeometry(slot.w - 0.08, slot.h - 0.08),
      new THREE.MeshBasicMaterial({
        map: createLabelTexture({
          title: proj.shortLabel,
          subtitle: `0${index + 1} • ${proj.section.toUpperCase()}`,
          bg: '#0f172a',
          accent: proj.accent,
          width: 360,
          height: 220
        })
      })
    );
    spine.position.set(0, 0, 0.295);

    const projHitbox = new THREE.Mesh(new THREE.BoxGeometry(slot.w + 0.08, 0.84, 0.72), hitboxMat);
    projHitbox.position.set(0, 0.04, 0.14);
    folderGroup.add(body, tab, spine, projHitbox);

    registerInteractable({
      id: proj.id,
      kind: 'project',
      locker: 'projects',
      label: `${proj.title} (${proj.section})`,
      hint: 'Click to view description, tech stack & GitHub link',
      group: folderGroup,
      payload: proj,
      hoverPopZ: 0.24,
      hoverScale: 1.07,
      walkTo: new THREE.Vector3(1.6, 0, -2.25),
      faceAt: new THREE.Vector3(1.6, 0, -4.05)
    });
  });

  // ========================================================
  // 3 INDIVIDUAL HINGED LOCKER DOORS
  // ========================================================
  const doorHeight = cupHeight - 0.28;
  const doorMat = new THREE.MeshStandardMaterial({
    map: createStudTexture('#fbbf24', { repeatX: 2, repeatY: 5, studContrast: 0.08 }),
    roughness: 0.42
  });
  const handleMat = new THREE.MeshStandardMaterial({
    color: '#0ea5e9',
    emissive: '#38bdf8',
    emissiveIntensity: 0.35,
    roughness: 0.2
  });

  function makeLockerDoor({ key, pivotX, hingeSide, width, title, subtitle, accent }) {
    const pivot = new THREE.Group();
    pivot.position.set(pivotX, cupHeight / 2 + 0.04, cupDepth / 2 + 0.03);
    cupboardGroup.add(pivot);

    const sign = hingeSide === 'left' ? 1 : -1;
    const doorMesh = new THREE.Mesh(new THREE.BoxGeometry(width - 0.03, doorHeight, 0.09), doorMat);
    doorMesh.position.x = sign * (width / 2);
    doorMesh.castShadow = true;

    const handle = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.46, 0.12), handleMat);
    handle.position.set(sign * (width - 0.14), 0, 0.06);

    const plaque = new THREE.Mesh(
      new THREE.PlaneGeometry(Math.min(1.45, width - 0.22), 0.62),
      new THREE.MeshBasicMaterial({
        map: createLabelTexture({ title, subtitle, bg: '#0f172a', accent, width: 360, height: 180 })
      })
    );
    plaque.position.set(sign * (width / 2), 0.72, 0.05);
    pivot.add(doorMesh, handle, plaque);

    registerInteractable({
      id: `locker-door-${key}`,
      kind: 'locker-door',
      payload: { key },
      label: `${title} Locker Door`,
      hint: `Click to open/close ${title} Locker`,
      group: pivot,
      hoverScale: 1.01,
      walkTo: new THREE.Vector3(0.25, 0, -2.25),
      faceAt: new THREE.Vector3(0.25, 0, -4.05)
    });

    return pivot;
  }

  const skillsDoorPivot = makeLockerDoor({
    key: 'skills',
    pivotX: -cupWidth / 2 + 0.12,
    hingeSide: 'left',
    width: 1.32,
    title: 'SKILLS',
    subtitle: '6 TECH SECTIONS',
    accent: '#34d399'
  });

  const aboutDoorPivot = makeLockerDoor({
    key: 'about',
    pivotX: -1.02,
    hingeSide: 'left',
    width: 1.32,
    title: 'ABOUT ME',
    subtitle: 'BIO • CV • CONTACT',
    accent: '#facc15'
  });

  const projectsDoorPivot = makeLockerDoor({
    key: 'projects',
    pivotX: cupWidth / 2 - 0.12,
    hingeSide: 'right',
    width: 2.02,
    title: 'PROJECTS',
    subtitle: '7 REAL PROJECTS',
    accent: '#60a5fa'
  });

  return {
    animatedSpinners,
    doors: {
      skills: skillsDoorPivot,
      about: aboutDoorPivot,
      projects: projectsDoorPivot
    }
  };
}
