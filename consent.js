// Google Analytics 4 + cookie lišta (GDPR)
// GA se načte AŽ po souhlasu návštěvníka. Volba se pamatuje v localStorage.
(function () {
    var GA_ID = 'G-RPR6CFMEVJ';
    var KEY = 'cookie_consent'; // 'granted' | 'denied'

    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { dataLayer.push(arguments); };

    var gaLoaded = false;
    function loadGA() {
        if (gaLoaded) return;
        gaLoaded = true;
        gtag('consent', 'update', { analytics_storage: 'granted' });
        var s = document.createElement('script');
        s.async = true;
        s.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA_ID;
        document.head.appendChild(s);
        gtag('js', new Date());
        gtag('config', GA_ID);
    }

    function getChoice() {
        try { return localStorage.getItem(KEY); } catch (e) { return null; }
    }
    function setChoice(v) {
        try { localStorage.setItem(KEY, v); } catch (e) {}
    }

    function deleteGACookies() {
        document.cookie.split(';').forEach(function (c) {
            var name = c.split('=')[0].trim();
            if (name.indexOf('_ga') === 0) {
                var host = location.hostname;
                document.cookie = name + '=; Max-Age=0; path=/';
                document.cookie = name + '=; Max-Age=0; path=/; domain=' + host;
                document.cookie = name + '=; Max-Age=0; path=/; domain=.' + host.replace(/^www\./, '');
            }
        });
    }

    gtag('consent', 'default', {
        analytics_storage: 'denied',
        ad_storage: 'denied',
        ad_user_data: 'denied',
        ad_personalization: 'denied'
    });

    var banner;
    function showBanner() {
        if (banner) { banner.style.display = 'block'; return; }
        banner = document.createElement('div');
        banner.id = 'cookie-banner';
        banner.setAttribute('role', 'dialog');
        banner.setAttribute('aria-label', 'Souhlas s cookies');
        banner.style.cssText = 'position:fixed;left:16px;right:16px;bottom:16px;z-index:9999;max-width:640px;margin:0 auto;background:#292524;color:#fff;border-radius:12px;padding:18px 20px;box-shadow:0 10px 30px rgba(0,0,0,.3);font-family:Inter,sans-serif;font-size:14px;line-height:1.5';
        banner.innerHTML =
            '<p style="margin:0 0 14px">Používáme analytické cookies (Google Analytics), abychom věděli, kolik lidí web navštěvuje a co je zajímá. Pomůžete nám je povolit?</p>' +
            '<div style="display:flex;gap:10px;flex-wrap:wrap;justify-content:flex-end">' +
            '<button type="button" data-c="denied" style="padding:9px 16px;border-radius:8px;border:1px solid #78716c;background:transparent;color:#fff;cursor:pointer;font:inherit">Odmítnout</button>' +
            '<button type="button" data-c="granted" style="padding:9px 16px;border-radius:8px;border:0;background:#0284c7;color:#fff;cursor:pointer;font:inherit;font-weight:600">Přijmout</button>' +
            '</div>';
        banner.addEventListener('click', function (e) {
            var v = e.target.getAttribute && e.target.getAttribute('data-c');
            if (!v) return;
            var prev = getChoice();
            setChoice(v);
            banner.style.display = 'none';
            if (v === 'granted') {
                loadGA();
            } else {
                deleteGACookies();
                // GA už běžel na této stránce → reload, aby se zastavil
                if (gaLoaded || prev === 'granted') location.reload();
            }
        });
        document.body.appendChild(banner);
    }

    // Odkaz „Nastavení cookies“ v patičce
    window.openCookieSettings = function (e) {
        if (e) e.preventDefault();
        showBanner();
    };

    // Měření události (posílá se jen při souhlasu, jinak se ignoruje)
    window.trackEvent = function (name, params) {
        if (gaLoaded) gtag('event', name, params || {});
    };

    if (getChoice() === 'granted') {
        loadGA();
    } else if (getChoice() !== 'denied') {
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', showBanner);
        } else {
            showBanner();
        }
    }
})();
