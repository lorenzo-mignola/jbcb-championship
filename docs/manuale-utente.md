# Manuale Utente - JBCB Championship

Guida operativa completa per l'amministrazione di tornei di judo, gestione dei tabelloni, refertazione digitale degli incontri, schermata pubblico e generazione delle classifiche.

---

## 1. Configurazione Iniziale del Torneo e Impostazioni

1. **Accesso all'applicazione**: Aprire il browser all'indirizzo dell'applicazione (es. `https://jbcb-championship.vercel.app/`). L'app è installabile anche come **PWA** (applicazione standalone su tablet/PC) e mantiene lo schermo attivo automaticamente (**Wake Lock**) durante gli incontri.
2. **Autenticazione e approvazione accessi**: Effettuare l'accesso con un account Google.
   - Se l'email è già stata **pre-autorizzata** da un **Administrator**, l'utente entra subito come **Operator**.
   - In caso contrario, l'account entra in stato **In attesa di approvazione** (`/access-status`), dove l'utente può ricontrollare lo stato dopo l'approvazione o cambiare account Google.
   - Gli **Administrator** accedono alla pagina **Gestione utenti** (`/admin`, tramite l'icona dedicata nella barra superiore con badge delle richieste pendenti) per approvare o rifiutare richieste, pre-autorizzare nuove email come **Operator**, revocare/riabilitare accessi e promuovere utenti registrati ad **Administrator**.
3. **Configurazione ID Torneo**:
   - Accedere alla sezione **Impostazioni** (`/settings`).
   - Nel campo **Torneo**, inserire l'identificativo testuale univoco del torneo (es. `campionato-2026`).
   - L'identificativo viene salvato nel browser locale e filtrerà automaticamente categorie, stampe e classifica club.
4. **Gestione Club Predefiniti**:
   - Sempre in **Impostazioni**, pre-popolare l'elenco dei **Club** partecipanti per velocizzare l'inserimento dei judoka nelle categorie.
5. **Altre opzioni in Impostazioni e barra superiore**:
   - **Visualizzazione incontro (`/view`)**: apre la schermata pubblico del tabellone (vedi Sezione 4).
   - **Stampa tutte le categorie**: apre il documento di stampa completo di tutte le categorie del torneo corrente.
   - **Cancella dati (`Cancella tutto`)**: svuota completamente il `localStorage` del browser (ID torneo, club locali e dati di sincronizzazione tabellone) e ricarica l'applicazione.
   - **Barra superiore**: include il pulsante di aggiornamento dati (`Aggiorna`) e il selettore tema chiaro/scuro.

---

## 2. Gestione delle Categorie

### Creazione di una nuova categoria (`/new`)

Dalla schermata principale selezionare **Crea categoria**:

1. **Nome categoria** (convenzione per l'ordinamento automatico):
   - Inserire il nome descrittivo includendo fascia d'età, sesso e peso, ad esempio `U15 M -50` oppure `U13 F +48`.
   - Il sistema ordina automaticamente gli elenchi e le stampe riconoscendo nel nome:
     1. **Fascia d'età** (`U` seguito da 1–2 cifre, es. `U11`, `U13`, `U15`);
     2. **Sesso** (`F` prima di `M`);
     3. **Categoria di peso** (`-` o `+` seguito dal peso, ordinati in modo crescente con `+X` subito dopo `-X`).
2. **Durata incontro**: Impostare la durata regolamentare tramite cursore o pulsanti `+`/`-` (da `01:00` a `04:00` a passi di 30 secondi).
3. **Inserimento judoka**: Aggiungere nome/cognome e club di appartenenza per ciascun iscritto.
4. **Tipologia di categoria** (con requisiti minimi imposti dall'interfaccia):
   - **Pool singola** (_minimo 2 judoka_, consigliato 3–5): girone all'italiana tutti contro tutti (algoritmo di Berger). Per pool da **4–5 judoka** compare lo switch opzionale **Assegna 2 medaglie di bronzo** (spento di default secondo regola IJF: 1 bronzo) per assegnare il bronzo anche al 4° classificato.
   - **Doppia pool** (_minimo 4 judoka_, consigliato 6–8): due gironi distinti (Pool A e Pool B) con distribuzione bilanciata dei club tra i due gironi, semifinali incrociate (1° A vs 2° B, 1° B vs 2° A) e finale 1°/2° posto; i perdenti delle semifinali ottengono il 3° posto a pari merito.
   - **Tabellone a doppia eliminazione / Full Repechage** (_minimo 6 judoka_, consigliato 8+): tabellone principale vincitori con ripescaggio completo per l'assegnazione dei due terzi posti e separazione dei club al primo turno ove possibile.
5. **Salvataggio**: Confermando, il sistema genera la griglia di incontri e imposta il primo incontro in programma.

### Modifica categoria e spostamento judoka (`/categories/[category_id]/edit`)

Dalla pagina di una categoria **non ancora iniziata** (nessun incontro completato), cliccare l'icona **Modifica** (matita) in alto a destra:

- È possibile cambiare nome, durata, tipologia di categoria ed elenco dei judoka: al salvataggio il sistema rigenera l'intera griglia di incontri.
- **Spostamento di un judoka in un'altra categoria**: accanto a ogni judoka è presente il pulsante **Sposta**, che apre la finestra di selezione delle altre categorie **non ancora iniziate** dello stesso torneo. Lo spostamento è atomico: rimuove il judoka dalla categoria di origine, lo aggiunge alla destinazione e rigenera automaticamente entrambi i tabelloni.
- Se una categoria ha già incontri conclusi, il pulsante Modifica viene nascosto e il server blocca modifiche strutturali (atleti o tipologia) per preservare i risultati acquisiti.

### Visualizzazione e monitoraggio categoria (`/categories/[category_id]`)

Dall'elenco **Visualizza categorie** (`/categories`, dotato di barra di ricerca) selezionare la categoria desiderata per vedere:

- **Elenco judoka iscritti** con club, durata incontri ed eventuale badge **🥉 2 bronzi** (se l'eccezione è attiva su una Pool singola da 4–5 judoka).
- **Griglia incontri**: elenco di tutti gli incontri con punteggi e tempo finale (o tempo di Golden Score indicato con `(GS)`).
  - 💡 **Scorciatoia avanzata (`Alt + Click`)**: tenendo premuto il tasto `Alt` (`Option` su macOS) e cliccando su una riga della tabella incontri si apre direttamente quel singolo incontro in una nuova scheda del browser (utile per ispezionare o riaprire un incontro specifico).
- **Tabelloni grafici**: visualizzazione dei gironi e dei turni di eliminazione/ripescaggio.
- **Pulsante "Prossimo incontro"**: apre il prossimo incontro da disputare. Scompare a categoria conclusa.
- **Classifica**: calcolata ed esposta automaticamente al completamento dell'ultimo incontro.

---

## 3. Gestione e Refertazione dell'Incontro (`/categories/[category_id]/match/[match_id]`)

La pagina dell'incontro funge da **tabellone elettronico digitale** per i giudici di tavolo. In alto mostra il nome della categoria, l'etichetta della **fase dell'incontro** (`Girone Unico`, `Girone A`, `Girone B`, `Eliminatorie`, `Ottavi`, `Quarti`, `Semifinale`, `Ripescaggio`, `Finale Bronzo`, `Finale Oro`) e il badge **🏅** sugli incontri validi per una medaglia. Nelle card Bianco/Blu sono visualizzati nome e **club** di ciascun judoka.

### Avvio e gestione del cronometro di gara

- Premere il pulsante centrale **Play** (o la barra spaziatrice `Spazio`) per avviare il timer.
- Premere **Pausa** (o `Spazio`) per chiamare **Mate** e fermare il tempo di gara.

### Assegnazione dei punteggi tecnici (Regole IJF 2026)

I punteggi possono essere assegnati dai pulsanti a schermo o tramite scorciatoie da tastiera:

- **Ippon**: assegna la vittoria immediata (_Sore-made_) e arresta i cronometri.
- **Waza-ari**:
  - Due Waza-ari allo stesso judoka attivano automaticamente _Waza-ari-awasete-ippon_ (vittoria immediata).
  - Alla scadenza del tempo regolamentare, chi ha più Waza-ari vince l'incontro.
- **Yuko**:
  - Non si somma per formare Waza-ari o Ippon.
  - A tempo scaduto, in parità di Waza-ari, vince chi ha più Yuko.
  - In **Golden Score**, anche un singolo Yuko assegna la vittoria immediata.
- **Shido (Sanzioni)**:
  - 1° e 2° Shido mostrano i cartellini gialli (`🟨`) e non decidono la parità a fine tempo regolamentare.
  - 3° Shido assegna la squalifica (_Hansoku-make_, cartellino rosso `🟥`) e attribuisce automaticamente la vittoria all'avversario **senza aggiungere Ippon (`1 0 0`) sul tabellone** (come da IJF Art. 18; in classifica pool la vittoria vale comunque 100 punti).
  - Il pulsante **Shido** resta attivo per l'atleta immobilizzato (Uke) anche durante un'immobilizzazione (_Osae-komi_), consentendo di registrare sanzioni senza interrompere la presa.

### Squalifiche e ritiri (_Hansoku-make_ diretto, Espulsione, Assenza / Ritiro, _Double Hansoku-make_)

Subito sotto il pulsante centrale **Play/Pausa**, sulla destra, è presente il pulsante **Squalifiche e ritiri**, che apre una finestra dedicata per registrare gli esiti non tecnici previsti dagli Art. 18–19 IJF:

- **Per singolo judoka (Bianco o Blu)**:
  - **`🟥 Hansoku-make`**: squalifica diretta tecnica; evidenzia il vincitore sul tabellone senza aggiungere punti tecnici (in pool vale 100 pt al vincitore e 3 Shido allo squalificato). L'atleta può proseguire nei ripescaggi.
  - **`⛔ Espulsione`**: squalifica diretta con esclusione dal torneo; evidenzia il vincitore e, nei tabelloni a doppia eliminazione (**Brackets**), impedisce automaticamente l'inserimento dell'atleta espulso nei ripescaggi.
  - **`👋 Assenza / Ritiro`** (_Fusen-gachi / Kiken-gachi_): evidenzia il vincitore senza aggiungere punti tecnici né Shido nello spareggio delle pool (100 pt al vincitore).
- **Per entrambi i judoka**:
  - **`🟥🟥 Double Hansoku-make (entrambi)`**: squalifica simultanea di entrambi i judoka (nessun vincitore evidenziato). Nei tabelloni e nelle semifinali di Doppia pool nessun atleta avanza al turno successivo (lo slot vuoto genera un Bye automatico) e in finale non viene assegnata la medaglia; nelle pool entrambi ricevono `0` Match Points e `3` Shido.
- **Annullamento**: dopo aver registrato una decisione di squalifica o ritiro (prima di premere _Termina incontro_), cliccando nuovamente **Squalifiche e ritiri** è possibile revocarla con **Annulla decisione**.

### Gestione Immobilizzazioni (_Osae-komi_)

Il pulsante **Osae-komi** è attivo mentre il cronometro dell'incontro è in movimento:

1. All'annuncio di _Osae-komi_, premere **Osae-komi** sotto l'atleta attaccante: il pulsante diventa **Toketa** e parte il cronometro di immobilizzazione.
2. **Soglie automatiche**:
   - **5 secondi**: assegna **1 Yuko** (in **Golden Score** conclude subito l'incontro).
   - **10 secondi**: sostituisce lo Yuko con **1 Waza-ari** (o conclude subito per _Waza-ari-awasete-ippon_ se il judoka aveva già 1 Waza-ari).
   - **20 secondi**: sostituisce il Waza-ari con **Ippon** e ferma entrambi i timer.
3. **Toketa**: premere **Toketa** quando l'avversario esce dalla presa; il punteggio già raggiunto resta valido.
4. **Mate vs Sonomama / Yoshi**:
   - **Mate**: il pulsante **Pausa principale** (o `Spazio`) ferma il tempo di gara e azzera l'immobilizzazione attiva (salvo in tempo supplementare di immobilizzazione).
   - **Sonomama**: premere il **pulsante Pausa dedicato accanto al timer dell'Osae-komi** per congelare insieme entrambi i cronometri senza perdere i secondi accumulati.
   - **Yoshi**: premere il **Play principale** (o `Spazio`) per far ripartire insieme entrambi i cronometri.
5. **Osae-komi a fine tempo (_Osae-komi Extra Time_)**: se il tempo regolamentare arriva a `00:00` durante una presa attiva, il cronometro dell'immobilizzazione prosegue fino a punteggio decisivo o _Toketa_. Anche se l'atleta immobilizzato (Uke) era in vantaggio allo scadere del tempo, la vittoria non viene dichiarata finché la presa resta attiva; al termine dell'incontro il cronometro mantiene visibile il tempo finale (e l'eventuale stato di Golden Score) senza azzerarsi.
6. **Shido durante Osae-komi**: è possibile assegnare uno **Shido** all'atleta immobilizzato (Uke) mentre l'immobilizzazione è in corso senza chiamare _Sonomama_ né interrompere il conteggio della presa.

### Golden Score (Tempo Supplementare)

Se allo scadere del tempo regolamentare i punteggi tecnici (Waza-ari e Yuko) sono in parità:

- Premendo nuovamente **Play** a `00:00`, il cronometro entra in modalità **Golden Score** (badge `Golden Score` / `GS`, conteggio in avanti).
- Il primo punteggio tecnico (**Yuko**, **Waza-ari**, **Ippon**, inclusa un'immobilizzazione di 5 secondi) o il 3° **Shido** assegna immediatamente la vittoria.

### Modalità Correzione Punteggio

Se un punteggio o una sanzione è stato assegnato per errore:

1. Cliccare l'icona della matita in alto a destra nella scheda dell'atleta (**Modalità Modifica**).
2. Selezionare il pulsante di revoca desiderato (`🚫 Ippon`, `🚫 Waza-ari`, `🚫 Yuko`, `🚫 Shido`).
3. Il punteggio viene sottratto e l'eventuale stato di vittoria provvisorio viene annullato (riducendo lo Shido da 3 a 2 viene revocata automaticamente anche la squalifica).
4. Per revocare una decisione registrata tramite **Squalifiche e ritiri** (Hansoku-make diretto, Espulsione, Assenza / Ritiro o Double Hansoku-make), riaprire **Squalifiche e ritiri** sotto il pulsante Play/Pausa e premere **Annulla decisione**.

### Prossimi incontri e salvataggio dell'incontro

- Nel footer della schermata sono mostrati il prossimo incontro in programma e il pulsante **⏭️ Prossimi incontri**, che apre un pannello laterale (drawer) con tutti gli incontri ancora da disputare nella categoria.
- Quando è presente un vincitore (o è stato registrato un _Double Hansoku-make_), compare il pulsante **Termina incontro**:
  - Salva in modo permanente il risultato su Firestore, aggiorna tabelloni/classifiche, salta automaticamente eventuali **Bye** nei tabelloni e nelle finali di Doppia pool e apre il prossimo incontro.
  - In caso di errore di rete, il sistema mostra una notifica di errore e accoda localmente il match in `localStorage` (`jbcb-championship-error`).

> ⚠️ **Attenzione al reload**: il `localStorage` sincronizza la vista pubblico `/view` ma **non** ripristina un incontro interrotto. Se la pagina viene ricaricata o chiusa prima di premere _Termina incontro_, i punteggi non salvati andranno persi.

---

## 4. Schermata Pubblico / Secondo Monitor (`/view`)

L'applicazione include una vista **Spectator Scoreboard** (`/view`) pensata per essere proiettata su uno schermo rivolto a pubblico, tecnici e arbitri:

1. Aprire **Impostazioni** (`/settings`) e cliccare **🤝 Apri pagina** sotto _Visualizzazione incontro_ (oppure aprire direttamente `/view` in una nuova finestra dello **stesso browser e stesso dispositivo** usato dal giudice di tavolo).
2. Trascinare la finestra sul secondo monitor/proiettore e attivare la modalità **Schermo intero** con il pulsante dedicato in pagina.
3. La schermata nasconde la barra di navigazione e riflette in tempo reale categoria, fase dell'incontro (con badge medaglia `🏅` per finali Oro/Bronzo), nomi e **club** dei judoka (Bianco/Blu), evidenziazione del vincitore, punteggi, cartellini Shido, cronometro principale, Golden Score, timer Osae-komi e prossimo incontro.

> 💡 **Nota tecnica**: la sincronizzazione avviene tramite `localStorage` del browser, quindi `/view` non richiede autenticazione ma deve girare nello stesso profilo browser della scheda di refertazione.

---

## 5. Scorciatoie da Tastiera (Layout CH-fr / Svizzero Francese)

> 💡 **Nota**: Le scorciatoie dei punteggi utilizzano lettere maiuscole. Mantenere premuto **Shift** oppure attivare **Caps Lock**.

| Azione Generale                                      |  Tasto   |
| :--------------------------------------------------- | :------: |
| **Avvio / Pausa cronometro (Hajime / Mate / Yoshi)** | `Spazio` |

### Judoka Bianco (Sinistra)

| Azione                 | Tasto |
| :--------------------- | :---: |
| **Ippon**              |  `A`  |
| **Waza-ari**           |  `S`  |
| **Yuko**               |  `D`  |
| **Osae-komi / Toketa** |  `G`  |
| **Shido**              |  `Q`  |

### Judoka Blu (Destra)

| Azione                 | Tasto |
| :--------------------- | :---: |
| **Ippon**              |  `J`  |
| **Waza-ari**           |  `K`  |
| **Yuko**               |  `L`  |
| **Osae-komi / Toketa** |  `H`  |
| **Shido**              |  `P`  |

---

## 6. Stampa e Reportistica Ufficiale

Dalla sezione **Stampa** (`/print`), da **Impostazioni** o dalle singole categorie sono disponibili quattro viste ottimizzate per formato A4:

1. **Iscrizioni Categorie (`/categories/print/registered`)**: elenco nominativo di tutti gli atleti suddivisi per categoria (ordinati automaticamente) con rispettivo club, ideale per controllo peso e spunta iniziale.
2. **Stampa Singola Categoria (`/categories/[category_id]/print`)**: elenco judoka, tabelloni grafici, elenco incontri con risultati e podio finale.
3. **Stampa Tutte le Categorie (`/categories/print`)**: accessibile da **Impostazioni**, genera in sequenza i fogli completi di tutte le categorie del torneo corrente.
4. **Riepilogo Podi (`/categories/print/summary`) e Classifica Club (`/club-ranking`)**:
   - **Classifiche categorie**: riepiloga tutti i podi del torneo per le premiazioni.
   - **Classifica club**: calcola il medagliere dei club ordinato per Ori, Argenti e Bronzi.

---

## 7. Criteri di Classifica, Spareggio e Medaglie (Regolamento IJF 2026)

### Classifica e spareggi nelle Pool Singole e sottogironi Doppia Pool (IJF Sez. 2.5.5.1)

La classifica delle categorie a girone all'italiana (**Pool singola** e sottogironi **Doppia pool**) applica in sequenza i criteri IJF agosto 2026:

1. **Punti Incontro (Match Points)**: **2 punti** per ogni vittoria, **0 punti** per sconfitta o _Double Hansoku-make_.
2. **Punti Valutazione (Evaluation Points)** — scala **`100 / 10 / 1`**, sommando **tutti** i punteggi tecnici realizzati da ciascun judoka **sia nelle vittorie sia nelle sconfitte** (con tetto massimo di **100 punti** per singolo incontro):
   - **100 punti**: Ippon, _Waza-ari-awasete-ippon_ (2 Waza-ari) oppure vittoria per _Hansoku-make_ (3° Shido o diretto) / _Assenza / Ritiro_ (_Fusen-gachi / Kiken-gachi_).
   - **10 punti**: ogni Waza-ari.
   - **1 punto**: ogni Yuko.
3. **Scontro Diretto**: a parità di Match Points ed Evaluation Points, prevale chi ha vinto lo scontro diretto nel gruppo a pari merito (risolve i pari a 2 e i gruppi non ciclici).
4. **Minor numero di Shido accumulati**: in caso di ulteriore parità (incluso un circolo di vittorie a 3 o più atleti), prevale chi ha accumulato meno Shido complessivi (_Hansoku-make_ diretto o da 3° Shido e _Double Hansoku-make_ contano **3 Shido**; _Assenza / Ritiro_ non aggiunge Shido).
5. **Minor tempo totale negli incontri vinti**: a parità anche di Shido, prevale chi ha impiegato meno tempo complessivo negli incontri vinti (equivalente al maggior tempo residuo cumulato; i tempi in Golden Score valgono con segno negativo).
6. **Pari merito (_ex-aequo_)**: se due o più judoka risultano identici dopo tutti i 5 criteri, il sistema assegna lo stesso rango in classifica.

### Assegnazione Medaglie e Classifica Club (IJF Sez. 2.6.1–2.6.2)

Le medaglie mostrate nei podi, nei riepiloghi di stampa e conteggiate nella **Classifica Club** seguono il numero di iscritti:

- **2 judoka (Pool singola)**: Oro (1°) e Argento (2°) — nessun bronzo.
- **3–5 judoka (Pool singola)**: Oro (1°), Argento (2°) e **1 solo Bronzo** (3°) di default; se nella creazione/modifica della categoria da **4–5 judoka** è stato attivato lo switch **Assegna 2 medaglie di bronzo**, anche il 4° classificato riceve il Bronzo (`🥉`, riflesso in podi, stampe e Classifica Club).
- **6 o più judoka (Pool singola)**, **Tabelloni (Brackets)** e **Doppia pool**: Oro (1°), Argento (2°) e **2 Bronzi**.
