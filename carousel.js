class Carousel {
  constructor(options = {}) {
    this.wrapper = document.querySelector('.carousel-wrapper');
    this.carousel = document.querySelector('.carousel');
    this.items = document.querySelectorAll('.carousel-item');
    this.prevBtn = document.querySelector('.carousel-prev');
    this.nextBtn = document.querySelector('.carousel-next');
    this.indicators = document.querySelectorAll('.indicator');
    
    this.currentIndex = 0;
    this.totalItems = this.items.length;
    this.isAnimating = false;
    this.autoPlayInterval = null;
    
    // Drag/Swipe variables
    this.isDragging = false;
    this.startX = 0;
    this.currentX = 0;
    this.dragThreshold = 50;
    
    // Configuration
    this.autoPlayDelay = options.autoPlayDelay || 100;
    this.animationDuration = options.animationDuration || 600;
    
    this.init();
  }

  init() {
    this.updateCarouselPosition();
    this.attachEventListeners();
    this.startAutoPlay();
  }

  updateCarouselPosition() {
    const centerSize = 280;
    const size1 = 200;
    const size2 = 120;
    const gap = 5;
    
    this.items.forEach((item, index) => {
      const relativePosition = (index - this.currentIndex + this.totalItems) % this.totalItems;
      
      let width, height, offsetX, opacity, zIndex;

      switch(relativePosition) {
        case 0: // Center (largest)
          width = centerSize;
          height = centerSize;
          offsetX = 0;
          opacity = 1;
          zIndex = 50;
          break;
        case 1: // Right 1 (medium)
          width = size1;
          height = size1;
          offsetX = (centerSize / 2) + (size1 / 2) + gap;
          opacity = 0.85;
          zIndex = 40;
          break;
        case 2: // Right 2 (small)
          width = size2;
          height = size2;
          offsetX = (centerSize / 2) + (size1) + (size2 / 2) + (gap * 2);
          opacity = 0.6;
          zIndex = 30;
          break;
        case this.totalItems - 1: // Left 1 (medium)
          width = size1;
          height = size1;
          offsetX = -(centerSize / 2) - (size1 / 2) - gap;
          opacity = 0.85;
          zIndex = 40;
          break;
        case this.totalItems - 2: // Left 2 (small)
          width = size2;
          height = size2;
          offsetX = -(centerSize / 2) - (size1) - (size2 / 2) - (gap * 2);
          opacity = 0.6;
          zIndex = 30;
          break;
        default: // Hidden
          width = 100;
          height = 100;
          offsetX = 0;
          opacity = 0;
          zIndex = 1;
      }

      item.style.width = width + 'px';
      item.style.height = height + 'px';
      item.style.transition = this.isAnimating ? `all ${this.animationDuration}ms cubic-bezier(0.4, 0, 0.2, 1)` : 'none';
      item.style.transform = `translateX(${offsetX}px)`;
      item.style.opacity = opacity;
      item.style.zIndex = zIndex;
      item.style.pointerEvents = 'auto';
      item.style.visibility = opacity > 0 ? 'visible' : 'hidden';

      if (this.indicators[index]) {
        this.indicators[index].classList.toggle('active', relativePosition === 0);
      }
    });
  }

  nextSlide() {
    if (this.isAnimating) return;
    this.currentIndex = (this.currentIndex + 1) % this.totalItems;
    this.animateToSlide();
  }

  prevSlide() {
    if (this.isAnimating) return;
    this.currentIndex = (this.currentIndex - 1 + this.totalItems) % this.totalItems;
    this.animateToSlide();
  }

  goToSlide(index) {
    if (this.isAnimating || index === this.currentIndex) return;
    this.currentIndex = index;
    this.animateToSlide();
  }

  animateToSlide() {
    this.isAnimating = true;
    this.updateCarouselPosition();

    setTimeout(() => {
      this.isAnimating = false;
    }, this.animationDuration);

    this.resetAutoPlay();
  }

  attachEventListeners() {
    // Navigation buttons
    if (this.prevBtn) {
      this.prevBtn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        this.prevSlide();
      });
    }

    if (this.nextBtn) {
      this.nextBtn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        this.nextSlide();
      });
    }

    // Indicator buttons
    this.indicators.forEach((indicator, index) => {
      indicator.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        this.goToSlide(index);
      });
    });

    // Click on active item to view full size
    this.items.forEach((item, index) => {
      item.addEventListener('click', (e) => {
        if (!this.isDragging && index === this.currentIndex && !this.isAnimating) {
          const img = item.querySelector('img');
          const modal = document.getElementById('certificateModal');
          const modalImage = document.getElementById('modalImage');

          if (modal && modalImage && img) {
            modalImage.src = img.src;
            modal.classList.add('active');
            document.body.style.overflow = 'hidden';
          }
        }
      });
    });

    // Drag and swipe events
    this.wrapper.addEventListener('mousedown', (e) => this.onDragStart(e));
    this.wrapper.addEventListener('mousemove', (e) => this.onDragMove(e));
    this.wrapper.addEventListener('mouseup', (e) => this.onDragEnd(e));
    this.wrapper.addEventListener('mouseleave', (e) => this.onDragEnd(e));

    // Touch events for mobile/tablet
    this.wrapper.addEventListener('touchstart', (e) => this.onDragStart(e));
    this.wrapper.addEventListener('touchmove', (e) => this.onDragMove(e));
    this.wrapper.addEventListener('touchend', (e) => this.onDragEnd(e));

    // Hover to pause auto-play
    if (this.wrapper) {
      this.wrapper.addEventListener('mouseenter', () => {
        this.pauseAutoPlay();
      });

      this.wrapper.addEventListener('mouseleave', () => {
        this.startAutoPlay();
      });
    }
  }

  onDragStart(e) {
    if (this.isAnimating) return;
    
    this.isDragging = true;
    this.startX = e.type.includes('touch') ? e.touches[0].clientX : e.clientX;
    this.currentX = this.startX;
    this.pauseAutoPlay();
    this.wrapper.style.cursor = 'grabbing';
  }

  onDragMove(e) {
    if (!this.isDragging) return;
    
    this.currentX = e.type.includes('touch') ? e.touches[0].clientX : e.clientX;
  }

  onDragEnd(e) {
    if (!this.isDragging) return;
    
    this.isDragging = false;
    this.wrapper.style.cursor = 'grab';
    
    const dragDistance = this.startX - this.currentX;

    if (Math.abs(dragDistance) > this.dragThreshold) {
      if (dragDistance > 0) {
        // Dragged left, show next slide
        this.nextSlide();
      } else {
        // Dragged right, show previous slide
        this.prevSlide();
      }
    }

    this.startAutoPlay();
  }

  startAutoPlay() {
    this.pauseAutoPlay();
    this.autoPlayInterval = setInterval(() => {
      this.nextSlide();
    }, this.autoPlayDelay);
  }

  pauseAutoPlay() {
    if (this.autoPlayInterval) {
      clearInterval(this.autoPlayInterval);
    }
  }

  resetAutoPlay() {
    this.startAutoPlay();
  }

  destroy() {
    this.pauseAutoPlay();
  }
}

// Initialize carousel when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  new Carousel({
    autoPlayDelay: 1000,
    animationDuration: 600
  });
});
