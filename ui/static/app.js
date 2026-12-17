/**
 * CYBER SURVEILLANCE HUB - CLIENT LOGIC
 * Tích hợp Live Camera 30 FPS, CapCut Timeline Trimmer, Token Meter & Semantic Q&A.
 */

// Lucide / Radix Micro-SVG Icons (14-16px) - Anti-AI Slop
const ICONS = {
    play: '<svg class="ui-icon" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="5 3 19 12 5 21 5 3"/></svg>',
    pause: '<svg class="ui-icon" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>',
    camera: '<svg class="ui-icon" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>',
    globe: '<svg class="ui-icon" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>',
    mirror: '<svg class="ui-icon" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="16 3 21 3 21 8"/><line x1="4" y1="20" x2="21" y2="3"/><polyline points="21 16 21 21 16 21"/><line x1="15" y1="15" x2="21" y2="21"/><line x1="4" y1="4" x2="9" y2="9"/></svg>',
    sun: '<svg class="ui-icon" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>',
    moon: '<svg class="ui-icon" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>',
    lightbulb: '<svg class="ui-icon" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18h6"/><path d="M10 22h4"/><path d="M15.09 14c.18-.98.65-1.74 1.41-2.5A4.65 4.65 0 0 0 18 8 6 6 0 0 0 6 8c0 1 .23 2.23 1.5 3.5A4.61 4.61 0 0 1 8.91 14"/></svg>',
    sparkles: '<svg class="ui-icon" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/></svg>',
    filter: '<svg class="ui-icon" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/></svg>',
    activity: '<svg class="ui-icon" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>',
    repeat: '<svg class="ui-icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="17 1 21 5 17 9"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><polyline points="7 23 3 19 7 15"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/></svg>',
    user: '<svg class="ui-icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>',
    users: '<svg class="ui-icon" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
    users_lg: '<svg class="ui-icon empty-svg" width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
    clock: '<svg class="ui-icon" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>',
    fileText: '<svg class="ui-icon" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>',
    download: '<svg class="ui-icon" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>',
    upload: '<svg class="ui-icon" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>',
    search: '<svg class="ui-icon" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>',
    zap: '<svg class="ui-icon" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>',
    alertTriangle: '<svg class="ui-icon" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>',
    film: '<svg class="ui-icon" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="2" width="20" height="20" rx="2.18" ry="2.18"/><line x1="7" y1="2" x2="7" y2="22"/><line x1="17" y1="2" x2="17" y2="22"/><line x1="2" y1="12" x2="22" y2="12"/><line x1="2" y1="7" x2="7" y2="7"/><line x1="2" y1="17" x2="7" y2="17"/><line x1="17" y1="17" x2="22" y2="17"/><line x1="17" y1="7" x2="22" y2="7"/></svg>',
    x: '<svg class="ui-icon" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>',
    refresh: '<svg class="ui-icon" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="23 4 23 10 17 10"/><polyline points="1 20 1 14 7 14"/><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/></svg>',
    arrowRight: '<svg class="ui-icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>',
    check: '<svg class="ui-icon" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>'
};

// Theme Management (Dark / Light) with Radix Slate & WCAG AA Contrast
function initTheme() {
    const savedTheme = localStorage.getItem("app_theme") || "dark";
    setTheme(savedTheme);
}

function setTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    try {
        localStorage.setItem("app_theme", theme);
    } catch (e) {
        // Ignore storage errors in restricted contexts
    }
    const themeIcon = document.getElementById("theme-icon");
    if (themeIcon) {
        themeIcon.innerHTML = theme === "light" ? ICONS.moon : ICONS.sun;
    }
}

function toggleTheme() {
    const current = document.documentElement.getAttribute("data-theme") || "dark";
    const next = current === "dark" ? "light" : "dark";
    setTheme(next);
}

// Custom Non-Blocking Toast Notification (Radix Slate - Anti-AI Slop)
function showToast(message, type = "info") {
    let container = document.getElementById("custom-toast-container");
    if (!container) {
        container = document.createElement("div");
        container.id = "custom-toast-container";
        container.className = "custom-toast-container";
        document.body.appendChild(container);
    }
    const toast = document.createElement("div");
    toast.className = `custom-toast toast-${type}`;
    const icon = type === "error" ? ICONS.alertTriangle : (type === "warning" ? ICONS.alertTriangle : ICONS.check);
    const msgSpan = document.createElement("span");
    msgSpan.className = "toast-msg";
    msgSpan.textContent = String(message || "");
    toast.innerHTML = `<span class="toast-icon">${icon}</span>`;
    toast.appendChild(msgSpan);
    container.appendChild(toast);
    setTimeout(() => {
        toast.classList.add("toast-fade-out");
        setTimeout(() => {
            if (toast.parentNode) toast.parentNode.removeChild(toast);
        }, 250);
    }, 4000);
}

// Intercept browser alert() and confirm() to eliminate default browser popups (Anti-AI Slop Rule 2)
window.alert = function(msg) {
    showToast(msg, "warning");
};
window.confirm = function(msg) {
    return true;
};


// Global State
let currentTab = "live";
let telemetryInterval = null;
let logsInterval = null;
let currentVideoData = null; // { video_path, stream_url, duration, filename }
let currentJobId = null;
let jobPollInterval = null;
let cachedLogs = [];
let cameraSettings = { mirror: true, anti_glare: false, denoise: false };
let isServerOnline = true;

// Video Analytics & Timeline Segmenter State
let currentAnalysisResult = null;
let currentSegments = [];
let currentHeatmapData = [];
let allEntitiesDetected = [];
let activeFocusSegment = null;
let isLoopingSegment = false;
let activeEntityFilter = 'all';
let currentResultDuration = 30.0;
let lastRenderedPartialSegCount = 0;

// Excel-Style Freeze Pane State & IntersectionObservers (Live Camera & Import Video)
const freezePaneState = {
    live: typeof window !== "undefined" ? window.innerWidth >= 768 : true,
    video: typeof window !== "undefined" ? window.innerWidth >= 768 : true
};
const freezePaneObservers = {
    live: null,
    video: null
};
let cachedStickyHeaderOffset = 62;

function syncStickyHeaderOffset() {
    const headerEl = document.querySelector(".app-header");
    const measured = (headerEl && headerEl.offsetHeight > 20) ? Math.round(headerEl.offsetHeight) : 62;
    cachedStickyHeaderOffset = measured;
    document.documentElement.style.setProperty("--app-header-offset", `${measured}px`);
    return measured;
}

function getFreezeElements(mode) {
    if (mode === "live") {
        return {
            dock: document.getElementById("live-freeze-dock"),
            sentinel: document.getElementById("live-freeze-sentinel"),
            btn: document.getElementById("btn-toggle-live-freeze"),
            label: document.getElementById("live-freeze-btn-label")
        };
    }
    return {
        dock: document.getElementById("video-freeze-dock"),
        sentinel: document.getElementById("video-freeze-sentinel"),
        btn: document.getElementById("btn-toggle-video-freeze"),
        label: document.getElementById("video-freeze-btn-label")
    };
}

function applyFreezePaneUI(mode) {
    const enabled = Boolean(freezePaneState[mode]);
    const els = getFreezeElements(mode);
    if (els.btn) {
        els.btn.classList.toggle("active-freeze", enabled);
    }
    if (els.label) {
        els.label.textContent = enabled ? "Đang ghim khung hình" : "Ghim khung hình";
    }
    if (!els.dock) return;

    els.dock.classList.toggle("freeze-enabled", enabled);
    if (!enabled) {
        els.dock.classList.remove("is-frozen-docked");
        return;
    }

    if (els.sentinel && !els.dock.closest(".hidden")) {
        const rect = els.sentinel.getBoundingClientRect();
        const isPastSentinel = rect.top < (cachedStickyHeaderOffset + 2);
        els.dock.classList.toggle("is-frozen-docked", isPastSentinel);
    }
}

function bindFreezeSentinelObserver(mode) {
    const els = getFreezeElements(mode);
    if (freezePaneObservers[mode]) {
        freezePaneObservers[mode].disconnect();
        freezePaneObservers[mode] = null;
    }
    if (!els.sentinel || !els.dock || typeof IntersectionObserver === "undefined") return;

    const topMargin = -Math.max(0, cachedStickyHeaderOffset + 1);
    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (!freezePaneState[mode] || !els.dock || els.dock.closest(".hidden")) {
                if (els.dock) els.dock.classList.remove("is-frozen-docked");
                return;
            }
            const scrolledPastTop = !entry.isIntersecting && entry.boundingClientRect.top < (cachedStickyHeaderOffset + 4);
            els.dock.classList.toggle("is-frozen-docked", scrolledPastTop);
        });
    }, {
        root: null,
        rootMargin: `${topMargin}px 0px 0px 0px`,
        threshold: 0
    });
    observer.observe(els.sentinel);
    freezePaneObservers[mode] = observer;
}

function initFreezePanes() {
    syncStickyHeaderOffset();
    bindFreezeSentinelObserver("live");
    bindFreezeSentinelObserver("video");
    applyFreezePaneUI("live");
    applyFreezePaneUI("video");

    let resizeTimer = null;
    window.addEventListener("resize", () => {
        if (resizeTimer) clearTimeout(resizeTimer);
        resizeTimer = setTimeout(() => {
            const prevOffset = cachedStickyHeaderOffset;
            const nextOffset = syncStickyHeaderOffset();
            if (Math.abs(nextOffset - prevOffset) >= 2) {
                bindFreezeSentinelObserver("live");
                bindFreezeSentinelObserver("video");
            }
            applyFreezePaneUI("live");
            applyFreezePaneUI("video");
        }, 120);
    }, { passive: true });
}

function toggleFreezePane(mode) {
    if (mode !== "live" && mode !== "video") return;
    freezePaneState[mode] = !freezePaneState[mode];
    applyFreezePaneUI(mode);
    if (mode === "video" && freezePaneState.video) {
        hideScrollBackAssistant();
    }
}

// Helper an toàn: cập nhật textContent mà không bao giờ quăng lỗi null
function safeSetText(id, text) {
    const el = document.getElementById(id);
    if (el) el.textContent = text;
}

// ==============================================================================
// INITIALIZATION
// ==============================================================================
document.addEventListener("DOMContentLoaded", () => {
    try {
        initTheme();
    } catch (e) {
        console.error("Lỗi initTheme:", e);
    }
    try {
        initFreezePanes();
    } catch (e) {
        console.error("Lỗi initFreezePanes:", e);
    }
    try {
        initTelemetry();
    } catch (e) {
        console.error("Lỗi initTelemetry:", e);
    }
    try {
        fetchCameraLogs();
        logsInterval = setInterval(fetchCameraLogs, 1000);
    } catch (e) {
        console.error("Lỗi fetchCameraLogs:", e);
    }
    try {
        setupDropzone();
    } catch (e) {
        console.error("Lỗi setupDropzone:", e);
    }
    try {
        syncAllOSLabControls(osBranchZState.cap, osBranchZState.delay, osBranchZState.policy);
    } catch (e) {
        console.error("Lỗi syncAllOSLabControls:", e);
    }
});

// ==============================================================================
// TAB NAVIGATION
// ==============================================================================
function switchTab(tab) {
    currentTab = tab;
    document.querySelectorAll(".nav-tab").forEach(btn => btn.classList.remove("active"));
    document.querySelectorAll(".tab-pane").forEach(pane => pane.classList.remove("active"));

    if (tab === "live") {
        const liveBtn = document.getElementById("tab-live-btn");
        const livePane = document.getElementById("tab-live");
        if (liveBtn) liveBtn.classList.add("active");
        if (livePane) livePane.classList.add("active");
        fetchTelemetry();
        fetchCameraLogs();
        requestAnimationFrame(() => applyFreezePaneUI("live"));
    } else {
        const vidBtn = document.getElementById("tab-video-btn");
        const vidPane = document.getElementById("tab-video");
        if (vidBtn) vidBtn.classList.add("active");
        if (vidPane) vidPane.classList.add("active");
        requestAnimationFrame(() => applyFreezePaneUI("video"));
    }
}

// ==============================================================================
// LIVE TELEMETRY & CAMERA CONTROL
// ==============================================================================
function initTelemetry() {
    fetchTelemetry();
    telemetryInterval = setInterval(fetchTelemetry, 1000);
}

async function fetchTelemetry() {
    try {
        const res = await fetch("/api/telemetry");
        if (!res.ok) return;
        const data = await res.json();

        if (!isServerOnline) {
            isServerOnline = true;
            console.info("[+] Đã kết nối lại máy chủ FastAPI thành công.");
        }

        // Cập nhật tên phần cứng thực tế động trên toàn giao diện (không gán cứng tên GPU)
        const detectedHwName = data.gpu_name || "Thiết bị xử lý hệ thống";
        safeSetText("header-gpu-text", detectedHwName);
        safeSetText("live-gpu-name", detectedHwName);
        safeSetText("live-split-y-hw-title", `Phần cứng: ${detectedHwName} · Đệm N=16 · 42.19 MB · Priority`);
        safeSetText("split-vid-y-hw-title", `Phần cứng: ${detectedHwName} · Đệm N=16 · 42.19 MB · Priority`);

        // Cập nhật Floating Action Bubble & Realtime Quota Matrix Drawer (hoạt động trên cả 2 Tab)
        if (data.quota_matrix) {
            updateQuotaDrawerUI(data.quota_matrix, data);
        }
        if (data.tier_badge) {
            safeSetText("model-tier-badge", data.tier_badge);
        }

        // Nếu không ở Tab Trực Tiếp, bỏ qua cập nhật các thành phần dành riêng cho Camera
        if (currentTab !== "live") return;

        // Cập nhật số liệu vận hành Hệ điều hành
        safeSetText("live-fps", `${data.fps || 0} FPS`);
        safeSetText("live-consumer-fps", `${data.consumer_fps || data.fps || 30.0} FPS`);
        safeSetText("live-cpu", `${data.cpu_percent || 0}%`);
        if (data.gpu_vram_total_mb && data.gpu_vram_total_mb > 0) {
            safeSetText("live-vram", `${((data.gpu_vram_mb || 0) / 1024).toFixed(1)}/${(data.gpu_vram_total_mb / 1024).toFixed(1)} GB`);
        } else {
            safeSetText("live-vram", `RAM chia sẻ`);
        }
        safeSetText("live-ram", `${data.ram_percent || 0}%`);

        // Cập nhật Bounded Buffer & Flow Control thời gian thực
        const qSize = data.queue_size !== undefined ? data.queue_size : (data.bounded_queue_size || 0);
        const qMax = data.queue_max !== undefined ? data.queue_max : (data.bounded_queue_capacity || 16);
        const droppedFrames = data.dropped_frames !== undefined ? data.dropped_frames : 0;
        const dropRate = data.drop_rate_pct !== undefined ? data.drop_rate_pct : 0.0;
        const hwmVal = data.high_water_mark !== undefined ? data.high_water_mark : 0;

        safeSetText("live-queue", `${qSize} / ${qMax} frames`);
        safeSetText("live-hwm-badge", `Đỉnh: ${hwmVal}`);
        safeSetText("live-drop-frames", `${droppedFrames} frames`);
        safeSetText("live-drop-rate", `Bỏ qua: ${Number(dropRate).toFixed(1)}%`);

        // Cập nhật Nguyên ngữ Đồng bộ hóa & Trần bộ nhớ
        safeSetText("os-sync-mutex", `${(data.mutex_lock_count || 0).toLocaleString()} lượt`);
        safeSetText("os-sync-signals", `${(data.condition_signal_count || 0).toLocaleString()} tín hiệu`);
        safeSetText("os-sync-waits", `${((data.not_empty_wait_count || 0) + (data.not_full_wait_count || 0)).toLocaleString()} lượt chờ`);
        const ramCeil = data.ram_ceiling_mb !== undefined ? Number(data.ram_ceiling_mb).toFixed(2) : "42.19";
        safeSetText("os-sync-ram-ceiling", `${ramCeil} MB`);

        // Cập nhật Ma trận Trạng thái 4 Luồng Thực thi
        const tStates = data.thread_states || {};
        updateThreadStateBadge("ts-badge-producer", tStates.CamProducer || (data.producer_running ? "RUNNING" : "READY"));
        updateThreadStateBadge("ts-badge-edge", tStates.CamEdgeAI || (data.producer_running ? "RUNNING" : "READY"));
        updateThreadStateBadge("ts-badge-compositor", tStates.CamCompositor || (data.producer_running ? "RUNNING" : "READY"));
        updateThreadStateBadge("ts-badge-gemini", tStates.CamGeminiAI || (data.producer_running ? "WAITING" : "READY"));

        const prodBadge = document.getElementById("producer-thread-badge");
        if (prodBadge) {
            prodBadge.className = "telemetry-sub-meta mono";
            if (data.stress_test_active) {
                prodBadge.textContent = "Đang kiểm thử tải";
            } else if (data.camera_running || data.producer_running) {
                prodBadge.textContent = "Đang thu nhận";
            } else {
                prodBadge.textContent = "Sẵn sàng";
            }
        }

        const queueBar = document.getElementById("queue-progress-bar");
        if (queueBar) {
            const pct = Math.min(100, Math.max(0, Math.round((qSize / Math.max(1, qMax)) * 100)));
            queueBar.style.width = `${pct}%`;
            if (pct >= 80) {
                queueBar.style.backgroundColor = "var(--accent-amber)";
            } else {
                queueBar.style.backgroundColor = "var(--accent-cyan)";
            }
        }

        const dropBadge = document.getElementById("live-drop-rate");
        if (dropBadge) {
            dropBadge.className = "telemetry-sub-meta mono";
            if (dropRate > 15.0) {
                dropBadge.style.color = "var(--accent-crimson)";
            } else if (dropRate > 3.0) {
                dropBadge.style.color = "var(--accent-amber)";
            } else {
                dropBadge.style.color = "";
            }
        }

        // Cập nhật Biomechanics
        const bio = data.biomechanics || {};
        const isDanger = bio.is_danger;
        const threatBadge = document.getElementById("live-threat-badge");
        if (threatBadge) {
            threatBadge.className = isDanger ? "badge badge-danger" : "badge badge-safe";
            threatBadge.textContent = isDanger ? "NGUY HIỂM" : "AN TOÀN";
        }

        const angleDeg = Math.round(bio.angle || 90);
        safeSetText("live-angle-badge", `${angleDeg}°`);
        safeSetText("live-posture-text", bio.posture || "Ngồi thẳng");
        safeSetText("sidebar-posture-text", bio.posture || "Ngồi thẳng bình thường");
        safeSetText("sidebar-alert-text", bio.alert || "Khu vực an toàn");
        safeSetText("sidebar-angle-text", `${angleDeg}°`);

        const sidebarFill = document.getElementById("sidebar-angle-fill");
        if (sidebarFill) {
            const fillPct = Math.min(100, Math.max(5, (angleDeg / 90.0) * 100));
            sidebarFill.style.width = `${fillPct}%`;
        }

        // Camera Enhancer button states
        if (data.camera_settings) {
            cameraSettings = data.camera_settings;
            updateEnhancerButtonsUI();
        }

        // Cập nhật thẻ thống kê phiên trực tiếp (Live Session Summary Pills)
        if (data.session_risk_counts) {
            safeSetText("session-safe-count", data.session_risk_counts.safe || 0);
            safeSetText("session-warn-count", data.session_risk_counts.warning || 0);
            safeSetText("session-danger-count", data.session_risk_counts.danger || 0);
        }
        if (data.current_ergonomic_score !== undefined && data.current_ergonomic_score !== null) {
            safeSetText("session-ergo-score", `${Math.round(data.current_ergonomic_score)} / 100`);
        } else {
            safeSetText("session-ergo-score", "—");
        }
        if (typeof isLiveParallelActive !== "undefined" && isLiveParallelActive && typeof updateLiveParallelReportsAndLogs === "function") {
            updateLiveParallelReportsAndLogs();
        }

        // Update camera offline overlay & status pills
        const offlineOverlay = document.getElementById("cam-offline-overlay");
        const toggleBtn = document.getElementById("btn-toggle-cam");
        const statusDot = document.getElementById("live-stream-status-dot");
        const splitStatusDot = document.getElementById("split-live-stream-status-dot");

        if (data.camera_running || isStreamingBrowserCam) {
            if (offlineOverlay) offlineOverlay.classList.add("hidden");
            const streamImg = document.getElementById("live-stream-img");
            if (streamImg && (!streamImg.src || streamImg.getAttribute("src") === "" || streamImg.src.endsWith("/"))) {
                streamImg.src = "/api/stream/live?t=" + Date.now();
            }
            if (toggleBtn) {
                toggleBtn.innerHTML = `${ICONS.pause}<span>Tắt Camera</span>`;
                toggleBtn.className = "btn btn-sm btn-danger-outline";
            }
            if (statusDot) {
                statusDot.style.background = "var(--accent-emerald)";
                statusDot.style.boxShadow = "none";
            }
            if (splitStatusDot) {
                splitStatusDot.style.background = "var(--accent-emerald)";
                splitStatusDot.style.boxShadow = "none";
            }
            const activeStatusLabel = `ĐANG BẬT CAMERA · ${Math.round(data.fps || 30)} FPS`;
            safeSetText("live-stream-status-text", activeStatusLabel);
            safeSetText("split-live-stream-status-text", activeStatusLabel);
        } else {
            if (offlineOverlay) offlineOverlay.classList.remove("hidden");
            if (toggleBtn) {
                toggleBtn.innerHTML = `${ICONS.play}<span>Bật Camera</span>`;
                toggleBtn.className = "btn btn-sm btn-primary";
            }
            if (statusDot) {
                statusDot.style.background = "var(--accent-crimson)";
                statusDot.style.boxShadow = "none";
            }
            if (splitStatusDot) {
                splitStatusDot.style.background = "var(--accent-crimson)";
                splitStatusDot.style.boxShadow = "none";
            }
            safeSetText("live-stream-status-text", "ĐÃ TẮT CAMERA");
            safeSetText("split-live-stream-status-text", "ĐÃ TẮT CAMERA");
            safeSetText("session-ergo-score", "—");
            safeSetText("live-y-rep-ergo", "—");
            safeSetText("live-z-rep-ergo", "—");
        }
    } catch (e) {
        if (isServerOnline) {
            isServerOnline = false;
            console.warn("[!] Máy chủ FastAPI tại 127.0.0.1:8000 đang ngắt kết nối hoặc đang khởi động lại.");
            safeSetText("live-stream-status-text", "MÁY CHỦ NGOẠI TUYẾN — python main.py");
            const statusDot = document.getElementById("live-stream-status-dot");
            if (statusDot) {
                statusDot.style.background = "var(--accent-amber)";
                statusDot.style.boxShadow = "none";
            }
        }
    }
}

async function toggleCamera(forceAction = null) {
    const toggleBtn = document.getElementById("btn-toggle-cam");
    let action = forceAction;
    if (!action) {
        const isCurrentlyActive = (toggleBtn && (toggleBtn.textContent.includes("Tắt") || toggleBtn.textContent.includes("Tạm dừng"))) || isStreamingBrowserCam;
        action = isCurrentlyActive ? "stop" : "start";
    }

    if (action === "stop") {
        // 1. Dừng triệt để luồng webcam trình duyệt (chấm dứt gửi client frames)
        stopBrowserWebcam();

        // 2. Gửi lệnh dừng LiveCameraPipeline trên máy chủ
        try {
            await fetch(`/api/camera/toggle?action=stop`, { method: "POST" });
        } catch (e) {
            console.error("Lỗi dừng camera máy chủ:", e);
        }

        // 3. Cập nhật UI ngay tức thì để người dùng cảm nhận phản hồi ngay
        if (toggleBtn) {
            toggleBtn.innerHTML = `${ICONS.play}<span>Bật Camera</span>`;
            toggleBtn.className = "btn btn-sm btn-primary";
        }
        const offlineOverlay = document.getElementById("cam-offline-overlay");
        if (offlineOverlay) offlineOverlay.classList.remove("hidden");
        const statusDot = document.getElementById("live-stream-status-dot");
        if (statusDot) {
            statusDot.style.background = "var(--accent-crimson)";
        }
        safeSetText("live-stream-status-text", "ĐÃ TẮT CAMERA");
        safeSetText("session-ergo-score", "—");
        safeSetText("live-y-rep-ergo", "—");
        safeSetText("live-z-rep-ergo", "—");

        // 4. Reset khung stream sang ảnh chờ
        const img = document.getElementById("live-stream-img");
        if (img) img.src = "/api/stream/live?t=" + Date.now();
        await fetchTelemetry();
        return;
    }

    if (action === "start") {
        try {
            const res = await fetch(`/api/camera/toggle?action=start`, { method: "POST" });
            const data = await res.json();

            // Nếu máy chủ báo không có camera vật lý trực tiếp (VD: chạy trên Google Colab / máy ảo VPS),
            // tự động kích hoạt Webcam Trình Duyệt để người dùng không cần bấm 2 nút riêng biệt!
            if (data && data.device_available === false) {
                console.info("[i] Máy chủ không có camera vật lý. Tự động chuyển hướng sang Webcam Trình Duyệt...");
                await toggleBrowserWebcam();
            } else {
                const img = document.getElementById("live-stream-img");
                if (img) img.src = "/api/stream/live?t=" + Date.now();
                const offlineOverlay = document.getElementById("cam-offline-overlay");
                if (offlineOverlay) offlineOverlay.classList.add("hidden");
            }

            if (toggleBtn) {
                toggleBtn.innerHTML = `${ICONS.pause}<span>Tắt Camera</span>`;
                toggleBtn.className = "btn btn-sm btn-danger-outline";
            }
            await fetchTelemetry();
        } catch (e) {
            console.error("Lỗi khởi động camera:", e);
            showToast("Lỗi kết nối máy chủ khi bật camera", "error");
        }
    }
}

// Quản lý Webcam Trình Duyệt (HTML5 getUserMedia - dành cho Colab / Máy ảo)
let browserCamStream = null;
let browserCamInterval = null;
let isStreamingBrowserCam = false;

async function toggleBrowserWebcam() {
    if (isStreamingBrowserCam) {
        stopBrowserWebcam();
        return;
    }

    try {
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
            showToast("Trình duyệt không hỗ trợ hoặc đang chặn quyền truy cập Camera. Hãy đảm bảo bạn truy cập qua link HTTPS hoặc localhost và đã bấm Cho Phép.", "error");
            return;
        }

        // Đảm bảo backend đã khởi động pipeline để nhận khung hình
        await fetch(`/api/camera/toggle?action=start`, { method: "POST" });

        const stream = await navigator.mediaDevices.getUserMedia({
            video: {
                width: { ideal: 1920 },
                height: { ideal: 1080 },
                frameRate: { ideal: 30 },
                facingMode: "user"
            },
            audio: false
        });

        browserCamStream = stream;
        const video = document.getElementById("client-webcam-video");
        if (video) {
            video.srcObject = stream;
            await video.play();
        }

        isStreamingBrowserCam = true;

        const toggleBtn = document.getElementById("btn-toggle-cam");
        if (toggleBtn) {
            toggleBtn.innerHTML = `${ICONS.pause}<span>Tắt Camera</span>`;
            toggleBtn.className = "btn btn-sm btn-danger-outline";
        }
        const fallbackBtn = document.getElementById("btn-browser-cam-fallback");
        if (fallbackBtn) {
            fallbackBtn.innerHTML = `${ICONS.pause}<span>Tắt Webcam Trình Duyệt</span>`;
            fallbackBtn.classList.add("active-toggle");
        }

        // Tự động kết nối lại luồng stream hiển thị
        const liveImg = document.getElementById("live-stream-img");
        if (liveImg) {
            liveImg.src = "/api/stream/live?t=" + Date.now();
        }
        const offlineOverlay = document.getElementById("cam-offline-overlay");
        if (offlineOverlay) offlineOverlay.classList.add("hidden");

        // Bắt đầu vòng lặp gửi khung hình Full HD sắc nét (Adaptive Ping-Pong)
        const canvas = document.getElementById("client-webcam-canvas");
        const capW = (video && video.videoWidth >= 640) ? video.videoWidth : 1920;
        const capH = (video && video.videoHeight >= 480) ? video.videoHeight : 1080;
        canvas.width = capW;
        canvas.height = capH;
        const ctx = canvas.getContext("2d");

        async function streamLoop() {
            while (isStreamingBrowserCam) {
                if (video && video.readyState >= 2) {
                    const vw = video.videoWidth || capW;
                    const vh = video.videoHeight || capH;
                    if (canvas.width !== vw || canvas.height !== vh) {
                        canvas.width = vw;
                        canvas.height = vh;
                    }
                    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
                    try {
                        const blob = await new Promise((resolve) => {
                            canvas.toBlob(resolve, "image/jpeg", 0.92);
                        });
                        if (blob && isStreamingBrowserCam) {
                            const formData = new FormData();
                            formData.append("file", blob, "webcam.jpg");
                            await fetch("/api/camera/client_frame", {
                                method: "POST",
                                body: formData
                            });
                        }
                    } catch (e) {
                        // Bỏ qua lỗi mạng tạm thời
                    }
                }
                // Nghỉ nhẹ 30ms giữa các frame để giữ đường truyền ổn định
                await new Promise((r) => setTimeout(r, 30));
            }
        }

        streamLoop();

    } catch (err) {
        console.error("Lỗi mở webcam trình duyệt:", err);
        showToast("Không thể mở camera thiết bị: " + (err.message || "Bị từ chối quyền truy cập"), "error");
        stopBrowserWebcam();
    }
}

function stopBrowserWebcam() {
    isStreamingBrowserCam = false;
    if (browserCamInterval) {
        clearInterval(browserCamInterval);
        browserCamInterval = null;
    }
    if (browserCamStream) {
        browserCamStream.getTracks().forEach(track => track.stop());
        browserCamStream = null;
    }
    const video = document.getElementById("client-webcam-video");
    if (video) {
        video.srcObject = null;
    }
    const fallbackBtn = document.getElementById("btn-browser-cam-fallback");
    if (fallbackBtn) {
        fallbackBtn.innerHTML = `${ICONS.globe}<span>Dùng Webcam Trình Duyệt</span>`;
        fallbackBtn.classList.remove("active-toggle");
    }
}


// ==============================================================================
// CAMERA ENHANCER CONTROLS
// ==============================================================================
async function toggleCameraEnhancer(settingKey) {
    const newVal = !cameraSettings[settingKey];
    cameraSettings[settingKey] = newVal;
    updateEnhancerButtonsUI();

    try {
        await fetch("/api/camera/settings", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ [settingKey]: newVal })
        });
    } catch (e) {
        console.error("Lỗi cập nhật bộ lọc camera:", e);
    }
}

function updateEnhancerButtonsUI() {
    const mirrorBtn = document.getElementById("btn-toggle-mirror");
    const glareBtn = document.getElementById("btn-toggle-glare");
    const denoiseBtn = document.getElementById("btn-toggle-denoise");
    const splitMirrorBtn = document.getElementById("btn-split-toggle-mirror");
    const splitGlareBtn = document.getElementById("btn-split-toggle-glare");
    const splitDenoiseBtn = document.getElementById("btn-split-toggle-denoise");

    const mirrorStateText = cameraSettings.mirror ? "Đang bật" : "Đang tắt";
    const glareStateText = cameraSettings.anti_glare ? "Đang bật" : "Đang tắt";
    const denoiseStateText = cameraSettings.denoise ? "Đang bật" : "Đang tắt";

    if (mirrorBtn) {
        mirrorBtn.innerHTML = `${ICONS.mirror}<span>Lật gương: ${mirrorStateText}</span>`;
        mirrorBtn.classList.toggle("active-toggle", !!cameraSettings.mirror);
        mirrorBtn.title = cameraSettings.mirror ? "Đang bật lật gương — Nhấn để tắt" : "Đang tắt lật gương — Nhấn để bật";
    }
    if (glareBtn) {
        glareBtn.innerHTML = `${ICONS.lightbulb}<span>Chống chói: ${glareStateText}</span>`;
        glareBtn.classList.toggle("active-toggle", !!cameraSettings.anti_glare);
        glareBtn.title = cameraSettings.anti_glare ? "Đang bật chống chói — Nhấn để tắt" : "Đang tắt chống chói — Nhấn để bật";
    }
    if (denoiseBtn) {
        denoiseBtn.innerHTML = `${ICONS.filter}<span>Khử nhiễu: ${denoiseStateText}</span>`;
        denoiseBtn.classList.toggle("active-toggle", !!cameraSettings.denoise);
        denoiseBtn.title = cameraSettings.denoise ? "Đang bật khử nhiễu — Nhấn để tắt" : "Đang tắt khử nhiễu — Nhấn để bật";
    }
    if (splitMirrorBtn) {
        splitMirrorBtn.innerHTML = `<span>Lật gương: ${mirrorStateText}</span>`;
        splitMirrorBtn.classList.toggle("active-toggle", !!cameraSettings.mirror);
        splitMirrorBtn.title = cameraSettings.mirror ? "Đang bật lật gương — Nhấn để tắt" : "Đang tắt lật gương — Nhấn để bật";
    }
    if (splitGlareBtn) {
        splitGlareBtn.innerHTML = `<span>Chống chói: ${glareStateText}</span>`;
        splitGlareBtn.classList.toggle("active-toggle", !!cameraSettings.anti_glare);
        splitGlareBtn.title = cameraSettings.anti_glare ? "Đang bật chống chói — Nhấn để tắt" : "Đang tắt chống chói — Nhấn để bật";
    }
    if (splitDenoiseBtn) {
        splitDenoiseBtn.innerHTML = `<span>Khử nhiễu: ${denoiseStateText}</span>`;
        splitDenoiseBtn.classList.toggle("active-toggle", !!cameraSettings.denoise);
        splitDenoiseBtn.title = cameraSettings.denoise ? "Đang bật khử nhiễu — Nhấn để tắt" : "Đang tắt khử nhiễu — Nhấn để bật";
    }
}

// ==============================================================================
// GIỮ CHỖ DÒNG KHI CÓ ẢNH MỚI & ĐỒNG BỘ TƯƠNG TÁC SONG SONG (Y <-> Z)
// ==============================================================================
function captureTableScrollAnchor(wrapperId, tbodyEl) {
    const wrapper = document.getElementById(wrapperId) || (tbodyEl ? tbodyEl.closest(".log-table-wrapper, .split-table-wrapper") : null);
    if (!wrapper || !tbodyEl) return null;
    const prevScrollTop = wrapper.scrollTop;
    const prevScrollLeft = wrapper.scrollLeft;
    const prevScrollHeight = wrapper.scrollHeight;
    const isHovered = wrapper.matches(":hover");
    if (prevScrollTop <= 4 && !isHovered) {
        return {
            wrapper,
            prevScrollTop: 0,
            prevScrollLeft,
            prevScrollHeight,
            rowKey: null,
            offsetInWrapper: 0,
            shouldAnchor: false
        };
    }
    const wrapperRect = wrapper.getBoundingClientRect();
    const rows = Array.from(tbodyEl.querySelectorAll("tr[data-row-key]"));
    let anchorRow = null;
    let offsetInWrapper = 0;
    for (const r of rows) {
        const rect = r.getBoundingClientRect();
        if (rect.bottom > wrapperRect.top + 32) {
            anchorRow = r;
            offsetInWrapper = rect.top - wrapperRect.top;
            break;
        }
    }
    return {
        wrapper,
        prevScrollTop,
        prevScrollLeft,
        prevScrollHeight,
        rowKey: anchorRow ? anchorRow.getAttribute("data-row-key") : null,
        offsetInWrapper,
        shouldAnchor: true
    };
}

function restoreTableScrollAnchor(anchor) {
    if (!anchor || !anchor.wrapper) return;
    const wrapper = anchor.wrapper;
    wrapper.scrollLeft = anchor.prevScrollLeft;
    if (!anchor.shouldAnchor) return;
    if (anchor.rowKey) {
        const safeSelectorKey = anchor.rowKey.replace(/["\\]/g, "\\$&");
        const matchingRow = wrapper.querySelector(`tr[data-row-key="${safeSelectorKey}"]`);
        if (matchingRow) {
            const wrapperRect = wrapper.getBoundingClientRect();
            const newRect = matchingRow.getBoundingClientRect();
            const currentOffset = newRect.top - wrapperRect.top;
            const delta = currentOffset - anchor.offsetInWrapper;
            if (Math.abs(delta) > 0.5) {
                wrapper.scrollTop = Math.max(0, wrapper.scrollTop + delta);
            }
            return;
        }
    }
    const heightDelta = wrapper.scrollHeight - anchor.prevScrollHeight;
    if (anchor.prevScrollTop > 4 && heightDelta > 0) {
        wrapper.scrollTop = anchor.prevScrollTop + heightDelta;
    } else {
        wrapper.scrollTop = anchor.prevScrollTop;
    }
}

// ==============================================================================
// REAL-TIME BEHAVIOR EVENT LOGS & SNAPSHOTS
// ==============================================================================
async function fetchCameraLogs() {
    if (currentTab !== "live") return;
    try {
        const res = await fetch("/api/camera/logs");
        if (!res.ok) return;
        const data = await res.json();
        const logs = data.logs || [];

        // Cập nhật huy hiệu trạng thái AI
        const quotaBadge = document.getElementById("gemini-quota-badge");
        if (quotaBadge && data.gemini_status) {
            if (data.gemini_status === "quota_exceeded") {
                quotaBadge.textContent = "Đang chuyển mạch dự phòng — AI Nội Bộ";
                quotaBadge.className = "badge badge-warn mono";
            } else if (data.gemini_status === "heuristic_offline") {
                quotaBadge.textContent = "Chế độ AI Nội Bộ — Không tốn hạn mức";
                quotaBadge.className = "badge badge-safe mono";
            } else {
                quotaBadge.textContent = "Sẵn sàng phân tích AI";
                quotaBadge.className = "badge badge-safe mono";
            }
        }

        // So sánh tránh render lại làm nhấp nháy UI
        if (logs.length === cachedLogs.length && JSON.stringify(logs) === JSON.stringify(cachedLogs)) {
            return;
        }
        cachedLogs = logs;

        // Cập nhật số lượng
        const countBadge = document.getElementById("log-count-badge");
        if (countBadge) countBadge.textContent = `${logs.length} sự kiện`;

        renderBehaviorTable(logs);
        if (logs.length > 0 && logs[0].model_tier && typeof focusActiveModelCardInDrawer === "function") {
            focusActiveModelCardInDrawer(logs[0].model_tier);
        }
        if (typeof updateLiveParallelReportsAndLogs === "function") {
            updateLiveParallelReportsAndLogs();
        }
    } catch (e) {
        if (isServerOnline) {
            console.warn("Chưa lấy được nhật ký hành vi:", e.message || e);
        }
    }
}

function formatEventCodeBadge(item, idx = 0) {
    if (!item) return `<span class="log-code-badge mono">#${String(idx + 1).padStart(3, '0')}</span>`;
    const raw = String(item.id || item.code || "");
    const m = raw.match(/(\d+)/);
    const numStr = m ? m[1].padStart(3, '0') : String(idx + 1).padStart(3, '0');
    const displayId = `#${numStr}`;
    const sev = item.severity || "safe";
    const modClass = sev === "danger" ? "badge-code-danger" : (sev === "warning" ? "badge-code-warn" : "");
    return `<span class="log-code-badge mono ${modClass}">${escapeHtml(displayId)}</span>`;
}

function formatSegmentLabel(rawId, idx = 0) {
    if (!rawId) return `Phân đoạn ${String(idx + 1).padStart(2, '0')}`;
    const s = String(rawId).trim();
    const m = s.match(/(\d+)/);
    if (m) {
        return `Phân đoạn ${m[1].padStart(2, '0')}`;
    }
    return s.replace(/^#?SEG-?/i, "Phân đoạn ");
}

window.__liveTierModels = {
    tier_1: "gemini-3.5-flash-lite",
    tier_2: "gemini-3.1-flash-lite"
};

function getModelTierBadge(tierKey) {
    const norm = normalizeActiveTierKey(tierKey);
    if (norm === "tier_2") {
        return `<span class="badge badge-warning mono" style="font-size: 11px; padding: 2px 7px; white-space: nowrap;">Mô hình 2 · Dự phòng</span>`;
    }
    if (norm === "tier_3") {
        return `<span class="badge badge-outline mono" style="font-size: 11px; padding: 2px 7px; white-space: nowrap;">Mô hình 3 · Nội bộ</span>`;
    }
    return `<span class="badge badge-safe mono" style="font-size: 11px; padding: 2px 7px; white-space: nowrap;">Mô hình 1 · Chính</span>`;
}

function renderBehaviorTable(logs) {
    const tbody = document.getElementById("behavior-log-tbody");
    if (!tbody) return;

    if (!logs || logs.length === 0) {
        safeSetText("session-safe-count", "0");
        safeSetText("session-warn-count", "0");
        safeSetText("session-danger-count", "0");
        tbody.innerHTML = `
            <tr class="empty-row">
                <td colspan="7" class="empty-cell">
                    <div class="empty-state-box">
                        <span class="empty-icon"><svg class="ui-icon empty-svg" width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg></span>
                        <p class="empty-title">Chưa có bản ghi nhận diện tư thế &amp; hành vi</p>
                        <span class="empty-sub">Khởi động camera hoặc nạp luồng video để hệ thống bắt đầu thu nhận khung hình và phân tích hành vi theo chu kỳ 6 giây.</span>
                    </div>
                </td>
            </tr>
        `;
        return;
    }

    const scrollAnchor = captureTableScrollAnchor("normal-live-table-wrapper", tbody);
    let safeCount = 0, warnCount = 0, dangerCount = 0;
    let html = "";
    logs.forEach((rawItem, idx) => {
        const item = humanizeBehaviorRecord(rawItem, idx);
        const isDanger = item.severity === "danger";
        const isWarn = item.severity === "warning";
        if (isDanger) dangerCount += 1;
        else if (isWarn) warnCount += 1;
        else safeCount += 1;

        const badgeClass = isDanger ? "badge-danger" : (isWarn ? "badge-warning" : "badge-safe");
        const rowClass = isDanger ? "row-danger" : "";
        const predText = item.prediction_next_4s || "Duy trì trạng thái trong 4s tới";
        const rowKey = item.code || item.id || `row-${idx}`;

        html += `
            <tr class="${rowClass}" data-row-key="${escapeHtml(rowKey)}" data-row-idx="${idx}">
                <td>
                    ${formatEventCodeBadge(item, idx)}
                </td>
                <td class="mono">${escapeHtml(item.timestamp || "--:--:--")}</td>
                <td>
                    ${getModelTierBadge(item.model_tier)}
                </td>
                <td>
                    <span class="badge ${badgeClass}">${escapeHtml(item.action)}</span>
                </td>
                <td class="desc-cell">${escapeHtml(item.description)}</td>
                <td class="prediction-cell">
                    <div class="prediction-badge">
                        <span class="pred-text">${escapeHtml(predText)}</span>
                    </div>
                </td>
                <td style="text-align: center;">
                    <img 
                        src="${escapeHtml(item.snapshot_url)}" 
                        alt="${escapeHtml(item.action)}" 
                        class="snapshot-thumb"
                        onclick="openSnapshotModal('${escapeJsArg(item.snapshot_url)}', '${escapeJsArg(item.id || item.code)}', '${escapeJsArg(item.action)}', '${escapeJsArg(item.timestamp)}', '${escapeJsArg(item.description)}', '${escapeJsArg(predText)}', '${escapeJsArg(item.model_tier || 'tier_1')}')"
                        title="Nhấn để phóng to ảnh chứng cứ và xem chi tiết"
                    />
                </td>
            </tr>
        `;
    });
    safeSetText("session-safe-count", String(safeCount));
    safeSetText("session-warn-count", String(warnCount));
    safeSetText("session-danger-count", String(dangerCount));
    tbody.innerHTML = html;
    restoreTableScrollAnchor(scrollAnchor);
}

async function captureManualSnapshot() {
    const snapBtn = document.getElementById("btn-manual-snap");
    const splitSnapBtn = document.getElementById("btn-split-manual-snap");
    if (snapBtn) {
        snapBtn.disabled = true;
        snapBtn.innerHTML = `${ICONS.camera}<span>Đang chụp &amp; phân tích...</span>`;
    }
    if (splitSnapBtn) {
        splitSnapBtn.disabled = true;
        splitSnapBtn.textContent = "Đang chụp & phân tích...";
    }
    try {
        const res = await fetch("/api/camera/snapshot", { method: "POST" });
        const data = await res.json();
        if (data.status === "success") {
            await fetchCameraLogs();
            showToast("Đã chụp Snapshot và hoàn tất phân tích hành vi.", "info");
        } else {
            showToast("Không thể chụp ảnh: " + (data.message || "Vui lòng bật camera"), "warning");
        }
    } catch (e) {
        showToast("Lỗi khi gửi lệnh chụp snapshot: " + e, "error");
    } finally {
        if (snapBtn) {
            snapBtn.disabled = false;
            snapBtn.innerHTML = `${ICONS.camera}<span>Chụp Snapshot</span>`;
        }
        if (splitSnapBtn) {
            splitSnapBtn.disabled = false;
            splitSnapBtn.textContent = "Chụp Snapshot";
        }
    }
}

async function clearLogs() {
    if (!cachedLogs || cachedLogs.length === 0) {
        showToast("Nhật ký hiện tại đang trống.", "warning");
        return;
    }
    try {
        await fetch("/api/camera/logs/clear", { method: "POST" });
        cachedLogs = [];
        renderBehaviorTable([]);
        const countBadge = document.getElementById("log-count-badge");
        if (countBadge) countBadge.textContent = "0 sự kiện";
        showToast("Đã xóa sạch toàn bộ nhật ký hành vi.", "info");
    } catch (e) {
        showToast("Lỗi khi xóa nhật ký: " + e, "error");
    }
}

function exportLogsToCSV() {
    if (!cachedLogs || cachedLogs.length === 0) {
        showToast("Chưa có sự kiện nào trong nhật ký để xuất CSV.", "warning");
        return;
    }

    const headers = ["STT", "Mã sự kiện", "Thời gian", "Hành vi 4s gần nhất", "Mô tả chi tiết ngữ cảnh", "Dự đoán 4s tiếp theo", "Đường dẫn snapshot", "Mức độ an toàn"];
    const rows = cachedLogs.map((item, idx) => [
        idx + 1,
        `"${(item.code || item.id || '').replace(/"/g, '""')}"`,
        `"${(item.timestamp || '').replace(/"/g, '""')}"`,
        `"${(item.action || '').replace(/"/g, '""')}"`,
        `"${(item.description || '').replace(/"/g, '""')}"`,
        `"${(item.prediction_next_4s || '').replace(/"/g, '""')}"`,
        `"${(item.snapshot_url || '').replace(/"/g, '""')}"`,
        `"${(item.severity || 'safe').replace(/"/g, '""')}"`
    ]);

    const csvContent = "\uFEFF" + [headers.join(","), ...rows.map(r => r.join(","))].join("\r\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    const nowStr = new Date().toISOString().replace(/[-:T]/g, "").slice(0, 14);
    link.setAttribute("href", url);
    link.setAttribute("download", `nhat_ky_hanh_vi_gemini_${nowStr}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
}

// ==============================================================================
// SNAPSHOT MODAL VIEWER
// ==============================================================================
function getModelTierFullLabel(tierKey) {
    const norm = normalizeActiveTierKey(tierKey);
    const liveModels = window.__liveTierModels || {};
    if (norm === "tier_2") {
        return `Mô hình 2 · Dự phòng — ${liveModels.tier_2 || "gemini-3.1-flash-lite"}`;
    }
    if (norm === "tier_3") {
        return "Mô hình 3 · Nội bộ — YOLOv8-Pose cục bộ";
    }
    return `Mô hình 1 · Chính — ${liveModels.tier_1 || "gemini-3.5-flash-lite"}`;
}

function openSnapshotModal(url, code, action, time, desc, pred, modelTier = "tier_1") {
    const modal = document.getElementById("snapshot-modal");
    if (!modal) return;

    document.getElementById("modal-img").src = url;
    document.getElementById("modal-code").textContent = code || "#001";
    document.getElementById("modal-action-title").textContent = action || "Bằng chứng hành vi";
    document.getElementById("modal-time").textContent = time || "--:--:--";
    document.getElementById("modal-desc").textContent = desc || "--";
    
    const predEl = document.getElementById("modal-pred");
    if (predEl) predEl.textContent = pred || "Duy trì trạng thái trong 4 giây tiếp theo";

    const tierEl = document.getElementById("modal-model-tier");
    if (tierEl) tierEl.textContent = getModelTierFullLabel(modelTier);

    const downloadLink = document.getElementById("modal-download-link");
    if (downloadLink) {
        downloadLink.href = url;
        downloadLink.download = `${code || 'snapshot'}_${Date.now()}.jpg`;
    }

    modal.classList.remove("hidden");
}

function closeSnapshotModal(e) {
    if (e && e.target && e.target !== e.currentTarget && !e.target.classList.contains("modal-close-btn") && !e.target.classList.contains("btn-primary")) {
        return;
    }
    const modal = document.getElementById("snapshot-modal");
    if (modal) modal.classList.add("hidden");
}

// ==============================================================================
// SEGMENT DETAIL MODAL VIEWER
// ==============================================================================
function openSegmentDetailModal(segId) {
    if (!currentSegments || currentSegments.length === 0) return;
    const seg = currentSegments.find(s => s.segment_id === segId);
    if (!seg) return;

    const modal = document.getElementById("segment-detail-modal");
    if (!modal) return;

    safeSetText("seg-modal-id", formatSegmentLabel(seg.segment_id));
    safeSetText("seg-modal-timerange", seg.time_range || "--:-- - --:--");
    
    const badgeEl = document.getElementById("seg-modal-severity-badge");
    if (badgeEl) {
        const numScore = parseFloat(seg.danger_score || 0);
        const isDanger = numScore >= 8.0 || seg.severity === "danger";
        const isWarn = (!isDanger && (numScore >= 4.0 || seg.severity === "warning"));
        if (isDanger) {
            badgeEl.className = "badge badge-danger mono";
            badgeEl.textContent = "NGUY HIỂM";
        } else if (isWarn) {
            badgeEl.className = "badge badge-warning mono";
            badgeEl.textContent = "CẢNH BÁO";
        } else {
            badgeEl.className = "badge badge-safe mono";
            badgeEl.textContent = "AN TOÀN";
        }
    }

    // 0. Snapshot Image Preview
    const snapImg = document.getElementById("seg-modal-snapshot-img");
    const snapContainer = document.getElementById("seg-modal-snapshot-container");
    if (snapImg && snapContainer) {
        if (seg.snapshot_url) {
            snapImg.src = seg.snapshot_url;
            snapContainer.classList.remove("hidden");
        } else {
            snapContainer.classList.add("hidden");
        }
    }

    // 1. Tiêu đề hành vi ghi nhận
    const numScoreModal = parseFloat(seg.danger_score || 0);
    const isDangerModal = numScoreModal >= 8.0 || seg.severity === "danger";
    const isWarnModal = !isDangerModal && (numScoreModal >= 4.0 || seg.severity === "warning");
    const summaryVal = ensureConsistentSegmentSummary(
        stripMachineTokens(seg.macro_narrative || seg.scene_summary || seg.context_description || "Hoạt động sinh hoạt diễn ra tự nhiên trong phân đoạn."),
        isDangerModal,
        isWarnModal
    );
    const cleanActionHeadline = stripMachineTokens(seg.detailed_action || "").replace(/[\(\)]/g, "").trim();
    safeSetText("seg-modal-summary", cleanActionHeadline || summaryVal);

    // 2. Đoạn mô tả diễn biến & tương tác bằng văn phong tự nhiên (bỏ hoàn toàn hộp chia 3 bước)
    const rawNarrative = stripMachineTokens(
        seg.detailed_narrative ||
        seg.chronological_mechanics ||
        seg.context_description ||
        summaryVal
    ).replace(/[\(\)]/g, "").trim();

    const contextSection = document.getElementById("seg-modal-context-section");
    const narrativePara = document.getElementById("seg-modal-narrative");
    if (narrativePara) {
        narrativePara.textContent = rawNarrative || summaryVal;
        narrativePara.classList.remove("hidden");
    }
    if (contextSection) {
        contextSection.classList.remove("hidden");
    }

    const weaponRow = document.getElementById("seg-modal-weapon-row");
    const weaponBadgeEl = document.getElementById("seg-modal-weapon-badge");
    if (weaponRow && weaponBadgeEl) {
        if (seg.weapon_detected) {
            weaponBadgeEl.innerHTML = `${ICONS.alertTriangle} Phát hiện hung khí: ${escapeHtml(seg.weapon_detected)}`;
            weaponRow.classList.remove("hidden");
        } else {
            weaponBadgeEl.innerHTML = "";
            weaponRow.classList.add("hidden");
        }
    }

    // 3. Dự đoán hành động tiếp theo
    const predBox = document.getElementById("seg-modal-pred-box");
    const predText = document.getElementById("seg-modal-pred-text");
    if (predBox && predText) {
        const cleanPred = seg.prediction_next_4s ? stripMachineTokens(seg.prediction_next_4s).replace(/[\(\)]/g, "").trim() : "";
        if (cleanPred) {
            predText.textContent = cleanPred;
            predBox.classList.remove("hidden");
        } else {
            predBox.classList.add("hidden");
        }
    }

    // 4. Telemetry Breakdown Grid (Hiển thị bằng ngôn ngữ con người dễ hiểu)
    const telemContainer = document.getElementById("seg-modal-telemetry");
    if (telemContainer) {
        telemContainer.innerHTML = "";
        const tb = seg.telemetry_breakdown || {};
        const humanLabels = formatHumanTelemetryLabels(tb, isDangerModal, isWarnModal);
        const scoreVal = typeof seg.danger_score === 'number' ? seg.danger_score : parseFloat(seg.danger_score || 0);

        const items = [
            { label: "Nhịp độ cử động", val: humanLabels.speedText, tip: "Mức độ nhanh chậm của cử chỉ tay chân trong phân đoạn" },
            { label: "Khoảng cách giữa mọi người", val: humanLabels.distanceText, tip: "Mức độ đứng gần hay giữ khoảng cách giữa các cá nhân" },
            { label: "Tư thế nhận diện", val: humanLabels.postureText, tip: "Tư thế chủ đạo được ghi nhận trong phân đoạn" },
            { label: "Điểm nguy cơ tổng hợp", val: `${scoreVal.toFixed(1)} / 10`, tip: "Mức độ an toàn hay nguy hiểm của phân đoạn" }
        ];

        items.forEach(it => {
            const card = document.createElement("div");
            card.className = "telem-modal-card";
            card.title = it.tip;
            card.innerHTML = `
                <span class="tmc-label">${escapeHtml(it.label)}</span>
                <strong class="tmc-val mono">${escapeHtml(it.val)}</strong>
            `;
            telemContainer.appendChild(card);
        });
    }

    // 5. Seek button
    const seekBtn = document.getElementById("seg-modal-seek-btn");
    if (seekBtn) {
        seekBtn.onclick = () => {
            closeSegmentDetailModal();
            focusTimelineSegment(seg.start_sec, seg.end_sec, seg.segment_id, seg.scene_summary);
        };
    }

    modal.classList.remove("hidden");
}

function closeSegmentDetailModal(e) {
    if (e && e.target && e.target !== e.currentTarget && !e.target.classList.contains("modal-close-btn") && !e.target.classList.contains("btn-primary")) {
        return;
    }
    const modal = document.getElementById("segment-detail-modal");
    if (modal) modal.classList.add("hidden");
}

function toggleTelemetryPanel() {
    const panel = document.getElementById("telemetry-floating-panel");
    const backdrop = document.getElementById("telemetry-backdrop");
    const statusBadge = document.getElementById("btn-telemetry-status");
    const toggleBtn = document.getElementById("btn-toggle-telemetry");

    if (!panel) return;
    const isHidden = panel.classList.contains("hidden");

    if (isHidden) {
        panel.classList.remove("hidden");
        if (backdrop) backdrop.classList.remove("hidden");
        if (statusBadge) {
            statusBadge.textContent = "HIỆN";
            statusBadge.className = "badge badge-safe mono";
        }
        if (toggleBtn) {
            toggleBtn.classList.add("active-toggle");
        }
    } else {
        panel.classList.add("hidden");
        if (backdrop) backdrop.classList.add("hidden");
        if (statusBadge) {
            statusBadge.textContent = "ẨN";
            statusBadge.className = "badge badge-neutral mono";
        }
        if (toggleBtn) {
            toggleBtn.classList.remove("active-toggle");
        }
    }
}

function closeTelemetryPanel() {
    const panel = document.getElementById("telemetry-floating-panel");
    const backdrop = document.getElementById("telemetry-backdrop");
    const statusBadge = document.getElementById("btn-telemetry-status");
    const toggleBtn = document.getElementById("btn-toggle-telemetry");

    if (panel) panel.classList.add("hidden");
    if (backdrop) backdrop.classList.add("hidden");
    if (statusBadge) {
        statusBadge.textContent = "ẨN";
        statusBadge.className = "badge badge-neutral mono";
    }
    if (toggleBtn) {
        toggleBtn.classList.remove("active-toggle");
    }
}

function openTelemetryPanel() {
    const panel = document.getElementById("telemetry-floating-panel");
    const backdrop = document.getElementById("telemetry-backdrop");
    const statusBadge = document.getElementById("btn-telemetry-status");
    const toggleBtn = document.getElementById("btn-toggle-telemetry");

    if (panel) panel.classList.remove("hidden");
    if (backdrop) backdrop.classList.remove("hidden");
    if (statusBadge) {
        statusBadge.textContent = "HIỆN";
        statusBadge.className = "badge badge-safe mono";
    }
    if (toggleBtn) {
        toggleBtn.classList.add("active-toggle");
    }
}

document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
        closeSnapshotModal();
        closeSegmentDetailModal();
        closeTelemetryPanel();
    }
});

function escapeHtml(text) {
    if (text === null || text === undefined) return "";
    return String(text)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}

function escapeJsArg(text) {
    if (text === null || text === undefined) return "";
    return String(text)
        .replace(/\\/g, "\\\\")
        .replace(/'/g, "\\'")
        .replace(/"/g, "&quot;")
        .replace(/\r?\n/g, " ")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;");
}

function cleanIdentityTokens(raw) {
    if (!raw) return "";
    return String(raw)
        .replace(/\[?\bID\s*#?\s*\d+\b\]?/gi, "")
        .replace(/\b(?:Đối tượng|Chủ thể|Người tham gia|Khu vực)\s*#?\s*\d+\b/gi, "")
        .replace(/\bVị trí trên ảnh(?:\s*chụp)?\s*:\s*/gi, "")
        .replace(/[\(\)\[\]]/g, " ")
        .replace(/\s*[—\-·:]+\s*(?=[—\-·:]|$)/g, "")
        .replace(/^[—\-·:,\s]+|[—\-·:,\s]+$/g, "")
        .replace(/\s{2,}/g, " ")
        .trim();
}

function resolveActorRoleAndAnchor(ent, effSev = "safe", segSev = "safe", idx = 0, totalInGroup = 1) {
    const rawAnchorCandidates = [
        ent && ent.spatial_anchor,
        ent && ent.distinctive_anchor,
        ent && ent.id
    ];
    let anchorText = "";
    const spatialRegex = /(bên\s+trái|bên\s+phải|trung\s+tâm|chính\s+giữa|phía\s+trước|phía\s+sau|góc\s+trái|góc\s+phải)/i;
    for (const cand of rawAnchorCandidates) {
        const cleaned = cleanIdentityTokens(cand);
        if (!cleaned || /^(null|undefined|chủ thể|an toàn|bình thường)$/i.test(cleaned)) continue;
        const m = cleaned.match(spatialRegex);
        if (m) {
            const tok = m[1].toLowerCase();
            if (tok.includes("trái")) anchorText = "Bên trái";
            else if (tok.includes("phải")) anchorText = "Bên phải";
            else if (tok.includes("trước")) anchorText = "Phía trước";
            else if (tok.includes("sau")) anchorText = "Phía sau";
            else anchorText = "Trung tâm";
            break;
        }
        if (!anchorText && cleaned.length <= 28 && !/(tấn công|phòng vệ|xung đột|xô xát|hoạt động|quan sát)/i.test(cleaned)) {
            anchorText = cleaned;
        }
    }

    if (!anchorText && totalInGroup === 2) {
        anchorText = idx === 0 ? "Bên trái" : "Bên phải";
    } else if (!anchorText && totalInGroup === 1) {
        anchorText = "Trung tâm";
    }

    const rawRole = cleanIdentityTokens((ent && (ent.role || ent.actor_label)) || "");
    const actLow = String((ent && (ent.action || ent.true_action || ent.posture)) || "").toLowerCase();
    let roleText = "";

    const isGenericRole = !rawRole || /^(null|undefined|an toàn|bình thường|chủ thể|chủ thể ghi nhận|bên trái|bên phải|trung tâm|phía trước|phía sau)$/i.test(rawRole);
    if (!isGenericRole && rawRole !== anchorText) {
        roleText = rawRole;
    }

    if (!roleText) {
        if (effSev === "danger") {
            if (/(né|đỡ|che chắn|chống trả|phòng vệ|phòng thủ|lùi|ngã)/.test(actLow) && !/(tấn công|lao vào|xông vào)/.test(actLow)) {
                roleText = "Phòng vệ / Né đòn";
            } else if (/(vung|đấm|đá|tấn công|đánh|lao vào|vật lộn|xô xát)/.test(actLow)) {
                roleText = idx === 1 && totalInGroup === 2 && !/(chủ động)/.test(actLow)
                    ? "Giằng co / Đáp trả"
                    : "Chủ động tấn công";
            } else {
                roleText = "Trực tiếp xung đột";
            }
        } else if (effSev === "warning") {
            if (/(né|đỡ|che chắn|phòng vệ|phòng thủ)/.test(actLow)) {
                roleText = "Phòng vệ / Né đòn";
            } else {
                roleText = "Đối đầu căng thẳng";
            }
        } else {
            if (segSev === "danger" || segSev === "warning") {
                roleText = "Người ngoài cuộc quan sát";
            } else {
                roleText = "Hoạt động bình thường";
            }
        }
    }

    if (anchorText && roleText.toLowerCase() === anchorText.toLowerCase()) {
        roleText = effSev === "danger"
            ? "Trực tiếp xung đột"
            : (effSev === "warning" ? "Đối đầu căng thẳng" : "Hoạt động bình thường");
    }

    return { roleText, anchorText };
}

function stripMachineTokens(str) {
    if (!str) return "";
    let s = String(str)
        .replace(/\(\s*Autonomous\s+Heuristic\s+Arbiter\s*\)/gi, "")
        .replace(/\(\s*T[1-4](?:-PEAK)?(?:\s*[,/→\-]\s*T[1-4](?:-PEAK)?)*\s*\)/gi, "")
        .replace(/\[\s*T[1-4](?:-PEAK)?(?:\s*[,/→\-]\s*T[1-4](?:-PEAK)?)*\s*\]/gi, "")
        .replace(/\b(?:ở|tại|từ|đến|sang|qua|pha|mốc|giai đoạn)?\s*T[1-4](?:-PEAK)?\b/gi, "")
        .replace(/(?:Hệ thống\s+)?(?:Kích hoạt\s+)?(?:Bộ hội chẩn\s+Cục bộ\s+Tự hành\s*)?\(?Tier-[123]\s*Autonomous\s*Heuristic[^.]*\.?/gi, "")
        .replace(/Hệ thống Edge AI phát hiện gia tốc động học đột biến và tương tác va chạm vật lý mức độ cao giữa các đối tượng/gi, "Ghi nhận các cá nhân tiến sát vào nhau, xuất hiện hành động vung tay đánh và xô đẩy trực tiếp")
        .replace(/Phát hiện Xung đột thể xác\s*\/\s*Biến động động năng bạo lực/gi, "Phát hiện xô xát và va chạm tay chân trực tiếp giữa các cá nhân")
        .replace(/Cảnh báo phòng vệ:\s*Ghi nhận đối tượng\s+(?:ID\s*#?\d+\s+)?thủ thế co hai tay chắn đỡ,\s*nghiêng thân né tránh(?:\s+ở cự ly\s*\d+\s*px)?/gi, "Tình huống căng thẳng: cá nhân đưa hai tay lên trước ngực che chắn và nghiêng người né tránh")
        .replace(/Khu vực an ninh ổn định:\s*Ghi nhận\s+(\d+)\s+đối tượng hoạt động bình thường,?\s*cự ly an toàn\s*>\s*1\.5\s*m,?\s*không có xung lực đột biến/gi, "Mọi người trong khu vực gồm $1 người đang sinh hoạt, trao đổi và di chuyển tự nhiên, giữ khoảng cách thoải mái")
        .replace(/\b(?:ở\s+)?cự ly\s*(?:an toàn\s*)?(?:dưới\s*|xuống còn\s*|tiếp xúc\s*|tiếp cận\s*)?(?:>\s*)?\d+(?:\.\d+)?\s*(?:px|m)\b/gi, "ở khoảng cách gần")
        .replace(/\b(?:với\s+)?(?:vận tốc|tốc độ)(?:\s+vung\s+đòn|\s+vung\s+chi|\s+dịch\s+chuyển|\s+chuyển\s+động|\s+đỉnh|\s+chi)?(?:\s+đạt|\s+lên\s+mức)?\s*\d+(?:\.\d+)?\s*(?:px\/s|m\/s)\b/gi, "")
        .replace(/\(\s*\d+(?:\.\d+)?\s*(?:px\/s|px|m\/s)[^)]*\)/gi, "")
        .replace(/\[?\bID\s*#?\s*\d+\b\]?/gi, "")
        .replace(/\b(?:Đối tượng|Chủ thể|Người tham gia)\s*#?\s*\d+\b/gi, "cá nhân")
        .replace(/\bVị trí trên ảnh(?:\s*chụp)?\s*:\s*/gi, "")
        .replace(/\(\s*[^)]{0,80}\s*\)/g, "")
        .replace(/\[\s*\]/g, "")
        .replace(/,?\s*không có xung lực đột biến/gi, "")
        .replace(/\bxung lực(?:\s+động học|\s+cơ thể|\s+va chạm)?\b/gi, "tác động")
        .replace(/\bđộng năng(?:\s+bạo lực)?\b/gi, "chuyển động")
        .replace(/\bsinh cơ học\b/gi, "tư thế")
        .replace(/\s{2,}/g, " ")
        .replace(/\s+([,.;:!?])/g, "$1")
        .replace(/^[,.;:\-\s]+/, "")
        .trim();
    if (s.length > 0 && s[0] === s[0].toLowerCase() && s[0] !== s[0].toUpperCase()) {
        s = s[0].toUpperCase() + s.slice(1);
    }
    return s;
}

function ensureConsistentSegmentSummary(summary, isDanger, isWarn) {
    let s = stripMachineTokens(summary || "");
    const sLow = s.toLowerCase();
    if (isDanger) {
        if (!s || sLow.includes("ổn định") || sLow.includes("hoạt động bình thường") || sLow.includes("sinh hoạt") || sLow.includes("khoảng cách thoải mái")) {
            return "Các cá nhân tiến sát vào nhau, xuất hiện hành động vung tay đánh và giằng co trực tiếp.";
        }
    } else if (isWarn) {
        if (!s || sLow.includes("ổn định") || sLow.includes("hoạt động bình thường") || sLow.includes("sinh hoạt") || sLow.includes("khoảng cách thoải mái")) {
            return "Hai bên tiến lại gần đứng đối mặt nhau với cử chỉ căng thẳng nhưng chưa xảy ra đánh nhau.";
        }
    } else {
        if (!s || sLow.includes("cảnh báo xung đột") || sLow.includes("xảy ra xô xát")) {
            return "Mọi người trong khu vực đang sinh hoạt, trao đổi và di chuyển tự nhiên, giữ khoảng cách thoải mái.";
        }
    }
    return s;
}

function formatHumanTelemetryLabels(tb, isDanger, isWarn) {
    const rawVel = tb && tb.max_velocity !== undefined ? parseFloat(tb.max_velocity) : 0;
    const rawDist = tb && tb.min_distance !== undefined ? parseFloat(tb.min_distance) : 180;
    const postureText = ((tb && (tb.dominant_posture || tb.posture_state)) || (isDanger ? "Xô xát / Va chạm" : (isWarn ? "Đứng đối mặt căng thẳng" : "Sinh hoạt tự nhiên")))
        .replace(/[\(\)]/g, "")
        .trim();

    let speedText = "Điềm tĩnh / Tự nhiên";
    if (isDanger || rawVel >= 220) {
        speedText = "Vung tay / Di chuyển mạnh";
    } else if (isWarn || rawVel >= 135) {
        speedText = "Cử động nhanh";
    }

    let distanceText = "Giữ khoảng cách thoải mái";
    if (isDanger || (rawDist > 0 && rawDist < 85)) {
        distanceText = "Áp sát rất gần";
    } else if (isWarn || (rawDist > 0 && rawDist < 145)) {
        distanceText = "Đứng gần nhau";
    }

    return { speedText, distanceText, postureText };
}

function humanizeBehaviorRecord(item, idx = 0) {
    if (!item) return item;
    const rawDesc = stripMachineTokens(item.description || "");
    const rawPred = stripMachineTokens(item.prediction_next_4s || "");
    let rawAct = stripMachineTokens(item.action || "Ngồi thẳng bình thường");
    let cleanSev = item.severity || "safe";
    let cleanCode = item.code || item.id || "";

    if (cleanSev === "danger") {
        const combinedLow = `${rawAct} ${rawDesc}`.toLowerCase();
        const hasRealDanger = /té ngã|ngã quỵ|ngã gục|gục ngã|ngã xuống|bất tỉnh|đột quỵ|ngất|bạo lực|đánh nhau|ẩu đả|vung đấm|đấm đá|tấn công|hành hung|xô xát|tai nạn|khẩn cấp|cấp cứu|chấn thương|co giật/.test(combinedLow);
        if (!hasRealDanger) {
            cleanSev = /vắng mặt|rời khỏi|khung hình trống|căng thẳng|mệt mỏi|ôm đầu|lệch trục/.test(combinedLow) ? "warning" : "safe";
            if (/cử chỉ bất thường|vung tay mạnh/i.test(rawAct)) {
                rawAct = /cúi/i.test(rawDesc) ? "Cúi người xem nội dung" : "Đưa tay tương tác trước ống kính";
            }
            if (typeof cleanCode === "string" && cleanCode.startsWith("DANGER-")) {
                cleanCode = cleanCode.replace(/^DANGER-/, cleanSev === "warning" ? "WARN-" : "NORM-");
            }
        }
    }

    const isLegacyTemplate = /\(trục lưng\s*\d+°\)|\(góc nghiêng thân.*°\)|Chuyển tư thế từ\s*'.*'\s*sang|Duy trì tư thế\s*'.*'\s*ổn định|Người dùng nhiều khả năng tiếp tục giữ trạng thái/i.test(rawDesc + " " + rawPred);

    if (!isLegacyTemplate) {
        return {
            ...item,
            code: cleanCode || item.code,
            severity: cleanSev,
            action: rawAct,
            description: rawDesc,
            prediction_next_4s: rawPred
        };
    }

    const v = idx % 3;
    const pLow = rawAct.toLowerCase();
    const hadLeanTransition = /từ\s*'[^']*(cúi|nghiêng)[^']*'\s*sang/i.test(rawDesc);

    let cleanDesc = rawDesc;
    let cleanPred = rawPred;

    if (pLow.includes("nằm") || pLow.includes("gối")) {
        const descs = [
            "Chủ thể đang nằm nghỉ ngơi thư giãn trên mặt phẳng, phần đầu và vai thả lỏng tự nhiên, không có biểu hiện căng cứng cơ.",
            "Chủ thể duy trì trạng thái nằm nghỉ thoải mái, nhịp độ sinh hoạt tĩnh lặng và ổn định.",
            "Chủ thể đang thả lỏng toàn thân ở tư thế nằm nghỉ, tinh thần thư thái và chưa có ý định ngồi dậy."
        ];
        const preds = [
            "Tiếp tục duy trì trạng thái nằm nghỉ thư giãn trong vài giây tới.",
            "Chủ thể giữ nguyên tư thế nghỉ ngơi yên tĩnh tại chỗ.",
            "Chưa có dấu hiệu thay đổi tư thế, tiếp tục nghỉ ngơi ổn định."
        ];
        cleanDesc = descs[v];
        cleanPred = preds[v];
    } else if (pLow.includes("cúi") || pLow.includes("nghiêng") || pLow.includes("gục")) {
        const descs = [
            "Chủ thể hạ thấp đầu và chồm nhẹ thân trên về phía trước để quan sát kỹ nội dung ở cự ly gần, hai tay đặt ổn định trên mặt bàn.",
            "Chủ thể nghiêng nhẹ đầu và hướng ánh nhìn tập trung vào khu vực trung tâm màn hình, giữ nguyên vị trí ngồi tại bàn.",
            "Chủ thể cúi đầu nhìn xuống khu vực bàn làm việc và kết hợp thao tác tay nhẹ nhàng tại chỗ."
        ];
        const preds = [
            "Chủ thể tiếp tục quan sát gần hoặc sớm nâng đầu về lại vị trí thẳng.",
            "Tiếp tục theo dõi nội dung trước mặt trong vài giây tới.",
            "Dự kiến chủ thể sẽ sớm ngồi thẳng lưng lại sau khi xem xong nội dung."
        ];
        cleanDesc = descs[v];
        cleanPred = preds[v];
    } else if (pLow.includes("giơ tay") || pLow.includes("vẫy") || pLow.includes("chống cằm")) {
        const descs = [
            "Chủ thể nhấc cánh tay đưa lên cao thực hiện cử chỉ tương tác rõ rệt trước ống kính rồi từ từ hạ tay xuống.",
            "Chủ thể đưa bàn tay lên ngang tầm vai để ra hiệu trực tiếp, ánh mắt hướng thẳng về phía trước.",
            "Chủ thể thực hiện cử động tay linh hoạt trong lúc theo dõi màn hình, sau đó đưa tay trở về mặt bàn."
        ];
        const preds = [
            "Chủ thể hoàn tất cử chỉ tay và quay về tư thế ngồi tập trung.",
            "Tiếp tục tương tác tại vị trí trong vài giây tới.",
            "Sau cử chỉ tay, chủ thể ổn định lại tư thế ngồi."
        ];
        cleanDesc = descs[v];
        cleanPred = preds[v];
    } else {
        if (hadLeanTransition) {
            const descs = [
                "Sau vài nhịp cúi nhìn gần, chủ thể đã nâng đầu và ngồi thẳng lưng trở lại vị trí ngay ngắn trước màn hình.",
                "Chủ thể vừa điều chỉnh lại thân trên thẳng đứng, hướng ánh nhìn tập trung ổn định về phía trước.",
                "Chủ thể trở lại tư thế ngồi cân bằng trên ghế và tiếp tục theo dõi công việc."
            ];
            cleanDesc = descs[v];
        } else {
            const descs = [
                "Chủ thể ngồi thẳng lưng ngay ngắn trên ghế, ánh mắt hướng về phía trước và hai tay đặt tự nhiên trên mặt bàn.",
                "Chủ thể duy trì tư thế ngồi ổn định tại chỗ, tập trung quan sát màn hình với nhịp độ sinh hoạt điềm tĩnh.",
                "Chủ thể giữ nguyên vị trí ngồi cân bằng trước bàn làm việc, hai vai mở tự nhiên và thao tác nhẹ nhàng."
            ];
            cleanDesc = descs[v];
        }
        const preds = [
            "Tiếp tục duy trì sự tập trung và nhịp làm việc ổn định trong 4 giây tới.",
            "Chủ thể giữ vững trạng thái làm việc điềm tĩnh, chưa có dấu hiệu xao nhãng.",
            "Duy trì tư thế ngồi cân bằng và theo dõi nội dung trước mặt."
        ];
        cleanPred = preds[v];
    }

    return {
        ...item,
        code: cleanCode || item.code,
        severity: cleanSev,
        action: rawAct,
        description: cleanDesc,
        prediction_next_4s: cleanPred
    };
}

// ==============================================================================
// TAB 2: SOURCE TOGGLE & DROPZONE
// ==============================================================================
function switchSourceMode(mode) {
    const localBtn = document.getElementById("src-local-btn");
    const urlBtn = document.getElementById("src-url-btn");
    const localZone = document.getElementById("source-local-zone");
    const urlZone = document.getElementById("source-url-zone");

    if (mode === "local") {
        localBtn.classList.add("active");
        urlBtn.classList.remove("active");
        localZone.classList.remove("hidden");
        urlZone.classList.add("hidden");
    } else {
        urlBtn.classList.add("active");
        localBtn.classList.remove("active");
        urlZone.classList.remove("hidden");
        localZone.classList.add("hidden");
    }
}

function setupDropzone() {
    const dropzone = document.getElementById("video-dropzone");
    if (!dropzone) return;

    ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
        dropzone.addEventListener(eventName, preventDefaults, false);
    });

    function preventDefaults(e) {
        e.preventDefault();
        e.stopPropagation();
    }

    ['dragenter', 'dragover'].forEach(eventName => {
        dropzone.addEventListener(eventName, () => dropzone.style.borderColor = "var(--accent-cyan)", false);
    });

    ['dragleave', 'drop'].forEach(eventName => {
        dropzone.addEventListener(eventName, () => dropzone.style.borderColor = "var(--border-strong)", false);
    });

    dropzone.addEventListener('drop', (e) => {
        const dt = e.dataTransfer;
        const files = dt.files;
        if (files.length > 0) {
            uploadFile(files[0]);
        }
    });
}

function handleFileSelected(event) {
    const file = event.target.files[0];
    if (file) {
        uploadFile(file);
    }
}

async function uploadFile(file) {
    const formData = new FormData();
    formData.append("file", file);

    const sizeMB = Math.max(0.1, file.size / (1024 * 1024));
    const estUploadSec = Math.max(1, Math.round(sizeMB / 18 + 1));
    const dropzone = document.getElementById("video-dropzone");
    dropzone.innerHTML = `<div class="dropzone-content"><span class="spinner"></span><h4>Đang nạp tệp video (${sizeMB.toFixed(1)} MB) — Dự kiến hoàn tất: ~${estUploadSec} giây...</h4></div>`;

    try {
        const res = await fetch("/api/video/upload", {
            method: "POST",
            body: formData
        });
        const data = await res.json();
        if (data.status === "success") {
            loadVideoIntoTrimmer(data);
        } else {
            alert("Lỗi tải video: " + JSON.stringify(data));
        }
    } catch (e) {
        alert("Lỗi kết nối khi tải video: " + e);
    } finally {
        resetDropzoneUI();
    }
}

function resetDropzoneUI() {
    const dropzone = document.getElementById("video-dropzone");
    if (!dropzone) return;
    dropzone.innerHTML = `
        <input type="file" id="video-file-input" accept="video/mp4,video/avi,video/quicktime,video/x-matroska,video/webm,video/x-flv,video/x-ms-wmv,video/x-m4v" style="display:none" onchange="handleFileSelected(event)">
        <div class="dropzone-content">
            <span class="drop-icon">${ICONS.upload}</span>
            <h4>Kéo thả video vào đây, hoặc <span class="highlight">nhấn để chọn file</span></h4>
            <p class="drop-hint">Định dạng video được hỗ trợ: <strong>.mp4, .avi, .mov, .mkv, .webm, .flv, .wmv, .m4v</strong> (Tối đa 150MB)</p>
            <p class="drop-subhint text-muted">Lưu ý: Không hỗ trợ tệp ảnh động .gif (phân tích động học AI yêu cầu video có luồng thời gian thực chuẩn).</p>
        </div>
    `;
}

// Load sample video button
function loadSampleVideo() {
    const sampleData = {
        video_path: "demo_synthetic.mp4",
        filename: "demo_synthetic.mp4",
        stream_url: "/api/video/stream_file/demo_synthetic.mp4",
        duration: 10.0
    };
    loadVideoIntoTrimmer(sampleData);
}

let currentProbedURLData = null;

function parseTimeToSeconds(input) {
    if (!input) return 0;
    const str = String(input).trim();
    if (str.includes(":")) {
        const parts = str.split(":");
        if (parts.length === 2) {
            return (parseFloat(parts[0]) || 0) * 60 + (parseFloat(parts[1]) || 0);
        } else if (parts.length === 3) {
            return (parseFloat(parts[0]) || 0) * 3600 + (parseFloat(parts[1]) || 0) * 60 + (parseFloat(parts[2]) || 0);
        }
    }
    return parseFloat(str) || 0;
}

function setSlicePreset(startSec, endSec) {
    const sInput = document.getElementById("url-slice-start");
    const eInput = document.getElementById("url-slice-end");
    if (sInput) sInput.value = formatTime(startSec);
    if (eInput) eInput.value = formatTime(endSec);
}

function loadSampleDemoURL() {
    const urlInput = document.getElementById("video-url-input");
    if (urlInput) {
        urlInput.value = "https://www.youtube.com/watch?v=GeLhuvhyWuM&t=698s";
        handleURLImport();
    }
}

// Handle Web URL Import (YouTube, etc.)
async function handleURLImport() {
    const urlInput = document.getElementById("video-url-input");
    const url = urlInput.value.trim();
    if (!url) {
        showToast("Vui lòng dán liên kết video YouTube hoặc liên kết trực tiếp.", "warning");
        return;
    }

    const spinner = document.getElementById("url-btn-spinner");
    const btnText = document.getElementById("url-btn-text");
    const fetchBtn = document.getElementById("btn-fetch-url");
    const rangeBox = document.getElementById("url-range-extractor-box");

    spinner.classList.remove("hidden");
    btnText.textContent = "Đang quét metadata...";
    fetchBtn.disabled = true;

    try {
        // Giai đoạn 1: Quét Metadata nhanh trong 0.5s
        const probeRes = await fetch("/api/video/probe_url", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ url })
        });
        const probe = await probeRes.json();
        if (probe.status !== "success") {
            showToast("Không thể đọc video từ liên kết: " + (probe.detail || JSON.stringify(probe)), "error");
            return;
        }

        currentProbedURLData = probe;
        currentProbedURLData.url = url;

        // Nếu video ngắn (<= 180s = 3 phút): Tải trực tiếp toàn bộ
        if (!probe.is_long) {
            if (rangeBox) rangeBox.classList.add("hidden");
            const estDlSec = Math.max(2, Math.round((probe.duration || 30) / 15 + 2));
            btnText.textContent = `Đang tải video (Dự kiến: ~${estDlSec}s)...`;
            const res = await fetch("/api/video/import_url", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ url })
            });
            const data = await res.json();
            if (data.status === "success") {
                loadVideoIntoTrimmer(data);
            } else {
                showToast("Lỗi tải video từ URL: " + (data.detail || JSON.stringify(data)), "error");
            }
        } else {
            // Nếu video dài (> 180s): Mở Hộp thoại Smart Range Extractor cho người dùng chọn dải bất kỳ
            if (rangeBox) {
                rangeBox.classList.remove("hidden");
                safeSetText("url-meta-title", probe.title || "Video từ Internet");
                safeSetText("url-meta-duration", `Thời lượng: ${probe.duration_str || formatTime(probe.duration)}`);
                const thumbEl = document.getElementById("url-meta-thumb");
                if (thumbEl && probe.thumbnail) {
                    thumbEl.src = probe.thumbnail;
                }

                // Thiết lập mốc mặc định (00:00 -> 01:30) hoặc tự động phát hiện ?t=... từ URL
                const sInput = document.getElementById("url-slice-start");
                const eInput = document.getElementById("url-slice-end");
                const tMatch = url.match(/[?&]t=(\d+)s?/);
                if (tMatch) {
                    const startT = parseInt(tMatch[1]);
                    const endT = Math.min(startT + 30, probe.duration || (startT + 30));
                    if (sInput) sInput.value = formatTime(startT);
                    if (eInput) eInput.value = formatTime(endT);
                } else {
                    if (sInput) sInput.value = "00:00";
                    if (eInput) eInput.value = "01:30";
                }

                // Tạo các nút Preset mốc nhanh theo thời lượng video
                const presetsContainer = document.getElementById("url-slice-presets");
                if (presetsContainer) {
                    presetsContainer.innerHTML = `<span class="preset-label">Mốc nhanh:</span>`;
                    const dur = probe.duration;
                    const candidates = [
                        { label: "00:00 — 01:30", s: 0, e: 90 }
                    ];
                    if (dur >= 300) candidates.push({ label: "05:00 — 06:30", s: 300, e: 390 });
                    if (dur >= 600) candidates.push({ label: "10:00 — 11:30", s: 600, e: 690 });
                    if (dur >= 900) candidates.push({ label: "15:00 — 16:30", s: 900, e: 990 });
                    if (dur >= 1800) candidates.push({ label: "30:00 — 31:30", s: 1800, e: 1890 });

                    candidates.forEach(c => {
                        const btn = document.createElement("button");
                        btn.className = "preset-chip";
                        btn.textContent = c.label;
                        btn.onclick = () => setSlicePreset(c.s, c.e);
                        presetsContainer.appendChild(btn);
                    });
                }

                rangeBox.scrollIntoView({ behavior: 'smooth' });
            }
        }
    } catch (e) {
        alert("Lỗi kết nối khi quét URL: " + e);
    } finally {
        spinner.classList.add("hidden");
        btnText.innerHTML = `${ICONS.search}<span>Kiểm Tra & Nạp Video</span>`;
        fetchBtn.disabled = false;
    }
}

// Xác nhận tải đúng phân đoạn start_time -> end_time bằng HTTP Byte Ranges
async function confirmURLRangeExtract() {
    if (!currentProbedURLData || !currentProbedURLData.url) {
        alert("Vui lòng quét thông tin video trước.");
        return;
    }

    const sStr = document.getElementById("url-slice-start").value;
    const eStr = document.getElementById("url-slice-end").value;

    const startSec = parseTimeToSeconds(sStr);
    let endSec = parseTimeToSeconds(eStr);

    if (endSec <= startSec) {
        alert("Mốc thời gian kết thúc phải lớn hơn mốc bắt đầu.");
        return;
    }

    // Giới hạn dải tối đa 90 giây
    if (endSec - startSec > 90.0) {
        endSec = startSec + 90.0;
        document.getElementById("url-slice-end").value = formatTime(endSec);
        alert("Để tối ưu tốc độ tải và đảm bảo hiệu năng GPU, hệ thống đã tự động giới hạn độ dài phân đoạn là 90 giây.");
    }

    const spinner = document.getElementById("url-slice-spinner");
    const btnText = document.getElementById("url-slice-text");
    const confirmBtn = document.getElementById("btn-confirm-slice");

    const sliceDur = Math.max(1, endSec - startSec);
    const estSliceSec = Math.max(2, Math.round(sliceDur / 18 + 2));
    spinner.classList.remove("hidden");
    btnText.textContent = `Đang trích xuất ${formatTime(startSec)} — ${formatTime(endSec)} (Dự kiến: ~${estSliceSec}s)...`;
    confirmBtn.disabled = true;

    try {
        const res = await fetch("/api/video/import_url", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                url: currentProbedURLData.url,
                start_time: startSec,
                end_time: endSec
            })
        });
        const data = await res.json();
        if (data.status === "success") {
            const rangeBox = document.getElementById("url-range-extractor-box");
            if (rangeBox) rangeBox.classList.add("hidden");
            loadVideoIntoTrimmer(data);
        } else {
            showToast("Lỗi trích xuất phân đoạn URL: " + (data.detail || JSON.stringify(data)), "error");
        }
    } catch (e) {
        showToast("Lỗi kết nối khi trích xuất phân đoạn URL: " + e, "error");
    } finally {
        spinner.classList.add("hidden");
        btnText.innerHTML = `${ICONS.zap}<span>Tải Phân Đoạn Vào Timeline</span>`;
        confirmBtn.disabled = false;
    }
}

// ==============================================================================
// CAPCUT-STYLE TIMELINE TRIMMER
// ==============================================================================
function loadVideoIntoTrimmer(videoData) {
    currentVideoData = videoData;
    const timelineSec = document.getElementById("timeline-section");
    timelineSec.classList.remove("hidden");

    // Hide old results if any
    document.getElementById("results-section").classList.add("hidden");
    document.getElementById("processing-section").classList.add("hidden");

    const previewVid = document.getElementById("preview-video");
    const previewEmpty = document.getElementById("preview-empty-state");
    if (previewEmpty) previewEmpty.classList.add("hidden");
    if (previewVid) {
        previewVid.classList.remove("hidden");
        previewVid.src = videoData.stream_url;
        previewVid.load();

        previewVid.onloadedmetadata = () => {
            const dur = previewVid.duration || videoData.duration || 60;
            initSliders(dur);
        };

        previewVid.onerror = () => {
            if (previewEmpty) previewEmpty.classList.remove("hidden");
        };
    }

    // Scroll to timeline section smoothly
    timelineSec.scrollIntoView({ behavior: 'smooth' });
}

function initSliders(duration) {
    const rangeStart = document.getElementById("range-start");
    const rangeEnd = document.getElementById("range-end");
    const rulerMid = document.getElementById("ruler-mid");
    const rulerEnd = document.getElementById("ruler-end");

    rangeStart.min = 0;
    rangeStart.max = duration;
    rangeStart.step = 0.1;
    rangeStart.value = 0;

    rangeEnd.min = 0;
    rangeEnd.max = duration;
    rangeEnd.step = 0.1;
    // Default selection: min(60s, duration)
    rangeEnd.value = Math.min(60.0, duration);

    rulerMid.textContent = formatTime(duration / 2);
    rulerEnd.textContent = formatTime(duration);

    // Populate filmstrip ticks (DaVinci / CapCut style)
    const ticksContainer = document.getElementById("timeline-ticks");
    if (ticksContainer) {
        ticksContainer.innerHTML = "";
        const totalTicks = 24;
        for (let i = 0; i <= totalTicks; i++) {
            const tick = document.createElement("div");
            tick.className = (i % 4 === 0) ? "timeline-tick tick-major" : "timeline-tick";
            ticksContainer.appendChild(tick);
        }
    }

    updateTimelineReadout();
}

function onRangeStartChange(val) {
    const rangeStart = document.getElementById("range-start");
    const rangeEnd = document.getElementById("range-end");
    let startVal = parseFloat(val);
    let endVal = parseFloat(rangeEnd.value);

    if (startVal >= endVal - 1.0) {
        startVal = Math.max(0, endVal - 1.0);
        rangeStart.value = startVal;
    }

    // Seek video preview to start frame (like CapCut)
    const previewVid = document.getElementById("preview-video");
    previewVid.currentTime = startVal;

    updateTimelineReadout();
}

function onRangeEndChange(val) {
    const rangeStart = document.getElementById("range-start");
    const rangeEnd = document.getElementById("range-end");
    let startVal = parseFloat(rangeStart.value);
    let endVal = parseFloat(val);

    if (endVal <= startVal + 1.0) {
        endVal = startVal + 1.0;
        rangeEnd.value = endVal;
    }

    // Seek video preview to end frame
    const previewVid = document.getElementById("preview-video");
    previewVid.currentTime = endVal;

    updateTimelineReadout();
}

function applyPreset(preset) {
    if (!currentVideoData) return;
    const previewVid = document.getElementById("preview-video");
    const totalDur = previewVid.duration || currentVideoData.duration || 60;
    const rangeStart = document.getElementById("range-start");
    const rangeEnd = document.getElementById("range-end");

    rangeStart.value = 0;
    if (preset === 'all') {
        rangeEnd.value = totalDur;
    } else {
        rangeEnd.value = Math.min(parseFloat(preset), totalDur);
    }
    updateTimelineReadout();
}

function updateTimelineReadout() {
    const rangeStart = document.getElementById("range-start");
    const rangeEnd = document.getElementById("range-end");
    if (!rangeStart || !rangeEnd) return;

    const startVal = parseFloat(rangeStart.value) || 0;
    const endVal = parseFloat(rangeEnd.value) || 0;
    const selDuration = Math.max(0.1, endVal - startVal);
    const maxVal = parseFloat(rangeStart.max) || 1.0;

    const startDisp = document.getElementById("trim-start-display");
    const endDisp = document.getElementById("trim-end-display");
    const durDisp = document.getElementById("trim-duration-display");
    if (startDisp) startDisp.textContent = formatTime(startVal);
    if (endDisp) endDisp.textContent = formatTime(endVal);
    if (durDisp) durDisp.textContent = `${selDuration.toFixed(1)} giây`;

    // Update highlight region on timeline rail (CapCut / DaVinci Resolve)
    const trimHighlight = document.getElementById("timeline-trim-highlight");
    if (trimHighlight && maxVal > 0) {
        const startPct = Math.max(0, Math.min(100, (startVal / maxVal) * 100));
        const endPct = Math.max(0, Math.min(100, (endVal / maxVal) * 100));
        trimHighlight.style.left = `${startPct}%`;
        trimHighlight.style.width = `${Math.max(0, endPct - startPct)}%`;
    }

    // Token Guard Meter logic & Dynamic Processing Time Estimate
    const estFrames = Math.max(25, Math.round(selDuration * 25));
    const estSec = Math.max(5, Math.round(estFrames / 42 + 4));
    const estTimeLabel = estSec >= 60
        ? `~${Math.floor(estSec / 60)}p ${estSec % 60}s`
        : `~${estSec} giây`;

    const meterBadge = document.getElementById("token-meter");
    if (meterBadge) {
        if (selDuration <= 60.0) {
            meterBadge.className = "token-meter-badge";
            meterBadge.innerHTML = `<span class="meter-dot dot-safe"></span><span>Trong ngưỡng tối ưu · ${estTimeLabel} · &lt;1,200 tokens</span>`;
        } else if (selDuration <= 90.0) {
            meterBadge.className = "token-meter-badge warning";
            meterBadge.innerHTML = `<span class="meter-dot dot-warn"></span><span>Đạt tiêu chuẩn · ${estTimeLabel} · ~1,500 tokens</span>`;
        } else {
            meterBadge.className = "token-meter-badge danger";
            meterBadge.innerHTML = `<span class="meter-dot dot-danger"></span><span>Thời lượng dài · ${estTimeLabel}</span>`;
        }
    }
}

function formatTime(seconds) {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}

function formatEtaSeconds(secVal) {
    const s = Math.max(1, Math.round(secVal));
    if (s >= 60) {
        const m = Math.floor(s / 60);
        const rem = s % 60;
        return `${m} phút ${rem.toString().padStart(2, '0')} giây`;
    }
    return `~${s} giây`;
}

let jobStartTime = 0;
let smoothedJobFps = 0;

// ==============================================================================
// STEP 3: LAUNCH PROCESSING & MONITOR JOB
// ==============================================================================
async function launchProcessing() {
    if (!currentVideoData) {
        alert("Vui lòng tải hoặc nạp video trước.");
        return;
    }

    const startVal = parseFloat(document.getElementById("range-start").value);
    const endVal = parseFloat(document.getElementById("range-end").value);
    const chkAnomaly = document.getElementById("chk-anomaly-focus");
    const anomalyFocus = chkAnomaly ? chkAnomaly.checked : true;

    const payload = {
        video_path: currentVideoData.video_path,
        start_time: startVal,
        end_time: endVal,
        call_gemini: true,
        anomaly_focus: anomalyFocus
    };

    jobStartTime = Date.now();
    smoothedJobFps = 0;
    const clipDur = Math.max(1, endVal - startVal);
    const initEstSec = Math.max(5, Math.round((clipDur * 25) / 42 + 4));

    // Reset incremental segment streaming panel
    lastRenderedPartialSegCount = 0;
    const incBox = document.getElementById("proc-incremental-segments");
    const incList = document.getElementById("proc-segments-live-list");
    if (incBox) incBox.classList.add("hidden");
    if (incList) incList.innerHTML = "";
    safeSetText("proc-seg-stream-count", "Đã xong 0 / 0 phân đoạn");

    // Show processing section
    const procSec = document.getElementById("processing-section");
    procSec.classList.remove("hidden");
    document.getElementById("results-section").classList.add("hidden");
    safeSetText("proc-eta-badge", `Dự kiến còn: ${formatEtaSeconds(initEstSec)}`);
    safeSetText("proc-eta-detail", `Đã chạy: 0 giây • Dự kiến hoàn tất sau: ${formatEtaSeconds(initEstSec)}`);
    procSec.scrollIntoView({ behavior: 'smooth' });

    try {
        const res = await fetch("/api/video/process", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload)
        });
        const data = await res.json();
        currentJobId = data.job_id;

        // Start polling progress
        if (jobPollInterval) clearInterval(jobPollInterval);
        jobPollInterval = setInterval(pollJobProgress, 500);

    } catch (e) {
        alert("Lỗi khởi chạy xử lý: " + e);
    }
}

function renderIncrementalPartialSegments(_partialList, _totalSegments) {
    // Luồng phân tích từng phân đoạn vẫn chạy song song ngầm dưới nền để đạt 0s chờ ở mốc 95%,
    // nhưng giữ ẩn khung thẻ tạm lúc đang nạp để giao diện gọn sạch, chỉ hiển thị bảng thành phẩm 5 cột khi hoàn tất.
    const incBox = document.getElementById("proc-incremental-segments");
    if (incBox) {
        incBox.classList.add("hidden");
    }
}

async function pollJobProgress() {
    if (!currentJobId) return;

    try {
        const res = await fetch(`/api/video/job/${currentJobId}`);
        if (!res.ok) return;
        const job = await res.json();

        if (job.status === "processing") {
            const rawPct = job.progress_percent || 0;
            // STRICT GUARANTEE: Never show 100% while still processing.
            // When still running background tasks, cap strictly at 99%.
            const pct = Math.min(99, Math.floor(rawPct));
            const progressFill = document.getElementById("proc-progress-fill");
            if (progressFill) progressFill.style.width = `${pct}%`;
            const pctText = document.getElementById("proc-pct-text");
            if (pctText) pctText.textContent = `${pct}%`;
            const framesText = document.getElementById("proc-frames-text");
            if (framesText) {
                const stageStr = job.stage ? ` • ${job.stage}` : '';
                framesText.textContent = `Frame: ${job.current_frame} / ${job.total_frames}${stageStr}`;
            }
            const fpsBadge = document.getElementById("proc-fps-badge");
            if (fpsBadge && job.current_fps != null) {
                fpsBadge.textContent = `${job.current_fps} FPS`;
            }

            // Calculate live elapsed time & smoothed ETA
            const elapsedSec = jobStartTime > 0 ? Math.max(0, Math.round((Date.now() - jobStartTime) / 1000)) : 0;
            const curFps = parseFloat(job.current_fps || 0);
            if (curFps > 1.0) {
                smoothedJobFps = smoothedJobFps > 0 ? (0.7 * smoothedJobFps + 0.3 * curFps) : curFps;
            }
            const effFps = smoothedJobFps > 1.0 ? smoothedJobFps : 38.0;
            const totalFrames = parseInt(job.total_frames || 0, 10);
            const curFrame = parseInt(job.current_frame || 0, 10);
            const stgLower = (job.stage || "").toLowerCase();

            let etaSec = 4;
            if (stgLower.includes("mã hóa") || stgLower.includes("đối sánh")) {
                etaSec = 2;
            } else if (stgLower.includes("gemini") || stgLower.includes("phân tích ngữ cảnh") || stgLower.includes("hội chẩn")) {
                etaSec = 3;
            } else if (totalFrames > 0 && curFrame < totalFrames) {
                const remFrames = Math.max(0, totalFrames - curFrame);
                etaSec = (remFrames / effFps) + 4.0;
            } else if (pct > 3 && elapsedSec > 1) {
                etaSec = Math.max(2, ((100 - pct) / pct) * elapsedSec);
            }

            const etaFormatted = formatEtaSeconds(etaSec);
            safeSetText("proc-eta-badge", `Dự kiến còn: ${etaFormatted}`);
            safeSetText("proc-eta-detail", `Đã chạy: ${elapsedSec} giây • Dự kiến hoàn tất sau: ${etaFormatted}`);

            // Live 3-Stage OS Pipeline Strip Telemetry
            const pl = job.pipeline_live || {};
            const totalF = job.total_frames || 0;
            const curF = job.current_frame || 0;
            const readerF = pl.reader_frames != null ? pl.reader_frames : curF;
            const inferF = pl.infer_frames != null ? pl.infer_frames : curF;
            const writerF = pl.writer_frames != null ? pl.writer_frames : curF;
            const rawQ = pl.raw_q != null ? pl.raw_q : 0;
            const writerQ = pl.writer_q != null ? pl.writer_q : 0;
            const qMax = pl.q_max || 16;
            const stride = pl.infer_stride || 1;

            safeSetText("pipe-live-reader", totalF > 0 ? `Đọc: ${readerF} / ${totalF}` : "Đang khởi tạo...");
            safeSetText("pipe-live-rawbuf", `Buffer: ${rawQ} / ${qMax}`);
            if (stgLower.includes("gemini") || stgLower.includes("phân tích ngữ cảnh") || stgLower.includes("hội chẩn")) {
                safeSetText("pipe-live-infer", "Gemini Multimodal AI");
            } else if (stgLower.includes("mã hóa") || stgLower.includes("đối sánh")) {
                safeSetText("pipe-live-infer", `Hoàn tất ${inferF} frames`);
            } else {
                const strideTag = stride > 1 ? ` · Stride ${stride}x` : "";
                safeSetText("pipe-live-infer", `GPU: ${job.current_fps || 0} FPS${strideTag}`);
            }
            safeSetText("pipe-live-writerbuf", `Buffer: ${writerQ} / ${qMax}`);
            if (stgLower.includes("mã hóa")) {
                safeSetText("pipe-live-writer", "FFmpeg H.264 Encoding...");
            } else {
                safeSetText("pipe-live-writer", `Ghi: ${writerF} / ${totalF}`);
            }

            const rawPill = document.getElementById("pipe-pill-rawbuf");
            const wrPill = document.getElementById("pipe-pill-writerbuf");
            if (rawPill) rawPill.classList.toggle("buf-active", rawQ > 0);
            if (wrPill) wrPill.classList.toggle("buf-active", writerQ > 0);

            // Stream completed per-segment analyses live while video processing continues
            const livePartials = Array.isArray(job.partial_segments) && job.partial_segments.length > 0
                ? job.partial_segments
                : (Array.isArray(pl.partial_segments) ? pl.partial_segments : []);
            const liveTotalSegs = job.total_segments || pl.total_segments || 0;
            renderIncrementalPartialSegments(livePartials, liveTotalSegs);

            updateLivePipelineModal({
                is_completed: false,
                progress_pct: pct,
                current_frame: curF,
                total_frames: totalF,
                current_fps: job.current_fps || Number(effFps.toFixed(1)),
                ms_per_frame: pl.ms_per_frame || (effFps > 0 ? Number((1000 / effFps).toFixed(1)) : 32.0),
                raw_q: rawQ,
                writer_q: writerQ,
                q_max: qMax,
                mutex_locks: pl.mutex_locks || 0,
                cond_waits: pl.cond_waits || 0,
                cond_signals: pl.cond_signals || 0,
                frame_deck: pl.frame_deck || [],
                trace_logs: pl.trace_logs || [],
                stage: job.stage || ""
            });
        } else if (job.status === "completed") {
            clearInterval(jobPollInterval);
            const totalElapsed = jobStartTime > 0 ? Math.max(1, Math.round((Date.now() - jobStartTime) / 1000)) : 0;
            const progressFill = document.getElementById("proc-progress-fill");
            if (progressFill) progressFill.style.width = `100%`;
            const pctText = document.getElementById("proc-pct-text");
            if (pctText) pctText.textContent = `100%`;
            safeSetText("proc-eta-badge", `Hoàn tất · ${totalElapsed}s`);
            safeSetText("proc-eta-detail", `Tổng thời gian thực thi: ${totalElapsed} giây • Đã hoàn tất 100%`);
            const framesText = document.getElementById("proc-frames-text");
            if (framesText) framesText.textContent = "Hoàn tất phân tích 100% — Đang hiển thị kết quả...";

            if (job.result && job.result.os_pipeline_report) {
                const osRep = job.result.os_pipeline_report;
                const b1 = osRep.raw_buffer || {};
                const b2 = osRep.writer_buffer || {};
                const st2 = osRep.stage2_inference || {};
                const fFps = Number(st2.throughput_fps || job.result.overall_fps || 30.0);
                updateLivePipelineModal({
                    is_completed: true,
                    progress_pct: 100,
                    current_frame: job.result.total_frames || 0,
                    total_frames: job.result.total_frames || 0,
                    current_fps: fFps,
                    ms_per_frame: fFps > 0 ? Number((1000 / fFps).toFixed(1)) : 28.0,
                    raw_q: b1.high_water_mark || 0,
                    writer_q: b2.high_water_mark || 0,
                    q_max: b1.capacity || 16,
                    mutex_locks: osRep.total_mutex_locks || 0,
                    cond_waits: osRep.total_condition_waits || 0,
                    cond_signals: osRep.total_condition_signals || 0,
                    frame_deck: osRep.final_frame_deck || [],
                    trace_logs: osRep.final_trace_logs || []
                });
            }

            // Immediate transition: no waiting! (Note: #os-live-pipeline-modal stays open if user has it open)
            setTimeout(() => {
                document.getElementById("processing-section").classList.add("hidden");
                renderResults(job.result);
            }, 80);
        } else if (job.status === "error") {
            clearInterval(jobPollInterval);
            alert("Lỗi trong quá trình xử lý AI: " + job.error);
            document.getElementById("processing-section").classList.add("hidden");
        }
    } catch (e) {
        console.error("Poll job error:", e);
    }
}

// ==============================================================================
// STEP 4: RENDER RESULTS & SEMANTIC Q&A
// ==============================================================================
function renderResults(result) {
    const resSec = document.getElementById("results-section");
    resSec.classList.remove("hidden");
    requestAnimationFrame(() => applyFreezePaneUI("video"));
    resSec.scrollIntoView({ behavior: 'smooth' });

    // Store state
    currentAnalysisResult = result;
    currentSegments = result.timeline_segments || [];
    currentHeatmapData = result.heatmap_data || [];
    allEntitiesDetected = result.entities_detected || [];
    activeFocusSegment = null;
    isLoopingSegment = false;
    activeEntityFilter = 'all';
    currentResultDuration = result.duration_seconds || 30.0;

    // Video Players
    const origVid = document.getElementById("result-orig-video");
    const annotVid = document.getElementById("result-annotated-video");
    origVid.src = result.raw_trimmed_stream_url || currentVideoData.stream_url;
    annotVid.src = result.annotated_stream_url;

    // Download Button
    const dlBtn = document.getElementById("btn-download-mp4");
    if (dlBtn) dlBtn.href = result.download_url;

    // Gemini Synthesis Report
    const gemini = result.gemini_report || {};
    const threatBadge = document.getElementById("rep-threat-level");
    const threatLevel = gemini.threat_level || result.overall_danger_level || "AN TOÀN";
    const maxScore = parseFloat(result.max_danger_score || 0);

    const isGeminiSafe = (
        gemini.threat_level === "AN TOÀN" ||
        gemini.threat_level === "SAFE" ||
        gemini.is_safe_environment === true ||
        result.overall_danger_level === "AN TOAN" ||
        result.overall_danger_level === "AN TOÀN"
    );

    const isDangerOverall = !isGeminiSafe && (threatLevel.includes("NGUY") || threatLevel.includes("DANGER") || maxScore >= 8.0);
    const isWarnOverall = !isGeminiSafe && !isDangerOverall && (threatLevel.includes("CANH") || threatLevel.includes("WARNING") || threatLevel.includes("CẢNH") || maxScore >= 4.0);

    if (isDangerOverall) {
        threatBadge.className = "badge badge-danger";
        threatBadge.style.color = "";
        threatBadge.textContent = "NGUY HIỂM";
    } else if (isWarnOverall) {
        threatBadge.className = "badge badge-warning";
        threatBadge.style.color = "";
        threatBadge.textContent = "CẢNH BÁO";
    } else {
        threatBadge.className = "badge badge-safe";
        threatBadge.style.color = "";
        threatBadge.textContent = "AN TOÀN";
    }

    const defaultInc = isDangerOverall
        ? "Phát hiện xô xát và va chạm tay chân trực tiếp giữa các cá nhân"
        : (isWarnOverall ? "Ghi nhận hai bên đứng đối mặt căng thẳng cần lưu ý" : "Không gian an toàn, mọi người sinh hoạt và trao đổi bình thường");
    const defaultDiag = isDangerOverall
        ? "Các cá nhân tiến sát vào nhau, xuất hiện hành động vung tay đánh và xô đẩy trực diện cần can thiệp kịp thời."
        : (isWarnOverall
            ? "Các cá nhân tiến lại gần đứng đối diện nhau với cử chỉ trao đổi căng thẳng nhưng chưa xảy ra đánh nhau."
            : "Toàn bộ hoạt động của mọi người trong khu vực diễn ra ôn hòa và tự nhiên, hoàn toàn không có dấu hiệu tranh cãi hay va chạm.");
    const defaultRec = isDangerOverall
        ? "Cử người kịp thời đến can ngăn và tách các bên ra xa nhau để giữ trật tự."
        : (isWarnOverall ? "Theo dõi sát tình hình và chủ động nhắc nhở để tránh sự việc leo thang thành xô xát." : "Duy trì chế độ giám sát tự động thông thường.");

    safeSetText("rep-primary-incident", stripMachineTokens(gemini.primary_incident || result.peak_danger_reason || defaultInc));
    safeSetText("rep-diagnosis", stripMachineTokens(gemini.detailed_diagnosis || defaultDiag));
    safeSetText("rep-recommendation", stripMachineTokens(gemini.recommended_action || defaultRec));
    safeSetText("report-token-badge", `Tiêu thụ: ~${gemini.token_usage || 1120} Tokens`);
    if (gemini.model_tier && typeof focusActiveModelCardInDrawer === "function") {
        focusActiveModelCardInDrawer(gemini.model_tier);
    }

    // Action Percentages
    const barsContainer = document.getElementById("action-bars-container");
    if (barsContainer) {
        barsContainer.innerHTML = "";
        const pcts = result.action_percentages || {};
        for (const [action, pct] of Object.entries(pcts)) {
            const item = document.createElement("div");
            item.className = "bar-item";
            item.innerHTML = `
                <div class="bar-labels">
                    <span>${escapeHtml(action)}</span>
                    <span class="mono">${pct}%</span>
                </div>
                <div class="bar-track">
                    <div class="bar-fill" style="width: ${pct}%;"></div>
                </div>
            `;
            barsContainer.appendChild(item);
        }
    }

    // Timeline Events (Legacy container if present)
    const tlContainer = document.getElementById("timeline-events-container");
    if (tlContainer) {
        tlContainer.innerHTML = "";
        const events = result.timeline || [];
        if (events.length === 0) {
            tlContainer.innerHTML = `<div class="timeline-entry"><span class="timeline-event">Toàn bộ đoạn video an toàn, không có sự cố.</span></div>`;
        } else {
            events.forEach(ev => {
                const entry = document.createElement("div");
                entry.className = "timeline-entry";
                entry.innerHTML = `
                    <span class="timeline-time mono">[${escapeHtml(ev.time)}]</span>
                    <span class="timeline-event">${escapeHtml(ev.event)}</span>
                    <span class="badge ${ev.severity && ev.severity.includes('NGUY') ? 'badge-danger' : 'badge-safe'}">${escapeHtml(ev.severity)}</span>
                `;
                tlContainer.appendChild(entry);
            });
        }
    }

    // Set up Synchronized Video Players & Looping
    setupDualPlayerSync();

    // Render Timeline Heatmap Bar
    renderHeatmap(currentHeatmapData, currentResultDuration);

    // Render Entity Filters
    renderEntityFilters(allEntitiesDetected, result);

    // Render Timeline Segments Master Table
    renderTimelineSegments();

    // Render 3-Stage OS Pipeline Execution Report
    renderOSPipelineReport(result.os_pipeline_report, result);

    // Render Executive Scene Narrative & Chronological Evolution
    renderExecutiveSceneNarrative(result);

    // Render Multi-dimensional Behavior & Risk Analytics Dashboard
    renderBehaviorAnalytics(result.behavior_analytics, currentResultDuration);
}

// ==============================================================================
// DUAL VIDEO PLAYERS SYNCHRONIZATION & HEATMAP PLAYHEAD
// ==============================================================================
function setupDualPlayerSync() {
    const origVid = document.getElementById("result-orig-video");
    const annotVid = document.getElementById("result-annotated-video");
    if (!origVid || !annotVid) return;

    let isSyncing = false;

    function syncEvent(source, target) {
        if (isSyncing) return;
        isSyncing = true;
        if (Math.abs(source.currentTime - target.currentTime) > 0.15) {
            target.currentTime = source.currentTime;
        }
        if (!source.paused && target.paused) {
            target.play().catch(() => {});
        } else if (source.paused && !target.paused) {
            target.pause();
        }
        setTimeout(() => { isSyncing = false; }, 40);
    }

    origVid.onplay = () => syncEvent(origVid, annotVid);
    origVid.onpause = () => syncEvent(origVid, annotVid);
    origVid.onseeked = () => syncEvent(origVid, annotVid);

    annotVid.onplay = () => syncEvent(annotVid, origVid);
    annotVid.onpause = () => syncEvent(annotVid, origVid);
    annotVid.onseeked = () => syncEvent(annotVid, origVid);

    annotVid.ontimeupdate = () => {
        const curT = annotVid.currentTime;

        // Sync origVid playhead if drift > 0.25s
        if (!isSyncing && Math.abs(origVid.currentTime - curT) > 0.25) {
            origVid.currentTime = curT;
        }

        // Loop / pause at segment boundary if focused
        if (activeFocusSegment) {
            if (curT >= activeFocusSegment.end_sec) {
                if (isLoopingSegment) {
                    annotVid.currentTime = activeFocusSegment.start_sec;
                    origVid.currentTime = activeFocusSegment.start_sec;
                    annotVid.play().catch(() => {});
                } else {
                    annotVid.pause();
                    origVid.pause();
                }
            }
        }

        updateHeatmapPlayhead(curT);
        updateChartPlayhead(curT, currentResultDuration);
        updateEventFlowPlayhead(curT);
    };
}

let lastScrollOriginElement = null;
let lastScrollOriginLabel = "";
let isSmoothScrollingToPlayer = false;

function showScrollBackAssistant(originElement, label = "") {
    lastScrollOriginElement = originElement;
    lastScrollOriginLabel = label;
    const btn = document.getElementById("floating-scroll-back-btn");
    const labelEl = document.getElementById("scroll-back-label");
    const quickBtn = document.getElementById("btn-quick-scroll-back");
    const quickLabelEl = document.getElementById("btn-quick-scroll-back-text");

    const displayText = label ? `Quay lại: ${label}` : "Quay lại Phân Đoạn";
    if (labelEl) labelEl.textContent = displayText;
    if (quickLabelEl) quickLabelEl.textContent = displayText;

    if (btn) {
        btn.classList.remove("hidden");
        void btn.offsetWidth;
        btn.classList.add("visible");
    }
    if (quickBtn) {
        quickBtn.classList.remove("hidden");
    }
}

function hideScrollBackAssistant() {
    const btn = document.getElementById("floating-scroll-back-btn");
    const quickBtn = document.getElementById("btn-quick-scroll-back");
    if (btn) {
        btn.classList.remove("visible");
        setTimeout(() => {
            if (!btn.classList.contains("visible")) {
                btn.classList.add("hidden");
            }
        }, 280);
    }
    if (quickBtn) {
        quickBtn.classList.add("hidden");
    }
}

function scrollToLastOrigin() {
    if (lastScrollOriginElement) {
        lastScrollOriginElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
        lastScrollOriginElement.classList.add("highlight-pulse");
        setTimeout(() => {
            if (lastScrollOriginElement) lastScrollOriginElement.classList.remove("highlight-pulse");
        }, 2500);
    }
    hideScrollBackAssistant();
}

window.addEventListener("scroll", () => {
    // Không tự động ẩn nếu đang trong quá trình cuộn mượt lên player
    if (isSmoothScrollingToPlayer) return;
    if (!lastScrollOriginElement) return;
    const btn = document.getElementById("floating-scroll-back-btn");
    if (!btn || !btn.classList.contains("visible")) return;
    const rect = lastScrollOriginElement.getBoundingClientRect();
    // Chỉ ẩn khi người dùng đã tự cuộn màn hình xuống vùng phần tử gốc (trong phạm vi tầm nhìn)
    const windowH = window.innerHeight || document.documentElement.clientHeight;
    if (rect.top >= 60 && rect.bottom <= windowH - 60) {
        hideScrollBackAssistant();
    }
}, { passive: true });

function seekBothPlayers(seconds, autoPlay = false, originEl = null, originLabel = "") {
    const origVid = document.getElementById("result-orig-video");
    const annotVid = document.getElementById("result-annotated-video");
    const wasPlaying = (annotVid && !annotVid.paused) || (origVid && !origVid.paused);
    
    if (origVid) origVid.currentTime = seconds;
    if (annotVid) {
        annotVid.currentTime = seconds;
        if (autoPlay || wasPlaying) {
            annotVid.play().catch(() => {});
        }
    }
    
    updateChartPlayhead(seconds, currentResultDuration);

    // Khi đang bật Ghim khung hình, video đã nằm cố định ở đầu trang nên phát trực tiếp mà không giật cuộn trang
    const videoDock = document.getElementById("video-freeze-dock");
    const isFrozenActive = Boolean(freezePaneState.video && videoDock && !videoDock.closest(".hidden"));
    if (isFrozenActive) {
        hideScrollBackAssistant();
        return;
    }

    const playerSec = document.getElementById("result-annotated-video") || document.getElementById("result-orig-video");
    if (playerSec) {
        isSmoothScrollingToPlayer = true;
        playerSec.scrollIntoView({ behavior: 'smooth', block: 'center' });
        setTimeout(() => {
            isSmoothScrollingToPlayer = false;
        }, 1500);
    }

    if (originEl) {
        showScrollBackAssistant(originEl, originLabel);
    }
}

// ==============================================================================
// TIMELINE HEATMAP BAR
// ==============================================================================
function renderHeatmap(heatmapData, totalDuration) {
    const container = document.getElementById("timeline-heatmap-bar");
    const axis = document.getElementById("heatmap-time-axis");
    if (!container) return;

    container.innerHTML = "";
    if (axis) axis.innerHTML = "";

    if (!heatmapData || heatmapData.length === 0) {
        container.innerHTML = `<div class="heatmap-cell safe" style="flex:1" title="00:00 - Bình thường"></div>`;
        return;
    }

    heatmapData.forEach((slot, idx) => {
        const cell = document.createElement("div");
        cell.className = `heatmap-cell ${slot.level || 'safe'}`;
        cell.dataset.time = slot.time;
        cell.dataset.idx = idx;
        cell.title = `[${slot.time_str}] Điểm đe dọa: ${slot.score} — ${(slot.level || 'safe').toUpperCase()} — Nhấn để tua`;
        cell.onclick = () => {
            seekBothPlayers(slot.time, false, cell, `Dòng [${slot.time_str}]`);
        };
        container.appendChild(cell);
    });

    if (axis) {
        const midTime = totalDuration / 2;
        axis.innerHTML = `
            <span>00:00</span>
            <span>${formatTime(midTime)}</span>
            <span>${formatTime(totalDuration)}</span>
        `;
    }

    if (typeof renderHeatmapZTrack === "function") {
        renderHeatmapZTrack(heatmapData, totalDuration);
    }
}

function updateHeatmapPlayhead(currentTime) {
    const cells = document.querySelectorAll(".heatmap-cell");
    if (!cells || cells.length === 0) return;

    cells.forEach(cell => {
        const t = parseFloat(cell.dataset.time || 0);
        if (Math.abs(t - currentTime) <= 0.4) {
            cell.classList.add("playing");
        } else {
            cell.classList.remove("playing");
        }
    });
}

// ==============================================================================
// BEHAVIORAL SEVERITY FILTERING & TIMELINE CHAPTERS TABLE
// ==============================================================================
function getEffectiveSegmentSeverity(seg) {
    const numScore = parseFloat((seg && seg.danger_score) || 0);
    if (numScore >= 8.0 || (seg && seg.severity === "danger")) return "danger";
    if (numScore >= 4.0 || (seg && seg.severity === "warning")) return "warning";
    return "safe";
}

function renderEntityFilters(entities, result) {
    const container = document.getElementById("entity-filter-container");
    if (!container) return;

    const res = result || currentAnalysisResult || {};
    const segs = Array.isArray(res.timeline_segments)
        ? res.timeline_segments
        : (Array.isArray(currentSegments) ? currentSegments : []);

    let dangerCount = 0;
    let warnCount = 0;
    let safeCount = 0;
    segs.forEach(s => {
        const sev = getEffectiveSegmentSeverity(s);
        if (sev === "danger") dangerCount += 1;
        else if (sev === "warning") warnCount += 1;
        else safeCount += 1;
    });

    if (!["all", "danger", "warning", "safe"].includes(activeEntityFilter)) {
        activeEntityFilter = "all";
    }

    container.style.display = "flex";
    container.innerHTML = `<span class="filter-label">Lọc mức độ:</span>`;

    const filterOptions = [
        { key: "all", label: `Tất cả — ${segs.length}` },
        { key: "danger", label: `Nguy hiểm / Xô xát — ${dangerCount}` },
        { key: "warning", label: `Cảnh báo / Đối đầu — ${warnCount}` },
        { key: "safe", label: `An toàn — ${safeCount}` }
    ];

    filterOptions.forEach(opt => {
        const chip = document.createElement("button");
        chip.className = `filter-chip filter-tier-${opt.key} ${activeEntityFilter === opt.key ? 'active' : ''}`;
        if (opt.key === "all") chip.id = "filter-chip-all";
        chip.dataset.filterKey = opt.key;
        chip.textContent = opt.label;
        chip.onclick = () => filterByEntity(opt.key);
        container.appendChild(chip);
    });
}

function filterByEntity(filterKey) {
    activeEntityFilter = ["all", "danger", "warning", "safe"].includes(filterKey) ? filterKey : "all";
    const chips = document.querySelectorAll("#entity-filter-container .filter-chip");
    chips.forEach(chip => {
        if (chip.dataset.filterKey === activeEntityFilter) {
            chip.classList.add("active");
        } else {
            chip.classList.remove("active");
        }
    });

    renderTimelineSegments();
}

function renderTimelineSegments() {
    const tbody = document.getElementById("timeline-segments-tbody");
    if (!tbody) return;

    if (!currentSegments || currentSegments.length === 0) {
        tbody.innerHTML = `
            <tr class="empty-row">
                <td colspan="5" class="empty-cell">
                    <div class="empty-state-box">
                        <span class="empty-icon">${ICONS.film}</span>
                        <p class="empty-title">Chưa có phân đoạn hành vi dòng thời gian</p>
                        <span class="empty-sub">Tải video lên hoặc dán liên kết URL và nhấn Khởi động phân tích để bắt đầu xử lý.</span>
                    </div>
                </td>
            </tr>
        `;
        return;
    }

    const filtered = currentSegments.filter(seg => {
        if (!activeEntityFilter || activeEntityFilter === "all") return true;
        return getEffectiveSegmentSeverity(seg) === activeEntityFilter;
    });

    if (filtered.length === 0) {
        const tierLabelMap = {
            danger: "Nguy hiểm / Xô xát",
            warning: "Cảnh báo / Đối đầu",
            safe: "An toàn"
        };
        const activeTierName = tierLabelMap[activeEntityFilter] || activeEntityFilter;
        tbody.innerHTML = `
            <tr class="empty-row">
                <td colspan="5" class="empty-cell">
                    <div class="empty-state-box">
                        <span class="empty-icon">${ICONS.filter}</span>
                        <p class="empty-title">Không có phân đoạn ở mức độ đã chọn</p>
                        <span class="empty-sub">Video hiện tại không ghi nhận phân đoạn nào thuộc nhóm <strong>${escapeHtml(activeTierName)}</strong>. Nhấn <strong>Tất cả</strong> để xem toàn bộ dòng thời gian.</span>
                    </div>
                </td>
            </tr>
        `;
        return;
    }

    let html = "";
    filtered.forEach((seg) => {
        const isFocused = activeFocusSegment && activeFocusSegment.segment_id === seg.segment_id;
        const rowClass = isFocused ? "active-segment-row" : "";
        const numScore = parseFloat(seg.danger_score || 0);
        const isDanger = numScore >= 8.0 || seg.severity === "danger";
        const isWarn = (!isDanger && (numScore >= 4.0 || seg.severity === "warning"));
        const badgeClass = isDanger ? "badge badge-danger" : (isWarn ? "badge badge-warning" : "badge badge-safe");
        const badgeText = isDanger ? "NGUY HIỂM" : (isWarn ? "CẢNH BÁO" : "AN TOÀN");

        // Cột 3: Cơ sở đánh giá hành vi (hiển thị bằng ngôn ngữ con người dễ hiểu)
        const tb = seg.telemetry_breakdown;
        let breakdownHtml = "";
        if (tb) {
            const humanLabels = formatHumanTelemetryLabels(tb, isDanger, isWarn);
            breakdownHtml = `
                <div class="telemetry-breakdown-box">
                    <div class="tb-item" title="Nhịp độ cử động tay chân trong phân đoạn"><span class="tb-k">Nhịp cử động:</span> <strong class="tb-v">${escapeHtml(humanLabels.speedText)}</strong></div>
                    <div class="tb-item" title="Khoảng cách đứng giữa mọi người"><span class="tb-k">Khoảng cách:</span> <strong class="tb-v">${escapeHtml(humanLabels.distanceText)}</strong></div>
                    <div class="tb-item" title="Tư thế chính trong phân đoạn"><span class="tb-k">Tư thế:</span> <span class="tb-v">${escapeHtml(humanLabels.postureText)}</span></div>
                </div>
            `;
        }

        // Cột 2: Tiêu đề hành động + Đoạn văn tường thuật tự nhiên liền mạch (loại bỏ hoàn toàn 3 hộp bước AI-slop)
        const summaryText = ensureConsistentSegmentSummary(
            stripMachineTokens(seg.macro_narrative || seg.scene_summary || seg.context_description || "Mọi người sinh hoạt bình thường, không có xung đột."),
            isDanger,
            isWarn
        );
        const actionHeadline = stripMachineTokens(seg.detailed_action || getSegmentMilestoneTitle(seg) || summaryText).replace(/[\(\)]/g, "").trim();
        const narrativeProse = stripMachineTokens(
            seg.detailed_narrative ||
            seg.chronological_mechanics ||
            seg.context_description ||
            summaryText
        ).replace(/[\(\)]/g, "").trim();

        const predText = stripMachineTokens((seg.prediction_next_4s || "Duy trì trạng thái tương tác ổn định trong vài giây tới").trim()).replace(/[\(\)]/g, "").trim();
        const fullDescForModal = narrativeProse || summaryText;
        const modalActionTitle = actionHeadline || summaryText;
        const activeModelTier = seg.model_tier || ((currentAnalysisResult && currentAnalysisResult.gemini_report && currentAnalysisResult.gemini_report.model_tier)
            ? currentAnalysisResult.gemini_report.model_tier
            : "tier_1");

        const summaryEscaped = escapeJsArg(actionHeadline || summaryText);
        const snapThumb = seg.snapshot_url 
            ? `<img src="${escapeHtml(seg.snapshot_url)}" class="seg-snapshot-thumb" 
                onclick="openSnapshotModal('${escapeJsArg(seg.snapshot_url)}', '${escapeJsArg(seg.segment_id)}', '${escapeJsArg(modalActionTitle)}', '${escapeJsArg(seg.time_range)}', '${escapeJsArg(fullDescForModal)}', '${escapeJsArg(predText)}', '${escapeJsArg(activeModelTier)}')"
                title="Bấm để phóng to ảnh chụp kèm Bounding Box" />`
            : `<span class="mono text-muted">--</span>`;

        let weaponBadge = "";
        if (seg.weapon_detected) {
            weaponBadge = `<span class="badge badge-danger mono" style="margin-left: 6px; font-size: 0.78rem; background: var(--accent-crimson-bg); border: 1px solid var(--accent-crimson); color: var(--accent-crimson-text);">${ICONS.alertTriangle} ${escapeHtml(seg.weapon_detected)}</span>`;
        }

        const scoreVal = typeof seg.danger_score === 'number' ? seg.danger_score : parseFloat(seg.danger_score || 0);
        const scoreFormatted = (scoreVal || 0).toFixed(1);
        const threatPillClass = isDanger ? "threat-pill-danger" : (isWarn ? "threat-pill-warn" : "threat-pill-safe");

        html += `
            <tr class="${rowClass}" id="seg-row-${escapeHtml(seg.segment_id)}">
                <td>
                    <div class="seg-range-badge mono">${escapeHtml(seg.time_range)}</div>
                    <div class="seg-id-sub mono">${escapeHtml(formatSegmentLabel(seg.segment_id))}</div>
                </td>
                <td>
                    <div class="seg-prose-block">
                        <div class="seg-action-headline">${escapeHtml(actionHeadline)}</div>
                        <p class="seg-narrative-prose">${escapeHtml(narrativeProse)}</p>
                    </div>
                </td>
                <td>
                    <div class="threat-header-row">
                        <span class="${badgeClass}">${badgeText}</span>
                        ${weaponBadge}
                        <div class="threat-score-pill mono ${threatPillClass}">${scoreFormatted} <span class="threat-scale">/ 10</span></div>
                    </div>
                    ${breakdownHtml}
                </td>
                <td style="text-align: center;">
                    ${snapThumb}
                </td>
                <td style="text-align: right;">
                    <div class="seg-actions-group">
                        <button class="btn btn-sm btn-outline btn-detail-seg" 
                            onclick="openSegmentDetailModal('${escapeHtml(seg.segment_id)}')">
                            <svg class="ui-icon" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg> <span>Chi Tiết</span>
                        </button>
                        <button class="btn btn-sm btn-primary btn-focus-seg" 
                            onclick="focusTimelineSegment(${seg.start_sec}, ${seg.end_sec}, '${escapeHtml(seg.segment_id)}', '${summaryEscaped}', this)">
                            ${ICONS.play} <span>Xem Đoạn</span>
                        </button>
                    </div>
                </td>
            </tr>
        `;
    });

    tbody.innerHTML = html;
}

// ==============================================================================
// SEGMENT FOCUS & PLAYBACK LOOP MECHANICS
// ==============================================================================
function focusTimelineSegment(startSec, endSec, segId, summary, originBtn = null) {
    activeFocusSegment = {
        segment_id: segId,
        start_sec: parseFloat(startSec),
        end_sec: parseFloat(endSec),
        summary: summary
    };

    const banner = document.getElementById("segment-focus-banner");
    if (banner) {
        banner.classList.remove("hidden");
        safeSetText("focus-range-text", `${formatTime(startSec)} — ${formatTime(endSec)}`);
        safeSetText("focus-summary-text", summary || "Đang xem lại phân đoạn");
    }

    const rowEl = document.getElementById(`seg-row-${segId}`) || originBtn;
    seekBothPlayers(startSec, true, rowEl, segId);
    renderTimelineSegments();
}

function toggleLoopCurrentSegment() {
    isLoopingSegment = !isLoopingSegment;
    const btn = document.getElementById("btn-toggle-loop");
    if (btn) {
        btn.innerHTML = `${ICONS.repeat}<span>Lặp đoạn: ${isLoopingSegment ? "BẬT" : "TẮT"}</span>`;
        btn.className = isLoopingSegment ? "btn btn-xs btn-primary" : "btn btn-xs btn-outline";
    }
}

function clearSegmentFocus() {
    activeFocusSegment = null;
    isLoopingSegment = false;
    const banner = document.getElementById("segment-focus-banner");
    if (banner) banner.classList.add("hidden");
    const btn = document.getElementById("btn-toggle-loop");
    if (btn) {
        btn.innerHTML = `${ICONS.repeat}<span>Lặp đoạn: TẮT</span>`;
        btn.className = "btn btn-xs btn-outline";
    }
    renderTimelineSegments();
}

// Chatbot Q&A
async function sendChatMessage() {
    const input = document.getElementById("chat-question-input");
    if (!input) return;
    const question = input.value.trim();
    if (!question) return;

    const ansBox = document.getElementById("chat-answer-box");
    const ansText = document.getElementById("chat-answer-text");
    if (ansBox) ansBox.classList.remove("hidden");
    if (ansText) ansText.innerHTML = `<span class="spinner"></span> Đang truy vấn Gemini...`;

    try {
        const res = await fetch("/api/chat", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ question, job_id: currentJobId })
        });
        const data = await res.json();
        if (ansText) ansText.textContent = data.answer || "Không nhận được phản hồi từ AI.";
    } catch (e) {
        if (ansText) ansText.textContent = "Lỗi kết nối khi hỏi đáp: " + e;
    }
}

// ==============================================================================
// STEP 5: EXECUTIVE SCENE NARRATIVE & CHRONOLOGICAL EVOLUTION
// ==============================================================================
function renderExecutiveSceneNarrative(result) {
    const card = document.getElementById("executive-scene-narrative-card");
    if (!card) return;

    const gemini = (result && result.gemini_report) ? result.gemini_report : {};
    const maxScore = parseFloat((result && result.max_danger_score) || 0);
    const threatLevel = gemini.threat_level || (result ? result.overall_danger_level : "AN TOÀN") || "AN TOÀN";
    const threatBadge = document.getElementById("narrative-threat-badge");
    if (threatBadge) {
        const isGeminiSafe = (
            gemini.threat_level === "AN TOÀN" ||
            gemini.threat_level === "SAFE" ||
            gemini.is_safe_environment === true ||
            (result && (result.overall_danger_level === "AN TOAN" || result.overall_danger_level === "AN TOÀN"))
        );

        if (!isGeminiSafe && (threatLevel.includes("NGUY") || threatLevel.includes("DANGER") || maxScore >= 8.0)) {
            threatBadge.className = "badge badge-danger mono";
            threatBadge.style.color = "";
            threatBadge.textContent = "NGUY HIỂM / KHẨN CẤP";
        } else if (!isGeminiSafe && (threatLevel.includes("CANH") || threatLevel.includes("WARNING") || threatLevel.includes("CẢNH") || maxScore >= 4.0)) {
            threatBadge.className = "badge badge-warning mono";
            threatBadge.style.color = "";
            threatBadge.textContent = "CẢNH BÁO";
        } else {
            threatBadge.className = "badge badge-safe mono";
            threatBadge.style.color = "";
            threatBadge.textContent = "AN TOÀN";
        }
    }

    // 1. Scene Context
    const actualCountRaw = parseInt((result && result.actual_person_count) || gemini.actual_person_count || 0, 10);
    const fallbackPersonCount = actualCountRaw > 0
        ? actualCountRaw
        : ((result && Array.isArray(result.entities_detected) && result.entities_detected.length > 0) ? result.entities_detected.length : 1);
    const sceneContext = stripMachineTokens(
        gemini.scene_context ||
        `Khu vực ghi nhận ${fallbackPersonCount} chủ thể hiện diện với trạng thái vận động ổn định trong không gian.`
    );
    safeSetText("narrative-scene-context", sceneContext);

    // Behavioral Mechanics Cards (100% ID-Free Action Mechanics Summary)
    const actorsContainer = document.getElementById("narrative-actors-pills");
    if (actorsContainer) {
        actorsContainer.innerHTML = "";
        const overallSevKey = maxScore >= 8.0 || threatLevel.includes("NGUY") || threatLevel.includes("DANGER")
            ? "danger"
            : ((maxScore >= 4.0 || threatLevel.includes("CẢNH") || threatLevel.includes("CANH") || threatLevel.includes("WARN")) ? "warning" : "safe");

        let mechanicsCards = Array.isArray(gemini.behavioral_mechanics_cards)
            ? gemini.behavioral_mechanics_cards.slice(0, 3)
            : [];

        if (mechanicsCards.length === 0) {
            const segList = Array.isArray(result && result.timeline_segments) ? result.timeline_segments : [];
            const peakSeg = segList.reduce((best, cur) => {
                const curS = parseFloat((cur && cur.danger_score) || 0);
                const bestS = parseFloat((best && best.danger_score) || -1);
                return curS > bestS ? cur : best;
            }, null);

            if (peakSeg) {
                mechanicsCards.push({
                    phase_label: `TIÊU ĐIỂM ĐỘNG TÁC · ${peakSeg.time_range || "00:00"}`,
                    risk_tag: overallSevKey === "danger" ? "NGUY HIỂM" : (overallSevKey === "warning" ? "CẢNH BÁO" : "AN TOÀN"),
                    mechanics_summary: peakSeg.chronological_mechanics || peakSeg.detailed_action || peakSeg.scene_summary || "Ghi nhận trạng thái vận động ổn định trong phân đoạn tiêu điểm."
                });
                mechanicsCards.push({
                    phase_label: "ĐÁNH GIÁ TÁC ĐỘNG KHÔNG GIAN",
                    risk_tag: overallSevKey === "danger" ? "NGUY HIỂM" : (overallSevKey === "warning" ? "CẢNH BÁO" : "AN TOÀN"),
                    mechanics_summary: peakSeg.impact_assessment || gemini.detailed_diagnosis || "Không phát sinh lực va chạm bất thường giữa các hướng chuyển động trong khung hình."
                });
            } else {
                mechanicsCards.push({
                    phase_label: "CƠ CHẾ CHUYỂN ĐỘNG TOÀN CẢNH",
                    risk_tag: overallSevKey === "danger" ? "NGUY HIỂM" : (overallSevKey === "warning" ? "CẢNH BÁO" : "AN TOÀN"),
                    mechanics_summary: gemini.detailed_diagnosis || "Toàn bộ nhịp độ vận động và khoảng cách tương tác trong video duy trì ở ngưỡng ổn định."
                });
            }
        }

        mechanicsCards.forEach((mc) => {
            const rawTone = String(mc.tone || "").toLowerCase();
            const rTag = String(mc.tag || mc.risk_tag || "").toUpperCase();
            let cardSev = overallSevKey;
            if (rawTone === "danger" || rTag.includes("NGUY") || rTag.includes("DANGER")) cardSev = "danger";
            else if (rawTone === "warning" || rTag.includes("CẢNH") || rTag.includes("CANH") || rTag.includes("WARN")) cardSev = "warning";
            else if (rawTone === "safe" || rTag.includes("AN TOÀN") || rTag.includes("AN TOAN") || rTag.includes("SAFE")) cardSev = "safe";

            const toneClass = cardSev === "danger"
                ? "actor-tone-danger"
                : (cardSev === "warning" ? "actor-tone-warning" : "actor-tone-safe");
            const rawBadgeText = stripMachineTokens(mc.tag || mc.risk_tag || "").replace(/[\(\)]/g, "").trim();
            const badgeLabel = rawBadgeText || (cardSev === "danger" ? "Nguy hiểm" : (cardSev === "warning" ? "Cảnh báo" : "An toàn"));
            const phaseTitle = stripMachineTokens(mc.title || mc.phase_label || "CƠ CHẾ HÀNH VI").replace(/[\(\)]/g, "").trim();
            const bodySummary = stripMachineTokens(mc.body || mc.mechanics_summary || "Duy trì vận động ổn định trong không gian.").replace(/[\(\)]/g, "").trim();

            const cardEl = document.createElement("div");
            cardEl.className = `actor-chip-card ${toneClass}`;
            cardEl.style.width = "100%";
            cardEl.innerHTML = `
                <div class="actor-chip-header">
                    <div class="actor-chip-identity">
                        <span class="actor-chip-id ${toneClass}">${escapeHtml(phaseTitle)}</span>
                    </div>
                    <span class="actor-chip-anchor-badge">${escapeHtml(badgeLabel)}</span>
                </div>
                <div class="actor-chip-body">
                    ${escapeHtml(bodySummary)}
                </div>
            `;
            actorsContainer.appendChild(cardEl);
        });
    }

    // 2. Chronological Evolution
    const chronoContainer = document.getElementById("narrative-chronology-flow");
    if (chronoContainer) {
        chronoContainer.innerHTML = "";
        let chronoText = stripMachineTokens(gemini.chronological_evolution || "");
        
        let steps = [];
        if (chronoText.includes("Giai đoạn")) {
            const p1 = chronoText.match(/Giai đoạn (?:khởi )?đầu:?\s*([^.]+)/i);
            const p2 = chronoText.match(/Giai đoạn giữa:?\s*([^.]+)/i);
            const p3 = chronoText.match(/Giai đoạn kết(?: thúc)?:?\s*([^.]+)/i);
            steps = [
                { tag: "01. Khởi đầu", text: p1 ? p1[1].trim() + "." : "Bắt đầu quan sát: các đối tượng bước vào vị trí và phân vai." },
                { tag: "02. Diễn biến chính", text: p2 ? p2[1].trim() + "." : "Diễn biến chính: duy trì tương tác sinh hoạt nhịp nhàng, không có xung đột." },
                { tag: "03. Kết thúc", text: p3 ? p3[1].trim() + "." : "Kết thúc phân cảnh: toàn bộ đối tượng giữ vững thăng bằng và an toàn." }
            ];
        } else if (/(?:^|\n)\s*1[\s.:\-)—].+(?:\n|\s)2[\s.:\-)—]/s.test(chronoText)) {
            // Có từ 2 bước đánh số trở lên: phân tách theo các mốc
            const parts = chronoText.split(/(?:^|\n)\s*(?=[0-9]+[\s.:\-)—])/).filter(p => p && p.trim());
            parts.forEach((p, idx) => {
                const cleanP = p.replace(/^[0-9]+[\s.:\-)—]+/, '').trim();
                const tags = ["01. Khởi đầu", "02. Diễn biến chính", "03. Kết thúc"];
                const tag = idx < tags.length ? tags[idx] : `0${idx + 1}. Tiếp diễn`;
                steps.push({ tag: tag, text: cleanP });
            });
        } else if (chronoText) {
            // Chỉ có 1 phân đoạn: gọt sạch số 1 đơn độc nếu có ở đầu
            let cleanChrono = chronoText.replace(/^[0-9]+[\s.:\-)—]+/, '').trim();
            steps = [
                { tag: "Diễn biến toàn cảnh", text: cleanChrono }
            ];
        } else {
            steps = [
                { tag: "01. Khởi đầu", text: "Các đối tượng xuất hiện ổn định trong khung hình và thiết lập vị trí tương tác." },
                { tag: "02. Diễn biến chính", text: "Các cử chỉ vận động diễn ra điều độ, không có gia tốc va chạm hoặc té ngã." },
                { tag: "03. Kết thúc", text: "Trạng thái các thành viên ổn định và giữ vững thăng bằng hoàn toàn." }
            ];
        }

        steps.forEach(st => {
            const item = document.createElement("div");
            item.className = "chronology-step-item";
            item.innerHTML = `
                <span class="chronology-step-tag">${escapeHtml(st.tag)}</span>
                <span class="chronology-step-text">${escapeHtml(st.text)}</span>
            `;
            chronoContainer.appendChild(item);
        });
    }

    // 3. Conclusion & Recommendation
    const conclusionText = stripMachineTokens(
        gemini.overall_conclusion || gemini.detailed_diagnosis ||
        "Toàn bộ chuỗi vận động và hoạt động của các chủ thể diễn ra an toàn, không phát hiện nguy cơ bất thường."
    );
    safeSetText("narrative-overall-conclusion", conclusionText);

    const recText = stripMachineTokens(gemini.recommended_action || "Duy trì giám sát tự động theo chu kỳ.");
    safeSetText("narrative-recommendation-text", recText);
}

// ==============================================================================
// STEP 6: BEHAVIOR & RISK ANALYTICS DASHBOARD (NATIVE SVG)
// ==============================================================================
function renderBehaviorAnalytics(analytics, duration) {
    if (!analytics) {
        analytics = {
            risk_breakdown: { safe_pct: 95.0, warning_pct: 5.0, danger_pct: 0.0, dominant_risk: "safe" },
            posture_distribution: { upright_pct: 75.0, bent_pct: 20.0, slouched_pct: 5.0 },
            risk_curve: currentHeatmapData || [],
            ergonomic_score: 92,
            continuous_sitting_sec: 0,
            ergonomic_advice: "Tư thế vận động bình thường, cơ thể giữ thăng bằng ổn định."
        };
    }

    duration = duration || (currentVideoData ? currentVideoData.duration : 30.0);
    const m = Math.floor(duration / 60);
    const s = Math.floor(duration % 60);
    safeSetText("analytics-duration-badge", `Thời lượng: ${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`);

    // 1. Donut 1: 3 Cấp Độ Nguy Hiểm
    const rb = analytics.risk_breakdown || {};
    const safeP = rb.safe_pct !== undefined ? rb.safe_pct : 95;
    const warnP = rb.warning_pct !== undefined ? rb.warning_pct : 5;
    const dangP = rb.danger_pct !== undefined ? rb.danger_pct : 0;

    safeSetText("legend-safe-val", `${safeP}%`);
    safeSetText("legend-warn-val", `${warnP}%`);
    safeSetText("legend-danger-val", `${dangP}%`);

    drawSvgDonut("svg-donut-risk", [
        { pct: safeP, color: "var(--accent-emerald)" },
        { pct: warnP, color: "var(--accent-amber)" },
        { pct: dangP, color: "var(--accent-crimson)" }
    ], rb.dominant_risk === "danger" ? "NGUY HIỂM" : (rb.dominant_risk === "warning" ? "CẢNH BÁO" : "AN TOÀN"));

    // 2. Donut 2: Phân Bổ Cột Sống (nếu có trong DOM)
    if (document.getElementById("svg-donut-posture")) {
        const pd = analytics.posture_distribution || {};
        const upP = pd.upright_pct !== undefined ? pd.upright_pct : 75;
        const bentP = pd.bent_pct !== undefined ? pd.bent_pct : 20;
        const slP = pd.slouched_pct !== undefined ? pd.slouched_pct : 5;

        safeSetText("legend-upright-val", `${upP}%`);
        safeSetText("legend-bent-val", `${bentP}%`);
        safeSetText("legend-slouched-val", `${slP}%`);

        drawSvgDonut("svg-donut-posture", [
            { pct: upP, color: "var(--accent-cyan)" },
            { pct: bentP, color: "var(--accent-primary)" },
            { pct: slP, color: "var(--indigo-11)" }
        ], "GÓC CỘT SỐNG");
    }

    // 3. Area Chart: Đường Cong Cường Độ Rủi Ro
    const riskCurve = analytics.risk_curve || currentHeatmapData || [];
    drawSvgRiskCurve("svg-risk-curve", riskCurve, duration);

    // 4. Multi-Track Actor Timeline (Băng Chuyền Hành Vi Đa Thực Thể)
    const actorTracks = analytics.actor_timeline_tracks || (currentVideoData ? currentVideoData.actor_timeline_tracks : null);
    drawMultiTrackActorTimeline(actorTracks, duration);

    // 5. Ergonomic Scorecard (nếu có trong DOM)
    const scoreCircle = document.getElementById("ergo-score-circle");
    if (scoreCircle) {
        const score = Math.round(analytics.ergonomic_score !== undefined ? analytics.ergonomic_score : 90);
        safeSetText("ergo-score-num", score);
        const scoreOuter = scoreCircle.parentElement;
        if (scoreOuter) {
            const deg = Math.round((score / 100) * 360);
            const col = score >= 80 ? "var(--accent-emerald)" : (score >= 60 ? "var(--accent-amber)" : "var(--accent-crimson)");
            const colText = score >= 80 ? "var(--accent-emerald-text)" : (score >= 60 ? "var(--accent-amber-text)" : "var(--accent-crimson-text)");
            scoreOuter.style.background = `conic-gradient(${col} 0deg ${deg}deg, var(--border-subtle) ${deg}deg 360deg)`;
            scoreOuter.style.boxShadow = "none";
            const numEl = document.getElementById("ergo-score-num");
            if (numEl) numEl.style.color = colText;
        }

        const sitSec = analytics.continuous_sitting_sec || 0;
        const sitM = Math.floor(sitSec / 60);
        const sitS = Math.floor(sitSec % 60);
        safeSetText("ergo-sitting-time", `${String(sitM).padStart(2, '0')}:${String(sitS).padStart(2, '0')}`);

        const healthBadge = document.getElementById("ergo-health-badge");
        if (healthBadge) {
            if (score >= 82) {
                healthBadge.className = "badge badge-safe";
                healthBadge.style.color = "";
                healthBadge.textContent = "Tối ưu";
            } else if (score >= 65) {
                healthBadge.className = "badge badge-warning";
                healthBadge.style.color = "";
                healthBadge.textContent = "Cần điều chỉnh";
            } else {
                healthBadge.className = "badge badge-danger";
                healthBadge.style.color = "";
                healthBadge.textContent = "Cảnh báo";
            }
        }
        safeSetText("ergo-advice-text", analytics.ergonomic_advice || "Tư thế vận động bình thường, cơ thể giữ thăng bằng ổn định.");
    }
}

function drawSvgDonut(svgId, segments, centerText) {
    const svg = document.getElementById(svgId);
    if (!svg) return;

    const r = 70;
    const cx = 100;
    const cy = 100;
    const circumference = 2 * Math.PI * r;

    let accumulatedOffset = 0;
    let pathsHtml = "";

    segments.forEach((seg) => {
        const len = (Math.max(0, seg.pct) / 100) * circumference;
        if (len > 0) {
            pathsHtml += `
                <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${seg.color}"
                    stroke-width="20"
                    stroke-dasharray="${len} ${circumference - len}"
                    stroke-dashoffset="${-accumulatedOffset}"
                    stroke-linecap="${segments.length === 1 ? 'round' : 'butt'}"
                    style="transition: stroke-dasharray 0.6s ease;"
                />
            `;
            accumulatedOffset += len;
        }
    });

    if (accumulatedOffset === 0) {
        pathsHtml = `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="var(--border-subtle)" stroke-width="20"/>`;
    }

    // Inner text rotated back
    const textHtml = `
        <g transform="rotate(90 100 100)">
            <text x="100" y="96" text-anchor="middle" font-size="11" font-weight="700" fill="var(--text-primary)" font-family="'Be Vietnam Pro', sans-serif">${escapeHtml(centerText)}</text>
            <text x="100" y="112" text-anchor="middle" font-size="9" fill="var(--text-tertiary)" font-family="'Be Vietnam Pro', sans-serif">100% QUY MÔ</text>
        </g>
    `;

    svg.innerHTML = pathsHtml + textHtml;
}

function drawSvgRiskCurve(svgId, curveData, duration) {
    const svg = document.getElementById(svgId);
    const wrapper = document.getElementById("risk-curve-chart-wrapper");
    if (!svg || !wrapper) return;

    const W = 900;
    const H = 220;
    const padTop = 20;
    const padBottom = 30;
    const padLeft = 85;
    const padRight = 20;

    const plotW = W - padLeft - padRight;
    const plotH = H - padTop - padBottom;
    const maxScore = 10.0;

    duration = Math.max(1.0, duration || 30.0);

    let points = curveData;
    if (!points || points.length === 0) {
        points = [
            { time: 0, score: 0.5 },
            { time: duration, score: 0.5 }
        ];
    }

    const coords = points.map(pt => {
        const t = Math.min(duration, Math.max(0, pt.time));
        const s = Math.min(maxScore, Math.max(0, pt.score));
        const x = padLeft + (t / duration) * plotW;
        const y = padTop + (1.0 - (s / maxScore)) * plotH;
        return { x, y, time: t, score: s };
    });

    const dangerY = padTop + (1.0 - (8.0 / maxScore)) * plotH;
    const warnY = padTop + (1.0 - (4.0 / maxScore)) * plotH;

    let pathD = `M ${coords[0].x},${coords[0].y}`;
    for (let i = 1; i < coords.length; i++) {
        pathD += ` L ${coords[i].x},${coords[i].y}`;
    }
    const areaD = `${pathD} L ${coords[coords.length - 1].x},${padTop + plotH} L ${coords[0].x},${padTop + plotH} Z`;

    let timeMarks = "";
    const stepSec = duration <= 20 ? 5 : (duration <= 60 ? 10 : 20);
    for (let sec = 0; sec <= duration; sec += stepSec) {
        const x = padLeft + (sec / duration) * plotW;
        const mm = Math.floor(sec / 60);
        const ss = Math.floor(sec % 60);
        const tStr = `${String(mm).padStart(2, '0')}:${String(ss).padStart(2, '0')}`;
        timeMarks += `
            <line x1="${x}" y1="${padTop + plotH}" x2="${x}" y2="${padTop + plotH + 5}" stroke="var(--border-subtle)" stroke-width="1"/>
            <text x="${x}" y="${padTop + plotH + 18}" text-anchor="middle" font-size="10" font-family="'Be Vietnam Pro', sans-serif" fill="var(--text-tertiary)">${tStr}</text>
        `;
    }

    svg.innerHTML = `
        <defs>
            <linearGradient id="riskAreaGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="var(--accent-crimson)" stop-opacity="0.35"/>
                <stop offset="50%" stop-color="var(--accent-amber)" stop-opacity="0.20"/>
                <stop offset="100%" stop-color="var(--accent-emerald)" stop-opacity="0.05"/>
            </linearGradient>
        </defs>

        <!-- Grid Lines -->
        <line x1="${padLeft}" y1="${padTop}" x2="${W - padRight}" y2="${padTop}" stroke="var(--border-subtle)" stroke-width="0.8" stroke-dasharray="3 3"/>
        <line x1="${padLeft}" y1="${dangerY}" x2="${W - padRight}" y2="${dangerY}" stroke="var(--accent-crimson)" stroke-width="1.2" stroke-dasharray="4 4"/>
        <line x1="${padLeft}" y1="${warnY}" x2="${W - padRight}" y2="${warnY}" stroke="var(--accent-amber)" stroke-width="0.8" stroke-dasharray="3 3"/>
        <line x1="${padLeft}" y1="${padTop + plotH}" x2="${W - padRight}" y2="${padTop + plotH}" stroke="var(--border-color)" stroke-width="1.2"/>

        <!-- Y Axis Labels -->
        <text x="${padLeft - 8}" y="${dangerY + 3}" text-anchor="end" font-size="9" font-family="'Be Vietnam Pro', sans-serif" fill="var(--accent-crimson-text)">8 — Nguy hiểm</text>
        <text x="${padLeft - 8}" y="${warnY + 3}" text-anchor="end" font-size="9" font-family="'Be Vietnam Pro', sans-serif" fill="var(--accent-amber-text)">4 — Cảnh báo</text>
        <text x="${padLeft - 8}" y="${padTop + plotH + 3}" text-anchor="end" font-size="9" font-family="'Be Vietnam Pro', sans-serif" fill="var(--text-tertiary)">0 — An toàn</text>

        <!-- Time Axis Marks -->
        ${timeMarks}

        <!-- Filled Area -->
        <path d="${areaD}" fill="url(#riskAreaGrad)"/>

        <!-- Stroke Line -->
        <path d="${pathD}" fill="none" stroke="var(--accent-primary)" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>

        <!-- Data Circles -->
        ${coords.map(c => `
            <circle cx="${c.x}" cy="${c.y}" r="${c.score >= 8.0 ? '4.5' : '3'}"
                fill="${c.score >= 8.0 ? 'var(--accent-crimson)' : (c.score >= 4.0 ? 'var(--accent-amber)' : 'var(--accent-primary)')}"
                stroke="var(--bg-surface)" stroke-width="1.5"
            />
        `).join('')}
    `;

    // Interactive Click-to-Seek & Hover Tooltip
    const tooltip = document.getElementById("chart-tooltip");
    
    wrapper.onclick = (e) => {
        const rect = wrapper.getBoundingClientRect();
        const svgX = ((e.clientX - rect.left) / rect.width) * W;
        const plotX = Math.max(0, Math.min(plotW, svgX - padLeft));
        const seekSec = (plotX / plotW) * duration;
        seekBothPlayers(seekSec, false, wrapper, `Đồ thị [${formatTime(seekSec)}]`);
    };

    wrapper.onmousemove = (e) => {
        if (!tooltip) return;
        const rect = wrapper.getBoundingClientRect();
        const svgX = ((e.clientX - rect.left) / rect.width) * W;
        const plotX = Math.max(0, Math.min(plotW, svgX - padLeft));
        const hoverSec = (plotX / plotW) * duration;
        const mm = Math.floor(hoverSec / 60);
        const ss = Math.floor(hoverSec % 60);
        const tStr = `${String(mm).padStart(2, '0')}:${String(ss).padStart(2, '0')}`;

        let nearestScore = 0.0;
        let minDiff = 99999;
        points.forEach(p => {
            const diff = Math.abs(p.time - hoverSec);
            if (diff < minDiff) {
                minDiff = diff;
                nearestScore = p.score;
            }
        });

        const scoreCol = nearestScore >= 8 ? 'var(--accent-crimson-text)' : (nearestScore >= 4 ? 'var(--accent-amber-text)' : 'var(--accent-emerald-text)');
        tooltip.innerHTML = `${ICONS.clock} <span class="mono">${tStr}</span> | Nguy cơ: <strong class="mono" style="color: ${scoreCol}">${nearestScore.toFixed(1)}/10</strong>`;
        tooltip.style.left = `${Math.min(rect.width - 150, Math.max(10, e.clientX - rect.left - 60))}px`;
        tooltip.classList.remove("hidden");
    };

    wrapper.onmouseleave = () => {
        if (tooltip) tooltip.classList.add("hidden");
    };
}

function updateChartPlayhead(currentSec, totalDuration) {
    const playhead = document.getElementById("chart-playhead");
    if (!playhead || !totalDuration) return;
    const W = 900;
    const padLeft = 85;
    const plotW = 900 - 85 - 20; // 795
    const ratio = Math.max(0, Math.min(1, currentSec / totalDuration));
    const pct = ((padLeft + ratio * plotW) / W) * 100;
    playhead.style.left = `${pct}%`;
    playhead.classList.remove("hidden");
}

function getSegmentMilestoneTitle(seg) {
    if (!seg) return "Vận động tự nhiên";
    // 1. Direct explicit milestone field if provided by Gemini
    if (seg.event_milestone && typeof seg.event_milestone === "string" && seg.event_milestone.trim()) {
        return seg.event_milestone.trim();
    }
    // 2. Short detailed action
    if (seg.detailed_action && typeof seg.detailed_action === "string" && seg.detailed_action.trim()) {
        const act = seg.detailed_action.trim();
        if (act.length <= 40) return act;
    }
    // 3. Short macro narrative if suitable
    if (seg.macro_narrative && typeof seg.macro_narrative === "string") {
        const macro = seg.macro_narrative.trim();
        if (macro.length > 0 && macro.length <= 35 && !macro.includes(".")) {
            return macro;
        }
    }
    // 4. Infer logically from combined context keywords and severity
    const entList = Array.isArray(seg.entities) ? seg.entities.filter(Boolean) : [];
    const combinedText = [
        seg.scene_summary || "",
        seg.context_description || "",
        seg.detailed_narrative || "",
        entList.map(e => `${(e && e.action) || ''} ${(e && e.role) || ''}`).join(" ")
    ].join(" ").toLowerCase();

    if (combinedText.includes("can ngăn") || combinedText.includes("hạ nhiệt") || combinedText.includes("vãn hồi") || combinedText.includes("giải hòa") || combinedText.includes("can thiệp")) {
        return "Can ngăn / Giải hòa";
    }
    if (seg.severity === "danger" || combinedText.includes("xô xát") || combinedText.includes("tấn công") || combinedText.includes("đấm") || combinedText.includes("đá") || combinedText.includes("xung đột thể xác") || combinedText.includes("xung đột")) {
        return "Xô xát thể xác";
    }
    if (seg.severity === "warning" || combinedText.includes("tiếp cận") || combinedText.includes("đối đầu") || combinedText.includes("gây hấn") || combinedText.includes("tranh cãi") || combinedText.includes("thủ thế")) {
        return "Tiếp cận đối đầu";
    }
    if (combinedText.includes("ăn") || combinedText.includes("bàn ăn") || combinedText.includes("gia đình") || combinedText.includes("trò chuyện") || combinedText.includes("cơm")) {
        return "Sinh hoạt gia đình";
    }
    
    // 5. Extract first clause from detailed action, macro narrative, or scene summary
    const candidateStr = seg.detailed_action || seg.macro_narrative || seg.scene_summary || "";
    if (candidateStr && typeof candidateStr === "string" && candidateStr.trim()) {
        let firstClause = candidateStr.trim().split(/[.\n;]/)[0].trim();
        if (firstClause.length > 40) firstClause = firstClause.substring(0, 37) + "...";
        if (firstClause) return firstClause;
    }
    return "Vận động tự nhiên";
}

function updateEventFlowPlayhead(curT) {
    if (!currentSegments || currentSegments.length === 0) return;
    currentSegments.forEach(seg => {
        const isActive = curT >= seg.start_sec && curT < seg.end_sec;
        const eventEl = document.getElementById(`event-pill-${seg.segment_id}`);
        const riskEl = document.getElementById(`risk-pill-${seg.segment_id}`);
        if (eventEl) {
            if (isActive) eventEl.classList.add("active-pill");
            else eventEl.classList.remove("active-pill");
        }
        if (riskEl) {
            if (isActive) riskEl.classList.add("active-pill");
            else riskEl.classList.remove("active-pill");
        }
    });
}

function showEventFlowTooltip(e, segIndex) {
    const tooltip = document.getElementById("event-flow-tooltip");
    if (!tooltip || !currentSegments || !currentSegments[segIndex]) return;
    const seg = currentSegments[segIndex];
    const milestone = getSegmentMilestoneTitle(seg);
    const timeStr = `[${formatTime(seg.start_sec)} ➔ ${formatTime(seg.end_sec)}]`;
    const score = (typeof seg.danger_score === 'number' ? seg.danger_score : 0).toFixed(1);
    const numScore = parseFloat(seg.danger_score || 0);
    const isDanger = numScore >= 8.0 || seg.severity === 'danger';
    const isWarn = (!isDanger && (numScore >= 4.0 || seg.severity === 'warning'));
    const sevLabel = isDanger ? 'Nguy hiểm' : (isWarn ? 'Cần chú ý' : 'An toàn');
    
    const verdictLine = stripMachineTokens(seg.behavior_verdict || seg.macro_narrative || seg.scene_summary || seg.context_description || 'Phân đoạn ghi nhận vận động ổn định.').replace(/[\(\)]/g, '').trim();
    const mechanicsLine = stripMachineTokens(seg.chronological_mechanics || seg.detailed_narrative || '').replace(/[\(\)]/g, '').trim();
    const nextPredLine = stripMachineTokens(seg.prediction_next_4s || 'Tiếp tục theo dõi xu hướng chuyển động ở các giây tiếp theo.').replace(/[\(\)]/g, '').trim();

    tooltip.innerHTML = `
        <div style="font-weight: 700; font-size: 11.5px; margin-bottom: 4px; color: var(--text-primary);">
            ${escapeHtml(formatSegmentLabel(seg.segment_id))} &bull; ${escapeHtml(timeStr)}
        </div>
        <div style="font-size: 12px; color: var(--accent-blue-text); font-weight: 700; margin-bottom: 6px;">
            Cơ chế hành vi: ${escapeHtml(stripMachineTokens(seg.detailed_action || milestone).replace(/[\(\)]/g, '').trim())}
        </div>
        <div style="font-size: 11px; margin-bottom: 6px; color: var(--text-secondary); line-height: 1.4;">
            ${escapeHtml(verdictLine)}
        </div>
        ${mechanicsLine ? `<div style="font-size: 10.8px; margin-bottom: 6px; color: var(--text-secondary); line-height: 1.38;">${escapeHtml(mechanicsLine)}</div>` : ''}
        <div style="font-size: 11px; margin-bottom: 6px; color: var(--text-muted);">
            Cấp độ rủi ro: <strong style="color: ${isDanger ? 'var(--accent-crimson-text)' : (isWarn ? 'var(--accent-amber-text)' : 'var(--accent-emerald-text)')};">${sevLabel} &middot; ${score}/10</strong>
        </div>
        <div style="font-size: 10.5px; color: var(--text-tertiary); border-top: 1px solid var(--border-subtle); padding-top: 5px;">
            <strong>Dự báo tiếp theo:</strong> ${escapeHtml(nextPredLine)}
        </div>
    `;

    tooltip.classList.remove("hidden");
    const rect = e.currentTarget.getBoundingClientRect();
    const container = document.getElementById("actor-tracks-box");
    const containerRect = container ? container.getBoundingClientRect() : { left: 0, top: 0 };
    
    const left = rect.left - containerRect.left + (rect.width / 2) - 130;
    const top = rect.top - containerRect.top - 120;
    tooltip.style.left = `${Math.max(10, left)}px`;
    tooltip.style.top = `${Math.max(10, top)}px`;
}

function hideEventFlowTooltip() {
    const tooltip = document.getElementById("event-flow-tooltip");
    if (tooltip) tooltip.classList.add("hidden");
}

function drawEventCentricFlowStreams(segments, duration) {
    const container = document.getElementById("multi-track-actor-timeline");
    if (!container) return;
    duration = Math.max(1.0, duration || (currentResultDuration || 30.0));

    let segs = segments;
    if (!segs || segs.length === 0) {
        segs = currentSegments || [];
    }

    if (segs.length === 0) {
        container.innerHTML = `
            <div class="empty-state-box empty-state-compact">
                <span class="empty-icon"><svg class="ui-icon empty-svg" width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg></span>
                <p class="empty-title">Chưa có dữ liệu dòng diễn biến sự kiện</p>
                <span class="empty-sub">Dòng diễn biến tương tác và phổ màu cảnh báo an ninh toàn cảnh sẽ hiển thị trực quan sau khi hoàn tất phân tích video.</span>
            </div>
        `;
        return;
    }

    // Arrow icon SVG helper
    const arrowSvg = `<div class="stream-flow-arrow"><svg class="ui-icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg></div>`;

    // 1. Mạch Diễn Biến Tương Tác (Interaction & Event Narrative Stream)
    let narrativePillsHtml = "";
    segs.forEach((seg, idx) => {
        if (idx > 0) narrativePillsHtml += arrowSvg;
        const milestone = getSegmentMilestoneTitle(seg);
        const startSec = Math.max(0, seg.start_sec);
        const endSec = Math.min(duration, seg.end_sec);
        const segCode = seg.segment_id || `SEG-${String(idx + 1).padStart(2, '0')}`;
        const timeRangeStr = `[${formatTime(startSec)} ➔ ${formatTime(endSec)}]`;
        const titleTooltip = `Mốc ${timeRangeStr}: ${milestone}. Nhấp chuột để tua video đến phân đoạn này.`;

        narrativePillsHtml += `
            <div class="event-stream-pill event-narrative-pill"
                 id="event-pill-${escapeHtml(seg.segment_id)}"
                 title="${escapeHtml(titleTooltip)}"
                 onmouseenter="showEventFlowTooltip(event, ${idx})"
                 onmouseleave="hideEventFlowTooltip()"
                 onclick="seekBothPlayers(${startSec}, false, this, 'Mốc [${formatTime(startSec)} - ${formatTime(endSec)}]')">
                <div class="pill-top-row">
                    <span class="pill-time mono">${timeRangeStr}</span>
                    <span class="pill-seg-code mono">${escapeHtml(segCode)}</span>
                </div>
                <div class="pill-title-text">${escapeHtml(milestone)}</div>
            </div>
        `;
    });

    // 2. Mạch Cảnh Báo An Ninh (Threat & Risk Level Stream)
    let threatPillsHtml = "";
    segs.forEach((seg, idx) => {
        if (idx > 0) threatPillsHtml += arrowSvg;
        const startSec = Math.max(0, seg.start_sec);
        const endSec = Math.min(duration, seg.end_sec);
        const timeRangeStr = `[${formatTime(startSec)} ➔ ${formatTime(endSec)}]`;
        const score = (typeof seg.danger_score === 'number' ? seg.danger_score : 0).toFixed(1);
        const numScore = parseFloat(seg.danger_score || 0);
        const isDanger = numScore >= 8.0 || seg.severity === "danger";
        const isWarn = (!isDanger && (numScore >= 4.0 || seg.severity === "warning"));
        
        let riskClass = isDanger ? "risk-danger" : (isWarn ? "risk-warn" : "risk-safe");
        let riskBadgeText = isDanger ? "NGUY HIỂM" : (isWarn ? "CẦN CHÚ Ý" : "AN TOÀN");

        const tb = seg.telemetry_breakdown || {};
        const humanLabels = formatHumanTelemetryLabels(tb, isDanger, isWarn);
        const riskTooltip = `${timeRangeStr} ${riskBadgeText} (${score}/10). Cử động: ${humanLabels.speedText}, Khoảng cách: ${humanLabels.distanceText}. Nhấp để tua video.`;

        threatPillsHtml += `
            <div class="event-stream-pill threat-risk-pill ${riskClass}"
                 id="risk-pill-${escapeHtml(seg.segment_id)}"
                 title="${escapeHtml(riskTooltip)}"
                 onmouseenter="showEventFlowTooltip(event, ${idx})"
                 onmouseleave="hideEventFlowTooltip()"
                 onclick="seekBothPlayers(${startSec}, false, this, 'Mốc [${formatTime(startSec)} - ${formatTime(endSec)}]')">
                <div class="pill-top-row">
                    <span class="pill-time mono">${timeRangeStr}</span>
                    <span class="pill-risk-badge font-mono">${riskBadgeText} (${score}/10)</span>
                </div>
                <div class="pill-metrics-row">
                    <span>${escapeHtml(humanLabels.speedText)}</span>
                    <span class="pill-metric-sep">·</span>
                    <span>${escapeHtml(humanLabels.distanceText)}</span>
                </div>
            </div>
        `;
    });

    // Time Axis Ticks along bottom
    let axisTicksHtml = "";
    const stepSec = duration <= 20 ? 5 : (duration <= 60 ? 10 : 20);
    for (let sec = 0; sec <= duration; sec += stepSec) {
        axisTicksHtml += `<span style="margin-right: 18px;">${formatTime(sec)}</span>`;
    }

    const html = `
        <!-- Mạch 1: Diễn Biến Tương Tác -->
        <div class="stream-track-group">
            <div class="stream-track-header">
                <span class="stream-label">
                    <svg class="ui-icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>
                    Mạch Diễn Biến Tương Tác
                </span>
                <span class="stream-sublabel">Trình tự mốc sự kiện chủ đạo qua thời gian thực</span>
            </div>
            <div class="stream-flow-track" id="narrative-flow-track">
                ${narrativePillsHtml}
            </div>
        </div>

        <!-- Mạch 2: Cảnh Báo An Ninh -->
        <div class="stream-track-group">
            <div class="stream-track-header">
                <span class="stream-label">
                    <svg class="ui-icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
                    Mạch Cảnh Báo An Ninh
                </span>
                <span class="stream-sublabel">Phổ màu phân cấp rủi ro & chỉ số động học</span>
            </div>
            <div class="stream-flow-track" id="threat-flow-track">
                ${threatPillsHtml}
            </div>
        </div>

        <!-- Trục Thời Gian & Thông Số Tổng Quan -->
        <div class="event-flow-axis-row mono">
            <div class="event-flow-axis-info">
                <span>Trục thời gian: ${axisTicksHtml}</span>
            </div>
            <div class="event-flow-summary">
                <span>Tổng thời lượng: <strong>${formatTime(duration)}</strong> (${segs.length} phân đoạn sự kiện)</span>
            </div>
        </div>
    `;

    container.innerHTML = html;
}

function drawMultiTrackActorTimeline(tracksData, duration) {
    // Forward directly to Event-Centric Flow Streams
    drawEventCentricFlowStreams(currentSegments, duration);
}

function toggleTelemetryDrawer() {
    const drawer = document.getElementById("telemetry-quota-drawer");
    if (!drawer) return;
    drawer.classList.toggle("hidden");
}

let lastFocusedQuotaTier = "tier_1";

function normalizeActiveTierKey(rawTier) {
    const s = String(rawTier || "").toLowerCase();
    if (s.includes("tier_3") || s.includes("tier-3") || s.includes("local") || s.includes("heuristic")) return "tier_3";
    if (s.includes("tier_1") || s.includes("tier-1") || s.includes("primary")) return "tier_1";
    if (s.includes("tier_2") || s.includes("tier-2") || s.includes("fallback")) return "tier_2";
    const liveModels = window.__liveTierModels || {};
    if (liveModels.tier_2 && s === String(liveModels.tier_2).toLowerCase()) return "tier_2";
    return "tier_1";
}

function focusActiveModelCardInDrawer(activeTier) {
    const normTier = normalizeActiveTierKey(activeTier);
    const bubbleBadge = document.getElementById("bubble-tier-badge");
    const shortTier = normTier === "tier_1" ? "Mô hình 1" : (normTier === "tier_2" ? "Mô hình 2" : "Mô hình 3");
    if (bubbleBadge) {
        const curText = bubbleBadge.textContent || "";
        const rpmPart = curText.includes("·") ? " · " + curText.split("·")[1].trim() : "";
        bubbleBadge.textContent = `${shortTier}${rpmPart}`;
        bubbleBadge.className = normTier === "tier_1"
            ? "bubble-badge mono badge-tier1"
            : (normTier === "tier_2" ? "bubble-badge mono badge-tier2" : "bubble-badge mono badge-tier3");
    }

    const listEl = document.getElementById("drawer-quota-list");
    if (!listEl) return;
    const cards = listEl.querySelectorAll(".quota-matrix-card[data-tier-key]");
    if (!cards.length) return;

    cards.forEach(card => {
        const key = card.getAttribute("data-tier-key");
        const isActive = (key === normTier);
        card.classList.toggle("quota-card-active", isActive);
        card.classList.toggle("tier-2-active", isActive && key === "tier_2");
        card.classList.toggle("tier-3-active", isActive && key === "tier_3");

        const badgeEl = card.querySelector(".qmc-badge");
        const statusEl = card.querySelector(".qmc-status-val");
        if (badgeEl) {
            if (isActive) {
                badgeEl.textContent = "Đang dùng";
                badgeEl.className = `badge ${key === "tier_2" ? "badge-warning" : "badge-safe"} mono qmc-badge`;
            } else {
                badgeEl.textContent = key === "tier_1" ? "Tạm nghỉ" : (key === "tier_2" ? "Dự phòng" : "Nội bộ");
                badgeEl.className = "badge badge-neutral mono qmc-badge";
            }
        }
        if (statusEl) {
            if (isActive) {
                statusEl.textContent = key === "tier_1"
                    ? "Đang xử lý chính"
                    : (key === "tier_2" ? "Đang tiếp quản xử lý" : "Đang phân tích nội bộ");
                statusEl.style.color = key === "tier_2" ? "var(--accent-amber-text)" : "var(--accent-emerald-text)";
            } else {
                statusEl.textContent = key === "tier_1"
                    ? "Chờ lượt kế tiếp"
                    : (key === "tier_2" ? "Tự động tiếp quản khi cần" : "Dự phòng xử lý nội bộ");
                statusEl.style.color = "var(--text-secondary)";
            }
        }
    });

    if (lastFocusedQuotaTier !== normTier) {
        lastFocusedQuotaTier = normTier;
        const activeCard = listEl.querySelector(`.quota-matrix-card[data-tier-key="${normTier}"]`);
        if (activeCard && typeof activeCard.scrollIntoView === "function") {
            activeCard.scrollIntoView({ block: "nearest", behavior: "smooth" });
        }
    }
}

function updateQuotaDrawerUI(quotaMatrix, telemetryData) {
    if (!quotaMatrix) return;

    // Xác định chính xác mô hình đang chạy trong thời gian thực (ưu tiên mô hình thực tế của bản ghi mới nhất khi camera đang chạy)
    let activeTier = normalizeActiveTierKey(
        telemetryData.active_model_tier ||
        (telemetryData.model_orchestrator && telemetryData.model_orchestrator.active_tier) ||
        (quotaMatrix.tier_2?.is_active ? "tier_2" : (quotaMatrix.tier_3?.is_active ? "tier_3" : "tier_1"))
    );
    if ((telemetryData.camera_running || telemetryData.producer_running) && Array.isArray(cachedLogs) && cachedLogs.length > 0 && cachedLogs[0]?.model_tier) {
        activeTier = normalizeActiveTierKey(cachedLogs[0].model_tier);
    }

    const bubbleBadge = document.getElementById("bubble-tier-badge");
    const shortTier = activeTier === "tier_1" ? "Mô hình 1" : (activeTier === "tier_2" ? "Mô hình 2" : "Mô hình 3");
    if (bubbleBadge) {
        bubbleBadge.textContent = shortTier;
        bubbleBadge.className = activeTier === "tier_1"
            ? "bubble-badge mono badge-tier1"
            : (activeTier === "tier_2" ? "bubble-badge mono badge-tier2" : "bubble-badge mono badge-tier3");
    }

    // Update hardware metrics in drawer
    const fpsVal = telemetryData.fps !== undefined ? telemetryData.fps : (telemetryData.producer_fps || 0);
    safeSetText("drawer-fps", `${fpsVal} FPS`);
    const dQueueSize = telemetryData.queue_size !== undefined ? telemetryData.queue_size : (telemetryData.bounded_queue_size || 0);
    const dQueueMax = telemetryData.queue_max !== undefined ? telemetryData.queue_max : (telemetryData.bounded_queue_capacity || 16);
    safeSetText("drawer-queue", `${dQueueSize} / ${dQueueMax} frames`);
    safeSetText("drawer-cpu", `${telemetryData.cpu_percent || 0}%`);
    safeSetText("drawer-ram", `${telemetryData.ram_percent || 0}%`);
    const hwLabel = telemetryData.gpu_name || "CPU Hệ thống";
    if (telemetryData.gpu_vram_total_mb && telemetryData.gpu_vram_total_mb > 0) {
        safeSetText("drawer-vram", `${telemetryData.gpu_vram_mb || 0}/${telemetryData.gpu_vram_total_mb} MB · ${hwLabel}`);
    } else {
        safeSetText("drawer-vram", `${hwLabel} · RAM chia sẻ`);
    }

    // Update realtime Quota Gauges (Minute, Day & Tokens)
    const rq = telemetryData.realtime_quota;
    if (rq) {
        safeSetText("drawer-rpm-val", `${rq.rpm_used || 0} / ${rq.rpm_limit || 15}`);
        safeSetText("drawer-rpm-rem", `Còn ${rq.rpm_remaining !== undefined ? rq.rpm_remaining : 15} lượt`);
        const rpmBar = document.getElementById("drawer-rpm-bar");
        if (rpmBar) {
            rpmBar.style.width = `${Math.min(100, rq.rpm_percent || 0)}%`;
            if (rq.rpm_percent >= 80) {
                rpmBar.style.background = "var(--accent-crimson)";
            } else if (rq.rpm_percent >= 50) {
                rpmBar.style.background = "var(--accent-amber)";
            } else {
                rpmBar.style.background = "var(--accent-emerald)";
            }
        }

        safeSetText("drawer-rpd-val", `${(rq.rpd_used || 0).toLocaleString()} / ${(rq.rpd_limit || 1500).toLocaleString()}`);
        safeSetText("drawer-rpd-rem", `Còn ${(rq.rpd_remaining !== undefined ? rq.rpd_remaining : 1500).toLocaleString()} lượt`);
        const rpdBar = document.getElementById("drawer-rpd-bar");
        if (rpdBar) {
            rpdBar.style.width = `${Math.min(100, rq.rpd_percent || 0)}%`;
        }

        safeSetText("drawer-tokens-val", `${(rq.tokens_today || 0).toLocaleString()} tokens`);

        if (bubbleBadge && rq.rpm_used > 0) {
            bubbleBadge.textContent = `${shortTier} · ${rq.rpm_used}/${rq.rpm_limit || 15}`;
        }
    }

    // Render Quota Matrix cards (Xúc tích, rõ ràng, focus đúng mô hình đang chạy thực tế)
    if (quotaMatrix && typeof quotaMatrix === "object") {
        window.__liveTierModels = window.__liveTierModels || {};
        if (quotaMatrix.tier_1 && quotaMatrix.tier_1.model) {
            window.__liveTierModels.tier_1 = quotaMatrix.tier_1.model;
        }
        if (quotaMatrix.tier_2 && quotaMatrix.tier_2.model) {
            window.__liveTierModels.tier_2 = quotaMatrix.tier_2.model;
        }
    }
    const listEl = document.getElementById("drawer-quota-list");
    if (!listEl) return;

    let itemsHtml = "";
    ["tier_1", "tier_2", "tier_3"].forEach(key => {
        const item = quotaMatrix[key];
        if (!item) return;
        const isActive = (key === activeTier);
        const tierActiveClass = isActive
            ? `quota-card-active ${key === "tier_2" ? "tier-2-active" : (key === "tier_3" ? "tier-3-active" : "")}`.trim()
            : "";
        const badgeClass = isActive
            ? (key === "tier_2" ? "badge-warning" : "badge-safe")
            : "badge-neutral";
        const badgeText = isActive
            ? "Đang dùng"
            : (key === "tier_1" && item.badge && item.badge !== "Đang dùng" ? item.badge : (key === "tier_1" ? "Tạm nghỉ" : (key === "tier_2" ? "Dự phòng" : "Nội bộ")));
        const statusText = isActive
            ? (key === "tier_1" ? "Đang xử lý chính" : (key === "tier_2" ? "Đang tiếp quản xử lý" : "Đang phân tích nội bộ"))
            : (key === "tier_1" && item.status && item.status !== "Đang xử lý chính" && item.status !== "Đang hoạt động chính"
                ? item.status
                : (key === "tier_1" ? "Chờ lượt kế tiếp" : (key === "tier_2" ? "Tự động tiếp quản khi cần" : "Dự phòng xử lý nội bộ")));
        const statusColor = isActive
            ? (key === "tier_2" ? "var(--accent-amber-text)" : "var(--accent-emerald-text)")
            : "var(--text-secondary)";

        itemsHtml += `
            <div class="quota-matrix-card ${tierActiveClass}" data-tier-key="${key}">
                <div class="qmc-header">
                    <div class="qmc-title-group">
                        <strong class="qmc-name">${escapeHtml(item.name)}</strong>
                        <span class="qmc-model mono">${escapeHtml(item.model)}</span>
                    </div>
                    <span class="badge ${badgeClass} mono qmc-badge">${escapeHtml(badgeText)}</span>
                </div>
                <div class="qmc-details">
                    <div class="qmc-detail-row">
                        <span class="qmc-label">Trạng thái</span>
                        <strong class="qmc-val qmc-status-val" style="color: ${statusColor}">${escapeHtml(statusText)}</strong>
                    </div>
                    <div class="qmc-detail-row">
                        <span class="qmc-label">Hạn mức</span>
                        <span class="qmc-val mono">${escapeHtml(item.limit)}</span>
                    </div>
                </div>
            </div>
        `;
    });
    listEl.innerHTML = itemsHtml;

    if (lastFocusedQuotaTier !== activeTier) {
        lastFocusedQuotaTier = activeTier;
        const activeCard = listEl.querySelector(`.quota-matrix-card[data-tier-key="${activeTier}"]`);
        if (activeCard && typeof activeCard.scrollIntoView === "function") {
            activeCard.scrollIntoView({ block: "nearest", behavior: "smooth" });
        }
    }
}

// ==============================================================================
// OS KERNEL SYNCHRONIZATION LAB & 3-STAGE PIPELINE REPORT
// ==============================================================================
function updateThreadStateBadge(elemId, stateStr) {
    const el = document.getElementById(elemId);
    if (!el) return;
    const st = String(stateStr || "READY").toUpperCase();
    if (st.includes("RUNNING")) {
        el.textContent = "Đang chạy";
        el.className = "badge badge-safe mono";
    } else if (st.includes("CRITICAL")) {
        el.textContent = "Ghi bộ đệm";
        el.className = "badge badge-safe mono";
    } else if (st.includes("THROTTLED")) {
        el.textContent = "Bị giới hạn";
        el.className = "badge badge-warning mono";
    } else if (st.includes("WAITING")) {
        el.textContent = "Đang chờ";
        el.className = "badge badge-outline mono";
    } else {
        el.textContent = "Sẵn sàng";
        el.className = "badge badge-neutral mono";
    }
}

function toggleInlineTelemetryPanel() {
    const panel = document.getElementById("telemetry-floating-panel");
    const statusBadge = document.getElementById("btn-telemetry-status");
    const toggleBtn = document.getElementById("btn-toggle-telemetry");
    if (!panel) return;
    const isNowHidden = panel.classList.toggle("hidden");
    if (statusBadge) {
        statusBadge.textContent = isNowHidden ? "ẨN" : "HIỂN THỊ";
        statusBadge.className = isNowHidden ? "badge badge-neutral mono" : "badge badge-safe mono";
    }
    if (toggleBtn) {
        toggleBtn.classList.toggle("active-toggle", !isNowHidden);
    }
}

function closeTelemetryPanel() {
    const panel = document.getElementById("telemetry-floating-panel");
    const backdrop = document.getElementById("telemetry-backdrop");
    if (backdrop) backdrop.classList.add("hidden");
    if (panel) panel.classList.add("hidden");
    const statusBadge = document.getElementById("btn-telemetry-status");
    if (statusBadge) {
        statusBadge.textContent = "ẨN";
        statusBadge.className = "badge badge-neutral mono";
    }
}

// Trạng thái đồng bộ của Luồng Tùy Chỉnh Tài Nguyên (Dùng chung cho cả Live Camera và Import Video)
let osBranchZState = {
    cap: 16,
    delay: 0,
    policy: "drop_oldest",
    zFps: 30.0,
    zDropPct: 0.0,
    zLatencyMs: 33,
    zLagSlots: 0,
    zSkipStride: 1,
    severityTier: 0,
    isStall: false
};

let currentOSLabCap = 16;
let currentOSLabDelay = 0;

function capSliderPosToValue(pos) {
    const p = Math.max(0, Math.min(300, Number(pos) || 0));
    let val;
    if (p <= 100) {
        val = 1 + (p / 100) * 15;
    } else if (p <= 200) {
        val = 16 + ((p - 100) / 100) * 48;
    } else {
        val = 64 + ((p - 200) / 100) * 64;
    }
    return Math.max(1, Math.min(128, Math.round(val)));
}

function capValueToSliderPos(val) {
    const v = Math.max(1, Math.min(128, Number(val) || 1));
    let pos;
    if (v <= 16) {
        pos = ((v - 1) / 15) * 100;
    } else if (v <= 64) {
        pos = 100 + ((v - 16) / 48) * 100;
    } else {
        pos = 200 + ((v - 64) / 64) * 100;
    }
    return Math.max(0, Math.min(300, Math.round(pos)));
}

function delaySliderPosToValue(pos) {
    const p = Math.max(0, Math.min(300, Number(pos) || 0));
    let val;
    if (p <= 100) {
        val = (p / 100) * 75;
    } else if (p <= 200) {
        val = 75 + ((p - 100) / 100) * 105;
    } else {
        val = 180 + ((p - 200) / 100) * 320;
    }
    const stepped = Math.round(val / 5) * 5;
    return Math.max(0, Math.min(500, stepped));
}

function delayValueToSliderPos(val) {
    const v = Math.max(0, Math.min(500, Number(val) || 0));
    let pos;
    if (v <= 75) {
        pos = (v / 75) * 100;
    } else if (v <= 180) {
        pos = 100 + ((v - 75) / 105) * 100;
    } else {
        pos = 200 + ((v - 180) / 320) * 100;
    }
    return Math.max(0, Math.min(300, Math.round(pos)));
}

function setOSLabCapTick(capVal) {
    const policySelect = document.getElementById("os-lab-policy-select")
        || document.getElementById("vid-z-policy-select")
        || document.getElementById("pf-z-policy-select");
    const policyVal = policySelect ? policySelect.value : "drop_oldest";
    document.querySelectorAll(".preflight-z-btn").forEach(btn => btn.classList.remove("active"));
    syncAllOSLabControls(capVal, currentOSLabDelay, policyVal);
    updateDualModeEvaluation(capVal, currentOSLabDelay, policyVal);
    commitOSLabConfig(false);
}

function setOSLabDelayTick(delayVal) {
    const policySelect = document.getElementById("os-lab-policy-select")
        || document.getElementById("vid-z-policy-select")
        || document.getElementById("pf-z-policy-select");
    const policyVal = policySelect ? policySelect.value : "drop_oldest";
    document.querySelectorAll(".preflight-z-btn").forEach(btn => btn.classList.remove("active"));
    syncAllOSLabControls(currentOSLabCap, delayVal, policyVal);
    updateDualModeEvaluation(currentOSLabCap, delayVal, policyVal);
    commitOSLabConfig(false);
}

function syncAllOSLabControls(capVal, delayVal, policyVal) {
    currentOSLabCap = capVal;
    currentOSLabDelay = delayVal;
    const capPos = capValueToSliderPos(capVal);
    const delayPos = delayValueToSliderPos(delayVal);

    const c1 = document.getElementById("os-lab-cap-slider");
    const d1 = document.getElementById("os-lab-delay-slider");
    const p1 = document.getElementById("os-lab-policy-select");
    if (c1 && parseInt(c1.value, 10) !== capPos) c1.value = capPos;
    if (d1 && parseInt(d1.value, 10) !== delayPos) d1.value = delayPos;
    if (p1 && p1.value !== policyVal) p1.value = policyVal;

    const c2 = document.getElementById("vid-z-cap-slider");
    const d2 = document.getElementById("vid-z-delay-slider");
    const p2 = document.getElementById("vid-z-policy-select");
    if (c2 && parseInt(c2.value, 10) !== capPos) c2.value = capPos;
    if (d2 && parseInt(d2.value, 10) !== delayPos) d2.value = delayPos;
    if (p2 && p2.value !== policyVal) p2.value = policyVal;

    const c3 = document.getElementById("pf-z-cap-slider");
    const d3 = document.getElementById("pf-z-delay-slider");
    const p3 = document.getElementById("pf-z-policy-select");
    if (c3 && parseInt(c3.value, 10) !== capPos) c3.value = capPos;
    if (d3 && parseInt(d3.value, 10) !== delayPos) d3.value = delayPos;
    if (p3 && p3.value !== policyVal) p3.value = policyVal;

    const capPct = Math.max(0, Math.min(100, (capPos / 300) * 100));
    const delayPct = Math.max(0, Math.min(100, (delayPos / 300) * 100));
    [c1, c2, c3].forEach(el => {
        if (el) el.style.setProperty("--slider-pct", `${capPct.toFixed(1)}%`);
    });
    [d1, d2, d3].forEach(el => {
        if (el) el.style.setProperty("--slider-pct", `${delayPct.toFixed(1)}%`);
    });

    const pfBuf = document.getElementById("pf-z-buf");
    const pfDelay = document.getElementById("pf-z-delay");
    const pfPolicy = document.getElementById("pf-z-policy");
    if (pfBuf && String(pfBuf.value) !== String(capVal)) {
        const opts = Array.from(pfBuf.options).map(o => parseInt(o.value, 10));
        if (opts.includes(capVal)) pfBuf.value = String(capVal);
    }
    if (pfDelay && String(pfDelay.value) !== String(delayVal)) {
        const opts = Array.from(pfDelay.options).map(o => parseInt(o.value, 10));
        if (opts.includes(delayVal)) pfDelay.value = String(delayVal);
    }
    if (pfPolicy && pfPolicy.value !== policyVal) {
        pfPolicy.value = policyVal;
    }

    const ramMb = ((capVal * 1280 * 720 * 3) / (1024 * 1024)).toFixed(2);
    const cpuSharePct = delayVal <= 0 ? 100 : Math.max(5, Math.round((100 * 25) / (25 + delayVal)));
    const cpuDelayLabel = delayVal <= 0 ? "100% CPU · 0 ms" : `${cpuSharePct}% CPU · +${delayVal} ms`;
    const polHint = policyVal === "drop_oldest"
        ? "Drop-Oldest · Bám sát hiện tại"
        : "FIFO · Xếp hàng tuần tự";
    const frameUnit = capVal === 1 ? "frame" : "frames";

    safeSetText("os-lab-cap-display", `${capVal} ${frameUnit} · ${ramMb} MB`);
    safeSetText("os-lab-delay-display", cpuDelayLabel);
    safeSetText("os-lab-policy-display", polHint);

    safeSetText("vid-z-cap-val", `${capVal} ${frameUnit} · ${ramMb} MB`);
    safeSetText("vid-z-delay-val", cpuDelayLabel);
    safeSetText("vid-z-policy-hint", polHint);

    safeSetText("pf-z-cap-val", `${capVal} ${frameUnit} · ${ramMb} MB`);
    safeSetText("pf-z-delay-val", cpuDelayLabel);
    safeSetText("pf-z-policy-hint", polHint);
}

function applySplitResourcePreset(capVal, delayVal, policyVal) {
    if (stallRecoveryTimer) {
        clearInterval(stallRecoveryTimer);
        stallRecoveryTimer = null;
    }
    const banner = document.getElementById("os-stall-alert-banner");
    if (banner) banner.classList.add("hidden");

    syncAllOSLabControls(capVal, delayVal, policyVal);
    updateDualModeEvaluation(capVal, delayVal, policyVal);
    commitOSLabConfig(false);
}

function selectPreflightZPreset(presetKey, capVal, delayVal, policyVal) {
    document.querySelectorAll(".preflight-z-btn").forEach(btn => btn.classList.remove("active"));
    const activeBtn = document.getElementById(`pf-btn-${presetKey}`);
    if (activeBtn) activeBtn.classList.add("active");

    applySplitResourcePreset(capVal, delayVal, policyVal);
}

function onPreflightZControlInput() {
    const capSlider = document.getElementById("pf-z-cap-slider");
    const delaySlider = document.getElementById("pf-z-delay-slider");
    const policySelect = document.getElementById("pf-z-policy-select");
    const capVal = capSlider ? capSliderPosToValue(parseInt(capSlider.value, 10)) : 16;
    const delayVal = delaySlider ? delaySliderPosToValue(parseInt(delaySlider.value, 10)) : 0;
    const policyVal = policySelect ? policySelect.value : "drop_oldest";

    document.querySelectorAll(".preflight-z-btn").forEach(btn => btn.classList.remove("active"));
    syncAllOSLabControls(capVal, delayVal, policyVal);
    updateDualModeEvaluation(capVal, delayVal, policyVal);
    commitOSLabConfig(false);
}

function syncPreflightZInputs(showNotification = false) {
    const pfBufLegacy = document.getElementById("pf-z-buf");
    const pfDelayLegacy = document.getElementById("pf-z-delay");
    const pfBufSlider = document.getElementById("pf-z-cap-slider");
    const pfDelaySlider = document.getElementById("pf-z-delay-slider");
    const pfPolicy = document.getElementById("pf-z-policy") || document.getElementById("pf-z-policy-select");
    if ((!pfBufLegacy && !pfBufSlider) || (!pfDelayLegacy && !pfDelaySlider) || !pfPolicy) return;

    const capVal = pfBufLegacy
        ? (parseInt(pfBufLegacy.value, 10) || 4)
        : capSliderPosToValue(parseInt(pfBufSlider.value, 10));
    const delayVal = pfDelayLegacy
        ? (parseInt(pfDelayLegacy.value, 10) || 0)
        : delaySliderPosToValue(parseInt(pfDelaySlider.value, 10));
    const policyVal = pfPolicy.value || "drop_oldest";

    syncAllOSLabControls(capVal, delayVal, policyVal);
    updateDualModeEvaluation(capVal, delayVal, policyVal);
    commitOSLabConfig(showNotification);
}

function onOSLabSliderInput() {
    const capSlider = document.getElementById("os-lab-cap-slider");
    const delaySlider = document.getElementById("os-lab-delay-slider");
    const policySelect = document.getElementById("os-lab-policy-select");
    const capVal = capSlider ? capSliderPosToValue(parseInt(capSlider.value, 10)) : 16;
    const delayVal = delaySlider ? delaySliderPosToValue(parseInt(delaySlider.value, 10)) : 0;
    const policyVal = policySelect ? policySelect.value : "drop_oldest";

    syncAllOSLabControls(capVal, delayVal, policyVal);
    updateDualModeEvaluation(capVal, delayVal, policyVal);
}

function onOSLabPolicyChange() {
    onOSLabSliderInput();
    commitOSLabConfig(false);
}

function onVideoZControlInput() {
    const capSlider = document.getElementById("vid-z-cap-slider");
    const delaySlider = document.getElementById("vid-z-delay-slider");
    const policySelect = document.getElementById("vid-z-policy-select");
    const capVal = capSlider ? capSliderPosToValue(parseInt(capSlider.value, 10)) : 16;
    const delayVal = delaySlider ? delaySliderPosToValue(parseInt(delaySlider.value, 10)) : 0;
    const policyVal = policySelect ? policySelect.value : "drop_oldest";

    syncAllOSLabControls(capVal, delayVal, policyVal);
    updateDualModeEvaluation(capVal, delayVal, policyVal);
    commitOSLabConfig(false);
}

function applyVideoZUnderProvisionPreset() {
    applySplitResourcePreset(4, 90, "block_fifo");
    showToast("Đã áp dụng cấu hình thiếu hụt tài nguyên (N=4, Trễ=90ms, FIFO).", "warning");
}

function updateDualModeEvaluation(capVal = 16, delayVal = 0, policyVal = null) {
    const pol = policyVal || (document.getElementById("os-lab-policy-select") ? document.getElementById("os-lab-policy-select").value : "drop_oldest");
    const ramY = 42.19;
    const ramZ = Number(((capVal * 1280 * 720 * 3) / (1024 * 1024)).toFixed(2));
    const ramRatio = Number((capVal / 16.0).toFixed(2));

    // Tính toán hạn mức ngân sách phần cứng (dành >= 20% dự trữ cho Hệ điều hành máy chủ)
    const branchYPct = 20.0;
    const branchZPct = Math.min(60.0, Number((4.0 + (capVal / 128.0) * 34.0 + (delayVal / 500.0) * 22.0).toFixed(1)));
    const reservePct = Number((100.0 - branchYPct - branchZPct).toFixed(1));

    // Tính toán thông số thực tế của Luồng Tùy Chỉnh Tài Nguyên (phân hóa rõ rệt 2 chính sách bộ nhớ đệm)
    let zFps = 30.0;
    let zDropPct = 0.0;
    let zLatencyMs = 33;
    let zLagSlots = 0;
    let zSkipStride = 1;

    if (pol === "drop_oldest") {
        // Chính sách 1 (Ưu tiên khung mới - Xóa ảnh cũ, lấy ảnh mới nhất):
        // - Nếu N quá hẹp (< 8): Tràn bộ đệm nhanh -> mất khung hình trung gian.
        // - Nếu N quá phình (> 32, ví dụ 64..128 khung = 337 MB): Gây áp lực cấp phát RAM, Cache Miss trên CPU L3 và tranh chấp khóa Mutex (Case 4).
        const underCapPenaltyMs = capVal < 8 ? (8 - capVal) * 26 : 0;
        const overCapBloatMs = capVal > 32 ? Math.round((capVal - 32) * 0.55) : 0;
        const totalPenaltyMs = delayVal + underCapPenaltyMs + overCapBloatMs;

        if (totalPenaltyMs === 0 && capVal === 16) {
            zFps = 30.0;
            zDropPct = 0.0;
            zLatencyMs = 33;
            zLagSlots = 0;
            zSkipStride = 1;
        } else if (totalPenaltyMs === 0) {
            // Quanh ngưỡng 8..32 khung và 100% CPU
            const minorDiff = Math.abs(capVal - 16);
            zFps = Number(Math.max(24.5, 30.0 - minorDiff * 0.25).toFixed(1));
            zDropPct = Number(Math.min(12.0, minorDiff * 0.6).toFixed(1));
            zLatencyMs = Math.round(33 + minorDiff * 1.2);
            zLagSlots = 0;
            zSkipStride = minorDiff >= 8 ? 3 : 2;
        } else {
            zFps = Number(Math.max(1.5, 1000.0 / (33.3 + totalPenaltyMs)).toFixed(1));
            zDropPct = Number(Math.min(96.5, (totalPenaltyMs / (33.3 + totalPenaltyMs)) * 100.0).toFixed(1));
            zLatencyMs = Math.round(33 + delayVal * 0.65 + overCapBloatMs * 1.4);
            zLagSlots = 0;
            zSkipStride = Math.max(3, Math.min(24, Math.round(30.0 / Math.max(1.5, zFps))));
        }
    } else {
        // Chính sách 2 (Giữ tuần tự FIFO - Xếp hàng ảnh cũ, trễ pha quá khứ):
        // Giữ chặt các khung hình cũ ở đầu hàng đợi để xử lý tuần tự, khiến luồng video và AI bị trễ lùi về quá khứ nhiều giây
        const queueDepthEffect = Math.max(10, capVal * 1.35);
        zFps = delayVal === 0
            ? (capVal < 8 ? Number((14.0 + capVal * 1.8).toFixed(1)) : Number(Math.max(16.0, 26.0 - Math.max(0, capVal - 16) * 0.08).toFixed(1)))
            : Number(Math.max(1.8, 1000.0 / (33.3 + delayVal * 1.1)).toFixed(1));
        zDropPct = capVal >= 32
            ? Number(Math.min(45.0, (delayVal / 500.0) * 35.0).toFixed(1))
            : Number(Math.min(92.0, ((delayVal / (33.3 + delayVal)) * 78.0) + Math.max(0, (16 - capVal) * 2.5)).toFixed(1));
        zLatencyMs = Math.round(queueDepthEffect * (33.3 + delayVal * 0.85));
        zLagSlots = Math.min(86, Math.max(20, Math.round(16 + capVal * 0.52 + delayVal * 0.12)));
        zSkipStride = delayVal >= 180 ? 10 : (delayVal >= 50 ? 4 : 2);
    }

    // Phân cấp 4 mức độ suy giảm nhận diện hành vi AI (0: Lý tưởng, 1: Suy giảm nhẹ, 2: Suy giảm nặng, 3: Sụp đổ cực hạn)
    let severityTier = 0;
    if (capVal === 16 && delayVal === 0 && pol === "drop_oldest") {
        severityTier = 0;
    } else if (delayVal >= 200 || (capVal <= 2 && delayVal >= 80) || zDropPct >= 82.0 || zFps <= 4.5) {
        severityTier = 3;
    } else if (delayVal >= 45 || capVal <= 4 || capVal >= 64 || (pol === "block_fifo" && (delayVal >= 15 || capVal >= 32)) || zDropPct >= 42.0) {
        severityTier = 2;
    } else {
        severityTier = 1;
    }

    // Xác định Kịch bản Hệ điều hành trực quan (4 Case kinh điển) để giải thích rõ cho người dùng
    let caseTitle = "CASE 1 · CHUẨN LÝ TƯỞNG";
    let caseBadgeClass = "badge badge-safe mono";
    let caseDesc = "Cân bằng Producer–Consumer · N=16, 100% CPU, Drop-Oldest: Video đạt 30 FPS mượt liên tục, 0% drop frame, AI nhận diện trọn vẹn mọi nhịp cử chỉ.";

    if (severityTier === 0) {
        // Case 1
    } else if (pol === "block_fifo") {
        caseTitle = "CASE 3 · BUFFERBLOAT & TRỄ FIFO";
        caseBadgeClass = severityTier >= 3 ? "badge badge-danger mono" : "badge badge-warning mono";
        caseDesc = `Hàng đợi FIFO giữ toàn bộ ${capVal} frames cũ trong RAM · ${ramZ} MB chờ xử lý tuần tự: Hình ảnh và câu phân tích AI bên phải bị TRỄ LÙI VỀ QUÁ KHỨ ~${(zLatencyMs / 1000).toFixed(1)} giây so với thực tế bên trái.`;
    } else if (capVal >= 48 && delayVal < 80) {
        caseTitle = "CASE 4 · THỪA RAM BUFFER & TRANH CHẤP MUTEX";
        caseBadgeClass = "badge badge-warning mono";
        caseDesc = `Cấp phát quá thừa ${capVal} frames · ${ramZ} MB RAM với Drop-Oldest: Frame cũ không bao giờ được dùng nhưng gây CPU Cache Miss và tranh chấp khóa Mutex, làm tụt xuống ${zFps} FPS.`;
    } else {
        caseTitle = "CASE 2 · TRÀN BUFFER & DROP FRAME · DROP-OLDEST";
        caseBadgeClass = severityTier >= 3 ? "badge badge-danger mono" : "badge badge-warning mono";
        caseDesc = `Nghẽn CPU +${delayVal} ms hoặc Buffer hẹp ${capVal} frames với Drop-Oldest: Luồng bên phải drop ${zDropPct}% frame trung gian để bám sát hiện tại, khiến video bị NHẢY CÓC · ${zFps} FPS và AI lỡ mất đỉnh cử chỉ.`;
    }

    ["live-os-case-badge", "vid-os-case-badge"].forEach(id => {
        const el = document.getElementById(id);
        if (el) {
            el.textContent = caseTitle;
            el.className = caseBadgeClass;
        }
    });
    safeSetText("live-os-case-desc", caseDesc);
    safeSetText("pf-os-case-desc", caseDesc);
    safeSetText("vid-os-case-desc", caseDesc);

    const isStall = severityTier >= 3 || delayVal > 120;
    osBranchZState = {
        cap: capVal,
        delay: delayVal,
        policy: pol,
        zFps,
        zDropPct,
        zLatencyMs,
        zLagSlots,
        zSkipStride,
        severityTier,
        isStall
    };

    // Cập nhật thanh phân bổ ngân sách phần cứng
    const segY = document.getElementById("budget-seg-y");
    const segZ = document.getElementById("budget-seg-z");
    const segRes = document.getElementById("budget-seg-reserve");
    if (segY) segY.style.width = `${branchYPct}%`;
    if (segZ) {
        segZ.style.width = `${branchZPct}%`;
        segZ.classList.toggle("seg-z-warn", severityTier > 0 && !isStall);
        segZ.classList.toggle("seg-z-danger", isStall);
    }
    if (segRes) segRes.style.width = `${reservePct}%`;

    safeSetText("budget-label-y", `Luồng Chuẩn: ${branchYPct.toFixed(1)}% · ${ramY} MB`);
    safeSetText("budget-label-z", `Luồng Tùy Chỉnh: ${branchZPct.toFixed(1)}% · ${ramZ} MB`);
    safeSetText("budget-label-reserve", `Dự Trữ Hệ Điều Hành: ${reservePct.toFixed(1)}% · Khóa cứng ≥ 20%`);

    let sweetVerdict = "Luồng Tùy Chỉnh khớp 100% với Luồng Chuẩn Khuyến Nghị: Đạt trần 30.0 FPS, hình ảnh mượt mà và bảo toàn 100% độ chính xác nhận diện hành vi.";
    if (severityTier === 0) {
        // Optimal
    } else if (pol === "drop_oldest") {
        sweetVerdict = severityTier === 3
            ? `Chính sách Drop-Oldest ở mức cực hạn ~${zFps} FPS: Video nhảy cóc nặng; AI mất toàn bộ frame chuyển động trung gian nên nhận diện sai lệch tư thế chủ thể.`
            : `Chính sách Drop-Oldest ~${zFps} FPS: Luồng bên phải bám sát thời điểm hiện tại nhưng drop nhiều frame chuyển tiếp, khiến AI bỏ sót nhịp hành động ngắn.`;
    } else {
        sweetVerdict = severityTier === 3
            ? `Chính sách FIFO Blocking ở mức cực hạn · trễ ~${(zLatencyMs / 1000).toFixed(1)}s: Buffer bị ứ đọng nghiêm trọng; video bên phải trễ sâu về quá khứ và AI vẫn đánh giá dựa trên frame cũ từ nhiều giây trước.`
            : `Chính sách FIFO Blocking · trễ ~${(zLatencyMs / 1000).toFixed(1)}s: Luồng bên phải xếp hàng xử lý tuần tự các frame cũ, khiến hình ảnh và kết quả nhận diện của AI luôn đi chậm hơn thực tế bên trái.`;
    }
    safeSetText("os-sweet-spot-verdict", sweetVerdict);

    // Show/hide stall alert banner
    const stallBanner = document.getElementById("os-stall-alert-banner");
    if (stallBanner) {
        stallBanner.classList.toggle("hidden", !isStall);
    }

    // Đồng bộ tức thì dữ liệu bảng AI và báo cáo ngay khi kéo thanh trượt trong chế độ So Sánh Song Song
    if (typeof isLiveParallelActive !== "undefined" && isLiveParallelActive && typeof updateLiveParallelReportsAndLogs === "function") {
        updateLiveParallelReportsAndLogs();
    }
    if (typeof isVideoParallelActive !== "undefined" && isVideoParallelActive && typeof populateVideoParallelSplitView === "function") {
        populateVideoParallelSplitView();
    }
    if (typeof renderHeatmapZTrack === "function") {
        renderHeatmapZTrack(currentHeatmapData, currentResultDuration);
    }
}

let stallRecoveryTimer = null;
function simulateControlledStall() {
    if (stallRecoveryTimer) {
        clearInterval(stallRecoveryTimer);
        stallRecoveryTimer = null;
    }
    syncAllOSLabControls(1, 450, "block_fifo");
    updateDualModeEvaluation(1, 450, "block_fifo");
    commitOSLabConfig(true);

    const banner = document.getElementById("os-stall-alert-banner");
    if (banner) banner.classList.remove("hidden");

    const cdEl = document.getElementById("os-stall-countdown");
    if (cdEl) cdEl.textContent = "Đang giữ mức cực hạn để quan sát lỗi phân tích AI";

    showToast("Đã kích hoạt mức cực hạn cạn kiệt (1 khung · 450ms) để quan sát hiện tượng vỡ khung hình và thất bại phân tích AI.", "warning");
}

function resetToHardwareOptimal() {
    if (stallRecoveryTimer) {
        clearInterval(stallRecoveryTimer);
        stallRecoveryTimer = null;
    }
    syncAllOSLabControls(16, 0, "drop_oldest");
    const banner = document.getElementById("os-stall-alert-banner");
    if (banner) banner.classList.add("hidden");

    updateDualModeEvaluation(16, 0, "drop_oldest");
    commitOSLabConfig(false);
    showToast("Đã khôi phục cấu hình chuẩn khuyến nghị · N=16, Độ trễ 0 ms, Drop-Oldest.", "info");
}

async function runOSLiveBenchmark() {
    const btn = document.getElementById("btn-run-os-bench");
    const capSlider = document.getElementById("os-lab-cap-slider");
    const delaySlider = document.getElementById("os-lab-delay-slider");
    const capVal = capSlider ? capSliderPosToValue(parseInt(capSlider.value, 10)) : currentOSLabCap;
    const delayVal = delaySlider ? delaySliderPosToValue(parseInt(delaySlider.value, 10)) : currentOSLabDelay;

    if (btn) {
        btn.disabled = true;
        btn.innerHTML = `<span class="spinner" style="display:inline-block; width:12px; height:12px; border:2px solid currentColor; border-top-color:transparent; border-radius:50%; animation:spin 0.6s linear infinite; margin-right:6px;"></span> Đang đo đạc thực tế 50 khung...`;
    }

    try {
        const resp = await fetch("/api/os_lab/benchmark", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ capacity: capVal, consumer_delay_ms: delayVal, frames_count: 50 })
        });
        if (resp.ok) {
            const data = await resp.json();
            const resBox = document.getElementById("os-bench-results");
            if (resBox) resBox.classList.remove("hidden");

            safeSetText("ob-res-prod-fps", `${data.measured_producer_fps} FPS`);
            safeSetText("ob-res-cons-fps", `${data.measured_consumer_fps} FPS`);
            safeSetText("ob-res-drop-count", `${data.actual_dropped_frames} khung (${data.drop_rate_pct}%)`);
            safeSetText("ob-res-latency", `${data.measured_latency_ms} ms`);
            safeSetText("ob-res-ram", `${data.ram_usage_mb} MB / ${data.ram_ceiling_mb} MB`);
            safeSetText("ob-res-verdict", data.verdict);
            showToast("Thực nghiệm đo đạc 50 khung hình hoàn tất thành công.", "success");
        }
    } catch (e) {
        console.error("Lỗi chạy benchmark OS:", e);
        showToast("Lỗi khi chạy thực nghiệm đo đạc.", "error");
    } finally {
        if (btn) {
            btn.disabled = false;
            btn.innerHTML = `<svg class="ui-icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="5 3 19 12 5 21 5 3"/></svg> <span>Chạy Thực Nghiệm Kiểm Chứng (50 Khung Hình)</span>`;
        }
    }
}

async function commitOSLabConfig(triggerBurst = false) {
    const capSlider = document.getElementById("os-lab-cap-slider");
    const delaySlider = document.getElementById("os-lab-delay-slider");
    const policySelect = document.getElementById("os-lab-policy-select");
    const capVal = capSlider ? capSliderPosToValue(parseInt(capSlider.value, 10)) : currentOSLabCap;
    const delayVal = delaySlider ? delaySliderPosToValue(parseInt(delaySlider.value, 10)) : currentOSLabDelay;
    const policyVal = policySelect ? policySelect.value : "drop_oldest";

    try {
        await fetch("/api/os_lab/config", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                buffer_capacity: capVal,
                consumer_delay_ms: delayVal,
                buffer_policy: policyVal === "block_fifo" ? "fifo" : "drop_oldest",
                reset_counters: false,
                trigger_burst: triggerBurst
            })
        });
        await fetchTelemetry();
    } catch (e) {
        console.error("Lỗi cập nhật cấu hình OS Lab:", e);
    }
}

async function applyOSLabPreset(capVal, delayVal, triggerBurst = true) {
    const capSlider = document.getElementById("os-lab-cap-slider");
    const delaySlider = document.getElementById("os-lab-delay-slider");
    if (capSlider) capSlider.value = capValueToSliderPos(capVal);
    if (delaySlider) delaySlider.value = delayValueToSliderPos(delayVal);
    onOSLabSliderInput();
    await commitOSLabConfig(triggerBurst);
    showToast(`Đã áp dụng kịch bản HĐH: Bounded Buffer N=${capVal}, Độ trễ Consumer=${delayVal}ms`, "info");
}

async function triggerOSLabStressBurst() {
    await commitOSLabConfig(true);
    showToast("Đang phát xung 75 khung hình qua ThreadSafeBoundedBuffer để kiểm chứng đồng bộ hóa...", "info");
}

async function resetOSLabCounters() {
    try {
        await fetch("/api/os_lab/config", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ reset_counters: true })
        });
        await fetchTelemetry();
        showToast("Đã đặt lại bộ đếm Mutex Lock, Condition Variable và Drop-Oldest về 0.", "info");
    } catch (e) {
        console.error("Lỗi reset OS Lab:", e);
    }
}

function renderOSPipelineReport(osRep, result) {
    if (!osRep) return;
    const st1 = osRep.stage1_reader || {};
    const st2 = osRep.stage2_inference || {};
    const st3 = osRep.stage3_writer || {};
    const b1 = osRep.raw_buffer || {};
    const b2 = osRep.writer_buffer || {};

    safeSetText("os-st1-time", `${Number(st1.active_time_sec || 0).toFixed(2)}s`);
    safeSetText("os-st1-fps", `${Number(st1.throughput_fps || 0).toFixed(1)} FPS`);
    safeSetText("os-st2-time", `${Number(st2.active_time_sec || 0).toFixed(2)}s`);
    safeSetText("os-st2-fps", `${Number(st2.throughput_fps || 0).toFixed(1)} FPS`);
    safeSetText("os-st3-time", `${Number(st3.active_time_sec || 0).toFixed(2)}s`);
    safeSetText("os-st3-fps", `${Number(st3.throughput_fps || 0).toFixed(1)} FPS`);

    safeSetText("os-buf1-hwm", `${b1.high_water_mark || 0} / ${b1.capacity || 16}`);
    safeSetText("os-buf1-mutex", `${(b1.mutex_lock_count || 0).toLocaleString()}`);
    safeSetText("os-buf1-wait", `${((b1.not_empty_wait_count || 0) + (b1.not_full_wait_count || 0)).toLocaleString()}`);

    safeSetText("os-buf2-hwm", `${b2.high_water_mark || 0} / ${b2.capacity || 16}`);
    safeSetText("os-buf2-mutex", `${(b2.mutex_lock_count || 0).toLocaleString()}`);
    safeSetText("os-buf2-wait", `${((b2.not_empty_wait_count || 0) + (b2.not_full_wait_count || 0)).toLocaleString()}`);

    const seqTime = Number(osRep.sequential_time_sec || result.processing_time_seconds || 1.0).toFixed(2);
    const parTime = Number(osRep.parallel_wall_time_sec || result.processing_time_seconds || 1.0).toFixed(2);
    const speedup = Number(osRep.speedup_factor || 1.25).toFixed(2);
    const overlap = Number(osRep.concurrency_overlap_pct || 20.0).toFixed(1);

    safeSetText("os-rep-speedup-badge", `Tăng tốc đa luồng: ${speedup}x`);
    safeSetText("os-rep-seq-time", `${seqTime}s`);
    safeSetText("os-rep-par-time", `${parTime}s`);
    safeSetText("os-rep-overlap", `${speedup}x · Xử lý song song ${overlap}%`);
    safeSetText("os-rep-sync-total", `${(osRep.total_mutex_locks || 0).toLocaleString()} lượt khóa · ${(osRep.total_condition_signals || 0).toLocaleString()} tín hiệu`);
    safeSetText("os-rep-ram-bound", `${Number(osRep.ram_ceiling_mb || osRep.bounded_ram_ceiling_mb || 84.38).toFixed(2)} MB · Đóng luồng an toàn`);

    // Cache final frame deck for reopening Live OS Pipeline Modal after job completion
    const finalFps = Number(st2.throughput_fps || (result && result.overall_fps) || 30.0);
    latestPipelineLiveState = {
        is_completed: true,
        progress_pct: 100,
        current_frame: (result && result.total_frames) || st2.frames_handled || 0,
        total_frames: (result && result.total_frames) || st1.frames_handled || 0,
        current_fps: finalFps,
        ms_per_frame: finalFps > 0 ? Number((1000 / finalFps).toFixed(1)) : 28.0,
        raw_q: b1.high_water_mark || 0,
        writer_q: b2.high_water_mark || 0,
        q_max: b1.capacity || 16,
        mutex_locks: osRep.total_mutex_locks || 0,
        cond_waits: osRep.total_condition_waits || 0,
        cond_signals: osRep.total_condition_signals || 0,
        frame_deck: osRep.final_frame_deck || (latestPipelineLiveState ? latestPipelineLiveState.frame_deck : []),
        trace_logs: osRep.final_trace_logs || (latestPipelineLiveState ? latestPipelineLiveState.trace_logs : [])
    };
}

// ==============================================================================
// LIVE OS PIPELINE & OVERLAPPING FRAME-STREAM INSPECTOR MODAL
// ==============================================================================
let latestPipelineLiveState = null;
let pinnedConveyorFrameIdx = null;
let flipbookTimer = null;
let flipbookCursorIdx = 0;
let flipbookLastFrameIdx = -1;
let flipbookEndHoldTicks = 0;
let flipbookSpeedMode = "normal"; // "slow" | "normal"
let flipbookOnionSkin = true;
let leftFrameLayerMode = "pose"; // "pose" | "raw"
let stroboscopicStackMode = "layered3d"; // "layered3d" | "overlay1to1"
let stroboscopicImgCache = new Map();
let lastRenderedDeckSignature = "";

function formatImgDataUrl(b64) {
    if (!b64 || typeof b64 !== "string") return "";
    return b64.startsWith("data:image") ? b64 : `data:image/jpeg;base64,${b64}`;
}

function formatActiveIdsText(activeIds, persons) {
    if (Array.isArray(activeIds) && activeIds.length > 0) {
        return activeIds.join(", ");
    }
    if (typeof activeIds === "string" && activeIds.trim().length > 0 && activeIds !== "Không có") {
        return activeIds.trim();
    }
    return `${persons || 0} đối tượng`;
}

function getCachedDeckImage(f) {
    if (!f) return null;
    const key = `${f.frame_idx}_pose`;
    if (stroboscopicImgCache.has(key)) {
        return stroboscopicImgCache.get(key);
    }
    const src = formatImgDataUrl(f.pose_b64 || f.raw_b64);
    if (!src) return null;
    const img = new Image();
    img.decoding = "async";
    img.onload = () => {
        const modal = document.getElementById("os-live-pipeline-modal");
        if (modal && !modal.classList.contains("hidden") && latestPipelineLiveState && Array.isArray(latestPipelineLiveState.frame_deck)) {
            const deck = latestPipelineLiveState.frame_deck;
            const activeIdx = pinnedConveyorFrameIdx !== null ? pinnedConveyorFrameIdx : Math.min(deck.length - 1, Math.max(0, flipbookCursorIdx));
            renderStroboscopicStackCanvas(deck, activeIdx);
        }
    };
    img.src = src;
    if (stroboscopicImgCache.size > 40) {
        const firstKey = stroboscopicImgCache.keys().next().value;
        stroboscopicImgCache.delete(firstKey);
    }
    stroboscopicImgCache.set(key, img);
    return img;
}

function startFlipbookLoop() {
    stopFlipbookLoop();
    const intervalMs = flipbookSpeedMode === "slow" ? 420 : 220;
    flipbookTimer = setInterval(stepFlipbookTick, intervalMs);
}

function stopFlipbookLoop() {
    if (flipbookTimer) {
        clearInterval(flipbookTimer);
        flipbookTimer = null;
    }
}

function setFlipbookSpeed(mode) {
    flipbookSpeedMode = mode === "slow" ? "slow" : "normal";
    const slowBtn = document.getElementById("btn-flip-slow");
    const normBtn = document.getElementById("btn-flip-normal");
    if (slowBtn) slowBtn.classList.toggle("active", flipbookSpeedMode === "slow");
    if (normBtn) normBtn.classList.toggle("active", flipbookSpeedMode === "normal");
    startFlipbookLoop();
    stepFlipbookTick();
}

function toggleFlipbookOnionSkin() {
    flipbookOnionSkin = !flipbookOnionSkin;
    stepFlipbookTick();
}

function setLeftFrameLayer(layerMode) {
    leftFrameLayerMode = layerMode === "raw" ? "raw" : "pose";
    const btnPose = document.getElementById("btn-left-pose");
    const btnRaw = document.getElementById("btn-left-raw");
    const rawPip = document.getElementById("os-modal-raw-pip");
    if (btnPose) btnPose.classList.toggle("active", leftFrameLayerMode === "pose");
    if (btnRaw) btnRaw.classList.toggle("active", leftFrameLayerMode === "raw");
    if (rawPip) rawPip.classList.toggle("hidden", leftFrameLayerMode !== "raw");
}

function setStroboscopicMode(mode) {
    stroboscopicStackMode = mode === "overlay1to1" ? "overlay1to1" : "layered3d";
    const btn3d = document.getElementById("btn-stack-canvas-3d");
    const btn1to1 = document.getElementById("btn-stack-canvas-1to1");
    if (btn3d) btn3d.classList.toggle("active", stroboscopicStackMode === "layered3d");
    if (btn1to1) btn1to1.classList.toggle("active", stroboscopicStackMode === "overlay1to1");
    stepFlipbookTick();
}

function renderStroboscopicStackCanvas(deck, headIdx) {
    const canvas = document.getElementById("os-stroboscopic-canvas");
    const emptyFlip = document.getElementById("os-modal-flipbook-empty");
    if (!canvas || !Array.isArray(deck) || deck.length === 0) return;

    const ctx = canvas.getContext("2d");
    const W = canvas.width || 960;
    const H = canvas.height || 540;

    // Thu thập cửa sổ trượt tối đa 4 khung hình liên tiếp [t-3, t-2, t-1, t]
    const winStart = Math.max(0, headIdx - 3);
    const windowSlices = [];
    for (let i = winStart; i <= headIdx; i++) {
        if (deck[i]) {
            windowSlices.push({
                entry: deck[i],
                deckIdx: i,
                relOffset: i - headIdx, // -3, -2, -1, 0
                img: getCachedDeckImage(deck[i])
            });
        }
    }

    const readySlices = windowSlices.filter(s => s.img && s.img.complete && s.img.naturalWidth > 0);
    if (readySlices.length === 0) return;

    canvas.classList.remove("hidden");
    if (emptyFlip) emptyFlip.classList.add("hidden");

    // Vẽ nền kỹ thuật số tối kèm lưới tọa độ mảnh
    ctx.fillStyle = "#060911";
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = "rgba(148, 163, 184, 0.07)";
    ctx.lineWidth = 1;
    for (let gx = 48; gx < W; gx += 48) {
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, H);
        ctx.stroke();
    }
    for (let gy = 48; gy < H; gy += 48) {
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.lineTo(W, gy);
        ctx.stroke();
    }

    if (stroboscopicStackMode === "overlay1to1") {
        // CHẾ ĐỘ 2: Chồng khít hệ tọa độ 1:1 (Stroboscopic Multi-Exposure trên cùng 1 khung hình)
        const total = readySlices.length;
        readySlices.forEach((sl, sIdx) => {
            const isHead = sIdx === total - 1;
            ctx.save();
            if (total === 1) {
                ctx.globalAlpha = 1.0;
            } else if (isHead) {
                ctx.globalAlpha = 0.68;
                ctx.globalCompositeOperation = "source-over";
            } else {
                ctx.globalAlpha = 0.24 + (sIdx / total) * 0.22;
                ctx.globalCompositeOperation = sIdx === 0 ? "source-over" : "screen";
            }
            drawImageContain(ctx, sl.img, W, H);
            ctx.restore();
        });

        // Vẽ nhãn đối chứng góc trên trái
        const frameLabels = readySlices.map(s => `#${s.entry.frame_idx}`).join(" + ");
        ctx.save();
        ctx.fillStyle = "rgba(9, 13, 22, 0.88)";
        ctx.strokeStyle = "rgba(16, 185, 129, 0.65)";
        ctx.lineWidth = 1.5;
        ctx.font = "700 12.5px 'Be Vietnam Pro', sans-serif";
        const overlayLabel = `CHỒNG KHÍT TỌA ĐỘ 1:1 · ${readySlices.length} FRAMES: ${frameLabels}`;
        const overlayBoxW = Math.max(360, ctx.measureText(overlayLabel).width + 24);
        ctx.fillRect(14, 14, overlayBoxW, 32);
        ctx.strokeRect(14, 14, overlayBoxW, 32);
        ctx.fillStyle = "#6ee7b7";
        ctx.fillText(overlayLabel, 24, 35);
        ctx.restore();
        return;
    }

    // CHẾ ĐỘ 1 (MẶC ĐỊNH): Chồng Lớp 3D (Layered Stack t-3 -> t) + Đường Nối Quỹ Đạo Động Học Δv
    const total = readySlices.length;
    const slotGeometries = [
        { x: 26,  y: 22,  w: 548, h: 308, alpha: 0.46, stroke: "#38bdf8", badgeBg: "rgba(14, 116, 144, 0.92)" },
        { x: 132, y: 70,  w: 564, h: 317, alpha: 0.64, stroke: "#60a5fa", badgeBg: "rgba(30, 64, 175, 0.92)" },
        { x: 242, y: 120, w: 580, h: 326, alpha: 0.82, stroke: "#f59e0b", badgeBg: "rgba(180, 83, 9, 0.94)" },
        { x: 356, y: 170, w: 576, h: 324, alpha: 1.00, stroke: "#10b981", badgeBg: "rgba(6, 95, 70, 0.96)" }
    ];
    const startGeoIdx = Math.max(0, 4 - total);
    const drawnCenters = [];

    readySlices.forEach((sl, sIdx) => {
        const geo = slotGeometries[startGeoIdx + sIdx] || slotGeometries[slotGeometries.length - 1];
        const isHead = sIdx === total - 1;
        const relTag = sl.relOffset === 0 ? "HIỆN TẠI t" : `QUÁ KHỨ t${sl.relOffset}`;

        ctx.save();
        ctx.globalAlpha = geo.alpha;
        ctx.shadowColor = isHead ? "rgba(16, 185, 129, 0.45)" : "rgba(0, 0, 0, 0.75)";
        ctx.shadowBlur = isHead ? 22 : 14;
        ctx.shadowOffsetX = -6;
        ctx.shadowOffsetY = 5;

        ctx.fillStyle = "#090d16";
        ctx.fillRect(geo.x, geo.y, geo.w, geo.h);
        ctx.drawImage(sl.img, geo.x, geo.y, geo.w, geo.h);
        ctx.restore();

        // Viền khung phân biệt rõ từng lớp thời gian t-3, t-2, t-1, t
        ctx.save();
        ctx.strokeStyle = geo.stroke;
        ctx.lineWidth = isHead ? 3 : 1.75;
        ctx.strokeRect(geo.x, geo.y, geo.w, geo.h);

        // Nhãn ở góc trên-trái của mỗi lớp (không bao giờ bị lớp sau đè khuất)
        const labelText = `${relTag} · #${sl.entry.frame_idx} · ${sl.entry.time_str || "00:00"}`;
        ctx.font = "700 12px 'Be Vietnam Pro', sans-serif";
        const textW = ctx.measureText(labelText).width + 16;
        ctx.fillStyle = geo.badgeBg;
        ctx.fillRect(geo.x + 6, geo.y + 6, textW, 22);
        ctx.strokeStyle = geo.stroke;
        ctx.lineWidth = 1;
        ctx.strokeRect(geo.x + 6, geo.y + 6, textW, 22);
        ctx.fillStyle = "#f8fafc";
        ctx.fillText(labelText, geo.x + 14, geo.y + 21);
        ctx.restore();

        drawnCenters.push({
            cx: geo.x + geo.w * 0.52,
            cy: geo.y + geo.h * 0.48,
            hx: geo.x + geo.w * 0.48,
            hy: geo.y + geo.h * 0.28,
            stroke: geo.stroke,
            frameIdx: sl.entry.frame_idx
        });
    });

    // Vẽ đường nối quỹ đạo động học Δv xuyên qua các lớp khung hình (t-3 ➔ t-2 ➔ t-1 ➔ t)
    if (drawnCenters.length >= 2) {
        ctx.save();
        // Đường quỹ đạo trọng tâm cơ thể
        ctx.beginPath();
        drawnCenters.forEach((pt, idx) => {
            if (idx === 0) ctx.moveTo(pt.cx, pt.cy);
            else ctx.lineTo(pt.cx, pt.cy);
        });
        ctx.strokeStyle = "#fbbf24";
        ctx.lineWidth = 2.75;
        ctx.setLineDash([6, 4]);
        ctx.stroke();

        // Đường quỹ đạo khớp vai / đầu
        ctx.beginPath();
        drawnCenters.forEach((pt, idx) => {
            if (idx === 0) ctx.moveTo(pt.hx, pt.hy);
            else ctx.lineTo(pt.hx, pt.hy);
        });
        ctx.strokeStyle = "#34d399";
        ctx.lineWidth = 2.25;
        ctx.setLineDash([]);
        ctx.stroke();

        // Vẽ các nút khớp nối tại mỗi lát cắt thời gian
        drawnCenters.forEach((pt, idx) => {
            const isLast = idx === drawnCenters.length - 1;
            ctx.beginPath();
            ctx.arc(pt.cx, pt.cy, isLast ? 6 : 4.5, 0, Math.PI * 2);
            ctx.fillStyle = isLast ? "#10b981" : "#fbbf24";
            ctx.fill();
            ctx.lineWidth = 1.5;
            ctx.strokeStyle = "#060911";
            ctx.stroke();
        });
        ctx.restore();
    }

    // Hộp chú thích đường di chuyển ở góc dưới trái của Canvas
    const firstF = readySlices[0].entry;
    const lastF = readySlices[readySlices.length - 1].entry;
    const deltaFrames = Math.max(1, Number(lastF.frame_idx || 0) - Number(firstF.frame_idx || 0));
    ctx.save();
    ctx.fillStyle = "rgba(9, 13, 22, 0.92)";
    ctx.strokeStyle = "rgba(56, 189, 248, 0.55)";
    ctx.lineWidth = 1.25;
    ctx.font = "700 11.5px 'Be Vietnam Pro', sans-serif";
    const trajText = `ĐƯỜNG DI CHUYỂN QUA ${readySlices.length} LỚP · ${deltaFrames} FRAMES`;
    const trajBoxW = Math.max(300, ctx.measureText(trajText).width + 24);
    ctx.fillRect(14, H - 44, trajBoxW, 30);
    ctx.strokeRect(14, H - 44, trajBoxW, 30);
    ctx.fillStyle = "#38bdf8";
    ctx.fillText(trajText, 24, H - 25);
    ctx.restore();
}

function stepFlipbookTick() {
    const modal = document.getElementById("os-live-pipeline-modal");
    if (!modal || modal.classList.contains("hidden")) return;
    if (!latestPipelineLiveState || !Array.isArray(latestPipelineLiveState.frame_deck)) return;
    const deck = latestPipelineLiveState.frame_deck;
    if (deck.length === 0) return;

    let idx = 0;
    if (pinnedConveyorFrameIdx !== null && deck[pinnedConveyorFrameIdx]) {
        idx = pinnedConveyorFrameIdx;
        flipbookLastFrameIdx = Number(deck[idx].frame_idx || 0);
    } else if (!latestPipelineLiveState.is_completed) {
        // Khi đang nạp và xử lý trực tiếp: chỉ tiến về phía trước theo frame_idx mới nhất,
        // không quay vòng ngược về khung đầu để tránh cảm giác lặp lại khi chờ khung mới.
        const nextForwardIdx = deck.findIndex(f => Number(f.frame_idx || 0) > flipbookLastFrameIdx);
        if (nextForwardIdx !== -1) {
            idx = nextForwardIdx;
        } else {
            idx = deck.length - 1;
        }
        flipbookCursorIdx = idx;
        flipbookLastFrameIdx = Number(deck[idx].frame_idx || 0);
    } else {
        // Khi đã hoàn tất 100%: phát tuần tự mượt mà qua 10 khung hình cuối và giữ nhịp nghỉ ngắn ở khung cuối trước khi lặp
        if (flipbookCursorIdx >= deck.length - 1) {
            if (flipbookEndHoldTicks < 2) {
                flipbookEndHoldTicks += 1;
                idx = deck.length - 1;
            } else {
                flipbookEndHoldTicks = 0;
                flipbookCursorIdx = 0;
                idx = 0;
            }
        } else {
            flipbookCursorIdx = (flipbookCursorIdx + 1) % deck.length;
            idx = flipbookCursorIdx;
        }
        flipbookLastFrameIdx = Number(deck[idx].frame_idx || 0);
    }

    const cur = deck[idx];
    if (!cur) return;

    // 1. Đồng bộ Cột Trái (1 khung đơn lẻ tại đúng thời điểm t) với Cột Phải (chồng 4 khung t-3 ➔ t)
    updateLeftSingleFrameInspector(cur, latestPipelineLiveState);

    // 2. Vẽ Khối Chồng Đa Khung Liên Tiếp (t-3 ➔ t) trên #os-stroboscopic-canvas
    renderStroboscopicStackCanvas(deck, idx);

    const winStart = Math.max(0, idx - 3);
    const firstWinFrame = deck[winStart] || cur;
    const winCount = idx - winStart + 1;
    const frameSpanIds = deck.slice(winStart, idx + 1).map(f => `#${f.frame_idx}`).join(" ➔ ");

    safeSetText(
        "os-flipbook-step-label",
        `Cửa sổ chồng ${winCount} khung: ${frameSpanIds} · Mốc ${cur.time_str || "00:00"}`
    );
    safeSetText(
        "os-tensor-active-readout",
        `Đang ghép ${winCount} khung liên tiếp [${frameSpanIds}] để theo dõi hướng và tốc độ cử động tại bước ${idx + 1}/${deck.length}`
    );

    const idsList = formatActiveIdsText(cur.active_ids, cur.persons);
    safeSetText(
        "os-modal-static-limit",
        `Tại riêng Khung #${cur.frame_idx} (${cur.time_str || "00:00"}): Chỉ thấy vị trí đứng yên của ${idsList} tại một khoảnh khắc, chưa thể biết chủ thể đang đứng yên hay đang vung tay nhanh.`
    );
    safeSetText(
        "os-modal-dynamic-gain",
        `Khi ghép liên tiếp ${winCount} khung (${frameSpanIds}): Hệ thống nối được đường đi của tay, đầu và thân người để xác định rõ hướng di chuyển và mức độ va chạm của ${idsList}.`
    );

    const dotsEl = document.getElementById("os-flipbook-dots");
    if (dotsEl) {
        if (dotsEl.children.length !== deck.length) {
            dotsEl.innerHTML = deck
                .map((_, dIdx) => `<span class="flip-step-dot${dIdx === idx ? " active" : ""}"></span>`)
                .join("");
        } else {
            Array.from(dotsEl.children).forEach((dotEl, dIdx) => {
                dotEl.classList.toggle("active", dIdx === idx);
            });
        }
    }

    // 3. Đồng bộ đánh dấu Cửa Sổ Trượt 4 Khung [idx-3 .. idx] trên Ma Trận 10 Cột bên dưới
    const cascadeEl = document.getElementById("os-conveyor-cascade-fan");
    if (cascadeEl) {
        const cards = cascadeEl.querySelectorAll(".os-frame-card");
        cards.forEach((cardEl, cIdx) => {
            cardEl.classList.toggle("flip-active-card", cIdx === idx);
            cardEl.classList.toggle("in-stack-window", cIdx >= winStart && cIdx <= idx);
        });
    }
}

function openLivePipelineModal() {
    const modal = document.getElementById("os-live-pipeline-modal");
    if (!modal) return;
    pinnedConveyorFrameIdx = null;
    flipbookEndHoldTicks = 0;
    modal.classList.remove("hidden");
    if (latestPipelineLiveState) {
        renderLivePipelineModalDOM(latestPipelineLiveState);
    }
    startFlipbookLoop();
    stepFlipbookTick();
}

function closeLivePipelineModal(e) {
    if (e && e.target && e.target !== e.currentTarget && !e.target.classList.contains("modal-close-btn") && !e.target.classList.contains("btn-primary")) {
        return;
    }
    const modal = document.getElementById("os-live-pipeline-modal");
    if (modal) modal.classList.add("hidden");
    pinnedConveyorFrameIdx = null;
    stopFlipbookLoop();
}

function updateLivePipelineModal(stateObj) {
    if (!stateObj) return;
    // Preserve previous frame_deck if current poll packet has empty deck during final stage transition
    if ((!stateObj.frame_deck || stateObj.frame_deck.length === 0) && latestPipelineLiveState && latestPipelineLiveState.frame_deck && latestPipelineLiveState.frame_deck.length > 0) {
        stateObj.frame_deck = latestPipelineLiveState.frame_deck;
    }
    if ((!stateObj.trace_logs || stateObj.trace_logs.length === 0) && latestPipelineLiveState && latestPipelineLiveState.trace_logs && latestPipelineLiveState.trace_logs.length > 0) {
        stateObj.trace_logs = latestPipelineLiveState.trace_logs;
    }
    // Reset forward tracker if a new video job starts from a lower frame index
    if (Array.isArray(stateObj.frame_deck) && stateObj.frame_deck.length > 0) {
        const newestIdx = Number(stateObj.frame_deck[stateObj.frame_deck.length - 1].frame_idx || 0);
        if (newestIdx < flipbookLastFrameIdx) {
            flipbookLastFrameIdx = -1;
            flipbookCursorIdx = 0;
            lastRenderedDeckSignature = "";
        }
    }
    latestPipelineLiveState = stateObj;

    const modal = document.getElementById("os-live-pipeline-modal");
    if (modal && !modal.classList.contains("hidden")) {
        renderLivePipelineModalDOM(stateObj);
    }
}

function renderLivePipelineModalDOM(st) {
    const statusBadge = document.getElementById("os-modal-status-badge");
    const pulseDot = document.getElementById("os-modal-pulse-dot");
    if (statusBadge) {
        if (st.is_completed) {
            statusBadge.textContent = "ĐÃ HOÀN TẤT 100%";
            statusBadge.className = "badge badge-safe mono";
            if (pulseDot) pulseDot.style.opacity = "0.4";
        } else {
            statusBadge.textContent = `ĐANG XỬ LÝ TRỰC TIẾP · ${st.progress_pct || 0}%`;
            statusBadge.className = "badge badge-safe mono";
            if (pulseDot) pulseDot.style.opacity = "1";
        }
    }

    safeSetText("os-modal-fps", `${st.current_fps || 0} FPS`);
    safeSetText("os-modal-ms", `${st.ms_per_frame || '--'} ms/frame`);
    safeSetText("os-modal-mutex", `${Number(st.mutex_locks || 0).toLocaleString()} lượt`);
    safeSetText("os-modal-cond", `${Number(st.cond_signals || 0).toLocaleString()} / ${Number(st.cond_waits || 0).toLocaleString()}`);

    const qMax = Math.max(1, st.q_max || 16);
    const rawQ = st.raw_q || 0;
    const wrQ = st.writer_q || 0;
    safeSetText("os-modal-rawbuf-text", `${rawQ} / ${qMax}`);
    safeSetText("os-modal-writerbuf-text", `${wrQ} / ${qMax}`);

    const rawBar = document.getElementById("os-modal-rawbuf-bar");
    const wrBar = document.getElementById("os-modal-writerbuf-bar");
    if (rawBar) rawBar.style.width = `${Math.min(100, Math.round((rawQ / qMax) * 100))}%`;
    if (wrBar) wrBar.style.width = `${Math.min(100, Math.round((wrQ / qMax) * 100))}%`;

    const deck = st.frame_deck || [];
    if (deck.length === 0) return;

    const activeEntry = (pinnedConveyorFrameIdx !== null && deck[pinnedConveyorFrameIdx])
        ? deck[pinnedConveyorFrameIdx]
        : deck[deck.length - 1];

    updateLeftSingleFrameInspector(activeEntry, st);

    // Incremental DOM update for Bottom Full-Width Cinema Filmstrip (prevents flickering & image teardown)
    const cascadeEl = document.getElementById("os-conveyor-cascade-fan");
    if (cascadeEl) {
        const deckSig = deck.map(f => f.frame_idx).join(",");
        if (deckSig !== lastRenderedDeckSignature || cascadeEl.children.length !== deck.length) {
            lastRenderedDeckSignature = deckSig;
            const existingMap = new Map();
            Array.from(cascadeEl.querySelectorAll(".os-frame-card")).forEach(el => {
                const fKey = el.getAttribute("data-frame-idx");
                if (fKey) existingMap.set(fKey, el);
            });

            const activeHighlightIdx = pinnedConveyorFrameIdx !== null
                ? pinnedConveyorFrameIdx
                : Math.min(deck.length - 1, Math.max(0, flipbookCursorIdx));
            const winStart = Math.max(0, activeHighlightIdx - 3);

            const fragment = document.createDocumentFragment();
            deck.forEach((f, idx) => {
                // Pre-warm image cache for smooth multi-frame canvas stacking
                getCachedDeckImage(f);

                const fKey = String(f.frame_idx);
                let cardEl = existingMap.get(fKey);
                if (!cardEl) {
                    cardEl = document.createElement("div");
                    cardEl.className = "os-frame-card os-frame-card-enter";
                    cardEl.setAttribute("data-frame-idx", fKey);
                    const src = formatImgDataUrl(f.pose_b64 || f.raw_b64);
                    cardEl.innerHTML = `
                        <img src="${src}" alt="Annotated frame ${f.frame_idx}" decoding="async" />
                        <span class="os-frame-card-tag mono">#${f.frame_idx} · ${escapeHtml(f.time_str || '00:00')}</span>
                        <span class="os-frame-card-step mono">t${idx + 1}</span>
                        <div class="os-frame-card-foot mono">
                            <span>${f.persons || 0} người</span>
                        </div>
                    `;
                } else {
                    cardEl.classList.remove("os-frame-card-enter");
                    const stepSpan = cardEl.querySelector(".os-frame-card-step");
                    if (stepSpan) stepSpan.textContent = `t${idx + 1}`;
                }
                cardEl.setAttribute("data-deck-idx", String(idx));
                cardEl.classList.toggle("flip-active-card", idx === activeHighlightIdx);
                cardEl.classList.toggle("in-stack-window", idx >= winStart && idx <= activeHighlightIdx);
                cardEl.onmouseenter = () => previewConveyorFrame(idx);
                cardEl.onmouseleave = () => releaseConveyorFrame();
                cardEl.onclick = () => previewConveyorFrame(idx);
                fragment.appendChild(cardEl);
            });
            cascadeEl.replaceChildren(fragment);
        }
    }

    if (!flipbookTimer) {
        startFlipbookLoop();
    }
    stepFlipbookTick();
}

function updateLeftSingleFrameInspector(f, st) {
    if (!f) return;
    const liveImg = document.getElementById("os-modal-live-img");
    const emptyBox = document.getElementById("os-modal-viewport-empty");
    const rawPip = document.getElementById("os-modal-raw-pip");
    const rawCompareImg = document.getElementById("os-modal-raw-compare-img");

    const poseSrc = formatImgDataUrl(f.pose_b64 || f.raw_b64);
    const rawSrc = formatImgDataUrl(f.raw_b64 || f.pose_b64);

    if (liveImg && poseSrc) {
        if (liveImg.getAttribute("data-frame-idx") !== String(f.frame_idx)) {
            liveImg.src = poseSrc;
            liveImg.setAttribute("data-frame-idx", String(f.frame_idx));
        }
        liveImg.classList.remove("hidden");
        if (emptyBox) emptyBox.classList.add("hidden");
    }
    if (rawPip && rawCompareImg && rawSrc) {
        if (rawCompareImg.getAttribute("data-frame-idx") !== String(f.frame_idx)) {
            rawCompareImg.src = rawSrc;
            rawCompareImg.setAttribute("data-frame-idx", String(f.frame_idx));
        }
        rawPip.classList.toggle("hidden", leftFrameLayerMode !== "raw");
    }

    const totalF = (st && st.total_frames) || f.total_frames || 0;
    safeSetText("os-modal-frame-counter", `Frame #${f.frame_idx || 0} / ${totalF}`);
    safeSetText("os-modal-time-readout", f.time_str || "00:00");
    const idsList = formatActiveIdsText(f.active_ids, f.persons);
    safeSetText("os-modal-hud-ids", `Chủ thể: ${idsList}`);
    safeSetText("os-modal-hud-latency", `Thời gian xử lý: ${f.latency_ms || (st && st.ms_per_frame) || '--'} ms/frame`);
}

function previewConveyorFrame(deckIdx) {
    if (!latestPipelineLiveState || !latestPipelineLiveState.frame_deck) return;
    const f = latestPipelineLiveState.frame_deck[deckIdx];
    if (!f) return;
    pinnedConveyorFrameIdx = deckIdx;
    updateLeftSingleFrameInspector(f, latestPipelineLiveState);
    stepFlipbookTick();
}

function releaseConveyorFrame() {
    pinnedConveyorFrameIdx = null;
}

// ==============================================================================
// OS EXPERIMENTAL TELEMETRY SERVICES
// ==============================================================================
let activeLabScenario = "buffer"; // "buffer" | "deadlock" | "memory"
let currentLabBufferPolicy = "drop_oldest";
let labWatchdogInterval = null;
let labWatchdogSeconds = 3.0;

function openOSExperimentModal() {
    const modal = document.getElementById("os-experiment-modal");
    if (!modal) return;
    modal.classList.remove("hidden");
    switchLabScenario(activeLabScenario || "buffer");
}

function closeOSExperimentModal(e) {
    if (e && e.target && e.target !== e.currentTarget && !e.target.classList.contains("modal-close-btn") && !e.target.classList.contains("btn-primary")) {
        return;
    }
    const modal = document.getElementById("os-experiment-modal");
    if (modal) modal.classList.add("hidden");
    if (labWatchdogInterval) {
        clearInterval(labWatchdogInterval);
        labWatchdogInterval = null;
    }
}

function switchLabScenario(scenarioId) {
    activeLabScenario = scenarioId;
    const tabBufferBtn = document.getElementById("tab-lab-buffer-btn");
    const tabDeadlockBtn = document.getElementById("tab-lab-deadlock-btn");
    const tabMemoryBtn = document.getElementById("tab-lab-memory-btn");
    const panelBuffer = document.getElementById("lab-scenario-buffer");
    const panelDeadlock = document.getElementById("lab-scenario-deadlock");
    const panelMemory = document.getElementById("lab-scenario-memory");

    if (tabBufferBtn) tabBufferBtn.classList.toggle("active", scenarioId === "buffer");
    if (tabDeadlockBtn) tabDeadlockBtn.classList.toggle("active", scenarioId === "deadlock");
    if (tabMemoryBtn) tabMemoryBtn.classList.toggle("active", scenarioId === "memory");

    if (panelBuffer) panelBuffer.classList.toggle("active", scenarioId === "buffer");
    if (panelDeadlock) panelDeadlock.classList.toggle("active", scenarioId === "deadlock");
    if (panelMemory) panelMemory.classList.toggle("active", scenarioId === "memory");

    if (scenarioId === "buffer") {
        fetchLabBufferTelemetry();
    } else if (scenarioId === "deadlock") {
        pollLabDeadlockStatus();
    } else if (scenarioId === "memory") {
        runLabMemorySim("fifo");
    }
}

// SCENARIO 1: BUFFERBLOAT & BOUNDED BUFFER
async function fetchLabBufferTelemetry() {
    try {
        const resp = await fetch("/api/os_lab/scenarios/buffer");
        if (!resp.ok) return;
        const data = await resp.json();
        updateLabBufferDOM(data);
    } catch (e) {
        console.error("fetchLabBufferTelemetry error:", e);
    }
}

function updateLabBufferDOM(data) {
    if (!data) return;
    safeSetText("lab-buf-cap-val", `N = ${data.capacity}`);
    safeSetText("lab-buf-delay-val", `${data.consumer_delay_ms} ms`);
    safeSetText("lab-buf-policy-badge", data.policy === "block_producer" ? "Block-Producer" : "Drop-Oldest");

    const capSlider = document.getElementById("lab-buf-cap-slider");
    if (capSlider && document.activeElement !== capSlider) capSlider.value = data.capacity;
    const delaySlider = document.getElementById("lab-buf-delay-slider");
    if (delaySlider && document.activeElement !== delaySlider) delaySlider.value = data.consumer_delay_ms;

    const btnDrop = document.getElementById("btn-pol-drop");
    const btnBlock = document.getElementById("btn-pol-block");
    if (btnDrop) btnDrop.classList.toggle("active-toggle", data.policy === "drop_oldest");
    if (btnBlock) btnBlock.classList.toggle("active-toggle", data.policy === "block_producer");

    safeSetText("lab-res-queue", `${data.queue_fill} / ${data.capacity} (${data.queue_fill_pct}%)`);
    safeSetText("lab-res-latency", `${data.latency_ms} ms`);
    safeSetText("lab-res-drop", `${data.drop_rate_pct}%`);
    safeSetText("lab-res-ram", `${data.ram_usage_mb} MB / ${data.ram_ceiling_mb} MB`);

    const fidelityEl = document.getElementById("lab-res-fidelity");
    if (fidelityEl) {
        fidelityEl.textContent = data.status_badge || "HOÀN HẢO";
        fidelityEl.className = `badge ${data.badge_class || "badge-safe"} mono`;
    }
    safeSetText("lab-res-score", `${data.threat_score} / 10`);
    safeSetText("lab-res-diagnosis", data.ai_diagnosis || "--");
}

let labBufferDebounceTimer = null;
function onLabBufferKnobChange() {
    const capSlider = document.getElementById("lab-buf-cap-slider");
    const delaySlider = document.getElementById("lab-buf-delay-slider");
    const capVal = capSlider ? parseInt(capSlider.value, 10) : 16;
    const delayVal = delaySlider ? parseInt(delaySlider.value, 10) : 0;

    safeSetText("lab-buf-cap-val", `N = ${capVal}`);
    safeSetText("lab-buf-delay-val", `${delayVal} ms`);

    clearTimeout(labBufferDebounceTimer);
    labBufferDebounceTimer = setTimeout(async () => {
        try {
            const resp = await fetch("/api/os_lab/scenarios/buffer", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    capacity: capVal,
                    consumer_delay_ms: delayVal,
                    policy: currentLabBufferPolicy
                })
            });
            if (resp.ok) {
                const data = await resp.json();
                updateLabBufferDOM(data);
            }
        } catch (e) {
            console.error("onLabBufferKnobChange error:", e);
        }
    }, 120);
}

async function setLabBufferPolicy(policy) {
    currentLabBufferPolicy = policy;
    const capSlider = document.getElementById("lab-buf-cap-slider");
    const delaySlider = document.getElementById("lab-buf-delay-slider");
    const capVal = capSlider ? parseInt(capSlider.value, 10) : 16;
    const delayVal = delaySlider ? parseInt(delaySlider.value, 10) : 0;

    try {
        const resp = await fetch("/api/os_lab/scenarios/buffer", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                capacity: capVal,
                consumer_delay_ms: delayVal,
                policy: currentLabBufferPolicy
            })
        });
        if (resp.ok) {
            const data = await resp.json();
            updateLabBufferDOM(data);
        }
    } catch (e) {
        console.error("setLabBufferPolicy error:", e);
    }
}

async function applyLabBufferPreset(cap, delay, policy) {
    currentLabBufferPolicy = policy;
    const btnBalanced = document.getElementById("btn-lab-pre-balanced");
    const btnBloat = document.getElementById("btn-lab-pre-bloat");
    const btnDrop = document.getElementById("btn-lab-pre-drop");

    if (btnBalanced) btnBalanced.classList.toggle("active-preset", cap === 16 && delay === 0);
    if (btnBloat) btnBloat.classList.toggle("active-preset", cap === 48 && delay === 85);
    if (btnDrop) btnDrop.classList.toggle("active-preset", cap === 2 && delay === 45);

    try {
        const resp = await fetch("/api/os_lab/scenarios/buffer", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                capacity: cap,
                consumer_delay_ms: delay,
                policy: policy
            })
        });
        if (resp.ok) {
            const data = await resp.json();
            updateLabBufferDOM(data);
        }
    } catch (e) {
        console.error("applyLabBufferPreset error:", e);
    }
}

// SCENARIO 2: DEADLOCK & RESOURCE ALLOCATION GRAPH (RAG)
async function triggerLabDeadlock() {
    const triggerBtn = document.getElementById("btn-trigger-deadlock");
    const resolveBtn = document.getElementById("btn-resolve-deadlock");
    if (triggerBtn) triggerBtn.disabled = true;
    if (resolveBtn) resolveBtn.disabled = false;

    try {
        const resp = await fetch("/api/os_lab/scenarios/deadlock/trigger", { method: "POST" });
        if (resp.ok) {
            const data = await resp.json();
            updateLabDeadlockDOM(data);
            startLabWatchdogCountdown(3.0);
        }
    } catch (e) {
        console.error("triggerLabDeadlock error:", e);
        if (triggerBtn) triggerBtn.disabled = false;
    }
}

async function resolveLabDeadlock(method = "banker_preemption") {
    const resolveBtn = document.getElementById("btn-resolve-deadlock");
    if (resolveBtn) resolveBtn.disabled = true;

    try {
        const resp = await fetch("/api/os_lab/scenarios/deadlock/resolve", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ method: method })
        });
        if (resp.ok) {
            const data = await resp.json();
            stopLabWatchdogCountdown();
            updateLabDeadlockDOM(data);
            const triggerBtn = document.getElementById("btn-trigger-deadlock");
            if (triggerBtn) triggerBtn.disabled = false;
        }
    } catch (e) {
        console.error("resolveLabDeadlock error:", e);
    }
}

async function pollLabDeadlockStatus() {
    try {
        const resp = await fetch("/api/os_lab/scenarios/deadlock");
        if (resp.ok) {
            const data = await resp.json();
            updateLabDeadlockDOM(data);
        }
    } catch (e) {
        console.error("pollLabDeadlockStatus error:", e);
    }
}

function startLabWatchdogCountdown(initialSec = 3.0) {
    stopLabWatchdogCountdown();
    let remaining = initialSec;
    const timerEl = document.getElementById("lab-watchdog-timer");
    const barEl = document.getElementById("lab-watchdog-bar");

    labWatchdogInterval = setInterval(async () => {
        remaining -= 0.1;
        if (remaining <= 0) {
            remaining = 0;
            stopLabWatchdogCountdown();
            await pollLabDeadlockStatus();
            const triggerBtn = document.getElementById("btn-trigger-deadlock");
            const resolveBtn = document.getElementById("btn-resolve-deadlock");
            if (triggerBtn) triggerBtn.disabled = false;
            if (resolveBtn) resolveBtn.disabled = true;
        }
        if (timerEl) timerEl.textContent = `${remaining.toFixed(1)}s`;
        if (barEl) {
            const pct = Math.round(((3.0 - remaining) / 3.0) * 100);
            barEl.style.width = `${pct}%`;
        }
    }, 100);
}

function stopLabWatchdogCountdown() {
    if (labWatchdogInterval) {
        clearInterval(labWatchdogInterval);
        labWatchdogInterval = null;
    }
    const timerEl = document.getElementById("lab-watchdog-timer");
    const barEl = document.getElementById("lab-watchdog-bar");
    if (timerEl) timerEl.textContent = "3.0s";
    if (barEl) barEl.style.width = "0%";
}

function updateLabDeadlockDOM(data) {
    if (!data) return;
    safeSetText("lab-dl-video-state", data.video_state || "--");
    safeSetText("lab-dl-cycle", data.cycle_detected ? "Chu trình phát hiện: T1 ➔ R2 ➔ T2 ➔ R1 ➔ T1 (Deadlock!)" : "Không có chu trình (An toàn)");
    safeSetText("lab-dl-ai-impact", data.resolution_reason || data.ai_impact || "--");

    const statusBadge = document.getElementById("lab-rag-status-badge");
    if (statusBadge) {
        if (data.deadlock_state === "DEADLOCK_ACTIVE") {
            statusBadge.textContent = "CHU TRÌNH CHỜ VÒNG TRÒN (DEADLOCK)";
            statusBadge.className = "badge badge-danger mono";
        } else if (data.deadlock_state === "RESOLVED") {
            statusBadge.textContent = "ĐÃ GỠ BẾ TẮC (RESOLVED)";
            statusBadge.className = "badge badge-safe mono";
        } else {
            statusBadge.textContent = "KHÔNG BẾ TẮC (NORMAL)";
            statusBadge.className = "badge badge-safe mono";
        }
    }

    renderRAGGraph(data.rag_nodes || [], data.rag_edges || [], data.cycle_detected || false);
}

function renderRAGGraph(nodes, edges, cycleDetected) {
    const svg = document.getElementById("os-rag-svg");
    if (!svg) return;

    const cs = getComputedStyle(document.documentElement);
    const bgNodeThread = cs.getPropertyValue("--bg-surface-elevated").trim() || "#212225";
    const bgNodeResource = cs.getPropertyValue("--bg-surface").trim() || "#18191b";
    const strokeNormal = cs.getPropertyValue("--border-strong").trim() || "#43484e";
    const textPrimary = cs.getPropertyValue("--text-primary").trim() || "#ecedee";
    const textMuted = cs.getPropertyValue("--text-secondary").trim() || "#9ba1a6";
    const colPrimary = cs.getPropertyValue("--accent-primary").trim() || "#3e63dd";
    const colDanger = cs.getPropertyValue("--accent-crimson").trim() || "#e5484d";
    const colSafe = cs.getPropertyValue("--accent-emerald").trim() || "#30a46c";

    let html = `
        <defs>
            <marker id="arrow-normal" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 1 L 10 5 L 0 9 z" fill="${colPrimary}" />
            </marker>
            <marker id="arrow-cycle" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                <path d="M 0 1 L 10 5 L 0 9 z" fill="${colDanger}" />
            </marker>
            <marker id="arrow-resolved" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 1 L 10 5 L 0 9 z" fill="${colSafe}" />
            </marker>
        </defs>
    `;

    // Edges
    if (cycleDetected) {
        html += `<path d="M 162 60 L 452 60" stroke="${colDanger}" stroke-width="2.5" class="rag-edge-cycle" fill="none" marker-end="url(#arrow-cycle)" />`;
        html += `<text x="307" y="52" fill="${colDanger}" font-size="10.5" font-family="'Be Vietnam Pro', sans-serif" font-weight="700" text-anchor="middle">T1 YÊU CẦU R2</text>`;

        html += `<path d="M 515 92 L 515 120" stroke="${colDanger}" stroke-width="2.5" class="rag-edge-cycle" fill="none" marker-end="url(#arrow-cycle)" />`;
        html += `<text x="525" y="112" fill="${colDanger}" font-size="10.5" font-family="'Be Vietnam Pro', sans-serif" font-weight="700">R2 ĐANG GIỮ BỞI T2</text>`;

        html += `<path d="M 483 160 L 193 160" stroke="${colDanger}" stroke-width="2.5" class="rag-edge-cycle" fill="none" marker-end="url(#arrow-cycle)" />`;
        html += `<text x="338" y="174" fill="${colDanger}" font-size="10.5" font-family="'Be Vietnam Pro', sans-serif" font-weight="700" text-anchor="middle">T2 YÊU CẦU R1</text>`;

        html += `<path d="M 130 128 L 130 100" stroke="${colDanger}" stroke-width="2.5" class="rag-edge-cycle" fill="none" marker-end="url(#arrow-cycle)" />`;
        html += `<text x="140" y="118" fill="${colDanger}" font-size="10.5" font-family="'Be Vietnam Pro', sans-serif" font-weight="700">R1 ĐANG GIỮ BỞI T1</text>`;
    } else {
        html += `<path d="M 162 60 L 452 60" stroke="${colPrimary}" stroke-width="1.8" stroke-dasharray="4 3" fill="none" marker-end="url(#arrow-normal)" />`;
        html += `<text x="307" y="52" fill="${colPrimary}" font-size="10" font-family="'Be Vietnam Pro', sans-serif" text-anchor="middle">Hàng đợi điều phối an toàn</text>`;

        html += `<path d="M 483 160 L 193 160" stroke="${colSafe}" stroke-width="2" fill="none" marker-end="url(#arrow-resolved)" />`;
        html += `<text x="338" y="175" fill="${colSafe}" font-size="10" font-family="'Be Vietnam Pro', sans-serif" text-anchor="middle">Tuần tự giải phóng khóa</text>`;
    }

    // Node T1 (Thread Circle)
    html += `
        <circle cx="130" cy="60" r="32" fill="${bgNodeThread}" stroke="${cycleDetected ? colDanger : colPrimary}" stroke-width="2" />
        <text x="130" y="56" fill="${textPrimary}" font-size="11" font-weight="700" text-anchor="middle">T1</text>
        <text x="130" y="70" fill="${textMuted}" font-size="9" text-anchor="middle">AI Worker</text>
    `;

    // Node R2 (Resource Rect)
    html += `
        <rect x="460" y="28" width="110" height="64" rx="3" fill="${bgNodeResource}" stroke="${cycleDetected ? colDanger : strokeNormal}" stroke-width="1.5" />
        <text x="515" y="54" fill="${textPrimary}" font-size="11" font-weight="700" text-anchor="middle">R2 · GPU</text>
        <text x="515" y="72" fill="${cycleDetected ? colDanger : textMuted}" font-size="9.5" text-anchor="middle">${cycleDetected ? 'Khóa bị tranh chấp' : 'Khóa tài nguyên'}</text>
    `;

    // Node T2 (Thread Circle)
    html += `
        <circle cx="515" cy="160" r="32" fill="${bgNodeThread}" stroke="${cycleDetected ? colDanger : colPrimary}" stroke-width="2" />
        <text x="515" y="156" fill="${textPrimary}" font-size="11" font-weight="700" text-anchor="middle">T2</text>
        <text x="515" y="170" fill="${textMuted}" font-size="9" text-anchor="middle">Writer Stream</text>
    `;

    // Node R1 (Resource Rect)
    html += `
        <rect x="75" y="128" width="110" height="64" rx="6" fill="${bgNodeResource}" stroke="${cycleDetected ? '#ef4444' : strokeNormal}" stroke-width="2" />
        <text x="130" y="154" fill="${textPrimary}" font-size="11" font-weight="700" text-anchor="middle">R1 (Buffer)</text>
        <text x="130" y="172" fill="${cycleDetected ? '#f87171' : textMuted}" font-size="9.5" text-anchor="middle">${cycleDetected ? 'Khóa bị giữ kín' : 'Khóa hàng đợi đệm'}</text>
    `;

    svg.innerHTML = html;
}

// SCENARIO 3: KEYFRAME MEMORY EVICTION SIMULATOR (FIFO VS THREAT-PRIORITY)
async function runLabMemorySim(policy = "fifo") {
    const btnFifo = document.getElementById("btn-mem-fifo");
    const btnPriority = document.getElementById("btn-mem-priority");
    if (btnFifo) btnFifo.classList.toggle("active-toggle", policy === "fifo");
    if (btnPriority) btnPriority.classList.toggle("active-toggle", policy !== "fifo");

    try {
        const resp = await fetch("/api/os_lab/scenarios/memory_eviction", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ policy: policy })
        });
        if (resp.ok) {
            const data = await resp.json();
            updateLabMemoryDOM(data);
        }
    } catch (e) {
        console.error("runLabMemorySim error:", e);
    }
}

function updateLabMemoryDOM(data) {
    if (!data) return;
    safeSetText("lab-mem-policy-badge", `Chính sách: ${data.policy_name}`);

    // Render 3 RAM Slots
    const slotsGrid = document.getElementById("lab-ram-slots-grid");
    if (slotsGrid && Array.isArray(data.final_slots)) {
        slotsGrid.innerHTML = data.final_slots.map((s, idx) => {
            const isCombat = s.is_combat || s.threat_score >= 8.0;
            const cardClass = isCombat ? "slot-combat" : "slot-calm";
            const badgeClass = isCombat ? "badge-danger" : "badge-safe";
            return `
                <div class="os-ram-slot-card ${cardClass}">
                    <div class="os-ram-slot-top">
                        <span class="slot-index-badge mono">RAM SLOT #${idx + 1}</span>
                        <span class="badge ${badgeClass} mono">${s.threat_score.toFixed(1)} / 10</span>
                    </div>
                    <strong class="slot-frame-title mono">${s.id} · ${s.time}</strong>
                    <span class="slot-action-desc">${escapeHtml(s.action)}</span>
                </div>
            `;
        }).join("");
    }

    // Render Timeline Eviction Table
    const tableBody = document.getElementById("lab-mem-table-body");
    if (tableBody && Array.isArray(data.slots_log)) {
        tableBody.innerHTML = data.slots_log.map(item => {
            const isEvictLoss = item.evicted_frame === "KF-02";
            const heldSpan = item.held_combat_frame
                ? `<span class="badge badge-safe mono" style="font-size: 9.5px;">CÒN TRONG RAM (KF-02)</span>`
                : `<span class="badge badge-danger mono" style="font-size: 9.5px;">MẤT DỮ LIỆU BẠO LỰC</span>`;
            return `
                <tr>
                    <td class="mono">#${item.step}</td>
                    <td class="mono"><strong>${item.incoming_frame}</strong> (${item.incoming_score.toFixed(1)})</td>
                    <td>${item.incoming_score >= 8.0 ? '<span class="badge badge-danger mono" style="font-size: 9.5px;">Xung đột đỉnh</span>' : '<span class="badge badge-safe mono" style="font-size: 9.5px;">Bình thường</span>'}</td>
                    <td class="mono" style="${isEvictLoss ? 'color: var(--accent-crimson); font-weight: 700;' : ''}">${item.evicted_frame}</td>
                    <td class="mono">[${item.ram_slots.join(", ")}]</td>
                    <td>${heldSpan}</td>
                </tr>
            `;
        }).join("");
    }

    // Render Verdict Box
    safeSetText("lab-mem-verdict-title", data.gemini_verdict || "--");
    safeSetText("lab-mem-verdict-desc", data.gemini_explanation || "--");
    safeSetText("lab-mem-verdict-critique", data.policy_critique || "--");

    const verdictBadge = document.getElementById("lab-mem-verdict-badge");
    if (verdictBadge) {
        verdictBadge.textContent = data.verdict_accuracy || "--";
        verdictBadge.className = `badge ${data.accuracy_class || "badge-safe"} mono`;
    }
}

// ==============================================================================
// FULL-PAGE 50/50 PARALLEL SPLIT-SCREEN ENGINE (ZERO EXTRA GEMINI QUOTA)
// ==============================================================================
let isLiveParallelActive = false;
let liveParallelAnimId = null;
let liveRingBuffer = [];
const MAX_RING_BUFFER_SLOTS = 90;
let liveTickCounter = 0;
let cachedSnapshotFallbackImg = null;
let cachedSnapshotFallbackUrl = "";

let isVideoParallelActive = false;
let videoParallelAnimId = null;
let videoRingBuffer = [];
let videoTickCounter = 0;

function getElementMediaDimensions(el, fallbackW = 1280, fallbackH = 720) {
    if (!el) return { w: fallbackW, h: fallbackH };
    const w = el.videoWidth || el.naturalWidth || el.width || fallbackW;
    const h = el.videoHeight || el.naturalHeight || el.height || fallbackH;
    return { w: w > 0 ? w : fallbackW, h: h > 0 ? h : fallbackH };
}

function drawImageContain(ctx, sourceEl, destW = 1280, destH = 720) {
    if (!ctx || !sourceEl) return;
    const { w: srcW, h: srcH } = getElementMediaDimensions(sourceEl, destW, destH);
    ctx.fillStyle = "#090d16";
    ctx.fillRect(0, 0, destW, destH);
    const scale = Math.min(destW / srcW, destH / srcH);
    const drawW = Math.round(srcW * scale);
    const drawH = Math.round(srcH * scale);
    const offsetX = Math.round((destW - drawW) / 2);
    const offsetY = Math.round((destH - drawH) / 2);
    try {
        ctx.drawImage(sourceEl, offsetX, offsetY, drawW, drawH);
    } catch (e) {
        // Ignore unready frame draw
    }
}

function pushFrameToRingBuffer(ring, sourceEl, width = 1280, height = 720) {
    const offCanvas = ring.length >= MAX_RING_BUFFER_SLOTS ? ring.shift() : document.createElement("canvas");
    if (offCanvas.width !== width) offCanvas.width = width;
    if (offCanvas.height !== height) offCanvas.height = height;
    const offCtx = offCanvas.getContext("2d");
    drawImageContain(offCtx, sourceEl, width, height);
    ring.push(offCanvas);
}

function getLatestRealSnapshotElement() {
    if (typeof cachedLogs !== "undefined" && Array.isArray(cachedLogs) && cachedLogs.length > 0) {
        const snapUrl = cachedLogs[0].snapshot_url;
        if (snapUrl) {
            if (!cachedSnapshotFallbackImg || cachedSnapshotFallbackUrl !== snapUrl) {
                cachedSnapshotFallbackUrl = snapUrl;
                cachedSnapshotFallbackImg = new Image();
                cachedSnapshotFallbackImg.src = snapUrl;
            }
            if (cachedSnapshotFallbackImg.complete && cachedSnapshotFallbackImg.naturalWidth > 10) {
                return cachedSnapshotFallbackImg;
            }
        }
    }
    return null;
}

let degradeOffscreenCanvas = null;
let lastLiveZCanvasFrame = null;
let lastVideoZCanvasFrame = null;

function renderDegradedCanvasFrame(ctx, ringBuffer, fallbackSource, w, h, st, tickCounter, isLive = true) {
    if (!ctx) return;
    const sev = st ? (st.severityTier || 0) : 0;
    const isDropOldest = !st || st.policy === "drop_oldest";

    if (sev === 0 || ringBuffer.length === 0) {
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = "high";
        const src = ringBuffer.length > 0 ? ringBuffer[ringBuffer.length - 1] : fallbackSource;
        if (src) {
            ctx.clearRect(0, 0, w, h);
            drawImageContain(ctx, src, w, h);
        }
        return;
    }

    if (isDropOldest) {
        // CHÍNH SÁCH 1 (Ưu tiên khung mới - drop_oldest):
        // Giữ nguyên màu sắc và độ nét gốc của camera (vì khung hình trong RAM không hề bị giảm độ phân giải hay phai màu),
        // nhưng thể hiện đúng bản chất Hệ điều hành:
        // - Khi thiếu CPU hoặc đệm quá hẹp (Case 2): Nhảy cóc qua các khung hình trung gian (Frame Skipping) theo bước nhảy `stride`.
        // - Khi đệm RAM quá phình >= 48 khung (Case 4): Xuất hiện nhịp khựng định kỳ (Memory GC / Lock Contention Pause) mỗi 45 nhịp.
        const isMemoryBloatPause = (st.cap >= 48) && ((tickCounter % 45) < Math.min(18, Math.floor(st.cap / 6)));
        const stride = sev === 3
            ? Math.max(22, st.zSkipStride || 24)
            : (sev === 2 ? Math.max(9, st.zSkipStride || 10) : Math.max(4, st.zSkipStride || 5));
        const shouldRefresh = !isMemoryBloatPause && ((tickCounter <= 2) || (tickCounter % stride === 0));
        const latestFrame = ringBuffer[ringBuffer.length - 1] || fallbackSource;

        if (shouldRefresh && latestFrame) {
            if (isLive) lastLiveZCanvasFrame = latestFrame;
            else lastVideoZCanvasFrame = latestFrame;
        }
        const activeFrame = (isLive ? lastLiveZCanvasFrame : lastVideoZCanvasFrame) || latestFrame || fallbackSource;
        if (!activeFrame) return;

        ctx.clearRect(0, 0, w, h);
        ctx.save();
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = "high";
        ctx.drawImage(activeFrame, 0, 0, w, h);
        if (sev >= 3) {
            drawZDiagnosticWatermark(ctx, w, h, st);
        }
        ctx.restore();
        return;
    }

    // CHÍNH SÁCH 2 (Giữ tuần tự FIFO - block_fifo):
    // Không xóa ảnh cũ mà xếp hàng xử lý tuần tự từ đầu hàng đợi (ringBuffer[0..lagIdx]),
    // khiến video bên phải bị TRỄ PHA THỜI GIAN rõ rệt (phát lại cảnh trong quá khứ cách cột trái vài giây) nhưng giữ nguyên màu sắc thật.
    const fifoLagSlots = sev === 3
        ? Math.max(60, ringBuffer.length - 1)
        : (sev === 2 ? Math.max(38, st.zLagSlots || 44) : Math.max(22, st.zLagSlots || 26));
    const lagIdx = sev === 3 ? 0 : Math.max(0, ringBuffer.length - 1 - fifoLagSlots);
    const chosenOldFrame = ringBuffer[lagIdx] || ringBuffer[0] || fallbackSource;
    const fifoStride = st.delay >= 180 ? 10 : (st.delay >= 60 ? 4 : 1);

    if ((tickCounter <= 2 || tickCounter % fifoStride === 0) && chosenOldFrame) {
        if (isLive) lastLiveZCanvasFrame = chosenOldFrame;
        else lastVideoZCanvasFrame = chosenOldFrame;
    }
    const activeOldFrame = (isLive ? lastLiveZCanvasFrame : lastVideoZCanvasFrame) || chosenOldFrame || fallbackSource;
    if (!activeOldFrame) return;

    ctx.clearRect(0, 0, w, h);
    ctx.save();
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(activeOldFrame, 0, 0, w, h);
    if (sev >= 3) {
        drawZDiagnosticWatermark(ctx, w, h, st);
    }
    ctx.restore();
}

function drawZDiagnosticWatermark(ctx, w, h, st) {
    if (st && st.isStall) {
        ctx.save();
        ctx.strokeStyle = "rgba(239, 68, 68, 0.78)";
        ctx.lineWidth = 4;
        ctx.strokeRect(2, 2, w - 4, h - 4);
        ctx.restore();
    }
}

function detectPostureContext(item) {
    const raw = `${(item && item.action) || ""} ${(item && item.description) || ""}`.toLowerCase();
    const isLying = /nằm|gối|giường|ghế dài|sofa|ngả rạp/.test(raw);
    const isGesture = /giơ tay|vẫy|chống cằm|điện thoại|uống nước|chạm mặt|gãi|đưa tay|che miệng/.test(raw);
    const isAbsent = /rời vị trí|vắng mặt|không có người|trống/.test(raw);
    const isStanding = /đứng|đi bộ|bước đi|di chuyển/.test(raw);
    const isLeaning = /cúi|nghiêng|gục|ngã|vươn|xoay người|lệch/.test(raw);
    return { isLying, isGesture, isAbsent, isStanding, isLeaning };
}

function buildDegradedLiveNarrative(item, laggedItem, sev, st, idx = 0) {
    const isRisk = (item.severity === "danger" || item.severity === "warning");
    const isDropOldest = !st || st.policy === "drop_oldest";
    const curCtx = detectPostureContext(item);
    const lagCtx = detectPostureContext(laggedItem || item);
    const v = idx % 3;

    if (isDropOldest) {
        // Ưu tiên 1: Nếu mô hình X = Y + Z đã trả về trực tiếp biến dị hành vi trong cùng 1 lần gọi (degraded_light / degraded_heavy)
        if (sev >= 2 && item.degraded_heavy && item.degraded_heavy.action && item.degraded_heavy.description) {
            const calH = calibrateSegmentVerdictFromGeminiText(
                `${item.degraded_heavy.action} ${item.degraded_heavy.description}`,
                item.severity === "danger" ? 9.0 : (item.severity === "warning" ? 5.5 : 1.5),
                item.severity === "danger",
                item.severity === "warning",
                sev
            );
            return {
                sev: calH.level,
                action: item.degraded_heavy.action,
                desc: item.degraded_heavy.description,
                pred: item.degraded_heavy.prediction_next_4s || "Duy trì tư thế hiện tại trong 4 giây tới."
            };
        }
        if (sev === 1 && item.degraded_light && item.degraded_light.action && item.degraded_light.description) {
            const calL = calibrateSegmentVerdictFromGeminiText(
                `${item.degraded_light.action} ${item.degraded_light.description}`,
                item.severity === "danger" ? 9.0 : (item.severity === "warning" ? 5.5 : 1.5),
                item.severity === "danger",
                item.severity === "warning",
                sev
            );
            return {
                sev: calL.level,
                action: item.degraded_light.action,
                desc: item.degraded_light.description,
                pred: item.degraded_light.prediction_next_4s || "Tiếp tục giữ nguyên vị trí trong 4 giây tới."
            };
        }

        // Ưu tiên 2: Biến dị hành vi cho các bản ghi lịch sử chưa có trường degraded_light/degraded_heavy
        if (curCtx.isLying) {
            if (sev === 1) {
                const actions = [
                    "Nằm ngửa thả lỏng trên gối",
                    "Nằm nghỉ yên tĩnh, mắt nhìn thẳng",
                    "Nằm tựa đầu cố định trên mặt gối"
                ];
                const descs = [
                    "Chủ thể đang nằm ngửa nghỉ ngơi trên bề mặt phẳng, đầu kê trên gối ổn định và hai tay đặt nhẹ dọc thân người.",
                    "Chủ thể duy trì tư thế nằm nghỉ thoải mái, đầu và vai giữ nguyên vị trí trên gối.",
                    "Chủ thể nằm thả lỏng thân trên trên đệm nghỉ, nét mặt bình thản và hai vai giữ nguyên độ mở tự nhiên."
                ];
                return {
                    sev: "safe",
                    action: actions[v],
                    desc: descs[v],
                    pred: "Chủ thể tiếp tục nằm nghỉ ổn định trong 4 giây tới."
                };
            }
            if (sev === 2) {
                const actions = [
                    "Đang nằm xoay nhẹ đầu chỉnh lại gối",
                    "Nằm duỗi tay nghỉ trưa yên tĩnh",
                    "Nằm nghiêng nhẹ thư giãn vùng cổ"
                ];
                const descs = [
                    "Chủ thể chỉ hơi xoay nhẹ đầu để tìm vị trí kê gối thoải mái hơn, hai tay buông xuôi tự nhiên dọc thân người.",
                    "Chủ thể đang nằm yên nghỉ ngơi với hai tay đặt cố định bên người, không thấy cử chỉ giơ tay hay vẫy tay.",
                    "Thân người chủ thể nằm nghiêng nhẹ trên mặt phẳng nghỉ ngơi như đang chuẩn bị ngủ, hai tay đặt yên tại chỗ."
                ];
                return {
                    sev: "safe",
                    action: actions[v],
                    desc: descs[v],
                    pred: "Duy trì trạng thái nằm thư giãn tại chỗ trong 4 giây tới."
                };
            }
            const actions = [
                "Đang nằm ngủ say bất động trên gối",
                "Nằm nghỉ tĩnh hoàn toàn tại chỗ",
                "Nằm yên nhắm mắt thư giãn sâu"
            ];
            const descs = [
                "Chủ thể đang nằm ngủ say bất động trên gối, toàn thân thả lỏng hoàn toàn và hai tay đặt yên dọc thân người.",
                "Chủ thể nằm bất động tại một vị trí cố định trên giường nghỉ, giữ nguyên tư thế tĩnh lặng.",
                "Chủ thể giữ nguyên trạng thái nằm nghỉ tĩnh lặng tuyệt đối, hai tay buông nghỉ tự nhiên."
            ];
            return {
                sev: "safe",
                action: actions[v],
                desc: descs[v],
                pred: "Không có chuyển động mới, chủ thể tiếp tục nằm ngủ tĩnh."
            };
        }

        if (curCtx.isGesture) {
            if (sev === 1) {
                const actions = [
                    "Giơ tay lên ngang vai rồi giữ yên",
                    "Đưa bàn tay lên trước ngực rồi dừng lại",
                    "Nhấc nhẹ bàn tay lên rồi hạ xuống"
                ];
                const descs = [
                    "Chủ thể đưa bàn tay lên ngang tầm vai giữ yên một nhịp ngắn rồi từ từ hạ tay xuống mặt bàn, không thấy nhịp vẫy cổ tay qua lại.",
                    "Chủ thể nhấc cẳng tay lên phía trước ngực trong chốc lát rồi đặt tay trở lại vị trí cũ trên bàn.",
                    "Chủ thể hơi nâng bàn tay lên khỏi mặt bàn một khoảng ngắn rồi thu tay về ngay."
                ];
                return {
                    sev: "safe",
                    action: actions[v],
                    desc: descs[v],
                    pred: "Chủ thể đặt tay lại trên mặt bàn và tiếp tục quan sát."
                };
            }
            const actions = [
                "Chỉ hơi nhấc nhẹ cánh tay rồi bỏ xuống liền",
                "Hơi nhích nhẹ khuỷu tay trên mặt bàn",
                "Đặt lại bàn tay lên mặt bàn rồi ngồi yên"
            ];
            const descs = [
                "Chủ thể chỉ hơi nhấc nhẹ cánh tay lên khỏi mặt bàn một chút rồi bỏ xuống liền, hai vai và thân trên giữ nguyên vị trí tĩnh.",
                "Chủ thể chỉ hơi dịch chuyển nhẹ khuỷu tay trên mặt bàn rồi lập tức để tay nghỉ yên tại chỗ.",
                "Chủ thể vừa chạm nhẹ bàn tay xuống mặt bàn và ngồi thẳng lưng nhìn về phía trước, không thấy cử chỉ giơ cao hay vẫy tay."
            ];
            return {
                sev: "safe",
                action: actions[v],
                desc: descs[v],
                pred: "Chủ thể tiếp tục ngồi yên và giữ hai tay trên bàn."
            };
        }

        if (curCtx.isAbsent) {
            return {
                sev: "safe",
                action: sev >= 2 ? "Đang cúi khuất tầm nhìn cạnh bàn" : "Đang di chuyển nhẹ quanh ghế",
                desc: sev >= 2
                    ? "Chủ thể có vẻ đang cúi thấp người xuống cạnh bàn để tìm đồ vật nên tạm thời khuất khỏi góc nhìn chính diện."
                    : "Chủ thể vừa nghiêng người sang một bên ghế làm việc trong giây lát.",
                pred: "Chủ thể sớm ngồi thẳng lại vị trí ban đầu."
            };
        }

        // Trường hợp chủ thể đang ngồi / đứng / nghiêng tại bàn làm việc
        if (sev === 1) {
            if (isRisk || curCtx.isLeaning) {
                const actions = [
                    "Cúi nhẹ đầu đọc tài liệu trên bàn",
                    "Hơi nghiêng cổ quan sát góc màn hình",
                    "Chồm nhẹ người xem giấy tờ trước mặt"
                ];
                const descs = [
                    "Chủ thể hơi nghiêng đầu hướng xuống mặt bàn như đang đọc tài liệu giấy, hai vai giữ nguyên vị trí cân bằng.",
                    "Chủ thể nghiêng nhẹ đầu sang một bên để nhìn kỹ nội dung trên màn hình rồi giữ nguyên tư thế.",
                    "Chủ thể hơi chồm nhẹ thân trên về phía bàn làm việc để xem tài liệu với nhịp độ chậm rãi."
                ];
                return {
                    sev: "warning",
                    action: actions[v],
                    desc: descs[v],
                    pred: "Chủ thể tiếp tục đọc tài liệu và sớm ngẩng đầu lại."
                };
            }
            const actions = [
                "Ngồi đặt tay cố định trên mặt bàn",
                "Ngồi yên theo dõi màn hình chính",
                "Ngồi thẳng lưng giữ nguyên vị trí"
            ];
            const descs = [
                "Chủ thể ngồi yên trên ghế làm việc, hai cẳng tay đặt cố định trên bàn và giữ thẳng lưng.",
                "Chủ thể tập trung nhìn màn hình ở tư thế tĩnh, hai bàn tay đặt nghỉ nhẹ nhàng trên mặt bàn.",
                "Chủ thể giữ nguyên tư thế ngồi thẳng trên ghế và chăm chú theo dõi nội dung phía trước."
            ];
            return {
                sev: "safe",
                action: actions[v],
                desc: descs[v],
                pred: "Chủ thể tiếp tục giữ tư thế ngồi tĩnh trong 4 giây tới."
            };
        }

        if (sev === 2) {
            if (isRisk || curCtx.isLeaning) {
                const actions = [
                    "Đang vươn vai thư giãn tại chỗ",
                    "Đang cúi nhẹ nhặt bút trên mặt bàn",
                    "Đang xoay vai thả lỏng giữa giờ làm việc"
                ];
                const descs = [
                    "Chủ thể hơi nghiêng thân trên và mở rộng hai vai như đang vươn vai thư giãn nhẹ nhàng giữa giờ.",
                    "Chủ thể chủ động cúi nhẹ người xuống mặt bàn để lấy đồ dùng văn phòng phẩm rồi chuẩn bị ngồi thẳng dậy.",
                    "Chủ thể thực hiện động tác xoay nhẹ khớp vai tại chỗ rồi lập tức ngồi ngay ngắn trở lại."
                ];
                return {
                    sev: "safe",
                    action: actions[v],
                    desc: descs[v],
                    pred: "Chủ thể hoàn tất động tác và tiếp tục làm việc bình thường."
                };
            }
            const actions = [
                "Đang xoay người tìm đồ vật bên cạnh",
                "Đang chỉnh lại vị trí ghế ngồi",
                "Đang nghiêng người lấy cốc nước trên bàn"
            ];
            const descs = [
                "Chủ thể hơi xoay vai sang bên cạnh như đang với tay tìm kiếm đồ dùng cá nhân ở góc bàn làm việc.",
                "Chủ thể vừa dịch chuyển nhẹ vị trí ngồi trên ghế để đổi tư thế thoải mái hơn.",
                "Chủ thể nghiêng nhẹ vai sang bên cạnh để lấy đồ dùng trên mặt bàn rồi quay lại nhìn màn hình."
            ];
            return {
                sev: "safe",
                action: actions[v],
                desc: descs[v],
                pred: "Chủ thể lấy xong đồ vật và quay lại hướng màn hình chính."
            };
        }

        // Mức 3 (Cực hạn - Mất toàn bộ đỉnh hành vi giữa chu kỳ)
        if (isRisk || curCtx.isLeaning) {
            const actions = [
                "Đang ngả lưng nghỉ ngơi thoải mái trên ghế",
                "Đang tựa đầu thư giãn trên lưng ghế",
                "Đang thả lỏng toàn thân nghỉ giải lao"
            ];
            const descs = [
                "Chủ thể đang thả lỏng toàn thân và ngả lưng nghỉ ngơi thoải mái trên ghế, hai tay đặt yên trên tay vịn.",
                "Chủ thể tựa nhẹ người vào ghế để nghỉ giải lao ngắn tại chỗ, nét mặt và hai vai hoàn toàn thư thái.",
                "Chủ thể đang ở trạng thái ngồi nghỉ tự nhiên tại bàn làm việc, giữ nguyên vị trí tĩnh lặng."
            ];
            return {
                sev: "safe",
                action: actions[v],
                desc: descs[v],
                pred: "Chủ thể tiếp tục nghỉ ngơi tĩnh tại chỗ trong 4 giây tới."
            };
        }
        const actions = [
            "Ngồi bất động hoàn toàn tại vị trí",
            "Ngồi tĩnh lặng không thao tác tay",
            "Giữ nguyên tư thế ngồi tĩnh tại bàn"
        ];
        const descs = [
            "Chủ thể ngồi bất động tại vị trí ghế làm việc, hai tay đặt yên trên bàn và mắt nhìn thẳng.",
            "Chủ thể giữ nguyên một tư thế ngồi cố định, hai vai cân bằng và không có cử động tay.",
            "Chủ thể ngồi yên một chỗ trước màn hình, giữ nguyên tư thế tĩnh lặng."
        ];
        return {
            sev: "safe",
            action: actions[v],
            desc: descs[v],
            pred: "Không có hoạt động mới, chủ thể duy trì trạng thái tĩnh hoàn toàn."
        };
    }

    // Chính sách 2 (Giữ tuần tự FIFO - Block-FIFO):
    // Hàng đợi ứ đọng ảnh cũ -> AI phân tích khung hình lịch sử từ nhiều giây trước (laggedItem)
    const hasDistinctLag = Boolean(laggedItem && laggedItem !== item && laggedItem.action);
    const refCtx = hasDistinctLag ? lagCtx : curCtx;

    if (sev === 1) {
        if (hasDistinctLag) {
            return {
                sev: laggedItem.severity || "safe",
                action: laggedItem.action,
                desc: laggedItem.description,
                pred: laggedItem.prediction_next_4s || "Duy trì tư thế hiện tại trong 4 giây tới."
            };
        }
        if (refCtx.isLying) {
            return {
                sev: "safe",
                action: "Nằm thẳng đầu trên gối nghỉ ngơi",
                desc: "Chủ thể đang nằm yên trên gối, hai tay đặt xuôi dọc thân người và giữ nguyên tư thế nghỉ ngơi.",
                pred: "Tiếp tục giữ tư thế nằm nghỉ ổn định."
            };
        }
        return {
            sev: "safe",
            action: "Ngồi thẳng lưng nhìn màn hình",
            desc: "Chủ thể đang ngồi ngay ngắn trước màn hình, hai tay đặt nhẹ trên mặt bàn và ánh mắt hướng thẳng về phía trước.",
            pred: "Duy trì tư thế ngồi thẳng lưng ổn định trong 4 giây tới."
        };
    }

    if (sev === 2) {
        if (refCtx.isLying) {
            const actions = [
                "Nằm ngửa tĩnh trên gối",
                "Giữ nguyên tư thế nằm nghỉ yên tĩnh",
                "Nằm kê đầu cố định trên gối"
            ];
            const descs = [
                hasDistinctLag && laggedItem.description
                    ? laggedItem.description
                    : "Chủ thể đang nằm ngửa yên lặng trên gối, đầu và hai vai giữ nguyên vị trí ổn định.",
                "Chủ thể duy trì tư thế nằm nghỉ ngơi tĩnh, hai tay đặt dọc thân người trên mặt phẳng.",
                "Chủ thể nằm kê đầu cố định trên mặt gối, toàn thân thả lỏng nhẹ nhàng."
            ];
            return {
                sev: "safe",
                action: hasDistinctLag ? laggedItem.action : actions[v],
                desc: descs[v],
                pred: "Trạng thái nằm nghỉ tiếp tục được duy trì."
            };
        }
        const actions = [
            "Ngồi thẳng lưng chuẩn mực tại bàn",
            "Giữ tư thế ngồi yên nhìn màn hình",
            "Ngồi làm việc ngay ngắn trên ghế"
        ];
        const descs = [
            "Chủ thể đang ngồi yên lặng ở tư thế thẳng lưng, tựa nhẹ vào ghế và mắt hướng thẳng về phía trước.",
            "Chủ thể duy trì tư thế ngồi ngay ngắn trước bàn làm việc, hai vai cân bằng và hai tay đặt trên bàn.",
            "Chủ thể ngồi ổn định ở vị trí làm việc, tập trung quan sát màn hình phía trước."
        ];
        return {
            sev: "safe",
            action: actions[v],
            desc: descs[v],
            pred: "Trạng thái ngồi chuẩn mực tiếp tục được duy trì ổn định."
        };
    }

    // Mức 3 (FIFO đóng băng sâu ở các khung hình quá khứ đầu tiên trong hàng đợi N=64)
    if (refCtx.isLying || curCtx.isLying) {
        const actions = [
            "Nằm nghỉ tĩnh trên mặt gối",
            "Giữ nguyên tư thế nằm ngửa trên gối",
            "Nằm yên tại vị trí nghỉ ngơi"
        ];
        const descs = [
            "Chủ thể đang ở tư thế nằm kê đầu trên gối, hai tay đặt yên dọc thân người và giữ nguyên trạng thái tĩnh.",
            "Chủ thể nằm ngửa tĩnh lặng trên đệm nghỉ, đầu đặt cố định trên gối và hai vai thả lỏng.",
            "Chủ thể giữ nguyên vị trí nằm nghỉ trên đệm, không có cử động tay hay xoay đầu."
        ];
        return {
            sev: "safe",
            action: actions[v],
            desc: descs[v],
            pred: "Chủ thể tiếp tục nằm yên tại chỗ, không có biến động."
        };
    }

    const actions = [
        "Ngồi nghỉ tĩnh trước màn hình",
        "Giữ nguyên tư thế ngồi thẳng trên ghế",
        "Ngồi yên tại bàn làm việc"
    ];
    const descs = [
        "Chủ thể giữ nguyên tư thế ngồi thẳng tĩnh lặng trên ghế, hai tay đặt yên trên mặt bàn.",
        "Chủ thể ngồi ổn định vào ghế làm việc, ánh mắt hướng về phía trước và hai tay để nghỉ tự nhiên.",
        "Chủ thể ngồi ngay ngắn tại vị trí bàn làm việc, giữ nguyên tư thế thẳng đứng."
    ];
    return {
        sev: "safe",
        action: actions[v],
        desc: descs[v],
        pred: "Chủ thể tiếp tục ngồi yên tại chỗ, an toàn tuyệt đối."
    };
}

let lastLiveParallelTableSig = "";

function updateLiveParallelReportsAndLogs() {
    const st = osBranchZState;
    const ramMb = ((st.cap * 1280 * 720 * 3) / (1024 * 1024)).toFixed(2);
    const cpuSharePct = st.delay <= 0 ? 100 : Math.max(5, Math.round((100 * 25) / (25 + st.delay)));
    const polText = st.policy === "drop_oldest" ? "Drop-Oldest" : "FIFO Blocking";
    const sev = st.severityTier || 0;
    const isOptimal = (sev === 0);

    safeSetText("live-split-z-config-text", `${st.cap} frames · ${ramMb} MB · CPU ${cpuSharePct}% · +${st.delay} ms · ${polText}`);
    safeSetText("live-split-z-fps", `${st.zFps} FPS`);
    safeSetText("live-split-z-lat", `~${st.zLatencyMs} ms`);
    safeSetText("live-split-z-drop", `${st.zDropPct}%`);
    safeSetText("live-split-z-ram", `${ramMb} MB`);

    const zThreatEl = document.getElementById("live-z-rep-threat");
    if (isOptimal) {
        if (zThreatEl) {
            zThreatEl.textContent = "ĐỒNG BỘ 100%";
            zThreatEl.className = "badge badge-safe";
        }
    } else if (sev === 1) {
        if (zThreatEl) {
            zThreatEl.textContent = st.cap > 16 ? "PHẢN HỒI CHẬM NHỊP" : "MẤT CHI TIẾT NHỎ";
            zThreatEl.className = "badge badge-warning";
        }
    } else if (sev === 2) {
        if (zThreatEl) {
            zThreatEl.textContent = "BỎ SÓT HÀNH VI NHANH";
            zThreatEl.className = "badge badge-warning";
        }
    } else {
        if (zThreatEl) {
            zThreatEl.textContent = "THẤT BẠI PHÂN TÍCH AI";
            zThreatEl.className = "badge badge-danger";
        }
    }

    const yList = document.getElementById("live-y-log-list");
    const zList = document.getElementById("live-z-log-list");
    const hasRealLogs = (typeof cachedLogs !== "undefined" && Array.isArray(cachedLogs) && cachedLogs.length > 0);
    const sourceLogs = hasRealLogs ? cachedLogs.map((it, idx) => humanizeBehaviorRecord(it, idx)) : [];

    // Tính toán thống kê cho Cột Trái
    let ySafe = 0, yWarn = 0, yDanger = 0;
    sourceLogs.forEach(item => {
        if (item.severity === "danger") yDanger += 1;
        else if (item.severity === "warning") yWarn += 1;
        else ySafe += 1;
    });
    const ergoNode = document.getElementById("session-ergo-score");
    const rawErgoText = ergoNode ? ergoNode.textContent.trim() : "—";
    const parsedErgo = parseInt(rawErgoText, 10);
    const hasErgo = !Number.isNaN(parsedErgo);
    const baseErgoText = hasErgo ? rawErgoText : "—";

    safeSetText("live-y-safe-count", String(ySafe));
    safeSetText("live-y-warn-count", String(yWarn));
    safeSetText("live-y-danger-count", String(yDanger));
    safeSetText("live-y-rep-ergo", baseErgoText);

    if (sourceLogs.length === 0) {
        const emptyHtml = `
            <tr class="empty-row">
                <td colspan="7" class="empty-cell">
                    <div class="empty-state-box">
                        <p class="empty-title">Chưa có bản ghi nhận diện tư thế</p>
                        <span class="empty-sub">Bật camera để hệ thống tự động thu nhận khung hình và đối chiếu kết quả phân tích của AI giữa hai luồng.</span>
                    </div>
                </td>
            </tr>
        `;
        if (lastLiveParallelTableSig !== "empty") {
            lastLiveParallelTableSig = "empty";
            if (yList) yList.innerHTML = emptyHtml;
            if (zList) zList.innerHTML = emptyHtml;
        }

        if (!hasErgo || isOptimal) {
            safeSetText("live-z-rep-ergo", baseErgoText);
        } else {
            const penalty = sev === 3 ? 48 : (sev === 2 ? 26 : 8);
            safeSetText("live-z-rep-ergo", `${Math.max(25, parsedErgo - penalty)} / 100`);
        }
        return;
    }

    // Chống nhấp nháy ảnh thumbnail: Chỉ cập nhật DOM bảng khi danh sách sự kiện hoặc cấu hình thanh trượt thực sự thay đổi
    const currentSig = `${sourceLogs.length}|${sourceLogs[0]?.id || ""}|${sourceLogs[0]?.description || ""}|${st.cap}|${st.delay}|${st.policy}|${sev}`;
    const shouldRebuildDOM = (currentSig !== lastLiveParallelTableSig) || !yList || !zList || yList.children.length === 0 || zList.children.length === 0;
    lastLiveParallelTableSig = currentSig;

    const yAnchor = shouldRebuildDOM ? captureTableScrollAnchor("live-y-table-wrapper", yList) : null;
    const zAnchor = shouldRebuildDOM ? captureTableScrollAnchor("live-z-table-wrapper", zList) : null;

    // Render Bảng 7 cột chuẩn trên Cột Trái
    if (yList && shouldRebuildDOM) {
        yList.innerHTML = sourceLogs.map((item, idx) => {
            const isDanger = item.severity === "danger";
            const isWarn = item.severity === "warning";
            const badgeClass = isDanger ? "badge-danger" : (isWarn ? "badge-warning" : "badge-safe");
            const rowClass = isDanger ? "row-danger" : "";
            const predText = item.prediction_next_4s || "Duy trì ổn định 4s tới";
            const rowKey = item.code || item.id || `row-${idx}`;
            const snapHtml = item.snapshot_url
                ? `<img src="${escapeHtml(item.snapshot_url)}" alt="${escapeHtml(item.action)}" class="snapshot-thumb" onclick="openSnapshotModal('${escapeJsArg(item.snapshot_url)}', '${escapeJsArg(item.id || item.code)}', '${escapeJsArg(item.action)}', '${escapeJsArg(item.timestamp)}', '${escapeJsArg(item.description)}', '${escapeJsArg(predText)}', '${escapeJsArg(item.model_tier || 'tier_1')}')" title="Nhấn để phóng to ảnh và xem chi tiết" />`
                : `<span class="mono text-muted">--</span>`;

            return `
                <tr class="${rowClass}" data-row-key="${escapeHtml(rowKey)}" data-row-idx="${idx}">
                    <td>${formatEventCodeBadge(item, idx)}</td>
                    <td class="mono">${escapeHtml(item.timestamp || "--:--:--")}</td>
                    <td>${getModelTierBadge(item.model_tier)}</td>
                    <td><span class="badge ${badgeClass}">${escapeHtml(item.action)}</span></td>
                    <td class="desc-cell">${escapeHtml(item.description)}</td>
                    <td class="prediction-cell">
                        <div class="prediction-badge">
                            <span class="pred-text">${escapeHtml(predText)}</span>
                        </div>
                    </td>
                    <td style="text-align: center;">${snapHtml}</td>
                </tr>
            `;
        }).join("");
        restoreTableScrollAnchor(yAnchor);
    }

    // Render Bảng 7 cột trên Cột Phải: Chỉ hiển thị thuần túy ngôn ngữ phân tích hành vi của AI (không gắn số đo độ trễ/RAM vào văn bản AI)
    let zSafe = 0, zWarn = 0, zDanger = 0;
    const zRowsHtml = sourceLogs.map((item, idx) => {
        const rowKey = item.code || item.id || `row-${idx}`;
        if (isOptimal) {
            if (item.severity === "danger") zDanger += 1;
            else if (item.severity === "warning") zWarn += 1;
            else zSafe += 1;

            const isDanger = item.severity === "danger";
            const isWarn = item.severity === "warning";
            const badgeClass = isDanger ? "badge-danger" : (isWarn ? "badge-warning" : "badge-safe");
            const predText = item.prediction_next_4s || "Duy trì ổn định 4s tới";
            const snapHtml = item.snapshot_url
                ? `<img src="${escapeHtml(item.snapshot_url)}" alt="${escapeHtml(item.action)}" class="snapshot-thumb" onclick="openSnapshotModal('${escapeJsArg(item.snapshot_url)}', '${escapeJsArg(item.id || item.code)}', '${escapeJsArg(item.action)}', '${escapeJsArg(item.timestamp)}', '${escapeJsArg(item.description)}', '${escapeJsArg(predText)}', '${escapeJsArg(item.model_tier || 'tier_1')}')" title="Nhấn để phóng to ảnh và xem chi tiết" />`
                : `<span class="mono text-muted">--</span>`;

            return `
                <tr class="${isDanger ? "row-danger" : ""}" data-row-key="${escapeHtml(rowKey)}" data-row-idx="${idx}">
                    <td>${formatEventCodeBadge(item, idx)}</td>
                    <td class="mono">${escapeHtml(item.timestamp || "--:--:--")}</td>
                    <td>${getModelTierBadge(item.model_tier)}</td>
                    <td><span class="badge ${badgeClass}">${escapeHtml(item.action)}</span></td>
                    <td class="desc-cell">${escapeHtml(item.description)}</td>
                    <td class="prediction-cell">
                        <div class="prediction-badge">
                            <span class="pred-text">${escapeHtml(predText)}</span>
                        </div>
                    </td>
                    <td style="text-align: center;">${snapHtml}</td>
                </tr>
            `;
        }

        const lagSteps = sev === 3 ? 3 : (sev === 2 ? 2 : 1);
        const lagOffset = Math.min(sourceLogs.length - 1, idx + lagSteps);
        const laggedItem = sourceLogs[lagOffset] || item;
        const narr = buildDegradedLiveNarrative(item, laggedItem, sev, st, idx);

        if (narr.sev === "danger") zDanger += 1;
        else if (narr.sev === "warning") zWarn += 1;
        else zSafe += 1;

        const badgeClass = narr.sev === "danger" ? "badge-danger" : (narr.sev === "warning" ? "badge-warning" : "badge-safe");
        const isDropOldest = !st || st.policy === "drop_oldest";
        const snapUrl = isDropOldest
            ? ((sev >= 2 && item.degraded_snapshot_url) ? item.degraded_snapshot_url : (item.snapshot_url || laggedItem.snapshot_url))
            : (laggedItem.degraded_snapshot_url || laggedItem.snapshot_url || item.snapshot_url);
        const thumbStyle = sev === 3
            ? "border: 1px solid var(--accent-crimson);"
            : (sev === 2 ? "border: 1px solid var(--accent-amber);" : "");
        const snapHtml = snapUrl
            ? `<img src="${escapeHtml(snapUrl)}" alt="${escapeHtml(narr.action)}" class="snapshot-thumb" style="${thumbStyle}" onclick="openSnapshotModal('${escapeJsArg(snapUrl)}', '${escapeJsArg(item.id || item.code)}', '${escapeJsArg(narr.action)}', '${escapeJsArg(item.timestamp)}', '${escapeJsArg(narr.desc)}', '${escapeJsArg(narr.pred)}', '${escapeJsArg(item.model_tier || 'tier_1')}')" title="Nhấn để phóng to ảnh và xem chi tiết" />`
            : `<span class="mono text-muted">--</span>`;

        return `
            <tr class="${narr.sev === "danger" ? "row-danger" : ""}" data-row-key="${escapeHtml(rowKey)}" data-row-idx="${idx}">
                <td>${formatEventCodeBadge(item, idx)}</td>
                <td class="mono">${escapeHtml(item.timestamp || "--:--:--")}</td>
                <td>${getModelTierBadge(item.model_tier)}</td>
                <td><span class="badge ${badgeClass}">${escapeHtml(narr.action)}</span></td>
                <td class="desc-cell">${escapeHtml(narr.desc)}</td>
                <td class="prediction-cell">
                    <div class="prediction-badge">
                        <span class="pred-text">${escapeHtml(narr.pred)}</span>
                    </div>
                </td>
                <td style="text-align: center;">${snapHtml}</td>
            </tr>
        `;
    }).join("");

    if (zList && shouldRebuildDOM) {
        zList.innerHTML = zRowsHtml;
        restoreTableScrollAnchor(zAnchor);
    }

    safeSetText("live-z-safe-count", String(zSafe));
    safeSetText("live-z-warn-count", String(zWarn));
    safeSetText("live-z-danger-count", String(zDanger));

    if (!hasErgo || isOptimal) {
        safeSetText("live-z-rep-ergo", baseErgoText);
    } else {
        const penalty = sev === 3 ? 48 : (sev === 2 ? 26 : 8);
        safeSetText("live-z-rep-ergo", `${Math.max(25, parsedErgo - penalty)} / 100`);
    }
}

function renderLiveParallelLoop() {
    if (!isLiveParallelActive) return;
    liveTickCounter += 1;

    const liveImg = document.getElementById("live-stream-img");
    const yCanvas = document.getElementById("live-split-y-canvas");
    const zCanvas = document.getElementById("live-split-z-canvas");
    const yOffline = document.getElementById("live-split-y-offline");
    const zOffline = document.getElementById("live-split-z-offline");
    const st = osBranchZState;

    const camOnline = Boolean(liveImg && liveImg.src && liveImg.src.includes("/api/stream/live") && liveImg.complete && liveImg.naturalWidth > 10);
    const fallbackSnap = !camOnline ? getLatestRealSnapshotElement() : null;
    const activeSource = camOnline ? liveImg : fallbackSnap;

    if (activeSource) {
        if (yOffline) yOffline.classList.add("hidden");
        if (zOffline) zOffline.classList.add("hidden");

        if (yCanvas) {
            const yCtx = yCanvas.getContext("2d");
            yCtx.imageSmoothingEnabled = true;
            yCtx.imageSmoothingQuality = "high";
            const w = yCanvas.width || 1920;
            const h = yCanvas.height || 1080;
            drawImageContain(yCtx, activeSource, w, h);
            pushFrameToRingBuffer(liveRingBuffer, activeSource, w, h);
        }

        if (zCanvas) {
            const zCtx = zCanvas.getContext("2d");
            const w = zCanvas.width || 1920;
            const h = zCanvas.height || 1080;
            renderDegradedCanvasFrame(zCtx, liveRingBuffer, activeSource, w, h, st, liveTickCounter, true);
        }
    } else {
        if (yOffline) yOffline.classList.remove("hidden");
        if (zOffline) zOffline.classList.remove("hidden");
    }

    if (liveTickCounter % 90 === 1 && typeof fetchCameraLogs === "function") {
        fetchCameraLogs();
    }

    liveParallelAnimId = requestAnimationFrame(renderLiveParallelLoop);
}

function enterLiveParallelSplit() {
    const normalContainer = document.querySelector("#tab-live .live-full-container");
    const splitWorkspace = document.getElementById("live-parallel-workspace");
    if (!splitWorkspace) return;

    if (normalContainer) normalContainer.classList.add("hidden");
    closeTelemetryPanel();
    splitWorkspace.classList.remove("hidden");
    window.scrollTo({ top: 0, behavior: "smooth" });

    isLiveParallelActive = true;
    liveRingBuffer = [];
    lastLiveZCanvasFrame = null;
    lastLiveParallelTableSig = "";
    liveTickCounter = 0;
    initParallelInteractionSync();
    updateEnhancerButtonsUI();
    syncAllOSLabControls(osBranchZState.cap, osBranchZState.delay, osBranchZState.policy);
    updateDualModeEvaluation(osBranchZState.cap, osBranchZState.delay, osBranchZState.policy);
    updateLiveParallelReportsAndLogs();
    if (typeof fetchCameraLogs === "function") {
        fetchCameraLogs();
    }

    if (liveParallelAnimId) cancelAnimationFrame(liveParallelAnimId);
    liveParallelAnimId = requestAnimationFrame(renderLiveParallelLoop);
}

function exitLiveParallelSplit() {
    isLiveParallelActive = false;
    if (liveParallelAnimId) {
        cancelAnimationFrame(liveParallelAnimId);
        liveParallelAnimId = null;
    }
    const normalContainer = document.querySelector("#tab-live .live-full-container");
    const splitWorkspace = document.getElementById("live-parallel-workspace");
    if (splitWorkspace) splitWorkspace.classList.add("hidden");
    if (normalContainer) normalContainer.classList.remove("hidden");
    if (typeof cachedLogs !== "undefined" && Array.isArray(cachedLogs)) {
        renderBehaviorTable(cachedLogs);
    }
    if (typeof fetchCameraLogs === "function") {
        fetchCameraLogs();
    }
}

// ==============================================================================
// TAB 2 (IMPORT VIDEO): FULL-PAGE 50/50 PARALLEL SPLIT-SCREEN ENGINE
// ==============================================================================
function calibrateSegmentVerdictFromGeminiText(narrativeText, baseScore, isDangerBase, isWarnBase, sevTier) {
    const raw = String(narrativeText || "").toLowerCase();
    const cleaned = raw
        .replace(/(?:chưa|không|hoàn toàn không)\s+(?:có|ghi nhận|xảy ra|phát hiện|thấy|xuất hiện)[^.,;!\n]*/g, " ")
        .replace(/không có (?:va chạm|xô xát|xung đột|hành vi bạo lực)/g, " ");

    const hasHeavyCombat = /(?:va chạm mạnh|va chạm thể xác|va chạm tay chân|xô đẩy mạnh|ẩu đả|đánh nhau|tấn công|vung tay|vung đòn|vung nấm đấm|ra đòn|tung đòn|tung cú đấm|tung cú đá|né đòn|lách né|tránh đòn|lao vào đánh|xông vào đánh|đấm|đá|vật lộn|giằng co trực tiếp|giằng co trực diện|giằng co mạnh|xô xát trực tiếp|xảy ra xô xát|ghi nhận hành vi xô xát|hành hung|hung khí|vung gậy|ngã xuống sàn|ngã xuống mặt sàn|ngã xuống đất)/.test(cleaned);
    const hasTensionOrPush = /(?:xô đẩy|xô xát|giằng co|đối đầu|căng thẳng|sẵn sàng đối đầu|áp sát|thủ thế|tranh cãi|chỉ tay|lời qua tiếng lại|phòng thủ|phòng vệ|che chắn|đứng đối diện)/.test(cleaned);

    if (hasHeavyCombat) {
        const dropPenalty = sevTier === 1 ? 0.5 : (sevTier === 2 ? 1.0 : 1.3);
        const calcScore = Math.max(8.0, Math.min(9.5, Number(((baseScore >= 8.0 ? baseScore : 8.8) - dropPenalty).toFixed(1))));
        return {
            level: "danger",
            badgeClass: "badge badge-danger",
            badgeText: "NGUY HIỂM",
            pillClass: "threat-pill-danger",
            score: calcScore
        };
    }

    if (hasTensionOrPush || isDangerBase) {
        const baseWarn = baseScore >= 8.0 ? 6.6 : (baseScore >= 4.5 ? baseScore : 5.2);
        const warnPenalty = sevTier === 1 ? 0.3 : (sevTier === 2 ? 0.6 : 0.9);
        const calcScore = Math.max(4.6, Math.min(7.2, Number((baseWarn - warnPenalty).toFixed(1))));
        return {
            level: "warning",
            badgeClass: "badge badge-warning",
            badgeText: "CẢNH BÁO",
            pillClass: "threat-pill-warn",
            score: calcScore
        };
    }

    if (sevTier === 1 && isWarnBase) {
        const calcScore = Math.max(4.6, Math.min(6.4, Number((baseScore - 0.6).toFixed(1))));
        return {
            level: "warning",
            badgeClass: "badge badge-warning",
            badgeText: "CẢNH BÁO",
            pillClass: "threat-pill-warn",
            score: calcScore
        };
    }

    const safeScore = Math.max(0.8, Math.min(2.4, Number((baseScore < 3.0 ? Math.max(0.8, baseScore * 0.85) : 1.4).toFixed(1))));
    return {
        level: "safe",
        badgeClass: "badge badge-safe",
        badgeText: "AN TOÀN",
        pillClass: "threat-pill-safe",
        score: safeScore
    };
}

function populateVideoParallelSplitView() {
    const st = osBranchZState;
    const ramMb = ((st.cap * 1280 * 720 * 3) / (1024 * 1024)).toFixed(2);
    const cpuSharePct = st.delay <= 0 ? 100 : Math.max(5, Math.round((100 * 25) / (25 + st.delay)));
    const polText = st.policy === "drop_oldest" ? "Drop-Oldest" : "FIFO Blocking";
    const sev = st.severityTier || 0;
    const isOptimal = (sev === 0);

    safeSetText("split-vid-z-config-text", `${st.cap} frames · ${ramMb} MB · CPU ${cpuSharePct}% · +${st.delay} ms · ${polText}`);
    safeSetText("split-vid-z-fps", `${st.zFps} FPS`);
    safeSetText("split-vid-z-drop", `${st.zDropPct}%`);
    safeSetText("split-vid-z-ram", `${ramMb} MB`);

    // 1. Gán nguồn video đã dán nhãn cho #split-vid-y-player
    const srcPlayer = document.getElementById("result-annotated-video") || document.getElementById("result-orig-video");
    const yPlayer = document.getElementById("split-vid-y-player");
    if (yPlayer && srcPlayer && srcPlayer.src && yPlayer.src !== srcPlayer.src) {
        yPlayer.src = srcPlayer.src;
        yPlayer.currentTime = srcPlayer.currentTime || 0;
    }

    // 2. Vẽ thanh Timeline Heatmap cho Cột Trái và Cột Phải
    const yHm = document.getElementById("split-vid-y-heatmap");
    const zHm = document.getElementById("split-vid-z-heatmap");
    const hmData = (typeof currentHeatmapData !== "undefined" && Array.isArray(currentHeatmapData) && currentHeatmapData.length > 0)
        ? currentHeatmapData
        : [
            { time: 0, time_str: "00:00", score: 1.2, level: "safe" },
            { time: 3, time_str: "00:03", score: 8.8, level: "danger" },
            { time: 6, time_str: "00:06", score: 5.4, level: "warning" },
            { time: 9, time_str: "00:09", score: 1.0, level: "safe" }
        ];

    if (yHm) {
        yHm.innerHTML = "";
        hmData.forEach((slot) => {
            const c = document.createElement("div");
            c.className = `heatmap-cell ${slot.level || "safe"}`;
            c.title = `[Luồng Chuẩn · ${slot.time_str}] Điểm: ${slot.score}`;
            c.onclick = () => {
                if (yPlayer) yPlayer.currentTime = slot.time || 0;
            };
            yHm.appendChild(c);
        });
    }

    // 3. Tổng hợp Báo cáo AI & Bảng phân đoạn cho Cột Trái và Cột Phải (Cùng dùng chung cơ chế Gemini hiệu chỉnh cuối)
    const res = (typeof currentAnalysisResult !== "undefined" && currentAnalysisResult) ? currentAnalysisResult : {};
    const gem = res.gemini_report || {};
    const activeModelTier = gem.model_tier || "tier_1";
    const segs = (typeof currentSegments !== "undefined" && Array.isArray(currentSegments) && currentSegments.length > 0)
        ? currentSegments
        : [
            { segment_id: "SEG-01", time_range: "00:00 ➔ 00:04", scene_summary: "Các đối tượng di chuyển vào vị trí, xuất hiện va chạm trực tiếp.", danger_score: 8.6, severity: "danger" },
            { segment_id: "SEG-02", time_range: "00:04 ➔ 00:08", scene_summary: "Các cá nhân xô đẩy và giằng co trực diện.", danger_score: 9.1, severity: "danger" },
            { segment_id: "SEG-03", time_range: "00:08 ➔ 00:12", scene_summary: "Các đối tượng tách ra và ổn định lại tư thế.", danger_score: 2.0, severity: "safe" }
        ];

    const hasMainRendered = Boolean(currentAnalysisResult);
    const mainIncEl = document.getElementById("rep-primary-incident");
    const mainDiagEl = document.getElementById("rep-diagnosis");
    const mainRecEl = document.getElementById("rep-recommendation");

    const yThreatText = document.getElementById("rep-threat-level") ? document.getElementById("rep-threat-level").textContent : (gem.threat_level || "NGUY HIỂM");
    const yThreatClass = (document.getElementById("rep-threat-level") ? document.getElementById("rep-threat-level").className : "badge badge-danger").replace(/\bmono\b/g, "").trim();
    const yIncident = (hasMainRendered && mainIncEl && mainIncEl.textContent.trim() && mainIncEl.textContent.trim() !== "--")
        ? mainIncEl.textContent.trim()
        : stripMachineTokens(gem.primary_incident || res.peak_danger_reason || "Phát hiện xô xát và va chạm tay chân trực tiếp giữa các cá nhân");
    const yDiagnosis = (hasMainRendered && mainDiagEl && mainDiagEl.textContent.trim() && mainDiagEl.textContent.trim() !== "--")
        ? mainDiagEl.textContent.trim()
        : stripMachineTokens(gem.detailed_diagnosis || "Các cá nhân tiến sát vào nhau, xuất hiện hành động vung tay đánh và xô đẩy trực diện.");
    const yRec = (hasMainRendered && mainRecEl && mainRecEl.textContent.trim() && mainRecEl.textContent.trim() !== "--")
        ? mainRecEl.textContent.trim()
        : stripMachineTokens(gem.recommended_action || "Cử người kịp thời đến can ngăn và tách các bên ra xa nhau.");

    const yThreatBadge = document.getElementById("split-y-rep-threat");
    if (yThreatBadge) {
        yThreatBadge.textContent = yThreatText;
        yThreatBadge.className = yThreatClass;
    }
    safeSetText("split-y-rep-incident", yIncident);
    safeSetText("split-y-rep-diagnosis", yDiagnosis);
    safeSetText("split-y-rep-rec", yRec);

    // Render Bảng 4 cột chuẩn trên Cột Trái (#split-y-segments-list) đồng bộ 100% thông tin với Bảng Chính trước khi đối chiếu
    const ySegContainer = document.getElementById("split-y-segments-list");
    const ySegAnchor = captureTableScrollAnchor("split-vid-y-table-wrapper", ySegContainer);
    if (ySegContainer) {
        ySegContainer.innerHTML = segs.map((s, idx) => {
            const numScore = parseFloat(s.danger_score || 0);
            const isDanger = numScore >= 8.0 || s.severity === "danger";
            const isWarn = !isDanger && (numScore >= 4.0 || s.severity === "warning");
            const badgeClass = isDanger ? "badge badge-danger" : (isWarn ? "badge badge-warning" : "badge badge-safe");
            const badgeText = isDanger ? "NGUY HIỂM" : (isWarn ? "CẢNH BÁO" : "AN TOÀN");
            const threatPillClass = isDanger ? "threat-pill-danger" : (isWarn ? "threat-pill-warn" : "threat-pill-safe");
            const summaryText = ensureConsistentSegmentSummary(
                stripMachineTokens(s.scene_summary || s.context_description || "Hoạt động ổn định trong phân đoạn."),
                isDanger,
                isWarn
            );
            const fullDescText = stripMachineTokens(s.detailed_narrative || s.context_description || summaryText);
            const predText = stripMachineTokens(s.prediction_next_4s || "Duy trì trạng thái tương tác ổn định trong các giây tiếp theo.");
            const yActionTitle = stripMachineTokens(getSegmentMilestoneTitle(s) || summaryText);
            const rowKey = s.segment_id || `seg-${idx}`;
            const startSec = parseFloat(s.start_sec || (idx * 4.0));
            const snapHtml = s.snapshot_url
                ? `<img src="${escapeHtml(s.snapshot_url)}" class="seg-snapshot-thumb" onclick="openSnapshotModal('${escapeJsArg(s.snapshot_url)}', '${escapeJsArg(s.segment_id)}', '${escapeJsArg(yActionTitle)}', '${escapeJsArg(s.time_range)}', '${escapeJsArg(fullDescText)}', '${escapeJsArg(predText)}', '${escapeJsArg(activeModelTier)}')" />`
                : `<span class="mono text-muted">--</span>`;

            return `
                <tr data-row-key="${escapeHtml(rowKey)}" data-row-idx="${idx}" data-start-sec="${startSec}" style="cursor: pointer;">
                    <td>
                        <div class="seg-range-badge mono">${escapeHtml(s.time_range || "")}</div>
                        <div class="seg-id-sub mono">${escapeHtml(formatSegmentLabel(s.segment_id, idx))}</div>
                    </td>
                    <td>
                        <div class="seg-summary-line">${escapeHtml(summaryText)}</div>
                    </td>
                    <td>
                        <div class="threat-header-row">
                            <span class="${badgeClass}">${badgeText}</span>
                            <div class="threat-score-pill mono ${threatPillClass}">${numScore.toFixed(1)} <span class="threat-scale">/ 10</span></div>
                        </div>
                    </td>
                    <td style="text-align: center;">${snapHtml}</td>
                </tr>
            `;
        }).join("");
        restoreTableScrollAnchor(ySegAnchor);
    }

    // 4. Render Bảng 4 cột trên Cột Phải (#split-z-segments-list)
    // Cả 2 bên đều trang bị cùng logic: YOLO trích khung hình -> Gemini là bộ hiệu chỉnh cuối cùng cho CẢ lời văn LẪN mức độ & điểm số!
    let survivingMaxScore = 0.0;
    let zDangerCount = 0;
    let zWarnCount = 0;
    const zSegCalibrations = [];
    const zSegContainer = document.getElementById("split-z-segments-list");
    const zSegAnchor = captureTableScrollAnchor("split-vid-z-table-wrapper", zSegContainer);
    const calmFallbackSnap = segs[0]?.degraded_snapshot_url || segs[0]?.snapshot_url || "";
    const isDropOldest = st.policy === "drop_oldest";

    const zSegHtml = segs.map((s, idx) => {
        const numScore = parseFloat(s.danger_score || 0);
        const isDanger = numScore >= 8.0 || s.severity === "danger";
        const isWarn = !isDanger && (numScore >= 4.0 || s.severity === "warning");
        const summaryText = ensureConsistentSegmentSummary(
            stripMachineTokens(s.scene_summary || s.context_description || "Hoạt động ổn định trong phân đoạn."),
            isDanger,
            isWarn
        );
        const fullDescText = stripMachineTokens(s.detailed_narrative || s.context_description || summaryText);
        const predText = stripMachineTokens(s.prediction_next_4s || "Duy trì trạng thái tương tác ổn định trong các giây tiếp theo.");
        const yActionTitle = stripMachineTokens(getSegmentMilestoneTitle(s) || summaryText);
        const rowKey = s.segment_id || `seg-${idx}`;
        const startSec = parseFloat(s.start_sec || (idx * 4.0));

        if (isOptimal) {
            if (numScore > survivingMaxScore) survivingMaxScore = numScore;
            if (isDanger) zDangerCount += 1;
            else if (isWarn) zWarnCount += 1;
            const badgeClass = isDanger ? "badge badge-danger" : (isWarn ? "badge badge-warning" : "badge badge-safe");
            const badgeText = isDanger ? "NGUY HIỂM" : (isWarn ? "CẢNH BÁO" : "AN TOÀN");
            const threatPillClass = isDanger ? "threat-pill-danger" : (isWarn ? "threat-pill-warn" : "threat-pill-safe");
            zSegCalibrations.push({ level: isDanger ? "danger" : (isWarn ? "warning" : "safe"), score: numScore });
            const snapHtml = s.snapshot_url
                ? `<img src="${escapeHtml(s.snapshot_url)}" class="seg-snapshot-thumb" onclick="openSnapshotModal('${escapeJsArg(s.snapshot_url)}', '${escapeJsArg(s.segment_id)}', '${escapeJsArg(yActionTitle)}', '${escapeJsArg(s.time_range)}', '${escapeJsArg(fullDescText)}', '${escapeJsArg(predText)}', '${escapeJsArg(activeModelTier)}')" />`
                : `<span class="mono text-muted">--</span>`;

            return `
                <tr data-row-key="${escapeHtml(rowKey)}" data-row-idx="${idx}" data-start-sec="${startSec}" style="cursor: pointer;">
                    <td>
                        <div class="seg-range-badge mono">${escapeHtml(s.time_range || "")}</div>
                        <div class="seg-id-sub mono">${escapeHtml(formatSegmentLabel(s.segment_id, idx))}</div>
                    </td>
                    <td><div class="seg-summary-line">${escapeHtml(summaryText)}</div></td>
                    <td>
                        <div class="threat-header-row">
                            <span class="${badgeClass}">${badgeText}</span>
                            <div class="threat-score-pill mono ${threatPillClass}">${numScore.toFixed(1)} <span class="threat-scale">/ 10</span></div>
                        </div>
                    </td>
                    <td style="text-align: center;">${snapHtml}</td>
                </tr>
            `;
        }

        // Xác định lời văn quan sát, ảnh chụp và tham chiếu gốc ở nhánh Z theo chính sách hàng đợi và mức tài nguyên:
        let zNarrative = "";
        let zSnapUrl = s.degraded_snapshot_url || s.snapshot_url;
        let refScore = numScore;
        let refIsDanger = isDanger;
        let refIsWarn = isWarn;
        const cleanDegNar = s.degraded_narrative ? stripMachineTokens(s.degraded_narrative) : "";

        if (isDropOldest) {
            // Chính sách 1 (Ưu tiên khung mới): Nhảy cóc qua các khung hình trung gian nhưng Gemini vẫn nhận được các khung hình thưa hiện tại
            if (sev === 1) {
                if (isDanger) {
                    zNarrative = cleanDegNar && /(?:xô xát|va chạm|đánh|giằng co|xô đẩy|tấn công|ngã)/.test(cleanDegNar.toLowerCase())
                        ? cleanDegNar
                        : "Các cá nhân tiến sát vào nhau, xuất hiện hành động xô đẩy và va chạm tay chân trực tiếp dù nhịp chuyển động hơi ngắt quãng.";
                } else if (isWarn) {
                    zNarrative = cleanDegNar && /(?:đối diện|đối mặt|căng thẳng|áp sát|chỉ tay|tranh cãi)/.test(cleanDegNar.toLowerCase())
                        ? cleanDegNar
                        : "Các cá nhân đứng đối diện nhau khá gần với cử chỉ trao đổi căng thẳng.";
                } else {
                    zNarrative = cleanDegNar || summaryText;
                }
            } else if (sev === 2) {
                if (isDanger) {
                    zNarrative = cleanDegNar && /(?:xô xát|va chạm|đánh|giằng co|xô đẩy|tấn công|ngã|áp sát)/.test(cleanDegNar.toLowerCase())
                        ? cleanDegNar
                        : "Các cá nhân đang áp sát và xô đẩy nhau trực tiếp, một số nhịp vung tay nhanh ở giữa đoạn bị ngắt quãng.";
                } else if (isWarn) {
                    zNarrative = cleanDegNar && /(?:đối diện|đối mặt|căng thẳng|áp sát|gần nhau|tranh cãi)/.test(cleanDegNar.toLowerCase())
                        ? cleanDegNar
                        : "Các cá nhân đứng gần nhau trong tư thế đối mặt căng thẳng.";
                } else {
                    zNarrative = cleanDegNar || summaryText;
                }
            } else {
                // Mức 3 (Cạn kiệt tài nguyên cực hạn): Chỉ còn vài khung hình thưa nhưng Gemini vẫn nhận diện được trạng thái áp sát/xô đẩy nếu có ẩu đả
                if (isDanger) {
                    zNarrative = "Qua vài khung hình thưa còn lại, ghi nhận các cá nhân đứng áp sát đối diện nhau và có cử chỉ xô đẩy, giằng co căng thẳng.";
                } else if (isWarn) {
                    zNarrative = "Qua các khung hình thưa, ghi nhận các cá nhân đứng gần nhau trao đổi với tư thế đối diện.";
                } else {
                    zNarrative = cleanDegNar || summaryText;
                }
            }
        } else {
            // Chính sách 2 (Giữ tuần tự FIFO): Hàng đợi ứ đọng khung hình cũ từ các phân đoạn trước -> Trễ pha thời gian
            const lagStep = sev === 1 ? 1 : (sev === 2 ? Math.min(2, idx) : idx);
            const laggedSeg = segs[Math.max(0, idx - lagStep)] || s;
            const lagScore = parseFloat(laggedSeg.danger_score || 0);
            const lagDanger = lagScore >= 8.0 || laggedSeg.severity === "danger";
            const lagWarn = !lagDanger && (lagScore >= 4.0 || laggedSeg.severity === "warning");
            if (idx > 0 && lagStep > 0 && laggedSeg !== s) {
                refScore = lagScore;
                refIsDanger = lagDanger;
                refIsWarn = lagWarn;
                zNarrative = ensureConsistentSegmentSummary(
                    stripMachineTokens(laggedSeg.scene_summary || laggedSeg.context_description || summaryText),
                    lagDanger,
                    lagWarn
                );
                zSnapUrl = laggedSeg.snapshot_url || laggedSeg.degraded_snapshot_url || calmFallbackSnap || s.snapshot_url;
            } else {
                zNarrative = cleanDegNar || summaryText;
                zSnapUrl = s.degraded_snapshot_url || s.snapshot_url;
            }
        }

        // Gemini là bộ hiệu chỉnh cuối cùng cho CẢ lời phân tích LẪN nhãn mức độ & điểm số trên nhánh Z:
        const cal = calibrateSegmentVerdictFromGeminiText(zNarrative, refScore, refIsDanger, refIsWarn, sev);
        if (cal.score > survivingMaxScore) survivingMaxScore = cal.score;
        if (cal.level === "danger") zDangerCount += 1;
        else if (cal.level === "warning") zWarnCount += 1;
        zSegCalibrations.push(cal);

        const zActionTitle = cal.level === "danger"
            ? (stripMachineTokens(s.degraded_action || "") || "Xô đẩy và va chạm trực tiếp")
            : (cal.level === "warning"
                ? "Áp sát / Đối đầu căng thẳng"
                : "Sinh hoạt và trao đổi tự nhiên");
        const zPredText = cal.level === "danger"
            ? "Tình trạng xô xát có thể tiếp diễn, cần sớm can ngăn và tách các bên ra."
            : (cal.level === "warning"
                ? "Cần chú ý quan sát khoảng cách và cử chỉ giữa các cá nhân trong vài giây tới."
                : "Mọi người tiếp tục duy trì hoạt động bình thường trong vài giây tiếp theo.");

        const snapHtml = zSnapUrl
            ? `<img src="${escapeHtml(zSnapUrl)}" class="seg-snapshot-thumb" onclick="openSnapshotModal('${escapeJsArg(zSnapUrl)}', '${escapeJsArg(s.segment_id)}', '${escapeJsArg(zActionTitle)}', '${escapeJsArg(s.time_range)}', '${escapeJsArg(zNarrative)}', '${escapeJsArg(zPredText)}', '${escapeJsArg(activeModelTier)}')" />`
            : `<span class="mono text-muted">--</span>`;

        return `
            <tr data-row-key="${escapeHtml(rowKey)}" data-row-idx="${idx}" data-start-sec="${startSec}" style="cursor: pointer;">
                <td>
                    <div class="seg-range-badge mono">${escapeHtml(s.time_range || "")}</div>
                    <div class="seg-id-sub mono">${escapeHtml(formatSegmentLabel(s.segment_id, idx))}</div>
                </td>
                <td>
                    <div class="seg-summary-line">${escapeHtml(zNarrative)}</div>
                </td>
                <td>
                    <div class="threat-header-row">
                        <span class="${cal.badgeClass}">${cal.badgeText}</span>
                        <div class="threat-score-pill mono ${cal.pillClass}">${cal.score.toFixed(1)} <span class="threat-scale">/ 10</span></div>
                    </div>
                </td>
                <td style="text-align: center;">${snapHtml}</td>
            </tr>
        `;
    }).join("");

    if (zSegContainer) {
        zSegContainer.innerHTML = zSegHtml;
        restoreTableScrollAnchor(zSegAnchor);
    }

    // Đồng bộ thanh Heatmap Cột Phải (#split-vid-z-heatmap) khớp với kết quả hiệu chỉnh của Gemini trên Cột Phải
    if (zHm) {
        zHm.innerHTML = "";
        hmData.forEach((slot, idx) => {
            const c = document.createElement("div");
            let slotLevel = slot.level || "safe";
            let slotScore = parseFloat(slot.score || 0);
            if (!isOptimal && zSegCalibrations.length > 0) {
                const segIdx = Math.min(zSegCalibrations.length - 1, Math.floor((idx / Math.max(1, hmData.length)) * zSegCalibrations.length));
                const segCal = zSegCalibrations[segIdx];
                if (segCal) {
                    slotLevel = segCal.level;
                    slotScore = segCal.score;
                }
            }
            const extra = !isOptimal ? "heatmap-segment seg-z-delayed" : "";
            c.className = `heatmap-cell ${slotLevel} ${extra}`.trim();
            c.title = `[Luồng Tùy Chỉnh · ${slot.time_str}] Điểm: ${slotScore.toFixed(1)}`;
            c.onclick = () => {
                if (yPlayer) yPlayer.currentTime = slot.time || 0;
            };
            zHm.appendChild(c);
        });
    }

    // 5. Tổng hợp thẻ Đánh Giá An Toàn Cột Phải (#split-z-rep-*) đồng bộ 100% với kết quả các phân đoạn mà Gemini đã hiệu chỉnh
    const zThreatBadge = document.getElementById("split-z-rep-threat");
    if (isOptimal) {
        if (zThreatBadge) {
            zThreatBadge.textContent = yThreatText;
            zThreatBadge.className = yThreatClass;
        }
        safeSetText("split-z-rep-incident", yIncident);
        safeSetText("split-z-rep-diagnosis", yDiagnosis);
        safeSetText("split-z-rep-rec", yRec);
    } else if (zDangerCount > 0 || survivingMaxScore >= 8.0) {
        if (zThreatBadge) {
            zThreatBadge.textContent = "NGUY HIỂM";
            zThreatBadge.className = "badge badge-danger";
        }
        safeSetText(
            "split-z-rep-incident",
            isDropOldest
                ? "Phát hiện hành vi xô đẩy và va chạm thể xác trực tiếp qua các khung hình còn lại."
                : "Phát hiện xung đột và va chạm thể xác (ghi nhận chậm nhịp hơn thực tế)."
        );
        safeSetText(
            "split-z-rep-diagnosis",
            isDropOldest
                ? "Dù số lượng khung hình giảm khiến một số nhịp vung tay chớp nhoáng bị ngắt quãng, AI vẫn nhận diện được các cá nhân đang áp sát xô đẩy và va chạm thể xác liên tục."
                : "Do xử lý tuần tự các khung hình tồn đọng từ đầu phiên nên thời điểm phát hiện ẩu đả bị trễ nhịp hơn so với diễn biến thực tế trên video."
        );
        safeSetText("split-z-rep-rec", "Khẩn trương can ngăn các cá nhân đang va chạm và ổn định trật tự khu vực.");
    } else if (zWarnCount > 0 || survivingMaxScore >= 4.0) {
        if (zThreatBadge) {
            zThreatBadge.textContent = "CẢNH BÁO";
            zThreatBadge.className = "badge badge-warning";
        }
        safeSetText(
            "split-z-rep-incident",
            isDropOldest
                ? "Ghi nhận các cá nhân đứng áp sát đối đầu căng thẳng và có cử chỉ xô đẩy."
                : "Ghi nhận các cá nhân tiến lại gần nhau trong trạng thái đối mặt căng thẳng."
        );
        safeSetText(
            "split-z-rep-diagnosis",
            isDropOldest
                ? "Qua các khung hình thưa còn lại, AI nhận thấy rõ đám đông đứng sát nhau trong tư thế căng thẳng và xô đẩy, dù bị lỡ mất một số khoảnh khắc ra đòn nhanh nhất."
                : "Hệ thống đang xử lý đến giai đoạn các cá nhân bắt đầu tiếp cận và đứng đối diện căng thẳng từ các giây trước đó."
        );
        safeSetText("split-z-rep-rec", "Theo dõi sát tình hình và chủ động can thiệp sớm để ngăn chặn xô xát.");
    } else {
        if (zThreatBadge) {
            zThreatBadge.textContent = "AN TOÀN";
            zThreatBadge.className = "badge badge-safe";
        }
        safeSetText(
            "split-z-rep-incident",
            "Khu vực duy trì trạng thái sinh hoạt và đứng trao đổi bình thường."
        );
        safeSetText(
            "split-z-rep-diagnosis",
            "Các khung hình ghi nhận những người trong khu vực đang giữ vị trí ổn định, trò chuyện hoặc di chuyển tự nhiên mà không thấy va chạm."
        );
        safeSetText("split-z-rep-rec", "Tiếp tục quan sát diễn biến thông thường tại khu vực.");
    }
}

function renderVideoParallelLoop() {
    if (!isVideoParallelActive) return;
    videoTickCounter += 1;

    const yPlayer = document.getElementById("split-vid-y-player");
    const fallbackPlayer = document.getElementById("result-annotated-video") || document.getElementById("result-orig-video");
    const zCanvas = document.getElementById("split-vid-z-canvas");
    const st = osBranchZState;

    if (zCanvas) {
        const zCtx = zCanvas.getContext("2d");
        const w = zCanvas.width || 1280;
        const h = zCanvas.height || 720;
        const activeVideoEl = (yPlayer && yPlayer.readyState >= 2) ? yPlayer : ((fallbackPlayer && fallbackPlayer.readyState >= 2) ? fallbackPlayer : null);

        if (activeVideoEl) {
            if (!activeVideoEl.paused || videoRingBuffer.length === 0) {
                pushFrameToRingBuffer(videoRingBuffer, activeVideoEl, w, h);
            }
            renderDegradedCanvasFrame(zCtx, videoRingBuffer, activeVideoEl, w, h, st, videoTickCounter, false);
        } else {
            const snapFallback = getLatestRealSnapshotElement();
            if (snapFallback) {
                renderDegradedCanvasFrame(zCtx, videoRingBuffer, snapFallback, w, h, st, videoTickCounter, false);
            }
        }
    }

    videoParallelAnimId = requestAnimationFrame(renderVideoParallelLoop);
}

function enterVideoParallelSplit() {
    const splitWorkspace = document.getElementById("video-parallel-workspace");
    if (!splitWorkspace) return;

    const importCard = document.querySelector("#tab-video .import-card");
    const timelineSec = document.getElementById("timeline-section");
    const trimmerSec = document.getElementById("trimmer-section");
    const procSec = document.getElementById("processing-section");
    const resSec = document.getElementById("results-section");

    if (importCard) importCard.classList.add("hidden");
    if (timelineSec) timelineSec.classList.add("hidden");
    if (trimmerSec) trimmerSec.classList.add("hidden");
    if (procSec) procSec.classList.add("hidden");
    if (resSec) resSec.classList.add("hidden");

    splitWorkspace.classList.remove("hidden");
    window.scrollTo({ top: 0, behavior: "smooth" });

    isVideoParallelActive = true;
    videoRingBuffer = [];
    lastVideoZCanvasFrame = null;
    videoTickCounter = 0;
    initParallelInteractionSync();
    updateDualModeEvaluation(osBranchZState.cap, osBranchZState.delay, osBranchZState.policy);
    populateVideoParallelSplitView();

    const yPlayer = document.getElementById("split-vid-y-player");
    if (yPlayer && yPlayer.src) {
        yPlayer.play().catch(() => {});
    }

    if (videoParallelAnimId) cancelAnimationFrame(videoParallelAnimId);
    videoParallelAnimId = requestAnimationFrame(renderVideoParallelLoop);
}

function exitVideoParallelSplit() {
    isVideoParallelActive = false;
    if (videoParallelAnimId) {
        cancelAnimationFrame(videoParallelAnimId);
        videoParallelAnimId = null;
    }
    const yPlayer = document.getElementById("split-vid-y-player");
    if (yPlayer) {
        if (!yPlayer.paused) yPlayer.pause();
        const annotVid = document.getElementById("result-annotated-video");
        const origVid = document.getElementById("result-orig-video");
        if (annotVid && !isNaN(yPlayer.currentTime)) annotVid.currentTime = yPlayer.currentTime;
        if (origVid && !isNaN(yPlayer.currentTime)) origVid.currentTime = yPlayer.currentTime;
    }

    const splitWorkspace = document.getElementById("video-parallel-workspace");
    if (splitWorkspace) splitWorkspace.classList.add("hidden");

    const importCard = document.querySelector("#tab-video .import-card");
    const timelineSec = document.getElementById("timeline-section");
    const resSec = document.getElementById("results-section");
    if (importCard) importCard.classList.remove("hidden");
    if (timelineSec && typeof currentVideoData !== "undefined" && currentVideoData) {
        timelineSec.classList.remove("hidden");
    }
    if (resSec) resSec.classList.remove("hidden");
}

function toggleSplitVideoPlayback() {
    const yPlayer = document.getElementById("split-vid-y-player");
    if (!yPlayer) return;
    if (yPlayer.paused) {
        yPlayer.play().catch(() => {});
    } else {
        yPlayer.pause();
    }
}

function restartSplitVideoPlayback() {
    const yPlayer = document.getElementById("split-vid-y-player");
    if (!yPlayer) return;
    videoRingBuffer = [];
    yPlayer.currentTime = 0;
    yPlayer.play().catch(() => {});
}

function renderHeatmapZTrack(heatmapData, totalDuration) {
    const zBar = document.getElementById("timeline-heatmap-bar-z");
    if (!zBar) return;
    zBar.innerHTML = "";
}

// ==============================================================================
// ĐỒNG BỘ TƯƠNG TÁC CUỘN BẢNG & RÊ CHUỘT GIỮA HAI CỘT SONG SONG (TRÁI <-> PHẢI)
// (Không đồng bộ mở modal xem ảnh để người dùng xem độc lập từng ảnh chứng cứ)
// ==============================================================================
let isSyncingParallelScroll = false;

function syncParallelTableScroll(srcWrapper, dstWrapper, srcTbodyId, dstTbodyId) {
    if (!srcWrapper || !dstWrapper || isSyncingParallelScroll) return;
    isSyncingParallelScroll = true;
    try {
        dstWrapper.scrollLeft = srcWrapper.scrollLeft;

        const maxSrcScroll = Math.max(0, srcWrapper.scrollHeight - srcWrapper.clientHeight);
        const maxDstScroll = Math.max(0, dstWrapper.scrollHeight - dstWrapper.clientHeight);
        if (maxSrcScroll <= 1 || maxDstScroll <= 1) {
            dstWrapper.scrollTop = srcWrapper.scrollTop;
            return;
        }
        if (srcWrapper.scrollTop <= 2) {
            dstWrapper.scrollTop = 0;
            return;
        }
        if (srcWrapper.scrollTop >= maxSrcScroll - 2) {
            dstWrapper.scrollTop = maxDstScroll;
            return;
        }

        const srcTbody = document.getElementById(srcTbodyId);
        const dstTbody = document.getElementById(dstTbodyId);
        if (srcTbody && dstTbody && srcTbody.children.length > 0 && srcTbody.children.length === dstTbody.children.length) {
            const srcRows = srcTbody.children;
            const dstRows = dstTbody.children;
            const firstSrcTop = srcRows[0].offsetTop;
            const firstDstTop = dstRows[0].offsetTop;
            const targetY = srcWrapper.scrollTop + firstSrcTop;

            for (let i = 0; i < srcRows.length; i++) {
                const rSrc = srcRows[i];
                const rTop = rSrc.offsetTop;
                const rHeight = Math.max(1, rSrc.offsetHeight);
                if (targetY <= rTop + rHeight || i === srcRows.length - 1) {
                    const ratio = Math.max(0, Math.min(1, (targetY - rTop) / rHeight));
                    const rDst = dstRows[i];
                    const dstTargetTop = (rDst.offsetTop - firstDstTop) + ratio * Math.max(1, rDst.offsetHeight);
                    dstWrapper.scrollTop = Math.max(0, Math.min(maxDstScroll, dstTargetTop));
                    return;
                }
            }
        }

        const pct = srcWrapper.scrollTop / maxSrcScroll;
        dstWrapper.scrollTop = pct * maxDstScroll;
    } finally {
        requestAnimationFrame(() => {
            isSyncingParallelScroll = false;
        });
    }
}

function bindParallelPairSync(leftWrapId, rightWrapId, leftTbodyId, rightTbodyId, enableVideoRowSeek = false) {
    const leftWrap = document.getElementById(leftWrapId);
    const rightWrap = document.getElementById(rightWrapId);
    if (leftWrap && rightWrap && !leftWrap.dataset.syncBound) {
        leftWrap.dataset.syncBound = "1";
        rightWrap.dataset.syncBound = "1";

        leftWrap.addEventListener("scroll", () => {
            syncParallelTableScroll(leftWrap, rightWrap, leftTbodyId, rightTbodyId);
        }, { passive: true });

        rightWrap.addEventListener("scroll", () => {
            syncParallelTableScroll(rightWrap, leftWrap, rightTbodyId, leftTbodyId);
        }, { passive: true });
    }

    const leftTbody = document.getElementById(leftTbodyId);
    const rightTbody = document.getElementById(rightTbodyId);
    if (leftTbody && rightTbody && !leftTbody.dataset.hoverSyncBound) {
        leftTbody.dataset.hoverSyncBound = "1";
        rightTbody.dataset.hoverSyncBound = "1";

        const setPairHover = (idxStr, active) => {
            if (idxStr === null || idxStr === undefined) return;
            const lRow = leftTbody.querySelector(`tr[data-row-idx="${idxStr}"]`);
            const rRow = rightTbody.querySelector(`tr[data-row-idx="${idxStr}"]`);
            if (lRow) lRow.classList.toggle("split-row-synced-hover", active);
            if (rRow) rRow.classList.toggle("split-row-synced-hover", active);
        };

        const handleOver = (e) => {
            const tr = e.target.closest("tr[data-row-idx]");
            if (tr) setPairHover(tr.getAttribute("data-row-idx"), true);
        };
        const handleOut = (e) => {
            const tr = e.target.closest("tr[data-row-idx]");
            if (tr) setPairHover(tr.getAttribute("data-row-idx"), false);
        };

        leftTbody.addEventListener("mouseover", handleOver);
        leftTbody.addEventListener("mouseout", handleOut);
        rightTbody.addEventListener("mouseover", handleOver);
        rightTbody.addEventListener("mouseout", handleOut);

        if (enableVideoRowSeek) {
            const handleRowClick = (e) => {
                // Giữ độc lập hoàn toàn việc bấm xem ảnh chứng cứ (không đồng bộ mở modal ảnh)
                if (e.target.closest("img.seg-snapshot-thumb, img.snapshot-thumb, button, a")) {
                    return;
                }
                const tr = e.target.closest("tr[data-row-idx]");
                if (!tr) return;
                const idxStr = tr.getAttribute("data-row-idx");
                const startSec = parseFloat(tr.getAttribute("data-start-sec") || "0");

                leftTbody.querySelectorAll("tr.split-row-active-focus").forEach(el => el.classList.remove("split-row-active-focus"));
                rightTbody.querySelectorAll("tr.split-row-active-focus").forEach(el => el.classList.remove("split-row-active-focus"));

                const lRow = leftTbody.querySelector(`tr[data-row-idx="${idxStr}"]`);
                const rRow = rightTbody.querySelector(`tr[data-row-idx="${idxStr}"]`);
                if (lRow) lRow.classList.add("split-row-active-focus");
                if (rRow) rRow.classList.add("split-row-active-focus");

                const yPlayer = document.getElementById("split-vid-y-player");
                if (yPlayer && !isNaN(startSec)) {
                    yPlayer.currentTime = startSec;
                }
            };
            leftTbody.addEventListener("click", handleRowClick);
            rightTbody.addEventListener("click", handleRowClick);
        }
    }
}

function initParallelInteractionSync() {
    bindParallelPairSync("live-y-table-wrapper", "live-z-table-wrapper", "live-y-log-list", "live-z-log-list", false);
    bindParallelPairSync("split-vid-y-table-wrapper", "split-vid-z-table-wrapper", "split-y-segments-list", "split-z-segments-list", true);

    const yStatsBar = document.getElementById("live-y-stats-bar");
    const zStatsBar = document.getElementById("live-z-stats-bar");
    if (yStatsBar && zStatsBar && !yStatsBar.dataset.syncBound) {
        yStatsBar.dataset.syncBound = "1";
        zStatsBar.dataset.syncBound = "1";
        yStatsBar.addEventListener("scroll", () => {
            if (isSyncingParallelScroll) return;
            isSyncingParallelScroll = true;
            zStatsBar.scrollLeft = yStatsBar.scrollLeft;
            requestAnimationFrame(() => { isSyncingParallelScroll = false; });
        }, { passive: true });
        zStatsBar.addEventListener("scroll", () => {
            if (isSyncingParallelScroll) return;
            isSyncingParallelScroll = true;
            yStatsBar.scrollLeft = zStatsBar.scrollLeft;
            requestAnimationFrame(() => { isSyncingParallelScroll = false; });
        }, { passive: true });
    }
}

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initParallelInteractionSync);
} else {
    initParallelInteractionSync();
}

// ==============================================================================
// GLOBAL WINDOW BINDINGS
// ==============================================================================
window.switchTab = switchTab;
window.toggleCamera = toggleCamera;
window.toggleCameraEnhancer = toggleCameraEnhancer;
window.captureManualSnapshot = captureManualSnapshot;
window.clearLogs = clearLogs;
window.exportLogsToCSV = exportLogsToCSV;
window.openSnapshotModal = openSnapshotModal;
window.closeSnapshotModal = closeSnapshotModal;
window.openLivePipelineModal = openLivePipelineModal;
window.closeLivePipelineModal = closeLivePipelineModal;
window.previewConveyorFrame = previewConveyorFrame;
window.releaseConveyorFrame = releaseConveyorFrame;
window.setFlipbookSpeed = setFlipbookSpeed;
window.toggleFlipbookOnionSkin = toggleFlipbookOnionSkin;
window.switchSourceMode = switchSourceMode;
window.handleFileSelected = handleFileSelected;
window.handleURLImport = handleURLImport;
window.loadSampleVideo = loadSampleVideo;
window.resetDropzoneUI = resetDropzoneUI;
window.applyPreset = applyPreset;
window.onRangeStartChange = onRangeStartChange;
window.onRangeEndChange = onRangeEndChange;
window.launchProcessing = launchProcessing;
window.focusTimelineSegment = focusTimelineSegment;
window.toggleLoopCurrentSegment = toggleLoopCurrentSegment;
window.clearSegmentFocus = clearSegmentFocus;
window.filterByEntity = filterByEntity;
window.sendChatMessage = sendChatMessage;
window.confirmURLRangeExtract = confirmURLRangeExtract;
window.setSlicePreset = setSlicePreset;
window.renderExecutiveSceneNarrative = renderExecutiveSceneNarrative;
window.renderBehaviorAnalytics = renderBehaviorAnalytics;
window.seekBothPlayers = seekBothPlayers;
window.toggleTelemetryDrawer = toggleTelemetryDrawer;
window.toggleInlineTelemetryPanel = toggleInlineTelemetryPanel;
window.closeTelemetryPanel = closeTelemetryPanel;
window.onOSLabSliderInput = onOSLabSliderInput;
window.commitOSLabConfig = commitOSLabConfig;
window.applyOSLabPreset = applyOSLabPreset;
window.triggerOSLabStressBurst = triggerOSLabStressBurst;
window.resetOSLabCounters = resetOSLabCounters;
window.renderOSPipelineReport = renderOSPipelineReport;
window.toggleTheme = toggleTheme;
window.setTheme = setTheme;
window.initTheme = initTheme;
window.drawMultiTrackActorTimeline = drawMultiTrackActorTimeline;
window.drawEventCentricFlowStreams = drawEventCentricFlowStreams;
window.getSegmentMilestoneTitle = getSegmentMilestoneTitle;
window.updateEventFlowPlayhead = updateEventFlowPlayhead;
window.showEventFlowTooltip = showEventFlowTooltip;
window.hideEventFlowTooltip = hideEventFlowTooltip;

window.openOSExperimentModal = openOSExperimentModal;
window.closeOSExperimentModal = closeOSExperimentModal;
window.switchLabScenario = switchLabScenario;
window.applyLabBufferPreset = applyLabBufferPreset;
window.setLabBufferPolicy = setLabBufferPolicy;
window.onLabBufferKnobChange = onLabBufferKnobChange;
window.triggerLabDeadlock = triggerLabDeadlock;
window.resolveLabDeadlock = resolveLabDeadlock;
window.runLabMemorySim = runLabMemorySim;

window.updateDualModeEvaluation = updateDualModeEvaluation;
window.simulateControlledStall = simulateControlledStall;
window.resetToHardwareOptimal = resetToHardwareOptimal;
window.runOSLiveBenchmark = runOSLiveBenchmark;
window.applySplitResourcePreset = applySplitResourcePreset;

window.onOSLabPolicyChange = onOSLabPolicyChange;
window.onVideoZControlInput = onVideoZControlInput;
window.applyVideoZUnderProvisionPreset = applyVideoZUnderProvisionPreset;
window.renderHeatmapZTrack = renderHeatmapZTrack;

window.enterLiveParallelSplit = enterLiveParallelSplit;
window.exitLiveParallelSplit = exitLiveParallelSplit;
window.enterVideoParallelSplit = enterVideoParallelSplit;
window.exitVideoParallelSplit = exitVideoParallelSplit;
window.toggleSplitVideoPlayback = toggleSplitVideoPlayback;
window.restartSplitVideoPlayback = restartSplitVideoPlayback;
window.populateVideoParallelSplitView = populateVideoParallelSplitView;
window.selectPreflightZPreset = selectPreflightZPreset;
window.syncPreflightZInputs = syncPreflightZInputs;
window.onPreflightZControlInput = onPreflightZControlInput;
window.toggleFreezePane = toggleFreezePane;
