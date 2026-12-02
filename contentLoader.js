(async function() {
  if (!location.pathname.startsWith('/Student/StudentMarks')) return;
  // Both the manifest and the browser action can start this loader.
  if (window.flexRizzLoading || document.getElementById('show-transcript-button')) return;
  window.flexRizzLoading = true;

  const files = ['styles.css', 'utils.js', 'inject.js'];
  async function load(urlFor) {
    return Promise.all(files.map(async file => {
      const response = await fetch(urlFor(file));
      if (!response.ok) throw new Error(`Unable to load ${file} (${response.status})`);
      return response.text();
    }));
  }

  try {
    let resources;
    try {
      resources = await load(file => `https://raw.githubusercontent.com/sanecodeguy/FlexRizz/main/${file}`);
    } catch {
      const extension = typeof browser !== 'undefined' ? browser : chrome;
      resources = await load(file => extension.runtime.getURL(file));
    }
    const [css, utils, app] = resources;
    const style = document.createElement('style');
    style.textContent = css;
    document.head.appendChild(style);
    for (const source of [utils, app]) {
      const script = document.createElement('script');
      script.textContent = source;
      document.head.appendChild(script);
      script.remove();
    }
  } catch (error) {
    console.error('FlexRizz could not start:', error);
  } finally {
    window.flexRizzLoading = false;
  }
})();
