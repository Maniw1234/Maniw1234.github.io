/* Visitor and download stats, sent to GoatCounter (free, no cookies, no personal data).
   Mani's dashboard: https://maniw1234.goatcounter.com  (summary page: /stats.html)
   - every page view is counted, with country, browser, device, screen size and where the visitor came from;
   - every press of a download button (EXE, APK, DMG, ZIP...) is counted as "download/<file name>";
   - every link out of the site (GitHub, socials...) is counted as "link/<site and path>".
   To stop counting your own visits on a device, open https://maniw1234.github.io/#toggle-goatcounter once. */
(function () {
  var CODE = "maniw1234"; // the GoatCounter site code; the dashboard is https://<CODE>.goatcounter.com
  var LIVE = location.hostname === "maniw1234.github.io";

  // only the live site is counted, never a local copy or a test run
  window.goatcounter = window.goatcounter || {};
  if (!LIVE) window.goatcounter.no_onload = true;

  var s = document.createElement("script");
  s.async = true;
  s.src = "https://gc.zgo.at/count.js";
  s.setAttribute("data-goatcounter", "https://" + CODE + ".goatcounter.com/count");
  document.head.appendChild(s);

  var FILE = /\.(exe|msi|msix|apk|aab|ipa|dmg|pkg|appimage|deb|rpm|zip|7z|rar|tar|gz|tgz|xz|jar|pdf|iso|img)$/i;

  // what a link is, for the stats: a download, a link out of the site, or nothing to count
  function eventFor(a) {
    var url;
    try { url = new URL(a.getAttribute("href"), location.href); } catch (e) { return null; }
    if (!/^https?:$/.test(url.protocol)) return null;
    var name = decodeURIComponent(url.pathname.split("/").pop() || "");
    var isFile = a.hasAttribute("download") || FILE.test(url.pathname) ||
      (url.hostname === "github.com" && /\/releases\/(latest\/)?download\//.test(url.pathname));
    if (isFile && name) return { path: "download/" + name, title: (a.textContent || name).trim() + " (from " + (location.pathname || "/") + ")" };
    if (url.hostname !== location.hostname) return { path: "link/" + url.hostname + url.pathname.replace(/\/$/, ""), title: (a.textContent || url.hostname).trim() };
    return null;
  }

  var last = { path: "", t: 0 };
  function onPress(e) {
    if (e.type === "auxclick" && e.button !== 1) return; // middle click opens a tab; right click does nothing yet
    var a = e.target && e.target.closest ? e.target.closest("a[href]") : null;
    if (!a) return;
    var ev = eventFor(a);
    if (!ev) return;
    var now = Date.now();
    if (ev.path === last.path && now - last.t < 1000) return; // one press, one count
    last = { path: ev.path, t: now };
    if (LIVE && window.goatcounter && typeof window.goatcounter.count === "function")
      window.goatcounter.count({ path: ev.path, title: ev.title, event: true });
  }
  document.addEventListener("click", onPress, true);
  document.addEventListener("auxclick", onPress, true);

  window.__stats = { eventFor: eventFor }; // test hook
})();
