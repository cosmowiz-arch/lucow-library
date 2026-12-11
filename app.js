/* Lucow 자료실 — 데이터는 data/library.js(window.LUCOW_LIBRARY)에서 읽는다.
   해시 라우트: #/  ·  #/g/<slug>/  ·  #/q/<검색어> */
(function () {
  "use strict";

  var LIB = window.LUCOW_LIBRARY || { entries: [], categories: [], counts: {} };
  var entries = LIB.entries.slice();
  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var qInput = $("#q"), hint = $("#hint"), home = $("#home"), detail = $("#detail"),
      toast = $("#toast");

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function bySlug(slug) {
    for (var i = 0; i < entries.length; i++) if (entries[i].slug === slug) return entries[i];
    return null;
  }
  function fmtDate(d) { return d.slice(5).replace("-", "."); }

  function indexText(e) {
    return [
      e.title, e.summary.join(" "), e.category, e.pattern, e.tags.join(" "),
      (e.captions || []).join(" "), (e.faq || []).map(function (f) { return f.q + " " + f.a; }).join(" "),
      (e.checks || []).map(function (c) { return c.when + " " + c.what; }).join(" ")
    ].join(" ").toLowerCase();
  }

  function search(q) {
    var terms = q.toLowerCase().split(/\s+/).filter(Boolean);
    if (!terms.length) return entries;
    return entries.filter(function (e) {
      var t = indexText(e);
      return terms.every(function (k) { return t.indexOf(k) >= 0; });
    });
  }

  function itemCard(e) {
    var tags = (e.tags || []).slice(0, 3).map(function (t) { return '<span class="tag">' + esc(t) + "</span>"; }).join("");
    return '<a class="item" href="#/g/' + esc(e.slug) + '/">' +
      '<div class="meta"><span>' + esc(e.date.replace(/-/g, ".")) + '</span><span class="cat">' + esc(e.category) + "</span></div>" +
      "<h3>" + esc(e.title) + "</h3>" +
      "<p>" + esc(e.summary[0] || "") + "</p>" +
      '<div class="tags">' + tags + "</div></a>";
  }

  function renderHome(list, query) {
    var recent = list.filter(function (e) { return e.recent; });
    $("#recent-count").textContent = recent.length + "건";
    $("#recent").innerHTML = recent.length
      ? recent.map(itemCard).join("")
      : '<p class="empty-state">' + (query ? "‘" + esc(query) + "’에 맞는 최근 자료가 없습니다." : "최근 30일 자료가 아직 없습니다.") + "</p>";

    var counts = {};
    list.forEach(function (e) { counts[e.category] = (counts[e.category] || 0) + 1; });
    var cats = (LIB.categories && LIB.categories.length ? LIB.categories : Object.keys(counts));
    $("#archive").innerHTML = cats.map(function (c) {
      var rows = list.filter(function (e) { return e.category === c; });
      var open = rows.length && (query || rows.length <= 6) ? " open" : "";
      var inside;
      if (!rows.length) {
        inside = '<p class="empty">아직 없습니다. 다음 회차부터 이 카테고리에 쌓입니다.</p>';
      } else {
        inside = '<ul>' + rows.map(function (e) {
          return '<li><a href="#/g/' + esc(e.slug) + '/"><span class="d">' + esc(fmtDate(e.date)) + "</span><span>" + esc(e.title) + "</span></a></li>";
        }).join("") + "</ul>";
      }
      return '<details class="cat"' + open + "><summary>" + esc(c) +
        '<span class="n">' + rows.length + "건</span></summary>" + inside + "</details>";
    }).join("");

    var total = LIB.total || entries.length;
    hint.textContent = (query ? "검색 결과 " + list.length + "건" : "최근 30일 " + recent.length + "건") +
      " · 전체 " + total + "건 · 제목·요약·태그·카드 캡션에서 찾습니다";
  }

  function copy(text, btn) {
    var done = function () {
      if (btn) {
        var old = btn.textContent;
        btn.textContent = "복사됨";
        btn.classList.add("copied");
        setTimeout(function () { btn.textContent = old; btn.classList.remove("copied"); }, 1600);
      }
      toast.textContent = "복사했습니다";
      toast.classList.add("on");
      setTimeout(function () { toast.classList.remove("on"); }, 1400);
    };
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(done, function () { legacy(); });
    } else { legacy(); }
    function legacy() {
      var ta = document.createElement("textarea");
      ta.value = text; ta.setAttribute("readonly", ""); ta.style.position = "fixed"; ta.style.left = "-9999px";
      document.body.appendChild(ta); ta.select();
      try { document.execCommand("copy"); done(); } catch (err) { toast.textContent = "복사할 수 없습니다 — 길게 눌러 선택하세요"; toast.classList.add("on"); }
      document.body.removeChild(ta);
    }
  }

  function renderDetail(e) {
    var srcText = e.source_line ? "출처: " + e.source_line : (e.sources.length ? "출처: " + e.sources.map(function (s) { return s.institution; }).join(" / ") : "");
    var before = (e.before || []).map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("");
    var after = (e.after || []).map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("");
    var checks = (e.checks || []).map(function (c) {
      return "<li>" + (c.when ? '<span class="when">' + esc(c.when) + "</span>" : "") + esc(c.what) + "</li>";
    }).join("");
    var faq = (e.faq || []).map(function (f) {
      return "<dt>Q. " + esc(f.q.replace(/^Q\.\s*/, "")) + "</dt><dd>" + esc(f.a.replace(/^A\.\s*/, "")) + "</dd>";
    }).join("");
    var cards = (e.cards || []).map(function (src, i) {
      return '<a href="' + esc(src) + '" target="_blank" rel="noopener">' +
        '<img src="' + esc(src) + '" alt="' + esc((e.captions && e.captions[i]) || ("카드 " + (i + 1))) + '" loading="lazy">' +
        "<span>" + esc((e.captions && e.captions[i]) || ("카드 " + (i + 1))) + "</span></a>";
    }).join("");
    var sources = (e.sources || []).map(function (s) {
      return "<li><span class=\"n\">" + esc(s.institution) + " · " + esc(s.item) +
        (s.status ? '<span class="st">' + esc(s.status) + "</span>" : "") + "</span>" +
        '<span class="v">' + esc(s.value) + "</span>" +
        '<span class="w">' + esc(s.when) + "</span>" +
        '<a href="' + esc(s.url) + '" target="_blank" rel="noopener">원문 열기</a></li>';
    }).join("");
    var tags = (e.tags || []).map(function (t) { return '<span class="tag">' + esc(t) + "</span>"; }).join("");

    detail.innerHTML =
      '<a class="back" href="#/">← 자료실</a>' +
      '<header class="d-head">' +
        '<div class="meta"><span>' + esc(e.date.replace(/-/g, ".")) + '</span><span class="cat">' + esc(e.category) + "</span>" +
        (e.pattern ? "<span>패턴 " + esc(e.pattern) + "</span>" : "") + "</div>" +
        "<h1>" + esc(e.title) + "</h1>" +
        '<p class="d-summary">' + esc(e.summary.join(" ")) + "</p>" +
      "</header>" +

      ((before || after) ?
        '<section class="d-block"><h2>이 자료로 바뀌는 것</h2>' +
        '<div class="beforeafter"><div><h3>읽기 전</h3><ul>' + before + '</ul></div>' +
        '<div><h3>읽은 뒤</h3><ul>' + after + "</ul></div></div></section>" : "") +

      (e.one_action ?
        '<section class="d-block"><h2>오늘 바로 해 볼 한 가지</h2>' +
        '<div class="action"><p>' + esc(e.one_action) + "</p>" +
        '<button class="btn" data-copy="action">이 문장 복사</button></div></section>' : "") +

      (e.evidence ?
        '<section class="d-block"><h2>근거</h2><figure class="evidence">' +
        '<img src="' + esc(e.evidence.image) + '" alt="' + esc(e.evidence.caption || "근거 캡처") + '" loading="lazy">' +
        "<figcaption><span>" + esc(e.evidence.caption || "") + '</span><span class="src">' + esc(e.evidence.source || "") + "</span></figcaption>" +
        "</figure></section>" : "") +

      (cards ? '<section class="d-block"><h2>카드 5장</h2><div class="cards">' + cards + "</div></section>" : "") +

      (sources ? '<section class="d-block"><h2>원본 데이터</h2><ul class="sources">' + sources + "</ul>" +
        '<p class="note">수치의 기준 시각과 상태(완료·추정)는 발행 노트 그대로입니다. 원문은 새 창에서 열립니다.</p></section>' : "") +

      (checks ? '<section class="d-block"><h2>다음에 볼 숫자</h2><ul class="checkline">' + checks + "</ul></section>" : "") +

      (faq ? '<section class="d-block"><h2>자주 묻는 질문</h2><dl class="faq">' + faq + "</dl></section>" : "") +

      ((srcText || tags) ?
        '<section class="d-block"><h2>출처</h2>' +
        (srcText ? '<p class="d-summary">' + esc(srcText) + '</p><button class="btn" data-copy="source" style="margin-top:12px">출처 복사</button>' : "") +
        (tags ? '<div class="d-tags">' + tags + "</div>" : "") + "</section>" : "");

    detail.querySelectorAll("[data-copy]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var kind = btn.getAttribute("data-copy");
        copy(kind === "action" ? e.one_action : srcText, btn);
      });
    });
  }

  function route() {
    var h = location.hash || "#/";
    var m = h.match(/^#\/g\/(.+?)\/?$/);
    if (m) {
      var e = bySlug(decodeURIComponent(m[1]));
      if (e) {
        home.hidden = true; detail.hidden = false;
        renderDetail(e);
        document.title = e.title + " · Lucow 자료실";
        window.scrollTo(0, 0);
        return;
      }
    }
    home.hidden = false; detail.hidden = true; detail.innerHTML = "";
    document.title = "Lucow 자료실";
    var qm = h.match(/^#\/q\/(.*)$/);
    var q = qm ? decodeURIComponent(qm[1]) : "";
    qInput.value = q;
    renderHome(search(q), q);
  }

  qInput.addEventListener("input", function () {
    var q = qInput.value.trim();
    if (detail.hidden) {
      renderHome(search(q), q);
      hint.textContent = q ? "검색 결과 " + search(q).length + "건" : "최근 30일 " + entries.filter(function (e) { return e.recent; }).length + "건 · 전체 " + (LIB.total || entries.length) + "건 · 제목·요약·태그·카드 캡션에서 찾습니다";
    }
  });
  $("#search-form").addEventListener("submit", function (ev) {
    ev.preventDefault();
    var q = qInput.value.trim();
    location.hash = q ? "#/q/" + encodeURIComponent(q) : "#/";
    if (!detail.hidden) { home.hidden = false; detail.hidden = true; renderHome(search(q), q); }
  });
  document.addEventListener("keydown", function (ev) {
    if (ev.key === "/" && document.activeElement !== qInput) { ev.preventDefault(); qInput.focus(); }
    if (ev.key === "Escape" && document.activeElement === qInput) { qInput.value = ""; renderHome(entries, ""); qInput.blur(); }
  });
  window.addEventListener("hashchange", route);
  route();
})();
