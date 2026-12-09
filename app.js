/* ============================================================
   THE LB SOCCER ACADEMY — public site behavior
   Progressive enhancement: content is fully visible without JS.
   ============================================================ */
(function () {
  "use strict";

  // ---- Backend hook -------------------------------------------------
  // Paste your Google Apps Script Web-app URL here (ends in /exec) to send
  // every signup straight into your Google Sheet — auto-logged, auto-welcomed,
  // ready for one-click messaging. See integrations/google-apps-script.gs.
  // Leave "" to fall back to a pre-filled email to the office (zero backend).
  var FORM_ENDPOINT = "https://script.google.com/macros/s/AKfycby68vlCB8FhoyOk03A5Yam4f1Vhwumm8rqSPz8bAw26Tk2UUH1mLwwy0MvnLl7-YQD5/exec";
  var CONTACT_EMAIL = "athomas@Liberty-Benton.org";

  // ---- Shared season calendar --------------------------------------
  // The "Add to calendar" button subscribes people to the Academy's shared
  // Google Calendar, so any date you add or change syncs to their phone.
  // Paste the public calendar's **Calendar ID** here (from Google Calendar →
  // Settings → Integrate calendar). Leave "" to hide the button.
  // Looks like:  abc123...@group.calendar.google.com
  var GOOGLE_CALENDAR_ID = "c_a280d4cafbf4f9838c8141178df7d56c29221939f94bf2b1810d6c5426f8490c@group.calendar.google.com";

  // ---- Text + email alerts (Remind) --------------------------------
  // Families join once and get session reminders + urgent weather/cancellation
  // alerts by text AND email — no app to download.
  // Set up a free class at remind.com, then paste its join link + code below.
  //   REMIND_JOIN_URL: the class join link (e.g. "https://www.remind.com/join/abcde")
  //   REMIND_CLASS_CODE: the text-to-join code without the @ (e.g. "lbsoccer")
  // Leave both "" and the button falls back to emailing the office.
  var REMIND_JOIN_URL = "https://www.remind.com/join/6ee4bkk";
  var REMIND_CLASS_CODE = "6ee4bkk";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  document.documentElement.classList.add("js");

  // ---- Footer year --------------------------------------------------
  var yearEl = $("#year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  // ---- Mobile nav ---------------------------------------------------
  var toggle = $("#navToggle");
  var mobileNav = $("#mobileNav");
  if (toggle && mobileNav) {
    var setNav = function (open) {
      toggle.setAttribute("aria-expanded", String(open));
      if (open) { mobileNav.hidden = false; }
      else { mobileNav.hidden = true; }
      document.body.style.overflow = open ? "hidden" : "";
    };
    toggle.addEventListener("click", function () {
      setNav(toggle.getAttribute("aria-expanded") !== "true");
    });
    $$("a", mobileNav).forEach(function (a) {
      a.addEventListener("click", function () { setNav(false); });
    });
    window.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") {
        setNav(false); toggle.focus();
      }
    });
  }

  // ---- Header elevation on scroll ----------------------------------
  var header = $("#siteHeader");
  if (header) {
    var onScroll = function () {
      header.setAttribute("data-elevated", window.scrollY > 24 ? "true" : "false");
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  // ---- Thumb-zone CTA (phones) ------------------------------------
  // Raised once the hero buttons scroll away, dropped again at the form so it
  // never sits on top of the thing it points at. Motion-safe: if the observer
  // is missing the bar simply stays hidden and the header/hero CTAs still work.
  var thumbCta = document.getElementById("thumbCta");
  if (thumbCta && "IntersectionObserver" in window) {
    var heroActions = $(".hero__actions");
    var registerSec = document.getElementById("register");
    var pastHero = false, atForm = false;
    var syncThumb = function () {
      thumbCta.hidden = false;
      thumbCta.setAttribute("data-show", pastHero && !atForm ? "true" : "false");
    };
    if (heroActions) {
      new IntersectionObserver(function (entries) {
        pastHero = !entries[0].isIntersecting;
        syncThumb();
      }).observe(heroActions);
    }
    if (registerSec) {
      new IntersectionObserver(function (entries) {
        atForm = entries[0].isIntersecting;
        syncThumb();
      }).observe(registerSec);
    }
  }

  // ---- Scroll reveals (never gate content; add class then observe) --
  if (!reduceMotion && "IntersectionObserver" in window) {
    var revealTargets = [];
    var add = function (sel, stagger) {
      $$(sel).forEach(function (el, i) {
        el.classList.add("reveal");
        if (stagger) el.setAttribute("data-delay", String(Math.min(i + 1, 4)));
        revealTargets.push(el);
      });
    };
    add(".triad__item", true);
    add(".keepadd", true);
    add(".fit", true);
    add(".std", true);
    add(".tier", true);
    add(".stat", true);
    add(".section-title", false);
    add(".section-lede", false);

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("is-in"); io.unobserve(en.target); }
      });
    }, { rootMargin: "0px 0px -6% 0px", threshold: 0 });
    revealTargets.forEach(function (el) { io.observe(el); });
  }

  // ---- Hero film ------------------------------------------------------
  // Loads the drone loop only with JS: the tall cut on phones, the wide one
  // elsewhere. Reduced motion or Save-Data gets the still frame instead.
  var film = $(".hero__film video");
  if (film) {
    var hero = film.closest(".hero");
    var tall = window.matchMedia("(max-width: 820px)").matches;
    var saveData = navigator.connection && navigator.connection.saveData;
    film.poster = film.getAttribute(tall ? "data-tall-poster" : "data-wide-poster");
    var show = function () { hero.classList.add("has-film"); };
    if (reduceMotion || saveData) {
      var still = new Image();
      still.onload = show;
      still.src = film.poster;
    } else {
      // H.264 where the browser has it, the VP9 WebM twin where it doesn't.
      var h264 = film.canPlayType('video/mp4; codecs="avc1.640028"');
      film.src = film.getAttribute(tall ? "data-tall" : "data-wide").replace(/\.mp4$/, h264 ? ".mp4" : ".webm");
      film.addEventListener("playing", show, { once: true });
      var p = film.play();
      if (p && p.catch) p.catch(function () {});
    }
  }

  // ---- Footer wordmark: fit edge to edge -----------------------------
  // Measure at a probe size and scale to the wrap, so it never overflows or
  // falls short whatever the font metrics or screen width.
  var word = $(".footer__word");
  if (word) {
    var fitWord = function () {
      var parent = word.parentElement;
      word.style.fontSize = "100px";
      var natural = word.offsetWidth;
      if (natural > 0) word.style.fontSize = (100 * parent.clientWidth / natural - 0.5).toFixed(2) + "px";
    };
    fitWord();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitWord);
    if ("ResizeObserver" in window) new ResizeObserver(fitWord).observe(word.parentElement);
    else window.addEventListener("resize", fitWord);
  }

  // ---- E·A·G·L·E·S: letter by letter ---------------------------------
  var vision = $(".vision");
  var spell = vision && $(".vision__spell", vision);
  if (spell && !reduceMotion && "IntersectionObserver" in window) {
    var n = 0;
    spell.innerHTML = spell.textContent.split("").map(function (ch) {
      if (ch === "·") return "<span class=\"ch dot\" style=\"--n:" + (n - 0.5) + "\">·</span>";
      return "<span class=\"ch\" style=\"--n:" + (n++) + "\">" + ch + "</span>";
    }).join("");
    $$(".vline__letter", vision).forEach(function (l, i) { l.style.setProperty("--n", String(i)); });
    vision.classList.add("will-spell");
    var vio = new IntersectionObserver(function (entries) {
      if (entries[0].isIntersecting) { vision.classList.add("is-spelled"); vio.disconnect(); }
    }, { rootMargin: "0px 0px -15% 0px" });
    vio.observe(vision);
  }

  // ---- Field photo depth ---------------------------------------------
  // Three layers cut from the photo drift apart by a few pixels as the band
  // passes through the screen: sky slowest, near grass fastest. Ambient only;
  // nothing pins. Skipped under reduced motion (the plain photo stays).
  var band = $(".fieldband");
  var layerBox = band && $(".fieldband__layers", band);
  if (layerBox && !reduceMotion) {
    var layerImgs = $$("img", layerBox);
    var SPEED = { sky: 26, mid: 0, front: -34 }; // px of travel across the band's pass
    var loaded = 0, bTick = false;
    var placeLayers = function () {
      bTick = false;
      var r = band.getBoundingClientRect(), vh = window.innerHeight;
      if (r.bottom < 0 || r.top > vh) return;
      var t = Math.min(1, Math.max(0, (vh - r.top) / (vh + r.height))) - 0.5;
      layerImgs.forEach(function (im) {
        im.style.transform = "translate3d(0," + (t * SPEED[im.getAttribute("data-k")]).toFixed(1) + "px,0) scale(1.1)";
      });
    };
    var onBandScroll = function () { if (!bTick) { bTick = true; requestAnimationFrame(placeLayers); } };
    layerImgs.forEach(function (im) {
      im.onload = function () {
        if (++loaded === layerImgs.length) {
          placeLayers();
          band.classList.add("is-layered");
          window.addEventListener("scroll", onBandScroll, { passive: true });
          window.addEventListener("resize", onBandScroll);
        }
      };
      im.src = im.getAttribute("data-src");
    });
  }

  // ---- Practice clock + beat reel ------------------------------------
  // One strip shows the session's four beats at their real shares; tapping a
  // segment highlights that beat. On phones the beats become a swipeable
  // reel (native horizontal scroll, never the page) kept in step with it.
  var flow = $(".eway-flow");
  var clock = $(".session-clock");
  if (flow && clock) {
    var beats = $$(".beat", flow);
    var segs = $$("button", clock);
    var sNav = $(".session-nav");
    var sCount = sNav && $(".session-nav__count b", sNav);
    var sPrev = sNav && $('[data-dir="-1"]', sNav);
    var sNext = sNav && $('[data-dir="1"]', sNav);
    var phoneMq = window.matchMedia("(max-width: 34rem)");
    var beatNow = 0, syncing = false;

    var markBeat = function (i) {
      beatNow = i;
      beats.forEach(function (b, k) { b.classList.toggle("is-active", k === i); });
      segs.forEach(function (s, k) {
        s.classList.toggle("is-on", k === i);
        s.setAttribute("aria-pressed", String(k === i));
      });
      if (sCount) sCount.textContent = String(i + 1);
      if (sPrev) { sPrev.disabled = i === 0; sNext.disabled = i === beats.length - 1; }
    };
    var showBeat = function (i) {
      i = Math.max(0, Math.min(beats.length - 1, i));
      markBeat(i);
      if (phoneMq.matches) {
        syncing = true;
        // Distance from the first card is the scroll offset that snaps card i to the start.
        flow.scrollTo({ left: beats[i].offsetLeft - beats[0].offsetLeft, behavior: reduceMotion ? "auto" : "smooth" });
        setTimeout(function () { syncing = false; }, 600);
      }
    };
    segs.forEach(function (s, i) { s.addEventListener("click", function () { showBeat(i); }); });
    if (sPrev) {
      sPrev.addEventListener("click", function () { showBeat(beatNow - 1); });
      sNext.addEventListener("click", function () { showBeat(beatNow + 1); });
    }
    // Swiping the reel moves the clock to the card that's in front.
    var sTick = false;
    flow.addEventListener("scroll", function () {
      if (syncing || sTick || !phoneMq.matches) return;
      sTick = true;
      requestAnimationFrame(function () {
        sTick = false;
        var left = flow.getBoundingClientRect().left, best = 0, bestD = Infinity;
        beats.forEach(function (b, k) {
          var d = Math.abs(b.getBoundingClientRect().left - left);
          if (d < bestD) { bestD = d; best = k; }
        });
        if (best !== beatNow) markBeat(best);
      });
    }, { passive: true });

    flow.classList.add("is-reel");
    clock.hidden = false;
    if (sNav) sNav.hidden = false;
    markBeat(0);
  }

  // ---- The climb: arrows walk a ball up the ladder ------------------
  // A normal-height section, never pinned, so visitors can scroll straight
  // past. The arrows, the four stage bars, the board's nodes, a swipe on the
  // board, or the arrow keys move the ball along the route
  // K-2 -> 3-5 -> 6-8 -> Varsity; the grade counts up, each stage's card swaps
  // in, and the stadium lights come up at the top. Without JS the plain
  // four-rung list shows instead.
  var climb = $("#climb");
  if (climb) {
    var clamp01 = function (v) { return Math.min(1, Math.max(0, v)); };
    var ease = function (t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
    // Grade shown at each node: K, 3, 6, then 12 at the top of the climb.
    var GRADES = [0, 3, 6, 12];
    var LAST = 3;

    var legs = $$(".climb__legs path", climb);
    var rider = $(".climb__rider", climb);
    var gradeEl = $(".climb__grade", climb);
    var glow = $(".climb__glow", climb);
    var lamps = $(".climb__lamps", climb);
    var nodes = $$(".climb__node", climb);
    var rungs = $$(".rung", climb);
    var board = $(".climb__board", climb);
    var controls = $(".climb__controls", climb);
    var bars = $$(".climb__bars button", climb);
    var prev = $('.climb__arrow[data-dir="-1"]', climb);
    var next = $('.climb__arrow[data-dir="1"]', climb);
    var lens = null, pos = 0, step = 0, anim = 0, lastGrade = null;

    // Draw the board for a position along the route (0 = K-2 ... 3 = varsity).
    var draw = function (u) {
      if (!lens) lens = legs.map(function (l) { return l.getTotalLength(); });
      var pt = null, grade = 0;
      legs.forEach(function (path, i) {
        var k = clamp01(u - i);
        path.style.strokeDashoffset = String(1 - k);
        if (k > 0) {
          pt = path.getPointAtLength(lens[i] * k);
          grade = GRADES[i] + (GRADES[i + 1] - GRADES[i]) * k;
        }
      });
      rider.setAttribute("transform", pt ? "translate(" + pt.x.toFixed(1) + " " + pt.y.toFixed(1) + ")" : "translate(70 450)");
      nodes.forEach(function (n, i) { n.classList.toggle("is-reached", u >= i - 0.02); });
      var lights = clamp01((u - 2.3) / 0.7);
      glow.style.opacity = String(lights);
      lamps.style.opacity = String(0.25 + 0.75 * lights);
      var g = Math.round(grade);
      if (g !== lastGrade) { lastGrade = g; gradeEl.textContent = g === 0 ? "K" : String(g); }
    };

    var goTo = function (target) {
      target = Math.max(0, Math.min(LAST, target));
      step = target;
      // The card, bars and arrows answer at once; the ball catches up.
      rungs.forEach(function (r, i) { r.classList.toggle("is-active", i === target); });
      bars.forEach(function (b, i) {
        b.classList.toggle("is-on", i <= target);
        b.setAttribute("aria-pressed", String(i === target));
      });
      prev.disabled = target === 0;
      next.disabled = target === LAST;

      cancelAnimationFrame(anim);
      var from = pos, dist = Math.abs(target - from);
      if (reduceMotion || dist < 0.001) { pos = target; draw(pos); return; }
      var dur = Math.min(1500, 650 + 350 * dist), t0 = 0;
      var tick = function (now) {
        if (!t0) t0 = now;
        var t = clamp01((now - t0) / dur);
        pos = from + (target - from) * ease(t);
        draw(pos);
        if (t < 1) anim = requestAnimationFrame(tick);
      };
      anim = requestAnimationFrame(tick);
    };

    prev.addEventListener("click", function () { goTo(step - 1); });
    next.addEventListener("click", function () { goTo(step + 1); });
    bars.forEach(function (b, i) { b.addEventListener("click", function () { goTo(i); }); });
    nodes.forEach(function (n, i) { n.addEventListener("click", function () { goTo(i); }); });
    // Left/right arrow keys while anything in the climb has focus.
    climb.addEventListener("keydown", function (e) {
      if (e.key === "ArrowRight") { e.preventDefault(); goTo(step + 1); next.disabled || next.focus(); }
      else if (e.key === "ArrowLeft") { e.preventDefault(); goTo(step - 1); prev.disabled || prev.focus(); }
    });
    // A sideways swipe on the board; vertical drags still scroll the page.
    var sx = null, sy = null;
    board.addEventListener("touchstart", function (e) { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
    board.addEventListener("touchend", function (e) {
      if (sx === null) return;
      var dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.5) goTo(step + (dx < 0 ? 1 : -1));
      sx = sy = null;
    }, { passive: true });

    // The board and controls ship hidden so a stale script never shows them raw.
    climb.classList.add("is-stage");
    board.hidden = false;
    controls.hidden = false;
    goTo(0);
  }

  // ---- Stat count-up ------------------------------------------------
  var counted = false;
  var runCounts = function () {
    if (counted) return; counted = true;
    $$(".stat__num[data-count]").forEach(function (el) {
      var target = parseFloat(el.getAttribute("data-count"));
      var prefix = el.getAttribute("data-prefix") || "";
      var suffix = el.getAttribute("data-suffix") || "";
      if (reduceMotion || isNaN(target)) { el.textContent = prefix + target + suffix; return; }
      var start = null, dur = 1200;
      var step = function (ts) {
        if (start === null) start = ts;
        var p = Math.min((ts - start) / dur, 1);
        var eased = 1 - Math.pow(1 - p, 3);
        el.textContent = prefix + Math.round(target * eased) + suffix;
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
  };
  var statsSection = $(".why__stats");
  if (statsSection && "IntersectionObserver" in window) {
    var sio = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { runCounts(); sio.disconnect(); } });
    }, { threshold: 0.3 });
    sio.observe(statsSection);
  } else { runCounts(); }

  // ---- Register form ------------------------------------------------
  var form = $("#regForm");

  // Keep the graduation-class list current every year (static HTML is the
  // no-JS fallback; this rebuilds it based on the actual school year).
  var gradSel = $("#gradClass");
  if (gradSel) {
    var fallYear = new Date().getFullYear();        // the upcoming/current fall
    var seniorClass = fallYear + 1;                 // 12th graders this fall
    var levels = [
      "Pre-K", "Kindergarten", "1st grade", "2nd grade", "3rd grade",
      "4th grade", "5th grade", "6th grade", "7th grade", "8th grade",
      "9th grade", "10th grade", "11th grade", "12th grade"
    ];
    var opts = ['<option value="" selected disabled>Select…</option>'];
    for (var g = -1; g <= 12; g++) {
      var cls = seniorClass + (12 - g);
      opts.push("<option>Class of " + cls + " (" + levels[g + 1] + ")</option>");
    }
    gradSel.innerHTML = opts.join("");
  }
  var statusEl = $("#regStatus");
  var submitBtn = $("#regSubmit");

  // Role toggle: parent-only fields appear only when "A parent" is chosen.
  function syncRole() {
    if (!form) return;
    var r = (form.querySelector('input[name="role"]:checked') || {}).value || "";
    $$("[data-role-only]", form).forEach(function (el) {
      el.hidden = el.getAttribute("data-role-only") !== r;
    });
  }
  if (form) {
    $$('input[name="role"]', form).forEach(function (r) { r.addEventListener("change", syncRole); });
    syncRole();
  }

  var setStatus = function (msg, kind) {
    if (!statusEl) return;
    statusEl.textContent = msg;
    if (kind) statusEl.setAttribute("data-kind", kind); else statusEl.removeAttribute("data-kind");
  };

  // Pass a message to mark a field bad, or "" to clear it. The message is wired
  // to the input with aria-describedby so a screen reader hears the problem, not
  // just "invalid".
  var markField = function (input, message) {
    var wrap = input.closest(".field") || input.closest("fieldset");
    if (!wrap) return;
    var invalid = !!message;
    wrap.classList.toggle("field--invalid", invalid);
    input.setAttribute("aria-invalid", invalid ? "true" : "false");
    var err = wrap.querySelector(".field__error");
    if (invalid) {
      if (!err) {
        err = document.createElement("p");
        err.className = "field__error";
        err.id = (input.id || input.name) + "-error";
        wrap.appendChild(err);
      }
      err.textContent = message;
      input.setAttribute("aria-describedby", err.id);
    } else if (err) {
      err.remove();
      input.removeAttribute("aria-describedby");
    }
  };

  // A typo'd email is worse than a blank one: the parent believes they signed up
  // and we can never reach them. Check the format, not just that something's there.
  var problemWith = function (input) {
    if (!input.value.trim()) return "Please fill this in.";
    if (input.type === "email" && !input.checkValidity()) {
      return "That email looks off — check for a typo.";
    }
    if (input.type === "tel" && input.value.replace(/\D/g, "").length < 10) {
      return "Enter a full phone number, like 419-555-0134.";
    }
    return "";
  };

  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      setStatus("", null);

      var required = [
        form.querySelector("#parentName"),
        form.querySelector("#email"),
        form.querySelector("#phone")
      ];
      var firstBad = null, firstMsg = "";
      required.forEach(function (input) {
        var msg = problemWith(input);
        markField(input, msg);
        if (msg && !firstBad) { firstBad = input; firstMsg = msg; }
      });
      var role = form.querySelector('input[name="role"]:checked');
      var roleInput = form.querySelector('input[name="role"]');
      if (!role) {
        markField(roleInput, "Pick one so we know who we're talking to.");
        if (!firstBad) { firstBad = roleInput; firstMsg = "Tell us whether you're a parent or a coach."; }
      } else {
        markField(roleInput, "");
      }

      if (firstBad) {
        setStatus(firstMsg, "err");
        firstBad.focus();
        return;
      }

      var program = form.querySelector('input[name="program"]:checked');
      var data = {
        role: role.value,
        parentName: form.parentName.value.trim(),
        email: form.email.value.trim(),
        phone: form.phone.value.trim(),
        alerts: true,                 // every signup is enrolled in text + email alerts
        team: form.team.value.trim(),
        childName: form.childName.value.trim(),
        gradClass: form.gradClass.value,
        program: program ? program.value : "",
        shirt: form.shirt.value,
        sports: "",
        note: form.note.value.trim()
      };

      if (FORM_ENDPOINT) {
        submitBtn.disabled = true;
        setStatus("Sending…", null);
        // Apps Script Web apps don't send CORS headers, so we post as a "simple"
        // request (text/plain, no-cors). The response is opaque — if the fetch
        // resolves, the signup went through; a network error falls back to email.
        fetch(FORM_ENDPOINT, {
          method: "POST",
          mode: "no-cors",
          headers: { "Content-Type": "text/plain;charset=utf-8" },
          body: JSON.stringify(data)
        }).then(function () {
          form.reset(); syncRole();
          setStatus("You're in! We'll be in touch soon. Go Eagles!", "ok");
          showJoinStep();
        }).catch(function () {
          openMailto(data);
          setStatus("Opened an email draft — just hit send.", "ok");
          showJoinStep();
        }).finally(function () { submitBtn.disabled = false; });
      } else {
        openMailto(data);
        setStatus("Opened an email draft — just hit send.", "ok");
        showJoinStep();
      }
    });
  }

  // After a signup, surface the one-tap Remind join so alerts turn on right away.
  function showJoinStep() {
    var wrap = $("#regJoin"), btn = $("#regJoinBtn");
    if (!wrap || !btn) return;
    var url = (REMIND_JOIN_URL || "").trim();
    if (!url) return;                          // no alert channel connected yet
    btn.href = url;
    wrap.hidden = false;
    wrap.scrollIntoView({ behavior: "smooth", block: "center" });
    btn.focus();
  }

  function openMailto(d) {
    var role = d.role || "";
    var subject, lines;
    if (role === "Coach") {
      subject = "LB Soccer Academy — Eagles-Affiliated Coach interest";
      lines = ["Hi — I'd like to become an Eagles-Affiliated Coach.", "",
        "Name: " + d.parentName, "Email: " + d.email, "Mobile: " + d.phone,
        d.team ? "Team I coach: " + d.team : "",
        "Add me to clinic + alert messages: yes",
        d.note ? "Notes: " + d.note : "", "", "Thank you!"];
    } else {
      subject = "LB Soccer Academy signup — " + (d.childName || d.parentName);
      lines = ["Hi — I'd like to get my kid the Eagles Way.", "",
        d.childName ? "Child: " + d.childName : "",
        d.gradClass ? "Graduation class: " + d.gradClass : "",
        d.program ? "Program: " + d.program : "",
        d.team ? "Their team: " + d.team : "",
        d.shirt ? "Shirt size: " + d.shirt : "",
        "Parent/guardian: " + d.parentName, "Email: " + d.email,
        "Mobile: " + d.phone, "Add us to clinic + alert messages: yes",
        d.note ? "Notes: " + d.note : "", "", "Thank you!"];
    }
    var body = lines.filter(function (l) { return l !== ""; }).join("\n");
    var gmail = "https://mail.google.com/mail/?view=cm&fs=1&to=" + encodeURIComponent(CONTACT_EMAIL) +
      "&su=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
    var win = window.open(gmail, "_blank", "noopener");
    // Fallback to the OS mail handler if the popup was blocked
    if (!win) window.location.href = "mailto:" + CONTACT_EMAIL +
      "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
  }

  // ---- Season calendar: one "Add to calendar" button ---------------
  (function calendar() {
    var btn = $("#calGoogle");
    if (!btn) return;
    var id = (GOOGLE_CALENDAR_ID || "").trim();
    if (!id) { btn.hidden = true; return; }        // no calendar connected yet
    // Google wants the calendar id as URL-safe base64 here — that is what its own
    // "+ Google Calendar" badge sends. Handing it the raw id makes Google serve the
    // .ics feed instead, which the browser silently downloads rather than opening
    // the add-calendar screen.
    btn.href = "https://calendar.google.com/calendar/u/0/r?cid=" +
      btoa(id).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  })();

  // ---- Questions / complaints: send as a pre-filled email ----------
  (function feedback() {
    var form = $("#fbForm");
    if (!form) return;
    var statusEl = $("#fbStatus");
    function setFb(msg, kind) {
      if (!statusEl) return;
      statusEl.textContent = msg;
      statusEl.setAttribute("data-kind", kind || "");
    }
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var type = (form.querySelector('input[name="fbType"]:checked') || {}).value || "";
      var name = $("#fbName").value.trim();
      var email = $("#fbEmail").value.trim();
      var msg = $("#fbMsg").value.trim();
      $("#fbMsg").closest(".field").classList.toggle("field--invalid", !msg);
      if (!type) { setFb("Pick a question, complaint, or suggestion first.", "err"); return; }
      if (!msg) { setFb("Add a short message so we know how to help.", "err"); $("#fbMsg").focus(); return; }
      var subject = "LB Soccer Academy — " + type + (name ? " from " + name : "");
      var body = [msg, "", "—", "Type: " + type,
        name ? "Name: " + name : "",
        email ? "Reply to: " + email : "(no reply email given)"]
        .filter(function (l) { return l !== ""; }).join("\n");
      var gmail = "https://mail.google.com/mail/?view=cm&fs=1&to=" + encodeURIComponent(CONTACT_EMAIL) +
        "&su=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
      var win = window.open(gmail, "_blank", "noopener");
      if (!win) window.location.href = "mailto:" + CONTACT_EMAIL +
        "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
      setFb("Opening your email — just hit send and it's on its way. Thank you!", "ok");
      form.reset();
    });
  })();
})();
