---
title: Digital Perspectives on Corelli’s Trio Sonatas
description: A digital research and teaching platform that makes cadences, sequences and tonal areas in Corelli’s trio sonatas searchable in the score.
date: 2026-10-21
occasion: Digital Musicology Conference
location: Krakau
draft: true
---

::abstract
This presentation introduces a digital research and teaching platform developed within the
seminar “Digital Methods for the Analysis of Corelli’s Trio Sonatas” at the University of
Music Freiburg during the winter semester 2025/26. The project combines analytical approaches
with digital tools to make structural and stylistic features of Corelli’s trio sonatas
directly accessible within the musical score.

The platform renders key music-theoretical concepts – such as cadences, sequences
(“Satzmodelle”), and tonal areas – explorable within an interactive environment. These
features are based on manually created annotations. Users can search for these phenomena
across the entire corpus and visually highlight them in the score, enabling an exploratory
and practice-oriented approach to analysis.

A central aim of the project is pedagogical. It supports students working with Baroque music
and historical compositional techniques by providing a framework for targeted inquiry.
Students can further develop their own compositions by directly comparing specific musical
phenomena with corresponding passages in Corelli’s works. In addition, broader corpus-wide
statistical analyses allow these observations to be contextualized and verified. For example,
recurring patterns such as descending and ascending syncopation chains can be examined in
their contrapuntal and harmonic context. This makes it possible to understand how such
patterns work within Corelli’s compositional language and how they contribute to a larger
formal structure.

Overall, the interactive platform demonstrates how digital tools can extend traditional music
theory by making analytical structures visible and usable within the composition itself,
opening further perspectives for theoretical and musicological research on certain Baroque
repertoire.
::

---

:slide{logo}

# Digital Perspectives on Corelli’s Trio Sonatas

::notes
As a professor specializing in “New Media” at the University of Music in Freiburg, I have to
say that teaching music theory at a German university of music is a peculiar thing. Our
daily work is entirely tied to teaching in the artistic degree programs, and a full
professorship comprises 20 teaching hours per week. At the same time, however, music theory
is an academic discipline that also calls for a substantial amount of research.
::

---

## Music Theory in Freiburg

::columns{ratio="1:2"}
#left
:placeholder{label="Aerial view of the University of Music Freiburg" ratio="4:3"}

#right
- 6 professors
- 3 teaching staff
- 12 adjunct lecturers

:placeholder{label="Main building of the University of Music Freiburg" ratio="5:1"}
::

::notes
Music theory in Freiburg is well staffed: in addition to six full professorships, our team
includes numerous non-professorial teaching staff as well as a number of adjunct lecturers.
However, we do not have a dedicated center for digital music theory, and within the team I
am the only one whose main focus lies in this area.

In my teaching, this confronts me with a dilemma: how do you do justice to students who come
to class with such different backgrounds and expectations? At one end of the spectrum are
instrumentalists. Some of them would like to finish their required music theory courses as
quickly as possible. In between are the music education students, who often bring a strong
interest in the academic and theoretical subjects at our university, but are always short of
time because they have to take so many subjects at the same time. And at the other end are
the students who study music theory as their main subject and want to understand the music
down to the smallest detail. They immerse themselves deeply in a particular style, explore
it at the keyboard, and acquire the specialized contrapuntal knowledge they need to write
their own stylistic compositions.

How can a teacher meet all these needs in seminars where participants from all of these
groups sit side by side? Or, in my case: how do you teach digital skills when one
participant has no idea of the way of thinking that digital structures require and does not
even know what an operating system is, while another participant is studying music education
with computer science as her second subject?

After several years of experimenting, I have found a format that now works well for me. I
would claim that all participants are met where they stand digitally and can contribute
meaningfully to the class. In what follows, I would like to show you the approach I have
taken, using the example of the seminar “Digital Methods for Analyzing Corelli’s Trio
Sonatas” from the winter semester 2025/26, together with the purely analytical seminar
“Corelli’s Trio Sonatas”, which ran in parallel.

The added value was that I offered two seminars on the same subject at the same time, each
approaching it from a different direction. The analysis seminar focused largely on the trio
sonatas themselves, complemented by compositional exercises in Corelli’s style. The findings
and questions that emerged there, I carried over into the digital seminar. There we worked
on approaching these questions methodologically, and I then passed the results back to the
analysis seminar.

While the analysis seminar was very well attended, with ten participants, the maximum number
I could admit, the digital seminar was a small but dedicated group of students, not to say
«nerds». This allowed me to respond very individually to each student’s background. What
emerged from these two seminars is what I would now like to present to you.
::

---

## Corelli Corpus

- **1993** CCARH, S. Rasmussen: MuseData
- **2021** DCML, J. Hentschel: MuseScore
- **2025** Freiburg, W. Drescher: Kern

::notes
First, a few words about the origin of the digital Corelli scores and about the frameworks
and tools I used. For my seminars and digital projects, I try to choose a corpus that can be
handled within a single semester. For an earlier seminar on the choral songs of Felix
Mendelssohn, I spent a considerable amount of time just typesetting the scores in the first
place. For Corelli, by contrast, digital scores were already available; here, much of the
time went into the annotations instead, which I will come back to later. The most thorough
source I could find are the MuseScore files of the Digital and Cognitive Musicology Lab at
EPFL in Lausanne, created as part of the “DCML corpus initiative” and maintained by Johannes
Hentschel. They in turn go back to encodings that Steve Rasmussen created in 1993 at the
Center for Computer Assisted Research in the Humanities (CCARH) in Stanford, which are
maintained by Craig Sapp.
::

---

## Website Setup

::columns{ratio="1:2"}
#left
- Verovio
- Humdrum
- humlib

#right
:placeholder{label="Verovio Humdrum Viewer with a kern file next to the rendered score" ratio="3:2"}
::

::notes
Since I use the humlib library, also developed by Craig Sapp, together with Humdrum for my
analyses, I converted the MuseScore files to the kern format with a Bash script, making a
few small adjustments along the way: identical bass parts are merged, instrument names are
standardized, and measure numbers are added. Above all, however, the script inserts the
hand-made annotations of the modulations directly into the kern files as key designations.
::

---

## Website Setup

- Vue.js
- Nuxt

::notes
I built the website itself with the JavaScript framework Vue.js in combination with Nuxt.
This allows me to develop quickly with interactive, reusable components, and it also offers
an easy entry point for students who have not worked with it before.
::

---

## corelli.wolfgangdrescher.ch

:placeholder{label="Sonata da chiesa Op. 1 No. 1 on the website of the Corelli project" ratio="2:1"}

::notes
This brings me to the features of the website. At the heart of the joint work of both
seminars were the annotations. They are stored in the repository alongside the scores, in
three YAML files: one for cadences, one for sequences and schemata, and one for modulations.
::

---

## Annotations

```yaml
op04n01a:
    - [3/3, 4/3, doppia]
    - [6/1, 6/3, [phrygian, half]]
    - [7/3, 8/3, doppia]
    - [11/1, 11/3, half]
    - [13/1, 13/3, half]
    - [14/1, 15/1, doppia]
    - [16/3, 17/3, doppia]
op04n01b:
    - [5/1, 6/1, semplice]
    - [9/1, 10/1, composta]
    - [15/1, 17/1, doppia]
    - [29/1, 31/1, doppia]
```

::notes
Each entry refers to a position in the score by measure and beat and labels it with tags,
such as “doppia” or “chain of suspensions”. For students with programming experience, this
was a natural format. In practice, however, counting measures and beats in the score took a
lot of time. This is why a graphical interface was developed in the digital seminar, which
allows annotations to be created directly in the score.. However, clicking on a note in a
score rendered by Verovio only returns its line and spine number in the kern file, and these
would shift with every later correction to the score. The interface therefore outputs the
result as JSON, which can be downloaded or submitted as a GitHub issue with a single click,
and a script then converts the positions back into measures and beats. Thanks to this
low-threshold solution, both seminars contributed annotations. The semester was not quite
long enough, though: so far, cadences, sequences and schemata have been annotated in only 72
of the 150 movements.
::

---

## Filters

:placeholder{label="Command palette with highlights and Humdrum filters above a score" ratio="2:1"}

::notes
Every score on the website can be controlled via a command palette. Among other things, it
lets you highlight cadences, sequences and schemata, and modulations in color. In addition,
the palette offers Humdrum filters, for example to display bass scale degrees, metric
weights, or the interval structure, as well as the DCML harmony annotations.

In the analysis seminar, we spent one or two sessions on each movement type, that is,
preludio, allemanda, corrente, giga, and so on. For this purpose, the overview of movements
can be filtered by title, tempo, key, and meter, among other criteria. This makes it easy to
find all movements of the same type and compare them directly.

A chord search makes it possible to search for bass scale degrees, figured bass numbers, or
intervals. For Corelli, however, it turned out to be less useful than in an earlier project
on Mendelssohn’s choral songs. The three-part texture and, above all, the clear contrapuntal
style produce only a few striking chords in Corelli’s music.

More revealing is the minimap of modulations. For each movement, it shows at a glance which
keys Corelli touches on and how far he moves away from the home key.
::

---

## Cadenza doppia

:placeholder{label="Cadenza doppia at the beginning of the Preludio of Op. 4 No. 1" ratio="6:5"}

::notes
An example from the cadence overview: if you filter by the tag “doppia”, you get all
annotated examples of the cadenza doppia side by side. The very first cadence in the
Preludio of the Sonata da camera Op. 4 No. 1 is such a cadenza doppia. Here you can see how
Corelli distributes the clausula across different voices: the seventh scale degree in the
first violin does not resolve to the tonic in the same voice. Instead, the second violin
takes over the tonic and completes the second cantizans. These are precisely the cases that
students often overlooked while annotating. In the analysis seminar, these passages also
served as models for the students’ own stylistic compositions.
::

---

## Chains of Suspensions

:placeholder{label="A chain of suspensions in two violins, violone and organo" ratio="9:2"}

::notes
A second example concerns the sequences and schemata and shows how the annotations can
become the starting point for independent research. A student in the digital seminar decided
to take a closer look at all the chains of suspensions annotated so far and analyzed them
further with a script of her own. Above all, she wanted to find out between which two voices
each chain of suspensions takes place and whether one of these voices is the bass. This
allowed her to examine how such passages differ from those in which the chain of suspensions
unfolds between the two violins.

The website thus became a shared workspace for both seminars: students in the analysis
seminar used it for comparisons and models, while those in the digital seminar developed the
tools further and explored their own questions.

With digital platforms like this, my primary aim is not to present my students with
ready-made results, but to give them tools with which they can investigate their own
questions about the repertoire at hand. In the Corelli project, the website already offers a
number of parameters that are quite revealing in everyday teaching. However, anyone who
wants to find very specific musical phenomena quickly reaches the limits. That is why, in
closing, I would like to give a more detailed outlook on how I intend to develop such tools
further.
::

---

## Bach Chorales

:placeholder{label="Search page of the Chorale project with a query and its matches" ratio="2:1"}

::notes
A major drawback of my previous projects was that I had to rely on pre-generated patterns
for the chord search, for example. To make the figured bass searchable, I had to pre-render
the data for the entire corpus, that is, compute and store it when the website was built. As
a result, it was not possible to search for the interplay of different parameters, such as a
combination of scale degrees, melodic intervals, and harmonies. For the current semester, I
have taken on the standard repertoire of music theory par excellence: the Bach chorales.
With this project, I would like to show that this limitation of my previous projects can be
overcome.

When students write stylistic compositions of Bach chorales in class, we often feel that
Bach himself would have written a particular passage differently. My students and I then
often leaf through a printed volume of the chorales in search of concrete comparable
passages. Sometimes we find them by chance, but often we do not.

This is where a new search comes in: using queries in a custom JSON format, the 370 chorales
can now be searched in a targeted way, and the results are displayed directly in the score.
The decisive difference from my previous projects: the search no longer runs in the frontend
in JavaScript, but in a dedicated backend. This backend runs in a Docker container and
searches the kern scores directly and live in C++, with all the capabilities that humlib
already provides. This not only makes it possible to formulate much more specific queries;
thanks to C++, the results for the entire corpus are also available in a fraction of a
second.
::

---

## Query

```json
{
    "feature": "kern",
    "voices": "soprano",
    "pattern": [
        { "!kern": "r", "fermata": false },
        {
            "!mint": ["-M2", "+m2", "P1"],
            "phrase": "end",
            "duration": { "operator": "greaterThanOrEqual", "value": "4" },
            "fb": "5 3",
            "hint-14": "P8"
        }
    ],
    "hintReduceCompound": true,
    "metweightSkipUnclassified": true
}
```

::notes
For example: students often find it difficult when the cantus firmus does not end at the
fermata with the usual cantizans or tenorizans. The following query finds such passages:

This is just one of many possible queries; all functions are documented in detail, although
the website is not yet online.

These capabilities now also allow students to upload their own chorales in MusicXML format.
The website then checks them automatically, for example for parallel fifths, voice
crossings, and range violations.

In addition, a stylistic composition can be broken down into many overlapping segments of
three or four quarter notes. For each segment, one can then check whether the given
combination of outer voices occurs in Bach in this form, and which bass patterns are most
common beneath the isolated cantus firmus segment. From this, I hope to be able to say
whether a composed progression is stylistically typical of Bach or not. To what extent this
can actually be tested in this way is something I will investigate more closely over the
course of the semester.
::

---

## Summary

- **Lassus** 50
- **Corelli** 150
- **Bach** 370
- **?**

::notes
To conclude, let me briefly return to the Corelli project. I hope it gives students a modern
tool to quickly grasp Corelli’s trio sonatas and explore them on their own. With its 150
movements, the corpus also proved a good testing ground for what such a setup can achieve.

The Bach chorales, too, are a very specific and relatively small repertoire. This is both an
advantage and a disadvantage. The advantage is that many of my analyses are closely tailored
to the respective corpus, which means that questions and results take the idiom of the
repertoire very much into account. The disadvantage is obvious: the methods of analysis I
have chosen cannot simply be transferred to larger corpora, even though it would of course
be highly desirable to apply analyses developed for small areas of repertoire to a much
larger digital collection of works. I would be very happy to discuss such possibilities with
colleagues.
::

---

:slide{closing}

Thank you for your attention!

::notes
If you have questions or feedback, or a particular request about the repertoires I have
mentioned that you would like to answer with a digital analysis, please feel free to get in
touch with me by email or via GitHub.
::
