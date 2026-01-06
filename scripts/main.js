/**
 * Main JavaScript for VivSoft Website
 * Implements secure coding principles:
 * - No inline event handlers
 * - Proper event delegation
 * - Accessibility support
 */

(function () {
    'use strict';

    /**
     * Initialize mobile menu toggle
     */
    function initMobileMenu() {
        const toggleButton = document.getElementById('mobile-menu-toggle');
        const navLinks = document.querySelector('.nav-links');

        if (toggleButton && navLinks) {
            toggleButton.addEventListener('click', function (event) {
                event.preventDefault();

                const isExpanded = toggleButton.getAttribute('aria-expanded') === 'true';
                toggleButton.setAttribute('aria-expanded', String(!isExpanded));
                navLinks.classList.toggle('mobile-open');

                // Update button text for accessibility
                toggleButton.textContent = isExpanded ? '☰' : '✕';
            });

            // Close menu when clicking outside
            document.addEventListener('click', function (event) {
                if (!toggleButton.contains(event.target) && !navLinks.contains(event.target)) {
                    toggleButton.setAttribute('aria-expanded', 'false');
                    navLinks.classList.remove('mobile-open');
                    toggleButton.textContent = '☰';
                }
            });

            // Close menu on escape key
            document.addEventListener('keydown', function (event) {
                if (event.key === 'Escape') {
                    toggleButton.setAttribute('aria-expanded', 'false');
                    navLinks.classList.remove('mobile-open');
                    toggleButton.textContent = '☰';
                }
            });
        }
    }

    /**
     * Initialize external link security
     * Adds rel="noopener noreferrer" to all external links
     */
    function secureExternalLinks() {
        const links = document.querySelectorAll('a[target="_blank"]');
        links.forEach(function (link) {
            const rel = link.getAttribute('rel') || '';
            const relValues = rel.split(' ').filter(Boolean);

            if (!relValues.includes('noopener')) {
                relValues.push('noopener');
            }
            if (!relValues.includes('noreferrer')) {
                relValues.push('noreferrer');
            }

            link.setAttribute('rel', relValues.join(' '));
        });
    }

    /**
     * Initialize all components
     */
    function init() {
        initMobileMenu();
        secureExternalLinks();
    }

    // Wait for DOM to be ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
