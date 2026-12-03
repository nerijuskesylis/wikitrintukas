/*
  Wiki trintukas – Steam tarpinis serveris (Cloudflare Worker).
  Steam neleidžia naršyklei skaityti savo duomenų iš kitos svetainės (CORS),
  todėl šis mažas serveris paima juos iš Steam ir perduoda žaidimui.

  Leidžiami tik trys Steam adresai (žaidimų paieška, žaidimo aprašymas, paieška pagal pavadinimą),
  tad niekas negali jo panaudoti kitiems tikslams. Atsakymai valandai įsimenami (cache),
  kad Steam nebūtų klausiama per dažnai.
*/
const ALLOW = [
  /^\/api\/appdetails\?/,           // vieno žaidimo aprašymas
  /^\/api\/storesearch\/\?/,        // paieška pagal pavadinimą
  /^\/search\/results\/\?/          // žaidimų sąrašas (atsitiktiniams žaidimams)
];
const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, OPTIONS"
};

export default {
  async fetch(request) {
    if (request.method === "OPTIONS") return new Response(null, { headers: CORS });
    const url = new URL(request.url);
    const path = url.pathname + url.search;
    if (request.method !== "GET" || !ALLOW.some((r) => r.test(path)))
      return new Response("Neleidžiama", { status: 403, headers: CORS });

    const res = await fetch("https://store.steampowered.com" + path, {
      cf: { cacheTtl: 3600, cacheEverything: true }
    });
    const headers = new Headers(res.headers);
    for (const k in CORS) headers.set(k, CORS[k]);
    headers.delete("set-cookie");
    return new Response(res.body, { status: res.status, headers });
  }
};
