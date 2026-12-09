import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { PROFILE } from '../data/portfolioData.js';
import { createRobloxAvatar } from './avatar.js';
import { buildRoomArchitecture } from './roomArchitecture.js';
import { buildBedroomFurniture } from './furniture.js';
import { buildCupboardLockers } from './cupboardLockers.js';

/**
 * Main 3D Bedroom Scene Orchestrator.
 *
 * What this file does:
 * 1. Sets up the Three.js WebGLRenderer, PerspectiveCamera, OrbitControls, and Room Lighting.
 * 2. Assembles the 3D world from 4 focused modules:
 *    - `roomArchitecture.js` (floor, walls, window, About Me board)
 *    - `cupboardLockers.js` (3-locker cupboard: Skills, About Me, Projects)
 *    - `furniture.js` (bed, lamp, table, dual monitors, mug, chair, mailbox)
 *    - `avatar.js` (Roblox R6 character + floating cube pet)
 * 3. Handles mouse raycasting (hover/click), click-to-walk, WASD movement,
 *    sit/sleep poses, `[E]` proximity prompts, celebration confetti bursts, and the 60fps loop.
 */
export function createBedroomScene({
  canvas,
  onOpenItem,
  onStateChange,
  onHoverChange,
  onProximityChange,
  onSpeechChange,
  onBubblePosition,
  onQuestEvent
}) {
  // 1. Renderer, Scene, Camera & OrbitControls
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#dbeafe');
  scene.fog = new THREE.Fog('#dbeafe', 18, 36);

  const camera = new THREE.PerspectiveCamera(46, window.innerWidth / window.innerHeight, 0.1, 100);
  camera.position.set(5.8, 5.4, 7.6);

  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true;
  controls.dampingFactor = 0.07;
  controls.minDistance = 2.6;
  controls.maxDistance = 14.5;
  controls.maxPolarAngle = Math.PI * 0.48;
  controls.minPolarAngle = 0.22;
  controls.target.set(0.2, 1.85, -1.0);

  // 2. Central Reactive Scene State
  const state = {
    mode: 'overview', // 'overview' | 'walk' | 'cupboard' | 'desk'
    cupboardOpen: false,
    activeLocker: null, // 'skills' | 'about' | 'projects' | null
    lockers: { skills: false, about: false, projects: false },
    nightMode: false,
    reducedMotion: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    motionPaused: false,
    avatarPresetIndex: 0,
    visitorName: '',
    coffeeCount: 0
  };

  // 3. Studio & Accent Lighting
  const hemiLight = new THREE.HemisphereLight('#e0f2fe', '#334155', 1.55);
  scene.add(hemiLight);

  const mainDirLight = new THREE.DirectionalLight('#ffffff', 1.9);
  mainDirLight.position.set(5.5, 9.5, 6.5);
  mainDirLight.castShadow = true;
  mainDirLight.shadow.mapSize.set(2048, 2048);
  mainDirLight.shadow.camera.near = 1;
  mainDirLight.shadow.camera.far = 26;
  mainDirLight.shadow.camera.left = -8;
  mainDirLight.shadow.camera.right = 8;
  mainDirLight.shadow.camera.top = 8;
  mainDirLight.shadow.camera.bottom = -8;
  mainDirLight.shadow.bias = -0.0005;
  scene.add(mainDirLight);

  const cupboardLight = new THREE.PointLight('#7dd3fc', 0, 5.5, 1.6);
  cupboardLight.position.set(0.25, 3.25, -3.1);
  scene.add(cupboardLight);

  const lampLight = new THREE.PointLight('#fbbf24', 0.55, 6.5, 1.8);
  lampLight.position.set(-4.7, 1.9, -1.7);
  scene.add(lampLight);

  const deskLight = new THREE.PointLight('#a855f7', 0.5, 5.5, 1.8);
  deskLight.position.set(4.1, 2.2, 0.8);
  scene.add(deskLight);

  // 4. Interactable Registry & Celebration Confetti Pool
  const interactables = [];
  const burstParticles = [];
  const burstGeo = new THREE.BoxGeometry(0.11, 0.11, 0.11);

  /** Registers a 3D group so hover & click raycasting knows what action it triggers. */
  function registerInteractable({
    id,
    kind,
    label,
    hint,
    group,
    payload = null,
    hoverPopZ = 0,
    hoverScale = 1.05,
    walkTo = null,
    faceAt = null,
    locker = null
  }) {
    const entry = {
      id,
      kind,
      label,
      hint,
      group,
      payload,
      hoverPopZ,
      hoverScale,
      walkTo,
      faceAt,
      locker,
      baseZ: group.position.z,
      baseScale: group.scale.clone(),
      hovered: false
    };
    const emissiveTargets = [];
    const seenMats = new Set();
    group.traverse((child) => {
      if (child.isMesh) {
        child.userData.interactable = entry;
        const mat = child.material;
        if (
          mat &&
          !seenMats.has(mat) &&
          !mat.transparent &&
          mat.emissive &&
          mat.emissive.getHex() !== 0 &&
          entry.kind !== 'locker-door'
        ) {
          seenMats.add(mat);
          emissiveTargets.push({ mat, baseEmissive: mat.emissiveIntensity || 0 });
        }
      }
    });
    entry.emissiveTargets = emissiveTargets;
    interactables.push(entry);
    return entry;
  }

  /** Spawns colorful blocky confetti cubes at `origin` when celebrating an interaction. */
  function spawnBurst(origin, colors = ['#38bdf8', '#facc15', '#ec4899', '#34d399']) {
    if (state.reducedMotion || state.motionPaused) return;
    for (let i = 0; i < 16; i++) {
      const mat = new THREE.MeshBasicMaterial({ color: colors[i % colors.length], transparent: true, opacity: 1 });
      const cube = new THREE.Mesh(burstGeo, mat);
      cube.position.copy(origin);
      scene.add(cube);
      const angle = (i / 16) * Math.PI * 2 + Math.random() * 0.4;
      const speed = 1.6 + Math.random() * 2.2;
      burstParticles.push({
        mesh: cube,
        vx: Math.cos(angle) * speed,
        vy: 3.0 + Math.random() * 2.5,
        vz: Math.sin(angle) * speed,
        life: 1.0
      });
    }
  }

  // 5. Build 3D Sub-Assemblies
  const roomParts = buildRoomArchitecture({ scene, registerInteractable });
  const furnitureParts = buildBedroomFurniture({ scene, registerInteractable });
  const cupboardParts = buildCupboardLockers({ scene, registerInteractable });

  // 6. Build Roblox Avatar & Companion Pet
  const avatar = createRobloxAvatar(PROFILE.avatarPresets[0]);
  avatar.root.position.set(0.1, 0, 0.85);
  scene.add(avatar.root);

  registerInteractable({
    id: 'roblox-avatar',
    kind: 'avatar-emote',
    label: `${PROFILE.name}'s Roblox Avatar`,
    hint: 'Click to high-five / emote / chat!',
    group: avatar.bodyGroup,
    hoverScale: 1.04
  });

  registerInteractable({
    id: 'cube-pet',
    kind: 'pet',
    label: 'BloxByte Cube Pet',
    hint: 'Click to pet BloxByte!',
    group: avatar.petGroup,
    hoverScale: 1.16
  });

  // 7. Camera Presets (Overview, Cupboard, Specific Lockers, Desk)
  const cameraPresets = {
    overview: { pos: new THREE.Vector3(5.8, 5.4, 7.6), target: new THREE.Vector3(0.2, 1.85, -1.0) },
    cupboard: { pos: new THREE.Vector3(0.25, 2.35, 2.15), target: new THREE.Vector3(0.25, 2.15, -3.95) },
    'locker-skills': { pos: new THREE.Vector3(-1.48, 2.22, 1.15), target: new THREE.Vector3(-1.48, 2.15, -3.95) },
    'locker-about': { pos: new THREE.Vector3(0.12, 2.22, 1.15), target: new THREE.Vector3(-0.1, 2.15, -3.95) },
    'locker-projects': { pos: new THREE.Vector3(1.63, 2.22, 1.75), target: new THREE.Vector3(1.63, 2.15, -3.95) },
    desk: { pos: new THREE.Vector3(1.1, 2.55, 2.2), target: new THREE.Vector3(4.3, 1.55, 0.75) }
  };

  // Animation & Physics Variables
  let cameraTransition = null;
  let waveTimer = 1.6;
  let danceTimer = 0;
  let petSpinTimer = 0;
  let speechTimer = 3.8;
  let walkTarget = null;
  let walkBoostTimer = 0;
  let faceTarget = null;
  let avatarPose = 'stand'; // 'stand' | 'sit' | 'sleep'
  let pendingArrivalAction = null; // 'sit' | 'sleep' | null
  const virtualMove = { x: 0, z: 0 };

  const keys = new Set();
  let velocityY = 0;
  let isAirborne = false;

  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  let pointerDownPos = { x: 0, y: 0 };
  let hoveredEntry = null;
  let hoveringFloor = false;
  let lastProximityId = null;

  function say(text, duration = 3.6) {
    speechTimer = duration;
    onSpeechChange?.(text);
  }

  setTimeout(() => {
    say('Welcome! Click the floor to walk me, or click any room item!');
  }, 350);

  /** Keeps avatar inside bedroom walls and outside furniture collision boxes. */
  function clampAvatarPosition(x, z) {
    let cx = THREE.MathUtils.clamp(x, -5.2, 5.2);
    let cz = THREE.MathUtils.clamp(z, -2.55, 4.35);

    // Bed footprint collision
    if (cx < -2.65 && cz > -0.45 && cz < 3.55) {
      const dx = Math.abs(cx - -2.65);
      const dzTop = Math.abs(cz - -0.45);
      const dzBot = Math.abs(cz - 3.55);
      if (dx <= dzTop && dx <= dzBot) cx = -2.65;
      else if (dzTop < dzBot) cz = -0.45;
      else cz = 3.55;
    }

    // Desk + Chair footprint collision
    if (cx > 2.75 && cz > -1.0 && cz < 2.5) {
      const dx = Math.abs(cx - 2.75);
      const dzTop = Math.abs(cz - -1.0);
      const dzBot = Math.abs(cz - 2.5);
      if (dx <= dzTop && dx <= dzBot) cx = 2.75;
      else if (dzTop < dzBot) cz = -1.0;
      else cz = 2.5;
    }

    // Nightstand footprint collision
    if (cx < -4.0 && cz > -2.35 && cz < -0.95) {
      cx = -4.0;
    }

    return { x: cx, z: cz };
  }

  /** Syncs 3D scene sky, fog, lights, and wall RGB strips with Light / Dark Glass theme. */
  function applyLightingTheme() {
    if (state.nightMode) {
      scene.background.set('#0f172a');
      scene.fog.color.set('#0f172a');
      hemiLight.intensity = 0.72;
      mainDirLight.intensity = 0.58;
      mainDirLight.color.set('#93c5fd');
      lampLight.intensity = 2.6;
      deskLight.intensity = 2.4;
      furnitureParts.lampShadeMat.emissiveIntensity = 1.25;
      roomParts.skyMat.color.set('#0b132b');
      roomParts.celestialMat.color.set('#e2e8f0');
      roomParts.cloudMat.opacity = 0.18;
      roomParts.rgbStripMat.color.set('#c084fc');
    } else {
      scene.background.set('#dbeafe');
      scene.fog.color.set('#dbeafe');
      hemiLight.intensity = 1.55;
      mainDirLight.intensity = 1.9;
      mainDirLight.color.set('#ffffff');
      lampLight.intensity = 0.55;
      deskLight.intensity = 0.5;
      furnitureParts.lampShadeMat.emissiveIntensity = 0.35;
      roomParts.skyMat.color.set('#60a5fa');
      roomParts.celestialMat.color.set('#fde047');
      roomParts.cloudMat.opacity = 0.95;
      roomParts.rgbStripMat.color.set('#38bdf8');
    }
  }
  applyLightingTheme();

  function clearHover() {
    if (hoveredEntry) {
      hoveredEntry.hovered = false;
      hoveredEntry = null;
    }
    hoveringFloor = false;
    canvas.style.cursor = 'grab';
    onHoverChange(null);
  }

  // ========================
  // PUBLIC SCENE CONTROLS
  // ========================
  function setMode(nextMode) {
    state.mode = nextMode;
    clearHover();
    if (nextMode !== 'cupboard') state.activeLocker = null;

    if (nextMode === 'cupboard') {
      state.lockers.skills = true;
      state.lockers.about = true;
      state.lockers.projects = true;
      state.cupboardOpen = true;
      state.activeLocker = null;
      onQuestEvent?.('cupboard');
      spawnBurst(new THREE.Vector3(0.25, 2.6, -3.2));
      cameraTransition = { pos: cameraPresets.cupboard.pos.clone(), target: cameraPresets.cupboard.target.clone() };
      say('All 3 Lockers open! Browse Skills, About Me, or Projects!');
    } else if (nextMode === 'desk') {
      cameraTransition = { pos: cameraPresets.desk.pos.clone(), target: cameraPresets.desk.target.clone() };
      say('Check out my Dual Monitors, Gaming Chair, Coffee Mug, or Mailbox!');
    } else if (nextMode === 'overview') {
      cameraTransition = { pos: cameraPresets.overview.pos.clone(), target: cameraPresets.overview.target.clone() };
    } else if (nextMode === 'walk') {
      cameraTransition = null;
      waveTimer = 0.9;
      onQuestEvent?.('walk');
      say('Walk Mode! Use WASD, D-Pad, or click the floor!');
    }
    onStateChange({ ...state, lockers: { ...state.lockers } });
  }

  /** Opens one specific cupboard locker (`skills`, `about`, or `projects`) and zooms to it. */
  function focusLocker(key) {
    if (!key || !(key in state.lockers)) return;
    clearHover();
    state.mode = 'cupboard';
    state.activeLocker = key;
    state.lockers.skills = key === 'skills';
    state.lockers.about = key === 'about';
    state.lockers.projects = key === 'projects';
    state.cupboardOpen = true;
    onQuestEvent?.('cupboard');

    // Step avatar aside so it never blocks the zoomed locker view or triggers desk proximity
    const sideX = key === 'skills' ? 2.2 : -2.2;
    walkAvatarTo(sideX, 2.2, new THREE.Vector3(0.25, 0, -4.05));
    roomParts.targetMarkerGroup.visible = false;

    const preset = cameraPresets[`locker-${key}`] || cameraPresets.cupboard;
    cameraTransition = { pos: preset.pos.clone(), target: preset.target.clone() };

    const burstX = key === 'skills' ? -1.48 : key === 'projects' ? 1.63 : -0.1;
    spawnBurst(new THREE.Vector3(burstX, 2.5, -3.2));
    waveTimer = 1.0;

    const prompts = {
      skills: 'Skills Locker open! Click any of the 6 skill icons inside!',
      about: 'About Me Locker open! Click Bio, Resume CV, or Contact inside!',
      projects: 'Projects Locker open! Click any of my 7 real project icons!'
    };
    say(prompts[key]);
    onStateChange({ ...state, lockers: { ...state.lockers } });
  }

  function toggleCupboard(force) {
    const next = typeof force === 'boolean' ? force : !state.cupboardOpen;
    state.lockers.skills = next;
    state.lockers.about = next;
    state.lockers.projects = next;
    state.cupboardOpen = next;
    if (!next) state.activeLocker = null;
    if (next) {
      onQuestEvent?.('cupboard');
      spawnBurst(new THREE.Vector3(0.25, 2.6, -3.2));
    }
    say(next ? 'All 3 Lockers open! Pick Skills, About Me, or Projects!' : 'All 3 Lockers closed!');
    onStateChange({ ...state, lockers: { ...state.lockers } });
  }

  function toggleLocker(key, force) {
    if (!key || !(key in state.lockers)) return;
    const next = typeof force === 'boolean' ? force : !state.lockers[key];
    state.lockers[key] = next;
    state.cupboardOpen = state.lockers.skills || state.lockers.about || state.lockers.projects;
    if (next) {
      onQuestEvent?.('cupboard');
      const burstX = key === 'skills' ? -1.48 : key === 'projects' ? 1.63 : -0.1;
      spawnBurst(new THREE.Vector3(burstX, 2.6, -3.2));
    }
    const labelMap = { skills: 'Skills', about: 'About Me', projects: 'Projects' };
    say(`${labelMap[key]} Locker ${next ? 'opened' : 'closed'}!`);
    onStateChange({ ...state, lockers: { ...state.lockers } });
  }

  function toggleNightMode(force) {
    state.nightMode = typeof force === 'boolean' ? force : !state.nightMode;
    applyLightingTheme();
    say(state.nightMode ? 'Neon Night Mode activated!' : 'Sunny Light Glass Mode!');
    onStateChange({ ...state });
  }

  function setMotionPaused(paused) {
    state.motionPaused = paused;
    onStateChange({ ...state });
  }

  function setAvatarPreset(index) {
    state.avatarPresetIndex = index;
    avatar.setPreset(PROFILE.avatarPresets[index]);
    waveTimer = 1.2;
    say(`Looking sharp in ${PROFILE.avatarPresets[index].name}!`);
    onStateChange({ ...state });
  }

  function setVisitorName(name) {
    state.visitorName = name.trim();
    const who = state.visitorName ? `, ${state.visitorName}` : '';
    waveTimer = 1.5;
    say(`Nice to meet you${who}! Let's explore my room!`);
    onStateChange({ ...state });
  }

  // ========================
  // AVATAR POSES & ACTIONS
  // ========================
  function standUpFromFurniture(silent = false) {
    if (avatarPose === 'stand') return;
    const prev = avatarPose;
    avatarPose = 'stand';
    if (prev === 'sleep') {
      avatar.root.position.set(-2.55, 0, 1.55);
      avatar.root.rotation.y = Math.PI / 2;
      if (!silent) say('Woke up refreshed!');
    } else if (prev === 'sit') {
      avatar.root.position.set(2.7, 0, 0.75);
      avatar.root.rotation.y = -Math.PI / 2;
      if (!silent) say('Stood up from the table!');
    }
  }

  function sitAtTable() {
    walkTarget = null;
    faceTarget = null;
    pendingArrivalAction = null;
    roomParts.targetMarkerGroup.visible = false;
    isAirborne = false;
    velocityY = 0;
    danceTimer = 0;
    avatarPose = 'sit';
    avatar.root.position.set(3.52, 0, 0.75);
    avatar.root.rotation.y = Math.PI / 2;
    spawnBurst(new THREE.Vector3(3.52, 1.5, 0.75), ['#38bdf8', '#a855f7']);
    say('Sitting at Table! Click Monitors or press E to stand up!');
  }

  function sleepOnBed() {
    walkTarget = null;
    faceTarget = null;
    pendingArrivalAction = null;
    roomParts.targetMarkerGroup.visible = false;
    isAirborne = false;
    velocityY = 0;
    danceTimer = 0;
    avatarPose = 'sleep';
    avatar.root.position.set(-4.15, 0, 2.35);
    avatar.root.rotation.y = 0;
    say('Zzz... Sleeping on Bed! Press E or WASD to wake up!');
  }

  function triggerJump() {
    if (avatarPose !== 'stand') standUpFromFurniture(true);
    if (!isAirborne) {
      velocityY = 5.4;
      isAirborne = true;
    }
  }

  function triggerWave(msg) {
    if (avatarPose !== 'stand') standUpFromFurniture(true);
    waveTimer = 1.5;
    spawnBurst(avatar.root.position.clone().add(new THREE.Vector3(0, 2.0, 0)), ['#fde047', '#38bdf8']);
    if (msg) say(msg);
  }

  function triggerDance(msg) {
    if (avatarPose !== 'stand') standUpFromFurniture(true);
    danceTimer = 3.2;
    spawnBurst(avatar.root.position.clone().add(new THREE.Vector3(0, 2.0, 0)));
    if (msg) say(msg);
  }

  function walkAvatarTo(x, z, lookAtPoint = null, arrivalAction = null) {
    if (avatarPose !== 'stand') standUpFromFurniture(true);
    const clamped = clampAvatarPosition(x, z);
    walkTarget = new THREE.Vector3(clamped.x, 0, clamped.z);
    faceTarget = lookAtPoint ? lookAtPoint.clone() : null;
    pendingArrivalAction = arrivalAction;
    roomParts.targetMarkerGroup.position.set(clamped.x, 0, clamped.z);
    roomParts.targetMarkerGroup.visible = true;
    onQuestEvent?.('walk');
  }

  function triggerInteractable(entry) {
    if (!entry) return;

    if (entry.kind === 'wake-up' || entry.kind === 'stand-up') {
      standUpFromFurniture();
      return;
    }

    if (entry.kind === 'bed') {
      if (avatarPose === 'sleep') {
        standUpFromFurniture();
        return;
      }
      const d = Math.hypot(avatar.root.position.x - -2.55, avatar.root.position.z - 1.55);
      if (d <= 2.3) sleepOnBed();
      else {
        walkAvatarTo(-2.55, 1.55, new THREE.Vector3(-4.15, 0, 1.55), 'sleep');
        say('Walking over to take a nap!');
      }
      return;
    }

    if (entry.kind === 'sit-table') {
      if (avatarPose === 'sit') {
        standUpFromFurniture();
        return;
      }
      const d = Math.hypot(avatar.root.position.x - 2.7, avatar.root.position.z - 0.75);
      if (d <= 2.3) sitAtTable();
      else {
        walkAvatarTo(2.7, 0.75, new THREE.Vector3(4.55, 0, 0.75), 'sit');
        say('Walking over to sit at the table!');
      }
      return;
    }

    const staySeatedAtDesk =
      avatarPose === 'sit' && (entry.kind === 'terminal' || entry.kind === 'mug' || entry.kind === 'contact');
    if (entry.walkTo && state.mode !== 'cupboard' && !staySeatedAtDesk) {
      walkAvatarTo(entry.walkTo.x, entry.walkTo.z, entry.faceAt || null);
    }

    if (entry.kind === 'locker-door') {
      toggleLocker(entry.payload?.key);
      waveTimer = 1.0;
      return;
    }
    if (entry.kind === 'cupboard-door') {
      toggleCupboard();
      waveTimer = 1.0;
      return;
    }
    if (entry.kind === 'toggle-night' || entry.kind === 'window') {
      toggleNightMode();
      waveTimer = 0.9;
      return;
    }
    if (entry.kind === 'pet') {
      petSpinTimer = 1.5;
      waveTimer = 0.8;
      say('BloxByte says: "Beep boop! Open the Cupboard for 3D projects!"');
      return;
    }
    if (entry.kind === 'mug') {
      state.coffeeCount += 1;
      walkBoostTimer = 6.0;
      if (avatarPose === 'stand') triggerJump();
      spawnBurst(avatar.root.position.clone().add(new THREE.Vector3(0, 1.8, 0)), ['#f59e0b', '#fef08a', '#ef4444']);
      say(`Coffee #${state.coffeeCount}! +35% Walk Speed Boost!`);
      onStateChange({ ...state });
      return;
    }
    if (entry.kind === 'avatar-emote') {
      const who = state.visitorName ? ` ${state.visitorName}` : '';
      onQuestEvent?.('about');
      triggerDance(`Hey${who}! Doing a Roblox victory dance for you!`);
      onOpenItem({ kind: 'about', payload: null, id: entry.id });
      return;
    }
    if (entry.kind === 'about') {
      const who = state.visitorName ? `, ${state.visitorName}` : '';
      if (avatarPose === 'stand') waveTimer = 1.4;
      onQuestEvent?.('about');
      say(`Hey${who}! Let's chat in the About Me board!`);
      onOpenItem({ kind: 'about', payload: null, id: entry.id });
      return;
    }
    if (entry.kind === 'terminal') {
      if (avatarPose === 'stand') waveTimer = 1.0;
      say('Booting ShubhamOS Dev Terminal... Try typing a command!');
      onOpenItem({ kind: 'terminal', payload: null, id: entry.id });
      return;
    }

    if (avatarPose === 'stand') waveTimer = 1.0;
    if (entry.kind === 'project') {
      onQuestEvent?.('project');
      say(`Inspecting ${entry.payload?.title || 'Project'}!`);
    } else if (entry.kind === 'skill') {
      say(`Checking ${entry.payload?.title || 'Skills'} stats!`);
    } else if (entry.kind === 'resume') {
      say('Opening my Resume Clipboard!');
    } else if (entry.kind === 'contact') {
      say('Opening the Desk Walkie-Talkie Mailbox!');
    }
    onOpenItem({ kind: entry.kind, payload: entry.payload, id: entry.id });
  }

  // ========================
  // RAYCASTING, PROXIMITY & INPUT EVENTS
  // ========================
  function raycastScene(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);

    const hits = raycaster.intersectObjects(scene.children, true);
    let hitEntry = null;
    let fallbackDoor = null;
    let floorPoint = null;

    for (const hit of hits) {
      const entry = hit.object.userData?.interactable;
      if (entry) {
        // Items inside a closed locker cannot be clicked until that locker opens
        if (entry.locker && !state.lockers[entry.locker]) continue;

        // An already-open locker door must never block clicks on project/skill/about icons inside
        if (entry.kind === 'locker-door') {
          const doorKey = entry.payload?.key;
          if (doorKey && state.lockers[doorKey]) continue;
          if (!fallbackDoor) fallbackDoor = entry;
          continue;
        }

        hitEntry = entry;
        break;
      }
      if (!floorPoint && hit.object.userData?.walkSurface) {
        floorPoint = hit.point.clone();
      }
    }
    return { hitEntry: hitEntry || fallbackDoor, floorPoint };
  }

  function updateHover(clientX, clientY) {
    const { hitEntry, floorPoint } = raycastScene(clientX, clientY);
    if (hoveredEntry !== hitEntry || (!hitEntry && hoveringFloor !== Boolean(floorPoint))) {
      if (hoveredEntry) hoveredEntry.hovered = false;
      hoveredEntry = hitEntry;
      if (hoveredEntry) hoveredEntry.hovered = true;
      hoveringFloor = !hitEntry && Boolean(floorPoint);

      if (hoveredEntry) {
        canvas.style.cursor = 'pointer';
        onHoverChange({ label: hoveredEntry.label, hint: hoveredEntry.hint });
      } else if (hoveringFloor) {
        canvas.style.cursor = 'crosshair';
        onHoverChange({
          label: 'Bedroom Floor',
          hint: 'Click anywhere on the floor to walk your Avatar here'
        });
      } else {
        canvas.style.cursor = 'grab';
        onHoverChange(null);
      }
    }
  }

  function onPointerMove(e) {
    updateHover(e.clientX, e.clientY);
  }

  function onPointerDown(e) {
    if (e.button !== 0) return;
    pointerDownPos = { x: e.clientX, y: e.clientY };
    if (state.mode !== 'walk') cameraTransition = null;
  }

  function onPointerUp(e) {
    if (e.button !== 0) return;
    const dist = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
    if (dist < 18) {
      const { hitEntry, floorPoint } = raycastScene(e.clientX, e.clientY);
      if (hitEntry) {
        e.stopPropagation();
        triggerInteractable(hitEntry);
      } else if (floorPoint && state.mode !== 'cupboard') {
        e.stopPropagation();
        walkAvatarTo(floorPoint.x, floorPoint.z);
        say('Walking over there!');
      }
    }
  }

  function onKeyDown(e) {
    const tag = document.activeElement?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || document.querySelector('dialog[open]')) return;

    keys.add(e.code);
    if (e.code === 'Space') {
      e.preventDefault();
      triggerJump();
    }
    if (e.code === 'KeyE') {
      const prox = getClosestProximity();
      if (prox) triggerInteractable(prox);
    }
  }

  function onKeyUp(e) {
    keys.delete(e.code);
  }

  const proximityTargets = [
    {
      id: 'prox-cupboard',
      pos: new THREE.Vector3(0.25, 0, -2.45),
      radius: 2.35,
      getEntry: () => ({
        kind: 'cupboard-door',
        label: state.cupboardOpen ? 'Close Portfolio Cupboard' : 'Open Portfolio Cupboard',
        actionText: state.cupboardOpen ? 'Close Cupboard' : 'Use Cupboard'
      })
    },
    {
      id: 'prox-monitors',
      pos: new THREE.Vector3(2.85, 0, -0.25),
      radius: 1.65,
      getEntry: () => ({ kind: 'terminal', label: 'Open Dev Terminal', actionText: 'Use Monitors' })
    },
    {
      id: 'prox-table',
      pos: new THREE.Vector3(2.85, 0, 1.05),
      radius: 1.7,
      getEntry: () => ({ kind: 'sit-table', label: 'Sit at Table', actionText: 'Use Table (Sit)' })
    },
    {
      id: 'prox-bed',
      pos: new THREE.Vector3(-2.55, 0, 1.55),
      radius: 2.1,
      getEntry: () => ({ kind: 'bed', label: 'Sleep on Bed', actionText: 'Use Bed (Sleep)' })
    },
    {
      id: 'prox-lamp',
      pos: new THREE.Vector3(-4.1, 0, -1.6),
      radius: 1.9,
      getEntry: () => ({
        kind: 'toggle-night',
        label: state.nightMode ? 'Switch Lamp to Light Glass' : 'Switch Lamp to Dark Glass',
        actionText: 'Toggle Lamp'
      })
    },
    {
      id: 'prox-poster',
      pos: new THREE.Vector3(3.45, 0, -3.2),
      radius: 2.1,
      getEntry: () => ({
        kind: 'about',
        label: 'Chat on ABOUT_ME.txt Board',
        actionText: 'Interact with About Board'
      })
    }
  ];

  function getClosestProximity() {
    if (avatarPose === 'sleep') {
      return { id: 'prox-wake', kind: 'wake-up', label: 'Wake Up from Bed', actionText: 'Wake Up' };
    }
    if (avatarPose === 'sit') {
      return { id: 'prox-stand', kind: 'stand-up', label: 'Stand Up from Table', actionText: 'Stand Up' };
    }
    let best = null;
    let bestDist = Infinity;
    for (const target of proximityTargets) {
      const d = Math.hypot(avatar.root.position.x - target.pos.x, avatar.root.position.z - target.pos.z);
      if (d <= target.radius && d < bestDist) {
        bestDist = d;
        best = target.getEntry();
        best.id = target.id;
      }
    }
    return best;
  }

  function onResize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  }

  canvas.addEventListener('pointermove', onPointerMove);
  canvas.addEventListener('pointerdown', onPointerDown);
  canvas.addEventListener('pointerup', onPointerUp);
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  window.addEventListener('resize', onResize);

  const mqlMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const handleMotionPref = (e) => {
    state.reducedMotion = e.matches;
    onStateChange({ ...state });
  };
  mqlMotion.addEventListener('change', handleMotionPref);

  // ========================
  // 8. 60FPS RENDER LOOP
  // ========================
  const clock = new THREE.Clock();
  let rafId = 0;

  function animate() {
    rafId = requestAnimationFrame(animate);
    const dt = Math.min(clock.getDelta(), 0.05);
    const elapsed = clock.elapsedTime;
    const effectiveReduced = state.reducedMotion || state.motionPaused;

    // 1. 3-Locker Doors Smooth Spring
    const doorLerp = effectiveReduced ? 1 : Math.min(1, dt * 7.5);
    cupboardParts.doors.skills.rotation.y = THREE.MathUtils.lerp(
      cupboardParts.doors.skills.rotation.y,
      state.lockers.skills ? -Math.PI * 0.62 : 0,
      doorLerp
    );
    cupboardParts.doors.about.rotation.y = THREE.MathUtils.lerp(
      cupboardParts.doors.about.rotation.y,
      state.lockers.about ? -Math.PI * 0.56 : 0,
      doorLerp
    );
    cupboardParts.doors.projects.rotation.y = THREE.MathUtils.lerp(
      cupboardParts.doors.projects.rotation.y,
      state.lockers.projects ? Math.PI * 0.62 : 0,
      doorLerp
    );

    const anyLockerOpen = state.lockers.skills || state.lockers.about || state.lockers.projects;
    const targetCupLight = anyLockerOpen ? (state.nightMode ? 3.2 : 2.3) : 0;
    cupboardLight.intensity = THREE.MathUtils.lerp(cupboardLight.intensity, targetCupLight, doorLerp);

    // 2. Interactable hover pop-out, scale & emissive highlight
    for (const entry of interactables) {
      const popZ = entry.hovered ? entry.baseZ + entry.hoverPopZ : entry.baseZ;
      const targetScale = entry.hovered ? entry.hoverScale : 1;
      const factor = effectiveReduced ? 1 : Math.min(1, dt * 12);
      entry.group.position.z = THREE.MathUtils.lerp(entry.group.position.z, popZ, factor);
      entry.group.scale.lerp(
        new THREE.Vector3(
          entry.baseScale.x * targetScale,
          entry.baseScale.y * targetScale,
          entry.baseScale.z * targetScale
        ),
        factor
      );
      if (entry.emissiveTargets) {
        for (const t of entry.emissiveTargets) {
          const targetEmissive = entry.hovered ? Math.max(t.baseEmissive + 0.36, 0.42) : t.baseEmissive;
          t.mat.emissiveIntensity = THREE.MathUtils.lerp(t.mat.emissiveIntensity, targetEmissive, factor);
        }
      }
    }

    // 3. Spin Skill Cubes, Coffee Steam, Target Ring, Clouds & Night RGB
    if (!effectiveReduced) {
      for (const s of cupboardParts.animatedSpinners) {
        s.mesh.rotation.y += dt * s.speed;
        s.mesh.position.y = s.baseY + Math.sin(elapsed * 2.2 + s.speed) * 0.045;
      }
      for (const p of furnitureParts.steamParticles) {
        const cycle = (elapsed * 0.7 + p.offset) % 1;
        p.mesh.position.y = 0.18 + cycle * 0.52;
        p.mesh.material.opacity = (1 - cycle) * 0.55;
        p.mesh.rotation.y = elapsed * 1.4;
      }
      if (roomParts.targetMarkerGroup.visible) {
        const pulse = 1 + Math.sin(elapsed * 8) * 0.14;
        roomParts.markerRing.scale.set(pulse, pulse, 1);
        roomParts.markerDot.rotation.y += dt * 3;
      }
      roomParts.cloud1.position.x = -0.35 + Math.sin(elapsed * 0.45) * 0.25;
      roomParts.cloud2.position.x = 0.15 + Math.cos(elapsed * 0.35) * 0.25;
      if (state.nightMode) {
        const hue = (elapsed * 0.08) % 1;
        roomParts.rgbStripMat.color.setHSL(hue, 0.9, 0.62);
      }
    }

    // 4. Celebration Confetti Particles
    for (let i = burstParticles.length - 1; i >= 0; i--) {
      const bp = burstParticles[i];
      bp.vy -= 9.5 * dt;
      bp.mesh.position.x += bp.vx * dt;
      bp.mesh.position.y += bp.vy * dt;
      bp.mesh.position.z += bp.vz * dt;
      bp.mesh.rotation.x += dt * 6;
      bp.mesh.rotation.y += dt * 6;
      bp.life -= dt * 1.15;
      bp.mesh.material.opacity = Math.max(0, bp.life);
      if (bp.life <= 0) {
        scene.remove(bp.mesh);
        bp.mesh.material.dispose();
        burstParticles.splice(i, 1);
      }
    }

    // 5. Avatar Walking Physics (WASD / D-Pad / Click-to-Walk)
    let isWalking = false;
    const speed = walkBoostTimer > 0 ? 5.3 : 3.9;

    let moveX = virtualMove.x;
    let moveZ = virtualMove.z;
    if (!document.querySelector('dialog[open]')) {
      if (keys.has('KeyW') || keys.has('ArrowUp')) moveZ -= 1;
      if (keys.has('KeyS') || keys.has('ArrowDown')) moveZ += 1;
      if (keys.has('KeyA') || keys.has('ArrowLeft')) moveX -= 1;
      if (keys.has('KeyD') || keys.has('ArrowRight')) moveX += 1;
    }

    if (moveX !== 0 || moveZ !== 0) {
      if (avatarPose !== 'stand') standUpFromFurniture(true);
      walkTarget = null;
      faceTarget = null;
      pendingArrivalAction = null;
      roomParts.targetMarkerGroup.visible = false;
      isWalking = true;
      danceTimer = 0;
      onQuestEvent?.('walk');

      const len = Math.hypot(moveX, moveZ);
      const nx = moveX / len;
      const nz = moveZ / len;
      const next = clampAvatarPosition(avatar.root.position.x + nx * speed * dt, avatar.root.position.z + nz * speed * dt);
      avatar.root.position.x = next.x;
      avatar.root.position.z = next.z;

      const targetAngle = Math.atan2(nx, nz);
      let diff = targetAngle - avatar.root.rotation.y;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      avatar.root.rotation.y += diff * Math.min(1, dt * 14);
    } else if (walkTarget) {
      const dx = walkTarget.x - avatar.root.position.x;
      const dz = walkTarget.z - avatar.root.position.z;
      const dist = Math.hypot(dx, dz);

      if (dist > 0.12) {
        isWalking = true;
        danceTimer = 0;
        const nx = dx / dist;
        const nz = dz / dist;
        const step = Math.min(dist, speed * dt);
        const next = clampAvatarPosition(avatar.root.position.x + nx * step, avatar.root.position.z + nz * step);
        avatar.root.position.x = next.x;
        avatar.root.position.z = next.z;

        const targetAngle = Math.atan2(nx, nz);
        let diff = targetAngle - avatar.root.rotation.y;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        avatar.root.rotation.y += diff * Math.min(1, dt * 14);
      } else {
        walkTarget = null;
        roomParts.targetMarkerGroup.visible = false;
        if (pendingArrivalAction === 'sleep') sleepOnBed();
        else if (pendingArrivalAction === 'sit') sitAtTable();
        pendingArrivalAction = null;
      }
    } else if (faceTarget) {
      const dx = faceTarget.x - avatar.root.position.x;
      const dz = faceTarget.z - avatar.root.position.z;
      const targetAngle = Math.atan2(dx, dz);
      let diff = targetAngle - avatar.root.rotation.y;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      avatar.root.rotation.y += diff * Math.min(1, dt * 10);
      if (Math.abs(diff) < 0.05) faceTarget = null;
    }

    if (isAirborne) {
      velocityY -= 15.5 * dt;
      avatar.root.position.y += velocityY * dt;
      if (avatar.root.position.y <= 0) {
        avatar.root.position.y = 0;
        velocityY = 0;
        isAirborne = false;
      }
    }

    if (waveTimer > 0) waveTimer = Math.max(0, waveTimer - dt);
    if (danceTimer > 0) danceTimer = Math.max(0, danceTimer - dt);
    if (petSpinTimer > 0) petSpinTimer = Math.max(0, petSpinTimer - dt);
    if (walkBoostTimer > 0) walkBoostTimer = Math.max(0, walkBoostTimer - dt);
    if (speechTimer > 0) {
      speechTimer = Math.max(0, speechTimer - dt);
      if (speechTimer === 0) onSpeechChange?.(null);
    }

    avatar.update(dt, elapsed, {
      isWalking,
      isAirborne,
      waveTimer,
      danceTimer,
      petSpinTimer,
      pose: avatarPose,
      reducedMotion: effectiveReduced
    });

    // 6. Camera Follow (Walk Mode) or Smooth Preset Glide
    if (state.mode === 'walk') {
      const followPos = new THREE.Vector3(
        avatar.root.position.x + 2.4,
        avatar.root.position.y + 3.4,
        avatar.root.position.z + 4.9
      );
      const followTarget = new THREE.Vector3(
        avatar.root.position.x,
        avatar.root.position.y + 1.35,
        avatar.root.position.z - 0.6
      );
      const camFactor = effectiveReduced ? 1 : Math.min(1, dt * 5.5);
      camera.position.lerp(followPos, camFactor);
      controls.target.lerp(followTarget, camFactor);
    } else if (cameraTransition) {
      const factor = effectiveReduced ? 1 : Math.min(1, dt * 5.0);
      camera.position.lerp(cameraTransition.pos, factor);
      controls.target.lerp(cameraTransition.target, factor);
      if (camera.position.distanceTo(cameraTransition.pos) < 0.04) cameraTransition = null;
    }

    // 7. Proximity Check & 2D Speech Bubble Screen Projection
    const prox = state.mode === 'cupboard' ? null : getClosestProximity();
    const nextProxId = prox ? `${prox.id}:${prox.label}` : null;
    if (nextProxId !== lastProximityId) {
      lastProximityId = nextProxId;
      onProximityChange(prox);
    }

    controls.update();
    renderer.render(scene, camera);

    if (speechTimer > 0 && onBubblePosition) {
      const pos2d = avatar.getHeadScreenPosition(camera, window.innerWidth, window.innerHeight);
      onBubblePosition(pos2d);
    }
  }

  animate();

  function dispose() {
    cancelAnimationFrame(rafId);
    canvas.removeEventListener('pointermove', onPointerMove);
    canvas.removeEventListener('pointerdown', onPointerDown);
    canvas.removeEventListener('pointerup', onPointerUp);
    window.removeEventListener('keydown', onKeyDown);
    window.removeEventListener('keyup', onKeyUp);
    window.removeEventListener('resize', onResize);
    mqlMotion.removeEventListener('change', handleMotionPref);
    renderer.dispose();
  }

  return {
    setMode,
    focusLocker,
    toggleCupboard,
    toggleLocker,
    toggleNightMode,
    setMotionPaused,
    setAvatarPreset,
    setVisitorName,
    setVirtualMove: (x, z) => {
      virtualMove.x = x;
      virtualMove.z = z;
    },
    jump: triggerJump,
    wave: triggerWave,
    dance: triggerDance,
    say,
    triggerClosestProximity: () => triggerInteractable(getClosestProximity()),
    getState: () => ({ ...state }),
    dispose
  };
}
