// script.js - Professional UI Logic
document.addEventListener('DOMContentLoaded', () => {

    // Navbar scroll effect
    const navbar = document.querySelector('.navbar');
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar.style.padding = '10px 0';
            navbar.style.background = 'rgba(109, 40, 217, 0.95)'; // Solid dark purple on scroll
        } else {
            navbar.style.padding = '20px 0';
            navbar.style.background = 'linear-gradient(to right, #7c3aed, #6d28d9)';
        }
    });

    // Intersection Observer for slide-up animations
    const slideItems = document.querySelectorAll('.slide-up');

    const observerOptions = {
        threshold: 0.2
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
            }
        });
    }, observerOptions);

    slideItems.forEach(item => {
        observer.observe(item);
    });

    // Smooth scrolling for anchor links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth'
                });
            }
        });
    });

});
