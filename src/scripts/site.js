(() => {
  "use strict";

  // store-cid:start
  /* Adresteki ?cid= mağaza düğmelerine geçer (src/store-campaign.ts ile aynı desen); geçersizse sabit adlar kalır.
     İzleyici, çerez ya da depolama yok: yalnız bu sayfadaki bağlantılar yeniden yazılır. */
  const campaignMatch = /^[a-z0-9][a-z0-9_-]{0,79}$/i;
  const incomingCid = new URLSearchParams(window.location.search).get("cid");
  if (incomingCid && campaignMatch.test(incomingCid)) {
    const cid = incomingCid.toLowerCase();
    document.querySelectorAll("a[href]").forEach((link) => {
      let url;
      try {
        url = new URL(link.getAttribute("href"), window.location.href);
      } catch (_) {
        return;
      }
      if (url.hostname === "apps.microsoft.com" && url.pathname.startsWith("/detail/")) {
        url.searchParams.set("cid", cid);
      } else if (url.hostname === "play.google.com" && url.searchParams.has("referrer")) {
        const referrer = new URLSearchParams(url.searchParams.get("referrer") || "");
        referrer.set("utm_campaign", cid);
        if (cid.startsWith("linkedin_")) {
          referrer.set("utm_source", "linkedin");
          referrer.set("utm_medium", "post");
        }
        url.searchParams.set("referrer", referrer.toString());
      } else if (url.origin === window.location.origin && /^\/(rehber|okullar)\/([^.]*\/)?$/.test(url.pathname)) {
        // Rehber dizini ve okullar sayfasından açılan rehberler de aynı adı taşır (PDF gibi dosyalara dokunulmaz).
        url.searchParams.set("cid", cid);
        link.setAttribute("href", url.pathname + url.search + url.hash);
        return;
      } else {
        return;
      }
      link.setAttribute("href", url.href);
    });
  }
  // store-cid:end

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const header = document.querySelector("[data-header]");
  const menuButton = document.querySelector("[data-menu]");
  const nav = document.getElementById("site-nav");

  const updateHeader = () => {
    header?.classList.toggle("is-scrolled", window.scrollY > 18);
  };
  updateHeader();
  window.addEventListener("scroll", updateHeader, { passive: true });

  menuButton?.addEventListener("click", () => {
    const open = menuButton.getAttribute("aria-expanded") !== "true";
    menuButton.setAttribute("aria-expanded", String(open));
    nav?.classList.toggle("is-open", open);
  });

  nav?.addEventListener("click", (event) => {
    if (event.target instanceof HTMLAnchorElement) {
      menuButton?.setAttribute("aria-expanded", "false");
      nav.classList.remove("is-open");
    }
  });

  const intro = document.querySelector("[data-intro]");
  const hideIntro = () => {
    intro?.classList.add("is-hidden");
    try {
      sessionStorage.setItem("alika-intro-seen", "1");
    } catch (_) {
      // Storage may be disabled. The intro remains harmless.
    }
  };

  if (intro) {
    let seen = false;
    try {
      seen = sessionStorage.getItem("alika-intro-seen") === "1";
    } catch (_) {
      seen = false;
    }
    if (seen || reducedMotion) {
      intro.remove();
    } else {
      intro.querySelector("[data-intro-skip]")?.addEventListener("click", hideIntro);
      window.setTimeout(hideIntro, 1500);
      window.setTimeout(() => intro.remove(), 2050);
    }
  }

  const reveals = [...document.querySelectorAll(".reveal")];
  if (reducedMotion || !("IntersectionObserver" in window)) {
    reveals.forEach((element) => element.classList.add("is-visible"));
  } else {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.12 }
    );
    reveals.forEach((element) => observer.observe(element));
  }

  const screenTabs = [...document.querySelectorAll("[data-screen-tab]")];
  const screenPanels = [...document.querySelectorAll("[data-screen-panel]")];
  screenTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const target = tab.getAttribute("data-screen-tab");
      screenTabs.forEach((item) => item.classList.toggle("is-active", item === tab));
      screenPanels.forEach((panel) => {
        panel.classList.toggle("is-active", panel.getAttribute("data-screen-panel") === target);
      });
    });
  });

  const ecoChoices = [...document.querySelectorAll("[data-eco-choice]")];
  const ecoStage = document.querySelector("[data-eco-stage]");
  const ecoTitle = document.querySelector("[data-eco-title]");
  ecoChoices.forEach((choice) => {
    choice.addEventListener("click", () => {
      ecoChoices.forEach((item) => item.classList.toggle("is-active", item === choice));
      if (ecoTitle) {
        ecoTitle.textContent = choice.textContent.replace(/^\s*\d+\s*/, "").trim();
      }
      ecoStage?.classList.remove("is-pulsing");
      requestAnimationFrame(() => ecoStage?.classList.add("is-pulsing"));
    });
  });

  const ageButtons = [...document.querySelectorAll("[data-age]")];
  const agePreview = document.querySelector("[data-age-preview]");
  const ageLabel = document.querySelector("[data-age-label]");
  ageButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const index = Number(button.getAttribute("data-age") || 0);
      ageButtons.forEach((item) => item.classList.toggle("is-active", item === button));
      if (agePreview) {
        agePreview.className = `age-preview age-${index}`;
        agePreview.setAttribute("data-age-preview", "");
      }
      const age = button.querySelector("strong")?.textContent || "";
      const label = button.querySelector("span")?.textContent || "";
      const ageSmall = agePreview?.querySelector(".age-copy small");
      if (ageSmall) ageSmall.textContent = age;
      if (ageLabel) ageLabel.textContent = label;
    });
  });

  document.querySelectorAll("[data-direct-download]").forEach((link) => {
    link.addEventListener("click", async (event) => {
      event.preventDefault();
      if (link.classList.contains("is-loading")) return;

      const url = link.getAttribute("href");
      const filename = link.getAttribute("download") || "alika-icerik.zip";
      const original = link.textContent;
      link.classList.remove("is-ready", "is-error");
      link.classList.add("is-loading");
      link.textContent = link.getAttribute("data-loading") || original;
      link.setAttribute("aria-busy", "true");

      try {
        const response = await fetch(url, { credentials: "omit" });
        if (!response.ok) throw new Error("download");
        const blob = await response.blob();
        const objectUrl = URL.createObjectURL(blob);
        const saveLink = document.createElement("a");
        saveLink.href = objectUrl;
        saveLink.download = filename;
        document.body.appendChild(saveLink);
        saveLink.click();
        saveLink.remove();
        window.setTimeout(() => URL.revokeObjectURL(objectUrl), 5000);
        link.classList.add("is-ready");
        link.textContent = link.getAttribute("data-ready") || original;
      } catch (_) {
        const fallback = document.createElement("a");
        fallback.href = url;
        fallback.download = filename;
        fallback.hidden = true;
        document.body.appendChild(fallback);
        fallback.click();
        fallback.remove();
        link.classList.add("is-ready");
        link.textContent = link.getAttribute("data-ready") || original;
      } finally {
        link.classList.remove("is-loading");
        link.removeAttribute("aria-busy");
        window.setTimeout(() => {
          link.classList.remove("is-ready", "is-error");
          link.textContent = original;
        }, 3500);
      }
    });
  });

  document.querySelectorAll("[data-content-filters]").forEach((filters) => {
    const country = filters.querySelector("[data-content-country]");
    const grade = filters.querySelector("[data-content-grade]");
    const items = [...document.querySelectorAll("[data-content-item]")];
    if (!country || !grade) return;

    const refresh = () => {
      const countryValue = country.value;
      const gradeOptions = [...grade.options];
      gradeOptions.forEach((option) => {
        option.hidden = option.dataset.countryOption !== countryValue;
      });
      if (grade.selectedOptions[0]?.hidden) {
        const firstVisible = gradeOptions.find((option) => !option.hidden);
        if (firstVisible) grade.value = firstVisible.value;
      }
      items.forEach((item) => {
        item.hidden = item.dataset.country !== countryValue || item.dataset.grade !== grade.value;
      });
      document.querySelectorAll("[data-content-collection]").forEach((collection) => {
        const collectionItems = [...collection.querySelectorAll("[data-content-item]")];
        collection.hidden = collectionItems.length === 0 || collectionItems.every((item) => item.hidden);
      });
    };
    country.addEventListener("change", refresh);
    grade.addEventListener("change", refresh);
    refresh();
  });

  // LGS net hesaplayıcı: net = doğru − yanlış ÷ 3; yalnız tarayıcıda hesaplanır.
  document.querySelectorAll("[data-net-calculator]").forEach((box) => {
    const rows = [...box.querySelectorAll("[data-net-row]")];
    const format = (value) => value.toLocaleString("tr-TR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    const update = () => {
      let total = 0;
      let weighted = 0;
      let used = false;
      let invalid = false;
      rows.forEach((row) => {
        const inputs = [...row.querySelectorAll("input")];
        const out = row.querySelector("[data-net-out]");
        const [right, wrong] = inputs.map((input) => Number(input.value || 0));
        const empty = inputs.every((input) => input.value === "" && !input.validity.badInput);
        const bad = inputs.some((input) => input.validity.badInput) || !Number.isInteger(right) || !Number.isInteger(wrong)
          || right < 0 || wrong < 0 || right + wrong > Number(row.dataset.count);
        if (empty || bad) {
          out.textContent = "–";
          invalid = invalid || (bad && !empty);
          return;
        }
        const net = right - wrong / 3;
        out.textContent = format(net);
        total += net;
        weighted += net * Number(row.dataset.weight);
        used = true;
      });
      box.querySelector("[data-net-total]").textContent = used ? format(total) : "–";
      box.querySelector("[data-net-weighted]").textContent = used ? format(weighted) : "–";
      box.querySelector("[data-net-warning]").hidden = !invalid;
    };
    box.addEventListener("input", update);
    update();
  });

  // Nasıl kullanılır videoları: sayfada yalnız kapak görseli durur; oynat düğmesine basılınca
  // oynatıcı youtube-nocookie.com adresinden yüklenir. Betik çalışmazsa bağlantı videoyu YouTube'da açar.
  document.querySelectorAll("[data-youtube]").forEach((box) => {
    const id = box.dataset.youtube || "";
    const link = box.querySelector("[data-yt-play]");
    if (!/^[A-Za-z0-9_-]{11}$/.test(id) || !link) return;
    link.addEventListener("click", (event) => {
      event.preventDefault();
      const frame = document.createElement("iframe");
      frame.src = `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`;
      frame.title = box.dataset.title || "";
      frame.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
      frame.allowFullscreen = true;
      frame.referrerPolicy = "strict-origin-when-cross-origin";
      box.replaceChildren(frame);
      frame.focus();
    });
  });
})();
