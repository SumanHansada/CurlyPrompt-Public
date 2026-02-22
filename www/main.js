// --- GSAP Setup ---
gsap.registerPlugin(ScrollTrigger);

// --- Navbar Scroll Effect ---
const navbar = document.getElementById('navbar');
let lastScroll = 0;

if (navbar) {
    window.addEventListener('scroll', () => {
        const currentScroll = window.pageYOffset;

        if (currentScroll > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }

        lastScroll = currentScroll;
    });
}

// --- Section Headers Animation ---
gsap.utils.toArray('.section-header').forEach(header => {
    gsap.to(header, {
        scrollTrigger: {
            trigger: header,
            start: 'top 80%',
        },
        opacity: 1,
        y: 0,
        duration: 0.8,
        ease: 'power3.out'
    });
});

// --- Flow Animation: Templates → CurlyPrompt → AI Tools ---
(function () {
    const svg = document.getElementById('flow-svg');
    if (!svg) return;

    var allPaths = [];

    function buildLines() {
        svg.querySelectorAll('path, circle.flow-dot').forEach(el => el.remove());
        allPaths = [];

        const container = svg.closest('.relative');
        if (!container) return;
        const rect = container.getBoundingClientRect();

        function cy(el) {
            const r = el.getBoundingClientRect();
            return r.top + r.height / 2 - rect.top;
        }
        function rightEdge(el) {
            const r = el.getBoundingClientRect();
            return r.right - rect.left;
        }
        function leftEdge(el) {
            const r = el.getBoundingClientRect();
            return r.left - rect.left;
        }
        function cx(el) {
            const r = el.getBoundingClientRect();
            return r.left + r.width / 2 - rect.left;
        }

        const hubCircle = container.querySelector('#flow-hub-circle');
        const hubX = cx(hubCircle);
        const hubY = cy(hubCircle);
        const hubR = hubCircle.getBoundingClientRect().width / 2;

        function makePath(d, grad, cls) {
            const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
            path.setAttribute('d', d);
            path.setAttribute('stroke', 'url(#' + grad + ')');
            path.setAttribute('stroke-width', '1.5');
            path.setAttribute('fill', 'none');
            path.classList.add(cls);
            const len = path.getTotalLength ? path.getTotalLength() : 500;
            path.style.strokeDasharray = len;
            path.style.strokeDashoffset = len;
            svg.appendChild(path);
            allPaths.push(path);
            return path;
        }

        const isMobile = window.innerWidth < 768;

        if (isMobile) {
            function bottomEdge(el) {
                const r = el.getBoundingClientRect();
                return r.bottom - rect.top;
            }
            function topEdge(el) {
                const r = el.getBoundingClientRect();
                return r.top - rect.top;
            }
            const hubTop = topEdge(hubCircle);
            const hubBottom = bottomEdge(hubCircle);
            const leftCards = container.querySelectorAll('.flow-left > div');
            const rightItems = container.querySelectorAll('.flow-right-item');
            const count = leftCards.length;
            const spread = 60;

            // Converge: each card fans out from its position, all meeting at hub center
            leftCards.forEach((card, i) => {
                const offset = (i - (count - 1) / 2) * (spread / count);
                const x1 = hubX + offset;
                const y1 = bottomEdge(card);
                const cpy = y1 + (hubTop - y1) * 0.5;
                makePath(`M${x1},${y1} C${x1},${cpy} ${hubX},${cpy} ${hubX},${hubTop}`, 'grad-left', 'flow-path-left');
            });

            // Diverge: from hub center, fan out to each right item
            rightItems.forEach((item, i) => {
                const offset = (i - (rightItems.length - 1) / 2) * (spread / rightItems.length);
                const x2 = hubX + offset;
                const y2 = topEdge(item);
                const cpy = hubBottom + (y2 - hubBottom) * 0.5;
                makePath(`M${hubX},${hubBottom} C${hubX},${cpy} ${x2},${cpy} ${x2},${y2}`, 'grad-right', 'flow-path-right');
            });
        } else {
            // Horizontal layout
            container.querySelectorAll('.flow-left > div').forEach(card => {
                const x1 = rightEdge(card);
                const y1 = cy(card);
                const cpx = x1 + (hubX - x1) * 0.5;
                makePath(`M${x1},${y1} C${cpx},${y1} ${cpx},${hubY} ${hubX - hubR},${hubY}`, 'grad-left', 'flow-path-left');
            });

            container.querySelectorAll('.flow-right-item').forEach(item => {
                const x2 = leftEdge(item);
                const y2 = cy(item);
                const cpx = hubX + (x2 - hubX) * 0.5;
                makePath(`M${hubX + hubR},${hubY} C${cpx},${hubY} ${cpx},${y2} ${x2},${y2}`, 'grad-right', 'flow-path-right');
            });
        }
    }

    function spawnDots() {
        if (!allPaths.length) return;
        allPaths.forEach((path, i) => {
            const isLeft = path.classList.contains('flow-path-left');
            const color = isLeft ? '#a855f7' : '#22c55e';
            const dur = 2.2 + Math.random() * 0.6;
            const delay = i * 0.7;

            function launch() {
                const dot = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
                dot.setAttribute('r', '3');
                dot.setAttribute('fill', color);
                dot.setAttribute('opacity', '0');
                dot.classList.add('flow-dot');
                svg.appendChild(dot);

                const len = path.getTotalLength();
                const obj = { t: 0 };
                gsap.to(obj, {
                    t: 1,
                    duration: dur,
                    ease: 'power1.inOut',
                    onUpdate: function () {
                        const pt = path.getPointAtLength(obj.t * len);
                        dot.setAttribute('cx', pt.x);
                        dot.setAttribute('cy', pt.y);
                    },
                    onComplete: function () {
                        dot.remove();
                        launch();
                    }
                });
                gsap.to(dot, { opacity: 0.85, duration: 0.3 });
                gsap.to(dot, { opacity: 0, duration: 0.3, delay: dur - 0.3 });
            }

            gsap.delayedCall(delay, launch);
        });
    }

    // Build lines and animate on page load (flow is in hero, visible immediately)
    let built = false;
    function initFlow() {
        if (built) return;
        built = true;
        buildLines();

        var mob = window.innerWidth < 768;
        const tl = gsap.timeline({
            delay: 0.6,
            onComplete: spawnDots
        });
        tl.to('.flow-left', { opacity: 1, x: 0, y: 0, duration: 0.7, ease: 'back.out(1.4)' })
          .to('.flow-lines', { opacity: 1, duration: 0.1 }, '-=0.3')
          .to('.flow-center', { opacity: 1, scale: 1, duration: 0.5, ease: 'back.out(2)' }, '-=0.2')
          .to('.flow-path-left', { strokeDashoffset: 0, duration: 0.7, ease: 'power2.inOut', stagger: 0.06 }, '-=0.3')
          .to('.flow-path-right', { strokeDashoffset: 0, duration: 0.7, ease: 'power2.inOut', stagger: 0.06 }, '-=0.3')
          .to('.flow-arrow-left', { opacity: 1, scaleX: 1, duration: 0.3, ease: 'power2.out' }, '-=0.5')
          .to('.flow-arrow-right', { opacity: 1, scaleX: 1, duration: 0.3, ease: 'power2.out' }, '-=0.5')
          .to('.flow-right', { opacity: 1, x: 0, y: 0, duration: 0.7, ease: 'back.out(1.4)' }, '-=0.5');
    }

    if (document.readyState === 'complete') {
        initFlow();
    } else {
        window.addEventListener('load', initFlow);
    }

    window.addEventListener('resize', () => { if (built) buildLines(); });
})();

// --- Feature Cards Stagger ---
gsap.utils.toArray('.feature-card').forEach((card, i) => {
    gsap.to(card, {
        scrollTrigger: {
            trigger: card,
            start: 'top 85%',
        },
        opacity: 1,
        y: 0,
        duration: 0.8,
        ease: 'back.out(1.4)',
        delay: i * 0.1
    });
});

// --- Editor Section Animation ---
gsap.to('.editor-text', {
    scrollTrigger: {
        trigger: '#editor',
        start: 'top 70%',
    },
    opacity: 1,
    x: 0,
    duration: 1,
    ease: 'power3.out'
});

gsap.to('.editor-mockup', {
    scrollTrigger: {
        trigger: '#editor',
        start: 'top 70%',
    },
    opacity: 1,
    x: 0,
    duration: 1,
    ease: 'power3.out',
    delay: 0.2
});

// --- Parallax Effect for Hero Elements ---
gsap.to('.hero-mockup', {
    scrollTrigger: {
        trigger: '#hero',
        start: 'top top',
        end: 'bottom top',
        scrub: 1,
    },
    y: 200,
    scale: 0.9,
    opacity: 0.3,
    ease: 'none'
});

// --- Typing Demo Animation ---
const typingDemo = document.getElementById('typing-demo');

const demoSteps = [
    { type: 'comment', text: '// Dynamic prompt template', delay: 50 },
    { type: 'system', text: 'system: "Act as an expert copywriter"', delay: 40 },
    { type: 'blank', delay: 250 },
    {
        type: 'prompt',
        segments: [
            { kind: 'text', text: 'Write a ', delay: 50 },
            { kind: 'variable', text: '{{platform}}', delay: 75 },
            { kind: 'text', text: ' post about ', delay: 50 },
            { kind: 'variable', text: '{{topic}}', delay: 75 },
            { kind: 'text', text: ' targeting ', delay: 50 },
            { kind: 'variable', text: '{{audience}}', delay: 75 },
            { kind: 'text', text: '.', delay: 50 },
        ]
    },
    { type: 'blank', delay: 400 },
    {
        type: 'variables-panel',
        variables: [
            { label: 'platform', value: 'LinkedIn' },
            { label: 'topic', value: 'AI Agents' },
            { label: 'audience', value: 'Developers' }
        ]
    }
];

let currentLine = 0;
let currentChar = 0;
let isTyping = false;
let typeTimeout;

function typeWriter() {
    if (isTyping) return;
    isTyping = true;

    let html = '';
    let charIndex = 0;

    function typeStep(stepIndex) {
        if (stepIndex >= demoSteps.length) {
            // Animation complete, restart after delay
            setTimeout(() => {
                typingDemo.innerHTML = '';
                const varsContainer = document.getElementById('typing-vars');
                if (varsContainer) {
                    varsContainer.innerHTML = '';
                    varsContainer.style.padding = '0';
                    varsContainer.style.borderColor = 'transparent';
                    if (window.innerWidth < 768) {
                        varsContainer.classList.add('hidden');
                        varsContainer.classList.remove('flex');
                    }
                }
                isTyping = false;
                setTimeout(typeWriter, 2000);
            }, 3000);
            return;
        }

        const step = demoSteps[stepIndex];

        if (step.type === 'blank') {
            setTimeout(() => typeStep(stepIndex + 1), step.delay);
            return;
        }

        if (step.type === 'prompt') {
            const line = document.createElement('div');
            line.className = 'font-mono text-sm leading-relaxed text-white';
            typingDemo.appendChild(line);

            let segIdx = 0;
            function typeSeg() {
                if (segIdx >= step.segments.length) {
                    setTimeout(() => typeStep(stepIndex + 1), 200);
                    return;
                }
                const seg = step.segments[segIdx];
                let ci = 0;
                let span;
                if (seg.kind === 'variable') {
                    span = document.createElement('span');
                    span.className = 'bg-blue-500/30 text-blue-300 px-2 py-0.5 rounded';
                    line.appendChild(span);
                }
                function typeC() {
                    if (ci < seg.text.length) {
                        if (seg.kind === 'variable') {
                            span.textContent += seg.text[ci];
                        } else {
                            line.appendChild(document.createTextNode(seg.text[ci]));
                        }
                        ci++;
                        setTimeout(typeC, seg.delay);
                    } else {
                        segIdx++;
                        setTimeout(typeSeg, 100);
                    }
                }
                typeC();
            }
            typeSeg();
            return;
        }

        if (step.type === 'variables-panel') {
            const varsContainer = document.getElementById('typing-vars');
            if (varsContainer) {
                const isMob = window.innerWidth < 768;
                let varsHtml = '<div class="text-xs font-bold text-blue-400 mb-4 uppercase tracking-wide">Variables</div>';
                varsHtml += isMob ? '<div class="flex flex-wrap gap-3">' : '<div class="space-y-3">';
                step.variables.forEach(v => {
                    varsHtml += `
                        <div class="flex flex-col gap-1">
                            <span class="text-[11px] text-white/40 font-mono uppercase tracking-wider">${v.label}</span>
                            <span class="text-sm bg-blue-500/20 text-blue-300 px-3 py-1.5 rounded-lg font-mono">${v.value}</span>
                        </div>
                    `;
                });
                varsHtml += '</div>';
                varsContainer.innerHTML = varsHtml;
                varsContainer.classList.remove('hidden');
                varsContainer.classList.add('flex');
                varsContainer.style.padding = isMob ? '1rem 1.5rem' : '1.5rem';
                varsContainer.style.borderColor = 'rgba(255,255,255,0.08)';

                gsap.from(varsContainer, {
                    opacity: 0,
                    y: isMob ? 20 : 0,
                    x: isMob ? 0 : 20,
                    duration: 0.5,
                    ease: 'power3.out'
                });
                gsap.from(varsContainer.querySelectorAll('.flex.flex-col'), {
                    opacity: 0,
                    y: isMob ? 10 : 0,
                    x: isMob ? 0 : 15,
                    duration: 0.4,
                    ease: 'power3.out',
                    stagger: 0.1,
                    delay: 0.15
                });
            }

            setTimeout(() => typeStep(stepIndex + 1), 500);
            return;
        }

        const line = document.createElement('div');
        line.className = 'font-mono text-sm leading-relaxed';

        if (step.type === 'comment') {
            line.className += ' text-gray-500';
        } else if (step.type === 'system') {
            line.className += ' text-purple-400';
        } else {
            line.className += ' text-white';
        }

        typingDemo.appendChild(line);

        function typeChar() {
            if (charIndex < step.text.length) {
                const char = step.text[charIndex];

                if (step.type === 'variable') {
                    // Type variable character by character with highlight
                    const span = line.querySelector('.variable-text') || (() => {
                        const s = document.createElement('span');
                        s.className = 'variable-text bg-blue-500/30 text-blue-300 px-2 py-0.5 rounded';
                        line.appendChild(s);
                        return s;
                    })();
                    span.textContent += char;
                } else {
                    line.textContent += char;
                }

                charIndex++;
                setTimeout(typeChar, step.delay);
            } else {
                charIndex = 0;
                setTimeout(() => typeStep(stepIndex + 1), 200);
            }
        }

        typeChar();
    }

    typeStep(0);
}

// Start typing animation after a short delay
setTimeout(typeWriter, 1500);

// --- Interactive Editor Mockup ---
const templates = {
    seo: {
        comment: "// Generate high-converting social posts",
        system: "system: Act as an expert copywriter",
        content: `
            <div class="mt-2 text-white">
                Write a <span class="bg-blue-500/30 text-blue-300 px-2 py-0.5 rounded font-mono">{{platform}}</span> post
                about <span class="bg-blue-500/30 text-blue-300 px-2 py-0.5 rounded font-mono">{{topic}}</span>.
            </div>
            <div class="mt-2 text-white">
                Target: <span class="bg-blue-500/30 text-blue-300 px-2 py-0.5 rounded font-mono">{{audience}}</span>
            </div>
            <div class="mt-2 text-white">
                Keep it under 280 chars? <span class="bg-blue-500/30 text-blue-300 px-2 py-0.5 rounded font-mono">{{is_short}}</span>
            </div>
        `,
        variables: [
            { label: 'platform', value: 'LinkedIn' },
            { label: 'topic', value: 'AI Agents' },
            { label: 'audience', value: 'Developers' },
            { label: 'is_short', value: 'false', type: 'toggle' }
        ]
    },
    email: {
        comment: "// Professional email template",
        system: "system: Act as a helpful assistant",
        content: `
            <div class="mt-2 text-white">
                Hi <span class="bg-blue-500/30 text-blue-300 px-2 py-0.5 rounded font-mono">{{recipient}}</span>,
            </div>
            <div class="mt-3 text-white">
                Thanks for reaching out about <span class="bg-blue-500/30 text-blue-300 px-2 py-0.5 rounded font-mono">{{subject}}</span>.
            </div>
            <div class="mt-3 text-white">
                Response: <span class="bg-blue-500/30 text-blue-300 px-2 py-0.5 rounded font-mono">{{answer}}</span>
            </div>
            <div class="mt-4 text-white">Best,<br/>Suman Hansada</div>
        `,
        variables: [
            { label: 'recipient', value: 'Suman Hansada' },
            { label: 'subject', value: 'Q4 Planning' },
            { label: 'answer', value: 'Yes, absolutely!' }
        ]
    },
    refactor: {
        comment: "// Code optimization prompt",
        system: "system: Act as a Senior Software Engineer",
        content: `
            <div class="mt-2 text-white">
                Refactor this <span class="bg-blue-500/30 text-blue-300 px-2 py-0.5 rounded font-mono">{{language}}</span> function:
            </div>
            <div class="mt-3 p-3 bg-black/50 rounded border border-white/5 text-gray-400 font-mono text-xs">
                function process(data) {<br/>
                &nbsp;&nbsp;// existing code...<br/>
                }
            </div>
            <div class="mt-3 text-white">
                Optimize for: <span class="bg-blue-500/30 text-blue-300 px-2 py-0.5 rounded font-mono">{{metric}}</span>
            </div>
        `,
        variables: [
            { label: 'language', value: 'TypeScript' },
            { label: 'metric', value: 'Performance' }
        ]
    }
};

const editorContentEl = document.getElementById('editor-content');
const templateListEl = document.getElementById('template-list');

function renderTemplate(key) {
    const t = templates[key];
    if (!t) return;

    // Build variables HTML
    let varsHtml = '';
    t.variables.forEach(v => {
        if (v.type === 'toggle') {
            const isOn = v.value === 'true';
            varsHtml += `
                <div class="flex items-center justify-between">
                    <label class="text-xs text-blue-400">${v.label}</label>
                    <div class="w-10 h-5 ${isOn ? 'bg-blue-500/30' : 'bg-white/10'} rounded-full relative">
                        <div class="absolute ${isOn ? 'right-0.5' : 'left-0.5'} top-0.5 w-4 h-4 bg-blue-500 rounded-full transition-all"></div>
                    </div>
                </div>
            `;
        } else {
            varsHtml += `
                <div>
                    <label class="text-xs text-blue-400 block mb-1">${v.label}</label>
                    <div class="bg-black/50 border border-white/10 rounded px-2 py-1.5 text-white text-xs font-mono">${v.value}</div>
                </div>
            `;
        }
    });

    // Fade out old content
    gsap.to(editorContentEl, {
        opacity: 0,
        duration: 0.2,
        onComplete: () => {
            editorContentEl.innerHTML = `
                <div class="text-gray-500 mb-3 text-xs">${t.comment}</div>
                <div class="text-purple-400 mb-3 text-xs">${t.system}</div>
                ${t.content}
                
                <!-- Variables Panel -->
                <div class="absolute bottom-6 right-6 w-64 bg-surfaceHighlight/90 backdrop-blur-xl border border-white/10 rounded-xl p-4 shadow-2xl">
                    <div class="text-xs font-bold text-white/50 mb-3 uppercase tracking-wide border-b border-white/5 pb-2">
                        Variables
                    </div>
                    <div class="space-y-3">
                        ${varsHtml}
                    </div>
                </div>
            `;

            // Fade in new content
            gsap.to(editorContentEl, {
                opacity: 1,
                duration: 0.3
            });
        }
    });

    // Update sidebar active state
    if (templateListEl) {
        const buttons = templateListEl.querySelectorAll('button');
        buttons.forEach(btn => {
            if (btn.dataset.template === key) {
                btn.className = "w-full text-left p-2 bg-blue-500/10 text-blue-400 rounded text-xs hover:bg-blue-500/20 transition-colors";
            } else {
                btn.className = "w-full text-left p-2 text-white/50 hover:bg-white/5 rounded text-xs transition-colors";
            }
        });
    }
}

// Initial render
if (editorContentEl) renderTemplate('seo');

// Template switching
if (templateListEl) {
    templateListEl.addEventListener('click', (e) => {
        if (e.target.tagName === 'BUTTON') {
            renderTemplate(e.target.dataset.template);
        }
    });
}

// --- Smooth Scroll for Anchor Links ---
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

// --- Add subtle parallax to background elements ---
window.addEventListener('scroll', () => {
    const scrolled = window.pageYOffset;
    const parallaxElements = document.querySelectorAll('.hero-grid, .absolute.w-96.h-96');

    parallaxElements.forEach((el, index) => {
        const speed = 0.5 + (index * 0.1);
        el.style.transform = `translateY(${scrolled * speed}px)`;
    });
});

// --- Mobile Detection: intercept install link clicks ---
(function () {
    const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent)
        || (navigator.maxTouchPoints > 0 && window.innerWidth < 768);

    if (!isMobile) return;

    let overlay = null;

    function showBanner(e) {
        e.preventDefault();
        e.stopPropagation();
        if (overlay) return;

        overlay = document.createElement('div');
        overlay.style.cssText = 'position:fixed;inset:0;z-index:9999;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:2rem;text-align:center;background:rgba(5,5,5,0.96);backdrop-filter:blur(20px);';
        overlay.innerHTML = `
            <div style="width:64px;height:64px;margin-bottom:1.5rem;border-radius:16px;background:rgba(59,130,246,0.2);display:flex;align-items:center;justify-content:center;">
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#60a5fa" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="3" width="20" height="14" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/></svg>
            </div>
            <h2 style="font-size:1.5rem;font-weight:700;margin-bottom:0.75rem;color:#ececec;">Desktop Only</h2>
            <p style="color:#a1a1aa;font-size:1rem;line-height:1.6;max-width:20rem;margin-bottom:2rem;">
                CurlyPrompt is a Chrome desktop extension and isn't available on mobile browsers. Please visit this page on a desktop computer to install it.
            </p>
            <a href="https://chromewebstore.google.com/detail/curlyprompt/pckncjhadljfmnanehgihmdgdkfeiacg" target="_blank" rel="noopener noreferrer" style="color:#a1a1aa;font-size:0.875rem;cursor:pointer;text-decoration:none;">👀 Continue browsing anyway →</a>
        `;

        overlay.addEventListener('click', function (ev) { ev.stopPropagation(); });

        document.body.appendChild(overlay);
        document.body.style.overflow = 'hidden';

        overlay.querySelector('a').addEventListener('click', function (ev) {
            ev.stopPropagation();
            overlay.remove();
            overlay = null;
            document.body.style.overflow = '';
        });
    }

    document.querySelectorAll('a[href*="chromewebstore.google.com"]').forEach(link => {
        link.removeAttribute('target');
        link.addEventListener('click', showBanner, true);
    });
})();

// --- Watch Demo Popup ---
(function () {
    const btn = document.getElementById('watch-demo-btn');
    if (!btn) return;

    btn.addEventListener('click', function () {
        const backdrop = document.createElement('div');
        backdrop.style.cssText = 'position:fixed;inset:0;z-index:9999;display:flex;align-items:center;justify-content:center;padding:1.5rem;background:rgba(0,0,0,0.8);backdrop-filter:blur(12px);';

        backdrop.innerHTML = `
            <div style="background:#111;border:1px solid rgba(255,255,255,0.1);border-radius:1.25rem;max-width:36rem;width:100%;padding:2.5rem 1rem 1rem 1rem;text-align:center;position:relative;box-shadow:0 25px 60px rgba(0,0,0,0.5);">
                <button id="demo-close" style="position:absolute;top:1rem;right:1rem;background:none;border:none;color:#666;cursor:pointer;font-size:1.25rem;line-height:1;">&#x2715;</button>
                <h3 style="color:#ececec;font-size:1.5rem;font-weight:700;margin-bottom:1rem;">🎬 🎬 Demo Video 🎬 🎬 <br>Coming Soon!</h3>
                <p style="color:#a1a1aa;font-size:1rem;line-height:1.7;margin-bottom:0.5rem;">
                    CurlyPrompt is live and fully functional.<br>
                    We're just missing the cinematic trailer. 🎥
                </p>
                <p style="color:#fbbf24;font-size:0.95rem;font-style:italic;margin-bottom:0.75rem;">
                    "Ship first. Record later." — Probably me 😄
                </p>
                <p style="color:#a1a1aa;font-size:0.9rem;line-height:1.6;margin-bottom:1.75rem;">
                    If you're a video editor 🧙‍♂️ who can do it justice —<br>
                    ☕ coffee's on me for the official demo.
                </p>
                <div style="background:rgba(255,255,255,0.05);border:1px solid rgba(255,255,255,0.08);border-radius:0.75rem;padding:1rem;margin-bottom:1.5rem;">
                    <p style="color:#94a3b8;font-size:0.8125rem;margin-bottom:0.75rem;">📌 Don't forget to pin the extension for the best experience!</p>
                    <img src="images/pin-curly-prompt.png" alt="Pin CurlyPrompt to toolbar" style="border-radius:0.625rem;border:1px solid rgba(255,255,255,0.1);max-width:100%;"/>
                </div>
                <a href="https://chromewebstore.google.com/detail/curlyprompt/pckncjhadljfmnanehgihmdgdkfeiacg" target="_blank" rel="noopener noreferrer"
                    style="display:inline-flex;align-items:center;gap:0.5rem;background:#3b82f6;color:#fff;padding:0.75rem 1.5rem;border-radius:0.75rem;font-weight:600;font-size:0.9375rem;text-decoration:none;transition:background 0.2s;">
                    🚀 Try it yourself
                </a>
            </div>
        `;

        document.body.appendChild(backdrop);
        document.body.style.overflow = 'hidden';

        function close() {
            backdrop.remove();
            document.body.style.overflow = '';
        }

        backdrop.querySelector('#demo-close').addEventListener('click', close);
        backdrop.addEventListener('click', function (e) {
            if (e.target === backdrop) close();
        });
    });
})();


console.log('🚀 CurlyPrompt - Dynamic prompts loaded!');
