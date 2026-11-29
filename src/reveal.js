// Injected on demand. Picks a rule by hostname, runs the matching JS.
// Evaluates to whether anything was revealed; background.js reads it.
(() => {
  const host = location.hostname.replace(/^www\./, "");

  // Rules aren't idempotent (a second pass can find the revealed DOM and
  // mangle it). Globals persist across injections into this page's sandbox.
  if (globalThis.revealedUrl === location.href) return true;

  const rules = [
    {
      sites: ["elconfidencial.com"],
      run() {
        const full = document.querySelector("#news-body-cc");
        if (!full) return false;

        full.hidden = false;
        full.classList.remove("newsType__content--closed");
        document.querySelector(".news-body-summary")?.remove();
        return true;
      },
    },

    {
      sites: ["elpais.com"],
      run() {
        const body = document.querySelector(
          '.a_c[data-dtm-region="articulo_cuerpo"]'
        );
        if (!body) return false;

        const hidden = body.querySelector(".a_b_wall");
        if (!hidden) return false;

        // Hoist its paragraphs into .a_c so `.a_c>p` styling applies.
        while (hidden.firstChild) body.insertBefore(hidden.firstChild, hidden);
        hidden.remove();
        body.querySelector("#ctn_freemium_article")?.remove();
        return true;
      },
    },

    // Add more sites here, e.g.:
    // {
    //   sites: ["example.com", "other.example.com"],
    //   run() {
    //     document.querySelectorAll(".paywall-hidden").forEach((el) => {
    //       el.hidden = false;
    //     });
    //     return true;
    //   },
    // },
  ];

  const rule = rules.find((r) =>
    r.sites.some((s) => host === s || host.endsWith("." + s))
  );

  if (!rule) {
    console.info("[reveal] no rule for", host);
    return false;
  }

  const revealed = rule.run();
  if (revealed) globalThis.revealedUrl = location.href;
  console.info("[reveal] applied rule for", host, revealed);
  return revealed;
})();
