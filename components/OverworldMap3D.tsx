import React, { useEffect, useRef, useState } from 'react';
import { View, StyleSheet, Dimensions } from 'react-native';
import { GLView } from 'expo-gl';
import { Renderer, TextureLoader } from 'expo-three';
import * as THREE from 'three';

const { width, height } = Dimensions.get('window');

export default function OverworldMap3D() {
  const timeoutRef = useRef<NodeJS.Timeout>();

  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  const onContextCreate = async (gl: any) => {
    // Setup renderer
    const renderer = new Renderer({ gl });
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    // Setup scene
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x87CEEB); // Sky blue

    // Setup isometric camera
    const aspect = width / height;
    const camera = new THREE.PerspectiveCamera(50, aspect, 0.1, 1000);
    camera.position.set(25, 30, 25);
    camera.lookAt(0, 0, 0);

    // Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    scene.add(ambientLight);

    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
    directionalLight.position.set(10, 20, 10);
    directionalLight.castShadow = true;
    directionalLight.shadow.camera.left = -50;
    directionalLight.shadow.camera.right = 50;
    directionalLight.shadow.camera.top = 50;
    directionalLight.shadow.camera.bottom = -50;
    scene.add(directionalLight);

    // Add hemisphere light for better color
    const hemiLight = new THREE.HemisphereLight(0xffffff, 0x444444, 0.4);
    scene.add(hemiLight);

    // Create the three islands
    const nycIsland = createNYCIsland();
    nycIsland.position.set(-18, 0, 0);
    scene.add(nycIsland);

    const romeIsland = createRomeIsland();
    romeIsland.position.set(0, 0, 0);
    scene.add(romeIsland);

    const oceanIsland = createOceanIsland();
    oceanIsland.position.set(18, 0, 0);
    scene.add(oceanIsland);

    // Create floating bridges
    const bridge1 = createBridge();
    bridge1.position.set(-9, 1, 0);
    scene.add(bridge1);

    const bridge2 = createBridge();
    bridge2.position.set(9, 1, 0);
    scene.add(bridge2);

    // Animation loop
    let animationId: number;
    const animate = () => {
      animationId = requestAnimationFrame(animate);

      // Rotate camera slowly for dynamic view
      const time = Date.now() * 0.0001;
      camera.position.x = Math.cos(time) * 30;
      camera.position.z = Math.sin(time) * 30;
      camera.lookAt(0, 2, 0);

      renderer.render(scene, camera);
      gl.endFrameEXP();
    };

    animate();

    return () => {
      cancelAnimationFrame(animationId);
    };
  };

  return (
    <View style={styles.container}>
      <GLView style={styles.glView} onContextCreate={onContextCreate} />
    </View>
  );
}

// NYC World Island - Neon lights, skyscrapers, yellow taxi elements
function createNYCIsland(): THREE.Group {
  const island = new THREE.Group();

  // Platform base
  const platformGeo = new THREE.CylinderGeometry(6, 7, 1.5, 8);
  const platformMat = new THREE.MeshStandardMaterial({
    color: 0x4A4A4A,
    roughness: 0.7,
    metalness: 0.3,
  });
  const platform = new THREE.Mesh(platformGeo, platformMat);
  platform.position.y = -0.75;
  platform.castShadow = true;
  platform.receiveShadow = true;
  island.add(platform);

  // Ground
  const groundGeo = new THREE.CylinderGeometry(6, 6, 0.3, 8);
  const groundMat = new THREE.MeshStandardMaterial({
    color: 0x303030,
    roughness: 0.8,
  });
  const ground = new THREE.Mesh(groundGeo, groundMat);
  ground.position.y = 0.15;
  ground.receiveShadow = true;
  island.add(ground);

  // Skyscrapers (low-poly, stylized)
  const buildings = [
    { x: -2, z: -2, height: 8, color: 0x5A5A6E },
    { x: 2, z: -2, height: 6, color: 0x6A6A7E },
    { x: -2, z: 2, height: 7, color: 0x4A4A5E },
    { x: 2, z: 2, height: 5, color: 0x3A3A4E },
    { x: 0, z: 0, height: 10, color: 0x2A2A3E },
  ];

  buildings.forEach(({ x, z, height, color }) => {
    const buildingGeo = new THREE.BoxGeometry(1.5, height, 1.5);
    const buildingMat = new THREE.MeshStandardMaterial({
      color,
      roughness: 0.6,
      metalness: 0.4,
    });
    const building = new THREE.Mesh(buildingGeo, buildingMat);
    building.position.set(x, height / 2 + 0.3, z);
    building.castShadow = true;
    island.add(building);

    // Neon lights on top
    const neonGeo = new THREE.BoxGeometry(1.6, 0.2, 1.6);
    const neonMat = new THREE.MeshStandardMaterial({
      color: Math.random() > 0.5 ? 0xFF1493 : 0x00FFFF,
      emissive: Math.random() > 0.5 ? 0xFF1493 : 0x00FFFF,
      emissiveIntensity: 1.5,
    });
    const neon = new THREE.Mesh(neonGeo, neonMat);
    neon.position.set(x, height + 0.4, z);
    island.add(neon);
  });

  // Yellow taxi elements
  const taxiGeo = new THREE.BoxGeometry(0.8, 0.5, 1.2);
  const taxiMat = new THREE.MeshStandardMaterial({
    color: 0xFFD700,
    roughness: 0.3,
    metalness: 0.7,
  });
  const taxi = new THREE.Mesh(taxiGeo, taxiMat);
  taxi.position.set(-3, 0.55, 0);
  taxi.rotation.y = Math.PI / 4;
  taxi.castShadow = true;
  island.add(taxi);

  return island;
}

// Rome World Island - Colosseum, columns, warm stone, mediterranean
function createRomeIsland(): THREE.Group {
  const island = new THREE.Group();

  // Platform base
  const platformGeo = new THREE.CylinderGeometry(6, 7, 1.5, 8);
  const platformMat = new THREE.MeshStandardMaterial({
    color: 0xC19A6B,
    roughness: 0.9,
    metalness: 0.1,
  });
  const platform = new THREE.Mesh(platformGeo, platformMat);
  platform.position.y = -0.75;
  platform.castShadow = true;
  platform.receiveShadow = true;
  island.add(platform);

  // Ground - sandstone
  const groundGeo = new THREE.CylinderGeometry(6, 6, 0.3, 8);
  const groundMat = new THREE.MeshStandardMaterial({
    color: 0xD2B48C,
    roughness: 0.95,
  });
  const ground = new THREE.Mesh(groundGeo, groundMat);
  ground.position.y = 0.15;
  ground.receiveShadow = true;
  island.add(ground);

  // Colosseum (simplified, low-poly)
  const colosseumGeo = new THREE.CylinderGeometry(4, 4.5, 4, 12, 1, true);
  const colosseumMat = new THREE.MeshStandardMaterial({
    color: 0xDEB887,
    roughness: 0.9,
    side: THREE.DoubleSide,
  });
  const colosseum = new THREE.Mesh(colosseumGeo, colosseumMat);
  colosseum.position.y = 2.3;
  colosseum.castShadow = true;
  island.add(colosseum);

  // Colosseum arches (windows)
  for (let i = 0; i < 12; i++) {
    const angle = (i / 12) * Math.PI * 2;
    const x = Math.cos(angle) * 4.3;
    const z = Math.sin(angle) * 4.3;

    const archGeo = new THREE.BoxGeometry(0.8, 1.5, 0.3);
    const archMat = new THREE.MeshStandardMaterial({
      color: 0x8B4513,
      roughness: 1,
    });
    const arch = new THREE.Mesh(archGeo, archMat);
    arch.position.set(x, 2, z);
    arch.lookAt(0, 2, 0);
    island.add(arch);
  }

  // Roman columns
  const columnPositions = [
    { x: -3, z: -3 },
    { x: 3, z: -3 },
    { x: -3, z: 3 },
    { x: 3, z: 3 },
  ];

  columnPositions.forEach(({ x, z }) => {
    const columnGeo = new THREE.CylinderGeometry(0.3, 0.35, 3, 8);
    const columnMat = new THREE.MeshStandardMaterial({
      color: 0xF5DEB3,
      roughness: 0.8,
    });
    const column = new THREE.Mesh(columnGeo, columnMat);
    column.position.set(x, 1.8, z);
    column.castShadow = true;
    island.add(column);

    // Column capital
    const capGeo = new THREE.CylinderGeometry(0.4, 0.35, 0.3, 8);
    const cap = new THREE.Mesh(capGeo, columnMat);
    cap.position.set(x, 3.45, z);
    island.add(cap);
  });

  // Mediterranean plants
  const plantGeo = new THREE.ConeGeometry(0.5, 1.5, 4);
  const plantMat = new THREE.MeshStandardMaterial({
    color: 0x228B22,
    roughness: 0.9,
  });
  const plant = new THREE.Mesh(plantGeo, plantMat);
  plant.position.set(5, 1.05, 2);
  island.add(plant);

  return island;
}

// Dolphin/Ocean World Island - Tropical, waterfalls, dolphins, coral, blue crystals
function createOceanIsland(): THREE.Group {
  const island = new THREE.Group();

  // Platform base - coral/rock
  const platformGeo = new THREE.CylinderGeometry(6, 7, 1.5, 8);
  const platformMat = new THREE.MeshStandardMaterial({
    color: 0x4682B4,
    roughness: 0.6,
    metalness: 0.2,
  });
  const platform = new THREE.Mesh(platformGeo, platformMat);
  platform.position.y = -0.75;
  platform.castShadow = true;
  platform.receiveShadow = true;
  island.add(platform);

  // Water surface (semi-transparent)
  const waterGeo = new THREE.CylinderGeometry(5.5, 5.5, 0.3, 16);
  const waterMat = new THREE.MeshStandardMaterial({
    color: 0x00CED1,
    roughness: 0.1,
    metalness: 0.8,
    transparent: true,
    opacity: 0.7,
  });
  const water = new THREE.Mesh(waterGeo, waterMat);
  water.position.y = 0.15;
  island.add(water);

  // Tropical island center
  const islandCenterGeo = new THREE.ConeGeometry(3, 4, 6);
  const islandMat = new THREE.MeshStandardMaterial({
    color: 0x90EE90,
    roughness: 0.9,
  });
  const islandCenter = new THREE.Mesh(islandCenterGeo, islandMat);
  islandCenter.position.y = 2.3;
  islandCenter.castShadow = true;
  island.add(islandCenter);

  // Palm tree
  const trunkGeo = new THREE.CylinderGeometry(0.2, 0.25, 3, 6);
  const trunkMat = new THREE.MeshStandardMaterial({
    color: 0x8B4513,
    roughness: 0.9,
  });
  const trunk = new THREE.Mesh(trunkGeo, trunkMat);
  trunk.position.set(0, 5.8, 0);
  island.add(trunk);

  const leavesGeo = new THREE.ConeGeometry(1.5, 2, 6);
  const leavesMat = new THREE.MeshStandardMaterial({
    color: 0x00FF00,
    roughness: 0.8,
  });
  const leaves = new THREE.Mesh(leavesGeo, leavesMat);
  leaves.position.set(0, 7.8, 0);
  island.add(leaves);

  // Blue crystals
  const crystalPositions = [
    { x: -3, z: 0, height: 2 },
    { x: 3, z: 1, height: 2.5 },
    { x: -2, z: -2, height: 1.8 },
    { x: 2, z: -2, height: 1.5 },
  ];

  crystalPositions.forEach(({ x, z, height }) => {
    const crystalGeo = new THREE.ConeGeometry(0.4, height, 6);
    const crystalMat = new THREE.MeshStandardMaterial({
      color: 0x1E90FF,
      roughness: 0.2,
      metalness: 0.8,
      emissive: 0x1E90FF,
      emissiveIntensity: 0.5,
    });
    const crystal = new THREE.Mesh(crystalGeo, crystalMat);
    crystal.position.set(x, height / 2 + 0.3, z);
    crystal.rotation.y = Math.random() * Math.PI;
    crystal.castShadow = true;
    island.add(crystal);
  });

  // Dolphins (simplified)
  const dolphinGeo = new THREE.SphereGeometry(0.5, 8, 6);
  const dolphinMat = new THREE.MeshStandardMaterial({
    color: 0x4169E1,
    roughness: 0.3,
    metalness: 0.7,
  });
  const dolphin = new THREE.Mesh(dolphinGeo, dolphinMat);
  dolphin.position.set(4, 0.8, 4);
  dolphin.scale.set(1, 0.7, 1.5);
  dolphin.rotation.y = -Math.PI / 4;
  island.add(dolphin);

  // Coral
  const coralGeo = new THREE.DodecahedronGeometry(0.5, 0);
  const coralMat = new THREE.MeshStandardMaterial({
    color: 0xFF6347,
    roughness: 0.9,
  });
  const coral = new THREE.Mesh(coralGeo, coralMat);
  coral.position.set(-4, 0.5, -3);
  island.add(coral);

  const coral2 = new THREE.Mesh(coralGeo, coralMat);
  coral2.position.set(4, 0.5, -4);
  coral2.scale.set(0.7, 0.7, 0.7);
  island.add(coral2);

  return island;
}

// Floating bridges connecting islands
function createBridge(): THREE.Group {
  const bridge = new THREE.Group();

  const bridgeGeo = new THREE.BoxGeometry(8, 0.3, 2);
  const bridgeMat = new THREE.MeshStandardMaterial({
    color: 0x8B7355,
    roughness: 0.9,
  });
  const bridgeMesh = new THREE.Mesh(bridgeGeo, bridgeMat);
  bridgeMesh.castShadow = true;
  bridgeMesh.receiveShadow = true;
  bridge.add(bridgeMesh);

  // Bridge railings
  const railGeo = new THREE.BoxGeometry(8, 0.5, 0.1);
  const railMat = new THREE.MeshStandardMaterial({
    color: 0x654321,
    roughness: 0.8,
  });

  const rail1 = new THREE.Mesh(railGeo, railMat);
  rail1.position.set(0, 0.4, 1);
  bridge.add(rail1);

  const rail2 = new THREE.Mesh(railGeo, railMat);
  rail2.position.set(0, 0.4, -1);
  bridge.add(rail2);

  return bridge;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  glView: {
    flex: 1,
  },
});
