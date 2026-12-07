/**
 * ============================================================================
 * BLOCKY ROBLOX R6 AVATAR & PET COMPANION (`src/three/avatar.js`)
 * ============================================================================
 * Builds Shubham's playable Roblox-style character out of hierarchical
 * Three.js `Group` pivots (hips for legs, shoulders for arms, neck for head)
 * plus a floating `BloxByte` cube pet.
 *
 * Supported procedural poses & animations inside `update()`:
 * - `stand` : Gentle breathing + optional friendly wave or `/e dance` groove
 * - `walk`  : Alternating arm/leg swing + subtle bounce
 * - `jump`  : Arms raised in classic Roblox airborne pose
 * - `sit`   : Seated on the Gaming Chair with typing arms
 * - `sleep` : Lying flat on the Roblox Bed mattress with head on the pillow
 * ============================================================================
 */
import * as THREE from 'three';
import { createAvatarFaceTexture, createStudTexture } from './textures.js';

/**
 * Builds a blocky R6-inspired Roblox Avatar with articulated limb pivots
 * and a tiny floating companion pet cube.
 */
export function createRobloxAvatar(preset) {
  const root = new THREE.Group();
  root.name = 'RobloxAvatar';

  const bodyGroup = new THREE.Group();
  root.add(bodyGroup);

  const materials = {
    skin: new THREE.MeshStandardMaterial({
      color: preset.skin,
      roughness: 0.45,
      metalness: 0.05
    }),
    face: new THREE.MeshStandardMaterial({
      map: createAvatarFaceTexture(preset.skin),
      roughness: 0.4,
      metalness: 0.05
    }),
    torso: new THREE.MeshStandardMaterial({
      map: createStudTexture(preset.torso, { repeatX: 2, repeatY: 2, studContrast: 0.12 }),
      roughness: 0.42,
      metalness: 0.08
    }),
    legs: new THREE.MeshStandardMaterial({
      map: createStudTexture(preset.legs, { repeatX: 1, repeatY: 2, studContrast: 0.12 }),
      roughness: 0.5,
      metalness: 0.05
    }),
    accent: new THREE.MeshStandardMaterial({
      color: preset.accent,
      roughness: 0.35,
      metalness: 0.2
    })
  };

  // Legs (height 0.75, pivot at hip y = 0.75)
  const legGeo = new THREE.BoxGeometry(0.38, 0.75, 0.38);

  const leftLegPivot = new THREE.Group();
  leftLegPivot.position.set(-0.21, 0.75, 0);
  const leftLeg = new THREE.Mesh(legGeo, materials.legs);
  leftLeg.position.y = -0.375;
  leftLeg.castShadow = true;
  leftLeg.receiveShadow = true;
  leftLegPivot.add(leftLeg);

  const rightLegPivot = new THREE.Group();
  rightLegPivot.position.set(0.21, 0.75, 0);
  const rightLeg = new THREE.Mesh(legGeo, materials.legs);
  rightLeg.position.y = -0.375;
  rightLeg.castShadow = true;
  rightLeg.receiveShadow = true;
  rightLegPivot.add(rightLeg);

  // Torso (width 0.84, height 0.85, depth 0.44) -> center y = 1.175
  const torsoGeo = new THREE.BoxGeometry(0.84, 0.85, 0.44);
  const torso = new THREE.Mesh(torsoGeo, materials.torso);
  torso.position.set(0, 1.175, 0);
  torso.castShadow = true;
  torso.receiveShadow = true;

  // Classic chest badge on torso
  const badgeGeo = new THREE.BoxGeometry(0.32, 0.22, 0.04);
  const badge = new THREE.Mesh(badgeGeo, materials.accent);
  badge.position.set(0, 0.12, 0.23);
  torso.add(badge);

  // Arms (pivot at shoulder y = 1.54)
  const armGeo = new THREE.BoxGeometry(0.34, 0.82, 0.36);

  const leftArmPivot = new THREE.Group();
  leftArmPivot.position.set(-0.62, 1.54, 0);
  const leftArm = new THREE.Mesh(armGeo, materials.skin);
  leftArm.position.y = -0.36;
  leftArm.castShadow = true;
  leftArmPivot.add(leftArm);

  const rightArmPivot = new THREE.Group();
  rightArmPivot.position.set(0.62, 1.54, 0);
  const rightArm = new THREE.Mesh(armGeo, materials.skin);
  rightArm.position.y = -0.36;
  rightArm.castShadow = true;
  rightArmPivot.add(rightArm);

  // Head (box with face texture on +Z front face)
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 1.88, 0);

  const headGeo = new THREE.BoxGeometry(0.62, 0.58, 0.58);
  const headMaterials = [
    materials.skin, // +X
    materials.skin, // -X
    materials.skin, // +Y
    materials.skin, // -Y
    materials.face, // +Z (front)
    materials.skin  // -Z
  ];
  const head = new THREE.Mesh(headGeo, headMaterials);
  head.castShadow = true;
  headGroup.add(head);

  // Gamer headphones / visor band
  const bandGeo = new THREE.BoxGeometry(0.68, 0.1, 0.2);
  const band = new THREE.Mesh(bandGeo, materials.accent);
  band.position.set(0, 0.3, 0);
  band.castShadow = true;
  headGroup.add(band);

  const earGeo = new THREE.BoxGeometry(0.1, 0.26, 0.24);
  const earL = new THREE.Mesh(earGeo, materials.accent);
  earL.position.set(-0.34, 0.02, 0);
  const earR = new THREE.Mesh(earGeo, materials.accent);
  earR.position.set(0.34, 0.02, 0);
  headGroup.add(earL, earR);

  // Tiny floating Roblox Pet Companion
  const petGroup = new THREE.Group();
  petGroup.position.set(-0.95, 2.05, -0.35);

  const petMat = new THREE.MeshStandardMaterial({
    color: '#38bdf8',
    emissive: '#0284c7',
    emissiveIntensity: 0.38,
    roughness: 0.25
  });
  const petBody = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.34, 0.34), petMat);
  petBody.castShadow = true;
  petGroup.add(petBody);

  const petEyeGeo = new THREE.BoxGeometry(0.06, 0.08, 0.04);
  const petEyeMat = new THREE.MeshBasicMaterial({ color: '#0f172a' });
  const petEyeL = new THREE.Mesh(petEyeGeo, petEyeMat);
  petEyeL.position.set(-0.08, 0.03, 0.17);
  const petEyeR = new THREE.Mesh(petEyeGeo, petEyeMat);
  petEyeR.position.set(0.08, 0.03, 0.17);
  petGroup.add(petEyeL, petEyeR);

  bodyGroup.add(leftLegPivot, rightLegPivot, torso, leftArmPivot, rightArmPivot, headGroup);
  root.add(petGroup);

  function setPreset(nextPreset) {
    materials.skin.color.set(nextPreset.skin);
    materials.face.map?.dispose();
    materials.face.map = createAvatarFaceTexture(nextPreset.skin);
    materials.face.needsUpdate = true;

    materials.torso.map?.dispose();
    materials.torso.map = createStudTexture(nextPreset.torso, { repeatX: 2, repeatY: 2, studContrast: 0.12 });
    materials.torso.needsUpdate = true;

    materials.legs.map?.dispose();
    materials.legs.map = createStudTexture(nextPreset.legs, { repeatX: 1, repeatY: 2, studContrast: 0.12 });
    materials.legs.needsUpdate = true;

    materials.accent.color.set(nextPreset.accent);
    petMat.color.set(nextPreset.accent);
    petMat.emissive.set(nextPreset.torso);
  }

  let walkPhase = 0;
  const headWorld = new THREE.Vector3();

  function getHeadScreenPosition(camera, width, height) {
    headGroup.getWorldPosition(headWorld);
    headWorld.y += 0.52;
    headWorld.project(camera);
    if (headWorld.z > 1) return null;
    return {
      x: (headWorld.x * 0.5 + 0.5) * width,
      y: (-headWorld.y * 0.5 + 0.5) * height
    };
  }

  function update(dt, elapsed, { isWalking, isAirborne, waveTimer, danceTimer, petSpinTimer, pose = 'stand', reducedMotion }) {
    if (pose === 'sleep') {
      // Lie flat on back on top of the bed mattress with head on the pillow
      bodyGroup.position.set(0, 1.04, 0);
      bodyGroup.rotation.set(-Math.PI / 2, 0, 0);
      leftLegPivot.rotation.set(0, 0, 0);
      rightLegPivot.rotation.set(0, 0, 0);
      leftArmPivot.rotation.set(0, 0, -0.14);
      rightArmPivot.rotation.set(0, 0, 0.14);
      headGroup.rotation.y = reducedMotion ? 0 : Math.sin(elapsed * 1.1) * 0.08;
      if (!reducedMotion) {
        bodyGroup.position.y = 1.04 + Math.sin(elapsed * 1.6) * 0.015;
        petGroup.position.set(-1.1, 1.55 + Math.sin(elapsed * 2.2) * 0.08, -1.1);
        petGroup.rotation.y = Math.sin(elapsed * 1.1) * 0.3;
      }
      return;
    }

    if (pose === 'sit') {
      // Sit neatly on the gaming chair facing the desk monitors & keyboard
      bodyGroup.rotation.set(0, 0, 0);
      bodyGroup.position.set(0, 0.04, 0);
      leftLegPivot.rotation.set(-Math.PI * 0.48, 0, 0);
      rightLegPivot.rotation.set(-Math.PI * 0.48, 0, 0);
      if (reducedMotion) {
        leftArmPivot.rotation.set(-0.9, 0, 0);
        rightArmPivot.rotation.set(-0.9, 0, 0);
        headGroup.rotation.y = 0;
      } else {
        leftArmPivot.rotation.set(-0.9 + Math.sin(elapsed * 9) * 0.08, 0, -0.08);
        rightArmPivot.rotation.set(-0.9 + Math.cos(elapsed * 9) * 0.08, 0, 0.08);
        headGroup.rotation.y = Math.sin(elapsed * 1.4) * 0.15;
        petGroup.position.set(-0.95, 2.02 + Math.sin(elapsed * 2.6) * 0.12, -0.35);
        petGroup.rotation.y = Math.sin(elapsed * 1.3) * 0.35;
      }
      return;
    }

    // Reset sleep/sit transforms back to upright stand pose
    bodyGroup.rotation.x = 0;

    if (reducedMotion) {
      leftLegPivot.rotation.set(0, 0, 0);
      rightLegPivot.rotation.set(0, 0, 0);
      leftArmPivot.rotation.set(0, 0, 0);
      rightArmPivot.rotation.set(0, 0, 0);
      bodyGroup.position.y = 0;
      bodyGroup.rotation.y = 0;
      headGroup.rotation.y = 0;
      petGroup.position.set(-0.95, 2.05, -0.35);
      petGroup.rotation.y = 0.25;
      return;
    }

    // Pet companion bobs & spins if clicked
    petGroup.position.x = -0.95;
    petGroup.position.z = -0.35;
    petGroup.position.y = 2.02 + Math.sin(elapsed * 2.6) * 0.12;
    if (petSpinTimer > 0) {
      petGroup.rotation.y += dt * 12;
    } else {
      petGroup.rotation.y = Math.sin(elapsed * 1.3) * 0.35;
    }

    if (isAirborne) {
      leftArmPivot.rotation.x = THREE.MathUtils.lerp(leftArmPivot.rotation.x, -2.4, 0.18);
      rightArmPivot.rotation.x = THREE.MathUtils.lerp(rightArmPivot.rotation.x, -2.4, 0.18);
      rightArmPivot.rotation.z = THREE.MathUtils.lerp(rightArmPivot.rotation.z, 0.15, 0.18);
      leftLegPivot.rotation.x = THREE.MathUtils.lerp(leftLegPivot.rotation.x, 0.35, 0.18);
      rightLegPivot.rotation.x = THREE.MathUtils.lerp(rightLegPivot.rotation.x, -0.25, 0.18);
      bodyGroup.position.y = 0;
      bodyGroup.rotation.y = THREE.MathUtils.lerp(bodyGroup.rotation.y, 0, 0.2);
      return;
    }

    if (isWalking) {
      walkPhase += dt * 11.5;
      const swing = Math.sin(walkPhase) * 0.82;
      leftLegPivot.rotation.x = swing;
      rightLegPivot.rotation.x = -swing;
      leftArmPivot.rotation.x = -swing * 0.85;
      rightArmPivot.rotation.x = swing * 0.85;
      leftArmPivot.rotation.z = THREE.MathUtils.lerp(leftArmPivot.rotation.z, -0.06, 0.15);
      rightArmPivot.rotation.z = THREE.MathUtils.lerp(rightArmPivot.rotation.z, 0.06, 0.15);
      bodyGroup.position.y = Math.abs(Math.cos(walkPhase)) * 0.07;
      bodyGroup.rotation.y = THREE.MathUtils.lerp(bodyGroup.rotation.y, 0, 0.2);
      headGroup.rotation.y = Math.sin(walkPhase * 0.5) * 0.06;
    } else if (danceTimer > 0) {
      // Classic playful Roblox /e dance groove!
      const beat = elapsed * 10;
      bodyGroup.position.y = Math.abs(Math.sin(beat)) * 0.12;
      bodyGroup.rotation.y = Math.sin(beat * 0.5) * 0.45;
      leftArmPivot.rotation.x = -1.6 + Math.sin(beat) * 0.55;
      rightArmPivot.rotation.x = -1.6 - Math.sin(beat) * 0.55;
      leftArmPivot.rotation.z = -0.35;
      rightArmPivot.rotation.z = 0.35;
      leftLegPivot.rotation.x = Math.sin(beat) * 0.35;
      rightLegPivot.rotation.x = -Math.sin(beat) * 0.35;
      headGroup.rotation.y = Math.sin(beat * 0.5) * 0.25;
    } else {
      const lerpFactor = Math.min(1, dt * 10);
      leftLegPivot.rotation.x = THREE.MathUtils.lerp(leftLegPivot.rotation.x, 0, lerpFactor);
      rightLegPivot.rotation.x = THREE.MathUtils.lerp(rightLegPivot.rotation.x, 0, lerpFactor);
      leftArmPivot.rotation.x = THREE.MathUtils.lerp(
        leftArmPivot.rotation.x,
        Math.sin(elapsed * 1.8) * 0.05,
        lerpFactor
      );
      leftArmPivot.rotation.z = THREE.MathUtils.lerp(leftArmPivot.rotation.z, -0.05, lerpFactor);
      bodyGroup.position.y = Math.sin(elapsed * 2.2) * 0.025;
      bodyGroup.rotation.y = THREE.MathUtils.lerp(bodyGroup.rotation.y, 0, lerpFactor);
      headGroup.rotation.y = Math.sin(elapsed * 0.9) * 0.16;

      if (waveTimer > 0) {
        rightArmPivot.rotation.x = THREE.MathUtils.lerp(rightArmPivot.rotation.x, -2.5, 0.25);
        rightArmPivot.rotation.z = 0.35 + Math.sin(elapsed * 14) * 0.35;
      } else {
        rightArmPivot.rotation.x = THREE.MathUtils.lerp(
          rightArmPivot.rotation.x,
          -Math.sin(elapsed * 1.8) * 0.05,
          lerpFactor
        );
        rightArmPivot.rotation.z = THREE.MathUtils.lerp(rightArmPivot.rotation.z, 0.05, lerpFactor);
      }
    }
  }

  return {
    root,
    bodyGroup,
    petGroup,
    setPreset,
    getHeadScreenPosition,
    update
  };
}
