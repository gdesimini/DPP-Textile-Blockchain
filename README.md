# 🌍 Digital Product Passport (DPP) per il Tessile Rigenerato

Prototipo software full-stack sviluppato come progetto di tesi triennale in Ingegneria Informatica e dell'Automazione (Politecnico di Bari). Il sistema implementa un Passaporto Digitale di Prodotto, focalizzandosi sulla filiera del tessile rigenerato e ispirandosi ai processi operativi di aziende circolari come Rifò.

## 🚀 Live Demo & Test Immediato
Puoi testare l'applicazione in produzione al seguente indirizzo:
[👉 Accedi al Passaporto Digitale del Prodotto](https://dpp-textile-blockchain.vercel.app)

*💡 **Nota per la consultazione:** Non avendo le credenziali per il login amministrativo, puoi testare subito il sistema inserendo l'ID **`PROD_001`** nella barra di ricerca della pagina pubblica.*

## 🛠️ Stack Tecnologico e Architettura
L'applicazione adotta un'architettura ibrida a tre livelli (Presentation, Application, Data Tier):
- **Frontend (`dpp-frontend`):** Sviluppato in React (Vite), interfaccia responsive multi-ruolo (Brand e SuperAdmin) e scheda pubblica di consultazione per il consumatore. Integra mappe interattive (React Leaflet) per la geolocalizzazione delle tappe di filiera e generazione dinamica di codici QR.
- **Backend (`dpp-backend`):** Server Node.js / Express. Gestisce l'autenticazione basata su ruoli con JWT e bcryptjs, la geocodifica tramite OpenStreetMap Nominatim API, e l'integrazione con l'intelligenza artificiale.
- **Intelligenza Artificiale (Vision-AI):** Integrazione dell'SDK Google Gemini (gemini-3.5-flash-lite) per l'estrazione automatica e la precompilazione della composizione fibrosa a partire da fotografie di etichette e capi.
- **Database (Off-Chain Tier):** MongoDB Atlas (Mongoose ODM) per la persistenza dei dati anagrafici, metriche ambientali, dettagli tecnici e storico delle fasi di rigenerazione.
- **Blockchain (On-Chain Tier):** Polygon PoS Testnet (Amoy) e Smart Contract in Solidity. Viene utilizzata una strategia di notarizzazione ibrida: sul registro distribuito viene salvata un'impronta crittografica (Keccak-256 hash) dei dati associata all'ID del prodotto, garantendo immutabilità e verificabilità a costo di transazione prossimo allo zero (~0,002006 POL / < 0,001 €).

## ✨ Funzionalità Principali
1. **Creazione guidata del DPP:** Inserimento dei dati del capo, validazione dell'unicità dell'ID e calcolo dell'hash canonico.
2. **AI Label Recognition:** Scansione tramite IA delle etichette per ricavare in automatico le percentuali di fibre tessili.
3. **Tracciamento della Filiera e Mappa:** Aggiunta sequenziale di tappe di rigenerazione geolocalizzate su mappa.
4. **Audit e Audit di Integrità (Tamper-Detection):** Funzione di controllo che ricalcola l'hash off-chain e lo confronta in tempo reale con lo stato on-chain sulla blockchain.
5. **Consultazione Pubblica via QR Code:** Accesso immediato da parte del consumatore finale alla scheda trasparente del capo senza necessità di autenticazione.

## ⚙️ Installazione ed Esecuzione in Locale

### Prerequisiti
* **Node.js** (v18 o superiore) e **npm**
* Un cluster **MongoDB Atlas** (o istanza MongoDB locale)
* Una chiave API di **Google Cloud / Gemini**
* Un wallet configurato su **Polygon Amoy Testnet** e l'indirizzo dello Smart Contract deployato

### 1. Clonazione del repository
```bash
git clone https://github.com/gdesimini/DPP-Textile-Blockchain.git
cd DPP-Textile-Blockchain
```

### 2. Configurazione e avvio del Backend (`dpp-backend`)
```bash
cd dpp-backend
npm install
```
Crea un file `.env` nella cartella `dpp-backend` compilando le seguenti variabili d'ambiente:
```env
PORT=5000
MONGODB_URI=la_tua_stringa_di_connessione_mongodb
POLYGON_AMOY_RPC=https://polygon-amoy-bor-rpc.publicnode.com
CONTRACT_ADDRESS=indirizzo_smart_contract_deployato
PRIVATE_KEY=la_tua_private_key_wallet_amoy
GOOGLE_CLOUD_API_KEY=la_tua_api_key_google_gemini
JWT_SECRET=la_tua_chiave_segreta_jwt
```
Avvia il server:
```bash
npm start
```

### 3. Configurazione e avvio del Frontend (`dpp-frontend`)
In un nuovo terminale, spostati nella cartella del frontend:
```bash
cd dpp-frontend
npm install
```
Crea un file `.env` nella cartella `dpp-frontend` puntando all'endpoint API del backend:
```env
VITE_API_BASE_URL=http://localhost:5000/api
```
Avvia l'applicazione React:
```bash
npm run dev
```
L'interfaccia sarà accessibile all'indirizzo `http://localhost:5173`.

## 🧪 Testing Automatico (Unit Testing)
Il backend (`dpp-backend`) include una suite di **13 test unitari** sviluppati con **Jest** (con mock delle dipendenze esterne come Google Gemini API, Mongoose, `bcryptjs` e `jsonwebtoken`) per garantire l'affidabilità dei componenti critici senza effettuare chiamate reali a database o API esterne.

### Suite coperte:
- **`authMiddleware.test.js`:** verifica del token JWT mancante (`401`), `JWT_SECRET` non configurato (`500`), token invalido/scaduto (`403`) e propagazione di `req.user` (`next()`).
- **`aiController.test.js`:** gestione assenza immagini (`400`), chiave API mancante (`500`), estrazione con mock di Google Gemini e pulizia automatica dei residui testuali (`200`), gestione errori del modello AI (`500`).
- **`authController.test.js`:** validazione campi nel login, controllo credenziali errate, autorizzazione RBAC `superadmin` per la registrazione brand (`403`) e vincoli di sicurezza/complessità nel cambio password (`400`).

### Esecuzione dei test:
```bash
cd dpp-backend
npm test
```
