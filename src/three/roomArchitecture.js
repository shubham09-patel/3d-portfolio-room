import * as THREE from 'three';
import { createStudTexture, createWoodTexture, createRugTexture, createLabelTexture } from './textures.js';

/**
 * Builds the physical 3D bedroom shell (floor, walls, RGB strips, gamer rug,
 * click-to-walk target ring, sky window with drifting clouds, and ABOUT_ME.txt board).
 *
 * How it works:
 * - Creates Three.js BoxGeometry & PlaneGeometry meshes textured with our procedural
 *   canvas helpers from `textures.js`.
 * - Marks `floor` and `rug` with `userData.walkSurface = true` so raycasting knows
 *   where the user can click to walk the Roblox avatar.
 * - Registers the Window and `ABOUT_ME.txt` wall board as clickable interactables.
 */
export function buildRoomArchitecture({ scene, registerInteractable }) {
  const roomGroup = new THREE.Group();
  roomGroup.name = 'BedroomArchitecture';
  scene.add(roomGroup);

  // 1. Light Maple Wood Floor (clickable walk surface)
  const floorMat = new THREE.MeshStandardMaterial({
    map: createWoodTexture('#e8c8a2', '#dbb386', 5, 5),
    roughness: 0.65,
    metalness: 0.04
  });
  const floor = new THREE.Mesh(new THREE.BoxGeometry(12, 0.3, 10), floorMat);
  floor.position.set(0, -0.15, 0);
  floor.receiveShadow = true;
  floor.userData.walkSurface = true;
  roomGroup.add(floor);

  // 2. Studded Roblox Cutaway Walls (Back & Left open-front studio layout)
  const wallMat = new THREE.MeshStandardMaterial({
    map: createStudTexture('#e2ecfb', { repeatX: 12, repeatY: 5, studContrast: 0.07 }),
    roughness: 0.72
  });

  const backWall = new THREE.Mesh(new THREE.BoxGeometry(12, 5.2, 0.3), wallMat);
  backWall.position.set(0, 2.6, -5.0);
  backWall.receiveShadow = true;

  const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.3, 5.2, 10.3), wallMat);
  leftWall.position.set(-6.0, 2.6, 0);
  leftWall.receiveShadow = true;
  roomGroup.add(backWall, leftWall);

  // 3. Crisp White Baseboards along bottom wall edges
  const trimMat = new THREE.MeshStandardMaterial({
    map: createStudTexture('#f8fafc', { repeatX: 12, repeatY: 1, studContrast: 0.08 }),
    roughness: 0.45
  });
  const backTrim = new THREE.Mesh(new THREE.BoxGeometry(12, 0.28, 0.38), trimMat);
  backTrim.position.set(0, 0.14, -4.96);
  const leftTrim = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.28, 10.2), trimMat);
  leftTrim.position.set(-5.96, 0.14, 0);
  roomGroup.add(backTrim, leftTrim);

  // 4. Upper Wall RGB LED Accent Strips (color-shifts in Dark Glass / Neon Night mode)
  const rgbStripMat = new THREE.MeshBasicMaterial({ color: '#38bdf8' });
  const backRgbStrip = new THREE.Mesh(new THREE.BoxGeometry(11.6, 0.08, 0.08), rgbStripMat);
  backRgbStrip.position.set(0, 4.98, -4.82);
  const leftRgbStrip = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 9.8), rgbStripMat);
  leftRgbStrip.position.set(-5.82, 4.98, 0);
  roomGroup.add(backRgbStrip, leftRgbStrip);

  // 5. Center Checkered Gamer Rug (also clickable to walk)
  const rug = new THREE.Mesh(
    new THREE.BoxGeometry(5.2, 0.05, 3.8),
    new THREE.MeshStandardMaterial({ map: createRugTexture(), roughness: 0.9 })
  );
  rug.position.set(0.2, 0.025, 0.65);
  rug.receiveShadow = true;
  rug.userData.walkSurface = true;
  roomGroup.add(rug);

  // 6. Glowing Floor Target Ring (appears when you click the floor to walk)
  const targetMarkerGroup = new THREE.Group();
  targetMarkerGroup.visible = false;
  scene.add(targetMarkerGroup);

  const markerRing = new THREE.Mesh(
    new THREE.RingGeometry(0.24, 0.36, 24),
    new THREE.MeshBasicMaterial({ color: '#38bdf8', side: THREE.DoubleSide, transparent: true, opacity: 0.9 })
  );
  markerRing.rotation.x = -Math.PI / 2;
  markerRing.position.y = 0.07;

  const markerDot = new THREE.Mesh(
    new THREE.BoxGeometry(0.14, 0.08, 0.14),
    new THREE.MeshBasicMaterial({ color: '#fde047' })
  );
  markerDot.position.y = 0.09;
  targetMarkerGroup.add(markerRing, markerDot);

  // 7. Interactive Sky Window (click to toggle Light Glass / Dark Glass theme)
  const windowGroup = new THREE.Group();
  windowGroup.position.set(-3.72, 2.75, -4.82);
  roomGroup.add(windowGroup);

  const windowFrameMat = new THREE.MeshStandardMaterial({ color: '#e2e8f0', roughness: 0.4 });
  const winFrame = new THREE.Mesh(new THREE.BoxGeometry(2.1, 1.9, 0.14), windowFrameMat);
  const skyMat = new THREE.MeshBasicMaterial({ color: '#60a5fa' });
  const skyPane = new THREE.Mesh(new THREE.PlaneGeometry(1.78, 1.56), skyMat);
  skyPane.position.z = 0.08;

  const barV = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.6, 0.16), windowFrameMat);
  const barH = new THREE.Mesh(new THREE.BoxGeometry(1.82, 0.08, 0.16), windowFrameMat);
  barV.position.z = 0.04;
  barH.position.z = 0.04;

  const celestialMat = new THREE.MeshBasicMaterial({ color: '#fde047' });
  const celestial = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.32, 0.02), celestialMat);
  celestial.position.set(0.5, 0.42, 0.09);

  // Drifting pixel clouds inside window pane
  const cloudMat = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.95 });
  const cloud1 = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.18, 0.02), cloudMat);
  cloud1.position.set(-0.35, 0.28, 0.095);
  const cloud2 = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.15, 0.02), cloudMat);
  cloud2.position.set(0.15, -0.22, 0.095);
  windowGroup.add(winFrame, skyPane, barV, barH, celestial, cloud1, cloud2);

  registerInteractable({
    id: 'bedroom-window',
    kind: 'window',
    label: 'Bedroom Sky Window',
    hint: 'Click to toggle Light Glass Day / Dark Glass Night',
    group: windowGroup,
    hoverPopZ: 0.05,
    hoverScale: 1.03,
    walkTo: new THREE.Vector3(-2.3, 0, -2.5),
    faceAt: new THREE.Vector3(-3.2, 0, -4.8)
  });

  // 8. Interactive ABOUT_ME.txt Wall Board (opens chat + avatar outfit customizer)
  const posterGroup = new THREE.Group();
  posterGroup.position.set(4.25, 2.75, -4.8);
  roomGroup.add(posterGroup);

  const posterFrame = new THREE.Mesh(
    new THREE.BoxGeometry(2.0, 1.5, 0.12),
    new THREE.MeshStandardMaterial({ color: '#f59e0b', roughness: 0.35 })
  );
  posterFrame.castShadow = true;

  const posterFace = new THREE.Mesh(
    new THREE.PlaneGeometry(1.78, 1.28),
    new THREE.MeshBasicMaterial({
      map: createLabelTexture({
        title: 'ABOUT_ME.txt',
        subtitle: 'CLICK TO CHAT & CUSTOMIZE!',
        bg: '#0f172a',
        accent: '#38bdf8'
      })
    })
  );
  posterFace.position.z = 0.065;
  posterGroup.add(posterFrame, posterFace);

  registerInteractable({
    id: 'about-board',
    kind: 'about',
    label: 'ABOUT_ME.txt Interactive Board',
    hint: 'Click or press E to chat with Shubham & customize Avatar!',
    group: posterGroup,
    hoverPopZ: 0.08,
    hoverScale: 1.05,
    walkTo: new THREE.Vector3(2.85, 0, -2.45),
    faceAt: new THREE.Vector3(3.85, 0, -4.8)
  });

  return {
    targetMarkerGroup,
    markerRing,
    markerDot,
    rgbStripMat,
    skyMat,
    celestialMat,
    cloudMat,
    cloud1,
    cloud2
  };
}
