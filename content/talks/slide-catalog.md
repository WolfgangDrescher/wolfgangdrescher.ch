---
title: Folienvorlagen und Bausteine
description: Jede Vorlage und jeder Baustein, einmal in jeder Spielart.
date: 2026-12-12
occasion: Musterkatalog
location: Freiburg im Breisgau
draft: true
---

::abstract
Der Block `::abstract` steht in der Leseansicht über den Folien, unter Titel, Anlass und
Datum. Auf den Folien und im PDF erscheint er nicht.

Die Zeile `description` im Kopf der Datei ist der eine Satz für die Vortragskarte und für
Suchmaschinen.
::

---

# Folienvorlagen und Bausteine

Jede Vorlage und jeder Baustein, einmal in jeder Spielart

::notes
Die erste Folie wird zur Vorlage **title**. Anlass, Ort und Datum kommen aus dem Kopf der
Datei, der Absatz unter der Überschrift ist der Untertitel.
::

---

# Drei Vorlagen, drei Bausteine

::notes
Vorlagen: `title`, `closing` und `default`. Bausteine: `::columns`, `::image` und
`:placeholder`. Alles
andere ist gewöhnliches Markdown.
::

---

:slide{section}

# Überschriften

`:slide{section}` eröffnet einen Abschnitt.

::notes
Die Überschrift dieser Folie steht auf allen folgenden Folien in der Fusszeile, bis zum
nächsten Abschnitt. Vor dem ersten Abschnitt steht dort der Titel des Vortrags.
::

---

# Überschrift erster Ordnung

Beginnt eine Folie mit `#`, steht ihr Inhalt in der Mitte.

::notes
Die grosse Aussage. Davor steht die Abschnittsmarke `*>` in Pixeln.
::

---

## Überschrift zweiter Ordnung

Die gewöhnliche Überschrift einer Folie. Der Inhalt beginnt oben.

::notes
Dieselbe Marke, nur kleiner.
::

---

## Überschriften bis zur vierten Ordnung

Ein Absatz unter der zweiten Ordnung.

### Dritte Ordnung

Ein Absatz unter der dritten Ordnung.

#### Vierte Ordnung

Ein Absatz unter der vierten Ordnung.

::notes
`##`, `###` und `####` auf einer Folie.
::

---

# Erste Ordnung

## Zweite Ordnung

### Dritte Ordnung

#### Vierte Ordnung

Alle vier Ordnungen untereinander.

---

:slide{section}

# Listen und Text

---

## Liste ohne Reihenfolge

- Erster Punkt
- Zweiter Punkt mit **Hervorhebung**
- Dritter Punkt mit `Code` und *Betonung*
- Vierter Punkt

---

## Liste mit Reihenfolge

1. Stimmen als Spalten lesen
2. Intervalle vergleichen
3. Treffer markieren

---

## Liste mit Unterpunkten

- Melodische Muster
  - Skalenstufen
  - Intervalle
- Harmonische Muster
  - Generalbass
  - Modulationen

---

## Text: alle Auszeichnungen

Ein Absatz mit **Hervorhebung**, *Betonung*, `Code` und einem [Link](/talks).

Ein zweiter Absatz, darunter ein Zitat und ein Codeblock.

> Ein Blockzitat innerhalb einer Folie.

```
**kern  **kern
4c      4e
```

---

:slide{section}

# Bilder und Spalten

---

## Ein Bild

![Schematische Darstellung der Treffer in vier Stimmen](/talks/slide-catalog/matches.svg "Der Titel in Anführungszeichen wird zur Bildunterschrift")

::notes
Ein Markdown-Bild. Es schrumpft, bis es auf die Folie passt.
::

---

::image{src="/talks/slide-catalog/matches.svg" alt="Schematische Darstellung der Treffer in vier Stimmen" fit="cover"}
::

::notes
Der Baustein `::image` mit `fit="cover"` füllt den Platz und schneidet das Bild an.
::

---

## Zwei Spalten

::columns
#left
Links ein Absatz.

- und eine Liste
- mit zwei Punkten

#right
![Schematische Darstellung der Treffer in vier Stimmen](/talks/slide-catalog/matches.svg)
::

::notes
`::columns` mit `#left` und `#right`. Jede Spalte nimmt beliebigen Inhalt auf.
::

---

## Zwei Spalten im Verhältnis 1:2

::columns{ratio="1:2"}
#left
### Links

Die schmale Spalte.

#right
### Rechts

Die breite Spalte, mit Überschriften dritter Ordnung über beiden.
::

---

## Eigenschaften als YAML

::columns
---
ratio: 2:1
---
#left
Die Eigenschaften eines Bausteins dürfen auch zwischen zwei Zeilen `---` stehen, direkt
unter seinem Namen.

#right
Das ist dasselbe wie `::columns{ratio="2:1"}`.
::

---

## Platzhalter

:placeholder{label="Ein Bild, das noch fehlt" ratio="21:9"}

::notes
`:placeholder` hält den Platz für ein Bild frei. `ratio` ist das Seitenverhältnis, ohne
Angabe 16:9.
::

---

:slide{section}

# Ausrichtung und Farben

---

:slide{top}

# Oben

`:slide{top}` setzt den Inhalt nach oben, auch unter einer Überschrift erster Ordnung.

---

:slide{middle}

## In der Mitte

`:slide{middle}` setzt den Inhalt in die Mitte.

---

:slide{bottom}

## Unten

`:slide{bottom}` setzt den Inhalt nach unten.

---

:slide{center}

# Zentriert

`:slide{center}` zentriert den Text, `:slide{right}` setzt ihn nach rechts.

---

:slide{right bottom}

## Rechts unten

Beide Richtungen lassen sich verbinden: `:slide{right bottom}`.

---

:slide{dark}

## Dunkle Folie

`:slide{dark}` kehrt die Farben um.

- Listen
- und **Hervorhebungen** passen sich an

---

:slide{frayed}

# Ausgefranste Ecke

`:slide{frayed}` setzt die ausgefransten Pixel des Vorschaubilds oben rechts auf die Folie.

---

:slide{frayed dark}

## Ausgefranst und dunkel

Die Ecke passt sich der dunklen Folie an. Titel- und Schlussfolie haben sie immer.

---

:slide{background="/talks/slide-catalog/background.svg"}

# Bild im Hintergrund

`:slide{background="…"}` legt ein Bild hinter die Folie.

---

:slide{dark background="/talks/slide-catalog/background.svg"}

# Dunkel, mit Bild im Hintergrund

---

:slide{section}

# Notizen und Privates

---

## Begleittext

Auf der Folie steht wenig.

::notes
Der Block `::notes` steht in der Leseansicht neben der Folie, nicht auf ihr.

- Auch Listen
- sind möglich
::

---

## Ein Teil der Folie nur im Vortrag

Dieser Absatz ist öffentlich.

::private
Dieser Absatz steht im Block `::private` und erscheint nur im Vortrag.
::

---

::private
## Eine ganze Folie nur im Vortrag

Diese Folie gibt es öffentlich nicht.

:::notes
Auch ihr Begleittext bleibt privat.
:::
::

---

## Private Notiz

Die Folie ist öffentlich, die Notiz nicht.

::notes
Öffentlicher Begleittext.
::

::private
:::notes
Private Notiz: `::notes` innerhalb von `::private`.
:::
::

---

:slide{title logo}

# Eine Titelfolie mitten im Vortrag

Mit `:slide{title logo}` steht oben rechts das Logo der Hochschule

---

:slide{closing}

Die Vorlage **closing** wird von Hand gewählt. Ohne eigene Überschrift steht `</talk>` darüber, unten die Adresse des Vortrags.
