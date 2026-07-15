console.log("[gg] loaded");
var GGK = "gg_ob_v1";
var GGS = [
  { s: "#invitation__btn", t: "STEP 1 OF 2", x: "Click Invite Members to bring your team in.", c: 1, w: 60 },
  { s: "#profile-form > div > div.mb-6.flex.items-center", t: "STEP 2 OF 2", x: "Fill this in to send the invite.", c: 0, w: 30 }
];
window.ggReset = function () { localStorage.removeItem(GGK); console.log("[gg] reset"); };

function ggRun(i) {
  var p = GGS[i], n = 0;
  if (!p) { console.log("[gg] done"); return; }
  console.log("[gg] step" + (i + 1) + " polling " + p.s);
  var v = setInterval(function () {
    n++;
    var e = document.querySelector(p.s);
    var k = !!(e && e.getBoundingClientRect().width);
    console.log("[gg] s" + (i + 1) + " poll" + n + "=" + k);
    if (k) { clearInterval(v); console.log("[gg] s" + (i + 1) + " FOUND", e); ggShow(e, p, i); }
    else if (n >= p.w) { clearInterval(v); console.warn("[gg] s" + (i + 1) + " gave up"); if (!i) localStorage.setItem(GGK, "0"); }
  }, 500);
}

function ggShow(e, p, i) {
  var b = document.createElement("div");
  b.style.cssText = "position:fixed;z-index:2147483646;pointer-events:none;border-radius:10px;border:3px solid #f59e0b;box-shadow:0 0 0 9999px rgba(0,0,0,.6)";
  var t = document.createElement("div");
  t.style.cssText = "position:fixed;z-index:2147483647;width:250px;box-sizing:border-box;background:#111;color:#fff;border:1px solid #f59e0b;border-radius:10px;padding:12px 14px;font:14px/1.45 Inter,system-ui,sans-serif";
  t.innerHTML = "<div style='display:block;color:#f59e0b;font-size:11px;font-weight:700;margin:0 0 6px'>" + p.t +
    "</div><div style='display:block;margin:0 0 10px'>" + p.x +
    "</div><button id='ggN' style='background:#f59e0b;border:0;border-radius:6px;padding:6px 12px;font-weight:600;cursor:pointer'>" + (p.c ? "OK" : "Got it") +
    "</button><button id='ggS' style='margin-left:8px;background:none;color:#888;border:0;cursor:pointer'>Skip</button>" +
    "<button id='ggX' style='position:absolute;top:4px;right:8px;background:none;color:#888;border:0;font-size:18px;cursor:pointer'>&times;</button>";
  document.body.appendChild(b);
  document.body.appendChild(t);
  console.log("[gg] s" + (i + 1) + " shown");

  var on = 1, last = "";
  var trk = function () {
    if (!on) return;
    var r = e.getBoundingClientRect(), k = r.top + "," + r.left + "," + r.width;
    if (k !== last) {
      last = k;
      b.style.top = r.top - 6 + "px"; b.style.left = r.left - 6 + "px";
      b.style.width = r.width + 12 + "px"; b.style.height = r.height + 12 + "px";
      var h = t.offsetHeight || 120, y = r.top - h - 14;
      if (y < 12) y = r.bottom + 14;
      var x = Math.max(12, Math.min(r.left + r.width / 2 - 125, innerWidth - 262));
      t.style.top = Math.max(12, y) + "px"; t.style.left = x + "px";
    }
    requestAnimationFrame(trk);
  };
  var key = function (ev) { if (ev.key === "Escape") end("esc", 0); };
  var end = function (why, next) {
    if (!on) return;
    on = 0;
    console.log("[gg] s" + (i + 1) + " close:" + why + (next ? " ->next" : ""));
    document.removeEventListener("keydown", key);
    b.remove(); t.remove();
    if (next) setTimeout(function () { ggRun(i + 1); }, 100);
  };
  trk();
  document.addEventListener("keydown", key);
  t.querySelector("#ggX").onclick = function () { end("x", 0); };
  t.querySelector("#ggS").onclick = function () { end("skip", 0); };
  if (p.c) {
    e.addEventListener("click", function () { end("target", 1); }, { once: true });
    t.querySelector("#ggN").onclick = function () { end("ok", 0); };
  } else {
    t.querySelector("#ggN").onclick = function () { end("got it", 1); };
  }
}

var ggL = parseInt(localStorage.getItem(GGK) || "0", 10) + 1;
localStorage.setItem(GGK, "" + ggL);
console.log("[gg] load#" + ggL);
if (ggL > 1) console.log("[gg] STOP not first visit - ggReset() then reload");
else ggRun(0);
