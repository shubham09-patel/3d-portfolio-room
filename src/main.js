import './styles/main.css';
import { createBedroomScene } from './three/bedroomScene.js';
import { createDialogManager } from './ui/dialogManager.js';
import { createHudController } from './ui/hudController.js';

/**
 * Application Entry Point (`src/main.js`).
 *
 * How everything connects:
 * 1. `hud` controls all floating macOS glass UI panels (Navbar, Dock, Quests, D-Pad, Bubbles).
 * 2. `dialogManager` opens accessible `<dialog>` modals when you click any 3D locker icon or monitor.
 * 3. `sceneController` runs the Three.js 3D Roblox-style bedroom, avatar, and cupboard lockers.
 */
const canvas = document.getElementById('bedroom-canvas');
let sceneController = null;

const hud = createHudController({
  getScene: () => sceneController,
  dialogManager: {
    open: (item) => dialogManager.open(item)
  }
});

const dialogManager = createDialogManager({
  onSelectAvatarPreset: (idx) => sceneController?.setAvatarPreset(idx),
  getAvatarPresetIndex: () => sceneController?.getState().avatarPresetIndex ?? 0,
  onSetVisitorName: (name) => sceneController?.setVisitorName(name),
  getVisitorName: () => sceneController?.getState().visitorName ?? '',
  onTriggerEmote: (type, msg) => {
    if (type === 'highfive') {
      sceneController?.jump();
      sceneController?.wave(msg);
    } else if (type === 'dance') {
      sceneController?.dance(msg);
    }
  },
  onJumpToFile: (item) => {
    sceneController?.toggleCupboard(true);
    dialogManager.open(item);
  },
  onToggleCupboard: (open) => sceneController?.toggleCupboard(open),
  onToggleLocker: (key, open) => sceneController?.toggleLocker(key, open),
  onToggleNight: () => sceneController?.toggleNightMode(),
  onQuestEvent: hud.recordQuest,
  onAnnounce: hud.announce
});

sceneController = createBedroomScene({
  canvas,
  onOpenItem: (item) => dialogManager.open(item),
  onStateChange: hud.syncHudState,
  onHoverChange: hud.setHover,
  onProximityChange: hud.setProximity,
  onSpeechChange: hud.setSpeech,
  onBubblePosition: hud.setBubblePosition,
  onQuestEvent: hud.recordQuest
});

hud.bindEvents();
hud.syncHudState(sceneController.getState());
