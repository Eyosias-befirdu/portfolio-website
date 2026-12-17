'use strict';

document.addEventListener('DOMContentLoaded', () => {
    const isLocalDev = ['localhost', '127.0.0.1'].includes(window.location.hostname);
    const API = isLocalDev ? 'http://localhost:8001' : '';
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const hasFinePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

    /* ─────────────────────────────────────────
       0. 3D GRAND DOOR ENTRANCE ANIMATION
    ───────────────────────────────────────── */
    const doorIntro   = document.getElementById('door-intro');
    const doorSkipBtn = document.getElementById('door-skip-btn');
    if (doorIntro) {
        if (prefersReducedMotion) {
            doorIntro.remove();
        } else {
            document.body.style.overflow = 'hidden';
            let finished = false;

            const finishDoorIntro = () => {
                if (finished) return;
                finished = true;
                doorIntro.classList.add('opening');
                document.body.style.overflow = '';
                setTimeout(() => doorIntro.remove(), 1850);
            };

            // Step 1: character walks up to the portal, stops, scans & waves
            requestAnimationFrame(() => {
                setTimeout(() => doorIntro.classList.add('approaching'), 180);
            });

            // Step 2: iris blades twist open with shockwave & he walks into the portal
            const autoTimer = setTimeout(finishDoorIntro, 2150);

            doorSkipBtn?.addEventListener('click', (e) => {
                e.stopPropagation();
                clearTimeout(autoTimer);
                document.body.style.overflow = '';
                doorIntro.remove();
            });
        }
    }

    /* ─────────────────────────────────────────
       1. PARTICLE CANVAS
    ───────────────────────────────────────── */
    const canvas = document.getElementById('particle-canvas');
    if (canvas && !prefersReducedMotion) {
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
            if (!document.hidden) {
                ctx.clearRect(0, 0, W, H);
                particles.forEach(p => { p.update(); p.draw(); });
            }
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
        // scrolled glass effect + hide ticker on scroll
        const isScrolled = window.scrollY > 60;
        navbar.classList.toggle('scrolled', isScrolled);
        document.body.classList.toggle('is-scrolled', isScrolled);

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
            'web apps people use.',
            'computer vision systems.',
            'fast Python backends.',
            'production AI tools.',
            'clean user interfaces.',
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
       9. INTERACTIVE HERO CHARACTER STAGE
    ───────────────────────────────────────── */
    const heroStage      = document.getElementById('hero-stage');
    const heroVisual     = document.querySelector('.hero-visual');
    const heroCharSvg    = document.querySelector('.hero-char-svg');
    const heroPupils     = document.querySelectorAll('.hero-pupil, .hero-pupil-glint');
    const stageStatusTxt = document.getElementById('stage-status-text');

    if (heroStage && hasFinePointer && !prefersReducedMotion) {
        const area = heroVisual || heroStage;
        area.addEventListener('mousemove', e => {
            const { left, top, width, height } = area.getBoundingClientRect();
            const nx = (e.clientX - left) / width - 0.5;   // -0.5 .. 0.5
            const ny = (e.clientY - top)  / height - 0.5;
            heroStage.style.transform = `perspective(1000px) rotateX(${ny * -14}deg) rotateY(${nx * 14}deg) scale3d(1.02,1.02,1.02)`;
            if (heroCharSvg) {
                heroCharSvg.style.transform = `translate(${nx * 12}px, ${ny * 10}px)`;
            }
        });
        area.addEventListener('mouseleave', () => {
            heroStage.style.transform = 'perspective(1000px) rotateX(0) rotateY(0) scale3d(1,1,1)';
            if (heroCharSvg) heroCharSvg.style.transform = '';
        });

        // Subtle eye & lens-glare tracking across the viewport
        const lensGlares = document.querySelectorAll('.lens-glare');
        document.addEventListener('mousemove', e => {
            if (!heroPupils.length) return;
            const rect = heroStage.getBoundingClientRect();
            const cx = rect.left + rect.width / 2;
            const cy = rect.top + rect.height * 0.38;
            const dx = Math.max(-3.2, Math.min(3.2, (e.clientX - cx) / 110));
            const dy = Math.max(-2.4, Math.min(2.4, (e.clientY - cy) / 110));
            heroPupils.forEach(p => {
                p.style.transform = `translate(${dx}px, ${dy}px)`;
            });
            lensGlares.forEach(g => {
                g.style.transform = `translate(${dx * 0.8}px, ${dy * 0.5}px)`;
            });
        });
    }

    if (heroStage) {
        const statuses = [
            'Building AI Vision',
            'Training Deep Models',
            'Shipping Full-Stack',
            'Open for Projects'
        ];
        let statusIdx = 0;
        const triggerWave = () => {
            heroStage.classList.remove('waving');
            void heroStage.offsetWidth;
            heroStage.classList.add('waving');
            statusIdx = (statusIdx + 1) % statuses.length;
            if (stageStatusTxt) stageStatusTxt.textContent = statuses[statusIdx];
            setTimeout(() => heroStage.classList.remove('waving'), 1500);
        };
        heroStage.addEventListener('click', triggerWave);
        heroStage.addEventListener('keydown', e => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                triggerWave();
            }
        });
    }

    /* ─────────────────────────────────────────
       11. PARALLAX BACKGROUND GLOWS
    ───────────────────────────────────────── */
    const glows = document.querySelectorAll('.glow');
    if (glows.length && hasFinePointer && !prefersReducedMotion) {
        let lastGlowX = 0, lastGlowY = 0;

        document.addEventListener('mousemove', e => {
            lastGlowX = e.clientX / window.innerWidth;
            lastGlowY = e.clientY / window.innerHeight;
        });

        const animateGlows = () => {
            if (!document.hidden) {
                glows.forEach((g, i) => {
                    const speed = (i + 1) * 18;
                    const x = (lastGlowX * speed) - speed / 2;
                    const y = (lastGlowY * speed) - speed / 2;
                    g.style.transform = `translate(${x}px, ${y}px)`;
                });
            }
            requestAnimationFrame(animateGlows);
        };
        animateGlows();
    }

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
                const res = await fetch(`${API}/api/contact`, {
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
       17. SCROLL PROGRESS BAR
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
       23. KONAMI CODE — Easter Egg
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

    /* ══════════════════════════════════════════
       FEATURES (API-backed)
    ══════════════════════════════════════════ */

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
                ghGrid.textContent = '';
                repos.forEach(repo => {
                    const safeUrl = typeof repo.url === 'string' && repo.url.startsWith('https://')
                        ? repo.url
                        : 'https://github.com/Eyosias-befirdu';

                    const card = document.createElement('a');
                    card.className = 'gh-card reveal';
                    card.href = safeUrl;
                    card.target = '_blank';
                    card.rel = 'noopener noreferrer';

                    const header = document.createElement('div');
                    header.className = 'gh-card-header';
                    const icon = document.createElement('span');
                    icon.className = 'gh-icon';
                    icon.textContent = 'Repo:';
                    const nameEl = document.createElement('span');
                    nameEl.className = 'gh-name';
                    nameEl.textContent = repo.name || '';
                    header.append(icon, nameEl);

                    const desc = document.createElement('p');
                    desc.className = 'gh-desc';
                    desc.textContent = repo.description || 'No description';

                    const footer = document.createElement('div');
                    footer.className = 'gh-footer';
                    const langColor = LANG_COLORS[repo.language] || '#6366f1';
                    const lang = document.createElement('span');
                    lang.className = 'gh-lang';
                    lang.style.background = `${langColor}22`;
                    lang.style.color = langColor;
                    lang.style.borderColor = `${langColor}44`;
                    lang.textContent = repo.language || '—';

                    const stars = document.createElement('span');
                    stars.className = 'gh-stat';
                    stars.textContent = `Stars: ${repo.stars ?? 0}`;

                    const forks = document.createElement('span');
                    forks.className = 'gh-stat';
                    forks.textContent = `Forks: ${repo.forks ?? 0}`;

                    const updated = document.createElement('span');
                    updated.className = 'gh-updated';
                    updated.textContent = repo.updated || '';

                    footer.append(lang, stars, forks, updated);
                    card.append(header, desc, footer);
                    ghGrid.appendChild(card);
                });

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

                // Re-attach tilt on fine pointer devices
                if (hasFinePointer && !prefersReducedMotion) {
                    ghGrid.querySelectorAll('.gh-card').forEach(card => {
                        card.addEventListener('mousemove', e => {
                            const r = card.getBoundingClientRect();
                            const rx = ((e.clientY - r.top  - r.height/2) / r.height) * -8;
                            const ry = ((e.clientX - r.left - r.width /2) / r.width ) *  8;
                            card.style.transform = `perspective(700px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-6px)`;
                        });
                        card.addEventListener('mouseleave', () => { card.style.transform = ''; });
                    });
                }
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
            title: 'AI Image Classification System',
            tags: ['Python', 'TensorFlow', 'OpenCV', 'FastAPI', 'INSA'],
            problem: 'INSA needed an automated system to classify incoming image data at scale, replacing a manual review process that created bottlenecks.',
            solution: 'Built a full computer vision pipeline: data collection → preprocessing → CNN training → REST API deployment. Used transfer learning on ResNet-50 for high accuracy with limited data.',
            tech: ['TensorFlow / Keras for model training', 'OpenCV for preprocessing & augmentation', 'FastAPI to serve predictions via REST API', 'Docker for containerised deployment', 'PostgreSQL for audit logging'],
            metrics: [{ val: '94%', label: 'Accuracy' }, { val: '28ms', label: 'Inference Time' }, { val: '10×', label: 'Faster Than Manual' }]
        },
        {
            title: 'Full-Stack Web Application',
            tags: ['React', 'FastAPI', 'PostgreSQL', 'Docker', 'TypeScript'],
            problem: 'Required a secure, scalable internal platform to manage operational data with role-based access control and real-time updates.',
            solution: 'Designed and built a complete platform: React + TypeScript frontend, FastAPI backend with JWT auth, PostgreSQL database with full audit trail.',
            tech: ['React + TypeScript SPA with Vite', 'FastAPI backend with JWT authentication', 'PostgreSQL with SQLAlchemy ORM', 'Role-based access control (RBAC)', 'CI/CD with GitHub Actions + Docker'],
            metrics: [{ val: '99.9%', label: 'Uptime' }, { val: '<150ms', label: 'API Response' }, { val: '3×', label: 'Dev Speed' }]
        },
        {
            title: 'AI-Powered Detection System',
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
                    <h3>The Problem</h3>
                    <p>${c.problem}</p>
                </div>
                <div class="modal-section">
                    <h3>The Solution</h3>
                    <p>${c.solution}</p>
                </div>
                <div class="modal-section">
                    <h3>Tech Used</h3>
                    <ul>${c.tech.map(t => `<li>${t}</li>`).join('')}</ul>
                </div>
                <div class="modal-section">
                    <h3>Results</h3>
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
       E2. DEV NOTES ARTICLE READER
    ───────────────────────────────────────── */
    const articles = [
        {
            tag: 'AI / ML',
            title: 'How I Built a Real-Time Object Detection System at INSA',
            meta: 'August 2026 · 5 min read',
            sections: [
                {
                    heading: '1. Defining Latency & Accuracy Targets',
                    body: 'Real-time detection in production requires balancing mAP with frame-by-frame latency. Our target was sub-40ms per frame (25–30 FPS) on constrained edge hardware without sacrificing precision.'
                },
                {
                    heading: '2. Data Pipeline & Model Tuning',
                    body: 'We curated a clean, augmented dataset using OpenCV (mosaic, lighting jitter, perspective warps) and fine-tuned YOLOv8. Exporting to ONNX and TensorRT cut inference latency by more than half.'
                },
                {
                    heading: '3. Serving & Monitoring',
                    body: 'Wrapped the inference loop with a FastAPI control plane and lightweight health/throughput metrics so operators can monitor FPS, confidence distributions, and alerts in real time.'
                }
            ]
        },
        {
            tag: 'Full-Stack',
            title: 'FastAPI vs Django: What I Actually Use at Work',
            meta: 'July 2026 · 4 min read',
            sections: [
                {
                    heading: 'When I Choose FastAPI',
                    body: 'For AI model serving, async microservices, and high-throughput REST APIs, FastAPI wins on speed, Pydantic type safety, and automatic OpenAPI docs.'
                },
                {
                    heading: 'When I Choose Django',
                    body: 'For data-heavy internal platforms that need an admin panel, mature ORM migrations, and built-in auth/permissions out of the box, Django saves weeks of boilerplate.'
                },
                {
                    heading: 'My Production Setup',
                    body: 'Often the best architecture uses both: Django or React for the core portal, and FastAPI microservices behind Nginx for ML inference and real-time endpoints.'
                }
            ]
        },
        {
            tag: 'Career',
            title: 'Getting AWS Certified as a Self-Taught Developer in Ethiopia',
            meta: 'June 2026 · 6 min read',
            sections: [
                {
                    heading: '1. Focusing on Core Cloud Concepts',
                    body: 'Instead of memorizing every service name, I focused on IAM security, VPC networking, EC2 vs Lambda compute models, S3 storage classes, and pricing/billing tradeoffs.'
                },
                {
                    heading: '2. Hands-On Practice',
                    body: 'Deploying real containerized FastAPI + static frontend apps, configuring security groups, and reading AWS whitepapers made scenario questions intuitive on exam day.'
                },
                {
                    heading: '3. Key Takeaway',
                    body: 'Cloud fundamentals pair directly with full-stack and AI engineering — knowing how to deploy, secure, and scale what you build sets you apart.'
                }
            ]
        }
    ];

    document.querySelectorAll('[data-article]').forEach(btn => {
        btn.addEventListener('click', () => {
            const art = articles[+btn.dataset.article];
            if (!art || !modalContent || !modalOverlay) return;
            modalContent.textContent = '';

            const tagEl = document.createElement('div');
            tagEl.className = 'modal-tags';
            const tagSpan = document.createElement('span');
            tagSpan.textContent = art.tag;
            const metaSpan = document.createElement('span');
            metaSpan.textContent = art.meta;
            tagEl.append(tagSpan, metaSpan);

            const titleEl = document.createElement('h2');
            titleEl.textContent = art.title;

            modalContent.append(titleEl, tagEl);

            art.sections.forEach(sec => {
                const secDiv = document.createElement('div');
                secDiv.className = 'modal-section';
                const h3 = document.createElement('h3');
                h3.textContent = sec.heading;
                const p = document.createElement('p');
                p.textContent = sec.body;
                secDiv.append(h3, p);
                modalContent.appendChild(secDiv);
            });

            modalOverlay.classList.add('show');
            document.body.style.overflow = 'hidden';
        });
    });

    /* ─────────────────────────────────────────
       F. AI CHAT WIDGET (FAQ Only)
    ───────────────────────────────────────── */
    const chatWidget      = document.getElementById('chat-widget');
    const chatToggle      = document.getElementById('chat-toggle');
    const chatCloseBtn    = document.getElementById('chat-close-btn');
    const chatMessages    = document.getElementById('chat-messages');
    const chatInput       = document.getElementById('chat-input');
    const chatSend        = document.getElementById('chat-send');
    const chatSuggestions = document.getElementById('chat-suggestions');

    chatToggle?.addEventListener('click', () => {
        const isOpen = chatWidget.classList.toggle('open');
        if (isOpen) {
            const notif = chatWidget.querySelector('.chat-notif');
            if (notif) notif.style.display = 'none';
            chatInput?.focus();
        }
    });

    chatCloseBtn?.addEventListener('click', () => {
        chatWidget?.classList.remove('open');
    });

    document.querySelectorAll('.chat-suggest').forEach(btn => {
        btn.addEventListener('click', () => sendChat(btn.dataset.q));
    });

    chatSend?.addEventListener('click', () => sendChat(chatInput?.value || ''));
    chatInput?.addEventListener('keydown', e => {
        if (e.key === 'Enter') sendChat(chatInput.value);
    });

    function appendBubble(container, text, who) {
        if (!container) return null;
        const div = document.createElement('div');
        div.className = `chat-msg ${who}`;
        const span = document.createElement('span');
        span.textContent = text;
        div.appendChild(span);
        container.appendChild(div);
        container.scrollTop = container.scrollHeight;
        return div;
    }

    async function sendChat(text) {
        const cleanText = (text || '').trim();
        if (!cleanText) return;
        if (chatInput) chatInput.value = '';
        if (chatSuggestions) chatSuggestions.hidden = true;
        appendBubble(chatMessages, cleanText, 'user');

        const typing = appendBubble(chatMessages, '● ● ●', 'bot typing');

        try {
            const res = await fetch(`${API}/api/chat`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ message: cleanText })
            });
            const data = await res.json();
            typing?.remove();
            appendBubble(chatMessages, data.reply, 'bot');
        } catch {
            typing?.remove();
            appendBubble(chatMessages, "I'm having trouble connecting. Email eyosibef@gmail.com directly.", 'bot');
        }
    }

    /* ─────────────────────────────────────────
       G. DIRECT MESSAGE MODAL ("Let's Chat" button)
    ───────────────────────────────────────── */
    const dmModal  = document.getElementById('dm-modal');
    const dmClose  = document.getElementById('dm-close');
    const dmThread = document.getElementById('dm-thread');
    const dmForm   = document.getElementById('dm-form');
    const dmName   = document.getElementById('dm-name');
    const dmEmail  = document.getElementById('dm-email');
    const dmInput  = document.getElementById('dm-input');
    const dmSend   = document.getElementById('dm-send');

    if (dmName) dmName.value = localStorage.getItem('dm_name') || '';
    if (dmEmail) dmEmail.value = localStorage.getItem('dm_email') || '';

    function openDirectChat() {
        if (!dmModal) return;
        navLinks?.classList.remove('nav-active');
        mobileBtn?.classList.remove('active');
        dmModal.classList.add('show');
        document.body.style.overflow = 'hidden';
        if (dmName && !dmName.value.trim()) dmName.focus();
        else if (dmEmail && !dmEmail.value.trim()) dmEmail.focus();
        else dmInput?.focus();
    }

    function closeDirectChat() {
        if (!dmModal) return;
        dmModal.classList.remove('show');
        document.body.style.overflow = '';
    }

    document.querySelectorAll('[data-open-chat]').forEach(trigger => {
        trigger.addEventListener('click', (e) => {
            e.preventDefault();
            openDirectChat();
        });
    });

    dmClose?.addEventListener('click', closeDirectChat);
    dmModal?.addEventListener('click', (e) => {
        if (e.target === dmModal) closeDirectChat();
    });

    dmForm?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const senderName = (dmName?.value || '').trim();
        const senderEmail = (dmEmail?.value || '').trim();
        const messageText = (dmInput?.value || '').trim();

        if (!senderName || !senderEmail || !messageText) return;

        localStorage.setItem('dm_name', senderName);
        localStorage.setItem('dm_email', senderEmail);
        if (dmInput) dmInput.value = '';
        if (dmSend) dmSend.disabled = true;

        appendBubble(dmThread, messageText, 'user');
        const sending = appendBubble(dmThread, 'Sending…', 'bot typing');

        try {
            const res = await fetch(`${API}/api/contact`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    name: senderName,
                    email: senderEmail,
                    message: messageText
                })
            });
            sending?.remove();
            if (res.ok) {
                appendBubble(dmThread, `Delivered to Eyosias. He will reply to ${senderEmail}.`, 'bot');
            } else {
                const err = await res.json().catch(() => ({}));
                appendBubble(dmThread, err.detail || 'Could not send message. Please try again.', 'bot');
            }
        } catch {
            sending?.remove();
            appendBubble(dmThread, 'Connection error. Please email eyosibef@gmail.com directly.', 'bot');
        } finally {
            if (dmSend) dmSend.disabled = false;
            dmInput?.focus();
        }
    });

    /* ─────────────────────────────────────────
       H. PROJECT CATEGORY FILTER TABS
    ───────────────────────────────────────── */
    const filterPills = document.querySelectorAll('.filter-pill');
    const projectCards = document.querySelectorAll('.project-card[data-categories]');

    filterPills.forEach(pill => {
        pill.addEventListener('click', () => {
            const target = pill.dataset.filter || 'all';
            filterPills.forEach(p => p.classList.toggle('active', p === pill));
            projectCards.forEach(card => {
                const cats = (card.dataset.categories || '').split(' ');
                const show = target === 'all' || cats.includes(target);
                card.classList.toggle('is-hidden', !show);
            });
        });
    });

    /* ─────────────────────────────────────────
       I. INTERACTIVE VISION API PLAYGROUND
    ───────────────────────────────────────── */
    const visionFile    = document.getElementById('vision-file');
    const visionPreview = document.getElementById('vision-preview');
    const visionRunBtn  = document.getElementById('vision-run-btn');
    const visionResults = document.getElementById('vision-results');
    let selectedVisionBlob = null;

    document.querySelectorAll('.sample-btn[data-sample]').forEach(btn => {
        btn.addEventListener('click', () => {
            selectedVisionBlob = null;
            if (visionPreview) visionPreview.src = btn.dataset.sample;
        });
    });

    visionFile?.addEventListener('change', () => {
        const file = visionFile.files?.[0];
        if (!file) return;
        selectedVisionBlob = file;
        if (visionPreview) visionPreview.src = URL.createObjectURL(file);
    });

    visionRunBtn?.addEventListener('click', async () => {
        if (!visionResults || !visionPreview) return;
        visionRunBtn.disabled = true;
        visionRunBtn.textContent = 'Analyzing…';

        try {
            let fileToSend = selectedVisionBlob;
            if (!fileToSend) {
                const imgRes = await fetch(visionPreview.src);
                fileToSend = await imgRes.blob();
            }

            const form = new FormData();
            form.append('file', fileToSend, selectedVisionBlob?.name || 'sample.jpg');

            const res = await fetch(`${API}/api/analyze-image`, {
                method: 'POST',
                body: form
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.detail || 'Analysis failed');

            visionResults.textContent = '';

            const grid = document.createElement('div');
            grid.className = 'vr-grid';
            const stats = [
                ['Resolution', data.resolution],
                ['Format', data.format],
                ['Brightness', `${data.brightness_pct}% (${data.tone})`],
                ['Edge Detail', `${data.detail_score}% (${data.complexity})`],
                ['Inference Latency', `${data.latency_ms} ms`]
            ];
            stats.forEach(([label, val]) => {
                const box = document.createElement('div');
                box.className = 'vr-stat';
                const sp = document.createElement('span');
                sp.textContent = label;
                const st = document.createElement('strong');
                st.textContent = val;
                box.append(sp, st);
                grid.appendChild(box);
            });

            const pal = document.createElement('div');
            pal.className = 'vr-palette';
            (data.palette || []).forEach(hex => {
                const sw = document.createElement('span');
                sw.className = 'vr-swatch';
                const dot = document.createElement('i');
                dot.style.background = hex;
                const code = document.createTextNode(hex);
                sw.append(dot, code);
                pal.appendChild(sw);
            });

            visionResults.append(grid, pal);
        } catch (err) {
            visionResults.textContent = '';
            const msg = document.createElement('div');
            msg.className = 'vr-placeholder';
            msg.textContent = err.message || 'Could not reach Vision API.';
            visionResults.appendChild(msg);
        } finally {
            visionRunBtn.disabled = false;
            visionRunBtn.textContent = 'Run Vision Analysis';
        }
    });

});

