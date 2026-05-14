// client/src/components/FogBackground.tsx
//
// Interactive fog background: animated wave bands that react to touch,
// cursor glow, ambient drifting glow, and tap ripples.
// Direct port of the HTML canvas version — no particles.
//
// REQUIRES:
//   npx expo install @shopify/react-native-skia
//   npx expo install react-native-gesture-handler
//   npx expo install react-native-reanimated
//
// USAGE — place as first child of any screen:
//   <View style={{ flex: 1 }}>
//     <FogBackground />
//     {/* your UI on top — FogBackground is absolutely positioned */}
//   </View>

import React, { useCallback, useRef } from 'react';
import { StyleSheet, View, Dimensions } from 'react-native';
import { Canvas, Skia, useDrawCallback, useTouchHandler } from '@shopify/react-native-skia';

const { width: W, height: H } = Dimensions.get('window');

// ─── Band definitions ────────────────────────────────────────────────────────
const BANDS = Array.from({ length: 9 }, (_, i) => ({
  yBase:     H * (0.08 + i * 0.11),
  phase:     i * 0.71 + 0.3,
  amp:       18 + (i % 4) * 7,
  freq:      0.008 + (i % 3) * 0.002,
  speed:     0.0004 + (i % 5) * 0.00006,
  alpha:     0.04 + (i % 3) * 0.02,
  thickness: H * 0.07 + (i % 4) * H * 0.015,
}));

// ─── Ripple pool ─────────────────────────────────────────────────────────────
interface Ripple { x: number; y: number; age: number; maxAge: number; }

export default function FogBackground() {
  // Mutable refs so the draw callback reads fresh values every frame
  const mouseRef  = useRef({ x: W * 0.45, y: H * 0.35 });
  const targetRef = useRef({ x: W * 0.45, y: H * 0.35 });
  const ripples   = useRef<Ripple[]>([]);
  const frameRef  = useRef(0);

  // ─── Touch handler ──────────────────────────────────────────────────────
  const touchHandler = useTouchHandler({
    onStart: (pt) => {
      targetRef.current = { x: pt.x, y: pt.y };
      ripples.current.push({ x: pt.x, y: pt.y, age: 0, maxAge: 60 });
    },
    onActive: (pt) => {
      targetRef.current = { x: pt.x, y: pt.y };
    },
  });

  // ─── Draw callback — runs every frame ───────────────────────────────────
  const onDraw = useDrawCallback((canvas, info) => {
    frameRef.current += 1;
    const t  = frameRef.current;
    const tg = targetRef.current;
    const ms = mouseRef.current;

    // Smooth lerp toward touch target (matches original 0.045)
    ms.x += (tg.x - ms.x) * 0.045;
    ms.y += (tg.y - ms.y) * 0.045;
    const mx = ms.x, my = ms.y;

    // ── Base gradient ──────────────────────────────────────────────────
    const bgPaint = Skia.Paint();
    bgPaint.setShader(
      Skia.Shader.MakeLinearGradient(
        { x: 0, y: 0 }, { x: 0, y: H },
        [
          Skia.Color('#0d2e5c'),
          Skia.Color('#0a2248'),
          Skia.Color('#071530'),
        ],
        [0, 0.45, 1], 0,
      ),
    );
    canvas.drawRect({ x: 0, y: 0, width: W, height: H }, bgPaint);

    // ── Cursor glow ────────────────────────────────────────────────────
    const glowPaint = Skia.Paint();
    glowPaint.setShader(
      Skia.Shader.MakeRadialGradient(
        { x: mx, y: my }, 200,
        [
          Skia.Color('rgba(80,160,255,0.16)'),
          Skia.Color('rgba(40,100,220,0.07)'),
          Skia.Color('rgba(0,0,0,0)'),
        ],
        [0, 0.5, 1], 0,
      ),
    );
    canvas.drawRect({ x: 0, y: 0, width: W, height: H }, glowPaint);

    // ── Ambient drifting glow ──────────────────────────────────────────
    const ax = W * 0.5 + Math.sin(t * 0.004) * W * 0.3;
    const ay = H * 0.25 + Math.cos(t * 0.003) * H * 0.15;
    const ambPaint = Skia.Paint();
    ambPaint.setShader(
      Skia.Shader.MakeRadialGradient(
        { x: ax, y: ay }, 280,
        [Skia.Color('rgba(60,130,255,0.10)'), Skia.Color('rgba(0,0,0,0)')],
        [0, 1], 0,
      ),
    );
    canvas.drawRect({ x: 0, y: 0, width: W, height: H }, ambPaint);

    // ── Fog bands ──────────────────────────────────────────────────────
    for (const b of BANDS) {
      const distY = Math.abs(my - b.yBase) / H;
      const pushY = (1 - Math.min(distY * 3, 1)) * 22;
      const py    = b.yBase + pushY * Math.sign(b.yBase - my);

      const path = Skia.Path.Make();
      path.moveTo(0, py);
      for (let x = 0; x <= W; x += 6) {
        const mdx       = (mx - x) / W;
        const mousePush = Math.exp(-mdx * mdx * 4) * 18;
        const wy =
          py +
          Math.sin(x * b.freq + t * b.speed + b.phase) * b.amp +
          Math.sin(x * b.freq * 2.3 + t * b.speed * 1.7) * b.amp * 0.3 -
          mousePush;
        path.lineTo(x, wy);
      }
      path.lineTo(W, py + b.thickness);
      path.lineTo(0, py + b.thickness);
      path.close();

      const bandPaint = Skia.Paint();
      bandPaint.setShader(
        Skia.Shader.MakeLinearGradient(
          { x: 0, y: py }, { x: 0, y: py + b.thickness },
          [
            Skia.Color(`rgba(140,200,255,${b.alpha})`),
            Skia.Color(`rgba(100,170,255,${(b.alpha * 0.6).toFixed(3)})`),
            Skia.Color('rgba(0,0,0,0)'),
          ],
          [0, 0.5, 1], 0,
        ),
      );
      canvas.drawPath(path, bandPaint);
    }

    // ── Ripples ────────────────────────────────────────────────────────
    const rList = ripples.current;
    for (let i = rList.length - 1; i >= 0; i--) {
      const rp   = rList[i];
      rp.age    += 1;
      const prog = rp.age / rp.maxAge;

      const rPaint = Skia.Paint();
      rPaint.setStyle(1); // stroke
      rPaint.setStrokeWidth(1.2);
      rPaint.setColor(Skia.Color(`rgba(140,200,255,${((1 - prog) * 0.35).toFixed(3)})`));
      canvas.drawCircle(rp.x, rp.y, prog * 90, rPaint);

      if (rp.age > 8) {
        const prog2  = (rp.age - 8) / rp.maxAge;
        const r2Paint = Skia.Paint();
        r2Paint.setStyle(1);
        r2Paint.setStrokeWidth(0.7);
        r2Paint.setColor(Skia.Color(`rgba(180,220,255,${((1 - prog2) * 0.2).toFixed(3)})`));
        canvas.drawCircle(rp.x, rp.y, prog2 * 60, r2Paint);
      }

      if (rp.age >= rp.maxAge) rList.splice(i, 1);
    }

    // ── Top frost vignette ─────────────────────────────────────────────
    const vtPaint = Skia.Paint();
    vtPaint.setShader(
      Skia.Shader.MakeLinearGradient(
        { x: 0, y: 0 }, { x: 0, y: 60 },
        [Skia.Color('rgba(20,80,180,0.25)'), Skia.Color('rgba(0,0,0,0)')],
        [0, 1], 0,
      ),
    );
    canvas.drawRect({ x: 0, y: 0, width: W, height: 60 }, vtPaint);

    // ── Bottom vignette ────────────────────────────────────────────────
    const vbPaint = Skia.Paint();
    vbPaint.setShader(
      Skia.Shader.MakeLinearGradient(
        { x: 0, y: H - 80 }, { x: 0, y: H },
        [Skia.Color('rgba(0,0,0,0)'), Skia.Color('rgba(5,15,40,0.5)')],
        [0, 1], 0,
      ),
    );
    canvas.drawRect({ x: 0, y: H - 80, width: W, height: 80 }, vbPaint);
  });

  return (
    <Canvas
      style={StyleSheet.absoluteFill}
      onDraw={onDraw}
      onTouch={touchHandler}
    />
  );
}