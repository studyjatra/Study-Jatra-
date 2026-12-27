/* Study Jatra — sj-live.js: লাইভ ক্লাসে কমেন্ট, রিপ্লাই, রিঅ্যাকশন, পিন, কমেন্ট বন্ধ/চালু।
   Firestore: liveComments/{id} (কমেন্ট), liveRooms/{key} (চালু/বন্ধ, পিন করা কমেন্ট)। */
(function () {
  var FB = "https://www.gstatic.com/firebasejs/10.12.2/";
  var REACT = ["👍", "❤️", "😂", "😮", "😢", "🙏"];
  var L = null, me = null, staff = false;
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function load() {
    if (L) return Promise.resolve(L);
    return Promise.all([import(FB + "firebase-app.js"), import(FB + "firebase-auth.js"), import(FB + "firebase-firestore.js")]).then(function (r) {
      var a = r[0].getApp(), au = r[1].getAuth(a);
      return au.authStateReady().then(function () {
        L = { db: r[2].getFirestore(a), user: au.currentUser, f: r[2] };
        return L;
      });
    });
  }
  function ensureCss() {
    if (document.getElementById("sjlcss")) return;
    var st = document.createElement("style"); st.id = "sjlcss";
    st.textContent = "#sjlc{position:fixed;inset:0;z-index:1100;background:#0008;display:flex;align-items:flex-end}" +
      "#sjlc .sh{width:100%;max-width:560px;margin:0 auto;height:86vh;background:var(--card,#fff);color:inherit;border-radius:28px 28px 0 0;display:flex;flex-direction:column;box-sizing:border-box;box-shadow:0 -10px 30px rgba(0,0,0,.25)}" +
      "#sjlc .hd{display:flex;align-items:center;gap:10px;padding:16px 18px;border-bottom:1px solid var(--line,#eee)}" +
      "#sjlc .hd b{flex:1;font-size:1.05rem}" +
      "#sjlc .ib{min-height:40px;border-radius:14px;border:0;padding:0 12px;background:#EEF1FB;color:#17215E;font-weight:700;font-size:13px}" +
      "#sjlc .bd{flex:1;overflow:auto;padding:12px 16px}" +
      "#sjlc .pin{background:#FFF6DB;border:1px solid #F4B400;border-radius:16px;padding:10px 12px;margin-bottom:12px}" +
      "#sjlc .cm{display:flex;gap:10px;margin:0 0 14px}" +
      "#sjlc .av{width:38px;height:38px;border-radius:50%;flex:0 0 auto;background:linear-gradient(135deg,#17215E,#1F6F8B);color:#fff;display:flex;align-items:center;justify-content:center;font-weight:800;overflow:hidden}" +
      "#sjlc .av img{width:100%;height:100%;object-fit:cover}" +
      "#sjlc .bub{flex:1;min-width:0}" +
      "#sjlc .tx{background:#F3F5FB;border-radius:18px;padding:10px 13px}" +
      "#sjlc .tx small{color:#777;font-size:12px}" +
      "#sjlc .tx p{margin:3px 0 0;white-space:pre-wrap;word-break:break-word}" +
      "#sjlc .ac{display:flex;flex-wrap:wrap;gap:4px;margin:4px 4px 0;align-items:center}" +
      "#sjlc .ac button{border:0;background:none;color:#555;font-size:13px;font-weight:700;min-height:32px;padding:0 8px;border-radius:10px}" +
      "#sjlc .rx{display:inline-flex;gap:2px;margin-left:auto;font-size:13px}" +
      "#sjlc .rs{display:flex;gap:6px;background:#fff;border:1px solid var(--line,#ddd);border-radius:24px;padding:6px;margin:6px 4px;box-shadow:0 6px 18px rgba(0,0,0,.15);width:max-content}" +
      "#sjlc .rs button{border:0;background:none;font-size:24px;min-height:40px;min-width:40px;border-radius:50%}" +
      "#sjlc .rep{margin-left:40px;border-left:3px solid #E3E8F5;padding-left:10px}" +
      "#sjlc .cnt{font-size:13px;color:#555;margin:2px 4px}" +
      "#sjlc .cmp{border-top:1px solid var(--line,#eee);padding:10px 14px calc(10px + env(safe-area-inset-bottom,0px));display:flex;gap:8px;align-items:flex-end}" +
      "#sjlc .cmp textarea{flex:1;min-height:44px;max-height:110px;border-radius:18px;border:2px solid var(--line,#ddd);padding:10px 12px;font:inherit;background:var(--card,#fff);color:inherit;box-sizing:border-box}" +
      "#sjlc .cmp button{min-height:44px;min-width:64px;border-radius:18px;border:0;background:#17215E;color:#fff;font-weight:800}" +
      "#sjlc .rt{font-size:13px;color:#17215E;background:#EEF1FB;border-radius:12px;padding:6px 10px;margin:0 0 6px}" +
      "#sjlc .off{text-align:center;padding:30px 10px;color:#666}" +
      "#sjlc .sb{display:inline-block;min-height:auto;font-size:12px;color:#17215E;background:#EEF1FB;border-radius:10px;padding:2px 8px;margin-left:6px}";
    document.head.appendChild(st);
  }
  function keyOf(title) { return encodeURIComponent(String(title || "").trim()).slice(0, 180) || "live"; }
  function timeOf(t) { return t ? new Date(t).toLocaleString("bn-BD", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }) : ""; }
  function avatar(c) { return c.photo && /^https:\/\//.test(c.photo) ? '<div class="av"><img alt="" src="' + esc(c.photo) + '"></div>' : '<div class="av">' + esc(String(c.name || "?").charAt(0).toUpperCase()) + "</div>"; }

  /* ---------- কার্ডে "💬 কমেন্ট" বোতাম ---------- */
  function addButtons() {
    if (!/^#\/live(\?|$)/.test(location.hash)) return;
    document.querySelectorAll("#sjx .xc").forEach(function (card) {
      if (card.dataset.sjl) return;
      card.dataset.sjl = "1";
      var t = card.querySelector(".xi b"); if (!t) return;
      var key = keyOf(t.textContent), btn = document.createElement("button");
      btn.textContent = "💬 কমেন্ট"; btn.setAttribute("style", "margin-top:8px;min-height:44px;border-radius:14px;border:0;background:#EEF1FB;color:#17215E;font-weight:800;padding:0 14px");
      btn.onclick = function (e) { e.preventDefault(); e.stopPropagation(); open(t.textContent.trim(), key); };
      var xi = card.querySelector(".xi"); (xi || card).appendChild(btn);
    });
  }

  /* ---------- কমেন্ট শিট ---------- */
  var unsubs = [], replyTo = null, roomData = {}, allCm = [], cur = null;
  function close() { unsubs.forEach(function (u) { try { u(); } catch (e) {} }); unsubs = []; var x = document.getElementById("sjlc"); if (x) x.remove(); replyTo = null; cur = null; }
  function hidden() { try { return localStorage.getItem("sjHideCm") === "1"; } catch (e) { return false; } }
  function setHidden(v) { try { localStorage.setItem("sjHideCm", v ? "1" : "0"); } catch (e) {} }

  function open(title, key) {
    ensureCss(); close();
    load().then(function (L0) {
      L = L0; cur = key;
      var uid = L.user && L.user.uid;
      if (!uid) { alert("কমেন্ট করতে আগে লগইন করো"); return; }
      var sh = document.createElement("div"); sh.id = "sjlc";
      sh.innerHTML = '<div class="sh"><div class="hd"><b>💬 ' + esc(title) + '</b><button class="ib" data-v>' + (hidden() ? "👁️ দেখাও" : "🙈 লুকাও") + '</button><button class="ib" data-x>✖</button></div><div class="bd" id="sjlcb"><p class="off">লোড হচ্ছে…</p></div><div class="cmp" id="sjlcc"></div></div>';
      document.body.appendChild(sh);
      sh.addEventListener("click", function (e) { if (e.target === sh) close(); });
      sh.querySelector("[data-x]").onclick = close;
      sh.querySelector("[data-v]").onclick = function () { setHidden(!hidden()); close(); open(title, key); };
      var f = L.f, db = L.db;
      f.getDoc(f.doc(db, "users", uid)).then(function (s) {
        var p = s.exists() ? s.data() : {};
        staff = p.role === "teacher" || p.role === "admin";
        me = { uid: uid, name: p.name || (L.user.displayName || "শিক্ষার্থী"), photo: p.photo || "" };
        unsubs.push(f.onSnapshot(f.doc(db, "liveRooms", key), function (d) { roomData = d.exists() ? d.data() : {}; render(); }));
        unsubs.push(f.onSnapshot(f.query(f.collection(db, "liveComments"), f.orderBy("at", "desc"), f.limit(300)), function (snap) {
          allCm = snap.docs.map(function (d) { return Object.assign({ id: d.id }, d.data()); }).filter(function (c) { return c.key === key; });
          render();
        }, function (e) { document.getElementById("sjlcb").innerHTML = '<p class="off">কমেন্ট লোড হয়নি (' + esc(e.code || e.message) + '). রুলস পাবলিশ করা আছে কি না দেখো।</p>'; }));
        composer();
      });
    });
  }

  function composer() {
    var c = document.getElementById("sjlcc"); if (!c || !cur) return;
    var off = roomData.off === true && !staff;
    if (hidden()) { c.innerHTML = ""; return; }
    if (off) { c.innerHTML = '<p class="off" style="flex:1;margin:0">🔒 এই লাইভে কমেন্ট বন্ধ করা আছে</p>'; return; }
    c.innerHTML = '<textarea id="sjlt" maxlength="500" rows="1" placeholder="' + (replyTo ? "উত্তর লেখো…" : "কমেন্ট লেখো…") + '"></textarea><button id="sjls">পাঠাও</button>';
    var sendBtn = document.getElementById("sjls");
    sendBtn.onclick = send;
  }

  function send() {
    var ta = document.getElementById("sjlt"), t = (ta && ta.value || "").trim();
    if (!t) return;
    var L0 = L, f = L0.f;
    f.addDoc(f.collection(L0.db, "liveComments"), { key: cur, text: t, uid: me.uid, name: me.name, photo: me.photo, at: Date.now(), parent: replyTo || "", r: {} })
      .then(function () { ta.value = ""; replyTo = null; render(); })
      .catch(function (e) { alert("কমেন্ট যায়নি: " + (e.code || e.message)); });
  }

  function reactHtml(c) {
    var r = c.r || {}, cnt = {}, mine = r[me.uid] || "";
    Object.keys(r).forEach(function (u) { cnt[r[u]] = (cnt[r[u]] || 0) + 1; });
    var total = Object.keys(r).length;
    var top = Object.keys(cnt).sort(function (a, b) { return cnt[b] - cnt[a]; }).slice(0, 3).map(function (e) { return e; }).join("");
    return '<button data-rx="' + esc(c.id) + '" style="color:' + (mine ? "#17215E" : "#555") + '">' + (mine || "👍") + (mine ? "" : "") + ' ' + (mine ? "" : "") + "</button>" +
      (total ? '<span class="rx" title="মোট রিঅ্যাকশন">' + esc(top) + " " + total + "</span>" : "");
  }

  function line(c, isReply) {
    var canDel = staff || c.uid === me.uid, isPinned = roomData.pin === c.id;
    return '<div class="cm' + (isReply ? " rep" : "") + '" data-c="' + esc(c.id) + '">' + avatar(c) + '<div class="bub"><div class="tx"><b>' + esc(c.name) + "</b>" + (staff && c.uid && isPinned ? "" : "") + (isPinned ? '<span class="sb">📌 পিন করা</span>' : "") + "<br><small>" + esc(timeOf(c.at)) + "</small><p>" + esc(c.text) + "</p></div>" +
      '<div class="ac">' + reactHtml(c) + (isReply ? "" : '<button data-rp="' + esc(c.id) + '">↩ রিপ্লাই</button>') + (staff && !isReply ? '<button data-pn="' + esc(c.id) + '">' + (isPinned ? "📌 আনপিন" : "📌 পিন") + "</button>" : "") + (canDel ? '<button data-dl="' + esc(c.id) + '" style="color:#B00">🗑️</button>' : "") + "</div>" +
      '<div class="rs" style="display:none" data-pk="' + esc(c.id) + '">' + REACT.map(function (e) { return '<button data-e="' + esc(e) + '" data-id="' + esc(c.id) + '">' + e + "</button>"; }).join("") + "</div></div></div>";
  }

  function render() {
    var b = document.getElementById("sjlcb"); if (!b || !cur) return;
    if (hidden()) { b.innerHTML = '<p class="off">🙈 আপনি কমেন্ট লুকিয়ে রেখেছেন। দেখতে উপরের "দেখাও" চাপো।</p>'; composer(); return; }
    var off = roomData.off === true;
    var top = allCm.filter(function (c) { return !c.parent; }), reps = allCm.filter(function (c) { return c.parent; });
    var pinId = roomData.pin, pinned = allCm.find(function (c) { return c.id === pinId; });
    var h = "";
    if (off) h += '<div class="rt">🔒 কমেন্ট এখন বন্ধ' + (staff ? " (শুধু তুমি দেখছ)" : "") + "</div>";
    if (pinned) h += '<div class="pin">📌 পিন করা কমেন্ট' + line(pinned, false) + "</div>";
    if (replyTo) h += '<div class="rt">↪ উত্তর দিচ্ছো — <button data-cancel style="border:0;background:none;color:#B00;font-weight:700">বাতিল</button></div>';
    if (staff) h += '<div class="ac" style="margin:0 0 10px"><button data-tog>' + (off ? "✅ কমেন্ট চালু করো" : "🔒 কমেন্ট বন্ধ করো") + "</button></div>";
    if (!top.length) h += '<p class="off">এখনো কোনো কমেন্ট নেই। প্রথম কমেন্টটি তুমিই করো!</p>';
    h += '<div class="cnt">মোট ' + allCm.length + " কমেন্ট (নতুনটা উপরে)</div>";
    top.forEach(function (c) {
      if (pinId === c.id) return;
      h += line(c, false);
      reps.filter(function (r) { return r.parent === c.id; }).sort(function (a, b) { return a.at - b.at; }).forEach(function (r) { h += line(r, true); });
    });
    b.innerHTML = h;
    b.querySelectorAll("[data-rx]").forEach(function (el) { el.onclick = function () {
      var id = el.dataset.rx, pk = b.querySelector('[data-pk="' + id + '"]');
      pk.style.display = pk.style.display === "none" ? "flex" : "none";
    }; });
    b.querySelectorAll("[data-e]").forEach(function (el) { el.onclick = function () {
      var id = el.dataset.id, emoji = el.dataset.e, c = allCm.find(function (x) { return x.id === id; });
      var mineNow = c && c.r && c.r[me.uid] === emoji;
      var f = L.f, ref = f.doc(L.db, "liveComments", id);
      var upd = {}; upd["r." + me.uid] = mineNow ? f.deleteField() : emoji;
      f.updateDoc(ref, upd).catch(function (e) { alert("রিঅ্যাকশন যায়নি: " + (e.code || e.message)); });
    }; });
    b.querySelectorAll("[data-rp]").forEach(function (el) { el.onclick = function () {
      replyTo = el.dataset.rp; composer(); var ta = document.getElementById("sjlt"); if (ta) ta.focus();
      render();
    }; });
    b.querySelectorAll("[data-cancel]").forEach(function (el) { el.onclick = function () { replyTo = null; composer(); render(); }; });
    b.querySelectorAll("[data-pn]").forEach(function (el) { el.onclick = function () {
      var id = el.dataset.pn, f = L.f, unpin = roomData.pin === id;
      f.setDoc(f.doc(L.db, "liveRooms", cur), { pin: unpin ? "" : id }, { merge: true }).catch(function (e) { alert("পিন হয়নি: " + (e.code || e.message)); });
    }; });
    b.querySelectorAll("[data-dl]").forEach(function (el) { el.onclick = function () {
      if (!confirm("এই কমেন্ট মুছবে?")) return;
      var f = L.f; f.deleteDoc(f.doc(L.db, "liveComments", el.dataset.dl)).catch(function (e) { alert("মুছা যায়নি: " + (e.code || e.message)); });
    }; });
    var tog = b.querySelector("[data-tog]");
    if (tog) tog.onclick = function () { var f = L.f; f.setDoc(f.doc(L.db, "liveRooms", cur), { off: !off }, { merge: true }).catch(function (e) { alert("বদলানো যায়নি: " + (e.code || e.message)); }); };
    composer();
  }

  /* কার্ড দেখা গেলে বোতাম বসাও (পেজ বদলালে আবার) */
  var t = null;
  new MutationObserver(function () { clearTimeout(t); t = setTimeout(addButtons, 80); }).observe(document.body, { childList: true, subtree: true });
  addEventListener("hashchange", function () { if (!/^#\/live/.test(location.hash)) close(); });
})();
