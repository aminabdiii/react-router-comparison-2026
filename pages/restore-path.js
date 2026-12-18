// Restore deep links after GitHub Pages serves the custom 404 page.
const params = new URLSearchParams(window.location.search);
const route = params.get("__route");

if (route) {
  const target = new URL(route, window.location.origin);
  if (
    target.origin === window.location.origin &&
    target.pathname.startsWith(window.location.pathname)
  ) {
    window.history.replaceState(null, "", target);
  }
}
