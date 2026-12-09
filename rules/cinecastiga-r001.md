---
id: cinecastiga-r001
title: Contract peste 1 miliard de lei, contrazis de propriul anunț
source: seap
action: exclude-from-totals
affected: 3
affectedAt: 2026-12-09
status: proposed
proposedBy: cinecastiga
implementation: https://github.com/Alex-Cosma/cinecastiga/blob/main/packages/db/src/contract-value-review.ts
created: 2026-11-19
---

## Ce e greșit în sursă

Unele contracte au în SEAP o valoare de zeci sau de mii de ori prea mare: un zero în plus, virgula pusă greșit, valoarea
acordului-cadru trecută la un contract subsecvent. Peste 1 miliard de lei, o singură astfel de valoare strică totalul
unei instituții, al unui județ sau al unui an.

Pragul singur nu ajunge: din 94 de contracte peste 1 miliard verificate de mână pe 19 noiembrie 2026, 81 erau reale.

## Condiția

Un contract cu valoarea în lei peste 1.000.000.000 e oprit când anunțul lui de atribuire îl contrazice. Se verifică, în
ordine:

1. `lowest_offer`: valoarea contractului e de peste 3 ori oferta cea mai mică din anunț.
2. `notice_value_missing`: anunțul nu are valoare totală, deci nimic din el nu confirmă contractul.
3. `notice_sum`: contractele anunțului adună peste 1,5 ori valoarea totală a anunțului. Rândul acordului-cadru nu intră
   în sumă: acordul e un plafon, iar contractele subsecvente sunt ce s-a comandat sub el.

O valoare greșită care se repetă identic în anunț trece de regulă. Pentru astfel de cazuri sunt corecturile de mână din
`corrections/contract-value.jsonl`.

## Ce se schimbă

Contractul rămâne listat, cu valoarea din sursă, dar nu intră în niciun total. Valoarea nu se înlocuiește: nu o știm pe
cea bună.

Un contract oprit de regulă, dar real, se confirmă de mână, cu acțiunea `confirm` și cu `rule` spre această regulă.

## Exemplu

Materiale de curățenie pentru un spital: 3.203.520.000 lei în contract, față de o ofertă de 11,3 milioane de lei în
anunț (`cinecastiga-0008`).

Excepție: un contract de trenuri cu mentenanță pe mulți ani are 2,42 miliarde de lei, iar anunțul 1,31 miliarde. Regula
îl oprește după suma anunțului, dar ordinul de mărime e credibil, deci e confirmat de mână (`cinecastiga-0032`).
