// Runs before first paint (loaded in <head>) so the saved theme and sidebar state never flash.
(function () {
    var root = document.documentElement;
    root.classList.add('js');

    var theme = null;
    try { theme = localStorage.getItem('tf-theme'); } catch (e) {  }
    if (theme !== 'light' && theme !== 'dark') {
        theme = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    }
    root.setAttribute('data-theme', theme);

    try {
        if (localStorage.getItem('tf-sidebar') === 'collapsed' && window.innerWidth >= 1024) {
            root.classList.add('sidebar-collapsed');
        }
    } catch (e) {  }
})();
