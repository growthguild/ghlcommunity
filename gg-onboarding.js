console.log("[gg] loaded v3 (robust guard + modal sim)");

/* ===== config ===== */
var GGK       = "gg_learn_v1";
var MODAL_SEL = "div.mandated-info-modal";
var LEARN_SEL = '[id="communities-tabswitcher.learning-btn"] > a > div';
var TIP_TITLE = "NEXT: LEARNING";
var TIP_TEXT  = "Head to the Learning tab to start your first course.";
var LEARN_POLL = 60;

/* ===== state ===== */
var seen = false, done = false, gone = null, obs = null, ggTest = false;

/* ===== manual hooks ===== */
window.ggReset = function () {
  localStorage.removeItem(GGK);
  seen = false; done = false; ggTest = false;
  if (gone) { clearTimeout(gone); gone = null; }
  console.log("[gg] reset - reload to re-arm");
};
window.ggTestLearn = function () { console.log("[gg] manual tip test"); ggTest = true; showLearnTip(true); };
window.ggTestModal = function () {
  console.log("[gg] TEST: simulating full modal flow (no lock, no account cost)");
  localStorage.removeItem(GGK);
  seen = false; done = false; ggTest = true;
  if (gone) { clearTimeout(gone); gone = null; }
  if (!obs) { obs = new MutationObserver(check); obs.observe(document.body, { childList: true, subtree: true }); }
  var fake = document.createElement("div");
  fake.className = "mandated-info-modal";
  fake.setAttribute("data-gg-fake", "1");
  fake.style.cssText = "position:fixed;left:-99999px;width:1px;height:1px";
  document.body.appendChild(fake);
  check();
  setTimeout(function () { console.log("[gg] TEST: removing fake modal"); fake.remove(); }, 1500);
};

/* ===== arm ===== */
function armModalWatch() {
  if (localStorage.getItem(GGK) === "1") { console.log("[gg] already completed once - ggReset() to replay"); return; }
  var stray = localStorage.getItem(GGK);
  if (stray !== null) console.log("[gg] ignoring stray value '" + stray + "' (not the done flag)");
  console.log("[gg] armed, watching for profile modal:", MODAL_SEL);
  obs = new MutationObserver(check);
  obs.observe(document.body, { childList: true, subtree: true });
  check();
}

function check() {
  var modal = document.querySelector(MODAL_SEL);

  if (modal && !seen) {
    seen = true;
    console.log("[gg] profile modal DETECTED", modal);
    if (!modal.hasAttribute("data-gg-fake")) { watchImage(modal); watchButton(modal); }
  }
  if (modal && gone) { clearTimeout(gone); gone = null; }

  if (seen && !modal && !done && !gone) {
    gone = setTimeout(function () {
      gone = null;
      if (document.querySelector(MODAL_SEL) || done) return;
      done = true;
      if (obs) obs.disconnect();
      console.log("[gg] profile modal CLOSED -> completed" + (ggTest ? " (TEST)" : ""));
      setTimeout(function () { showLearnTip(ggTest); }, 400);
    }, 600);
  }
}

function watchImage(modal) {
  var n = 0, iv = setInterval(function () {
    n++;
    var imgs = modal.querySelectorAll("img");
    for (var j = 0; j < imgs.length; j++) {
      var im = imgs[j];
      if (im.naturalWidth > 0 && /blob:|data:|http/.test(im.src)) { console.log("[gg] image preview LOADED"); clearInterval(iv); return; }
    }
    if (n > 120 || done) clearInterval(iv);
  }, 500);
}

function watchButton(modal) {
  var btn = [].slice.call(modal.querySelectorAll("button")).filter(function (b) { return /complete/i.test(b.textContent); })[0];
  if (!btn) { console.log("[gg] COMPLETE button not found (non-fatal)"); return; }
  console.log("[gg] COMPLETE button found, disabled=" + btn.disabled);
  var last = btn.disabled, iv = setInterval(function () {
    if (btn.disabled !== last) { last = btn.disabled; console.log("[gg] COMPLETE enabled=" + !btn.disabled); }
    if (done) clearInterval(iv);
  }, 500);
  btn.addEventListener("click", function () { console.log("[gg] COMPLETE clicked"); });
}

function showLearnTip(isTest) {
  var n = 0;
  console.log("[gg] learning tip: polling", LEARN_SEL);
  var iv = setInterval(function () {
    n++;
    var e = document.querySelector(LEARN_SEL);
    var ok = !!(e && e.getBoundingClientRect().width);
    console.log("[gg] learn poll" + n + "=" + ok);
    if (ok) { clearInterval(iv); console.log("[gg] learning tab FOUND", e); paintTip(e, isTest); }
    else if (n >= LEARN_POLL) { clearInterval(iv); console.warn("[gg] learning tab not found - ggTestLearn() to retry"); }
  }, 500);
}

function paintTip(e, isTest) {
  var b = document.createElement("div");
  b.style.cssText = "position:fixed;z-index:2147483646;pointer-events:none;border-radius:10px;border:3px solid #f59e0b;box-shadow:0 0 0 9999px rgba(0,0,0,.6)";
  var t = document.createElement("div");
  t.style.cssText = "position:fixed;z-index:2147483647;width:250px;box-sizing:border-box;background:#111;color:#fff;border:1px solid #f59e0b;border-radius:10px;padding:12px 14px;font:14px/1.45 Inter,system-ui,sans-serif";
  t.innerHTML = "<div style='color:#f59e0b;font-size:11px;font-weight:700;margin:0 0 6px'>" + TIP_TITLE +
    "</div><div style='margin:0 0 10px'>" + TIP_TEXT +
    "</div><button id='ggN' style='background:#f59e0b;border:0;border-radius:6px;padding:6px 12px;font-weight:600;cursor:pointer'>Got it</button>" +
    "<button id='ggX' style='position:absolute;top:4px;right:8px;background:none;color:#888;border:0;font-size:18px;cursor:pointer'>&times;</button>";
  document.body.appendChild(b); document.body.appendChild(t);
  console.log("[gg] learning tip SHOWN" + (isTest ? " (test)" : ""));

  var on = 1, last = "";
  (function trk() {
    if (!on) return;
    var r = e.getBoundingClientRect(), k = r.top + "," + r.left + "," + r.width;
    if (k !== last) {
      last = k;
      b.style.top = r.top - 6 + "px"; b.style.left = r.left - 6 + "px";
      b.style.width = r.width + 12 + "px"; b.style.height = r.height + 12 + "px";
      var y = r.bottom + 14;
      var x = Math.max(12, Math.min(r.left + r.width / 2 - 125, innerWidth - 262));
      t.style.top = y + "px"; t.style.left = x + "px";
    }
    requestAnimationFrame(trk);
  })();

  function end(why) {
    if (!on) return; on = 0;
    console.log("[gg] learning tip closed:" + why + (isTest ? " (test)" : ""));
    document.removeEventListener("keydown", key);
    b.remove(); t.remove();
    if (!isTest) localStorage.setItem(GGK, "1");
  }
  function key(ev) { if (ev.key === "Escape") end("esc"); }
  document.addEventListener("keydown", key);
  t.querySelector("#ggX").onclick = function () { end("x"); };
  t.querySelector("#ggN").onclick = function () { end("got it"); };
  e.addEventListener("click", function () { end("clicked learning"); }, { once: true });
}

if (document.body) armModalWatch();
else addEventListener("DOMContentLoaded", armModalWatch);
