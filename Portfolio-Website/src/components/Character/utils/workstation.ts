import * as THREE from "three";

export interface WorkstationRefs {
  group: THREE.Group;
  screenLight: THREE.Mesh;
  monitor: THREE.Mesh;
}

/**
 * Builds a dark futuristic developer workstation (desk, curved ultrawide monitor,
 * mechanical keyboard, mouse, and ergonomic office chair) around a standalone
 * humanoid character GLB so it integrates seamlessly with the portfolio scene.
 */
export function createDeveloperWorkstation(): WorkstationRefs {
  const group = new THREE.Group();
  group.name = "DeveloperWorkstation";

  const darkMatte = new THREE.MeshStandardMaterial({
    color: 0x12131a,
    roughness: 0.55,
    metalness: 0.25,
  });

  const brushedMetal = new THREE.MeshStandardMaterial({
    color: 0x262838,
    roughness: 0.3,
    metalness: 0.85,
  });

  const chairLeather = new THREE.MeshStandardMaterial({
    color: 0x16171f,
    roughness: 0.65,
    metalness: 0.1,
  });

  const accentGlow = new THREE.MeshStandardMaterial({
    color: 0x9b7dff,
    emissive: 0x9b7dff,
    emissiveIntensity: 1.4,
    roughness: 0.2,
  });

  // --- Modern Desk ---
  const deskGroup = new THREE.Group();
  deskGroup.name = "WorkstationDesk";

  const deskTop = new THREE.Mesh(
    new THREE.BoxGeometry(10.5, 0.32, 4.8),
    darkMatte
  );
  deskTop.position.set(0, 5.2, 3.6);
  deskTop.castShadow = true;
  deskTop.receiveShadow = true;
  deskGroup.add(deskTop);

  // Subtle LED strip along rear edge of desk
  const deskStrip = new THREE.Mesh(
    new THREE.BoxGeometry(10.2, 0.06, 0.08),
    accentGlow
  );
  deskStrip.position.set(0, 5.18, 6.02);
  deskGroup.add(deskStrip);

  // Desk legs
  const legGeo = new THREE.BoxGeometry(0.28, 5.2, 0.28);
  const legPositions: [number, number, number][] = [
    [-4.8, 2.6, 1.5],
    [4.8, 2.6, 1.5],
    [-4.8, 2.6, 5.6],
    [4.8, 2.6, 5.6],
  ];
  legPositions.forEach(([x, y, z]) => {
    const leg = new THREE.Mesh(legGeo, brushedMetal);
    leg.position.set(x, y, z);
    leg.castShadow = true;
    leg.receiveShadow = true;
    deskGroup.add(leg);
  });

  group.add(deskGroup);

  // --- Ultrawide Monitor ---
  const monitorGroup = new THREE.Group();
  monitorGroup.name = "Plane004";

  const standBase = new THREE.Mesh(
    new THREE.BoxGeometry(2.2, 0.14, 1.3),
    brushedMetal
  );
  standBase.position.set(0, 5.43, 5.0);
  monitorGroup.add(standBase);

  const standNeck = new THREE.Mesh(
    new THREE.BoxGeometry(0.32, 2.3, 0.25),
    brushedMetal
  );
  standNeck.position.set(0, 6.6, 5.25);
  monitorGroup.add(standNeck);

  const bezel = new THREE.Mesh(
    new THREE.BoxGeometry(6.8, 2.85, 0.18),
    darkMatte
  );
  bezel.position.set(0, 7.65, 5.05);
  bezel.castShadow = true;
  monitorGroup.add(bezel);

  // Monitor screen mesh (matches GsapScroll expectations)
  const screenMat = new THREE.MeshStandardMaterial({
    name: "Material.027",
    color: 0xffffff,
    emissive: 0x3b2d7a,
    emissiveIntensity: 0.75,
    roughness: 0.18,
    metalness: 0.1,
    transparent: true,
    opacity: 1,
  });
  const monitor = new THREE.Mesh(
    new THREE.PlaneGeometry(6.45, 2.55),
    screenMat
  );
  monitor.name = "WorkstationMonitorScreen";
  monitor.position.set(0, 7.65, 4.94);
  monitor.rotation.y = Math.PI;
  monitorGroup.add(monitor);

  group.add(monitorGroup);

  // Dynamic screenlight mesh (read by lighting.ts & GsapScroll.ts)
  const screenLightMat = new THREE.MeshStandardMaterial({
    color: 0xc8bfff,
    emissive: 0xc8bfff,
    emissiveIntensity: 1.5,
    transparent: true,
    opacity: 1,
  });
  const screenLight = new THREE.Mesh(
    new THREE.PlaneGeometry(6.2, 2.3),
    screenLightMat
  );
  screenLight.name = "screenlight";
  screenLight.position.set(0, 7.65, 4.92);
  screenLight.rotation.y = Math.PI;
  group.add(screenLight);

  // --- Mechanical Keyboard & Mouse ---
  const keyboard = new THREE.Mesh(
    new THREE.BoxGeometry(2.7, 0.14, 0.95),
    brushedMetal
  );
  keyboard.position.set(-0.35, 5.43, 2.85);
  keyboard.castShadow = true;
  group.add(keyboard);

  const keyGlow = new THREE.Mesh(
    new THREE.BoxGeometry(2.5, 0.04, 0.75),
    accentGlow
  );
  keyGlow.position.set(-0.35, 5.51, 2.85);
  group.add(keyGlow);

  const mouse = new THREE.Mesh(
    new THREE.BoxGeometry(0.45, 0.16, 0.72),
    darkMatte
  );
  mouse.position.set(1.65, 5.44, 2.85);
  mouse.castShadow = true;
  group.add(mouse);

  // --- Ergonomic Office Chair ---
  const chairGroup = new THREE.Group();
  chairGroup.name = "OfficeChair";

  const seat = new THREE.Mesh(
    new THREE.BoxGeometry(3.2, 0.42, 3.0),
    chairLeather
  );
  seat.position.set(0, 3.3, -0.5);
  seat.castShadow = true;
  chairGroup.add(seat);

  const backrest = new THREE.Mesh(
    new THREE.BoxGeometry(3.0, 5.4, 0.45),
    chairLeather
  );
  backrest.position.set(0, 6.2, -1.9);
  backrest.rotation.x = -0.08;
  backrest.castShadow = true;
  chairGroup.add(backrest);

  const chairPost = new THREE.Mesh(
    new THREE.CylinderGeometry(0.22, 0.22, 3.1, 16),
    brushedMetal
  );
  chairPost.position.set(0, 1.6, -0.5);
  chairGroup.add(chairPost);

  const chairBase = new THREE.Mesh(
    new THREE.CylinderGeometry(1.7, 1.9, 0.2, 5),
    brushedMetal
  );
  chairBase.position.set(0, 0.12, -0.5);
  chairGroup.add(chairBase);

  group.add(chairGroup);

  return { group, screenLight, monitor };
}
