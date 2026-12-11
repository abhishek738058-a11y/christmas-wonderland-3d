"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

interface HeroScene3DProps {
  compact?: boolean;
  accentHex?: string;
}

function createSnowSprite(inner: string, outer: string): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext("2d")!;
  const g = ctx.createRadialGradient(32, 32, 1, 32, 32, 32);
  g.addColorStop(0, inner);
  g.addColorStop(0.4, outer);
  g.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export default function HeroScene3D({ compact = false, accentHex = "#e8c468" }: HeroScene3DProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const reducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    const isMobile = window.innerWidth < 768;
    const lowSpec = isMobile || (navigator.hardwareConcurrency || 4) <= 4;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !lowSpec,
        alpha: true,
        powerPreference: "high-performance"
      });
    } catch {
      return;
    }

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, lowSpec ? 1.25 : 2));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x040b17, 0.045);

    const camera = new THREE.PerspectiveCamera(42, width / Math.max(height, 1), 0.1, 80);
    camera.position.set(compact ? 0 : -0.8, 1.9, compact ? 9.5 : 8.6);
    camera.lookAt(compact ? 0 : 0.8, 1.35, 0);

    // Lighting
    scene.add(new THREE.AmbientLight(0x9dc0e6, 0.65));

    const moonLight = new THREE.DirectionalLight(0xd9ecff, 1.25);
    moonLight.position.set(-5, 9, 6);
    scene.add(moonLight);

    const warmTreeLight = new THREE.PointLight(0xffd278, 5.5, 16);
    warmTreeLight.position.set(1.6, 2.2, 2.4);
    scene.add(warmTreeLight);

    const crimsonRim = new THREE.PointLight(0xc92c46, 2.6, 14);
    crimsonRim.position.set(-2.5, 1.4, -1.5);
    scene.add(crimsonRim);

    const stage = new THREE.Group();
    stage.position.set(compact ? 0 : 1.75, -0.35, 0);
    scene.add(stage);

    // Snow-Covered Ground
    const groundMat = new THREE.MeshStandardMaterial({
      color: 0xdce9f7,
      roughness: 0.78,
      metalness: 0.06
    });
    const ground = new THREE.Mesh(new THREE.CircleGeometry(14, 48), groundMat);
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -0.05;
    stage.add(ground);

    // Golden Reflective Ground Halo
    const halo = new THREE.Mesh(
      new THREE.RingGeometry(1.5, 2.7, 48),
      new THREE.MeshBasicMaterial({
        color: accentHex,
        transparent: true,
        opacity: 0.14,
        side: THREE.DoubleSide
      })
    );
    halo.rotation.x = -Math.PI / 2;
    halo.position.y = -0.02;
    stage.add(halo);

    // 3D Layered Christmas Tree
    const treeGroup = new THREE.Group();
    stage.add(treeGroup);

    const trunk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.34, 0.9, 16),
      new THREE.MeshStandardMaterial({ color: 0x3b2214, roughness: 0.9 })
    );
    trunk.position.y = 0.4;
    treeGroup.add(trunk);

    const pineMat = new THREE.MeshStandardMaterial({
      color: 0x0b422e,
      roughness: 0.65,
      metalness: 0.08
    });

    const tierConfigs = [
      { r: 1.78, h: 1.65, y: 1.25 },
      { r: 1.42, h: 1.45, y: 2.05 },
      { r: 1.08, h: 1.25, y: 2.78 },
      { r: 0.72, h: 1.05, y: 3.42 }
    ];
    tierConfigs.forEach(t => {
      const cone = new THREE.Mesh(new THREE.ConeGeometry(t.r, t.h, 28), pineMat);
      cone.position.y = t.y;
      treeGroup.add(cone);
    });

    // Glowing Star Topper
    const starMat = new THREE.MeshStandardMaterial({
      color: 0xfff3c4,
      emissive: 0xe8c468,
      emissiveIntensity: 1.75,
      roughness: 0.15,
      metalness: 0.9
    });
    const topperStar = new THREE.Mesh(new THREE.OctahedronGeometry(0.32, 0), starMat);
    topperStar.position.y = 4.18;
    treeGroup.add(topperStar);

    // Spiral Glowing Fairy Lights & Ornaments
    const fairyLights: THREE.Mesh[] = [];
    const bulbGeo = new THREE.SphereGeometry(0.055, 10, 10);
    const totalLights = lowSpec ? 34 : 58;
    for (let i = 0; i < totalLights; i++) {
      const t = i / totalLights;
      const angle = t * Math.PI * 10;
      const y = 0.72 + t * 3.1;
      const radius = 1.72 * (1 - t * 0.78);
      const bulbMat = new THREE.MeshStandardMaterial({
        color: 0xfff1c2,
        emissive: 0xf0be59,
        emissiveIntensity: 1.35,
        roughness: 0.2
      });
      const bulb = new THREE.Mesh(bulbGeo, bulbMat);
      bulb.position.set(Math.cos(angle) * radius, y, Math.sin(angle) * radius);
      treeGroup.add(bulb);
      fairyLights.push(bulb);
    }

    const ornamentGeo = new THREE.SphereGeometry(0.11, 16, 16);
    const ornamentPalette = [0xc92a3e, 0xe8c468, 0xf2f6ff];
    const ornamentCount = lowSpec ? 14 : 24;
    for (let i = 0; i < ornamentCount; i++) {
      const t = (i + 0.5) / ornamentCount;
      const angle = i * 2.399;
      const y = 0.8 + t * 2.85;
      const r = 1.65 * (1 - t * 0.75);
      const mat = new THREE.MeshStandardMaterial({
        color: ornamentPalette[i % ornamentPalette.length],
        roughness: 0.18,
        metalness: 0.82
      });
      const orb = new THREE.Mesh(ornamentGeo, mat);
      orb.position.set(Math.cos(angle) * r, y, Math.sin(angle) * r);
      treeGroup.add(orb);
    }

    // 3D Gift Boxes under the Tree
    const gifts = [
      { pos: [-1.15, 0.25, 0.95], size: [0.58, 0.5, 0.58], color: 0xa61c30, ribbon: 0xe8c468 },
      { pos: [1.12, 0.2, 0.88], size: [0.46, 0.4, 0.46], color: 0x0f4c3a, ribbon: 0xfff1c2 },
      { pos: [0.42, 0.18, 1.35], size: [0.38, 0.34, 0.38], color: 0xe8c468, ribbon: 0xa61c30 },
      { pos: [-0.45, 0.22, 1.42], size: [0.44, 0.42, 0.44], color: 0x163963, ribbon: 0xe8c468 }
    ];
    gifts.forEach((g, idx) => {
      const box = new THREE.Mesh(
        new THREE.BoxGeometry(g.size[0], g.size[1], g.size[2]),
        new THREE.MeshStandardMaterial({ color: g.color, roughness: 0.35, metalness: 0.2 })
      );
      box.position.set(g.pos[0], g.pos[1], g.pos[2]);
      box.rotation.y = idx * 0.45;
      const ribMat = new THREE.MeshStandardMaterial({ color: g.ribbon, roughness: 0.22, metalness: 0.82 });
      const r1 = new THREE.Mesh(new THREE.BoxGeometry(g.size[0] + 0.02, g.size[1] + 0.02, 0.07), ribMat);
      const r2 = new THREE.Mesh(new THREE.BoxGeometry(0.07, g.size[1] + 0.02, g.size[2] + 0.02), ribMat);
      box.add(r1, r2);
      stage.add(box);
    });

    // Multi-layered Snowfall Particles
    const snowTex = createSnowSprite("rgba(255,255,255,1)", "rgba(215,235,255,0.4)");
    const snowCount = lowSpec ? 340 : 880;
    const snowPositions = new Float32Array(snowCount * 3);
    const snowSpeeds: number[] = [];
    for (let i = 0; i < snowCount; i++) {
      snowPositions[i * 3] = (Math.random() - 0.5) * 18;
      snowPositions[i * 3 + 1] = Math.random() * 10 - 0.5;
      snowPositions[i * 3 + 2] = (Math.random() - 0.5) * 14;
      snowSpeeds.push(0.45 + Math.random() * 0.9);
    }
    const snowGeo = new THREE.BufferGeometry();
    snowGeo.setAttribute("position", new THREE.BufferAttribute(snowPositions, 3));
    const snowPoints = new THREE.Points(
      snowGeo,
      new THREE.PointsMaterial({
        size: lowSpec ? 0.16 : 0.13,
        map: snowTex,
        transparent: true,
        opacity: 0.85,
        depthWrite: false,
        blending: THREE.AdditiveBlending
      })
    );
    scene.add(snowPoints);

    // Floating Golden Bokeh
    const goldTex = createSnowSprite("rgba(255,244,200,0.95)", "rgba(232,196,104,0.22)");
    const bokehCount = lowSpec ? 18 : 42;
    const bokehPos = new Float32Array(bokehCount * 3);
    for (let i = 0; i < bokehCount; i++) {
      bokehPos[i * 3] = (Math.random() - 0.5) * 14;
      bokehPos[i * 3 + 1] = Math.random() * 6;
      bokehPos[i * 3 + 2] = -2 - Math.random() * 6;
    }
    const bokehGeo = new THREE.BufferGeometry();
    bokehGeo.setAttribute("position", new THREE.BufferAttribute(bokehPos, 3));
    const bokehPoints = new THREE.Points(
      bokehGeo,
      new THREE.PointsMaterial({
        size: 0.72,
        map: goldTex,
        transparent: true,
        opacity: 0.55,
        depthWrite: false,
        blending: THREE.AdditiveBlending
      })
    );
    scene.add(bokehPoints);

    const pointer = { x: 0, y: 0 };
    const onPointerMove = (e: PointerEvent) => {
      pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;
    };
    window.addEventListener("pointermove", onPointerMove);

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / Math.max(h, 1);
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener("resize", onResize);

    const clock = new THREE.Clock();
    let rafId = 0;
    const renderLoop = () => {
      const delta = Math.min(clock.getDelta(), 0.08);
      const t = clock.getElapsedTime();

      if (!reducedMotion) {
        treeGroup.rotation.y = Math.sin(t * 0.25) * 0.14 + pointer.x * 0.28;
        topperStar.rotation.y = t * 1.1;
        stage.rotation.x += (pointer.y * 0.06 - stage.rotation.x) * 0.06;

        fairyLights.forEach((bulb, idx) => {
          const mat = bulb.material as THREE.MeshStandardMaterial;
          mat.emissiveIntensity = 1.0 + 0.65 * Math.sin(t * 3 + idx * 0.5);
        });

        const attr = snowPoints.geometry.getAttribute("position") as THREE.BufferAttribute;
        for (let i = 0; i < snowCount; i++) {
          let y = attr.getY(i) - snowSpeeds[i] * delta;
          let x = attr.getX(i) + Math.sin(t * 0.8 + i) * 0.18 * delta;
          if (y < -0.5) {
            y = 9.5;
            x = (Math.random() - 0.5) * 18;
          }
          attr.setXY(i, x, y);
        }
        attr.needsUpdate = true;
      }

      renderer.render(scene, camera);
      if (!reducedMotion) {
        rafId = requestAnimationFrame(renderLoop);
      }
    };

    renderLoop();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("resize", onResize);
      renderer.dispose();
    };
  }, [compact, accentHex]);

  return (
    <div
      ref={containerRef}
      className="pointer-events-none fixed inset-0 z-0 opacity-95"
      aria-hidden="true"
    />
  );
}
