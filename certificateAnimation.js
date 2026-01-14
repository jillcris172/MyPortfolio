/**
 * Certificate Animation Handler
 * Manages smooth zoom animations for certificates with synchronized timing
 */

class CertificateAnimationController {
  constructor() {
    this.certificates = document.querySelectorAll('.certificate-item');
    this.zoomDuration = 600; // Duration of each zoom in/out
    this.delayBetweenCerts = 300; // Delay between each certificate
    this.pauseAfterAll = 1500; // Pause after all certificates have zoomed
    this.init();
  }

  init() {
    if (this.certificates.length === 0) return;

    // Set initial state
    this.certificates.forEach((cert) => {
      cert.style.animation = 'none';
      cert.style.transform = 'scale(1)';
      cert.style.opacity = '1';
    });

    // Start the animation loop
    this.startAnimationLoop();
  }

  startAnimationLoop() {
    // Calculate total cycle time
    const totalZoomTime = (this.certificates.length * (this.zoomDuration + this.delayBetweenCerts)) + this.pauseAfterAll;
    
    // Run animation immediately
    this.animateCertificates();
    
    // Repeat the animation cycle
    setInterval(() => {
      this.animateCertificates();
    }, totalZoomTime);
  }

  animateCertificates() {
    this.certificates.forEach((cert, index) => {
      // Each certificate gets its own timeout
      const totalDelay = index * (this.zoomDuration + this.delayBetweenCerts);
      
      // Zoom in
      setTimeout(() => {
        cert.style.transition = `all ${this.zoomDuration}ms cubic-bezier(0.4, 0, 0.2, 1)`;
        cert.style.transform = 'scale(1.08)';
      }, totalDelay);
      
      // Zoom out
      setTimeout(() => {
        cert.style.transition = `all ${this.zoomDuration}ms cubic-bezier(0.4, 0, 0.2, 1)`;
        cert.style.transform = 'scale(1)';
      }, totalDelay + this.zoomDuration);
    });
  }
}

/**
 * Hover Animation Enhancement
 * Improves the hover effect with smooth transitions
 */
document.addEventListener('DOMContentLoaded', () => {
  const certificateAnimationController = new CertificateAnimationController();

  // Enhance hover effects
  const certificateItems = document.querySelectorAll('.certificate-item');
  
  certificateItems.forEach((item) => {
    item.addEventListener('mouseenter', function() {
      this.style.transition = 'all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1)';
      this.style.transform = 'translateY(-12px) scale(1.05)';
    });

    item.addEventListener('mouseleave', function() {
      this.style.transition = 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)';
      this.style.transform = 'translateY(0) scale(1)';
    });
  });
});
