---
id: cinecastiga-r002
title: Furnizor străin din achizițiile directe, cu codul de TVA lipit de nume
source: seap
action: merge-into
affected: 3949
affectedAt: 2026-12-09
status: proposed
proposedBy: cinecastiga
implementation: https://github.com/Alex-Cosma/cinecastiga/blob/main/apps/ingestion/src/normalize/da-supplier-vat.ts
created: 2026-10-21
---

## Ce e greșit în sursă

Lista achizițiilor directe din SEAP dă furnizorul ca un singur text. La firmele românești, textul începe cu CUI-ul. La
cele străine începe cu codul de TVA: „ATU14260100 ECOLAB GMBH”.

Cine caută doar un CUI românesc la începutul textului rămâne cu un furnizor fără niciun cod, iar fiecare achiziție îi
creează un profil nou. În datele noastre din 1 octombrie 2026, un singur astfel de text avea 1.524 de profiluri.

## Condiția

Textul furnizorului începe cu un cod de TVA în formatul exact al unei țări (prefixul țării, apoi forma națională a
numărului), iar restul textului e numele. Rândul nu are alt cod: nici CUI valid, nici țară, nici cod fiscal străin.

## Ce se schimbă

Codul de TVA devine cheia firmei (țara și numărul), iar restul textului, numele ei. Toate rândurile cu aceeași cheie
sunt o singură firmă: aceeași cu firma din TED care are acel cod.

`affected` numără profilurile unite în datele cinecâștigă.

## Exemplu

„ATU14260100 ECOLAB GMBH”: țara Austria, codul de TVA ATU14260100, numele ECOLAB GMBH.
