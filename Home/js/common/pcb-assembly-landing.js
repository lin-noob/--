// PCB Assembly Landing Page JavaScript
$(document).ready(function() {
  // Initialize Vue.js app
  const app = new Vue({
    el: '#app',
    data: {
      // Form data
      form: {
        firstName: '',
        lastName: '',
        email: '',
        company: '',
        phone: '',
        quantity: 1,
        message: ''
      },
      
      // Form states
      submitting: false,
      errors: {},
      uploadedFiles: [],
      
      // Page states
      isScrolled: false,
      activeSection: 'hero'
    },
    
    mounted() {
      this.initScrollEffects();
      this.initIntersectionObserver();
      this.initSmoothScroll();
    },
    
    methods: {
      // Form submission
      async submitQuote() {
        if (this.submitting) return;
        
        // Validate form
        this.errors = {};
        const errors = this.validateForm();
        
        if (Object.keys(errors).length > 0) {
          this.errors = errors;
          this.scrollToFirstError();
          return;
        }
        
        this.submitting = true;
        
        try {
          // Prepare form data
          const formData = new FormData();
          
          // Add form fields
          Object.keys(this.form).forEach(key => {
            formData.append(key, this.form[key]);
          });
          
          // Add uploaded files
          this.uploadedFiles.forEach((file, index) => {
            formData.append(`files[${index}]`, file.file);
          });
          
          // Submit form
          const response = await fetch('/assembly/submit-quote', {
            method: 'POST',
            body: formData
          });
          
          const result = await response.json();
          
          if (result.success) {
            this.showSuccessMessage();
            this.resetForm();
          } else {
            this.showErrorMessage(result.message || 'Failed to submit quote request');
          }
        } catch (error) {
          console.error('Form submission error:', error);
          this.showErrorMessage('Network error. Please try again.');
        } finally {
          this.submitting = false;
        }
      },
      
      // Form validation
      validateForm() {
        const errors = {};
        
        if (!this.form.firstName.trim()) {
          errors.firstName = 'First name is required';
        }
        
        if (!this.form.lastName.trim()) {
          errors.lastName = 'Last name is required';
        }
        
        if (!this.form.email.trim()) {
          errors.email = 'Email is required';
        } else if (!this.isValidEmail(this.form.email)) {
          errors.email = 'Please enter a valid email address';
        }
        
        if (!this.form.message.trim()) {
          errors.message = 'Project details are required';
        } else if (this.form.message.trim().length < 10) {
          errors.message = 'Please provide more details about your project';
        }
        
        return errors;
      },
      
      // Email validation
      isValidEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
      },
      
      // File upload handling
      handleFileUpload(event) {
        const files = Array.from(event.target.files);
        files.forEach(file => {
          if (this.isValidFile(file)) {
            this.uploadedFiles.push({
              file: file,
              name: file.name,
              size: this.formatFileSize(file.size)
            });
          }
        });
        
        // Clear the input
        event.target.value = '';
      },
      
      // Drag and drop file handling
      handleFileDrop(event) {
        const files = Array.from(event.dataTransfer.files);
        files.forEach(file => {
          if (this.isValidFile(file)) {
            this.uploadedFiles.push({
              file: file,
              name: file.name,
              size: this.formatFileSize(file.size)
            });
          }
        });
      },
      
      // File validation
      isValidFile(file) {
        const allowedTypes = [
          'application/zip',
          'application/x-rar-compressed',
          'application/vnd.ms-excel',
          'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
          'text/csv',
          'application/pdf'
        ];
        
        const allowedExtensions = ['.zip', '.rar', '.xls', '.xlsx', '.csv', '.pdf', '.gbr'];
        
        const hasValidType = allowedTypes.includes(file.type);
        const hasValidExtension = allowedExtensions.some(ext => 
          file.name.toLowerCase().endsWith(ext)
        );
        
        if (!hasValidType && !hasValidExtension) {
          this.showErrorMessage(`File type not supported: ${file.name}`);
          return false;
        }
        
        if (file.size > 50 * 1024 * 1024) { // 50MB limit
          this.showErrorMessage(`File too large: ${file.name}. Maximum size is 50MB.`);
          return false;
        }
        
        return true;
      },
      
      // Remove uploaded file
      removeFile(index) {
        this.uploadedFiles.splice(index, 1);
      },
      
      // Format file size
      formatFileSize(bytes) {
        if (bytes === 0) return '0 Bytes';
        
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
      },
      
      // Reset form
      resetForm() {
        this.form = {
          firstName: '',
          lastName: '',
          email: '',
          company: '',
          phone: '',
          quantity: 1,
          message: ''
        };
        this.uploadedFiles = [];
        this.errors = {};
      },
      
      // Scroll to quote form
      scrollToQuote() {
        const element = document.getElementById('quote-form');
        if (element) {
          element.scrollIntoView({ 
            behavior: 'smooth',
            block: 'start'
          });
        }
      },
      
      // Scroll to first error
      scrollToFirstError() {
        const firstErrorField = Object.keys(this.errors)[0];
        const element = document.getElementById(firstErrorField);
        if (element) {
          element.scrollIntoView({ 
            behavior: 'smooth',
            block: 'center'
          });
          element.focus();
        }
      },
      
      // Show success message
      showSuccessMessage() {
        this.showNotification('Quote request submitted successfully! We will contact you within 24 hours.', 'success');
      },
      
      // Show error message
      showErrorMessage(message) {
        this.showNotification(message, 'error');
      },
      
      // Show notification
      showNotification(message, type = 'info') {
        // Create notification element
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.innerHTML = `
          <div class="notification-content">
            <span class="notification-message">${message}</span>
            <button class="notification-close" onclick="this.parentElement.parentElement.remove()">×</button>
          </div>
        `;
        
        // Add styles if not already present
        if (!document.getElementById('notification-styles')) {
          const styles = document.createElement('style');
          styles.id = 'notification-styles';
          styles.textContent = `
            .notification {
              position: fixed;
              top: 20px;
              right: 20px;
              z-index: 10000;
              max-width: 400px;
              padding: 15px 20px;
              border-radius: 8px;
              box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
              animation: slideInRight 0.3s ease;
            }
            .notification-success {
              background: #d4edda;
              color: #155724;
              border: 1px solid #c3e6cb;
            }
            .notification-error {
              background: #f8d7da;
              color: #721c24;
              border: 1px solid #f5c6cb;
            }
            .notification-content {
              display: flex;
              align-items: center;
              justify-content: space-between;
              gap: 15px;
            }
            .notification-close {
              background: none;
              border: none;
              font-size: 18px;
              cursor: pointer;
              padding: 0;
              width: 20px;
              height: 20px;
              display: flex;
              align-items: center;
              justify-content: center;
              border-radius: 50%;
            }
            .notification-close:hover {
              background: rgba(0, 0, 0, 0.1);
            }
            @keyframes slideInRight {
              from {
                transform: translateX(100%);
                opacity: 0;
              }
              to {
                transform: translateX(0);
                opacity: 1;
              }
            }
          `;
          document.head.appendChild(styles);
        }
        
        // Add to page
        document.body.appendChild(notification);
        
        // Auto remove after 5 seconds
        setTimeout(() => {
          if (notification.parentElement) {
            notification.remove();
          }
        }, 5000);
      },
      
      // Initialize scroll effects
      initScrollEffects() {
        window.addEventListener('scroll', () => {
          const scrolled = window.scrollY > 100;
          if (scrolled !== this.isScrolled) {
            this.isScrolled = scrolled;
            
            // Update header
            const header = document.querySelector('.main-header');
            if (header) {
              header.classList.toggle('scrolled', scrolled);
            }
          }
        });
      },
      
      // Initialize intersection observer for animations
      initIntersectionObserver() {
        const options = {
          threshold: 0.1,
          rootMargin: '-50px 0px'
        };
        
        const observer = new IntersectionObserver((entries) => {
          entries.forEach(entry => {
            if (entry.isIntersecting) {
              entry.target.classList.add('fade-in');
              
              // Update active section
              const sectionId = entry.target.id;
              if (sectionId) {
                this.activeSection = sectionId;
              }
            }
          });
        }, options);
        
        // Observe sections
        const sections = document.querySelectorAll('section');
        sections.forEach(section => {
          observer.observe(section);
        });
        
        // Observe portfolio items
        const portfolioItems = document.querySelectorAll('.portfolio-item, .process-step, .facility-item');
        portfolioItems.forEach(item => {
          observer.observe(item);
        });
      },
      
      // Initialize smooth scroll for navigation links
      initSmoothScroll() {
        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
          anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
              target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
              });
            }
          });
        });
      }
    }
  });

  // Additional jQuery functionality
  
  // Portfolio item hover effects
  $('.portfolio-item').hover(
    function() {
      $(this).find('.portfolio-image').addClass('zoom');
    },
    function() {
      $(this).find('.portfolio-image').removeClass('zoom');
    }
  );
  
  // Process item animations
  $('.process-item').on('mouseenter', function() {
    $(this).addClass('active');
  }).on('mouseleave', function() {
    $(this).removeClass('active');
  });
  
  // Lazy loading for images
  if ('IntersectionObserver' in window) {
    const imageObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const img = entry.target;
          if (img.dataset.src) {
            img.src = img.dataset.src;
            img.classList.add('loaded');
            imageObserver.unobserve(img);
          }
        }
      });
    });
    
    document.querySelectorAll('img[data-src]').forEach(img => {
      imageObserver.observe(img);
    });
  }
  
  // Form field validation on blur
  $('input, textarea').on('blur', function() {
    const $field = $(this);
    const fieldName = $field.attr('id') || $field.attr('name');
    
    if ($field.hasClass('required') || $field.attr('required')) {
      const isEmpty = !$field.val().trim();
      $field.toggleClass('error', isEmpty);
      
      // Show/hide error message
      let $errorMsg = $field.siblings('.error-message');
      if (isEmpty) {
        if ($errorMsg.length === 0) {
          $errorMsg = $('<div class="error-message">This field is required</div>');
          $field.after($errorMsg);
        }
      } else {
        $errorMsg.remove();
      }
    }
    
    // Email validation
    if ($field.attr('type') === 'email' && $field.val()) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      const isValid = emailRegex.test($field.val());
      $field.toggleClass('error', !isValid);
      
      let $errorMsg = $field.siblings('.error-message');
      if (!isValid) {
        if ($errorMsg.length === 0) {
          $errorMsg = $('<div class="error-message">Please enter a valid email address</div>');
          $field.after($errorMsg);
        } else {
          $errorMsg.text('Please enter a valid email address');
        }
      } else {
        $errorMsg.remove();
      }
    }
  });
  
  // Statistics counter animation
  function animateCounters() {
    $('.stat-number').each(function() {
      const $this = $(this);
      const target = parseInt($this.text().replace(/[^\d]/g, ''));
      const duration = 2000;
      const step = target / (duration / 16);
      let current = 0;
      
      const timer = setInterval(() => {
        current += step;
        if (current >= target) {
          current = target;
          clearInterval(timer);
        }
        
        const formattedNumber = Math.floor(current).toLocaleString();
        const originalText = $this.text();
        const suffix = originalText.replace(/[\d,]/g, '');
        $this.text(formattedNumber + suffix);
      }, 16);
    });
  }
  
  // Trigger counter animation when stats section is visible
  const statsObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        animateCounters();
        statsObserver.unobserve(entry.target);
      }
    });
  });
  
  const statsSection = document.querySelector('.showcase-stats');
  if (statsSection) {
    statsObserver.observe(statsSection);
  }
  
  // Mobile menu toggle (if needed)
  $('.mobile-menu-toggle').on('click', function() {
    $('.main-nav').toggleClass('active');
    $(this).toggleClass('active');
  });
  
  // Close mobile menu when clicking outside
  $(document).on('click', function(e) {
    if (!$(e.target).closest('.main-nav, .mobile-menu-toggle').length) {
      $('.main-nav').removeClass('active');
      $('.mobile-menu-toggle').removeClass('active');
    }
  });
  
  // Back to top button
  const $backToTop = $('<button class="back-to-top" title="Back to top">↑</button>');
  $backToTop.css({
    position: 'fixed',
    bottom: '30px',
    right: '30px',
    width: '50px',
    height: '50px',
    borderRadius: '50%',
    background: '#00936d',
    color: '#fff',
    border: 'none',
    fontSize: '20px',
    cursor: 'pointer',
    display: 'none',
    zIndex: 1000,
    transition: 'all 0.3s ease'
  });
  
  $('body').append($backToTop);
  
  // Show/hide back to top button
  $(window).on('scroll', function() {
    if ($(this).scrollTop() > 500) {
      $backToTop.fadeIn();
    } else {
      $backToTop.fadeOut();
    }
  });
  
  // Back to top functionality
  $backToTop.on('click', function() {
    $('html, body').animate({
      scrollTop: 0
    }, 600);
  });
  
  // Preload critical images
  const criticalImages = [
    '../Home/images/assembly/hero-pcb-assembly.jpg',
    '../Home/images/newIndex/pcbcart_logo.svg'
  ];
  
  criticalImages.forEach(src => {
    const img = new Image();
    img.src = src;
  });
  
  // Initialize tooltips if any
  $('[data-title]').each(function() {
    const $this = $(this);
    const title = $this.attr('data-title');
    
    $this.hover(
      function(e) {
        const $tooltip = $('<div class="tooltip">' + title + '</div>');
        $tooltip.css({
          position: 'absolute',
          background: '#333',
          color: '#fff',
          padding: '8px 12px',
          borderRadius: '4px',
          fontSize: '12px',
          whiteSpace: 'nowrap',
          zIndex: 10000,
          pointerEvents: 'none'
        });
        
        $('body').append($tooltip);
        
        const updatePosition = (e) => {
          $tooltip.css({
            left: e.pageX + 10,
            top: e.pageY - $tooltip.outerHeight() - 10
          });
        };
        
        updatePosition(e);
        $this.on('mousemove.tooltip', updatePosition);
      },
      function() {
        $('.tooltip').remove();
        $this.off('mousemove.tooltip');
      }
    );
  });
});

// Export for module systems if needed
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {};
}
