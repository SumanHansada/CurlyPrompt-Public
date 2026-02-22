// --- Deep-link: pass parent hash to iframe ---
(function () {
    const iframe = document.getElementById('tryout-iframe');
    if (!iframe) return;
    const hash = window.location.hash;
    const hashMap = { '#docs': '#/docs', '#marketplace': '#/marketplace', '#favorites': '#/favorites', '#recent': '#/recent' };
    const mapped = hashMap[hash];
    if (mapped) {
        iframe.src = iframe.src.split('#')[0] + mapped;
    }
})();

// --- Guide Panel Toggle ---
(function () {
    const panel = document.getElementById('guide-panel');
    const btn = document.getElementById('toggle-panel');
    if (!panel || !btn) return;

    let collapsed = false;

    btn.addEventListener('click', () => {
        collapsed = !collapsed;
        panel.classList.toggle('collapsed', collapsed);
    });
})();

// --- Extension Bridge Detection ---
(function () {
    const statusDot = document.getElementById('tryout-dot');
    const statusPing = document.getElementById('tryout-ping');
    const statusLabel = document.getElementById('tryout-label');
    const bridgeIcon = document.getElementById('tryout-bridge-icon');
    const bridgeTitle = document.getElementById('tryout-bridge-title');
    const bridgeDesc = document.getElementById('tryout-bridge-desc');
    const bridgeHint = document.getElementById('tryout-bridge-hint');

    if (!statusDot) return;

    let extensionDetected = false;

    function setStatus(detected) {
        extensionDetected = detected;
        if (detected) {
            statusDot.className = 'relative inline-flex rounded-full h-2 w-2 bg-green-500';
            statusPing.className = 'animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75';
            if (statusLabel) { statusLabel.className = 'text-green-400 hidden sm:inline'; statusLabel.textContent = 'Extension connected'; }
            if (bridgeIcon) bridgeIcon.innerHTML = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#22c55e" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>';
            if (bridgeTitle) bridgeTitle.textContent = 'Extension Connected';
            if (bridgeDesc) bridgeDesc.textContent = 'CurlyPrompt is installed and active.';
            if (bridgeHint) bridgeHint.textContent = 'Templates you create here will sync to your extension via the bridge. Open any AI tool and inject them!';
        } else {
            statusDot.className = 'relative inline-flex rounded-full h-2 w-2 bg-white/30';
            statusPing.className = 'hidden';
            if (statusLabel) { statusLabel.className = 'text-white/40 hidden sm:inline'; statusLabel.textContent = 'Preview mode'; }
            if (bridgeTitle) bridgeTitle.textContent = 'Extension Not Installed';
            if (bridgeDesc) bridgeDesc.textContent = 'Running in preview mode.';
            if (bridgeHint) bridgeHint.textContent = 'Templates you create here are saved locally in the preview. Install the extension to use them on ChatGPT, Claude, and Gemini.';
        }
    }

    window.addEventListener('message', function (e) {
        if (e.source !== window) return;
        const d = e.data;
        if (!d || d.source !== 'curlyprompt-ext') return;
        if (d.type === 'PONG') setStatus(true);
    });

    function ping() { window.postMessage({ source: 'curlyprompt-web', type: 'PING' }, '*'); }
    ping();
    let retries = 0;
    const interval = setInterval(() => {
        if (extensionDetected || retries >= 4) {
            clearInterval(interval);
            if (!extensionDetected) setStatus(false);
            return;
        }
        retries++;
        ping();
    }, 800);
})();
