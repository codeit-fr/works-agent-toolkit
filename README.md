# Works Agent Toolkit

Works Agent Toolkit installe les skills Works, déclare le serveur MCP Works et ajoute les consignes du projet à `AGENTS.md` pour Codex, Claude Code et Mistral Vibe. Les skills utilisent le MCP pour accéder aux connaissances, aux exigences et aux tâches du projet.

## Tester en local

Dans ce dépôt, avec Node.js et npm installés, lance les commandes suivantes. `npm test` compile aussi la CLI.

```powershell
npm ci
npm test
```

Ouvre ensuite un terminal dans un dossier de test. Remplace le chemin ci-dessous par celui de ton clone.

```powershell
node "D:\projects\works-agent-toolkit\dist\cli.js" init
node "D:\projects\works-agent-toolkit\dist\cli.js" update
```

## Publier depuis son poste

Pour une première publication, utilise le numéro déjà défini dans `package.json`. Depuis ce dépôt, vérifie le contenu du package puis publie sur le canal `experimental` :

```powershell
npm test
npm pack --dry-run
npm login
npm publish --access public --tag experimental
```

Utilise un compte autorisé à publier dans l’organisation npm `codeitfr` et valide la 2FA quand npm le demande. Pour chaque version expérimentale suivante, incrémente le numéro avant de relancer ces commandes.

```powershell
npm version prerelease --preid=experimental --no-git-tag-version
```

## Installer et mettre à jour dans un projet

Une fois le package publié, lance `init` depuis le dossier du projet.

```powershell
npx "@codeitfr/works@experimental" init
```

`init` installe les skills pour les trois agents et demande la langue des contenus Works. Tu peux renseigner les identifiants du projet tout de suite ou copier le prompt affiché pour que ton agent les complète ensuite directement dans `AGENTS.md`.

Connecte-toi ensuite à Works dans ton agent. Pour Codex, lance `codex mcp login works`. Dans Claude Code, approuve le serveur du projet puis ouvre `/mcp` et sélectionne Works. Dans Mistral Vibe, lance `/mcp login works`.

Pour mettre à jour les skills officiels, lance la commande suivante depuis le même dossier. Elle utilise la version actuellement publiée sous `experimental`.

```powershell
npx "@codeitfr/works@experimental" update
```

`update` ajoute une seule fois les consignes de suivi dans le bloc Works de `AGENTS.md`, en conservant les réglages et consignes locales. Si le fichier ou le bloc manque, si les balises sont invalides ou si le bloc mentionne déjà `start_agent_execution`, le fichier reste intact.

Le suivi couvre aussi les analyses en lecture seule et les demandes sans skill. Il est désactivé si le suivi est indisponible ou si une consigne interdit explicitement le suivi ou toute écriture.
