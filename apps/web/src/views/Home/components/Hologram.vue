<template>
  <canvas ref="hologramRef"></canvas>
</template>

<script setup lang="ts">
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { onBeforeUnmount, onMounted, useTemplateRef } from "vue";

const hologramRef = useTemplateRef<HTMLCanvasElement>("hologramRef");
let cleanup: (() => void) | undefined;

const modelPalette = {
  silver: 0xc1c8d2,
  titanium: 0x727e90,
  graphite: 0x222936,
  lavender: 0x9285ad,
  mistBlue: 0x809eae,
};

const initThree = () => {
  const scene = new THREE.Scene();
  const loader = new GLTFLoader();
  const camera = new THREE.PerspectiveCamera(75, 500 / 250, 0.1, 1000);
  camera.position.set(0, 0, 10);

  const renderer = new THREE.WebGLRenderer({
    canvas: hologramRef.value!,
    antialias: true,
    alpha: true,
    precision: "highp",
    powerPreference: "high-performance",
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(500, 250);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.9;
  renderer.setClearColor(0x000000, 0);

  // Broad studio reflections give metal a readable surface without an HDR download.
  const studio = new RoomEnvironment();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const environment = pmrem.fromScene(studio, 0.04);
  scene.environment = environment.texture;
  scene.environmentIntensity = 0.45;
  studio.dispose();
  pmrem.dispose();

  // Restrained fill preserves the shaded side; the key and rim describe the form.
  const hemisphere = new THREE.HemisphereLight(0xf4f7ff, 0x555f70, 0.3);
  const keyLight = new THREE.DirectionalLight(0xffffff, 2.4);
  keyLight.position.set(-6, 8, 10);
  const fillLight = new THREE.DirectionalLight(0xe8efff, 0.55);
  fillLight.position.set(7, 2, 5);
  const rimLight = new THREE.DirectionalLight(0xffffff, 1.4);
  rimLight.position.set(2, 5, -8);
  scene.add(hemisphere, keyLight, fillLight, rimLight);

  // Rotate only the model so the studio lighting stays fixed in world space.
  const model = new THREE.Group();
  scene.add(model);
  const controls = new OrbitControls(camera, renderer.domElement);
  let mixer: THREE.AnimationMixer | null = null;
  const timer = new THREE.Timer();
  timer.connect(document);
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let disposed = false;

  const disposeModel = (root: THREE.Object3D) => {
    const geometries = new Set<THREE.BufferGeometry>();
    const materials = new Set<THREE.Material>();
    root.traverse((object) => {
      if (!(object instanceof THREE.Mesh)) return;
      geometries.add(object.geometry);
      const meshMaterials = Array.isArray(object.material) ? object.material : [object.material];
      meshMaterials.forEach((material) => materials.add(material));
    });
    geometries.forEach((geometry) => geometry.dispose());
    materials.forEach((material) => material.dispose());
  };

  loader.load("/models/hologram/scene.gltf", (gltf) => {
    if (disposed) {
      disposeModel(gltf.scene);
      return;
    }

    // The asset also bakes red/yellow into vertex colors. Neutralize those colors
    // while preserving their brightness, dark details and the original alpha.
    const materials = new Set<THREE.MeshStandardMaterial>();
    gltf.scene.traverse((object) => {
      if (!(object instanceof THREE.Mesh)) return;
      const colors = object.geometry.getAttribute("color");
      if (colors) {
        for (let index = 0; index < colors.count; index++) {
          const brightness = Math.max(colors.getX(index), colors.getY(index), colors.getZ(index));
          colors.setXYZ(index, brightness, brightness, brightness);
        }
        colors.needsUpdate = true;
      }
      const meshMaterials = Array.isArray(object.material) ? object.material : [object.material];
      meshMaterials.forEach((material) => {
        if (material instanceof THREE.MeshStandardMaterial) materials.add(material);
      });
    });
    materials.forEach((material) => {
      material.emissive.set(0x000000);
      material.emissiveIntensity = 0;
      if (material.name === "constant1") {
        material.color.set(modelPalette.silver);
        material.metalness = 0.72;
        material.roughness = 0.38;
      } else if (material.name === "constant2") {
        material.color.set(modelPalette.lavender);
        material.metalness = 0.5;
        material.roughness = 0.42;
      } else if (material.name === "HoloFillDark") {
        material.color.set(modelPalette.graphite);
        material.metalness = 0.6;
        material.roughness = 0.48;
      }
    });

    // These parts share source materials. Clone only the accents so each keeps
    // its own color and finish without recoloring the main silver body.
    const partFinishes: Record<string, { color: number; metalness: number; roughness: number }> = {
      circle_constant1_0: { color: modelPalette.titanium, metalness: 0.65, roughness: 0.46 },
      circle2_constant2_0: { color: modelPalette.mistBlue, metalness: 0.42, roughness: 0.5 },
    };
    gltf.scene.traverse((object) => {
      if (!(object instanceof THREE.Mesh)) return;
      const finish = partFinishes[object.name];
      if (!finish) return;
      const applyFinish = (material: THREE.Material) => {
        if (!(material instanceof THREE.MeshStandardMaterial)) return material;
        const variant = material.clone();
        variant.color.set(finish.color);
        variant.metalness = finish.metalness;
        variant.roughness = finish.roughness;
        return variant;
      };
      object.material = Array.isArray(object.material)
        ? object.material.map(applyFinish)
        : applyFinish(object.material);
    });
    model.add(gltf.scene);
    gltf.scene.scale.set(4, 4, 4);

    if (gltf.animations && gltf.animations.length > 0) {
      mixer = new THREE.AnimationMixer(gltf.scene);
      gltf.animations.forEach((clip) => {
        const action = mixer!.clipAction(clip);
        action.play();
      });
    }
  });

  renderer.setAnimationLoop(() => {
    timer.update();
    const delta = Math.min(timer.getDelta(), 0.05);
    if (!reducedMotion.matches) {
      mixer?.update(delta);
      model.rotation.y += delta * 0.12;
    }
    controls.update();
    renderer.render(scene, camera);
  });

  return () => {
    disposed = true;
    renderer.setAnimationLoop(null);
    mixer?.stopAllAction();
    controls.dispose();
    timer.dispose();
    disposeModel(model);
    scene.environment = null;
    environment.dispose();
    renderer.dispose();
  };
};

onMounted(() => {
  cleanup = initThree();
});

onBeforeUnmount(() => {
  cleanup?.();
});
</script>
