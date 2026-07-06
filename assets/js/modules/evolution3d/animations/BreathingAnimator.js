export class BreathingAnimator {
  constructor(model) {
    this.model = model;
    this.isBreathing = false;
    this.tl = null;
  }

  start() {
    if (this.isBreathing || !this.model || !window.gsap) return;
    this.isBreathing = true;
    
    // Anima a escala no eixo Y e Z sutilmente para simular respiração
    this.tl = window.gsap.timeline({ repeat: -1, yoyo: true });
    this.tl.to(this.model.scale, {
      y: 1.015,
      z: 1.012,
      duration: 2.0,
      ease: 'sine.inOut'
    });
  }

  stop() {
    this.isBreathing = false;
    if (this.tl) {
      this.tl.kill();
      this.tl = null;
      gsap.to(this.model.scale, { y: 1, z: 1, duration: 0.5 });
    }
  }
}
