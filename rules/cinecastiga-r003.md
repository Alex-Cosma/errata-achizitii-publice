---
id: cinecastiga-r003
title: Aceeași firmă străină, cu țara scrisă în mai multe feluri
source: ted
action: merge-into
affected: 13
affectedAt: 2026-12-09
status: proposed
proposedBy: cinecastiga
implementation: https://github.com/Alex-Cosma/cinecastiga/blob/main/apps/ingestion/src/normalize/foreign-country-spelling.ts
created: 2026-10-21
---

## Ce e greșit în sursă

Codul de țară al unei firme străine vine în trei scrieri. Formularele TED vechi scriu „UK”. Formularele eForms scriu
coduri de trei litere („HKG”, „AUS”, „KAZ”, „MKD”, „BIH”, „PER”). SEAP scrie coduri de două litere.

Cine identifică o firmă străină după țară și cod fiscal obține câte un profil pentru fiecare scriere: contractele din
SEAP pe unul, loturile din TED pe altul.

## Condiția

Două rânduri fără CUI românesc valid sunt aceeași firmă când au:

- același cod fiscal străin, după normalizare;
- coduri de țară care numesc aceeași țară, alta decât România;
- același nume, după normalizare.

Un cod de țară românesc sau lipsă, o țară diferită sau un nume diferit (un consorțiu și un membru al lui) nu se unesc
prin această regulă.

## Ce se schimbă

Codul de țară se aduce la ISO de două litere („UK” devine „GB”, „HKG” devine „HK”), iar rândurile devin o singură
firmă.

`affected` numără profilurile unite în datele cinecâștigă.

## Exemplu

O firmă britanică apare cu țara „UK” în anunțurile TED vechi și cu „GB” în SEAP, cu același cod fiscal și același
nume.
