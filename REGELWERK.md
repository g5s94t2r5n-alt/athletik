# Regelwerk – Trainingsplanung (Muskelaufbau 70 % / Athletik 30 %)

Dieses Dokument ist die wissenschaftliche Grundlage der App. Die Regeln stecken an zwei Stellen:

- `js/engine.js` – lokaler Plan-Generator und Progressionslogik (funktioniert offline)
- `js/coach.js` – optionaler KI-Wochen-Check mit Claude, per API-Key oder Kopieren & Einfügen (die Planung läuft komplett ohne KI)

Die Regeln sind Vereinfachungen der Studienlage (Stand Ende 2026). Sie ersetzen keine
ärztliche Abklärung bei Beschwerden.

---

## 1. Muskelaufbau

| Stellgröße | Regel in der App | Grundlage |
|---|---|---|
| Wochenvolumen | Zielbereich pro Muskel nach Häufigkeit im Wochenplan: pro Einheit ca. 3–8 harte Sätze pro Muskel bringen den Großteil, darüber kaum mehr. 1× pro Woche 6–8, 2× 10–16, 3× und öfter 10–20 Sätze (bei 45-min-Einheiten ab 8, Arme ab 6; Fitness/Abnehmen ab 6). Ziele ohne Volumen-Fokus (Ausdauer, Marathon, HYROX, Sportart): Erhalt mit ca. 3–6 Sätzen pro Muskel und Trainingstag, höchstens 12 (Bickel et al. 2011). Steigerung im Block | Schoenfeld et al. 2017 (Dosis-Wirkung Volumen); Pelland et al. 2024 (Meta-Regression Volumen & Frequenz) |
| Frequenz | Jede Muskelgruppe 2×/Woche (Ober-/Unterkörper-Split bzw. Ganzkörper) | Schoenfeld, Ogborn & Krieger 2016 (Frequenz-Metaanalyse); Pelland et al. 2024 |
| Intensität | Sätze bis ca. 1–3 Wdh. vor Muskelversagen | Refalo et al. 2023 (Nähe zum Muskelversagen) |
| Wiederholungen | Grundübungen 5–10, Isolation 8–15 (bis 20); breiter Bereich ist gleich wirksam | Schoenfeld et al. 2021 („Repetition Continuum“ neu bewertet) |
| Pausen | Grundübungen 2–3 min, Isolation 60–90 s | Schoenfeld et al. 2016 (längere Satzpausen) |
| Übungsauswahl | Übungen mit Belastung in gedehnter Position bevorzugen (z. B. RDL, Schrägbankdrücken, Overhead-Trizeps, Beinbeuger sitzend) | Maeo et al. 2021/2023 (Training bei langer Muskellänge) |
| Progression | Doppelte Progression (siehe Abschnitt 4) | Gängige Praxis, deckt sich mit Progressive Overload |
| Deload | 1 Woche mit ~50 % Volumen und ~10 % weniger Gewicht – nur nach 4 wirklich belasteten Wochen in Folge mit Ø mind. 3 Einheiten pro Woche (siehe Block-Periodisierung), früher bei Leistungsabfall | Bell et al. 2023 (Delphi-Konsens: vorgeplante Deloads möglicherweise nicht nötig, Deload nach Bedarf); Coleman et al. 2024 (1 Woche Pause bei 4 Einheiten/Woche bis zum Versagen: kein Vorteil beim Muskelaufbau, etwas weniger Kraftzuwachs); Rogerson et al. 2024 (Praxis: alle 5–6 Wochen, bei Wettkampfathleten mit hohem Umfang) |

## 2. Athletik (Schnellkraft, Ausdauer, Mobilität)

| Bereich | Regel in der App | Grundlage |
|---|---|---|
| Schnellkraft | Am Anfang der Einheit (ermüdungsfrei): 3–5 Sätze × 3–5 Wdh. Sprünge, Würfe, Swings oder explosive Hantelvarianten, volle Pause (~2 min) | Sáez de Villarreal et al. 2009 (Plyometrie & Sprunghöhe); Slimani et al. 2016 |
| Kombination Kraft + Ausdauer | Ausdauer stört den Muskelaufbau kaum, die Explosivkraft aber schon, besonders in derselben Einheit → Intervalle nach dem Krafttraining oder an eigenen Tagen, nie davor | Schumann et al. 2022 (Metaanalyse zum Concurrent Training) |
| Ausdauer | 2 Reize/Woche: 1× Intervalle (z. B. 4×4 min oder 6–10×30 s), 1× locker/Zone 2 (20–40 min), sonst als kurzer Finisher | Milanović et al. 2015 (HIIT & VO₂max); Stöggl & Sperlich 2014 (polarisiertes Training) |
| Mobilität | Vor dem Training: dynamisch (RAMP-Aufwärmen). Danach oder separat: statisches Dehnen bzw. Krafttraining über die volle Bewegungsamplitude | Behm et al. 2016 (akute Wirkung von Dehnen); Afonso et al. 2021 (Krafttraining vs. Dehnen für die Beweglichkeit) |

### Nachgetragene Trainings (HIIT, Joggen, Yoga, Kurse, CrossFit, Padel …)

| Regel in der App | Grundlage |
|---|---|
| Last jeder Einheit = Minuten × Anstrengung (leicht 3 / mittel 5 / hart 8) | Session-RPE-Methode, Foster et al. 2001 |
| Hartes Ausdauertraining (oder ≥ 45 min mittel) in den letzten 48 h → kein Ausdauer-Finisher | Interferenz Ausdauer ↔ Explosivkraft, Schumann et al. 2022 |
| Schon ≥ 2 nachgetragene Ausdauer-Reize (mittel/hart, ab 20 min) in dieser Woche → kein Finisher nötig | Ziel ~2 Reize/Woche (s. o.) |
| Weniger als 2 Ausdauer-Reize in den letzten 6 Tagen (Ziele mit Finisher, Einheiten ab 45 min) → kurzer Finisher bleibt auch bei knapper Zeit, dafür fällt eher eine Ergänzungsübung weg | Ziel ~2 Reize/Woche (s. o.) |
| Mindestens 2 Ausdauereinheiten (ab 20 min) in 14 Tagen und keine davon locker → die nächste locker (30–45 min Zone 2, beim Marathon der lange Lauf), bis dahin keine Intervalle und kein Finisher. Zone-2-Blöcke und lange Läufe zählen als locker. Nicht beim Sportart-Ziel und nicht im Tapering | Überwiegend lockeres Ausdauertraining, Stöggl & Sperlich 2014 |
| Harte Beinbelastung (HIIT, Joggen, CrossFit, Padel, Teamsport) in den letzten 48 h → 1 Sprung-Satz weniger | Ermüdung mindert Sprungqualität; Plyometrie braucht Frische |
| Der Wochen-Check (Regel-Logik, optional Claude) bewertet die Gesamtlast der letzten 14 Tage | – |

**Krafttraining nachtragen** (z. B. im Urlaub oder in einem anderen Gym): Körperbereich (Unter-, Ober-, Ganzkörper) ist Pflicht, Übungen mit Sätzen (kg × Wdh.) sind optional. Es wird als Einheit gespeichert und zählt als die fällige Variante dieses Körperbereichs (bevorzugt aus der eigenen Rotation). Dadurch gelten Erholung (~48 h), Wochenziel und A/B-Wechsel wie bei einer Plan-Einheit. Eingetragene Sätze fließen in Richtwerte (doppelte Progression), Rekorde, Kraftverlauf und Wochenvolumen ein. Ohne Sätze zählt es nur als Einheit und für die Erholung. Für mehr Sätze pro Muskel im Wochen-Check zählt nachgetragenes Krafttraining als Kraft-Einheit mit, auch ohne eingetragene Sätze. Die Anstrengung (leicht/mittel/hart) wird über Wdh. in Reserve beschrieben.

### Laufeinheit

Beim Sportart-Ziel gelten eigene Regeln: spielnahe kurze Intervalle statt polarisiert (s. 3a, „Sportartspezifisch“).

| Regel in der App | Grundlage |
|---|---|
| Polarisiert: ca. 80 % locker (Zone 2), höchstens 1–2 harte Läufe pro Woche | Stöggl & Sperlich 2014 |
| Automatischer Lauftyp: nach hartem Training (≤ 48 h), nach hartem letzten Lauf (< 4 Tage) oder im Deload → locker; sonst rotierend 4×4, Tempo, Bergintervalle (Ausdauer, Marathon), 30/30, Sprints, Fahrtspiel | Polarisiertes Training; 4×4-Intervalle als starker VO₂max-Reiz (Helgerud et al. 2007); Bergintervalle verbessern die Laufökonomie (Barnes et al. 2013) |
| Laufeinheit = Aufwärmen, Laufen, Dehnen – keine Kraftübungen danach; Kraft für Läufer (einbeinig, Waden, Rumpf, Plyometrie) steckt in den Ganzkörper-Einheiten des Wochenplans | Krafttraining verbessert die Laufökonomie (Balsalobre-Fernández et al. 2016) |
| Läufe zählen als Ausdauerreiz (Session-RPE) und fließen in die Interferenz-Regeln und den Wochen-Check ein | Foster et al. 2001 |

## 3. Aufbau einer Einheit

1. **Aufwärmen & Mobilität** (5–8 min): dynamisch, auf die Einheit abgestimmt
2. **Schnellkraft-Block** (8–12 min): explosiv, wenige Wiederholungen, volle Pausen
3. **Kraft/Hypertrophie** (40–55 min): 1–2 Grundübungen, dann 3–4 Ergänzungs- und Isolationsübungen
4. **Ausdauer-Finisher** (0–12 min): Intervalle oder lockeres Cardio
5. **Cool-down-Mobilität** (3–5 min): statische Dehnungen passend zur Einheit, siehe „Dehnungen im Cool-down“

Die Übungen hängen von dem Equipment ab, das du vor dem Training auswählst.

### Übungsdatenbank & Abwechslung

Die Datenbank umfasst 309 Übungen. Jeder Platz einer Einheit (z. B. „horizontal ziehen“, „Waden“) hat Varianten für Studio, Home-Gym, unterwegs (Band) und reines Körpergewicht. Gewählt wird jeweils die beste verfügbare Variante: im Studio z. B. Rudern am Kabel, zu Hause vorgebeugtes Kurzhantelrudern ohne Bank, unterwegs Tischrudern.

**Turkish Get-up** (Kettlebell, 2–3 langsame Wdh. je Seite, ca. 3 min pro Satz): Rumpf-Variante mit Schulterstabilität in Unterkörper B, Ganzkörper C, Athletik und Oberkörper Sport. Im Studio wechselt er sich blockweise mit Pallof Press bzw. Farmer’s Walk ab, zu Hause mit Kettlebell, aber ohne Kabelzug, kommt er direkt dran. Über „Tauschen“ lässt er sich jederzeit wählen und bleibt dann an diesem Platz.

**Box Squat** (Langhantel mit Hantelbank oder Box, 5–8 Wdh., Tempo 2-1-X): Kniebeuge mit kurzem Absitzen auf Parallel-Höhe – feste Tiefe, kein Abfedern, explosives Aufstehen. Richtwert beim ersten Mal ca. 5 % über dem Kniebeuge-Richtwert (mindestens eine Stufe darüber), danach eigene Progression. In den Kniebeuge-Plätzen steht sie direkt hinter der Langhantel-Kniebeuge: Stagniert diese oder ist Abwechslung gewünscht, kommt Box Squat (beim Kraftaufbau bleibt es bei der Pausen-Kniebeuge). Box Squat und Kniebeuge kommen nie zusammen in eine Einheit. Über „Tauschen“ lässt sie sich jederzeit wählen.

**Wo mehr Übungen etwas bringen – und wo nicht:**

| Ziel | Abwechslung | Warum |
|---|---|---|
| Muskelaufbau, Fitness, Abnehmen | Ergänzungs- und Isolationsübungen wechseln mit jedem neuen Block (meist 5 Wochen) zur nächsten der drei passendsten Varianten. Die Hauptübungen bleiben gleich, der Ausdauer-Finisher wechselt reihum. | Geplanter, moderater Wechsel trifft mehr Muskelanteile (Fonseca 2014; Kassiano 2022). Abwechslung hält außerdem die Motivation hoch. Ständiger Wechsel würde den messbaren Fortschritt bremsen. |
| Kraftaufbau | Grundübungen bleiben. Stagniert Kniebeuge, Bankdrücken oder Kreuzheben, kommt für den Rest des Blocks eine nahe Variante (Pausen-Kniebeuge, Bankdrücken mit Pause, Defizit-Kreuzheben), danach geht es zurück zur Grundübung. Die Ergänzungsübungen wechseln je Block. | Kraft ist sehr bewegungsspezifisch, deshalb nur nahe Varianten und nur kurz (Kassiano 2022). |
| Ausdauer, Marathon | Keine Rotation, dafür läuferspezifische Übungen statt Bodybuilding-Isolation: Waden sitzend/Soleus statt Bizeps, Hüftabduktoren statt Seitheben, Einbeinstand statt Brust-Fliegende, Rumpf/Copenhagen statt Trizeps, einbeinige Sprünge (Hops, Bounding, Pogo) statt Medizinball-Würfe. Die Waden bleiben auch in Kurzeinheiten drin. Neu im Laufplan: Bergintervalle. | Kraft- und Sprungtraining verbessert die Laufökonomie (Blagrove 2018; Balsalobre-Fernández 2016; Saunders 2006), Bergintervalle ebenso (Barnes 2013). Hüft- und Wadenkraft sind zentral bei Knie- und Achillessehnen-Beschwerden (Crossley 2016; Neal 2024). Vertraute Übungen bedeuten weniger Muskelkater vor den Läufen (Repeated-Bout-Effekt, McHugh 2003). |
| HYROX | Keine Rotation. Tragen (Farmer's Walk, Suitcase Carry) statt Brust-Isolation, Hüftabduktoren statt Seitheben, Swing und Weitsprung zuerst. Ohne Spezialgeräte kommen Ersatzstationen mit gleichem Bewegungsmuster: Band-Ski-Zug, Wand-Schieben mit Bärengang, Band-Rudern mit Rückwärtsgehen, Kettlebell-Swings, Kettlebell- oder Kurzhantel-Thrusters statt Wall Balls. | Wettkampfspezifisch trainieren, auch zu Hause. |
| Sportartspezifisch | In Vorbereitung und Saisonpause wechseln Sprung-, Sprint- und Richtungswechsel-Drills je Block, Prävention (Nordic Curls, Copenhagen, Außenrotation) bleibt immer gleich. In der Saison gibt es keinen Wechsel. Neu sind Schneiden 45°, reaktive Richtungswechsel, Fallstart-, Berg- und Schlittensprints, einbeinige Hops, Hürdensprünge, Landmine Press sowie Innenrotation und Full Can für die Schulter. | Widerstandssprints verbessern den Antritt (Alcaraz 2018). Schneidetechnik senkt die Kniebelastung (Dos'Santos 2019). Reaktive Agilität ist eine eigene Fähigkeit (Young 2015). Schulterprogramm nach Andersson 2017. In der Saison zählt Stabilität. |

Varianten derselben Übung (z. B. Copenhagen lang/kurz, Bulgarische Kniebeuge/Split Squat) wechseln nicht gegeneinander. Die leichtere Variante kommt nur, wenn die Ausstattung für die schwerere fehlt.

### Dehnungen im Cool-down

Gedehnt wird, was die Einheit belastet hat. Die App kennt 32 Dehnungen in 14 Bereichen. Erst wenn die Einheit fertig ist (nach dem Kürzen auf die Zeit), bekommt jeder Bereich Punkte aus den Übungen:

- **Kraftübungen:** je Satz 1 Punkt für den Hauptmuskel, 0,5 für Nebenmuskeln (Sprünge und Würfe 0,75).
- **Laufen, Sprints, Cardio und HYROX-Stationen:** feste Punkte je Übung, z. B. Laufen: Waden 4, Hüftbeuger 3, Beinbeuger 3, Gesäß 2, Schienbein 2.
- **Adduktoren:** Copenhagen, seitliche Ausfallschritte usw. voll, Kniebeugen und Ausfallschritte halb.
- **Unterarm (Greifen):** Sätze von Klimmzügen, Latziehen, Rudern, Kreuzheben mit Gewicht, Hängen, Swings, Tragen. Die Unterarm-Dehnung kommt nur bei viel Greifen: ab 8 solchen Sätzen oder wenn getragen wurde (Farmer's Walk, Suitcase Carry). Dann ist sie sicher unter den Dehnungen.
- **Nacken:** Schulterdrücken (0,5 je Satz) und Tragen; erst ab 3 Punkten.
- **Rumpf (Drehdehnung, Kobra):** Bauchübungen und Kreuzheben.

Gedehnt werden die Bereiche mit den meisten Punkten (mindestens 2). Bei Gleichstand kommt der Bereich zuerst, der länger nicht gedehnt wurde. Innerhalb eines Bereichs kommt jedes Mal die nächste Variante nach der zuletzt gemachten. Nur wenn die Einheit zu wenige Bereiche belastet (z. B. Regeneration mit lockerem Cardio), füllt die App mit großen Bereichen auf (Hüftbeuger, Beinbeuger, Gesäß, Lat, Brust, Rumpf, Adduktoren, Waden) – nie mit Armen, Unterarm oder Nacken.

Anzahl: normal 3 Dehnungen, Kurzeinheit 2, Regeneration und Athletik 6, Lauf und HYROX 4. Muss die Einheit gekürzt werden, fallen zuerst diese Dehnungen weg, die Dehnungen wegen Beschwerden zuletzt.

| Bereich | Varianten (wechseln reihum) |
|---|---|
| Hüftbeuger / Oberschenkel vorn | Couch Stretch, Hüftbeuger kniend, Oberschenkel im Stehen |
| Beinbeuger | Beinbeuger-Dehnung, im Liegen mit Handtuch, Vorbeuge im Sitzen |
| Gesäß | Taube, Figure-4 im Liegen, Knie zur Gegenschulter, 90/90 halten |
| Adduktoren / Hüfte | Frosch, Schmetterling, seitlicher Ausfallschritt, tiefe Hocke |
| Waden | Wadendehnung an der Wand, herabschauender Hund |
| Schienbein | Schienbein-Dehnung kniend |
| Lat / Flanke | Lat-Dehnung, Kindhaltung, seitliche Rumpfdehnung |
| Brust | Türrahmen, Hände hinter dem Rücken |
| Schulter / Brustwirbelsäule | quer vor dem Körper, Nadelöhr |
| Trizeps | über Kopf |
| Bizeps | an der Wand |
| Unterarm | Beuger-Dehnung |
| Nacken | oberer Trapez |
| Rumpf | Drehdehnung im Liegen, Kobra |

Beispiele: Nach Kniebeuge, Rumänischem Kreuzheben und Beinbeuger-Curls kommen Hüftbeuger, Gesäß und Beinbeuger. Nach Bankdrücken, Schulterdrücken und Trizeps-Übungen kommen Schulter, Trizeps und Brust. Nach Klimmzügen, Rudern und Kreuzheben kommt zusätzlich die Unterarm-Dehnung.

Die Unterarm-Strecker-Dehnung und die Sleeper Stretch kommen gezielt bei Beschwerden an Ellbogen bzw. Schulter. Fällt eine Dehnung wegen einer Zerrung weg, nimmt die App eine andere Variante oder den nächsten belasteten Bereich. Dehnen verbessert die Beweglichkeit, schützt aber allein nicht vor Verletzungen (Behm 2016; Lauersen 2014).

### Bewegungstempo

Jede Kraftübung hat ein Tempo „ablassen – Pause in der Dehnung – zurück“ in Sekunden (X = explosiv, also mit maximal schnell gewollter Bewegung). In der App steht es ausgeschrieben in einer Zeile, z. B. „Tempo 3 s ablassen – 1 s Pause – 1 s zurück“. Wiederholungsdauern von etwa 0,5–8 s bauen ähnlich Muskeln auf (Schoenfeld 2015). Eine maximal schnell gewollte konzentrische Phase bringt mehr Kraft (Pareja-Blanco 2014). Das Tempo wechselt im Block:

| Phase | Grundübungen | Isolation | Schwere Sätze (≤ 6 Wdh.) |
|---|---|---|---|
| Woche 1–2 | 3-1-1 (Technik, Spannung in der Dehnung) | 3-1-1 | 2-1-X (Pausen-Wdh., nicht beim Kreuzheben/Hip Thrust) |
| Woche 3–4 | 2-0-X (mehr Gewicht, explosiv) | 2-1-1 | 2-0-X |
| Deload | 2-0-1 | 2-0-1 | 2-0-1 |

**Ausnahmen:**
- **Waden:** immer 2-2-1. Die Pause unten nimmt den Federeffekt der Achillessehne heraus.
- **Nordic Curls:** so langsam wie möglich ablassen.
- **Schulter-Außenrotation:** 2-0-2.
- **Rumpf- und Landeübungen:** ohne Tempo.
- **Saison (Sportart-Ziel):** keine betonte Exzentrik (2-0-X), um Muskelkater vor Spielen zu vermeiden.

### Kurzeinheit (30 min)

Bei 30 Minuten wird die Einheit stärker gekürzt:
- 3 Aufwärm- und 2 Dehnübungen,
- höchstens eine Schnellkraftübung,
- Hauptübungen mit weniger Sätzen,
- Ergänzungsübungen fallen weg.

Hauptübungen und Präventionsübungen (z. B. Nordic Curls, Copenhagen, Außenrotation) bleiben. Der lockere Ausdauerteil der Regeneration und die Spielausdauer bleiben ebenfalls, weil sie der Hauptinhalt sind.

### Reihenfolge beim Kürzen (Einheit länger als die gewählte Zeit)

1. Lange Intervalle → kurze Intervalle, dann Gegenspieler-Supersätze (s. u.).
2. Ergänzungsübungen mit niedriger Priorität streichen, Sätze von Ergänzungsübungen kürzen.
3. Ausdauer-Finisher streichen (unter 60 min) – außer es fehlen diese Woche noch Ausdauerreize.
4. Hauptübungen auf 3 Sätze kürzen, dann je eine Dehn- und Aufwärmübung weniger (mindestens 2 bzw. 3 bleiben).
5. Erst als Letztes fällt ein für die Ausdauer behaltener Finisher weg.

Präventionsübungen (Nordic Curls, Landung, Copenhagen, Außenrotation) bleiben immer.

### Wochen-Obergrenze je Muskel

Würde eine Einheit einen Muskel in den letzten 7 Tagen über das Maximum seines Zielbereichs heben (2× pro Woche: 16, 3×: 20 Sätze), fallen schon bei der Planung Sätze weg – zuerst bei Ergänzungsübungen, Hauptübungen behalten mindestens 2. So bleibt z. B. der Rücken bei 4–5 Tagen bei etwa 16–17 statt 18–22 Sätzen. Anpassungen aus dem Wochen-Check werden auf mehrere Übungen verteilt: mehr Sätze je 1 pro Übung (Hauptübung zuerst), weniger Sätze je 1 pro Übung (Ergänzungsübungen zuerst).

**Keine Übung mit nur 1 Satz:** Bleibt nach diesen Kürzungen bei einer Übung nur 1 Satz übrig, geht dieser Satz an eine andere Übung für denselben Muskel (höchstens 5 Sätze), sonst fällt die Übung weg. Ein einzelner Satz lohnt Umbau und Einstellen kaum. Präventionsübungen sind ausgenommen.

### Supersätze bei wenig Zeit

Passt die Einheit nicht in die gewählte Zeit und das Ziel ist kein Maximalkraft-Ziel, bildet die App **zuerst Gegenspieler-Supersätze**, bevor sie Übungen streicht:
- Paare: Horizontal drücken + horizontal ziehen (A1/A2), vertikal drücken + vertikal ziehen (B1/B2), Bizeps + Trizeps (C1/C2).
- Ablauf: im Wechsel je 1 Satz, dazwischen 90 s Pause bei Grundübungen bzw. 60 s bei Isolation.

Gegenspieler-Supersätze erhalten die Trainingslast bei deutlich kürzerer Dauer und führen langfristig zu ähnlichen Kraft- und Muskelzuwächsen (Robbins 2010, Zhang 2025). Sie sind dafür etwas anstrengender (Puls, Laktat).

**Nie als Supersatz:**
- Beinübungen,
- Sprünge und Sprints,
- schwere Kraftsätze (≤ 6 Wdh., Kraftaufbau, Sportart in Vorbereitung und Saison) – hier sind volle Pausen besser.

Fällt eine Supersatz-Übung wegen Zeitmangel weg oder wird sie entfernt, wird der Partner wieder ein normaler Satz mit normaler Pause. Den Ablauf (A1 → Pause → A2 → Pause → A1 …) erklärt Mehr → „Trainingseinheiten erklärt“.

### Pulszonen

Laufkarten und die Intervall-Uhr zeigen einen Zielpuls. Eingetragen werden Max-Puls und (optional) Ruhepuls (Mehr → Pulszonen):
- **Max- und Ruhepuls:** Herzfrequenzreserve, also Ruhepuls + Prozent × (Max − Ruhepuls) (Karvonen 1957). Das berücksichtigt die Grundfitness.
- **Nur Max-Puls:** Prozent vom Max-Puls.
- **Kein Max-Puls:** Er wird aus dem Alter geschätzt, 208 − 0,7 × Alter (Tanaka 2001), mit etwa ±10 Schlägen Abweichung.

| Bereich | % Max-Puls | % Reserve | Verwendung |
|---|---|---|---|
| Erholung | 60–70 | 50–60 | Trabpausen, Auslaufen |
| Locker (Zone 2) | 65–75 | 60–70 | Dauerlauf, langer Lauf, Einlaufen |
| Schwelle | 85–90 | 80–87 | Tempolauf |
| Intervall (VO₂max) | 90–95 | 87–93 | 4×4 (Helgerud 2007) |

Bei kurzen Intervallen (15/15, 30/30, Sprints) hinkt der Puls hinterher. Dort zählt das Tempo, der Puls steigt erst über die Serie auf etwa 85–95 %.

### Intervall-Uhr

Intervall-Übungen (z. B. 4×4, 30/30, Rad-Sprints, EMOM, wiederholte Sprints, Tempolauf) haben eine Uhr:
- große Anzeige von Belastung, Pause, Serienpause sowie Ein- und Auslaufen,
- Runden vorher anpassbar,
- Signalton 3-2-1 vor jedem Wechsel.

Am Ende wird die Übung abgehakt. Bei Läufen wird die Dauer eingetragen.

## 3a. Trainingsziele

Das Ziel legt fest, welche Einheiten in einer Woche vorkommen (bei z. B. 4 Tagen) und wie trainiert wird:

| Ziel | Woche (4 Tage) | Besonderheiten |
|---|---|---|
| Muskelaufbau & Athletik | 2× Unterkörper, 2× Oberkörper | 70/30, Ausdauer-Finisher, Volumen je nach Häufigkeit (2× pro Woche: 10–16 Sätze, 3×: 10–20) |
| Kraftaufbau | 2× Unterkörper, 2× Oberkörper | Grundübungen 3–6 Wdh. (Ergänzung 5–8), 2,5–3,5 min Pause, kein Finisher |
| Ausdauer aufbauen | 2 × Lauf, 2 × Ganzkörper | Polarisiert, Kraft mit ~65 % Volumen zum Erhalt |
| Marathon-Vorbereitung | 3 × Lauf, 1 × Ganzkörper | Wöchentlicher langer Lauf (auch im Deload, dann kürzer), Tempo/Intervalle, Kraft kurz (~60 % Volumen); Tapering in den letzten 14 Tagen (−30 % Volumen, kein langer Lauf ab 10 Tagen, auch dann höchstens 1 harter Lauf pro Woche, nur locker ab 3 Tagen) |
| HYROX | 2 × Ganzkörper, 1 × Lauf, 1 × HYROX | HYROX-Einheit: 1-km-Läufe im Wechsel mit Stationen (Compromised Running), alle 8 Stationen rotieren (ohne Spezialgeräte als Ersatzstationen, s. „Übungsdatenbank & Abwechslung“), Kraft ~70 % Volumen, Tapering vor dem Wettkampf |
| Allgemeine Fitness | 3 × Ganzkörper, 1 × Lauf | Moderates Volumen (~90 %, Ziel ≥ 6 Sätze/Muskel), Läufe abwechselnd locker und fordernd |
| Sportartspezifisch | je nach Saisonphase (s. u.) | Sportart (Fußball, Handball, Basketball, Volleyball, Tennis/Padel), Saisonphase und optional fester Spieltag |
| Abnehmen | 3 × Ganzkörper, 1 × Lauf | Krafttraining bleibt (Muskelerhalt im Kaloriendefizit, ~85 % Volumen), Läufe überwiegend locker + Intervalle, Finisher; optionales Zielgewicht, angestrebtes Tempo 0,5–1 % Körpergewicht pro Woche (Anzeige im Fortschritt), Hinweise zu Alltagsbewegung und Protein (1,6–2,2 g/kg) im Wochen-Check |

Hinweise: Bei 5 Tagen ergänzt ein Athletiktag den Plan, damit die 48-h-Regel einhaltbar bleibt. Bei 6 Tagen gibt es für Muskel- und Kraftaufbau Unter- und Oberkörper je 3× (im Wechsel, jede Region alle 48 h) mit ca. ¾ der Sätze pro Einheit – so kommt jeder Muskel 3× pro Woche dran und mehr Wochenvolumen ist sinnvoll möglich. Die anderen Ziele behalten bei 6 Tagen Athletik-, Lauf- bzw. Regenerationstage. Mit nur 2 Tagen sind ca. 6–9 Sätze pro Muskel und Woche realistisch (wirksam, aber unter dem Optimum).

### Sportartspezifisch

Teamtrainings und Spiele werden nachgetragen („Teamtraining“, „Spiel / Match“) und zählen zur Belastung (Beine, Ausdauer). Die App plant die Athletik drumherum:

| Saisonphase | Woche (4 Tage) | Besonderheiten |
|---|---|---|
| Vorbereitung | Unterkörper Sport, Oberkörper Sport, Speed & Spielausdauer, Oberkörper Sport | Grundübungen schwer (3–6 Wdh., 2 Wdh. Reserve), ~80 % Volumen, Sprünge/Sprints/Richtungswechsel mit vollen Pausen, wiederholte Sprints als Spielausdauer |
| Saison | Unterkörper Sport, Oberkörper Sport, Speed & Spielausdauer, Regeneration | Erhalt: 2–3 Sätze pro Übung (~60 % Volumen), schwer, 3 Wdh. Reserve, kein Muskelversagen, kein Finisher (Teamtraining deckt Ausdauer ab). Bei 2 Tagen genügen Unter- und Oberkörper – schon 1 Krafteinheit pro Woche erhält Kraft und Sprint in der Saison (Rønnestad 2011) |
| Saisonpause | wie Muskelaufbau (2× Unterkörper, 2× Oberkörper), ab 5 Tagen + Speed | Hypertrophie, volles Volumen, Finisher; Prävention läuft weiter |

**Spieltag** (fester Wochentag und/oder nachgetragenes Spiel, nicht in der Saisonpause):
- Spieltag (MD) und Tag danach (MD+1): Regeneration – am Spieltag nur Mobilität, danach locker + Mobilität.
- Tag vor dem Spiel (MD-1): **Aktivierung** (~30 min): 2–3 Sätze à 2–3 explosive Sprünge/Antritte, volle Pausen, kein Ausdauerteil, kein Muskelkater.
- Zwei Tage vorher (MD-2): keine Einheit, die die Beine ermüdet – Oberkörper oder locker.
- Schwere Beine also an MD-3 oder früher – Kraft- und Schnelligkeitsreize so legen, dass sie bis zum Spiel verarbeitet sind.

**Aufbau der Sport-Einheiten:** Sprints, Sprünge und Richtungswechsel zuerst (ausgeruht, Qualität vor Menge), dann Grundübungen, einbeinige Übungen und Prävention. Bei „Speed & Spielausdauer“ kommen die wiederholten Sprints (z. B. 2–3 × 6 × 20–30 m, 20 s Pause) direkt nach den Drills und **vor** Nordic Curls – nie mit ermüdeten Beinbeugern sprinten.

**Je Sportart** (Reihenfolge der Übungsauswahl und Gewichtung):

| Sportart | Schwerpunkte | Prävention |
|---|---|---|
| Fußball | Antritt, wiederholte Sprints, Richtungswechsel (5-0-5), Weit-/Seitsprünge, Rotationswurf | Nordic Hamstring Curls in allen Einheiten (halbiert die Rate an Beinbeugerverletzungen, van Dyk 2019; van der Horst 2015), Copenhagen Plank (−41 % Leistenprobleme, Harøy 2019), Landetechnik und Gleichgewicht (FIFA 11+, Soligard 2008) |
| Handball | Überkopf- und Rotationswürfe, Strecksprung, seitliche Schnelligkeit | Schulter-Außenrotation (3 Sätze, hohe Priorität; −28 % Schulterprobleme, Andersson 2017), Landetechnik, Nordic Curls |
| Basketball | Sprung mit Anlauf, Niedersprung (reaktiv), seitliche Schritte + Antritt | Landetechnik/Kniekontrolle (Kreuzband, Hewett 1999), Gleichgewicht/Sprunggelenk (McGuine & Keene 2006), Waden |
| Volleyball | Anlauf- und Strecksprung, Überkopfwurf, Slams | Schulter-Außenrotation, Landetechnik, Sprunggelenk |
| Tennis / Padel | Rotationswürfe, Seitsprünge, Pogo-Sprünge, Anti-Rotation | Schulter-Außenrotation |

**Laufeinheiten je Sportart:** Teamsport und Rückschlagsport sind intermittierend: kurze, intensive Belastungen mit vielen Antritten und Wenden. Deshalb plant die App hier **nicht polarisiert** wie im Ausdauersport, sondern spielnahe kurze Intervalle (Buchheit & Laursen 2013; wiederholte Sprints: Bishop 2011):
- **15/15:** 2 × 12 × 15 s schnell (ca. 100–110 % des Tempos, das man 6 min durchhält) / 15 s traben.
- **Wiederholte Sprints mit Richtungswechsel:** 3 × 6 × (15 m + Wende + 15 m), 20 s Pause.
- **Pendelintervalle:** 2 × 10 × 20 s hin und her über 20 m, 20 s Pause.

| Sportart | Vorbereitung | Saison | Saisonpause |
|---|---|---|---|
| Fußball | 4×4, 15/15, wiederholte Sprints, 4×4, Sprints | 15/15, wiederholte Sprints, Sprints | 4×4, Fahrtspiel, Tempolauf |
| Handball | 15/15, wiederholte Sprints, 4×4, Pendeln | 15/15, wiederholte Sprints, Pendeln | 4×4, Fahrtspiel, 15/15 |
| Basketball | 15/15, Pendeln, wiederholte Sprints, 4×4 | wiederholte Sprints, 15/15, Pendeln | 4×4, Fahrtspiel, 15/15 |
| Volleyball | Sprints, wiederholte Sprints, 15/15 | Sprints, wiederholte Sprints | Fahrtspiel, 15/15, 4×4 |
| Tennis / Padel | Pendeln, 15/15, 4×4, wiederholte Sprints | Pendeln, 15/15, Sprints | 4×4, Fahrtspiel, Pendeln |

**Lockerer Lauf** nur zur Erholung:
- am Spieltag, 1–2 Tage vor dem Spiel und am Tag danach,
- am Tag nach hartem Teamtraining oder Spiel – zwischen zwei harten Einheiten liegt ein Ruhetag,
- im Deload,
- wenn das Wochenlimit harter Läufe erreicht ist: Saison 1, Vorbereitung und Pause 2. Teamtraining und Spiel liefern bereits viel intensive Belastung.

Plyometrie verbessert bei Teamsportlern Sprung, Sprint und Richtungswechsel (Slimani 2016); höhere Maximalkraft geht mit besserem Sprint und Sprung einher (Seitz 2014, Suchomel 2016). 4×4-Intervalle verbessern bei Fußballern VO₂max und Laufleistung im Spiel (Helgerud 2001).

Kraft vor Ausdauer-Zielen: Krafttraining verbessert die Laufökonomie (Balsalobre-Fernández et al. 2016) und wird deshalb auch bei Lauf-Zielen beibehalten.

## 3b. Welche Einheit heute? (Stern ★)

Keine feste Reihenfolge – die App empfiehlt jedes Mal neu:

1. **Erholung:** Eine Körperregion (Unter-/Oberkörper) wird frühestens nach ~48 h wieder hart trainiert – auch dann nicht, wenn eine Einheit dieser Region im Wochenplan noch fehlt (dann erholte Einheit oder locker). Nachgetragene Beinbelastung (HIIT, Joggen, Padel …) zählt für den Unterkörper mit; bei Lauf-Zielen zählt ein Lauf nur 24 h („harte Tage hart, lockere Tage locker“), beim Sportart-Ziel Teamtraining und Läufe ebenfalls 24 h (ein Spiel 48 h). Athletik-Tage belasten nur die Beine, Regenerationstage gar nicht.
2. **Wochenplan des Ziels:** Einheiten, die diese Woche laut Ziel noch fehlen (z. B. der 3. Lauf beim Marathon), bekommen Vorrang. Bei Muskel-/Kraft-/Fitness-Zielen zählen zusätzlich Muskeln unter ihrem Zielbereich in den letzten 7 Tagen. Eine Körperregion, die seit ≥ 10 Tagen nicht trainiert wurde (meist durch ausgefallene Einheiten), wird vorgezogen.
3. **Abwechslung:** Unter- und Oberkörper (bzw. Ganzkörper) haben je zwei bis drei Varianten, z. B. Unterkörper mit Kniebeuge- oder Hüft-Schwerpunkt. In der Auswahl steht nur „Unterkörper“ bzw. „Oberkörper“; die App wählt die fällige Variante selbst.
4. **Schlüsseleinheit:** Bei Gleichstand gewinnt die Kerneinheit des Ziels (HYROX-Einheit bzw. Lauf beim Marathon).
5. **Alles noch müde?** Dann empfiehlt die App eine lockere Laufeinheit (aktive Erholung) bzw. den Regenerationstag.
6. **Wettkampfwoche:** In den letzten 3 Tagen vor dem Wettkampf nur noch kurz locker laufen oder Pause.
7. **Spieltag (Sportart-Ziel):** Spieltag und Tag danach Regeneration, Tag vorher Aktivierung, zwei Tage vorher keine schweren Beine (s. 3a). Die Spieltag-Regel hat Vorrang vor dem Wochenplan.

Geprüft mit `tools/simulate.js`: alle Ziele inkl. Sportart (3 Saisonphasen, mit und ohne Spieltag) × 2–6 Trainingstage × 3 Startbedingungen über je 8 Wochen (inkl. Deload und Tapering) – alle Prüfungen bestanden.

Der Wochen-Check wird zusätzlich mit `tools/scenarios.js` geprüft: 800 Zufallsverläufe (100 pro Ziel; Tage, Dauer, Leistungsverlauf, Ausfälle, Urlaub, Zusatzsport, Gewicht, Kraftniveau, Wettkampf und Sportart zufällig), jeweils 6 Wochen mit wöchentlichem Check. Automatisch geprüft wird u. a.: kein „Leistung gesunken“ bei Fortschritt, Ermüdung wird erkannt, keine Satz-Erhöhung im Deload, Tapering, Urlaub oder bei Ermüdung, Tapering-Hinweis vor Wettkämpfen, keine Volumen-Bewertung bei Erhalt-Zielen, keine Mahnung nach Urlaub, kein Muskel 3 Wochen über der Obergrenze, keine Einheit mehr als 5 min über der Zeit, gültige Texte und Anpassungen. Dazu 13 feste Verläufe über 6 Wochen (alle Ziele; Fortschritt, Stagnation, Ermüdung, Urlaub, Ausfälle mit Zusatzsport, Wettkampf, Gewicht zu schnell/zu langsam). Jede Woche läuft der Regel-Check, seine Anpassungen fließen wie in der App in die folgenden Einheiten ein; die Ergebnisse wurden wie bei einem Claude-Check bewertet und die Regeln danach angepasst.

## 4. Anpassung (die „lernende“ Komponente)

Du trägst nur **Gewicht und Wiederholungen** ein. Daraus leitet die App ab:

- **Doppelte Progression pro Übung:** Hast du in allen Sätzen das obere Ende des
  Wiederholungsbereichs erreicht, steigt das Gewicht beim nächsten Mal
  (Langhantel +2,5 kg, Kurzhantel/Kabel +1–2 kg). Liegst du unter dem unteren Ende,
  bleibt das Gewicht gleich; passiert das zweimal in Folge, sinkt es um ~5 %.
- **Zu großer Sprung:** Hast du das Gewicht selbst um mehr als 10 % gegenüber der letzten Einheit erhöht
  und landest dabei unter dem unteren Ende (z. B. Schulterdrücken 50 → 60 kg mit 3 Wdh.), nimmt die App
  beim nächsten Mal die Mitte zwischen altem und neuem Gewicht (hier 55 kg). Kleine, regelmäßige
  Steigerungen halten die Sätze im Zielbereich – das bringt auf Dauer mehr als ein großer Sprung.
  (Regel-Idee aus dem Claude-Check, Dez. 2026.)
- **Geschätztes 1RM** (Epley-Formel) für jede Übung, das zeigt deinen Trend im Fortschritt-Tab.
- **Richtwerte in kg** für jede Hantelübung:
  1. Übung schon gemacht → Fortschreibung deiner letzten Gewichte (doppelte Progression, s. o.).
  2. Neue Übung → Hochrechnung aus deinen bisherigen Leistungen: persönlicher Kraftfaktor (Median der letzten 1RM-Schätzungen im Verhältnis zu Referenzwerten, bevorzugt gleiche Körperregion) × Referenzwert der neuen Übung.
  3. Noch keine Daten → Referenzwert × Körpergewicht × Kraftniveau (Einsteiger 0,6 / Grundlagen 0,8 / Fortgeschritten 1,0 / Stark 1,13 / Sehr stark 1,27 / Elite 1,4 – entspricht einer Kniebeuge von ca. 0,9 / 1,2 / 1,5 / 1,7 / 1,9 / 2,1 × Körpergewicht bei Männern, Frauen ca. 30 % weniger) × Geschlecht. Ist das Körperfett bekannt, zählt statt des Körpergewichts die fettfreie Masse (Referenz ≈ 15 % Körperfett, Faktor 0,8–1,1).
  Aus dem geschätzten 1RM wird das Arbeitsgewicht für die Mitte des Wdh.-Bereichs plus Wdh. in Reserve berechnet (Epley): Muskel-/Kraft-/Fitness-Ziele 2, Ausdauer-/Marathon-/HYROX-Ziele 3 Wdh. Reserve. Kraftaufbau nutzt 3–6 Wdh. → höhere Gewichte. Deload −10 %.
  In der Einheit steht dazu nur „Neu – Gewicht geschätzt, im 1. Satz prüfen“, das Gewicht selbst steht oben bei der Übung.
  4. Medizinball-Würfe → Ballgewicht ≈ 4–6 % des Körpergewichts (Slam 10 %) × Kraftfaktor, 2–12 kg. Der Ball soll so leicht sein, dass jeder Wurf maximal schnell bleibt. Ein schwererer Ball zählt nicht als Rekord.
- **Eintragen:** Ein Satz zählt, sobald Wdh. (und bei Hantelübungen das Gewicht) eingetragen sind – Abhaken ist optional.
- **Stagnation:** Bleibt das geschätzte 1RM über 3 Einheiten derselben Übung
  gleich oder sinkt, schlägt die App eine Variante vor.
- **Block-Periodisierung:** Woche 1–4 Belastung, das Volumen steigt von Woche zu Woche
  (+1 Satz bei den Hauptübungen ab Woche 3, bei den Ergänzungsübungen ab Woche 4). Der Deload kommt nicht
  automatisch in Woche 5, sondern nur, wenn die letzten 4 Wochen wirklich belastet waren: jede Woche mind. die
  Hälfte der geplanten Einheiten, die 4 Wochen zusammen mind. 75 % und im Schnitt mind. 3 Einheiten pro Woche.
  Bei 2 Einheiten pro Woche gibt es also keinen geplanten Deload (zwischen zwei Belastungen desselben Muskels
  liegen meist 3–4 Tage, da staut sich kaum Ermüdung an) – außer harte Zusatztrainings heben den Schnitt auf 3.
  Der Deload aus dem Wochen-Check bei Ermüdung gilt für alle. Gezählt wird in Einheiten: Plan-Einheit
  = Anteil der erledigten an den geplanten Sätzen (Lauf ohne Sätze = 1), nachgetragene Trainings (auch Kraft) hart 1, mittel 0,5 (ab 45 min 1),
  leicht 0; Deload-Einheiten 0. Wurde weniger trainiert (Urlaub, Krankheit, Ausfälle), war das schon Erholung –
  dann geht es normal weiter (Woche 5, 6 …), bis 4 belastete Wochen in Folge erreicht sind. Ein vorgezogener
  Deload aus dem Wochen-Check zählt ebenso als Erholung. Entschieden wird zu Beginn jeder Woche aus den
  abgeschlossenen Wochen. Spätestens nach 8 Wochen ohne Deload beginnt ein neuer Block (Übungswechsel), dann
  ohne Deload. Nach dem Deload beginnt der nächste Block. Unter Mehr → Trainingsblock steht, wie viele
  belastete Wochen schon erreicht sind.
- **Wiedereinstieg nach ≥ 10 Tagen ohne Kraft-Einheit** (nachgetragenes Krafttraining zählt als Kraft-Einheit):
  - Die ersten 2 Kraft-Einheiten haben höchstens 2 Sätze pro Übung, ca. 10 % weniger Gewicht als zuletzt und 3 Wdh.
    in Reserve. Bei geteilten Plänen empfiehlt die App dafür Ganzkörper statt Unter-/Oberkörper, damit jeder Muskel
    dosiert drankommt. Maximalkraft bleibt bei Trainierten meist etwa 3 Wochen erhalten (McMaster et al. 2013;
    Bosquet et al. 2013), die Gewöhnung an muskelschädigende Belastung lässt aber nach – der dosierte Einstieg
    begrenzt Muskelkater.
  - Ab der dritten Einheit geht es mit normalem Volumen und den Gewichten von vor der Pause weiter. Der
    Wiedereinstieg zählt nicht als Leistungsabfall und nicht als „zu leicht“.
  - Der Zähler für den geplanten Deload beginnt bei 0, ein gerade fälliger Deload entfällt: Die Pause hat schon
    entlastet. Ausnahme: Pläne mit überwiegend Läufen (z. B. Marathon) – dort lief die Belastung weiter.
  - Der Wochen-Check nennt den Wiedereinstieg als Fokus, erhöht so lange keine Sätze und löst wegen
    Ermüdungszeichen von vor der Pause keinen Deload aus.
- **Befinden heute:** Vor dem Training „Fit / Normal / Müde“. Müde → 1 Satz weniger pro Übung,
  weniger Sprünge, kein Finisher, Lauf nur locker; fit → Hauptübungen +1 Satz (nicht im Deload).
  Das ist eine einfache Form der Autoregulation per Selbsteinschätzung.
- **Finisher-Abfrage:** Vor jeder Einheit mit Kraftteil fragt die App „Finisher einbauen?“. Die Empfehlung (★) ist
  vorausgewählt und kurz begründet. Ohne Änderung gilt sie. Nicht empfohlen wird er, wenn du müde bist, nach
  harter, schon ausreichender oder zuletzt nie lockerer Ausdauer (s. Abschnitt 2), nach einer zu schweren Einheit, wenn der Muskelerhalt
  Vorrang hat, bei Zielen ohne Finisher, in Einheiten, für die der Plan keinen vorsieht (die Reize verteilen sich
  auf die anderen Tage), oder wenn die Zeit nicht reicht. „Ja“ baut ihn trotzdem ein, auch bei knapper Zeit: Dann
  fallen eher Ergänzungsübungen weg. „Nein“ lässt ihn weg. Die Antwort gilt nur für diese Einheit. Keine Frage
  gibt es bei Lauf, HYROX, Regeneration, Spielausdauer und Aktivierung vor dem Spiel.
- **Schwerste Kurzhantel (Home-Gym):** Liegt der Richtwert darüber, nimmt die App das Hantel-Maximum
  und hebt den Wdh.-Bereich an (z. B. 14–20). Auch hohe Wdh. nahe am Muskelversagen bauen Muskeln
  auf (Schoenfeld 2021).
- **Wochen-Check (Coach) ohne KI:** wertet die letzten 7–14 Tage nach festen Regeln aus:
  - Regelmäßigkeit: Einheiten gegenüber Plan. Nachgetragene Trainings (HIIT, Yoga, Padel, Teamtraining …) zählen als vollwertige Einheiten. Mehr Sätze pro Muskel gibt es grundsätzlich, wenn die Kraft-Einheiten selbst (aus dem Plan oder nachgetragenes Krafttraining) regelmäßig stattfinden – Ausnahme siehe nächster Punkt. Claude bekommt die Liste der nachgetragenen Trainings der letzten 14 Tage.
  - Sätze pro Muskel im Mittel von 2 Wochen gegen den Zielbereich aus der Trainingshäufigkeit (s. „Wochenvolumen“
    oben): unter dem Minimum → +2 Sätze/Woche bei regelmäßigem Training, über dem Maximum → −2. Sind die
    Einheiten zeitlich schon voll (geplante Dauer im Schnitt ≥ eingestellte Minuten − 3), gibt es mehr Sätze nur,
    wenn in derselben Körperregion gleichzeitig Sätze wegfallen (Umverteilung); sonst der Hinweis auf längere
    Einheiten oder einen Trainingstag mehr. Die Wochen-Änderung wird auf die Einheiten verteilt, die den Muskel
    trainieren. Wird ein Muskel 2 Wochen in Folge trainiert, liegt aber jeweils unter dem Ziel, und passen die
    Rückmeldungen (Anstrengung „passend“ oder „leicht“, nichts „zu schwer“, keine Gelenk-
    oder Muskelbeschwerden), gibt es die Erhöhung auch bei unregelmäßigem Training – dann mehr Sätze
    pro Einheit. Unter 5 Sätzen/Woche mit passenden Rückmeldungen +4 statt +2 (Dosis-Wirkung,
    Schoenfeld et al. 2017). In einer Deload-Woche oder wenn der Check einen Deload auslöst: keine Erhöhung.
  - Trainingspause: Liegen ≥ 7 Tage ohne Einheit oder nachgetragenes Training im 14-Tage-Fenster, zählt der
    Mittelwert nicht. Ist seit der Pause noch keine volle Woche vergangen, wird das Volumen gar nicht bewertet,
    sonst nur aus den letzten 7 Tagen. Keine Satz-Erhöhung, bis die Pause aus dem Fenster ist – außer die
    Leistung ist schon zurück: seit der Pause ≥ 3 Kraft-Einheiten, das geschätzte 1RM bei ≥ 2 Hauptübungen
    wieder auf dem Stand von vor der Pause und keine Einheit „zu schwer“. Dann gelten die normalen
    Erhöhungen (+2 Sätze für Muskeln unter dem Zielbereich). Bis etwa 3 Wochen Pause geht kaum
    Maximalkraft verloren (Bosquet et al. 2013); eine starre Sperre würde Fortschritt verschenken.
  - Ausgefallene Einheiten: Weniger als 2/3 der geplanten Kraft-Einheiten in 7 Tagen → keine zusätzlichen
    Sätze (das Defizit kommt von den fehlenden Einheiten; mehr Sätze verlängern nur die übrigen). Große
    Muskelgruppen, die seit ≥ 10 Tagen keinen Satz hatten, werden als Befund und Fokus genannt, und die
    Empfehlung zieht ihre Körperregion vor. Bei gleichem Wochenvolumen ist die Frequenz pro Muskel
    zweitrangig (Schoenfeld et al. 2019).
  - Lücke im Plan oder verpasstes Training: Maßstab ist die letzte Woche (7 Tage, höchstens 4 Wochen her), in der
    alle geplanten Kraft-Einheiten vollständig liefen (≥ 90 % der Sätze, ohne Deload und Wiedereinstieg). Lag ein
    Muskel, der aktuell unter dem Ziel ist, auch dort unter 50 % der unteren Zielgrenze → +2 Sätze pro Woche, auch
    wenn zuletzt Einheiten ausfielen (mehr Wochensätze, im Mittel mehr Wachstum: Schoenfeld et al. 2017). War er
    dort im Zielbereich, fehlen nur Einheiten → keine zusätzlichen Sätze. Die Sperren bei Pause, Deload und
    Ermüdung sowie die Zeitgrenze gelten weiter.
  - Krafttrend erst ab 14 Tagen und 3 Einheiten Abstand: „Kraft steigt“ vergleicht den Bestwert der letzten 2
    Einheiten mit dem besten von bis zu 3 Werten, die mindestens 14 Tage und 3 Einheiten derselben Übung
    zurückliegen. Gibt es die noch nicht, heißt ein Anstieg „vorläufig, noch kein Krafttrend“ – große Sprünge in
    wenigen Tagen entstehen meist durch andere Gewichtswahl oder mehr Ausbelastung. „Gesunken“ und „Stagniert“
    bekommen bei weniger als 14 Tagen den Zusatz „vorläufig“, zählen aber weiter für Ermüdung und Übungswechsel.
  - Kraftentwicklung: geschätztes 1RM steigt, stagniert oder sinkt – nur bei Kraftübungen. Halte-,
    Gleichgewichts-, Ausgleichs-, Rumpf- und Bandübungen (z. B. Einbeinstand, Y-T-W) bekommen kein
    geschätztes 1RM und lösen keinen „Leistung gesunken“-Befund aus (Epley gilt nur für belastete Sätze
    mit wenigen Wdh.). Gilt auch für die Trends, die Claude bekommt.
  - „Leistung gesunken“: bestes geschätztes 1RM der letzten 2 Einheiten liegt ≥ 5 % unter dem Median
    der 3 Einheiten davor (nur wenn es diese 3 Vergleichseinheiten gibt). Einheiten aus Deload-Wochen zählen
    dabei nicht – leichter trainieren ist dort gewollt. Nach dem Deload steigen die Gewichte vom letzten
    normalen Satz aus weiter, nicht vom reduzierten Deload-Gewicht. Der Median statt des Bestwerts verhindert Fehlalarme durch einen einzelnen
    starken Tag (Tagesform, Übungsreihenfolge, Satzzahl).
  - Ermüdung: Leistung bei ≥ 2 Übungen um ≥ 5 % gesunken oder mehrfach viele Sätze unter dem
    Wdh.-Ziel → 6 Tage Deload. Ist der Deload nächste Woche ohnehin fällig, wird er nicht vorgezogen (Hinweis: nicht auslassen). Direkt
    nach einem Deload (≤ 10 Tage) kein zweiter, sondern 2 Wochen je 2 Sätze weniger für die großen Muskeln und
    der Hinweis, Schlaf, Essen, Stress und Infekte zu prüfen. Im Tapering vor einem Wettkampf kein Deload.
  - Zuletzt schon angepasst: Liegt ein Muskel trotz ±2 aus einem früheren Check (≥ 5 Tage her) weiter
    außerhalb des Zielbereichs, gibt es ±4.
  - Deload-Woche im 14-Tage-Fenster: zählt nicht als Volumen-Defizit; in der Deload-Woche selbst wird das
    Volumen nicht bewertet, danach nur die letzten 7 Tage.
  - Regelmäßigkeit und „ausgefallene Einheiten“ zählen nur Kraft-Einheiten (ohne Lauf-, Regenerations- und
    Aktivierungseinheiten) gegen die geplanten Kraft-Einheiten; Pläne ganz ohne Krafteinheit (z. B. Marathon
    mit 2 Tagen) werden dabei nicht bewertet. Auch die Anstrengung aus den Wdh. kommt nur aus Kraft-Einheiten.
    „Seit 10 Tagen ohne Satz“ gibt es nur bei Aufbau-Zielen – bei Erhalt-Zielen ist seltenes Krafttraining gewollt. Fallen Kraft-Einheiten aus, heißt der Fokus
    „Kraft-Einheiten einhalten“ – nachgetragene Trainings ersetzen sie nicht. Nach einer Trainingspause gibt
    es keine Ermahnung zur Regelmäßigkeit.
  - Belastungssprung bei nachgetragenen Trainings: > 50 % mehr als in der Vorwoche (nur Nachgetragenes;
    Läufe aus dem Plan sind geplante Steigerung).
  - Wettkampf (Marathon, HYROX): ≤ 14 Tage vorher Hinweis auf Tapering, ≤ 3 Tage „nur noch locker“, bis
    14 Tage danach Regeneration und der Hinweis, ein neues Ziel zu setzen. Fokus und Zusammenfassung richten
    sich dann nach dem Wettkampf.
  - Läufe: Anzahl, langer Lauf, Anteil harter Ausdauereinheiten (Läufe und nachgetragenes Rad, Schwimmen …;
    polarisiert ≈ 80 % locker). Der Plan selbst setzt bei Ausdauer und Marathon höchstens 1 harten Lauf in
    7 Tagen (ab 4 Läufen pro Woche 2), der Rest locker oder lang.
  - Ausdauerreize (Ziele mit Finisher: Muskelaufbau & Athletik, Fitness, Abnehmen): Ziel 2 in 7 Tagen
    (Wilson et al. 2012). Gezählt werden erledigte Ausdauer-Finisher und Zone-2-Blöcke aus dem Plan sowie
    Läufe und nachgetragene Ausdauer. Beim Finisher kannst du Zeit (min) und – bei Rad, Rudern, SkiErg,
    Cardio-Gerät und Lauf – die Strecke (m) eintragen; mit der Zeit ist er automatisch abgehakt, die
    Intervall-Uhr trägt sie selbst ein. Mit eingetragener Zeit zählt der Finisher ab 10 min (Intervalle) bzw.
    20 min (Zone 2), ohne Eintrag mit der geplanten Dauer (ca. 12–30 min). Nachgetragenes braucht eine Dauer:
    „mittel“ oder „hart“ ab 20 min, „leicht“ ab 30 min. Box Jumps, Slams und Würfe stehen im
    Schnellkraft-Block und zählen nicht. Der Befund nennt, welche Einheiten gezählt wurden; der Export für
    Claude listet sie ebenfalls (die Finisher stehen sonst in keiner Minutenangabe). Weniger als 2 →
    Befund und konkreter Vorschlag: 1× Intervalle
    (z. B. 4 × 4 min) und/oder 1× 30–40 min Zone 2, je nachdem, was fehlt. Nicht in der Deload-Woche.
  - Sportart: Teamtrainings, Nordic Curls.
  - Abnehmen: Tempo 0,5–1 % pro Woche; zu schnell → ca. 200–300 kcal pro Tag mehr, zu langsam → ca. 200 kcal
    weniger oder mehr Alltagsbewegung. Liegt das Gewicht außerhalb des Ziels, wird das zum Fokus, wenn sonst
    nichts Wichtigeres ansteht. Ist das 7-Tage-Mittel nach 4 Wochen um weniger als 1 % gesunken, fehlt
    wahrscheinlich das Kaloriendefizit: ca. 300–500 kcal pro Tag, mehr Schritte, Protein 1,6–2,2 g/kg. Mehr Sätze
    gibt es deshalb nicht. Ein Tempo von ca. 0,7 % pro Woche schützte die Muskelmasse besser als ein doppelt so
    schnelles (Garthe et al. 2011). Ist das Zielgewicht erreicht, entfallen diese Hinweise.
  - Körpergewicht beim Ziel Muskelaufbau (7-Tage-Mittel, auf 4 Wochen umgerechnet): Ziel +1 bis +2 %
    (≈ 0,25–0,5 % pro Woche), bei sehr Fortgeschrittenen (Kraftniveau „Stark“ und höher) +0,5 bis +1 %
    (Iraki et al. 2019). Darunter → ca. 150–200 kcal pro Tag mehr, darüber → ca. 150–200 kcal weniger.
    Kraftaufbau: Hinweis erst bei Abnahme über 0,5 % bzw. Zunahme über 2 %.
  - Körperzusammensetzung und Ausgleich bei Beschwerden.

  Die Anpassungen fließen in jede weitere Planung ein. Optional gibt es zusätzlich einen
  KI-Wochen-Check mit Claude, der auch die Notizen nach dem Training liest:
  - **Ohne API-Key (Kopieren & Einfügen):** Coach → „Check kopieren“ legt Daten und Anleitung in die Zwischenablage. Der Text wird in einen Claude-Chat eingefügt (Claude-App oder claude.ai, z. B. am Mac). Claudes ganze Antwort wird zurück in die App eingefügt; die App liest nur den JSON-Block am Ende, prüft ihn (Muskeln, −4 bis +4 Sätze, bekannte Übungs-IDs) und übernimmt ihn wie einen Check per API.
  - **Mit API-Key (Mehr):** direkt aus der App.
  - **Weg zum reinen Regel-Check:** Claude bekommt das Ergebnis des Regel-Checks zum Vergleich, entscheidet aber zuerst unabhängig. Wo Claude bewusst abweicht, schlägt es allgemeine Regeln vor („Wenn …, dann …“). Die App merkt sich, ob Claude und Regel-Check übereinstimmen (Deload gleich, gleiche Richtung der Satz-Anpassung je Muskel), und sammelt die Regel-Ideen. Diese werden geprüft und fest in `ruleReview` eingebaut. Ziel: Wenn Claude über mehrere Wochen nicht mehr abweicht, ist der Schritt über Claude überflüssig.

## 5. Rekorde & Rückmeldung nach dem Training

- **Rekorde:** Beim Abschließen vergleicht die App jede Kraftübung mit allen früheren Einheiten – höheres geschätztes 1RM (Epley) oder schwerster Satz, bei Körpergewichtsübungen (Klimmzüge, Dips, Liegestütze …) die meisten Wdh. in einem Satz (bei Gleichstand mehr Zusatzgewicht), beim Laufen längste Strecke und schnellste Pace (ab 3 km). Rekorde gibt es nur für Kraftübungen: nicht für Ausgleich (Ausgleich-Block, Rumpf, Schulter- und Knie-Prävention, Reha, hintere Schulter, Abduktoren), Schnellkraft und Übungen mit Band. Rekorde werden gefeiert, im Verlauf markiert und im Fortschritt gelistet.
- **Belastung automatisch:** Aus den eingetragenen Wdh. – ≥ 50 % der Kraftsätze unter dem Wdh.-Ziel = zu schwer → nächste Einheit 1 Satz weniger pro Übung, kein Finisher, nächster Lauf locker; zweimal innerhalb kurzer Zeit → Deload-Charakter (−10 % Gewicht). ≥ 80 % am oberen Ende = zu leicht → Hauptübungen +1 Satz.
- **Beschwerden:** erst „Gelenk“ oder „Muskel“ wählen.
  - **Gelenk** (Knie, Schulter, Rücken, Ellbogen, Hüfte, Sprunggelenk): keine Schonung, sondern 4 Wochen lang Ausgleichsübungen für die Region (s. Abschnitt 6), bis du sie als „wieder gut“ markierst. Dauerhafte Problemzonen lassen sich im Profil auswählen; für sie gibt es den Ausgleich in jeder Einheit.
  - **Muskel** (Zerrung, also plötzliches Ziehen oder Stechen): stufenweise Rückkehr über 3 Wochen (s. Abschnitt 6a). Muskelkater kommt erst 1–2 Tage später und wird deshalb vor dem Training unter „Wie fühlst du dich heute?“ angegeben.
- **Keine Doppelungen:** Jede Übung und jede Variante kommt höchstens einmal pro Einheit vor (z. B. nicht Liegestütze und Enge Liegestütze). Die Hauptübung wird zuerst gewählt, und Supersätze bestehen immer aus zwei verschiedenen Übungen.
- **Kurze Umfrage:** „Hat es dir gefallen?“ (bei „nein“: nächstes Mal andere Varianten dieser Einheit, einzelne Übungen dauerhaft ausblendbar), „Beschwerden?“ (Gelenk → Ausgleich, s. Abschnitt 6; Muskel → Zerrung, s. Abschnitt 6a) und eine optionale Notiz (Tagebuch im Verlauf).
- Der optionale KI-Wochen-Check mit Claude bekommt Belastung, Gefallen, Beschwerden und Notizen der letzten Einheiten.

## 6. Ausgleich bei Beschwerden

Meldest du nach dem Training Beschwerden, enthält jede Einheit der nächsten 4 Wochen zusätzliche Übungen für diese Region. Sobald du sie unter Heute als „wieder gut“ markierst, endet der Ausgleich.
- **Kraft-Einheiten:** Block „Ausgleich“ mit 2 Stabilisations- bzw. Kräftigungsübungen, zusätzlich eine Mobilitätsübung im Aufwärmen und 1–2 Dehnungen im Cool-down.
- **Lauf-, HYROX- und Aktivierungseinheiten:** nur Mobilität und Dehnung.

Belastende Übungen bleiben im Plan. Es gilt das **Schmerz-Monitoring:** Beschwerden bis etwa 3–5 von 10 sind in Ordnung, wenn sie bis zum nächsten Morgen abklingen. Sonst Gewicht oder Umfang reduzieren bzw. die Übung tauschen. Fortgesetzte, dosierte Belastung war in Studien genauso wirksam wie Pausieren (Silbernagel 2007). Bei anhaltenden oder starken Schmerzen ärztlich abklären.

Diese Erklärung steht nicht in jeder Einheit, sondern unter Mehr → „Trainingseinheiten erklärt“. Der Ausgleich-Block und die Karte unter Training verlinken direkt dorthin.

**Datenlage:** Kräftigung und Stabilisation sind gut belegt. Krafttraining senkt Sportverletzungen auf unter ein Drittel, Propriozeption auf etwa die Hälfte. Dehnen allein zeigte dagegen keinen Schutz vor Verletzungen (Lauersen 2014). Dehnungen sind deshalb für die Beweglichkeit dabei, der Schwerpunkt liegt auf Stabilisation.

| Region | Datenlage | Stabilisation / Kräftigung | Mobilität / Dehnung |
|---|---|---|---|
| Sprunggelenk | gut: Gleichgewichtstraining senkt erneute Umknicktraumata um ca. 35–50 % (Schiftan 2015) | Einbeinstand mit Störung bzw. Stern-Balance; Fuß-Auswärtsdrehen gegen Band bzw. einbeiniges Wadenheben | Sprunggelenk-Mobilisation, Wadendehnung |
| Knie | gut: Hüft- plus Kniekräftigung bei vorderem Knieschmerz (Crossley 2016; Neal 2024) | Wandsitzen bzw. Spanish Squat (isometrisch); Clamshell bzw. langsamer Step-down | Beinpendel, Couch Stretch, Beinbeuger-Dehnung |
| Schulter | gut: Übungstherapie ist Mittel der Wahl; Schulterblatt-Stabilisation wirksam (Steuri 2017); Außenrotation senkt Schulterprobleme bei Werfern (Andersson 2017) | Außenrotation (Band/Kabel/Kurzhantel); Wall Slides, Schulterblatt-Liegestütze bzw. Y-T-W | Band Pull-Apart, Armkreisen, Sleeper Stretch, Brustdehnung |
| Unterer Rücken | mittel: Bewegungstherapie wirkt (Hayden 2021); Stabilisationsübungen sind gleich gut wie andere Übungen, nicht besser (Saragiotto 2016) | Bird Dog bzw. Dead Bug; Seitstütz bzw. Pallof Press | Katze-Kuh, Kindhaltung, Gesäß-Dehnung im Liegen (Figure-4, Rücken bleibt gestützt) |
| Ellbogen (Tennisarm) | mäßig: exzentrische Kräftigung der Handgelenkstrecker lindert Schmerz, kleine Effekte (Chen & Baker 2021) | Handgelenkstrecker exzentrisch bzw. isometrisch | Armkreisen, Unterarm-Dehnung |
| Hüfte / Leiste | gut: aktives Adduktorentraining bei Leistenschmerz deutlich wirksamer als passive Therapie (Hölmich 1999); Copenhagen senkt Leistenprobleme (Harøy 2019) | Adduktoren-Drücken bzw. Copenhagen; Clamshell bzw. Seitstütz | Hüftrotation 90/90, Adduktoren-Dehnung, Taube |

## 6a. Muskelbeschwerden: Zerrung und Muskelkater

**Zerrung** – nach dem Training unter „Beschwerden? → Muskel“ melden (Brust, oberer Rücken, Schultern, Bizeps, Trizeps, Oberschenkel vorne, Beinbeuger, Gesäß, Waden, Adduktoren/Leiste, Bauch):

| Zeitraum | Was die App macht |
|---|---|
| Woche 1 | Übungen, die den Muskel hauptsächlich belasten, werden ersetzt oder fallen weg. Bei Beinmuskeln keine Sprints, Sprünge und Richtungswechsel, Läufe nur locker. Keine Dehnung des Muskels, in keiner Variante (z. B. bei Gesäß weder Taube noch Figure-4, Knie zur Gegenschulter oder 90/90; bei Beinbeugern auch kein herabschauender Hund). Die App ersetzt sie durch eine Dehnung für einen anderen Bereich. Dafür direkt nach dem Aufwärmen eine sanfte Halteübung (isometrisch, 3 × 20–45 s, z. B. Fersen-Brücke für die Beinbeuger). Die Empfehlung ★ meidet die betroffene Körperregion. |
| Woche 2 | Die Übungen kommen mit −30 % Gewicht zurück und steigen danach normal. Noch keine Sprints, Sprünge und maximal exzentrischen Übungen (Nordic Curls, Reverse Nordics, negative Klimmzüge). Die Halteübung bleibt. |
| ab Woche 3 | Alles wieder normal. Die Anpassung endet mit „wieder gut“, spätestens nach 4 Wochen. |

- Ersatzübungen gelten nur für die Zeit der Zerrung; danach kommt die gewohnte Übung zurück. Einheiten mit −30 % zählen nicht als Stagnation.
- **Schmerz-Regel:** bis 4 von 10 ist in Ordnung, wenn es am nächsten Tag nicht schlimmer ist. Rehabilitation bis zur Schmerzgrenze war in einer Studie zu Zerrungen im hinteren Oberschenkel genauso wirksam wie komplett schmerzfreie (Hickey 2020).
- **Früh beginnen:** Reha-Beginn nach 2 statt 9 Tagen brachte Sportler mit Muskelverletzungen etwa 3 Wochen früher zurück, ohne mehr Rückfälle (Bayer 2017).
- **Warnzeichen:** Bluterguss, Delle im Muskel oder Schmerzen beim normalen Gehen ärztlich abklären.

**Muskelkater** – vor dem Training unter „Wie fühlst du dich heute?“ angeben. Gilt am Tag der Angabe und am Folgetag:
- Übungen für diese Muskeln: 1 Satz weniger (mindestens 2), ruhiges Ablassen (höchstens 2 s statt 3 s).
- Sprünge mit 1 Satz weniger bei Muskelkater in den Beinen, Läufe nur locker.
- Die Empfehlung ★ meidet die betroffene Körperregion.
- Muskelkater ist harmlos. Lockere Bewegung lindert ihn kurzfristig, Training ist trotzdem möglich (Cheung 2003).

## 7. Körperzusammensetzung (optional)

Zum Gewicht können **Muskelmasse (kg)** und **Körperfett (%)** eingetragen werden, z. B. von einer Körperanalyse-Waage. Solche Waagen schwanken von Tag zu Tag deutlich. Die App wertet deshalb nur Mittelwerte und Trends aus: die Messungen der letzten 10 Tage gegen die von vor 3–8 Wochen. Messungen, die älter als 3 Wochen sind, ändern den Plan nicht.


**Waage über Apple Health:** Eine Web-App kann weder Bluetooth noch Apple Health lesen. Deshalb kopiert ein Kurzbefehl („Athletik Waage“) Gewicht, Körperfett und Messdatum der neuesten Health-Messung in die Zwischenablage. Unter Fortschritt startet „Aus Health“ den Kurzbefehl, „Einfügen“ übernimmt die Werte für das Messdatum (keine Daten in der Zukunft, Gewicht 30–300 kg, Fett 3–60 %, Fett als Anteil wie 0,182 wird zu 18,2 %). Gleiche Werte werden nicht doppelt gespeichert. Muskelmasse gibt es in Apple Health nicht und bleibt Handeingabe. Die Anleitung steht in der App unter „Waage über Health einrichten“.

| Befund | Anpassung |
|---|---|
| Muskelmasse ≥ 0,5 kg gesunken | Hauptübungen +1 Satz, kein intensiver Finisher; Hinweis: Defizit verkleinern, Protein 1,6–2,2 g/kg (Morton 2018) |
| Körperfett ≥ 1 %-Punkt gestiegen ohne Muskelzuwachs (Aufbau-Ziele) | Ausdauer-Finisher dazu (auch beim Kraftaufbau), Kalorienüberschuss um ca. 200–300 kcal senken |
| Körperfett steigt beim Ziel Abnehmen | Hinweis: Defizit und Alltagsbewegung prüfen |
| Fett ↓ bei stabiler Muskelmasse | Rückmeldung „Rekomposition läuft“, keine Änderung |
| Körperfett hoch (Männer > 25 %, Frauen > 32 %) bei Aufbau-Zielen | Finisher, Aufbau ohne Überschuss (Rekomposition) |
| Körperfett niedrig (Männer < 10 %, Frauen < 18 %) beim Abnehmen | kein intensiver Finisher, nur noch langsam abnehmen |

Der Wochen-Check (Regel-Logik und optional Claude) bewertet die Werte und Trends.

## 7a. In der Einheit und auf „Heute“

- **Aufwärmsatz:** Bei Langhantel-Hauptübungen ab 40 kg steht über den Sätzen ein Aufwärmsatz: 1 × 5 mit etwa 60 % des Arbeitsgewichts (auf 2,5 kg gerundet, mindestens die 20-kg-Stange). Er zählt nicht als Trainingssatz.
- **Eigene Notiz je Übung:** Unter „Technik“ lässt sich eine Notiz speichern (z. B. Sitzhöhe, Griff). Sie steht danach bei jeder Einheit mit dieser Übung über den Sätzen und ist im Backup enthalten.
- **Wochenleiste:** „Heute“ zeigt Mo–So mit farbigen Punkten (Unterkörper, Oberkörper, Ganzkörper, Laufen, Nachgetragenes – Farben wie im Verlauf), wie viele Einheiten der Woche geschafft sind und welche aus dem Wochenplan noch fehlen, beginnend mit der Empfehlung für heute.

- **Wenig Text in der Einheit:** Bei gleichem Gewicht steht kein Hinweis. Steigt oder sinkt das Gewicht, steht die Änderung als kleines Feld neben dem Richtwert (z. B. „+2,5 kg“, „−5 %“, im Deload „−10 %“). Das Tempo steht einmal über den Kraftübungen statt bei jeder Übung; nur ein abweichendes Tempo steht bei der Übung selbst. Allgemeine Tipps und schon auf „Heute“ gezeigte Anpassungen („Berücksichtigt“) werden in der Einheit nicht wiederholt.

## 8. Datensicherung

Alle Daten liegen nur auf dem Gerät. „Backup sichern“ (unter Mehr) öffnet auf dem iPhone das Teilen-Menü, z. B. „In Dateien sichern“ → iCloud Drive; ohne Teilen-Menü wird die Datei heruntergeladen. Der API-Key ist nie im Backup. Ab 3 Einträgen erinnert „Heute“ an ein Backup, wenn das letzte 14 Tage oder länger her ist; „Später“ blendet den Hinweis für 3 Tage aus.

## Quellen

- Afonso J. et al. (2021). Strength Training versus Stretching for Improving Range of Motion: A Systematic Review and Meta-Analysis. *Healthcare*.
- Alcaraz P.E. et al. (2018). The Effectiveness of Resisted Sled Training (RST) for Sprint Performance: A Systematic Review and Meta-analysis. *Sports Medicine*.
- Andersson S.H. et al. (2017). Preventing overuse shoulder injuries among throwing athletes: a cluster-randomised controlled trial in 660 elite handball players. *Br J Sports Med*.
- Balsalobre-Fernández C., Santos-Concejero J., Grivas G.V. (2016). Effects of Strength Training on Running Economy in Highly Trained Runners: A Systematic Review With Meta-Analysis of Controlled Trials. *J Strength Cond Res*.
- Barnes K.R. et al. (2013). Effects of different uphill interval-training programs on running economy and performance. *Int J Sports Physiol Perform*.
- Bayer M.L., Magnusson S.P., Kjaer M. (2017). Early versus Delayed Rehabilitation after Acute Muscle Injury. *N Engl J Med*.
- Behm D.G. et al. (2016). Acute effects of muscle stretching on physical performance, range of motion, and injury incidence. *Appl Physiol Nutr Metab*.
- Bell L. et al. (2023). Integrating Deloading into Strength and Physique Sports Training Programmes: An International Delphi Consensus Approach. *Sports Medicine – Open*.
- Bishop D., Girard O., Mendez-Villanueva A. (2011). Repeated-Sprint Ability – Part II: Recommendations for Training. *Sports Medicine*.
- Blagrove R.C., Howatson G., Hayes P.R. (2018). Effects of Strength Training on the Physiological Determinants of Middle- and Long-Distance Running Performance: A Systematic Review. *Sports Medicine*.
- Bosquet L. et al. (2013). Effect of training cessation on muscular performance: A meta-analysis. *Scand J Med Sci Sports*.
- Buchheit M., Laursen P.B. (2013). High-Intensity Interval Training, Solutions to the Programming Puzzle. Part I & II. *Sports Medicine*.
- Chen Z., Baker N.A. (2021). Effectiveness of eccentric strengthening in the treatment of lateral elbow tendinopathy: A systematic review with meta-analysis. *J Hand Ther*.
- Cheung K., Hume P.A., Maxwell L. (2003). Delayed Onset Muscle Soreness: Treatment Strategies and Performance Factors. *Sports Medicine*.
- Coleman M. et al. (2024). Gaining more from doing less? The effects of a one-week deload period during supervised resistance training on muscular adaptations. *PeerJ*.
- Crossley K.M. et al. (2016). 2016 Patellofemoral pain consensus statement from the 4th International Patellofemoral Pain Research Retreat, Manchester. Part 2: recommended physical interventions. *Br J Sports Med*.
- Dos'Santos T. et al. (2019). Effects of a 6-Week Change of Direction Speed and Technique Modification Training Programme on Cutting Performance and Movement Quality in Male Athletes. *Sports (Basel)*.
- van Dyk N., Behan F.P., Whiteley R. (2019). Including the Nordic hamstring exercise in injury prevention programmes halves the rate of hamstring injuries: a systematic review and meta-analysis of 8459 athletes. *Br J Sports Med*.
- Fonseca R.M. et al. (2014). Changes in exercises are more effective than in loading schemes to improve muscle strength. *J Strength Cond Res*.
- Foster C. et al. (2001). A New Approach to Monitoring Exercise Training. *J Strength Cond Res*.
- Garthe I. et al. (2011). Effect of two different weight-loss rates on body composition and strength and power-related performance in elite athletes. *Int J Sport Nutr Exerc Metab*.
- Harøy J. et al. (2019). The Adductor Strengthening Programme prevents groin problems among male football players: a cluster-randomised controlled trial. *Br J Sports Med*.
- Hayden J.A. et al. (2021). Exercise therapy for chronic low back pain. *Cochrane Database Syst Rev*.
- Helgerud J. et al. (2001). Aerobic endurance training improves soccer performance. *Med Sci Sports Exerc*.
- Helgerud J. et al. (2007). Aerobic High-Intensity Intervals Improve VO₂max More Than Moderate Training. *Med Sci Sports Exerc*.
- Hewett T.E. et al. (1999). The effect of neuromuscular training on the incidence of knee injury in female athletes. *Am J Sports Med*.
- Hickey J.T. et al. (2020). Pain-Free Versus Pain-Threshold Rehabilitation Following Acute Hamstring Strain Injury: A Randomized Controlled Trial. *J Orthop Sports Phys Ther*.
- Hölmich P. et al. (1999). Effectiveness of active physical training as treatment for long-standing adductor-related groin pain in athletes: randomised trial. *Lancet*.
- van der Horst N. et al. (2015). The Preventive Effect of the Nordic Hamstring Exercise on Hamstring Injuries in Amateur Soccer Players: A Randomized Controlled Trial. *Am J Sports Med*.
- Karvonen M.J., Kentala E., Mustala O. (1957). The effects of training on heart rate; a longitudinal study. *Ann Med Exp Biol Fenn*.
- Kassiano W. et al. (2022). Does Varying Resistance Exercises Promote Superior Muscle Hypertrophy and Strength Gains? A Systematic Review. *J Strength Cond Res*.
- Lauersen J.B., Bertelsen D.M., Andersen L.B. (2014). The effectiveness of exercise interventions to prevent sports injuries: a systematic review and meta-analysis of randomised controlled trials. *Br J Sports Med*.
- Maeo S. et al. (2021). Greater Hamstrings Muscle Hypertrophy but Similar Damage Protection after Training at Long versus Short Muscle Lengths. *Med Sci Sports Exerc*.
- McGuine T.A., Keene J.S. (2006). The effect of a balance training program on the risk of ankle sprains in high school athletes. *Am J Sports Med*.
- McMaster D.T. et al. (2013). The development, retention and decay rates of strength and power in elite rugby union, rugby league and American football: a systematic review. *Sports Medicine*.
- McHugh M.P. (2003). Recent advances in the understanding of the repeated bout effect: the protective effect against muscle damage from a single bout of eccentric exercise. *Scand J Med Sci Sports*.
- Milanović Z., Sporiš G., Weston M. (2015). Effectiveness of High-Intensity Interval Training and Continuous Endurance Training for VO₂max Improvements. *Sports Medicine*.
- Morton R.W. et al. (2018). A systematic review, meta-analysis and meta-regression of the effect of protein supplementation on resistance training-induced gains in muscle mass and strength in healthy adults. *Br J Sports Med*.
- Neal B.S. et al. (2024). Best practice guide for patellofemoral pain based on synthesis of a systematic review, the patient voice and expert clinical reasoning. *Br J Sports Med*.
- Pareja-Blanco F. et al. (2014). Effect of movement velocity during resistance training on neuromuscular performance. *Int J Sports Med*.
- Pelland J. et al. (2024). The Resistance Training Dose Response: Meta-Regressions Exploring the Effects of Weekly Volume and Frequency on Muscle Hypertrophy and Strength Gain. *SportRxiv (Preprint)*.
- Refalo M.C. et al. (2023). Influence of Resistance Training Proximity-to-Failure on Skeletal Muscle Hypertrophy. *Sports Medicine*.
- Robbins D.W. et al. (2010). Agonist–antagonist paired set resistance training: a brief review. *J Strength Cond Res*.
- Rogerson D. et al. (2024). Deloading Practices in Strength and Physique Sports: A Cross-sectional Survey. *Sports Medicine – Open*.
- Rønnestad B.R. et al. (2011). In-season strength maintenance training increases well-trained soccer players' performance. *J Strength Cond Res*.
- Sáez de Villarreal E. et al. (2009). Determining variables of plyometric training for improving vertical jump height performance: a meta-analysis. *J Strength Cond Res*.
- Saragiotto B.T. et al. (2016). Motor control exercise for chronic non-specific low-back pain. *Cochrane Database Syst Rev*.
- Saunders P.U. et al. (2006). Short-term plyometric training improves running economy in highly trained middle and long distance runners. *J Strength Cond Res*.
- Schiftan G.S., Ross L.A., Hahne A.J. (2015). The effectiveness of proprioceptive training in preventing ankle sprains in sporting populations: a systematic review and meta-analysis. *J Sci Med Sport*.
- Schoenfeld B.J. et al. (2016). Longer interset rest periods enhance muscle strength and hypertrophy in resistance-trained men. *J Strength Cond Res*.
- Schoenfeld B.J. et al. (2021). Loading Recommendations for Muscle Strength, Hypertrophy, and Local Endurance: A Re-Examination of the Repetition Continuum. *Sports*.
- Schoenfeld B.J., Ogborn D., Krieger J.W. (2016). Effects of Resistance Training Frequency on Measures of Muscle Hypertrophy. *Sports Medicine*.
- Schoenfeld B.J., Ogborn D., Krieger J.W. (2017). Dose-response relationship between weekly resistance training volume and increases in muscle mass. *J Sports Sci*.
- Schoenfeld B.J., Ogborn D.I., Krieger J.W. (2015). Effect of repetition duration during resistance training on muscle hypertrophy: a systematic review and meta-analysis. *Sports Medicine*.
- Schumann M. et al. (2022). Compatibility of Concurrent Aerobic and Strength Training for Skeletal Muscle Size and Function: An Updated Systematic Review and Meta-Analysis. *Sports Medicine*.
- Seitz L.B. et al. (2014). Increases in lower-body strength transfer positively to sprint performance: a systematic review with meta-analysis. *Sports Medicine*.
- Silbernagel K.G. et al. (2007). Continued sports activity, using a pain-monitoring model, during rehabilitation in patients with Achilles tendinopathy: a randomized controlled study. *Am J Sports Med*.
- Slimani M. et al. (2016). Effects of Plyometric Training on Physical Fitness in Team Sport Athletes: A Systematic Review. *J Hum Kinet*.
- Soligard T. et al. (2008). Comprehensive warm-up programme to prevent injuries in young female footballers: cluster randomised controlled trial. *BMJ*.
- Steuri R. et al. (2017). Effectiveness of conservative interventions including exercise, manual therapy and medical management in adults with shoulder impingement: a systematic review and meta-analysis of RCTs. *Br J Sports Med*.
- Stöggl T., Sperlich B. (2014). Polarized training has greater impact on key endurance variables than threshold, high intensity, or high volume training. *Front Physiol*.
- Suchomel T.J., Nimphius S., Stone M.H. (2016). The Importance of Muscular Strength in Athletic Performance. *Sports Medicine*.
- Tanaka H., Monahan K.D., Seals D.R. (2001). Age-predicted maximal heart rate revisited. *J Am Coll Cardiol*.
- Young W.B., Dawson B., Henry G.J. (2015). Agility and Change-of-Direction Speed are Independent Skills: Implications for Training for Agility in Invasion Sports. *Int J Sports Sci Coach*.
- Zhang X. et al. (2025). Superset Versus Traditional Resistance Training Prescriptions: A Systematic Review and Meta-analysis Exploring Acute and Chronic Effects on Mechanical, Metabolic, and Perceptual Variables. *Sports Medicine*.
