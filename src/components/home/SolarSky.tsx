"use client";

import { useEffect, useRef, type RefObject } from "react";
import { FRAGMENT, VERTEX } from "./sky-shader";

export interface SkyState {
  elevation: number;
  track: number;
}

/** Draws the hero's sky and solar farm. Stops drawing when it is off screen, and draws only on change for reduced motion. */
export function SolarSky({ state }: { state: RefObject<SkyState> }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const gl = canvas?.getContext("webgl2", { antialias: false, alpha: false, powerPreference: "low-power" });
    if (!canvas || !gl) return; // the CSS sky behind the canvas stays visible

    const compile = (type: number, source: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, source);
      gl.compileShader(s);
      return s;
    };
    const program = gl.createProgram()!;
    gl.attachShader(program, compile(gl.VERTEX_SHADER, VERTEX));
    gl.attachShader(program, compile(gl.FRAGMENT_SHADER, FRAGMENT));
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      console.error("[sky]", gl.getProgramInfoLog(program));
      return;
    }
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(gl.getAttribLocation(program, "p"));
    gl.vertexAttribPointer(gl.getAttribLocation(program, "p"), 2, gl.FLOAT, false, 0, 0);
    const u = Object.fromEntries(["uRes", "uTime", "uSun", "uTrack", "uScroll", "uMouse"].map((n) => [n, gl.getUniformLocation(program, n)]));

    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const small = window.matchMedia("(max-width: 800px)").matches;
    let quality = small ? 1 : Math.min(window.devicePixelRatio || 1, 1.5);
    let frame = 0;
    let visible = true;
    let mouse = [0, 0];
    let eased = [0, 0];
    let last = "";
    let previous = 0;
    let slow = 0;

    const resize = () => {
      canvas.width = Math.max(1, Math.round(canvas.clientWidth * quality));
      canvas.height = Math.max(1, Math.round(canvas.clientHeight * quality));
      gl.viewport(0, 0, canvas.width, canvas.height);
      last = "";
    };

    const draw = (now: number) => {
      frame = requestAnimationFrame(draw);
      if (!visible) return;
      const { elevation, track } = state.current;
      if (still) {
        const key = `${elevation}|${track}`;
        if (key === last) return;
        last = key;
      } else if (previous && now - previous > 42) {
        // Older phones: trade sharpness for smoothness, once or twice.
        if (++slow > 45 && quality > 0.5) {
          quality *= 0.7;
          slow = 0;
          resize();
        }
      } else if (slow > 0) slow--;
      previous = now;
      eased = eased.map((v, i) => v + (mouse[i] - v) * 0.05);
      gl.uniform2f(u.uRes, canvas.width, canvas.height);
      gl.uniform1f(u.uTime, still ? 12 : (now / 1000) % 3600);
      gl.uniform1f(u.uSun, elevation);
      gl.uniform1f(u.uTrack, track);
      gl.uniform1f(u.uScroll, still ? 0 : Math.min(1, window.scrollY / Math.max(1, canvas.clientHeight)));
      gl.uniform2f(u.uMouse, eased[0], eased[1]);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "mouse" && !still) mouse = [(e.clientX / window.innerWidth) * 2 - 1, 1 - (e.clientY / window.innerHeight) * 2];
    };
    const seen = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      previous = 0;
    });
    const sized = new ResizeObserver(resize);
    seen.observe(canvas);
    sized.observe(canvas);
    window.addEventListener("pointermove", onMove, { passive: true });
    resize();
    frame = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(frame);
      seen.disconnect();
      sized.disconnect();
      window.removeEventListener("pointermove", onMove);
      gl.deleteProgram(program);
    };
  }, [state]);

  return <canvas ref={ref} className="sky-canvas" aria-hidden="true" />;
}
