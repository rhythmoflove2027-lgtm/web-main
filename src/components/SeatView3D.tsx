"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { nearestView } from "@/lib/hall3d";

/**
 * Photo-realistic 360° view from a seat. The panoramas are rendered in Blender
 * (scripts/blender/build_hall.py) from viewpoints spread across the hall; we show the nearest one.
 */
export default function SeatView3D({ seatId }: { seatId: string; selected?: string[] }) {
  const host = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  const view = nearestView(seatId);

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    let disposed = false;
    setReady(false);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(2, window.devicePixelRatio));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    el.appendChild(renderer.domElement);
    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#07030c");
    const camera = new THREE.PerspectiveCamera(70, 1, 0.1, 10);

    let tex: THREE.Texture | null = null;
    new THREE.TextureLoader().load(`/images/views/${view.id}.webp`, (t) => {
      if (disposed) return t.dispose();
      t.mapping = THREE.EquirectangularReflectionMapping;
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = renderer.capabilities.getMaxAnisotropy();
      scene.background = t;
      tex = t;
      setReady(true);
    });

    // The rendered panoramas face the stage at their centre, which three.js maps to +X.
    let yaw = 0;
    let pitch = -0.04;
    let curYaw = 0.35; // small intro pan
    let curPitch = pitch;
    let fov = 70;
    const look = new THREE.Vector3();
    const apply = () => {
      look.set(Math.cos(curPitch) * Math.cos(curYaw), Math.sin(curPitch), Math.cos(curPitch) * Math.sin(curYaw));
      camera.lookAt(look);
    };

    let drag: { x: number; y: number; yaw: number; pitch: number } | null = null;
    const pinch = new Map<number, { x: number; y: number }>();
    let pinchStart = 0;
    const dist = () => {
      const [a, b] = [...pinch.values()];
      return Math.hypot(a.x - b.x, a.y - b.y);
    };
    const down = (e: PointerEvent) => {
      pinch.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pinch.size === 2) pinchStart = dist();
      drag = { x: e.clientX, y: e.clientY, yaw, pitch };
      el.setPointerCapture(e.pointerId);
    };
    const move = (e: PointerEvent) => {
      if (pinch.has(e.pointerId)) pinch.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pinch.size === 2) {
        const d = dist();
        fov = THREE.MathUtils.clamp(fov * (pinchStart / d), 35, 85);
        pinchStart = d;
        return;
      }
      if (!drag) return;
      const k = (fov / 70) * 0.0045;
      yaw = drag.yaw + (e.clientX - drag.x) * k * -1;
      pitch = THREE.MathUtils.clamp(drag.pitch + (e.clientY - drag.y) * k, -1.2, 1.2);
    };
    const up = (e: PointerEvent) => {
      pinch.delete(e.pointerId);
      drag = null;
    };
    const wheel = (e: WheelEvent) => {
      e.preventDefault();
      fov = THREE.MathUtils.clamp(fov + e.deltaY * 0.03, 35, 85);
    };
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
    el.addEventListener("wheel", wheel, { passive: false });

    const resize = () => {
      const w = el.clientWidth;
      const h = el.clientHeight;
      renderer.setSize(w, h);
      camera.aspect = w / h;
      if (w < h && fov === 70) fov = 82;
    };
    const ro = new ResizeObserver(resize);
    ro.observe(el);
    resize();

    let raf = 0;
    const tick = () => {
      curYaw += (yaw - curYaw) * 0.08;
      curPitch += (pitch - curPitch) * 0.1;
      if (Math.abs(camera.fov - fov) > 0.01) {
        camera.fov += (fov - camera.fov) * 0.15;
        camera.updateProjectionMatrix();
      }
      apply();
      renderer.render(scene, camera);
      raf = requestAnimationFrame(tick);
    };
    camera.fov = fov;
    camera.updateProjectionMatrix();
    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      ro.disconnect();
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", up);
      el.removeEventListener("wheel", wheel);
      tex?.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [view.id]);

  return (
    <div ref={host} className={`sv3d${ready ? " ready" : ""}`}>
      {!ready && <div className="sv3d-wait">Setting the stage…</div>}
    </div>
  );
}
