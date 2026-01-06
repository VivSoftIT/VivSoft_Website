/**
 * Secure Contact Form Handler
 * Implements secure coding principles:
 * - Input validation and sanitization
 * - XSS prevention
 * - Rate limiting
 * - Error handling
 */

(function() {
  'use strict';

  // Rate limiting configuration
  const RATE_LIMIT = {
    maxAttempts: 3,
    windowMs: 60000, // 1 minute
    attempts: 0,
    lastAttempt: 0
  };

  /**
   * Sanitize input to prevent XSS attacks
   * @param {string} input - Raw input string
   * @returns {string} - Sanitized string
   */
  function sanitizeInput(input) {
    if (typeof input !== 'string') return '';
    return input
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#x27;')
      .replace(/\//g, '&#x2F;')
      .trim();
  }

  /**
   * Validate email format
   * @param {string} email - Email to validate
   * @returns {boolean} - True if valid
   */
  function isValidEmail(email) {
    const emailRegex = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$/;
    return emailRegex.test(email) && email.length <= 254;
  }

  /**
   * Check rate limiting
   * @returns {boolean} - True if request is allowed
   */
  function checkRateLimit() {
    const now = Date.now();
    
    // Reset counter if window has passed
    if (now - RATE_LIMIT.lastAttempt > RATE_LIMIT.windowMs) {
      RATE_LIMIT.attempts = 0;
    }
    
    RATE_LIMIT.lastAttempt = now;
    RATE_LIMIT.attempts++;
    
    return RATE_LIMIT.attempts <= RATE_LIMIT.maxAttempts;
  }

  /**
   * Show user-friendly message
   * @param {string} message - Message to display
   * @param {string} type - 'success' or 'error'
   */
  function showMessage(message, type) {
    // Remove existing messages
    const existingMsg = document.querySelector('.form-message');
    if (existingMsg) {
      existingMsg.remove();
    }

    const msgElement = document.createElement('div');
    msgElement.className = 'form-message form-message-' + type;
    msgElement.textContent = message;
    msgElement.style.cssText = type === 'success' 
      ? 'background: #f0fdf4; color: #16a34a; padding: 1rem; border-radius: 0.5rem; margin-bottom: 1rem; border: 1px solid #16a34a;'
      : 'background: #fef2f2; color: #dc2626; padding: 1rem; border-radius: 0.5rem; margin-bottom: 1rem; border: 1px solid #dc2626;';
    
    const form = document.getElementById('contact-form');
    if (form) {
      form.insertBefore(msgElement, form.firstChild);
      
      // Auto-remove after 5 seconds
      setTimeout(function() {
        if (msgElement.parentNode) {
          msgElement.remove();
        }
      }, 5000);
    }
  }

  /**
   * Validate form data
   * @param {Object} formData - Form data object
   * @returns {Object} - { valid: boolean, errors: string[] }
   */
  function validateForm(formData) {
    const errors = [];

    // Check honeypot (should be empty)
    if (formData.website && formData.website.length > 0) {
      // Silently reject - this is likely a bot
      return { valid: false, errors: ['Spam detected'], isSpam: true };
    }

    // Validate name
    if (!formData.name || formData.name.length < 2) {
      errors.push('Please enter a valid name (at least 2 characters)');
    }
    if (formData.name && formData.name.length > 100) {
      errors.push('Name must be less than 100 characters');
    }

    // Validate email
    if (!formData.email || !isValidEmail(formData.email)) {
      errors.push('Please enter a valid email address');
    }

    // Validate interest selection
    const validInterests = ['general', 'vivsuite-demo', 'it-services', 'cadd-services'];
    if (!formData.interest || !validInterests.includes(formData.interest)) {
      errors.push('Please select an interest');
    }

    // Validate message (optional but has constraints if provided)
    if (formData.message && formData.message.length > 0) {
      if (formData.message.length < 10) {
        errors.push('Message must be at least 10 characters');
      }
      if (formData.message.length > 2000) {
        errors.push('Message must be less than 2000 characters');
      }
    }

    return { valid: errors.length === 0, errors: errors, isSpam: false };
  }

  /**
   * Handle form submission
   * @param {Event} event - Submit event
   */
  function handleSubmit(event) {
    event.preventDefault();

    // Rate limiting check
    if (!checkRateLimit()) {
      showMessage('Too many attempts. Please wait a minute before trying again.', 'error');
      return;
    }

    const form = event.target;
    
    // Collect form data
    const formData = {
      name: sanitizeInput(form.querySelector('[name="name"]')?.value || ''),
      company: sanitizeInput(form.querySelector('[name="company"]')?.value || ''),
      email: sanitizeInput(form.querySelector('[name="email"]')?.value || ''),
      interest: sanitizeInput(form.querySelector('[name="interest"]')?.value || ''),
      message: sanitizeInput(form.querySelector('[name="message"]')?.value || ''),
      website: form.querySelector('[name="website"]')?.value || '' // Honeypot
    };

    // Validate
    const validation = validateForm(formData);
    
    if (validation.isSpam) {
      // Silently ignore spam submissions
      showMessage('Thank you for your message! We will get back to you soon.', 'success');
      form.reset();
      return;
    }

    if (!validation.valid) {
      showMessage(validation.errors.join('. '), 'error');
      return;
    }

    // In a real implementation, you would send this to your server
    // For now, we'll show a success message
    // Example API call (commented out):
    /*
    fetch('/api/contact', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-CSRF-Token': document.getElementById('csrf_token')?.value || ''
      },
      body: JSON.stringify(formData)
    })
    .then(response => response.json())
    .then(data => {
      if (data.success) {
        showMessage('Thank you for your message! We will get back to you soon.', 'success');
        form.reset();
      } else {
        showMessage('An error occurred. Please try again later.', 'error');
      }
    })
    .catch(error => {
      console.error('Error:', error);
      showMessage('An error occurred. Please try again later.', 'error');
    });
    */

    // Demo success message
    showMessage('Thank you for your message! We will get back to you soon.', 'success');
    form.reset();
  }

  // Initialize when DOM is ready
  function init() {
    const form = document.getElementById('contact-form');
    if (form) {
      form.addEventListener('submit', handleSubmit);
    }
  }

  // Wait for DOM to be ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
