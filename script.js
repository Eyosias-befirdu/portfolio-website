'use strict';

document.addEventListener('DOMContentLoaded', () => {

    /* ─────────────────────────────────────────
       1. CUSTOM CURSOR
    ───────────────────────────────────────── */
    const dot  = document.querySelector('.cursor-dot');
    const ring = document.querySelector('.cursor-ring');

    if (dot && ring) {
        let mouseX = 0, mouseY = 0;
        let ringX  = 0, ringY  = 0;

        document.addEventListener('mousemove', e => {
            mouseX = e.clientX;
            mouseY = e.clientY;
            dot.style.left  = mouseX + 'px';
            dot.style.top   = mouseY + 'px';
        });

        // Smooth lag for ring
        const animateRing = () => {
            ringX += (mouseX - ringX) * 0.12;
            ringY += (mouseY - ringY) * 0.12;
            ring.style.left = ringX + 'px';
            ring.style.top  = ringY + 'px';
            requestAnimationFrame(animateRing);
        };
        animateRing();

        // Hover effect on interactive elements
        document.querySelectorAll('a, button, .skill-card, .project-card, .cert-card, .stat-card').forEach(el => {
            el.addEventListener('mouseenter', () => ring.classList.add('hovered'));
            el.addEventListener('mouseleave', () => ring.classList.remove('hovered'));
        });

        document.addEventListener('mouseleave', () => {
            dot.style.opacity  = '0';
            ring.style.opacity = '0';
        });
        document.addEventListener('mouseenter', () => {
            dot.style.opacity  = '1';
            ring.style.opacity = '1';
        });
    }

    /* ─────────────────────────────────────────
       2. PARTICLE CANVAS
    ───────────────────────────────────────── */
    const canvas = document.getElementById('particle-canvas');
    if (canvas) {
        const ctx = canvas.getContext('2d');
        let W, H, particles = [];

        const resize = () => {
            W = canvas.width  = window.innerWidth;
            H = canvas.height = window.innerHeight;
        };
        resize();
        window.addEventListener('resize', resize);

        const COLORS = ['rgba(99,102,241,', 'rgba(236,72,153,', 'rgba(20,184,166,'];

        class Particle {
            constructor() { this.reset(true) }
            reset(init = false) {
                this.x  = Math.random() * W;
                this.y  = init ? Math.random() * H : H + 10;
                this.vx = (Math.random() - 0.5) * 0.3;
                this.vy = -(Math.random() * 0.6 + 0.2);
                this.r  = Math.random() * 1.8 + 0.4;
                this.c  = COLORS[Math.floor(Math.random() * COLORS.length)];
                this.a  = Math.random() * 0.5 + 0.2;
                this.life = 0;
                this.maxLife = Math.random() * 300 + 200;
            }
            update() {
                this.x += this.vx; this.y += this.vy; this.life++;
                if (this.life > this.maxLife || this.y < -10) this.reset();
            }
            draw() {
                const alpha = this.a * (1 - this.life / this.maxLife);
                ctx.beginPath();
                ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
                ctx.fillStyle = this.c + alpha + ')';
                ctx.fill();
            }
        }

        for (let i = 0; i < 90; i++) particles.push(new Particle());

        const tick = () => {
            ctx.clearRect(0, 0, W, H);
            particles.forEach(p => { p.update(); p.draw() });
            requestAnimationFrame(tick);
        };
        tick();
    }

    /* ─────────────────────────────────────────
       3. NAVBAR SCROLL + ACTIVE LINK
    ───────────────────────────────────────── */
    const navbar   = document.querySelector('.navbar');
    const sections = document.querySelectorAll('section[id]');
    const navItems = document.querySelectorAll('.nav-links a');

    const onScroll = () => {
        // scrolled glass effect
        navbar.classList.toggle('scrolled', window.scrollY > 60);

        // active nav link
        let current = '';
        sections.forEach(sec => {
            if (window.scrollY >= sec.offsetTop - 120) current = sec.id;
        });
        navItems.forEach(a => {
            a.classList.remove('active');
            if (a.getAttribute('href') === '#' + current) a.classList.add('active');
        });
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    /* ─────────────────────────────────────────
       4. MOBILE MENU
    ───────────────────────────────────────── */
    const mobileBtn = document.querySelector('.mobile-menu-btn');
    const navLinks  = document.querySelector('.nav-links');

    mobileBtn?.addEventListener('click', () => {
        const open = navLinks.classList.toggle('nav-active');
        mobileBtn.classList.toggle('active', open);
        document.body.style.overflow = open ? 'hidden' : '';
    });

    navItems.forEach(a => a.addEventListener('click', () => {
        navLinks.classList.remove('nav-active');
        mobileBtn.classList.remove('active');
        document.body.style.overflow = '';
    }));

    /* ─────────────────────────────────────────
       5. SCROLL REVEAL
    ───────────────────────────────────────── */
    const reveals = document.querySelectorAll('.reveal');

    const io = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
                io.unobserve(entry.target);
            }
        });
    }, { threshold: 0.12 });

    reveals.forEach(el => io.observe(el));

    /* ─────────────────────────────────────────
       6. COUNTER ANIMATION
    ───────────────────────────────────────── */
    const counters = document.querySelectorAll('.counter');

    const counterIO = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (!entry.isIntersecting) return;
            const el = entry.target;
            const target = +el.dataset.target;
            const suffix = el.dataset.suffix !== undefined ? el.dataset.suffix : '+';
            let start = 0;
            const duration = 1600;
            const step = (timestamp) => {
                if (!start) start = timestamp;
                const progress = Math.min((timestamp - start) / duration, 1);
                const ease = 1 - Math.pow(1 - progress, 3); // ease-out cubic
                el.textContent = Math.floor(ease * target) + suffix;
                if (progress < 1) requestAnimationFrame(step);
                else el.textContent = target + suffix;
            };
            requestAnimationFrame(step);
            counterIO.unobserve(el);
        });
    }, { threshold: 0.5 });

    counters.forEach(el => counterIO.observe(el));

    /* ─────────────────────────────────────────
       7. SKILL BAR ANIMATION
    ───────────────────────────────────────── */
    const barFills = document.querySelectorAll('.bar-fill');

    const barIO = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (!entry.isIntersecting) return;
            const bar = entry.target;
            setTimeout(() => {
                bar.style.width = bar.dataset.width + '%';
            }, 200);
            barIO.unobserve(bar);
        });
    }, { threshold: 0.5 });

    barFills.forEach(b => barIO.observe(b));

    /* ─────────────────────────────────────────
       8. TYPED TEXT EFFECT
    ───────────────────────────────────────── */
    const typedEl = document.getElementById('typed-text');
    if (typedEl) {
        const phrases = [
            'scalable web apps.',
            'AI/ML solutions.',
            'computer vision systems.',
            'secure backends.',
            'intelligent products.',
        ];
        let phraseIdx = 0, charIdx = 0, deleting = false;

        const type = () => {
            const phrase = phrases[phraseIdx];
            if (deleting) {
                typedEl.textContent = phrase.substring(0, charIdx - 1);
                charIdx--;
            } else {
                typedEl.textContent = phrase.substring(0, charIdx + 1);
                charIdx++;
            }

            let delay = deleting ? 45 : 80;

            if (!deleting && charIdx === phrase.length) {
                delay = 2000;
                deleting = true;
            } else if (deleting && charIdx === 0) {
                deleting = false;
                phraseIdx = (phraseIdx + 1) % phrases.length;
                delay = 400;
            }
            setTimeout(type, delay);
        };
        setTimeout(type, 800);
    }

    /* ─────────────────────────────────────────
       9. IMAGE SLIDER
    ───────────────────────────────────────── */
    const sliderImgs = document.querySelectorAll('.slider-img');
    const photoDots  = document.querySelectorAll('.photo-dot');
    let currentSlide = 0;

    function goToSlide(idx) {
        sliderImgs[currentSlide]?.classList.remove('active');
        photoDots[currentSlide]?.classList.remove('active');
        currentSlide = idx;
        sliderImgs[currentSlide]?.classList.add('active');
        photoDots[currentSlide]?.classList.add('active');
    }

    if (sliderImgs.length > 0) {
        // Auto-advance
        setInterval(() => {
            goToSlide((currentSlide + 1) % sliderImgs.length);
        }, 4000);

        // Manual dot click
        photoDots.forEach((dot, i) => {
            dot.addEventListener('click', () => goToSlide(i));
        });
    }

    /* ─────────────────────────────────────────
       10. 3D TILT ON PROFILE (hex-frame)
    ───────────────────────────────────────── */
    const tiltWrapper = document.querySelector('.hero-visual');
    const tiltEl      = document.querySelector('.hex-frame');

    if (tiltWrapper && tiltEl) {
        tiltWrapper.addEventListener('mousemove', e => {
            const { left, top, width, height } = tiltWrapper.getBoundingClientRect();
            const x = e.clientX - left, y = e.clientY - top;
            const rx = ((y - height / 2) / (height / 2)) * -14;
            const ry = ((x - width  / 2) / (width  / 2)) *  14;
            tiltEl.style.transform = `perspective(1000px) rotateX(${rx}deg) rotateY(${ry}deg) scale3d(1.03,1.03,1.03)`;
        });
        tiltWrapper.addEventListener('mouseleave', () => {
            tiltEl.style.transform = 'perspective(1000px) rotateX(0) rotateY(0) scale3d(1,1,1)';
        });
    }

    /* ─────────────────────────────────────────
       11. PARALLAX BACKGROUND GLOWS
    ───────────────────────────────────────── */
    const glows = document.querySelectorAll('.glow');
    let lastGlowX = 0, lastGlowY = 0;

    document.addEventListener('mousemove', e => {
        lastGlowX = e.clientX / window.innerWidth;
        lastGlowY = e.clientY / window.innerHeight;
    });

    const animateGlows = () => {
        glows.forEach((g, i) => {
            const speed = (i + 1) * 18;
            const x = (lastGlowX * speed) - speed / 2;
            const y = (lastGlowY * speed) - speed / 2;
            g.style.transform = `translate(${x}px, ${y}px)`;
        });
        requestAnimationFrame(animateGlows);
    };
    animateGlows();

    /* ─────────────────────────────────────────
       12. CONTACT FORM
    ───────────────────────────────────────── */
    const form = document.getElementById('contact-form');
    if (form) {
        form.addEventListener('submit', async e => {
            e.preventDefault();
            const btn      = form.querySelector('button[type="submit"]');
            const btnText  = btn.querySelector('.btn-text');
            const origText = btnText.textContent;

            const name    = document.getElementById('name').value.trim();
            const email   = document.getElementById('email').value.trim();
            const message = document.getElementById('message').value.trim();

            btn.disabled = true;
            btnText.textContent = 'Sending…';

            try {
                const API_URL = window.location.hostname === 'localhost' ? 'http://localhost:8001' : '';
                const res = await fetch(`${API_URL}/api/contact`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ name, email, message }),
                });
                if (res.ok) {
                    btnText.textContent = '✓ Message Sent!';
                    btn.style.background = 'linear-gradient(135deg,#14b8a6,#0d9488)';
                    form.reset();
                } else {
                    throw new Error('Server error');
                }
            } catch {
                btnText.textContent = '✕ Failed — try email directly';
                btn.style.background = 'linear-gradient(135deg,#ef4444,#dc2626)';
            }

            setTimeout(() => {
                btnText.textContent = origText;
                btn.style.background = '';
                btn.disabled = false;
            }, 4000);
        });
    }

    /* ─────────────────────────────────────────
       13. PAGE ENTRANCE — stagger nav items
    ───────────────────────────────────────── */
    navItems.forEach((a, i) => {
        a.style.opacity = '0';
        a.style.transform = 'translateY(-10px)';
        setTimeout(() => {
            a.style.transition = 'opacity .5s ease, transform .5s ease';
            a.style.opacity = '1';
            a.style.transform = 'translateY(0)';
        }, 200 + i * 80);
    });

    /* ─────────────────────────────────────────
       14. MAGNETIC BUTTON EFFECT
    ───────────────────────────────────────── */
    document.querySelectorAll('.btn-primary, .btn-secondary').forEach(btn => {
        btn.addEventListener('mousemove', e => {
            const rect = btn.getBoundingClientRect();
            const x = e.clientX - rect.left - rect.width  / 2;
            const y = e.clientY - rect.top  - rect.height / 2;
            btn.style.transform = `translate(${x * 0.22}px, ${y * 0.22}px)`;
        });
        btn.addEventListener('mouseleave', () => {
            btn.style.transform = '';
        });
    });

    /* ─────────────────────────────────────────
       15. RIPPLE CLICK EFFECT
    ───────────────────────────────────────── */
    document.querySelectorAll('.btn, .skill-card, .project-card, .cert-card').forEach(el => {
        el.addEventListener('click', e => {
            const rect = el.getBoundingClientRect();
            const ripple = document.createElement('span');
            const size   = Math.max(rect.width, rect.height) * 2;
            ripple.style.cssText = `
                position:absolute;
                width:${size}px;height:${size}px;
                left:${e.clientX - rect.left - size/2}px;
                top:${e.clientY  - rect.top  - size/2}px;
                background:rgba(255,255,255,0.12);
                border-radius:50%;
                transform:scale(0);
                animation:ripple-anim .6s ease-out forwards;
                pointer-events:none;
                z-index:999;
            `;
            // Inject keyframe once
            if (!document.getElementById('ripple-style')) {
                const s = document.createElement('style');
                s.id = 'ripple-style';
                s.textContent = '@keyframes ripple-anim{to{transform:scale(1);opacity:0}}';
                document.head.appendChild(s);
            }
            const prev = el.style.position;
            el.style.position = 'relative';
            el.style.overflow  = 'hidden';
            el.appendChild(ripple);
            setTimeout(() => {
                ripple.remove();
                if (!prev) el.style.position = '';
            }, 700);
        });
    });

    /* ─────────────────────────────────────────
       16. TILT on ALL CARDS
    ───────────────────────────────────────── */
    document.querySelectorAll('.skill-card, .project-card, .cert-card, .stat-card').forEach(card => {
        card.addEventListener('mousemove', e => {
            const r  = card.getBoundingClientRect();
            const x  = e.clientX - r.left;
            const y  = e.clientY - r.top;
            const rx = ((y - r.height / 2) / r.height) * -10;
            const ry = ((x - r.width  / 2) / r.width ) *  10;
            card.style.transform = `perspective(800px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-8px)`;
        });
        card.addEventListener('mouseleave', () => {
            card.style.transform = '';
        });
    });

    /* ─────────────────────────────────────────
       17. PAGE LOAD CURTAIN
    ───────────────────────────────────────── */
    const curtain = document.createElement('div');
    curtain.style.cssText = `
        position:fixed;inset:0;z-index:99999;
        background:var(--bg);
        display:flex;align-items:center;justify-content:center;
        transition:opacity .7s ease, transform .7s ease;
        flex-direction:column;gap:1.2rem;
    `;
    curtain.innerHTML = `
        <div style="font-size:2rem;font-weight:900;letter-spacing:-1px;color:#f1f5f9">
            Eyosias<span style="color:#6366f1">.</span>
        </div>
        <div style="width:180px;height:3px;background:rgba(255,255,255,.08);border-radius:3px;overflow:hidden">
            <div id="load-bar" style="height:100%;width:0;border-radius:3px;
                background:linear-gradient(90deg,#6366f1,#ec4899);
                transition:width .6s ease">
            </div>
        </div>
    `;
    document.body.appendChild(curtain);

    // Animate the load bar
    requestAnimationFrame(() => {
        document.getElementById('load-bar').style.width = '100%';
    });

    setTimeout(() => {
        curtain.style.opacity  = '0';
        curtain.style.transform = 'translateY(-20px)';
        setTimeout(() => curtain.remove(), 750);
    }, 900);

    /* ─────────────────────────────────────────
       18. SCROLL PROGRESS BAR
    ───────────────────────────────────────── */
    const progressBar = document.createElement('div');
    progressBar.style.cssText = `
        position:fixed;top:0;left:0;height:3px;width:0%;
        background:linear-gradient(90deg,#6366f1,#ec4899,#14b8a6);
        z-index:9999;transition:width .1s linear;
        box-shadow:0 0 10px rgba(99,102,241,.6);
    `;
    document.body.appendChild(progressBar);

    window.addEventListener('scroll', () => {
        const scrolled = window.scrollY;
        const total    = document.documentElement.scrollHeight - window.innerHeight;
        progressBar.style.width = ((scrolled / total) * 100) + '%';
    }, { passive: true });

    /* ─────────────────────────────────────────
       20. THEME TOGGLE (Dark / Light)
    ───────────────────────────────────────── */
    const themeBtn = document.getElementById('theme-toggle');
    const savedTheme = localStorage.getItem('theme') || 'dark';
    if (savedTheme === 'light') document.body.classList.replace('dark-mode', 'light-mode');

    themeBtn?.addEventListener('click', () => {
        const isLight = document.body.classList.toggle('light-mode');
        document.body.classList.toggle('dark-mode', !isLight);
        localStorage.setItem('theme', isLight ? 'light' : 'dark');
    });

    /* ─────────────────────────────────────────
       21. BACK TO TOP — progress ring
    ───────────────────────────────────────── */
    const bttBtn    = document.getElementById('btt-btn');
    const bttCircle = document.getElementById('btt-progress-circle');
    const circumference = 2 * Math.PI * 19; // r=19 → ~119.4

    window.addEventListener('scroll', () => {
        const scrolled = window.scrollY;
        const total    = document.documentElement.scrollHeight - window.innerHeight;
        const pct      = scrolled / total;
        const offset   = circumference * (1 - pct);
        if (bttCircle) bttCircle.style.strokeDashoffset = offset;
        bttBtn?.classList.toggle('visible', scrolled > 300);
    }, { passive: true });

    bttBtn?.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    /* ─────────────────────────────────────────
       22. TECH ITEM STAGGER ENTRANCE
    ───────────────────────────────────────── */
    const techItems = document.querySelectorAll('.tech-item');
    const techIO = new IntersectionObserver(entries => {
        if (!entries[0].isIntersecting) return;
        techItems.forEach((item, i) => {
            item.style.opacity   = '0';
            item.style.transform = 'translateY(20px) scale(0.9)';
            setTimeout(() => {
                item.style.transition = `opacity .5s ease, transform .5s ease`;
                item.style.opacity    = '1';
                item.style.transform  = 'translateY(0) scale(1)';
            }, i * 55);
        });
        techIO.disconnect();
    }, { threshold: 0.2 });

    if (techItems.length) techIO.observe(techItems[0].closest('.tech-cloud') || techItems[0]);

    /* ─────────────────────────────────────────
       23. KONAMI CODE — Easter Egg 🎉
    ───────────────────────────────────────── */
    const konamiCode = ['ArrowUp','ArrowUp','ArrowDown','ArrowDown',
                        'ArrowLeft','ArrowRight','ArrowLeft','ArrowRight','b','a'];
    let konamiIdx = 0;
    const easterModal = document.getElementById('easter-modal');
    const easterClose = document.getElementById('easter-close');

    document.addEventListener('keydown', e => {
        if (e.key === konamiCode[konamiIdx]) {
            konamiIdx++;
            if (konamiIdx === konamiCode.length) {
                easterModal?.classList.add('show');
                konamiIdx = 0;
            }
        } else {
            konamiIdx = 0;
        }
    });

    easterClose?.addEventListener('click', () => easterModal?.classList.remove('show'));
    easterModal?.addEventListener('click', e => {
        if (e.target === easterModal) easterModal.classList.remove('show');
    });

    /* ─────────────────────────────────────────
       24. TESTIMONIAL CARD TILT
    ───────────────────────────────────────── */
    document.querySelectorAll('.testimonial-card').forEach(card => {
        card.addEventListener('mousemove', e => {
            const r  = card.getBoundingClientRect();
            const rx = ((e.clientY - r.top  - r.height/2) / r.height) * -6;
            const ry = ((e.clientX - r.left - r.width /2) / r.width ) *  6;
            card.style.transform = `perspective(800px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-6px)`;
        });
        card.addEventListener('mouseleave', () => { card.style.transform = ''; });
    });

    /* ─────────────────────────────────────────
       19. SECTION LABEL GLITCH ON ENTER
    ───────────────────────────────────────── */
    const labelIO = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (!entry.isIntersecting) return;
            const el = entry.target;
            el.style.animation = 'none';
            void el.offsetWidth; // reflow
            el.style.animation = 'label-in .6s ease forwards';
            // inject once
            if (!document.getElementById('label-anim')) {
                const s = document.createElement('style');
                s.id = 'label-anim';
                s.textContent = `
                    @keyframes label-in {
                        0%  { opacity:0; letter-spacing:6px; filter:blur(4px); }
                        100%{ opacity:1; letter-spacing:2px;  filter:blur(0);  }
                    }
                `;
                document.head.appendChild(s);
            }
            labelIO.unobserve(el);
        });
    }, { threshold: 0.8 });

    document.querySelectorAll('.section-label').forEach(el => {
        el.style.opacity = '0';
        labelIO.observe(el);
    });

});


/* ══════════════════════════════════════════
   NEW FEATURES v5
══════════════════════════════════════════ */

document.addEventListener('DOMContentLoaded', () => {

    const API = window.location.hostname === 'localhost' ? 'http://localhost:8001' : '';

    /* ─────────────────────────────────────────
       A. VISITOR COUNTER
    ───────────────────────────────────────── */
    const vcNum = document.getElementById('vc-num');
    if (vcNum) {
        fetch(`${API}/api/visitors/increment`, { method: 'POST' })
            .then(r => r.json())
            .then(d => {
                let n = 0;
                const target = d.count;
                const dur = 1200;
                const start = performance.now();
                const step = (now) => {
                    const p = Math.min((now - start) / dur, 1);
                    const ease = 1 - Math.pow(1 - p, 3);
                    vcNum.textContent = '#' + Math.floor(ease * target).toLocaleString();
                    if (p < 1) requestAnimationFrame(step);
                    else vcNum.textContent = '#' + target.toLocaleString();
                };
                requestAnimationFrame(step);
            })
            .catch(() => { vcNum.textContent = '#∞'; });
    }

    /* ─────────────────────────────────────────
       B. GITHUB LIVE REPOS
    ───────────────────────────────────────── */
    const ghGrid = document.getElementById('github-grid');
    if (ghGrid) {
        const LANG_COLORS = {
            Python: '#3776AB', JavaScript: '#f1e05a', TypeScript: '#3178C6',
            Dart: '#00B4AB', HTML: '#e34c26', CSS: '#563d7c', '—': '#8892a4'
        };
        fetch(`${API}/api/github/repos`)
            .then(r => r.json())
            .then(repos => {
                ghGrid.innerHTML = repos.map(repo => `
                    <a class="gh-card reveal" href="${repo.url}" target="_blank" rel="noopener">
                        <div class="gh-card-header">
                            <span class="gh-icon">📁</span>
                            <span class="gh-name">${repo.name}</span>
                        </div>
                        <p class="gh-desc">${repo.description}</p>
                        <div class="gh-footer">
                            <span class="gh-lang" style="background:${LANG_COLORS[repo.language] || '#6366f1'}22;color:${LANG_COLORS[repo.language] || '#6366f1'};border-color:${LANG_COLORS[repo.language] || '#6366f1'}44">${repo.language}</span>
                            <span class="gh-stat">⭐ ${repo.stars}</span>
                            <span class="gh-stat">🍴 ${repo.forks}</span>
                            <span class="gh-updated">${repo.updated}</span>
                        </div>
                    </a>
                `).join('');

                // re-run reveal observer on new cards
                ghGrid.querySelectorAll('.reveal').forEach(el => {
                    el.style.opacity = '0';
                    el.style.transform = 'translateY(20px)';
                    setTimeout(() => {
                        el.style.transition = 'opacity .6s ease, transform .6s ease';
                        el.style.opacity = '1';
                        el.style.transform = 'translateY(0)';
                    }, 100);
                });

                // Re-attach tilt
                ghGrid.querySelectorAll('.gh-card').forEach(card => {
                    card.addEventListener('mousemove', e => {
                        const r = card.getBoundingClientRect();
                        const rx = ((e.clientY - r.top  - r.height/2) / r.height) * -8;
                        const ry = ((e.clientX - r.left - r.width /2) / r.width ) *  8;
                        card.style.transform = `perspective(700px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-6px)`;
                    });
                    card.addEventListener('mouseleave', () => { card.style.transform = ''; });
                });
            })
            .catch(() => {
                ghGrid.innerHTML = '<p style="color:var(--text-muted);padding:2rem;grid-column:1/-1;text-align:center">Could not load GitHub data. <a href="https://github.com/Eyosias-befirdu" target="_blank" style="color:var(--accent)">Visit GitHub directly →</a></p>';
            });
    }

    /* ─────────────────────────────────────────
       C. RADAR / SPIDER CHART
    ───────────────────────────────────────── */
    const radarCanvas = document.getElementById('radar-canvas');
    if (radarCanvas) {
        const labels = ['AI / ML', 'Python Backend', 'Full-Stack Web', 'Cloud / DevOps', 'Mobile / Flutter', 'Security'];
        const values = [88, 90, 85, 78, 70, 75]; // 0-100
        const colors = ['#6366f1','#ec4899','#14b8a6','#f97316','#eab308','#38bdf8'];

        const radarIO = new IntersectionObserver(entries => {
            if (!entries[0].isIntersecting) return;
            radarIO.disconnect();
            drawRadar(radarCanvas, labels, values, colors);
        }, { threshold: 0.3 });
        radarIO.observe(radarCanvas);
    }

    function drawRadar(canvas, labels, values, colors) {
        const ctx = canvas.getContext('2d');
        const W = canvas.width, H = canvas.height;
        const cx = W / 2, cy = H / 2;
        const maxR = Math.min(W, H) / 2 - 60;
        const n = labels.length;
        const toRad = a => (a - 90) * Math.PI / 180;
        const pts = (level) => labels.map((_, i) => {
            const a = toRad((360 / n) * i);
            const r = maxR * level;
            return { x: cx + r * Math.cos(a), y: cy + r * Math.sin(a) };
        });

        // Concentric grid rings
        ctx.strokeStyle = 'rgba(255,255,255,.06)';
        ctx.lineWidth = 1;
        [0.2, 0.4, 0.6, 0.8, 1].forEach(lvl => {
            const p = pts(lvl);
            ctx.beginPath();
            p.forEach((pt, i) => i === 0 ? ctx.moveTo(pt.x, pt.y) : ctx.lineTo(pt.x, pt.y));
            ctx.closePath(); ctx.stroke();
        });

        // Axis lines + labels
        pts(1).forEach((pt, i) => {
            ctx.strokeStyle = 'rgba(255,255,255,.08)';
            ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(pt.x, pt.y); ctx.stroke();

            ctx.font = '600 12px Outfit, sans-serif';
            ctx.fillStyle = 'rgba(241,245,249,.7)';
            ctx.textAlign = pt.x < cx - 5 ? 'right' : pt.x > cx + 5 ? 'left' : 'center';
            ctx.textBaseline = pt.y < cy - 5 ? 'bottom' : pt.y > cy + 5 ? 'top' : 'middle';
            const pad = 14;
            const lx = cx + (maxR + pad) * Math.cos(toRad((360 / n) * i));
            const ly = cy + (maxR + pad) * Math.sin(toRad((360 / n) * i));
            ctx.fillText(labels[i], lx, ly);
        });

        // Animate filled polygon
        let progress = 0;
        const animate = () => {
            progress = Math.min(progress + 0.025, 1);
            const ease = 1 - Math.pow(1 - progress, 3);
            ctx.clearRect(0, 0, W, H);

            // redraw grid
            ctx.strokeStyle = 'rgba(255,255,255,.06)'; ctx.lineWidth = 1;
            [0.2, 0.4, 0.6, 0.8, 1].forEach(lvl => {
                const p = pts(lvl);
                ctx.beginPath();
                p.forEach((pt, i) => i === 0 ? ctx.moveTo(pt.x, pt.y) : ctx.lineTo(pt.x, pt.y));
                ctx.closePath(); ctx.stroke();
            });
            pts(1).forEach((pt, i) => {
                ctx.strokeStyle = 'rgba(255,255,255,.08)';
                ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(pt.x, pt.y); ctx.stroke();
                ctx.font = '600 12px Outfit, sans-serif'; ctx.fillStyle = 'rgba(241,245,249,.7)';
                ctx.textAlign = pt.x < cx - 5 ? 'right' : pt.x > cx + 5 ? 'left' : 'center';
                ctx.textBaseline = pt.y < cy - 5 ? 'bottom' : pt.y > cy + 5 ? 'top' : 'middle';
                const pad = 14;
                ctx.fillText(labels[i],
                    cx + (maxR + pad) * Math.cos(toRad((360 / n) * i)),
                    cy + (maxR + pad) * Math.sin(toRad((360 / n) * i)));
            });

            // Data polygon
            const dataPoints = labels.map((_, i) => {
                const a = toRad((360 / n) * i);
                const r = maxR * (values[i] / 100) * ease;
                return { x: cx + r * Math.cos(a), y: cy + r * Math.sin(a) };
            });

            // Fill
            const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, maxR);
            grad.addColorStop(0, 'rgba(99,102,241,.35)');
            grad.addColorStop(1, 'rgba(236,72,153,.15)');
            ctx.beginPath();
            dataPoints.forEach((pt, i) => i === 0 ? ctx.moveTo(pt.x, pt.y) : ctx.lineTo(pt.x, pt.y));
            ctx.closePath();
            ctx.fillStyle = grad; ctx.fill();
            ctx.strokeStyle = 'rgba(99,102,241,.8)'; ctx.lineWidth = 2;
            ctx.stroke();

            // Dot per vertex
            dataPoints.forEach((pt, i) => {
                ctx.beginPath();
                ctx.arc(pt.x, pt.y, 5, 0, Math.PI * 2);
                ctx.fillStyle = colors[i];
                ctx.fill();
                ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5; ctx.stroke();
            });

            if (progress < 1) requestAnimationFrame(animate);
        };
        requestAnimationFrame(animate);
    }

    /* ─────────────────────────────────────────
       D. TERMINAL CODE SNIPPETS
    ───────────────────────────────────────── */
    const snippets = [
        // detector.py
        `<span class="tk-cmt"># Real-time object detection — INSA project</span>
<span class="tk-kw">import</span> cv2
<span class="tk-kw">import</span> torch
<span class="tk-kw">from</span> ultralytics <span class="tk-kw">import</span> YOLO

<span class="tk-fn">model</span> = YOLO(<span class="tk-str">"yolov8n.pt"</span>)

<span class="tk-kw">def</span> <span class="tk-fn">detect_objects</span>(frame):
    results = model(frame, conf=<span class="tk-num">0.45</span>)
    <span class="tk-kw">for</span> r <span class="tk-kw">in</span> results:
        boxes = r.boxes.xyxy.cpu().numpy()
        <span class="tk-kw">for</span> box <span class="tk-kw">in</span> boxes:
            x1, y1, x2, y2 = map(<span class="tk-fn">int</span>, box[:4])
            cv2.rectangle(frame, (x1,y1), (x2,y2),
                         (<span class="tk-num">99</span>,<span class="tk-num">102</span>,<span class="tk-num">241</span>), <span class="tk-num">2</span>)
    <span class="tk-kw">return</span> frame`,

        // api.py
        `<span class="tk-dec">@app.post</span>(<span class="tk-str">"/api/analyze"</span>)
<span class="tk-kw">async def</span> <span class="tk-fn">analyze_image</span>(
    file: UploadFile = File(...),
    db: Session = Depends(get_db)
):
    <span class="tk-cmt"># Read & preprocess image</span>
    contents = <span class="tk-kw">await</span> file.read()
    img = preprocess(contents)

    <span class="tk-cmt"># Run inference</span>
    result = model.predict(img)
    confidence = <span class="tk-fn">float</span>(result.max())

    <span class="tk-kw">return</span> {
        <span class="tk-str">"label"</span>:      result.class_name,
        <span class="tk-str">"confidence"</span>: <span class="tk-fn">round</span>(confidence, <span class="tk-num">4</span>),
        <span class="tk-str">"processed"</span>:  <span class="tk-kw">True</span>
    }`,

        // train.py
        `<span class="tk-cmt"># Model training pipeline</span>
<span class="tk-kw">import</span> torch
<span class="tk-kw">import</span> torch.nn <span class="tk-kw">as</span> nn
<span class="tk-kw">from</span> torch.optim <span class="tk-kw">import</span> AdamW

<span class="tk-kw">def</span> <span class="tk-fn">train_epoch</span>(model, loader, optimizer):
    model.train()
    total_loss = <span class="tk-num">0.0</span>
    <span class="tk-kw">for</span> batch <span class="tk-kw">in</span> loader:
        imgs, labels = batch
        optimizer.zero_grad()
        preds = model(imgs)
        loss  = nn.CrossEntropyLoss()(preds, labels)
        loss.backward()
        optimizer.step()
        total_loss += loss.item()
    <span class="tk-kw">return</span> total_loss / <span class="tk-fn">len</span>(loader)`
    ];

    const codeEl   = document.getElementById('terminal-code');
    const tabs     = document.querySelectorAll('.t-tab');
    let activeSnip = 0;
    let typeTimer  = null;

    function typeSnippet(html) {
        if (!codeEl) return;
        clearTimeout(typeTimer);
        codeEl.innerHTML = '';
        const temp = document.createElement('div');
        temp.innerHTML = html;
        const plain = temp.textContent;
        let i = 0;

        const advance = () => {
            if (i <= plain.length) {
                // rebuild html up to char i of plain text
                let count = 0, result = '';
                let inTag = false;
                for (let j = 0; j < html.length; j++) {
                    if (html[j] === '<') { inTag = true; }
                    if (!inTag) { if (count >= i) break; count++; }
                    result += html[j];
                    if (html[j] === '>') { inTag = false; }
                }
                codeEl.innerHTML = result;
                i += 3; // type 3 chars per tick for speed
                if (i <= plain.length + 5) typeTimer = setTimeout(advance, 18);
            }
        };
        advance();
    }

    tabs.forEach((tab, idx) => {
        tab.addEventListener('click', () => {
            tabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            activeSnip = idx;
            typeSnippet(snippets[idx]);
        });
    });

    // Auto-start on scroll into view
    const termIO = new IntersectionObserver(entries => {
        if (!entries[0].isIntersecting) return;
        termIO.disconnect();
        typeSnippet(snippets[0]);
    }, { threshold: 0.3 });
    const termWrap = document.querySelector('.terminal-wrapper');
    if (termWrap) termIO.observe(termWrap);

    /* ─────────────────────────────────────────
       E. CASE STUDY MODALS
    ───────────────────────────────────────── */
    const cases = [
        {
            title: '🧠 AI Image Classification System',
            tags: ['Python', 'TensorFlow', 'OpenCV', 'FastAPI', 'INSA'],
            problem: 'INSA needed an automated system to classify incoming image data at scale, replacing a manual review process that created bottlenecks.',
            solution: 'Built a full computer vision pipeline: data collection → preprocessing → CNN training → REST API deployment. Used transfer learning on ResNet-50 for high accuracy with limited data.',
            tech: ['TensorFlow / Keras for model training', 'OpenCV for preprocessing & augmentation', 'FastAPI to serve predictions via REST API', 'Docker for containerised deployment', 'PostgreSQL for audit logging'],
            metrics: [{ val: '94%', label: 'Accuracy' }, { val: '28ms', label: 'Inference Time' }, { val: '10×', label: 'Faster Than Manual' }]
        },
        {
            title: '🌐 Full-Stack Web Application',
            tags: ['React', 'FastAPI', 'PostgreSQL', 'Docker', 'TypeScript'],
            problem: 'Required a secure, scalable internal platform to manage operational data with role-based access control and real-time updates.',
            solution: 'Designed and built a complete platform: React + TypeScript frontend, FastAPI backend with JWT auth, PostgreSQL database with full audit trail.',
            tech: ['React + TypeScript SPA with Vite', 'FastAPI backend with JWT authentication', 'PostgreSQL with SQLAlchemy ORM', 'Role-based access control (RBAC)', 'CI/CD with GitHub Actions + Docker'],
            metrics: [{ val: '99.9%', label: 'Uptime' }, { val: '<150ms', label: 'API Response' }, { val: '3×', label: 'Dev Speed' }]
        },
        {
            title: '🎯 AI-Powered Detection System',
            tags: ['Python', 'YOLOv8', 'PyTorch', 'OpenCV', 'Real-time'],
            problem: 'Needed a real-time object detection system deployable in a high-security environment with strict latency requirements (sub-50ms per frame).',
            solution: 'Implemented YOLOv8 fine-tuned on a custom dataset, optimised with TensorRT for edge deployment. Built a streaming pipeline with OpenCV and a monitoring dashboard.',
            tech: ['YOLOv8 fine-tuned on custom dataset', 'TensorRT optimisation for edge GPUs', 'OpenCV streaming pipeline at 30fps', 'Real-time monitoring dashboard', 'Secure deployment on air-gapped servers'],
            metrics: [{ val: '30fps', label: 'Throughput' }, { val: '38ms', label: 'Latency' }, { val: '91%', label: 'mAP Score' }]
        }
    ];

    const modalOverlay = document.getElementById('case-modal');
    const modalContent = document.getElementById('modal-content');
    const modalClose   = document.getElementById('modal-close');

    document.querySelectorAll('.btn-case').forEach(btn => {
        btn.addEventListener('click', () => {
            const c = cases[+btn.dataset.case];
            if (!c || !modalContent) return;
            modalContent.innerHTML = `
                <h2>${c.title}</h2>
                <div class="modal-tags">${c.tags.map(t => `<span>${t}</span>`).join('')}</div>
                <div class="modal-section">
                    <h3>🔍 The Problem</h3>
                    <p>${c.problem}</p>
                </div>
                <div class="modal-section">
                    <h3>💡 The Solution</h3>
                    <p>${c.solution}</p>
                </div>
                <div class="modal-section">
                    <h3>🛠 Tech Used</h3>
                    <ul>${c.tech.map(t => `<li>${t}</li>`).join('')}</ul>
                </div>
                <div class="modal-section">
                    <h3>📊 Results</h3>
                    <div class="modal-metrics">
                        ${c.metrics.map(m => `<div class="mm-item"><strong>${m.val}</strong><span>${m.label}</span></div>`).join('')}
                    </div>
                </div>
            `;
            modalOverlay.classList.add('show');
            document.body.style.overflow = 'hidden';
        });
    });

    modalClose?.addEventListener('click', () => {
        modalOverlay.classList.remove('show');
        document.body.style.overflow = '';
    });
    modalOverlay?.addEventListener('click', e => {
        if (e.target === modalOverlay) {
            modalOverlay.classList.remove('show');
            document.body.style.overflow = '';
        }
    });

    /* ─────────────────────────────────────────
       F. CHATBOT WIDGET
    ───────────────────────────────────────── */
    const chatWidget   = document.getElementById('chat-widget');
    const chatToggle   = document.getElementById('chat-toggle');
    const chatBox      = document.getElementById('chat-box');
    const chatMessages = document.getElementById('chat-messages');
    const chatInput    = document.getElementById('chat-input');
    const chatSend     = document.getElementById('chat-send');

    chatToggle?.addEventListener('click', () => {
        chatWidget.classList.toggle('open');
        if (chatWidget.classList.contains('open')) chatInput?.focus();
    });

    document.querySelectorAll('.chat-suggest').forEach(btn => {
        btn.addEventListener('click', () => sendChat(btn.dataset.q));
    });

    chatSend?.addEventListener('click', () => sendChat(chatInput.value));
    chatInput?.addEventListener('keydown', e => {
        if (e.key === 'Enter') sendChat(chatInput.value);
    });

    function addMsg(text, who) {
        const div = document.createElement('div');
        div.className = `chat-msg ${who}`;
        div.innerHTML = `<span>${text}</span>`;
        chatMessages.appendChild(div);
        chatMessages.scrollTop = chatMessages.scrollHeight;
        return div;
    }

    async function sendChat(text) {
        if (!text || !text.trim()) return;
        if (chatInput) chatInput.value = '';

        // remove suggestions on first user msg
        document.querySelector('.chat-suggestions')?.remove();

        addMsg(text, 'user');

        // typing indicator
        const typing = addMsg('● ● ●', 'bot typing');

        try {
            const res = await fetch(`${API}/api/chat`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ message: text })
            });
            const data = await res.json();
            typing.remove();
            addMsg(data.reply, 'bot');
        } catch {
            typing.remove();
            addMsg("I'm having trouble connecting. Email eyosibef@gmail.com directly! 📧", 'bot');
        }
    }

});

