# BlockLucky — EtherBay Lottery

Application React + Vite pour interagir avec le smart contract BlockLucky (loterie simple avec états, timer et tirage du gagnant). Le dépôt contient aussi un sous‑dossier Hardhat pour déployer et tester en local.

## Stack
- Vite + React + TypeScript
- TailwindCSS + shadcn/ui
- ethers v6
- Hardhat (déploiement local)

## Pré‑requis
- Node.js 18+
- MetaMask (réseau Localhost 8545)

## Installation (dApp)
```bash
npm install
npm run dev
```
La dApp démarre sur http://localhost:5173

## Variables d’environnement (.env)
Créer un fichier `.env` à la racine du projet avec au minimum:
```
VITE_CONTRACT_ADDRESS_31337=0x...
```
Optionnel:
```
VITE_PUBLIC_RPC_URL=...
```
La dApp résout l’adresse du contrat par chainId (31337 pour Hardhat). Le header affiche l’adresse et si le code est présent (code: OK/NONE).

## Déploiement local (Hardhat)
Dans `hardhat/` se trouve un projet minimal pour déployer en local.

Installer les dépendances:
```bash
cd hardhat
npm install
```
Lancer le nœud:
```bash
npx hardhat node
```
Déployer sur localhost:
```bash
npx hardhat run scripts/deploy.ts --network localhost
```
Copier l’adresse retournée dans `.env` (à la racine):
```
VITE_CONTRACT_ADDRESS_31337=0xAdresseDuDéploiement
```
Relancer la dApp (`npm run dev`).

## MetaMask
- Réseau: Localhost 8545 (ChainId 31337)
- Importer une clé privée affichée par `npx hardhat node` si besoin (comptes avec 10000 ETH, en local uniquement)

## Utilisation
- Connecter MetaMask sur Localhost 8545.
- Header:
  - Start: démarre la loterie (CLOSED → OPEN).
  - Pick: tire le gagnant après expiration (OPEN, chrono écoulé, ≥1 joueur).
  - End: fermeture d’urgence (emergencyWithdraw) pour repasser CLOSED.
  - Affiche l’état courant, un compte à rebours pendant OPEN, et le nombre de joueurs.
- Achat de tickets: la dApp envoie exactement `ticketPrice()` on‑chain.

## Contrat — BlockLucky (résumé)
- États: CLOSED, OPEN, CALCULATING_WINNER
- Fonctions:
  - `startLottery()` — owner, ouvre un nouveau tour
  - `buyTicket()` payable — achat pendant OPEN, avant `start + duration`
  - `pickWinner(uint256 _seed)` — owner, après expiration et s’il y a ≥1 joueur
  - `emergencyWithdraw()` — owner, ferme le tour et remet CLOSED
  - Lectures: `ticketPrice()`, `lotteryStartTime()`, `lotteryDuration()`, `state()`, `getPlayers()`, `getBalance()`

## Dépannage
- “code: NONE” dans le header
  - Mauvaise adresse ou contrat non déployé sur ce réseau. Mettre à jour `.env`, redémarrer la dApp, vérifier que le nœud tourne.
- Achat refuse (revert)
  - Vérifier que state = OPEN et que le chrono n’est pas expiré.
- Pick refuse (revert)
  - Conditions requises: state = OPEN, chrono écoulé, joueurs ≥ 1, owner connecté.
- MetaMask “User rejected request”
  - Relancer l’action et valider la popup, vérifier le réseau.

## Scripts utiles (Hardhat)
- Lancer le nœud: `npx hardhat node`
- Déployer local: `npx hardhat run scripts/deploy.ts --network localhost`
- Console: `npx hardhat console --network localhost`

## Licence
MIT
