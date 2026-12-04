// Mobile Menu Toggle
const mobileMenuBtn = document.getElementById('mobile-menu-btn');
const mobileMenu = document.getElementById('mobile-menu');
const navbar = document.getElementById('navbar');

mobileMenuBtn.addEventListener('click', () => {
    mobileMenu.classList.toggle('hidden');
});

// Close mobile menu when clicking on a link
document.querySelectorAll('#mobile-menu a').forEach(link => {
    link.addEventListener('click', () => {
        mobileMenu.classList.add('hidden');
    });
});

// Navbar Background on Scroll
window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
        navbar.classList.add('shadow-md');
    } else {
        navbar.classList.remove('shadow-md');
    }
});

// Intersection Observer for Scroll Animations
const observerOptions = {
    root: null,
    rootMargin: '0px',
    threshold: 0.1
};

const observer = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('revealed');
            observer.unobserve(entry.target); // Only animate once
        }
    });
}, observerOptions);

// Observe all elements with scroll-reveal class
document.querySelectorAll('.scroll-reveal').forEach((el) => {
    observer.observe(el);
});

// Form Validation & Cloudflare Database Integration
const contactForm = document.getElementById('contactForm');
const submitBtn = document.getElementById('submitBtn');
const btnText = document.getElementById('btnText');
const btnIcon = document.getElementById('btnIcon');
const formStatus = document.getElementById('formStatus');
const statusMessage = document.getElementById('statusMessage');

// Cloudflare Worker API URL - NUTNO ZMĚNIT!
// Po nasazení workeru vložte sem jeho skutečnou URL
// Například: 'https://svepomoci-form-worker.vase-jmeno.workers.dev/submit-form'
//const API_URL = 'https://svepomocizahubicku.cesanom.workers.dev'; 
const API_URL = 'https://test.cesanom.workers.dev/submit-form'; 


// Telefon – český formát: +420 XXX XXX XXX
// Uživatel píše jen 9 číslic, předvolba +420 je pevně před polem.
const phoneInput = document.getElementById('phone');

function formatCzPhone(value) {
    let digits = value.replace(/\D/g, '');
    // Při vložení celého čísla odstraníme předvolbu (+420 / 00420 / 420)
    if (digits.startsWith('00420')) digits = digits.slice(5);
    else if (digits.length > 9 && digits.startsWith('420')) digits = digits.slice(3);
    digits = digits.slice(0, 9);
    return digits.replace(/(\d{3})(?=\d)/g, '$1 ');
}

phoneInput.addEventListener('input', () => {
    phoneInput.value = formatCzPhone(phoneInput.value);
    phoneInput.setCustomValidity('');
});

phoneInput.addEventListener('invalid', () => {
    phoneInput.setCustomValidity('Zadejte 9místné české telefonní číslo, např. 777 888 999');
});

// Souhlas se zpracováním osobních údajů – povinný
const consentInput = document.getElementById('consent');
const CONSENT_MSG = 'Pro odeslání je nutné souhlasit se zpracováním osobních údajů.';
consentInput.addEventListener('invalid', () => consentInput.setCustomValidity(CONSENT_MSG));
consentInput.addEventListener('change', () => consentInput.setCustomValidity(''));

contactForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    // Poistka pro prohlížeče, které nekontrolují atribut "required"
    if (!consentInput.checked) {
        consentInput.setCustomValidity(CONSENT_MSG);
        consentInput.reportValidity();
        showStatus('error', CONSENT_MSG);
        return;
    }

    // Show loading state
    submitBtn.disabled = true;
    btnText.textContent = 'Odesílání...';
    btnIcon.setAttribute('data-lucide', 'loader-2');
    btnIcon.classList.add('animate-spin');
    lucide.createIcons();
    
    // Collect form data
    const formData = {
        name: document.getElementById('name').value,
        email: document.getElementById('email').value,
        phone: phoneInput.value ? '+420 ' + formatCzPhone(phoneInput.value) : '',
        location: document.getElementById('location').value,
        phase: document.getElementById('phase').value,
        message: document.getElementById('message').value || '',
        consent: document.getElementById('consent').checked,
        timestamp: new Date().toISOString()
    };
    
    try {
        const response = await fetch(API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json'
            },
            body: JSON.stringify(formData)
        });
        
        const result = await response.json();
        
        if (response.ok) {
            // Success
            if (window.trackEvent) window.trackEvent('generate_lead', { form: 'kontakt' });
            showStatus('success', 'Děkujeme! Vaše zpráva byla úspěšně odeslána. Ozveme se vám do 48 hodin.');
            contactForm.reset();
        } else {
            // Error from server
            const err = new Error(result.message || 'Chyba při odesílání');
            err.serverMessage = result.message;
            throw err;
        }
    } catch (error) {
        console.error('Form submission error:', error);
        
        // Detailnější chybová hláška pro debugging
        let errorMsg = 'Omlouváme se, došlo k chybě při odesílání. ';
        
        if (error.serverMessage) {
            errorMsg = error.serverMessage;
        } else if (error.message && error.message.includes('Failed to fetch')) {
            errorMsg += 'Server je nedostupný. Zkuste to prosím znovu později.';
        } else {
            errorMsg += 'Zkuste to prosím znovu nebo nás kontaktujte přímo na info@svepomocizahubicku.cz';
        }
        
        showStatus('error', errorMsg);
    } finally {
        // Reset button state
        submitBtn.disabled = false;
        btnText.textContent = 'Odeslat poptávku';
        btnIcon.setAttribute('data-lucide', 'send');
        btnIcon.classList.remove('animate-spin');
        lucide.createIcons();
    }
});

function showStatus(type, message) {
    formStatus.classList.remove('hidden', 'bg-green-50', 'border-green-200', 'text-green-800', 'bg-red-50', 'border-red-200', 'text-red-800');
    
    if (type === 'success') {
        formStatus.classList.add('bg-green-50', 'border', 'border-green-200', 'text-green-800');
    } else {
        formStatus.classList.add('bg-red-50', 'border', 'border-red-200', 'text-red-800');
    }
    
    statusMessage.textContent = message;
    formStatus.classList.remove('hidden');
    
    // Scroll to status message
    formStatus.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

// Smooth Scroll for Anchor Links (fallback for older browsers)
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

// Lazy Loading Images (if not supported natively)
if ('IntersectionObserver' in window) {
    const imageObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const img = entry.target;
                img.src = img.dataset.src || img.src;
                observer.unobserve(img);
            }
        });
    });

    // Observe all images
    document.querySelectorAll('img').forEach(img => {
        imageObserver.observe(img);
    });
}

// Console greeting
console.log('%cSvépomocí za hubičku 🏠', 'color: #0c4a6e; font-size: 20px; font-weight: bold;');
console.log('Děkujeme za zájem o náš projekt!');

// Gallery lightbox
(function () {
    const items = Array.from(document.querySelectorAll('.gallery-item'));
    const box = document.getElementById('lightbox');
    if (!items.length || !box) return;
    const img = document.getElementById('lightbox-img');
    const cap = document.getElementById('lightbox-caption');
    let current = 0;

    function show(i) {
        current = (i + items.length) % items.length;
        const item = items[current];
        const title = item.querySelector('figcaption p:first-child').textContent;
        const text = item.querySelector('figcaption p:last-child').textContent;
        img.src = item.dataset.full;
        img.alt = title + ' – ' + text;
        cap.innerHTML = '<strong>' + title + '</strong> – ' + text;
    }
    function open(i) {
        show(i);
        box.classList.remove('hidden');
        box.classList.add('flex');
        document.body.style.overflow = 'hidden';
    }
    function close() {
        box.classList.add('hidden');
        box.classList.remove('flex');
        document.body.style.overflow = '';
    }

    items.forEach((item, i) => {
        item.addEventListener('click', () => open(i));
        item.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(i); }
        });
    });
    document.getElementById('lightbox-close').addEventListener('click', close);
    document.getElementById('lightbox-prev').addEventListener('click', (e) => { e.stopPropagation(); show(current - 1); });
    document.getElementById('lightbox-next').addEventListener('click', (e) => { e.stopPropagation(); show(current + 1); });
    box.addEventListener('click', (e) => { if (e.target === box) close(); });
    document.addEventListener('keydown', (e) => {
        if (box.classList.contains('hidden')) return;
        if (e.key === 'Escape') close();
        if (e.key === 'ArrowLeft') show(current - 1);
        if (e.key === 'ArrowRight') show(current + 1);
    });
})();
