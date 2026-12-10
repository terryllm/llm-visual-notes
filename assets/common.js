// 语言切换 / language toggle. Text in markup: <span class="zh">…</span><span class="en">…</span>
(function () {
  const q = new URLSearchParams(location.search).get("lang");
  let saved = null;
  try { saved = localStorage.getItem("lvn-lang"); } catch (e) {}
  const lang = q || saved || ((navigator.language || "").toLowerCase().startsWith("zh") ? "zh" : "en");
  document.documentElement.dataset.lang = lang;
  window.L = () => document.documentElement.dataset.lang;
  window.t = (zh, en) => (window.L() === "en" ? en : zh);
  window.setLang = (l) => {
    document.documentElement.dataset.lang = l;
    document.documentElement.lang = l === "en" ? "en" : "zh-CN";
    try { localStorage.setItem("lvn-lang", l); } catch (e) {}
    document.querySelectorAll("[data-setlang]").forEach((b) => b.classList.toggle("sel", b.dataset.setlang === l));
    window.dispatchEvent(new Event("langchange"));
  };
  document.addEventListener("DOMContentLoaded", () => {
    document.querySelectorAll("[data-setlang]").forEach((b) => b.addEventListener("click", () => window.setLang(b.dataset.setlang)));
    window.setLang(window.L());
  });
})();
