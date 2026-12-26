(() => {
  'use strict';

  const measurementId = 'G-HERDRBQDXN';
  const productionHosts = new Set(['blakegames.pages.dev', 'ryanmerrillmba.github.io']);
  const sentryDsn = 'https://a25ce3394b6962cd0850a87405e84a3b@o4509522489835520.ingest.us.sentry.io/4512664566890496';
  const defaultBuildVersion = '2026.12.25.4';

  function resolveEnvironment(hostname) {
    if (productionHosts.has(hostname)) return 'production';
    if (hostname === 'staging.blakegames.pages.dev') return 'staging';
    return 'development';
  }

  const isProduction = productionHosts.has(location.hostname);
  const environment = resolveEnvironment(location.hostname);
  const isStaging = environment === 'staging';
  const enableSentryReplay = isProduction || isStaging;
  const pageName = document.documentElement.dataset.game || 'landing';
  const release = 'blakegames@' + (document.querySelector('meta[name="build-version"]')?.content || defaultBuildVersion);
  const currentScriptSrc = (document.currentScript && document.currentScript.src) || location.href;
  const telemetryBaseUrl = new URL('./', currentScriptSrc).href;
  const sdkUrl = new URL('vendor/telemetry-sdk.min.js', telemetryBaseUrl).href;
  const useTunnel = isProduction || location.hostname.endsWith('.blakegames.pages.dev');
  const tunnelUrl = useTunnel ? new URL('api/report', telemetryBaseUrl).href : undefined;

  let loaded = false;
  let analyticsLoaded = false;
  let sentryReady = false;
  let sentryFailed = false;
  let hasInteracted = false;
  const pageStartMs = Date.now();
  const queue = [];
  const pendingExceptions = [];
  const pendingReports = [];
  const recentErrors = [];

  function recordRecentError(entry) {
    recentErrors.push({ time: new Date().toISOString(), ...entry });
    if (recentErrors.length > 20) recentErrors.shift();
  }

  function emit(name, data = {}) {
    const payload = { game: pageName, ...data };
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({ event: name, ...payload });
    window.dispatchEvent(new CustomEvent('blakegames:telemetry', { detail: { name, payload } }));
    if (analyticsLoaded && typeof window.gtag === 'function') window.gtag('event', name, payload);
    if (sentryReady && window.Sentry) {
      window.Sentry.addBreadcrumb({ category: 'game', message: name, data: payload, level: 'info' });
    } else {
      queue.push({ name, payload });
    }
  }

  function script(src, onload, onerror) {
    const node = document.createElement('script');
    node.src = src;
    node.async = true;
    node.crossOrigin = 'anonymous';
    node.onload = onload;
    node.onerror = () => {
      console.warn(`Telemetry dependency unavailable: ${src}`);
      onerror?.();
    };
    document.head.appendChild(node);
  }

  function startAnalytics() {
    if (!isProduction || analyticsLoaded) return;
    const verificationRun = new URLSearchParams(location.search).has('analytics-test');
    analyticsLoaded = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = window.gtag || function gtag() { window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    window.gtag('config', measurementId, {
      anonymize_ip: true
    });
    script(
      `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(measurementId)}`,
      () => {
        if (verificationRun) {
          emit('analytics_verification', { source: 'tag_loaded' });
          reportAnalyticsVerification('tag_loaded');
        }
      },
      () => reportAnalyticsVerification('tag_failed_to_load')
    );
    if (pageName !== 'landing') {
      emit('game_start', {
        entry: 'page_load',
        device: window.innerWidth <= 900 ? 'mobile' : 'desktop',
        orientation: window.innerWidth >= window.innerHeight ? 'landscape' : 'portrait'
      });
    }
  }

  function captureErrorToSentry(err, context = {}) {
    const normalized = err instanceof Error ? err : new Error(String(err || 'Unknown error'));
    recordRecentError({ message: normalized.message, ...context });
    if (sentryReady && window.Sentry) {
      window.Sentry.captureException(normalized, { tags: { game: pageName, ...context.tags }, extra: context.extra });
    } else {
      pendingExceptions.push({ error: normalized, context });
      // Eagerly initialize Sentry on any real crash so boot/startup crashes are never lost
      loadTelemetry();
    }
  }

  const REPORT_LABELS = {
    frozen: "Frozen / Won't Load",
    controls: 'Controls Broken',
    sound: 'Sound Problem',
    glitch: 'Glitch / Stuck',
    idea: 'Cool Idea for Blake'
  };

  function makeReportId() {
    return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
  }

  function flushPendingReports() {
    if (!sentryReady || !window.Sentry) return [];
    const ids = [];
    pendingReports.splice(0).forEach((report) => {
      try {
        if (typeof window.Sentry.captureFeedback === 'function') {
          window.Sentry.captureFeedback({
            name: 'BlakeGames Player',
            email: 'player@blakegames.pages.dev',
            message: `[${report.category}] ${report.note || '(No extra note)'} | game=${report.game} | viewport=${report.viewport} | touch=${report.touchActive}`
          });
        }
      } catch (_) {}
      const label = REPORT_LABELS[report.category] || report.category;
      const noteSnippet = report.note ? ` — "${report.note.slice(0, 90)}"` : ` (#${report.reportId})`;
      const reportErr = new Error(`[${label}] in ${report.game}${noteSnippet}`);
      reportErr.name = 'PlayerBugReport';
      const eventId = window.Sentry.captureException(reportErr, {
        level: 'error',
        fingerprint: ['blakegames-player-report', report.game, report.category, report.reportId],
        tags: {
          user_report: 'true',
          report_category: report.category,
          game: report.game,
          device: report.device,
          touch_active: String(report.touchActive)
        },
        extra: {
          reportId: report.reportId,
          note: report.note,
          url: report.url,
          viewport: report.viewport,
          orientation: report.orientation,
          userAgent: report.userAgent,
          recentErrors: report.recentErrors,
          hasScreenshot: Boolean(report.screenshot)
        }
      });
      if (eventId) ids.push(eventId);
    });
    return ids;
  }

  function waitForSentryDelivery(timeoutMs = 4500) {
    return new Promise((resolve) => {
      const start = Date.now();
      const finish = () => {
        flushPendingReports();
        if (window.Sentry && typeof window.Sentry.flush === 'function') {
          Promise.resolve(window.Sentry.flush(Math.max(1000, timeoutMs - (Date.now() - start))))
            .then((ok) => resolve(ok !== false))
            .catch(() => resolve(false));
        } else {
          resolve(true);
        }
      };
      if (sentryReady && window.Sentry) {
        finish();
        return;
      }
      const timer = setInterval(() => {
        if (sentryReady && window.Sentry) {
          clearInterval(timer);
          finish();
        } else if (sentryFailed || Date.now() - start >= timeoutMs) {
          clearInterval(timer);
          resolve(false);
        }
      }, 60);
    });
  }

  function loadTelemetry() {
    if (loaded) return;
    loaded = true;
    sentryFailed = false;
    script(sdkUrl, () => {
      if (!window.Sentry) {
        loaded = false;
        sentryFailed = true;
        return;
      }
      const integrations = [];
      if (enableSentryReplay && typeof window.Sentry.replayIntegration === 'function') {
        integrations.push(window.Sentry.replayIntegration({ maskAllText: false, blockAllMedia: false }));
      }
      const sentryOptions = {
        dsn: sentryDsn,
        environment,
        release,
        integrations,
        tracesSampleRate: 0,
        replaysSessionSampleRate: 0,
        replaysOnErrorSampleRate: enableSentryReplay ? 1.0 : 0,
        beforeSend(event) {
          event.tags = {
            ...event.tags,
            game: pageName,
            device: window.innerWidth <= 900 ? 'mobile' : 'desktop'
          };
          return event;
        }
      };
      if (tunnelUrl) {
        sentryOptions.tunnel = tunnelUrl;
      }
      window.Sentry.init(sentryOptions);
      sentryReady = true;
      queue.splice(0).forEach(({ name, payload }) => {
        window.Sentry.addBreadcrumb({ category: 'game', message: name, data: payload, level: 'info' });
      });
      pendingExceptions.splice(0).forEach(({ error, context }) => {
        window.Sentry.captureException(error, { tags: { game: pageName, ...context.tags }, extra: context.extra });
      });
      flushPendingReports();
      if (new URLSearchParams(location.search).has('sentry-test')) {
        window.Sentry.captureMessage('BlakeGames telemetry verification', {
          level: 'warning',
          tags: { verification: 'true', game: pageName }
        });
      }
    }, () => {
      loaded = false;
      sentryFailed = true;
    });
  }

  function reportAnalyticsVerification(status) {
    if (!new URLSearchParams(location.search).has('analytics-test')) return;
    const notice = document.createElement('div');
    notice.setAttribute('role', 'status');
    notice.style.cssText = 'position:fixed;z-index:2147483647;left:12px;right:12px;top:12px;padding:14px 16px;border-radius:10px;background:#111827;color:#fff;font:600 16px/1.4 system-ui,sans-serif;text-align:center;box-shadow:0 4px 18px rgba(0,0,0,.35)';
    notice.textContent = status === 'tag_loaded'
      ? 'Analytics test: Google’s tracking script loaded and the verification event was queued.'
      : 'Analytics test: Google’s tracking script was blocked or could not load on this device.';
    document.body.appendChild(notice);
    loadTelemetry();
    let attempts = 0;
    const report = () => {
      if (sentryReady && window.Sentry) {
        window.Sentry.captureMessage(`Google Analytics verification: ${status}`, {
          level: 'warning',
          tags: { verification: 'true', analytics_status: status, game: pageName }
        });
      } else if (attempts++ < 100) {
        window.setTimeout(report, 50);
      } else {
        console.warn('Unable to report Google Analytics verification to Sentry');
      }
    };
    report();
  }

  // Automatic error & boot-crash capture
  window.addEventListener('error', (event) => {
    const target = event.target;
    if (target && target !== window && target.tagName) {
      const src = target.src || target.href || '';
      if (src && !/googletagmanager|sentry-cdn|telemetry-sdk/i.test(src)) {
        emit('game_error', { message: `Resource failed: ${target.tagName}`, source: src });
        captureErrorToSentry(new Error(`Failed to load ${target.tagName}: ${src}`), {
          tags: { error_kind: 'resource_load' },
          extra: { tag: target.tagName, src }
        });
      }
      return;
    }
    emit('game_error', { message: event.message || 'Unknown error', source: event.filename || '' });
    captureErrorToSentry(event.error || new Error(event.message || 'Unknown error'), {
      tags: { error_kind: 'runtime_error' },
      extra: { source: event.filename || '', lineno: event.lineno, colno: event.colno }
    });
  }, true);

  window.addEventListener('unhandledrejection', (event) => {
    emit('game_error', { message: String(event.reason || 'Unhandled rejection'), source: 'unhandledrejection' });
    captureErrorToSentry(event.reason instanceof Error ? event.reason : new Error(String(event.reason || 'Unhandled rejection')), {
      tags: { error_kind: 'unhandled_rejection' }
    });
  });

  // Capture console.error in production so silent 3D/WebGL failures reach Sentry
  const originalConsoleError = console.error;
  console.error = function (...args) {
    originalConsoleError.apply(console, args);
    const msg = args.map((a) => (a instanceof Error ? a.message : String(a))).join(' ').slice(0, 300);
    recordRecentError({ kind: 'console.error', message: msg });
    if (isProduction && sentryReady && window.Sentry) {
      window.Sentry.addBreadcrumb({ category: 'console', message: msg, level: 'error' });
    }
  };

  // WebGL context loss detection
  document.addEventListener('webglcontextlost', () => {
    emit('game_error', { message: 'WebGL context lost', source: 'webgl' });
    captureErrorToSentry(new Error('WebGL context lost'), { tags: { error_kind: 'webgl_context_lost' } });
  }, true);

  // First interaction triggers Sentry + marks active play
  ['pointerdown', 'keydown', 'touchstart'].forEach((evName) =>
    window.addEventListener(evName, () => {
      hasInteracted = true;
      loadTelemetry();
    }, { once: true, passive: evName !== 'keydown' })
  );

  // On production & staging, eagerly load Sentry on window load so startup crashes are always captured
  if (enableSentryReplay) {
    window.addEventListener('load', () => {
      loadTelemetry();
      if (pageName !== 'landing') {
        emit('game_loaded', {
          load_ms: Date.now() - pageStartMs,
          device: window.innerWidth <= 900 ? 'mobile' : 'desktop',
          orientation: window.innerWidth >= window.innerHeight ? 'landscape' : 'portrait'
        });
      }
    }, { once: true });
  }

  // Landing page card click tracking + session duration bucket on exit
  if (pageName === 'landing') {
    document.addEventListener('click', (e) => {
      const btn = e.target && e.target.closest && e.target.closest('a.play-button');
      if (btn) {
        const card = btn.closest('.game-card');
        const title = card?.querySelector('h3')?.textContent?.trim() || btn.getAttribute('href');
        emit('game_card_click', { target_game: title, href: btn.getAttribute('href') || '' });
      }
    });
  } else {
    window.addEventListener('pagehide', () => {
      if (!hasInteracted && !isProduction) return;
      const sec = Math.round((Date.now() - pageStartMs) / 1000);
      const bucket = sec < 30 ? '<30s' : sec < 120 ? '30s-2m' : sec < 300 ? '2m-5m' : '5m+';
      emit('play_duration', { seconds: sec, bucket });
    });
  }

  // ==================== SHARED ARCADE BAR + KID-FRIENDLY BUG REPORTER ====================
  function getHomeUrl() {
    if (location.hostname === 'ryanmerrillmba.github.io') {
      return 'https://blakegames.pages.dev/';
    }
    return '../';
  }

  function captureCanvasPreview() {
    try {
      const canvases = Array.from(document.querySelectorAll('canvas'));
      const mainCanvas = canvases.find((c) => c.id !== 'minimap' && c.width > 120 && c.height > 120) || canvases[0];
      if (!mainCanvas || typeof mainCanvas.toDataURL !== 'function') return '';
      return mainCanvas.toDataURL('image/jpeg', 0.45).slice(0, 80000);
    } catch (_) {
      return '';
    }
  }

  function submitBugReport({ category = 'glitch', note = '', includeScreenshot = true } = {}) {
    const payload = {
      reportId: makeReportId(),
      game: pageName,
      category,
      note: String(note || '').trim().slice(0, 600),
      url: location.href,
      viewport: `${window.innerWidth}x${window.innerHeight}`,
      orientation: window.innerWidth >= window.innerHeight ? 'landscape' : 'portrait',
      device: window.innerWidth <= 900 ? 'mobile' : 'desktop',
      touchActive: Boolean(window.BlakeTouchControls && window.BlakeTouchControls.isVisible && window.BlakeTouchControls.isVisible()),
      userAgent: navigator.userAgent,
      recentErrors: recentErrors.slice(-10),
      screenshot: includeScreenshot ? captureCanvasPreview() : ''
    };
    emit('bug_reported', { category: payload.category, has_note: Boolean(payload.note), report_id: payload.reportId });
    pendingReports.push(payload);
    loadTelemetry();
    flushPendingReports();
    return payload;
  }

  function mountEnvBanner() {
    if (pageName !== 'landing' || !document.body || document.getElementById('blake-env-banner')) return;
    if (!isStaging && location.hostname !== 'dev.blakegames.pages.dev') return;
    const banner = document.createElement('div');
    banner.id = 'blake-env-banner';
    banner.style.cssText = isStaging
      ? 'position:sticky;top:0;z-index:2147483644;padding:8px 14px;text-align:center;font:800 13px/1.3 system-ui,-apple-system,sans-serif;background:#f59e0b;color:#111827;border-bottom:2px solid #b45309;'
      : 'position:sticky;top:0;z-index:2147483644;padding:8px 14px;text-align:center;font:800 13px/1.3 system-ui,-apple-system,sans-serif;background:#4f46e5;color:#ffffff;border-bottom:2px solid #312e81;';
    banner.textContent = isStaging
      ? '🧪 STAGING PREVIEW — Review games here before promoting to Main (blakegames.pages.dev)'
      : '🛠️ DEV ENVIRONMENT — Active development & automated testing build';
    document.body.prepend(banner);
  }

  function mountArcadeBar() {
    mountEnvBanner();
    if (pageName === 'landing' || !document.body || document.getElementById('blake-arcade-bar')) return;

    const style = document.createElement('style');
    style.id = 'blake-arcade-bar-style';
    style.textContent = [
      '#blake-arcade-bar {',
      '  position: fixed;',
      '  top: max(8px, env(safe-area-inset-top));',
      '  left: max(8px, env(safe-area-inset-left));',
      '  z-index: 2147483645;',
      '  display: inline-flex;',
      '  align-items: center;',
      '  gap: 5px;',
      '  pointer-events: none;',
      '}',
      '#blake-home-link, #blake-bug-btn {',
      '  pointer-events: auto;',
      '  display: inline-flex;',
      '  align-items: center;',
      '  justify-content: center;',
      '  gap: 3px;',
      '  height: 26px;',
      '  padding: 0 9px;',
      '  border-radius: 999px;',
      '  border: 1.5px solid rgba(255,255,255,0.45);',
      '  background: rgba(15,23,42,0.82);',
      '  color: #f8fafc;',
      '  text-decoration: none;',
      '  font: 700 11px/1 system-ui, -apple-system, sans-serif;',
      '  cursor: pointer;',
      '  backdrop-filter: blur(6px);',
      '  touch-action: manipulation;',
      '  white-space: nowrap;',
      '  box-shadow: 0 2px 8px rgba(0,0,0,0.3);',
      '}',
      '#blake-bug-btn { background: rgba(124,45,18,0.88); border-color: rgba(253,224,71,0.65); color: #fef08a; }',
      '#blake-bug-modal {',
      '  position: fixed;',
      '  inset: 0;',
      '  z-index: 2147483647;',
      '  background: rgba(2, 6, 23, 0.78);',
      '  backdrop-filter: blur(5px);',
      '  display: none;',
      '  align-items: center;',
      '  justify-content: center;',
      '  padding: 16px;',
      '}',
      '#blake-bug-modal.open { display: flex; }',
      '.blake-bug-card {',
      '  width: 100%;',
      '  max-width: 420px;',
      '  max-height: 90dvh;',
      '  overflow-y: auto;',
      '  background: #0f172a;',
      '  color: #f8fafc;',
      '  border: 2.5px solid #facc15;',
      '  border-radius: 20px;',
      '  padding: 18px;',
      '  font-family: system-ui, -apple-system, sans-serif;',
      '  box-shadow: 0 20px 50px rgba(0,0,0,0.6);',
      '}',
      '.blake-bug-head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px; }',
      '.blake-bug-head h2 { margin: 0; font-size: 18px; color: #fde047; }',
      '.blake-bug-close { background: #334155; color: #fff; border: 0; border-radius: 999px; width: 30px; height: 30px; font-size: 14px; font-weight: 800; cursor: pointer; }',
      '.blake-bug-cats { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-bottom: 12px; }',
      '.blake-bug-cat {',
      '  padding: 9px 8px;',
      '  border-radius: 12px;',
      '  border: 2px solid #334155;',
      '  background: #1e293b;',
      '  color: #f8fafc;',
      '  font: 700 12px/1.2 system-ui, -apple-system, sans-serif;',
      '  cursor: pointer;',
      '  text-align: left;',
      '}',
      '.blake-bug-cat.selected { border-color: #facc15; background: #1e3a5f; color: #fef08a; }',
      '.blake-bug-cat[data-cat="idea"] { grid-column: span 2; text-align: center; }',
      '#blake-bug-note {',
      '  width: 100%;',
      '  min-height: 64px;',
      '  border-radius: 12px;',
      '  border: 1.5px solid #475569;',
      '  background: #1e293b;',
      '  color: #f8fafc;',
      '  padding: 8px 10px;',
      '  font: 500 13px/1.4 system-ui, -apple-system, sans-serif;',
      '  resize: vertical;',
      '  margin-bottom: 10px;',
      '}',
      '.blake-bug-actions { display: flex; gap: 8px; justify-content: flex-end; align-items: center; }',
      '#blake-bug-submit {',
      '  background: linear-gradient(135deg, #22c55e, #16a34a);',
      '  color: #fff;',
      '  border: 0;',
      '  border-radius: 999px;',
      '  padding: 9px 18px;',
      '  font: 800 13px/1 system-ui, -apple-system, sans-serif;',
      '  cursor: pointer;',
      '}',
      '#blake-bug-status { font-size: 13px; font-weight: 700; color: #4ade80; min-height: 18px; margin-top: 8px; text-align: center; }'
    ].join('\n');
    document.head.appendChild(style);

    const bar = document.createElement('div');
    bar.id = 'blake-arcade-bar';
    bar.setAttribute('aria-label', 'Blake Games Navigation');
    bar.innerHTML =
      `<a id="blake-home-link" href="${getHomeUrl()}" title="Back to Blake Games">🏠</a>` +
      `<button id="blake-bug-btn" type="button" title="Report a Bug or Idea">🐛</button>`;

    const modal = document.createElement('div');
    modal.id = 'blake-bug-modal';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.setAttribute('aria-label', 'Report a bug or idea');
    modal.innerHTML = [
      '<div class="blake-bug-card">',
      '  <div class="blake-bug-head">',
      '    <h2>🐛 Report a Bug or Idea</h2>',
      '    <button type="button" class="blake-bug-close" id="blake-bug-close" aria-label="Close">✖</button>',
      '  </div>',
      '  <div class="blake-bug-cats">',
      '    <button type="button" class="blake-bug-cat selected" data-cat="frozen">🧊 Frozen / Won\'t Load</button>',
      '    <button type="button" class="blake-bug-cat" data-cat="controls">🎮 Controls Broken</button>',
      '    <button type="button" class="blake-bug-cat" data-cat="sound">🔊 Sound Problem</button>',
      '    <button type="button" class="blake-bug-cat" data-cat="glitch">👾 Glitch / Stuck</button>',
      '    <button type="button" class="blake-bug-cat" data-cat="idea">💡 Cool Idea for Blake!</button>',
      '  </div>',
      '  <textarea id="blake-bug-note" placeholder="Tell Blake what happened (optional — voice-to-text works too!)"></textarea>',
      '  <div class="blake-bug-actions">',
      '    <button type="button" id="blake-bug-submit">Send to Blake ✅</button>',
      '  </div>',
      '  <div id="blake-bug-status"></div>',
      '</div>'
    ].join('\n');

    document.body.appendChild(bar);
    document.body.appendChild(modal);

    let selectedCat = 'frozen';
    const catBtns = modal.querySelectorAll('.blake-bug-cat');
    catBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        selectedCat = btn.getAttribute('data-cat') || 'glitch';
        catBtns.forEach((b) => b.classList.toggle('selected', b === btn));
      });
    });

    const noteEl = modal.querySelector('#blake-bug-note');
    const statusEl = modal.querySelector('#blake-bug-status');
    const openModal = () => {
      statusEl.textContent = '';
      modal.classList.add('open');
    };
    const closeModal = () => {
      modal.classList.remove('open');
    };

    bar.querySelector('#blake-bug-btn').addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      openModal();
    });
    modal.querySelector('#blake-bug-close').addEventListener('click', closeModal);
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeModal();
    });
    const submitBtn = modal.querySelector('#blake-bug-submit');
    submitBtn.addEventListener('click', async () => {
      submitBtn.disabled = true;
      statusEl.style.color = '#fde047';
      statusEl.textContent = '⏳ Sending to Blake...';
      submitBugReport({ category: selectedCat, note: noteEl.value, includeScreenshot: true });
      const delivered = await waitForSentryDelivery(4500);
      submitBtn.disabled = false;
      if (delivered) {
        noteEl.value = '';
        statusEl.style.color = '#4ade80';
        statusEl.textContent = '✅ Sent! Thanks for helping make Blake Games better!';
        setTimeout(closeModal, 1100);
      } else {
        statusEl.style.color = '#fbbf24';
        statusEl.textContent = '⚠️ Could not reach Sentry (ad blocker or offline?). Please try again!';
      }
    });

    window.BlakeTelemetry.openBugReport = openModal;
    window.BlakeTelemetry.closeBugReport = closeModal;

    // Ask touch-controls to place the arcade bar cleanly without overlapping any game UI
    if (window.BlakeTouchControls && typeof window.BlakeTouchControls.reposition === 'function') {
      window.BlakeTouchControls.reposition();
    }
  }

  startAnalytics();

  window.BlakeTelemetry = {
    activate: loadTelemetry,
    track: emit,
    submitBugReport,
    resolveEnvironment,
    getRecentErrors: () => recentErrors.slice(),
    config: {
      measurementId,
      sentryDsn,
      sdkUrl,
      tunnelUrl: tunnelUrl || null,
      pageName,
      release,
      environment,
      analyticsEnabled: isProduction
    }
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mountArcadeBar);
  } else {
    mountArcadeBar();
  }
})();
