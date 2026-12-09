# errata-achizitii-publice

Corecturi la datele publice despre achizițiile din România: SEAP, TED, ONRC, Ministerul Finanțelor.

Sursa rămâne neatinsă. Aici stă ce e greșit în ea, ce se schimbă și de ce, pentru fiecare corectură în parte. Oricine
construiește pe aceste date le poate aplica, verifica sau contesta.

## Ce e în repo

| Unde | Ce |
|---|---|
| `corrections/<fel>.jsonl` | corecturile, una pe linie, câte un fișier pentru fiecare fel |
| `rules/<id>.md` | regulile: corecturi care ating o clasă întreagă de rânduri |
| `reference/` | nomenclatorul: numele canonice, cu diacritice, ale județelor și localităților |
| `kinds.json` | felurile de corecturi și acțiunile fiecăruia |
| `contributors.json` | cine contribuie |
| `schema/` | forma exactă a unei corecturi și a antetului unei reguli (JSON Schema) |
| `scripts/` | validatorul, căutarea, următorul id și exportul, fără dependențe |
| `AGENTS.md` | procedura pentru cine contribuie |

## O corectură

```json
{
  "id": "cinecastiga-0008",
  "kind": "contract-value",
  "source": "seap",
  "record": {
    "type": "contract",
    "key": { "caNoticeContractId": 102371096, "caNoticeId": 100276382, "noticeNo": "CAN1075150" },
    "label": "contractul nr. 325 din 07.03.2022"
  },
  "field": "contractValue",
  "observed": { "value": 3203520000, "at": "2026-11-19" },
  "action": "exclude-from-totals",
  "rule": "cinecastiga-r001",
  "reasoning": "Materiale de curățenie, 3,2 mld. lei: oferta din anunț e de 11,3 mil. lei.",
  "evidence": [
    { "type": "source-record", "note": "Anunțul de atribuire CAN1075150 din SEAP: estimarea, ofertele și celelalte contracte ale aceluiași anunț." },
    { "type": "analysis", "note": "Valoarea contractului e de peste 3 ori oferta cea mai mică din anunț." }
  ],
  "status": "proposed",
  "proposedBy": "cinecastiga",
  "created": "2026-11-19"
}
```

În fișier, corectura stă pe o singură linie.

| Câmp | Ce spune |
|---|---|
| `id` | numele contribuitorului și un număr; nu se schimbă și nu se refolosește |
| `kind` | felul corecturii, din `kinds.json` |
| `source` | sursa în care stă rândul: `seap`, `ted`, `onrc`, `mf` |
| `record` | rândul din sursă: tipul lui, cheile lui publice și un nume pentru cititor |
| `field` | câmpul greșit; `null` când corectura privește rândul întreg |
| `observed` | ce spunea sursa și în ce zi |
| `action` | ce se schimbă |
| `corrected` | valoarea bună, când o știm |
| `target` | celălalt rând, la unire și la legătură |
| `rule` | regula pe care corectura o completează sau de la care e excepție |
| `reasoning` | de ce, în română, pe înțelesul cuiva care nu cunoaște cazul |
| `evidence` | pe ce se sprijină: alt rând din sursă, un registru, un act, o comparație, un articol |
| `status` | cât de sigură e |

### Cheile unui rând

Un rând e numit doar prin cheile lui publice, niciodată printr-un id intern al unui proiect.

| Cheie | Ce e |
|---|---|
| `cui` | codul unic de înregistrare, doar cifre |
| `sicapParticipantId` | id-ul numeric al furnizorului sau al autorității în SEAP |
| `caNoticeContractId` | id-ul contractului în anunțul de atribuire din SEAP |
| `caNoticeId` | id-ul anunțului de atribuire din SEAP |
| `noticeNo` | numărul anunțului, cum îl afișează SEAP |
| `directAcquisitionId` | id-ul achiziției directe în SEAP |
| `tedNoticeNo` | numărul publicației în TED, de forma `123456-2024` |
| `name`, `fiscalCodeAsWritten`, `country`, `county` | exact cum sunt scrise în sursă, când rândul nu are alt cod |

### Acțiuni

| `action` | Ce faci |
|---|---|
| `replace` | pui `corrected` în locul valorii din sursă |
| `exclude-from-totals` | păstrezi rândul, dar valoarea lui nu intră în sume; valoarea bună nu se știe |
| `confirm` | nimic: valoarea pare greșită, dar e bună |
| `merge-into` | rândul e aceeași firmă sau instituție cu `target` |
| `link` | rândurile rămân separate, dar țin de aceeași instituție (`relation`: `successor`, `secondary-account`) |
| `detach` | nu legi rândul de registrul extern după această cheie |
| `classify` | sursa nu dă valoarea; o dă `corrected` |

### Stări

| `status` | Ce înseamnă |
|---|---|
| `proposed` | un contribuitor, cu dovezi |
| `verified` | confirmată de cel puțin un alt contribuitor (`confirmedBy`) |
| `disputed` | un contribuitor o contestă (`disputedBy`, cu motivul în `statusNote`) |
| `withdrawn` | retrasă, cu motivul în `statusNote`; linia rămâne în fișier |

## Cum aplici corecturile

1. Găsești rândul după `record.key`.
2. Compari valoarea ta din `field` cu `observed.value`. Dacă diferă, sursa s-a schimbat între timp: sari peste
   corectură.
3. Faci ce spune `action`.

Alegi singur de la ce stare aplici: doar `verified` sau și `proposed`. O corectură `withdrawn` nu se aplică niciodată.
Păstrează și valoarea din sursă și arată că rândul e corectat: o corectură nu ascunde ce a scris sursa.

Dacă vrei un singur fișier, `node scripts/build.mjs` scrie `dist/errata.json` și `dist/errata.csv`.

## Nomenclatorul

Sursele scriu numele fără diacritice („Galati”, „Vanatori”). Asta nu e o eroare, deci nu e o corectură. Ca toate
aplicațiile să arate același nume, `reference/` ține forma canonică a listelor închise:

| Fișier | Coloane | Rânduri |
|---|---|---|
| `reference/counties.csv` | `nuts3`, `name`, `ascii` | cele 41 de județe și București |
| `reference/localities.csv` | `siruta`, `name`, `kind`, `county` | comunele, orașele, municipiile și sectoarele |

Localitatea se caută după codul SIRUTA, județul după codul NUTS-3 sau după numele fără diacritice (`ascii`). Numele de
firme nu sunt aici: registrele publice le scriu, de regulă, fără diacritice, deci forma lor ar fi ghicită.

## O regulă

Un fișier `rules/<id>.md`, cu un antet de rânduri `cheie: valoare` (vezi `schema/rule.schema.json`) și patru secțiuni:
„Ce e greșit în sursă”, „Condiția”, „Ce se schimbă”, „Exemplu”. Condiția e scrisă destul de exact încât altcineva să o
poată programa. `affected` spune câte rânduri atinge regula în datele celui care o propune, la data `affectedAt`.

## Cum contribui

Procedura întreagă, pas cu pas, e în [AGENTS.md](AGENTS.md): e scrisă ca un agent sau un om care are datele propriului
proiect să poată adăuga, confirma sau contesta corecturi fără să întrebe pe nimeni cum. Pe scurt:

1. Adaugă-te în `contributors.json`, cu un nume scurt din litere mici și cifre.
2. Caută dacă rândul are deja o corectură: `node scripts/find.mjs <cui sau id sau număr de anunț>`.
3. Adaugă liniile la sfârșitul fișierului din `corrections/`. Id-urile tale sunt `<numele tău>-0001`, `-0002` și așa
   mai departe (`node scripts/next-id.mjs <numele tău>` îl dă pe următorul); într-un fișier, liniile stau în ordinea
   id-ului.
4. Rulează `node scripts/validate.mjs` (Node 20 sau mai nou, nimic de instalat).
5. Deschide un pull request.

Alte lucruri pe care le poți face:

- **Confirmi** o corectură pe care ai verificat-o pe datele tale: te adaugi în `confirmedBy` și treci `status` la
  `verified`.
- **Contești** o corectură: te adaugi în `disputedBy`, scrii motivul în `statusNote` și treci `status` la `disputed`.
- **Adaugi un fel nou**: îl treci în `kinds.json`, în același pull request.

## Ce nu intră

- **Persoane fizice.** Nicio linie nu numește un PFA, un cabinet individual, o întreprindere individuală sau un
  administrator. Dacă greșeala se repetă, se scrie o regulă fără nume; altfel cazul rămâne afară.
- **Corecturi fără dovadă** pe care altcineva o poate verifica.
- **Semnale, scoruri, opinii.** Aici stau doar erori de date. O corectură nu spune nimic despre buna-credință a cuiva.
- **Normalizări de afișare, ca niște corecturi.** Diacritice, majuscule, „SC” și „SRL” în jurul numelui nu sunt erori
  ale sursei. Numele canonice ale județelor și localităților stau în `reference/`.

Nimic nu se șterge: o corectură greșită devine `withdrawn`.

## Licență

Datele (`corrections/`, `rules/`, `reference/counties.csv`, `kinds.json`, `contributors.json`) sunt sub
[CC0 1.0](LICENSE): le poți folosi oricum, fără să ceri voie și fără să citezi. Codul (`scripts/`, `schema/`) e sub
[MIT](LICENSE-CODE).

O excepție: `reference/localities.csv` cuprinde denumirile din nomenclatorul SIRUTA al INS (semestrul 1, 2026,
[publicat pe data.gov.ro](https://data.gov.ro/dataset/siruta_s1-2026) sub
[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)), trecute din majuscule în scriere obișnuită, cu „ș” și „ț”
cu virgulă. Cine folosește fișierul citează sursa: INS, SIRUTA.
