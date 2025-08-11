// Modern JavaScript for TrendVault Dropshipping Store
import { gsap } from 'gsap';
import AOS from 'aos';
import Swiper from 'swiper';

// Cart functionality
class Cart {
  constructor() {
    this.items = this.loadCart();
    this.total = 0;
    this.cartCount = document.querySelector('.cart-count');
    this.cartModal = document.getElementById('cart-modal');
    this.cartItemsContainer = document.getElementById('cart-items');
    this.cartTotal = document.getElementById('cart-total');
    
    this.init();
  }

  init() {
    this.updateCartCount();
    this.bindEvents();
  }

  bindEvents() {
    // Add to cart buttons
    document.querySelectorAll('.add-to-cart').forEach(button => {
      button.addEventListener('click', (e) => this.addToCart(e));
    });

    // Cart modal events
    document.querySelector('.cart-btn').addEventListener('click', () => this.openCart());
    document.querySelector('.modal-close').addEventListener('click', () => this.closeCart());
    document.querySelector('.checkout-btn').addEventListener('click', () => this.checkout());
    
    // Close modal on outside click
    this.cartModal.addEventListener('click', (e) => {
      if (e.target === this.cartModal) this.closeCart();
    });

    // Contact form
    document.getElementById('contact-form')?.addEventListener('submit', (e) => this.handleContactForm(e));
  }

  addToCart(event) {
    const productCard = event.target.closest('.product-card');
    const product = {
      id: Math.random().toString(36).substr(2, 9),
      name: productCard.querySelector('h3').textContent,
      price: parseFloat(productCard.querySelector('.price').textContent.replace('$', '')),
      image: productCard.querySelector('img').src,
      quantity: 1
    };

    // Check if product already exists
    const existingItem = this.items.find(item => item.name === product.name);
    
    if (existingItem) {
      existingItem.quantity += 1;
    } else {
      this.items.push(product);
    }

    this.saveCart();
    this.updateCartCount();
    this.showAddToCartAnimation(event.target);
  }

  removeFromCart(productId) {
    this.items = this.items.filter(item => item.id !== productId);
    this.saveCart();
    this.updateCartCount();
    this.renderCart();
  }

  updateCartCount() {
    const count = this.items.reduce((total, item) => total + item.quantity, 0);
    this.cartCount.textContent = count;
    
    // Animate cart count
    gsap.fromTo(this.cartCount, 
      { scale: 1 }, 
      { scale: 1.2, duration: 0.2, yoyo: true, repeat: 1 }
    );
  }

  openCart() {
    this.renderCart();
    this.cartModal.classList.add('active');
    document.body.style.overflow = 'hidden';
    
    gsap.fromTo('.modal-content', 
      { opacity: 0, scale: 0.8, y: -50 }, 
      { opacity: 1, scale: 1, y: 0, duration: 0.3, ease: 'power2.out' }
    );
  }

  closeCart() {
    gsap.fromTo('.modal-content', 
      { opacity: 1, scale: 1, y: 0 }, 
      { opacity: 0, scale: 0.8, y: -50, duration: 0.2, ease: 'power2.in',
        onComplete: () => {
          this.cartModal.classList.remove('active');
          document.body.style.overflow = '';
        }
      }
    );
  }

  renderCart() {
    if (this.items.length === 0) {
      this.cartItemsContainer.innerHTML = '<p class="empty-cart">Your cart is empty</p>';
      this.cartTotal.textContent = '0.00';
      return;
    }

    const cartHTML = this.items.map(item => `
      <div class="cart-item" data-id="${item.id}">
        <img src="${item.image}" alt="${item.name}" width="60" height="60">
        <div class="cart-item-details">
          <h4>${item.name}</h4>
          <p>$${item.price.toFixed(2)} × ${item.quantity}</p>
        </div>
        <div class="cart-item-actions">
          <button class="remove-item" data-id="${item.id}">×</button>
        </div>
      </div>
    `).join('');

    this.cartItemsContainer.innerHTML = cartHTML;
    this.cartTotal.textContent = this.calculateTotal().toFixed(2);

    // Bind remove events
    document.querySelectorAll('.remove-item').forEach(button => {
      button.addEventListener('click', (e) => {
        const productId = e.target.dataset.id;
        this.removeFromCart(productId);
      });
    });
  }

  calculateTotal() {
    return this.items.reduce((total, item) => total + (item.price * item.quantity), 0);
  }

  checkout() {
    if (this.items.length === 0) {
      alert('Your cart is empty!');
      return;
    }

    // Simulate checkout process
    alert('Redirecting to secure checkout...');
    // In real implementation, integrate with Shopify checkout
    console.log('Checkout items:', this.items);
  }

  showAddToCartAnimation(button) {
    const productCard = button.closest('.product-card');
    const productImage = productCard.querySelector('img');
    const cartIcon = document.querySelector('.cart-btn');
    
    // Create flying image
    const flyingImage = productImage.cloneNode(true);
    flyingImage.style.cssText = `
      position: fixed;
      z-index: 9999;
      pointer-events: none;
      transition: all 0.6s cubic-bezier(0.25, 0.46, 0.45, 0.94);
      width: 50px;
      height: 50px;
      border-radius: 50%;
      object-fit: cover;
    `;
    
    document.body.appendChild(flyingImage);
    
    const startRect = productImage.getBoundingClientRect();
    const endRect = cartIcon.getBoundingClientRect();
    
    flyingImage.style.left = startRect.left + 'px';
    flyingImage.style.top = startRect.top + 'px';
    
    // Trigger animation
    setTimeout(() => {
      flyingImage.style.left = endRect.left + 'px';
      flyingImage.style.top = endRect.top + 'px';
      flyingImage.style.transform = 'scale(0.1)';
      flyingImage.style.opacity = '0';
    }, 10);
    
    // Clean up
    setTimeout(() => {
      flyingImage.remove();
    }, 600);
  }

  loadCart() {
    const saved = localStorage.getItem('trendvault-cart');
    return saved ? JSON.parse(saved) : [];
  }

  saveCart() {
    localStorage.setItem('trendvault-cart', JSON.stringify(this.items));
  }

  handleContactForm(event) {
    event.preventDefault();
    const form = event.target;
    const formData = new FormData(form);
    
    // Simulate form submission
    const submitBtn = form.querySelector('button[type="submit"]');
    const originalText = submitBtn.textContent;
    
    submitBtn.textContent = 'Sending...';
    submitBtn.disabled = true;
    
    setTimeout(() => {
      alert('Thank you for your message! We\'ll get back to you soon.');
      form.reset();
      submitBtn.textContent = originalText;
      submitBtn.disabled = false;
    }, 1500);
  }
}

// Navigation functionality
class Navigation {
  constructor() {
    this.navbar = document.getElementById('navbar');
    this.navMenu = document.getElementById('nav-menu');
    this.mobileToggle = document.getElementById('mobile-toggle');
    
    this.init();
  }

  init() {
    this.bindEvents();
    this.setupScrollEffects();
    this.setupActiveNavigation();
  }

  bindEvents() {
    // Mobile menu toggle
    this.mobileToggle.addEventListener('click', () => this.toggleMobileMenu());
    
    // Close mobile menu on link click
    document.querySelectorAll('.nav-link').forEach(link => {
      link.addEventListener('click', () => this.closeMobileMenu());
    });
    
    // Smooth scroll for navigation links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
      anchor.addEventListener('click', (e) => this.handleSmoothScroll(e));
    });
  }

  toggleMobileMenu() {
    this.navMenu.classList.toggle('active');
    this.mobileToggle.classList.toggle('active');
    
    // Animate hamburger
    const spans = this.mobileToggle.querySelectorAll('span');
    if (this.mobileToggle.classList.contains('active')) {
      gsap.to(spans[0], { rotation: 45, y: 6, duration: 0.3 });
      gsap.to(spans[1], { opacity: 0, duration: 0.3 });
      gsap.to(spans[2], { rotation: -45, y: -6, duration: 0.3 });
    } else {
      gsap.to(spans, { rotation: 0, y: 0, opacity: 1, duration: 0.3 });
    }
  }

  closeMobileMenu() {
    this.navMenu.classList.remove('active');
    this.mobileToggle.classList.remove('active');
    
    const spans = this.mobileToggle.querySelectorAll('span');
    gsap.to(spans, { rotation: 0, y: 0, opacity: 1, duration: 0.3 });
  }

  handleSmoothScroll(event) {
    event.preventDefault();
    const targetId = event.target.getAttribute('href').substring(1);
    const targetElement = document.getElementById(targetId);
    
    if (targetElement) {
      const offsetTop = targetElement.offsetTop - 80; // Account for fixed navbar
      window.scrollTo({
        top: offsetTop,
        behavior: 'smooth'
      });
    }
  }

  setupScrollEffects() {
    let lastScrollY = window.scrollY;
    
    window.addEventListener('scroll', () => {
      const currentScrollY = window.scrollY;
      
      // Navbar background opacity
      const opacity = Math.min(currentScrollY / 100, 1);
      this.navbar.style.background = `rgba(255, 255, 255, ${0.95 * opacity})`;
      
      // Hide/show navbar on scroll
      if (currentScrollY > lastScrollY && currentScrollY > 100) {
        gsap.to(this.navbar, { y: -100, duration: 0.3 });
      } else {
        gsap.to(this.navbar, { y: 0, duration: 0.3 });
      }
      
      lastScrollY = currentScrollY;
    });
  }

  setupActiveNavigation() {
    const sections = document.querySelectorAll('section[id]');
    const navLinks = document.querySelectorAll('.nav-link');
    
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const id = entry.target.getAttribute('id');
          
          navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href') === `#${id}`) {
              link.classList.add('active');
            }
          });
        }
      });
    }, {
      threshold: 0.3,
      rootMargin: '-80px 0px -50% 0px'
    });
    
    sections.forEach(section => observer.observe(section));
  }
}

// Product interactions
class ProductInteractions {
  constructor() {
    this.init();
  }

  init() {
    this.setupQuickView();
    this.setupImageZoom();
    this.setupParallaxEffects();
  }

  setupQuickView() {
    document.querySelectorAll('.quick-view').forEach(button => {
      button.addEventListener('click', (e) => this.showQuickView(e));
    });
  }

  showQuickView(event) {
    const productCard = event.target.closest('.product-card');
    const productName = productCard.querySelector('h3').textContent;
    const productPrice = productCard.querySelector('.price').textContent;
    const productImage = productCard.querySelector('img').src;
    
    // Create quick view modal
    const modal = document.createElement('div');
    modal.className = 'quick-view-modal modal active';
    modal.innerHTML = `
      <div class="modal-content">
        <div class="modal-header">
          <h3>Quick View</h3>
          <button class="modal-close">&times;</button>
        </div>
        <div class="modal-body">
          <div class="quick-view-content">
            <img src="${productImage}" alt="${productName}" style="width: 100%; border-radius: 8px; margin-bottom: 1rem;">
            <h4>${productName}</h4>
            <p class="price">${productPrice}</p>
            <p class="description">Premium quality product with modern design and exceptional performance. Features the latest technology for enhanced user experience.</p>
            <div class="quantity-selector">
              <label>Quantity:</label>
              <input type="number" value="1" min="1" max="10" style="width: 60px; margin-left: 1rem;">
            </div>
          </div>
        </div>
        <div class="modal-footer">
          <button class="btn btn-primary add-to-cart-btn">Add to Cart</button>
        </div>
      </div>
    `;
    
    document.body.appendChild(modal);
    document.body.style.overflow = 'hidden';
    
    // Bind events
    modal.querySelector('.modal-close').addEventListener('click', () => this.closeQuickView(modal));
    modal.querySelector('.add-to-cart-btn').addEventListener('click', () => {
      // Trigger cart functionality
      const addButton = productCard.querySelector('.add-to-cart');
      addButton.click();
      this.closeQuickView(modal);
    });
    
    // Close on outside click
    modal.addEventListener('click', (e) => {
      if (e.target === modal) this.closeQuickView(modal);
    });
    
    // Animate in
    gsap.fromTo(modal.querySelector('.modal-content'), 
      { opacity: 0, scale: 0.8, y: -50 }, 
      { opacity: 1, scale: 1, y: 0, duration: 0.3, ease: 'power2.out' }
    );
  }

  closeQuickView(modal) {
    gsap.fromTo(modal.querySelector('.modal-content'), 
      { opacity: 1, scale: 1, y: 0 }, 
      { opacity: 0, scale: 0.8, y: -50, duration: 0.2, ease: 'power2.in',
        onComplete: () => {
          modal.remove();
          document.body.style.overflow = '';
        }
      }
    );
  }

  setupImageZoom() {
    document.querySelectorAll('.product-image img').forEach(img => {
      img.addEventListener('mouseenter', () => {
        gsap.to(img, { scale: 1.1, duration: 0.3 });
      });
      
      img.addEventListener('mouseleave', () => {
        gsap.to(img, { scale: 1, duration: 0.3 });
      });
    });
  }

  setupParallaxEffects() {
    // Parallax for hero section
    window.addEventListener('scroll', () => {
      const scrolled = window.pageYOffset;
      const hero = document.querySelector('.hero-background');
      if (hero) {
        hero.style.transform = `translateY(${scrolled * 0.5}px)`;
      }
    });

    // Parallax for floating elements
    gsap.to('.floating', {
      y: -20,
      duration: 2,
      repeat: -1,
      yoyo: true,
      ease: 'power1.inOut'
    });
  }
}

// Performance optimizations
class PerformanceOptimizer {
  constructor() {
    this.setupLazyLoading();
    this.setupImageOptimization();
  }

  setupLazyLoading() {
    // Lazy load images
    if ('IntersectionObserver' in window) {
      const imageObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            const img = entry.target;
            img.src = img.dataset.src || img.src;
            img.classList.add('loaded');
            observer.unobserve(img);
          }
        });
      });

      document.querySelectorAll('img').forEach(img => {
        imageObserver.observe(img);
      });
    }
  }

  setupImageOptimization() {
    // Optimize images for different screen sizes
    const images = document.querySelectorAll('img');
    images.forEach(img => {
      const src = img.src;
      if (src.includes('unsplash.com')) {
        // Add responsive parameters
        const width = img.clientWidth || 400;
        const height = img.clientHeight || 400;
        img.src = `${src.split('?')[0]}?w=${width}&h=${height}&fit=crop&auto=format&q=80`;
      }
    });
  }
}

// Initialize everything when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
  // Initialize AOS
  AOS.init({
    duration: 800,
    once: true,
    offset: 100
  });

  // Initialize all components
  new Cart();
  new Navigation();
  new ProductInteractions();
  new PerformanceOptimizer();

  // Preload critical resources
  const preloadImages = [
    'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=300&h=300&fit=crop',
    'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400&h=400&fit=crop',
    'https://images.unsplash.com/photo-1572569511254-d8f925fe2cbb?w=400&h=400&fit=crop'
  ];

  preloadImages.forEach(src => {
    const img = new Image();
    img.src = src;
  });

  // Add loading states
  document.body.classList.add('loaded');
  
  // Remove loading class after everything is loaded
  window.addEventListener('load', () => {
    document.body.classList.add('fully-loaded');
  });
});

// Export for potential module usage
export { Cart, Navigation, ProductInteractions, PerformanceOptimizer };