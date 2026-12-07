/* TicketFlow core UI: theme, sidebar, dropdowns, modal, toasts, loading, local times. */
(function () {
    'use strict';

    var root = document.documentElement;
    var TF = (window.TicketFlow = window.TicketFlow || {});
    var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var desktop = window.matchMedia('(min-width: 1024px)');

    TF.reduceMotion = reduceMotion;

    function store(key, value) {
        try { localStorage.setItem(key, value); } catch (e) { /* storage unavailable */ }
    }

    //  Theme
    document.querySelectorAll('[data-theme-toggle]').forEach(function (button) {
        button.addEventListener('click', function () {
            var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
            root.setAttribute('data-theme', next);
            store('tf-theme', next);
        });
    });

    //  Sidebar
    var shell = document.getElementById('shell');
    var menuButton = document.querySelector('[data-sidebar-toggle]');
    // Sidebar in mobile 
    function setNavOpen(open) {
        if (!shell) return;
        shell.classList.toggle('nav-open', open);
        if (menuButton) menuButton.setAttribute('aria-expanded', String(open));
        document.body.style.overflow = open ? 'hidden' : '';
    }

    if (menuButton) {
        menuButton.addEventListener('click', function () {
            setNavOpen(!shell.classList.contains('nav-open'));
        });
    }

    document.querySelectorAll('[data-sidebar-close]').forEach(function (el) {
        el.addEventListener('click', function () { setNavOpen(false); });
    });

    document.querySelectorAll('[data-sidebar-collapse]').forEach(function (button) {
        button.addEventListener('click', function () {
            var collapsed = root.classList.toggle('sidebar-collapsed');
            store('tf-sidebar', collapsed ? 'collapsed' : 'expanded');
        });
    });

    desktop.addEventListener('change', function () { setNavOpen(false); });

    //  Dropdowns
    function closeDropdowns(except) {
        document.querySelectorAll('[data-dropdown]').forEach(function (dropdown) {
            if (dropdown === except) return;
            var menu = dropdown.querySelector('[data-dropdown-menu]');
            var trigger = dropdown.querySelector('[data-dropdown-trigger]');
            if (menu && !menu.hidden) {
                menu.hidden = true;
                if (trigger) trigger.setAttribute('aria-expanded', 'false');
            }
        });
    }

    document.querySelectorAll('[data-dropdown]').forEach(function (dropdown) {
        var trigger = dropdown.querySelector('[data-dropdown-trigger]');
        var menu = dropdown.querySelector('[data-dropdown-menu]');
        if (!trigger || !menu) return;
// الاشعارات 
        trigger.addEventListener('click', function (event) {
            event.stopPropagation();
            var willOpen = menu.hidden;
            closeDropdowns(dropdown);
            menu.hidden = !willOpen;
            trigger.setAttribute('aria-expanded', String(willOpen));
            if (willOpen) dropdown.dispatchEvent(new CustomEvent('dropdown:open'));
        });
    });

    document.addEventListener('click', function (event) {
        if (!event.target.closest('[data-dropdown]')) closeDropdowns(null);
    });

    // --Toasts
    var toastRegion = document.getElementById('toast-region');
    var toastIcons = { success: 'bi-check-circle-fill', error: 'bi-exclamation-octagon-fill', info: 'bi-info-circle-fill' };

    TF.toast = function (message, type, timeout) {
        if (!toastRegion || !message) return;
        type = toastIcons[type] ? type : 'info';
        timeout = typeof timeout === 'number' ? timeout : (type === 'error' ? 7000 : 4500);

        var toast = document.createElement('div');
        toast.className = 'toast toast-' + type;
        toast.setAttribute('role', type === 'error' ? 'alert' : 'status');

        var icon = document.createElement('i');
        icon.className = 'bi ' + toastIcons[type];
        icon.setAttribute('aria-hidden', 'true');

        var text = document.createElement('div');
        text.className = 'toast-message';
        text.textContent = message;

        var close = document.createElement('button');
        close.type = 'button';
        close.className = 'toast-close';
        close.setAttribute('aria-label', 'Dismiss');
        close.innerHTML = '<i class="bi bi-x-lg" aria-hidden="true"></i>';

        toast.append(icon, text, close);
        toastRegion.appendChild(toast);

        var timer = null;
        function dismiss() {
            clearTimeout(timer);
            toast.classList.add('is-leaving');
            setTimeout(function () { toast.remove(); }, reduceMotion ? 0 : 200);
        }

        close.addEventListener('click', dismiss);
        timer = setTimeout(dismiss, timeout);
    };

    document.querySelectorAll('[data-toast]').forEach(function (el) {
        TF.toast(el.textContent.trim(), el.getAttribute('data-toast'));
        el.remove();
    });

    // ----------------------------------------------------- Confirmation modal
    var overlay = document.getElementById('confirm-modal');
    var modalState = null;

    function closeModal(result) {
        if (!modalState) return;
        var state = modalState;
        modalState = null;
        overlay.classList.remove('is-open');
        setTimeout(function () { overlay.hidden = true; }, reduceMotion ? 0 : 160);
        document.removeEventListener('keydown', state.onKey, true);
        if (state.returnFocus && state.returnFocus.focus) state.returnFocus.focus();
        state.resolve(result);
    }

    TF.confirm = function (options) {
        options = options || {};
        if (!overlay) return Promise.resolve(window.confirm(options.message || 'Are you sure?'));

        return new Promise(function (resolve) {
            var confirmButton = overlay.querySelector('[data-modal-confirm]');
            var cancelButton = overlay.querySelector('[data-modal-cancel]');

            overlay.querySelector('#confirm-title').textContent = options.title || 'Are you sure?';
            overlay.querySelector('#confirm-text').textContent = options.message || '';
            confirmButton.textContent = options.confirmLabel || 'Confirm';
            confirmButton.className = 'btn ' + (options.tone === 'primary' ? 'btn-primary' : 'btn-danger');

            function onKey(event) {
                if (event.key === 'Escape') {
                    event.preventDefault();
                    closeModal(false);
                } else if (event.key === 'Tab') {
                    var first = cancelButton;
                    var last = confirmButton;
                    if (event.shiftKey && document.activeElement === first) {
                        event.preventDefault();
                        last.focus();
                    } else if (!event.shiftKey && document.activeElement === last) {
                        event.preventDefault();
                        first.focus();
                    }
                }
            }

            modalState = { resolve: resolve, onKey: onKey, returnFocus: document.activeElement };
            document.addEventListener('keydown', onKey, true);

            overlay.hidden = false;
            requestAnimationFrame(function () {
                overlay.classList.add('is-open');
                cancelButton.focus();
            });
        });
    };

    if (overlay) {
        overlay.querySelector('[data-modal-confirm]').addEventListener('click', function () { closeModal(true); });
        overlay.querySelector('[data-modal-cancel]').addEventListener('click', function () { closeModal(false); });
        overlay.addEventListener('mousedown', function (event) {
            if (event.target === overlay) closeModal(false);
        });
    }

    document.addEventListener('keydown', function (event) {
        if (event.key !== 'Escape') return;
        closeDropdowns(null);
        setNavOpen(false);
    });

    // --------------------------------------------------------------- Loading
    var progress = document.getElementById('progress-line');

    TF.showLoading = function () { if (progress) progress.hidden = false; };
    TF.hideLoading = function () { if (progress) progress.hidden = true; };

    window.addEventListener('pageshow', function () {
        TF.hideLoading();
        document.querySelectorAll('.btn.is-loading').forEach(function (button) {
            button.classList.remove('is-loading');
            button.removeAttribute('aria-busy');
        });
        document.querySelectorAll('form[data-submitting]').forEach(function (form) {
            delete form.dataset.submitting;
        });
    });

    // ----------------------------------------------------------- Local times
    var dateFormat = new Intl.DateTimeFormat(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
    var dateTimeFormat = new Intl.DateTimeFormat(undefined, { year: 'numeric', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
    var relativeFormat = typeof Intl.RelativeTimeFormat === 'function'
        ? new Intl.RelativeTimeFormat(undefined, { numeric: 'auto' })
        : null;

    TF.relativeTime = function (date) {
        var seconds = Math.round((date.getTime() - Date.now()) / 1000);
        var abs = Math.abs(seconds);

        if (abs < 45) return 'Just now';
        if (!relativeFormat || abs >= 7 * 86400) return dateFormat.format(date);
        if (abs < 3600) return relativeFormat.format(Math.round(seconds / 60), 'minute');
        if (abs < 86400) return relativeFormat.format(Math.round(seconds / 3600), 'hour');
        return relativeFormat.format(Math.round(seconds / 86400), 'day');
    };

    TF.localizeTimes = function (scope) {
        (scope || document).querySelectorAll('time[datetime]').forEach(function (el) {
            var date = new Date(el.getAttribute('datetime'));
            if (isNaN(date.getTime())) return;

            var format = el.getAttribute('data-format') || 'datetime';
            el.textContent = format === 'relative'
                ? TF.relativeTime(date)
                : format === 'date' ? dateFormat.format(date) : dateTimeFormat.format(date);
            el.title = dateTimeFormat.format(date);
        });
    };

    TF.localizeTimes(document);

    // ------------------------------------------------------- Table row links
    document.addEventListener('click', function (event) {
        var row = event.target.closest('tr[data-row-href]');
        if (!row || event.target.closest('a, button, input, select, textarea, label, form')) return;
        if (window.getSelection && String(window.getSelection())) return;
        TF.showLoading();
        window.location.href = row.getAttribute('data-row-href');
    });
})();
