/* IOU Pizzas — analytics only after consent; no customer data or message text. */
(function () {
  "use strict";
  const ID = "G-KQTH2JEF9P";
  const KEY = "iou_measurement_consent_v1";
  const allowed = /^(www\.)?ioupizzas\.com\.br$/i.test(location.hostname);
  const knownPages = new Set(["/", "/index.html", "/rodizio-de-pizzas-canela-gramado.html", "/rodizio-de-pizzas-para-aniversarios.html", "/rodizio-de-pizzas-para-casamentos.html", "/rodizio-de-pizzas-para-confraternizacoes.html", "/privacidade.html"]);
  let permission = null;
  try { permission = localStorage.getItem(KEY); } catch (_) {}
  let started = false, panel;
  function sitePath() { return knownPages.has(location.pathname) ? location.pathname : "/404.html"; }
  function pageURL() {
    const current = new URL(location.href);
    const safe = new URL(sitePath(), location.origin);
    for (const key of ["gclid","gbraid","wbraid"]) {
      const value = current.searchParams.get(key);
      if (value && /^[A-Za-z0-9_-]{1,180}$/.test(value)) safe.searchParams.set(key,value);
    }
    const source = current.searchParams.get("utm_source");
    const medium = current.searchParams.get("utm_medium");
    if (source && /^(google|instagram|facebook|meta|whatsapp|bing|newsletter|direct)$/i.test(source)) safe.searchParams.set("utm_source",source.toLowerCase());
    if (medium && /^(cpc|paid_social|social|organic|referral|email)$/i.test(medium)) safe.searchParams.set("utm_medium",medium.toLowerCase());
    return safe.href;
  }
  function referrer() {
    try { const url = new URL(document.referrer); return /^https?:$/.test(url.protocol) ? url.origin + "/" : ""; } catch (_) { return ""; }
  }
  function start() {
    if (started || !allowed || permission !== "granted") return;
    started = true;
    window["ga-disable-" + ID] = false;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    const gtag = window.gtag;
    gtag("consent","default",{analytics_storage:"denied",ad_storage:"denied",ad_user_data:"denied",ad_personalization:"denied"});
    gtag("consent","update",{analytics_storage:"granted",ad_storage:"granted",ad_user_data:"granted",ad_personalization:"denied"});
    gtag("js",new Date());
    gtag("config",ID,{allow_google_signals:false,allow_ad_personalization_signals:false,page_location:pageURL(),page_referrer:referrer(),send_page_view:true});
    const script = document.createElement("script");
    script.async = true;
    script.src = "https://www.googletagmanager.com/gtag/js?id=" + ID;
    document.head.appendChild(script);
  }
  function clearCookies() {
    for (const cookie of document.cookie.split(";")) {
      const name = cookie.split("=")[0].trim();
      if (!/^(_ga($|_)|_gcl_|_gid$|_gat($|_))/.test(name)) continue;
      for (const domain of ["", "; domain="+location.hostname, "; domain=.ioupizzas.com.br"]) {
        document.cookie = name + "=; Max-Age=0; path=/" + domain + "; SameSite=Lax; Secure";
      }
    }
  }
  function choose(value) {
    const wasStarted = started;
    permission = value;
    try { localStorage.setItem(KEY,value); } catch (_) {}
    panel.hidden = true;
    if (value === "granted") start();
    else {
      window["ga-disable-" + ID] = true;
      clearCookies();
      if (wasStarted) location.reload();
    }
  }
  function openPanel() { panel.hidden = false; panel.querySelector("button").focus({preventScroll:true}); }
  const css = document.createElement("style");
  css.textContent = "#iou-cookie-panel{position:fixed;z-index:10001;left:16px;bottom:16px;width:min(430px,calc(100% - 32px));box-sizing:border-box;background:#211c17;color:#fff9ed;padding:18px;border:1px solid #7d6b49;border-radius:14px;box-shadow:0 8px 30px #0009;font:14px/1.4 system-ui,sans-serif}#iou-cookie-panel[hidden]{display:none!important}#iou-cookie-panel strong{font-size:17px;display:block;margin:0 0 6px}#iou-cookie-panel p{margin:6px 0 12px}#iou-cookie-panel a{color:#ffd447;text-decoration:underline}#iou-cookie-panel .iou-cookie-actions{display:flex;gap:8px;flex-wrap:wrap}#iou-cookie-panel button{font:600 13px system-ui,sans-serif;background:#ffc51b;color:#171411;border:1px solid #ffc51b;border-radius:7px;min-height:44px;padding:9px 12px;flex:1;cursor:pointer}#iou-cookie-panel button:focus-visible,[data-iou-privacy]:focus-visible{outline:2px solid #fff;outline-offset:3px}[data-iou-privacy]{font:inherit;color:inherit;background:none;border:none;text-decoration:underline;cursor:pointer;padding:3px 0}";
  document.head.appendChild(css);
  panel = document.createElement("section");
  panel.id = "iou-cookie-panel";
  panel.setAttribute("aria-label","Preferências de privacidade");
  panel.hidden = true;
  panel.innerHTML = '<strong>Privacidade e cookies</strong><p>Com tua autorização, usamos o Google Analytics para medir visitas e cliques nos botões, inclusive o resultado dos anúncios. Não enviamos conteúdo de conversas nem usamos esses dados para personalizar anúncios. <a href="/privacidade.html">Saiba mais</a>.</p><div class="iou-cookie-actions"><button type="button" data-choice="denied">Recusar</button><button type="button" data-choice="granted">Aceitar medição</button></div>';
  document.body.appendChild(panel);
  panel.querySelectorAll("[data-choice]").forEach(button => button.addEventListener("click",()=>choose(button.dataset.choice)));
  document.querySelectorAll("[data-iou-privacy]").forEach(button => button.addEventListener("click",openPanel));
  if (permission === "granted") start();
  else if (permission !== "denied") panel.hidden = false;
  document.addEventListener("click", function (event) {
    if (!started || permission !== "granted") return;
    const anchor = event.target.closest && event.target.closest("a[href]");
    if (!anchor) return;
    let url;
    try { url = new URL(anchor.href,location.origin); } catch (_) { return; }
    const isWhatsApp = url.protocol === "https:" && (url.hostname === "wa.me" || url.hostname === "api.whatsapp.com") && (url.hostname !== "wa.me" || url.pathname === "/5551998819189");
    if (!isWhatsApp && url.protocol !== "tel:") return;
    const kind = anchor.dataset.iouButton || "outro";
    window.gtag("event", isWhatsApp ? "whatsapp_click" : "phone_click", {button_location:kind,page_path:sitePath(),page_location:pageURL()});
  }, true);
})();
