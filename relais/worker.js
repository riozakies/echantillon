// Relais KoboToolbox pour la page de tirage d'échantillon.
// Transmet les requêtes de lecture de la page vers l'API KoboToolbox
// et ajoute les en-têtes CORS que le serveur Kobo ne renvoie pas.
//
// Appel : https://<relais>/<hôte Kobo>/<chemin>?<paramètres>
// Exemple : https://<relais>/kf.kobotoolbox.org/api/v2/assets/?format=json

// Sites autorisés à utiliser le relais.
const ORIGINES = ["https://riozakies.github.io", "https://raw.githack.com", "https://rawcdn.githack.com"];

// Serveurs Kobo joignables. Ajouter ici un serveur installé par votre institution.
const HOTES = ["kf.kobotoolbox.org", "eu.kobotoolbox.org"];

function entetesCors(origine) {
  return {
    "Access-Control-Allow-Origin": origine,
    "Access-Control-Allow-Methods": "GET, OPTIONS",
    "Access-Control-Allow-Headers": "Authorization, Accept",
    "Access-Control-Max-Age": "86400",
    "Vary": "Origin",
  };
}

export default {
  async fetch(requete) {
    const origine = requete.headers.get("Origin") || "";
    const autorisee = ORIGINES.includes(origine) || origine === "null" || origine.startsWith("http://localhost");
    const cors = autorisee ? entetesCors(origine) : {};

    if (requete.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
    if (requete.method !== "GET") return new Response("Méthode non autorisée", { status: 405, headers: cors });
    if (!autorisee) return new Response("Origine non autorisée", { status: 403 });

    const url = new URL(requete.url);
    const [, hote, ...reste] = url.pathname.split("/");
    if (!HOTES.includes(hote)) return new Response(`Serveur non autorisé : ${hote}`, { status: 403, headers: cors });
    if (!reste.join("/").startsWith("api/v2/")) return new Response("Chemin non autorisé", { status: 403, headers: cors });

    const cible = `https://${hote}/${reste.join("/")}${url.search}`;
    let reponse;
    try {
      reponse = await fetch(cible, {
        headers: {
          "Authorization": requete.headers.get("Authorization") || "",
          "Accept": "application/json",
          "User-Agent": "relais-kobo",
        },
      });
    } catch (e) {
      return new Response(JSON.stringify({ detail: `Serveur Kobo injoignable : ${e.message}` }), {
        status: 502, headers: { ...cors, "Content-Type": "application/json" },
      });
    }
    const entetes = new Headers(cors);
    entetes.set("Content-Type", reponse.headers.get("Content-Type") || "application/json");
    return new Response(reponse.body, { status: reponse.status, headers: entetes });
  },
};
