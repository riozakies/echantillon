# Relais KoboToolbox

Les serveurs KoboToolbox refusent les appels venant d'un site web qu'ils n'ont pas
autorisé. Le relais est un petit programme hébergé gratuitement chez Cloudflare qui
transmet les demandes de la page à Kobo et renvoie la réponse.

- Il ne fait que lire (requêtes GET vers `/api/v2/`).
- Il n'accepte que la page `https://riozakies.github.io` et les serveurs listés dans `HOTES`.
- Il ne conserve rien : le jeton Kobo est transmis tel quel à Kobo, à chaque requête.

## Installation (une seule fois, environ 10 minutes)

1. Créer un compte gratuit sur https://dash.cloudflare.com/sign-up.
2. Dans le menu de gauche, ouvrir **Workers & Pages**, puis **Create** et créer un Worker
   à partir du modèle « Hello World ». Lui donner un nom, par exemple `relais-kobo`,
   puis **Deploy**.
3. Cliquer sur **Edit code**, remplacer tout le contenu par celui de
   [`worker.js`](worker.js), puis **Deploy**.
4. Copier l'adresse du relais, de la forme `https://relais-kobo.<votre-compte>.workers.dev`.
5. Dans `index.html`, remplacer la ligne

   ```js
   const RELAIS = "";
   ```

   par

   ```js
   const RELAIS = "https://relais-kobo.<votre-compte>.workers.dev";
   ```

   ou coller l'adresse dans le champ **Relais** de la page.

## Serveur Kobo d'une institution

Ajouter son nom d'hôte dans la liste `HOTES` de `worker.js`, par exemple :

```js
const HOTES = ["kf.kobotoolbox.org", "eu.kobotoolbox.org", "kobo.mon-institut.org"];
```

Si l'administrateur de ce serveur autorise `https://riozakies.github.io` (administration
Django → *External integrations* → *Cors models*), le relais n'est plus nécessaire : la
page tente d'abord l'accès direct.

## Limites

Le plan gratuit de Cloudflare autorise 100 000 requêtes par jour. Un projet de 10 000
soumissions se charge en une dizaine de requêtes.
