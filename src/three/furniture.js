import * as THREE from 'three';
import { createStudTexture, createMonitorTexture } from './textures.js';

/**
 * Builds all interactive bedroom furniture around the cupboard:
 * 1. Roblox Studded Bed (click or press E to lie down & sleep)
 * 2. Nightstand & Neon Lamp (click or press E to toggle Light / Dark Glass)
 * 3. Developer Table & Gaming Chair (click or press E to sit at the desk)
 * 4. Dual Glowing Monitors (click or press E to boot ShubhamOS Terminal)
 * 5. Coffee Mug with animated rising steam particles (click for speed boost)
 * 6. Contact Mailbox Walkie-Talkie (opens Contact & Socials modal)
 */
export function buildBedroomFurniture({ scene, registerInteractable }) {
  const steamParticles = [];

  // ========================
  // 1. ROBLOX STUDDED BED
  // ========================
  const bedGroup = new THREE.Group();
  bedGroup.position.set(-4.15, 0, 1.55);
  scene.add(bedGroup);

  const bedFrame = new THREE.Mesh(
    new THREE.BoxGeometry(2.6, 0.45, 3.6),
    new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.4 })
  );
  bedFrame.position.y = 0.225;
  bedFrame.castShadow = true;
  bedFrame.receiveShadow = true;

  const headboard = new THREE.Mesh(
    new THREE.BoxGeometry(2.6, 1.35, 0.24),
    new THREE.MeshStandardMaterial({ color: '#f1f5f9', roughness: 0.4 })
  );
  headboard.position.set(0, 0.675, -1.7);
  headboard.castShadow = true;

  const mattress = new THREE.Mesh(
    new THREE.BoxGeometry(2.36, 0.34, 3.32),
    new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.75 })
  );
  mattress.position.set(0, 0.6, 0.05);

  const blanket = new THREE.Mesh(
    new THREE.BoxGeometry(2.42, 0.38, 2.2),
    new THREE.MeshStandardMaterial({
      map: createStudTexture('#38bdf8', { repeatX: 4, repeatY: 4, studContrast: 0.08 }),
      roughness: 0.6
    })
  );
  blanket.position.set(0, 0.62, 0.64);
  blanket.castShadow = true;

  const pillowGeo = new THREE.BoxGeometry(0.95, 0.24, 0.58);
  const pillowMat = new THREE.MeshStandardMaterial({ color: '#e0f2fe', roughness: 0.7 });
  const pillowL = new THREE.Mesh(pillowGeo, pillowMat);
  pillowL.position.set(-0.56, 0.86, -1.16);
  const pillowR = new THREE.Mesh(pillowGeo, pillowMat);
  pillowR.position.set(0.56, 0.86, -1.16);

  bedGroup.add(bedFrame, headboard, mattress, blanket, pillowL, pillowR);

  registerInteractable({
    id: 'cozy-bed',
    kind: 'bed',
    label: 'Roblox Studded Bed',
    hint: 'Click or press E to sleep on Bed',
    group: bedGroup,
    hoverScale: 1.02,
    walkTo: new THREE.Vector3(-2.55, 0, 1.55),
    faceAt: new THREE.Vector3(-4.15, 0, 1.55)
  });

  // ========================
  // 2. NIGHTSTAND & NEON LAMP
  // ========================
  const nightstandGroup = new THREE.Group();
  nightstandGroup.position.set(-4.85, 0, -1.65);
  scene.add(nightstandGroup);

  const stand = new THREE.Mesh(
    new THREE.BoxGeometry(1.05, 0.95, 1.05),
    new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.4 })
  );
  stand.position.y = 0.475;
  stand.castShadow = true;
  stand.receiveShadow = true;
  nightstandGroup.add(stand);

  const lampGroup = new THREE.Group();
  lampGroup.position.set(0, 0.95, 0);
  nightstandGroup.add(lampGroup);

  const lampBase = new THREE.Mesh(
    new THREE.BoxGeometry(0.32, 0.38, 0.32),
    new THREE.MeshStandardMaterial({ color: '#334155', roughness: 0.4 })
  );
  lampBase.position.y = 0.19;

  const lampShadeMat = new THREE.MeshStandardMaterial({
    color: '#fde047',
    emissive: '#f59e0b',
    emissiveIntensity: 0.35,
    roughness: 0.35
  });
  const lampShade = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.42, 0.56), lampShadeMat);
  lampShade.position.y = 0.56;
  lampShade.castShadow = true;
  lampGroup.add(lampBase, lampShade);

  registerInteractable({
    id: 'night-lamp',
    kind: 'toggle-night',
    label: 'Roblox Neon Lamp',
    hint: 'Click or press E to toggle Light / Dark Glass mode',
    group: lampGroup,
    hoverScale: 1.08,
    walkTo: new THREE.Vector3(-3.6, 0, -1.65),
    faceAt: new THREE.Vector3(-4.85, 0, -1.65)
  });

  // ========================
  // 3. DEVELOPER DESK / TABLE
  // ========================
  const deskGroup = new THREE.Group();
  deskGroup.position.set(4.55, 0, 0.75);
  deskGroup.rotation.y = -Math.PI / 2;
  scene.add(deskGroup);

  const deskTop = new THREE.Mesh(
    new THREE.BoxGeometry(3.1, 0.14, 1.35),
    new THREE.MeshStandardMaterial({
      map: createStudTexture('#f8fafc', { repeatX: 6, repeatY: 3, studContrast: 0.07 }),
      roughness: 0.35
    })
  );
  deskTop.position.y = 1.08;
  deskTop.castShadow = true;
  deskTop.receiveShadow = true;

  const dLegGeo = new THREE.BoxGeometry(0.16, 1.06, 1.15);
  const dLegMat = new THREE.MeshStandardMaterial({ color: '#cbd5e1', roughness: 0.35, metalness: 0.2 });
  const dLegL = new THREE.Mesh(dLegGeo, dLegMat);
  dLegL.position.set(-1.38, 0.53, 0);
  const dLegR = new THREE.Mesh(dLegGeo, dLegMat);
  dLegR.position.set(1.38, 0.53, 0);

  const deskTableGroup = new THREE.Group();
  deskGroup.add(deskTableGroup);
  deskTableGroup.add(deskTop, dLegL, dLegR);

  registerInteractable({
    id: 'dev-table',
    kind: 'sit-table',
    label: 'Developer Table',
    hint: 'Click or press E to sit at Table',
    group: deskTableGroup,
    hoverScale: 1.01,
    walkTo: new THREE.Vector3(2.7, 0, 0.75),
    faceAt: new THREE.Vector3(4.55, 0, 0.75)
  });

  // ========================
  // 4. DUAL MONITORS & KEYBOARD (Opens ShubhamOS Terminal)
  // ========================
  const monitorsGroup = new THREE.Group();
  deskGroup.add(monitorsGroup);

  const mon1 = new THREE.Mesh(
    new THREE.BoxGeometry(1.12, 0.72, 0.08),
    new THREE.MeshStandardMaterial({ color: '#0f172a', roughness: 0.3 })
  );
  mon1.position.set(-0.52, 1.66, -0.34);
  mon1.rotation.y = 0.16;
  const mon1Screen = new THREE.Mesh(
    new THREE.PlaneGeometry(1.0, 0.6),
    new THREE.MeshBasicMaterial({ map: createMonitorTexture('code') })
  );
  mon1Screen.position.z = 0.045;
  mon1.add(mon1Screen);

  const mon2 = new THREE.Mesh(
    new THREE.BoxGeometry(1.12, 0.72, 0.08),
    new THREE.MeshStandardMaterial({ color: '#0f172a', roughness: 0.3 })
  );
  mon2.position.set(0.66, 1.66, -0.34);
  mon2.rotation.y = -0.18;
  const mon2Screen = new THREE.Mesh(
    new THREE.PlaneGeometry(1.0, 0.6),
    new THREE.MeshBasicMaterial({ map: createMonitorTexture('viewport') })
  );
  mon2Screen.position.z = 0.045;
  mon2.add(mon2Screen);

  const keyboard = new THREE.Mesh(
    new THREE.BoxGeometry(0.86, 0.06, 0.3),
    new THREE.MeshStandardMaterial({ color: '#334155', emissive: '#38bdf8', emissiveIntensity: 0.15 })
  );
  keyboard.position.set(0.02, 1.18, 0.2);

  monitorsGroup.add(mon1, mon2, keyboard);

  registerInteractable({
    id: 'dev-monitors',
    kind: 'terminal',
    label: 'Dual-Monitor Dev Terminal',
    hint: 'Click or press E to open ShubhamOS Terminal',
    group: monitorsGroup,
    hoverScale: 1.03,
    walkTo: new THREE.Vector3(2.75, 0, 0.75),
    faceAt: new THREE.Vector3(4.55, 0, 0.75)
  });

  // ========================
  // 5. COFFEE MUG & RISING STEAM
  // ========================
  const mugGroup = new THREE.Group();
  mugGroup.position.set(-1.12, 1.27, 0.25);
  deskGroup.add(mugGroup);

  const mug = new THREE.Mesh(
    new THREE.BoxGeometry(0.22, 0.26, 0.22),
    new THREE.MeshStandardMaterial({ color: '#ef4444', roughness: 0.35 })
  );
  mugGroup.add(mug);

  for (let i = 0; i < 3; i++) {
    const steam = new THREE.Mesh(
      new THREE.BoxGeometry(0.07, 0.07, 0.07),
      new THREE.MeshBasicMaterial({ color: '#e2e8f0', transparent: true, opacity: 0.55 })
    );
    steam.position.set((i - 1) * 0.03, 0.18 + i * 0.15, 0);
    mugGroup.add(steam);
    steamParticles.push({ mesh: steam, offset: i * 1.1 });
  }

  registerInteractable({
    id: 'coffee-mug',
    kind: 'mug',
    label: 'Dev Fuel Coffee Mug',
    hint: 'Click to drink coffee & boost avatar speed!',
    group: mugGroup,
    hoverScale: 1.14,
    walkTo: new THREE.Vector3(2.8, 0, -0.35),
    faceAt: new THREE.Vector3(4.3, 0, -0.35)
  });

  // ========================
  // 6. GAMING CHAIR (Click to sit at table)
  // ========================
  const chairGroup = new THREE.Group();
  chairGroup.position.set(0, 0, 1.05);
  deskGroup.add(chairGroup);

  const chairMat = new THREE.MeshStandardMaterial({ color: '#7c3aed', roughness: 0.45 });
  const chairSeat = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.16, 0.84), chairMat);
  chairSeat.position.y = 0.62;
  const chairBack = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.96, 0.16), chairMat);
  chairBack.position.set(0, 1.14, 0.34);
  const chairPole = new THREE.Mesh(
    new THREE.BoxGeometry(0.16, 0.55, 0.16),
    new THREE.MeshStandardMaterial({ color: '#1e293b' })
  );
  chairPole.position.y = 0.32;
  chairGroup.add(chairSeat, chairBack, chairPole);

  registerInteractable({
    id: 'dev-chair',
    kind: 'sit-table',
    label: 'Gaming Chair & Table',
    hint: 'Click or press E to sit at Table',
    group: chairGroup,
    hoverScale: 1.03,
    walkTo: new THREE.Vector3(2.7, 0, 0.75),
    faceAt: new THREE.Vector3(4.55, 0, 0.75)
  });

  // ========================
  // 7. CONTACT MAILBOX WALKIE-TALKIE
  // ========================
  const mailboxGroup = new THREE.Group();
  mailboxGroup.position.set(1.25, 1.38, 0.34);
  deskGroup.add(mailboxGroup);

  const mailBody = new THREE.Mesh(
    new THREE.BoxGeometry(0.38, 0.42, 0.32),
    new THREE.MeshStandardMaterial({
      color: '#ec4899',
      emissive: '#db2777',
      emissiveIntensity: 0.35,
      roughness: 0.3
    })
  );
  mailBody.castShadow = true;

  const mailAntenna = new THREE.Mesh(
    new THREE.BoxGeometry(0.06, 0.28, 0.06),
    new THREE.MeshStandardMaterial({ color: '#facc15', emissive: '#eab308', emissiveIntensity: 0.5 })
  );
  mailAntenna.position.set(0.1, 0.34, 0);
  mailboxGroup.add(mailBody, mailAntenna);

  registerInteractable({
    id: 'contact-mailbox',
    kind: 'contact',
    label: 'Contact_Mailbox.txt',
    hint: 'Click to send a message or view socials',
    group: mailboxGroup,
    hoverScale: 1.1,
    walkTo: new THREE.Vector3(2.8, 0, 1.85),
    faceAt: new THREE.Vector3(4.3, 0, 1.85)
  });

  return {
    lampShadeMat,
    steamParticles
  };
}
