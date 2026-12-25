import type { Quality, Scene3D } from "./scene";
/** Watches real frame times and lowers the picture quality one step at a time when a device cannot keep up. */
export class Pace {
  private t = 0; private n = 0; private skip = 0.7;
  /** Call once a frame with the true time since the last one. Returns true when the canvas must be resized. */
  tick(dt: number, scene: Scene3D): boolean {
    if (dt <= 0 || dt > 1.5 || scene.quality === "min") return false; // a long gap is a hidden tab, not a slow device
    if (this.skip > 0) { this.skip -= dt; return false; }
    this.t += dt; this.n++; if (this.t < 1.2) return false;
    const fps = this.n / this.t; this.t = this.n = 0; if (fps >= 32) return false;
    const next: Quality = scene.quality === "high" && fps > 14 ? "low" : "min"; scene.setQuality(next); this.skip = 0.5; return true;
  }
}
