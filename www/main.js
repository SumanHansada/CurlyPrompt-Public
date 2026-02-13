
// --- GSAP Setup ---
gsap.registerPlugin(ScrollTrigger);

// Hero Fade In Stagger
const hTl = gsap.timeline();
hTl.to('.hero-content', {
    opacity: 1,
    y: 0,
    duration: 1,
    stagger: 0.1,
    ease: 'power3.out',
    delay: 0.1
});

// Feature Cards Stagger
gsap.utils.toArray('.feature-card').forEach((card, i) => {
    gsap.to(card, {
        scrollTrigger: {
            trigger: card,
            start: 'top 85%',
        },
        opacity: 1,
        y: 0,
        duration: 0.8,
        ease: 'back.out(1.7)',
        delay: i * 0.1
    });
});

// Section Headers
gsap.utils.toArray('.section-header').forEach(header => {
    gsap.to(header, {
        scrollTrigger: {
            trigger: header,
            start: 'top 80%',
        },
        opacity: 1,
        y: 0,
        duration: 0.8,
        ease: 'power2.out'
    });
});

// Editor Section Animation
gsap.to('.editor-text', {
    scrollTrigger: {
        trigger: '#editor',
        start: 'top 60%',
    },
    opacity: 1,
    x: 0,
    duration: 1,
    ease: 'power3.out'
});

gsap.to('.editor-mockup', {
    scrollTrigger: {
        trigger: '#editor',
        start: 'top 60%',
    },
    opacity: 1,
    x: 0,
    duration: 1,
    ease: 'power3.out',
    delay: 0.2
});


// --- Interactive Editor Mockup ---
const templates = {
    seo: {
        comment: "// Generate a high converting post",
        system: "Act as an expert copywriter.",
        content: `
            <div class="mt-2 text-white">
                Write a <span class="bg-blue-500/20 text-blue-300 px-1 rounded">{{platform}}</span> post
                about <span class="bg-blue-500/20 text-blue-300 px-1 rounded">{{topic}}</span>.
            </div>
            <div class="mt-2 text-white">
                Target Audience: <span class="bg-blue-500/20 text-blue-300 px-1 rounded">{{audience}}</span>
            </div>
            <div class="mt-2 text-white">
                Key constraint: Make it under 280 characters? <span class="bg-blue-500/20 text-blue-300 px-1 rounded">{{is_short}}</span>
            </div>
        `,
        variables: [
            { label: 'platform', value: 'LinkedIn' },
            { label: 'topic', value: 'AI Agents' },
            { label: 'audience', value: 'Developers' },
            { label: 'is_short', value: 'true', type: 'toggle' }
        ]
    },
    email: {
        comment: "// Draft a professional email reply",
        system: "Act as a helpful assistant.",
        content: `
            <div class="mt-2 text-white">
                Hi <span class="bg-blue-500/20 text-blue-300 px-1 rounded">{{sender_name}}</span>,
            </div>
            <div class="mt-2 text-white">
                I received your email regarding <span class="bg-blue-500/20 text-blue-300 px-1 rounded">{{subject}}</span>.
            </div>
            <div class="mt-2 text-white">
                My answer is <span class="bg-blue-500/20 text-blue-300 px-1 rounded">{{answer}}</span>.
            </div>
            <div class="mt-4 text-white">Best regards, <br/>Suman</div>
        `,
        variables: [
            { label: 'sender_name', value: 'Suman Hansada' },
            { label: 'subject', value: 'Project X' },
            { label: 'answer', value: 'Yes, absolutely!' }
        ]
    },
    refactor: {
        comment: "// Optimize code function",
        system: "Act as a Senior Software Engineer.",
        content: `
            <div class="mt-2 text-white">
                Refactor this <span class="bg-blue-500/20 text-blue-300 px-1 rounded">{{language}}</span> function:
            </div>
            <div class="mt-2 text-gray-400 font-mono text-xs p-2 bg-black/30 rounded border border-white/5">
                function process(data) { ... }
            </div>
            <div class="mt-2 text-white">
                Focus on improving <span class="bg-blue-500/20 text-blue-300 px-1 rounded">{{metric}}</span>.
            </div>
        `,
        variables: [
            { label: 'language', value: 'TypeScript' },
            { label: 'metric', value: 'Performance' },
            { label: 'complexity', value: 'O(n)', type: 'text' }
        ]
    }
};

const editorContentEl = document.getElementById('editor-content');
const templateListEl = document.getElementById('template-list');

function renderTemplate(key) {
    const t = templates[key];
    if (!t) return;

    // Render Editor
    let varsHtml = '';
    t.variables.forEach(v => {
        if (v.type === 'toggle') {
            varsHtml += `
             <div class="flex items-center justify-between">
                <label class="text-[10px] text-blue-400">${v.label}</label>
                <div class="w-8 h-4 bg-blue-500/20 rounded-full relative">
                    <div class="absolute right-0.5 top-0.5 w-3 h-3 bg-blue-500 rounded-full"></div>
                </div>
            </div>`;
        } else {
            varsHtml += `
            <div>
                <label class="text-[10px] text-blue-400 block mb-1">${v.label}</label>
                <div class="bg-black/40 border border-white/10 rounded px-2 py-1 text-white text-xs">${v.value}</div>
            </div>`;
        }
    });

    editorContentEl.innerHTML = `
        <div class="text-gray-500 mb-2">${t.comment}</div>
        <div class="text-purple-400">${t.system}</div>
        ${t.content}
        
        <!-- Variables Panel Overlay -->
        <div class="absolute bottom-6 right-6 w-64 bg-surfaceHighlight border border-white/10 rounded-lg p-4 shadow-xl">
            <div class="text-xs font-bold text-white/50 mb-3 uppercase border-b border-white/5 pb-2">Variables</div>
            <div class="space-y-3">
                ${varsHtml}
            </div>
        </div>
    `;

    // Update Sidebar Active State
    const buttons = templateListEl.querySelectorAll('button');
    buttons.forEach(btn => {
        if (btn.dataset.template === key) {
            btn.className = "w-full text-left p-2 bg-blue-500/10 text-blue-400 rounded cursor-pointer transition-colors";
        } else {
            btn.className = "w-full text-left p-2 text-white/50 hover:bg-white/5 rounded cursor-pointer transition-colors";
        }
    });
}

// Initial Render
renderTemplate('seo');

// Event Listeners
templateListEl.addEventListener('click', (e) => {
    if (e.target.tagName === 'BUTTON') {
        renderTemplate(e.target.dataset.template);
    }
});
