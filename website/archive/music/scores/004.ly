\version "2.24.3"
#(ly:set-option 'point-and-click #f)
#(set-global-staff-size 17.8)
\paper {
 #(set-paper-size "a4")
 indent = 0
 short-indent = 0
 left-margin = 15\mm
 right-margin = 15\mm
 top-margin = 12\mm
 bottom-margin = 16\mm
 print-page-number = ##t
 print-first-page-number = ##f
 ragged-last-bottom = ##f
 system-system-spacing.basic-distance = #20
 system-system-spacing.minimum-distance = #17
 system-system-spacing.padding = #3
 score-system-spacing.padding = #3
 markup-system-spacing.padding = #4
 tagline = ##f
 oddHeaderMarkup = \markup \unless \on-first-page \fill-line { \small \fromproperty #'header:title \small "JACK LUO" }
 evenHeaderMarkup = \oddHeaderMarkup
 oddFooterMarkup = \markup \fill-line { \small "jack-luo.com" \small \fromproperty #'page:page-number-string }
 evenFooterMarkup = \oddFooterMarkup
}
\header {
 title = "Dread and Ghost"
 subtitle = "Solo piano"
 composer = "Jack Luo"
}
upper = {
  \clef treble \numericTimeSignature \key g \minor
  \autoLineBreaksOff
  \tempo "Andante, rubato" 4 = 56
  \override TupletBracket.bracket-visibility = ##f
  % 1
  \time 4/4
  \tuplet 3/2 {
  d''8[\p
  bes'8
  d'8]
  }
  \tuplet 3/2 {
  d''8[
  bes'8
  d'8]
  }
  \tuplet 3/2 {
  d''8[
  bes'8
  d'8]
  }
  \tuplet 3/2 {
  d''8[
  bes'8
  d'8]
  }
  |
  % 2
  \tuplet 3/2 {
  d''8[
  bes'8
  d'8]
  }
  \once \omit TupletNumber
  \tuplet 3/2 {
  d''8[
  bes'8
  d'8]
  }
  \once \omit TupletNumber
  \tuplet 3/2 {
  d''8[
  bes'8
  ees'8]
  }
  \once \omit TupletNumber
  \tuplet 3/2 {
  d''8[
  c''8
  ees'8]
  }
  |
  \break
  % 3
  \time 5/4
  \tuplet 3/2 {
  d''8[\mp
  bes'8
  d'8]
  }
  \once \omit TupletNumber
  \tuplet 3/2 {
  d''8[
  bes'8
  d'8]
  }
  \once \omit TupletNumber
  \tuplet 3/2 {
  d''8[
  bes'8
  d'8]
  }
  \once \omit TupletNumber
  \tuplet 3/2 {
  d''8[
  bes'8
  d'8]
  }
  \once \omit TupletNumber
  \tuplet 3/2 {
  d''8[
  bes'8
  d'8]
  }
  |
  % 4
  \time 4/4
  \tempo \markup { \italic "rit." }
  \tuplet 3/2 {
  d''8[\p
  bes'8
  d'8]
  }
  \once \omit TupletNumber
  \tuplet 3/2 {
  d''8[
  bes'8
  c'8]
  }
  \once \omit TupletNumber
  \tuplet 3/2 {
  d''8[
  c''8
  c'8]
  }
  \once \omit TupletNumber
  \tuplet 3/2 {
  d''8[
  a'8
  c'8]
  }
  |
  \break
  % 5
  \tuplet 3/2 {
  d''8[
  bes'8
  d'8]
  }
  \once \omit TupletNumber
  \tuplet 3/2 {
  d''8[
  bes'8
  d'8]
  }
  \once \omit TupletNumber
  \tuplet 3/2 {
  d''8[
  a'8
  d'8]
  }
  \once \omit TupletNumber
  \tuplet 3/2 {
  d''8[
  a'8
  d'8]
  }
  |
  % 6
  \tempo \markup { \italic "più mosso" }
  \tuplet 3/2 {
  d''8[\mf
  bes'8
  d'8]
  }
  \once \omit TupletNumber
  \tuplet 3/2 {
  d''8[
  bes'8
  d'8]
  }
  \once \omit TupletNumber
  \tuplet 3/2 {
  d''8[
  bes'8
  d'8]
  }
  \once \omit TupletNumber
  \tuplet 3/2 {
  d''8[
  bes'8
  d'8]
  }
  |
  % 7
  \tuplet 3/2 {
  d''8[
  bes'8
  ees'8]
  }
  \once \omit TupletNumber
  \tuplet 3/2 {
  d''8[
  bes'8
  ees'8]
  }
  \once \omit TupletNumber
  \tuplet 3/2 {
  d''8[
  c''8
  ees'8]
  }
  \once \omit TupletNumber
  \tuplet 3/2 {
  d''8[
  c''8
  ees'8]
  }
  |
  \break
  % 8
  \tuplet 3/2 {
  d''8[\mp
  bes'8
  d'8]
  }
  \once \omit TupletNumber
  \tuplet 3/2 {
  d''8[
  bes'8
  d'8]
  }
  \once \omit TupletNumber
  \tuplet 3/2 {
  d''8[
  bes'8
  d'8]
  }
  \once \omit TupletNumber
  \tuplet 3/2 {
  d''8[
  bes'8
  d'8]
  }
  |
  % 9
  \time 5/4
  \tempo \markup { \italic "espressivo" }
  \tuplet 3/2 {
  c''8[\f
  a'8
  ees'8]
  }
  \once \omit TupletNumber
  \tuplet 3/2 {
  c''8[
  a'8
  ees'8]
  }
  \once \omit TupletNumber
  \tuplet 3/2 {
  d''8[
  c''8
  a'8]
  }
  \once \omit TupletNumber
  \tuplet 3/2 {
  d''8[
  c''8
  d''8]
  }
  \once \omit TupletNumber
  \tuplet 3/2 {
  ees''8[
  d''8
  d''8]
  }
  |
  \break
  % 10
  \tuplet 3/2 {
  c''8[
  a'8
  ees'8]
  }
  \once \omit TupletNumber
  \tuplet 3/2 {
  c''8[
  a'8
  ees'8]
  }
  \once \omit TupletNumber
  \tuplet 3/2 {
  c''8[
  ees'8
  d''8]
  }
  \once \omit TupletNumber
  \tuplet 3/2 {
  c''8[
  d'8
  d''8]
  }
  \once \omit TupletNumber
  \tuplet 3/2 {
  c''8[
  d'8
  d''8]
  }
  |
  % 11
  \time 4/4
  \tempo \markup { \italic "stringendo" }
  \tuplet 3/2 {
  d''8[\mp
  g'8
  ees'8]
  }
  \once \omit TupletNumber
  \tuplet 3/2 {
  d''8[
  g'8
  ees'8]
  }
  \once \omit TupletNumber
  \tuplet 3/2 {
  d''8[
  g'8
  ees'8]
  }
  \once \omit TupletNumber
  \tuplet 3/2 {
  d''8[
  g'8
  ees'8]
  }
  |
  \pageBreak
  % 12
  \time 5/4
  \tuplet 3/2 {
  d''8[\mf
  g'8
  ees'8]
  }
  \once \omit TupletNumber
  \tuplet 3/2 {
  d''8[
  g'8
  ees'8]
  }
  \once \omit TupletNumber
  \tuplet 3/2 {
  d''8[
  g'8
  ees'8]
  }
  \once \omit TupletNumber
  \tuplet 3/2 {
  d''8[
  g'8
  ees'8]
  }
  \once \omit TupletNumber
  \tuplet 3/2 {
  d''8[
  g'8
  ees'8]
  }
  |
  % 13
  \time 6/4
  \tempo \markup { \italic "agitato" }
  \tuplet 3/2 {
  d''8[\f
  bes'8
  d'8]
  }
  \tuplet 3/2 {
  d''8[
  bes'8
  d'16
  bes'16]
  }
  d''16[
  bes'16
  d'16
  d''16]
  \tuplet 3/2 {
  bes'8[
  d'8
  d''8]
  }
  \tuplet 3/2 {
  bes'8[
  d'8
  d''8]
  }
  bes'8[
  d'8]
  |
  \break
  % 14
  \time 7/4
  \tuplet 3/2 {
  d''8[
  bes'8
  ees'8]
  }
  \once \omit TupletNumber
  \tuplet 3/2 {
  d''8[
  bes'8
  ees'8]
  }
  \once \omit TupletNumber
  \tuplet 3/2 {
  d''8[
  bes'8
  ees'8]
  }
  \once \omit TupletNumber
  \tuplet 3/2 {
  d''8[
  bes'8
  ees'8]
  }
  \once \omit TupletNumber
  \tuplet 3/2 {
  d''8[
  bes'8
  ees'8]
  }
  \once \omit TupletNumber
  \tuplet 3/2 {
  d''8[
  bes'8
  e'8]
  }
  \once \omit TupletNumber
  \tuplet 3/2 {
  d''8[
  bes'8
  e'8]
  }
  |
  % 15
  \time 4/4
  \tempo \markup { \italic "con moto" }
  \tuplet 3/2 {
  d''8[\mf
  a'8
  d'8]
  }
  \tuplet 3/2 {
  d''8[
  a'8
  d'8]
  }
  \tuplet 3/2 {
  e''8[
  c''8
  e'8]
  }
  \tuplet 3/2 {
  f''8[
  c''8
  f'8]
  }
  |
  \break
  % 16
  \tempo \markup { \italic "accel." }
  \tuplet 3/2 {
  f''8[
  d''8
  f'8]
  }
  \once \omit TupletNumber
  \tuplet 3/2 {
  e''8[
  c''8
  f'8]
  }
  \once \omit TupletNumber
  \tuplet 3/2 {
  d''8[
  bes'8
  f'8]
  }
  \once \omit TupletNumber
  \tuplet 3/2 {
  c''8[
  a'8
  f'8]
  }
  |
  % 17
  \tuplet 3/2 {
  d''8[\f
  bes'8
  ees'8]
  }
  \once \omit TupletNumber
  \tuplet 3/2 {
  d''8[
  bes'8
  ees'8]
  }
  \once \omit TupletNumber
  \tuplet 3/2 {
  ees''8[
  c''8
  ees'8]
  }
  \once \omit TupletNumber
  \tuplet 3/2 {
  f''8[
  c''8
  ees'8]
  }
  |
  % 18
  \tuplet 3/2 {
  e''8[
  c''8
  e'8]
  }
  \once \omit TupletNumber
  \tuplet 3/2 {
  d''8[
  c''8
  e'8]
  }
  \once \omit TupletNumber
  \tuplet 3/2 {
  cis''8[
  a'8
  e'8]
  }
  \once \omit TupletNumber
  \tuplet 3/2 {
  cis''8[
  a'8
  g'8]
  }
  |
  \break
  % 19
  \tuplet 3/2 {
  d''8[\ff
  bes'8
  d'8]
  }
  \once \omit TupletNumber
  \tuplet 3/2 {
  f''8[
  d''8
  f'8]
  }
  \once \omit TupletNumber
  \tuplet 3/2 {
  g''8[
  d''8
  bes'8]
  }
  \once \omit TupletNumber
  \tuplet 3/2 {
  a''8[
  f''8
  c''8]
  }
  |
  % 20
  \tempo \markup { \italic "sempre più mosso" }
  \tuplet 3/2 {
  bes''8[
  g''8
  d''8]
  }
  \once \omit TupletNumber
  \tuplet 3/2 {
  a''8[
  f''8
  c''8]
  }
  \once \omit TupletNumber
  \tuplet 3/2 {
  g''8[
  ees''8
  bes'8]
  }
  \once \omit TupletNumber
  \tuplet 3/2 {
  f''8[
  d''8
  bes'8]
  }
  |
  \break
  % 21
  \tuplet 3/2 {
  ees''8[\mf
  c''8
  g'8]
  }
  \once \omit TupletNumber
  \tuplet 3/2 {
  d''8[
  bes'8
  g'8]
  }
  \once \omit TupletNumber
  \tuplet 3/2 {
  c''8[
  a'8
  fis'8]
  }
  \once \omit TupletNumber
  \tuplet 3/2 {
  a'8[
  fis'8
  d'8]
  }
  |
  % 22
  \time 3/4
  \tempo \markup { \italic "rall." }
  \tuplet 3/2 {
  d''8[\mp
  bes'8
  d'8]
  }
  \once \omit TupletNumber
  \tuplet 3/2 {
  d''8[
  bes'8
  d'8]
  }
  \once \omit TupletNumber
  \tuplet 3/2 {
  g'8[
  d'8
  bes8]
  }
  |
  % 23
  \time 4/4
  \tempo \markup { \italic "lasciar vibrare" }
  <g d' a' bes' d''>1\arpeggio\fermata\p
  |
  \bar "|."
}
lower = {
  \clef bass \numericTimeSignature \key g \minor
  \autoLineBreaksOff
  \override TupletBracket.bracket-visibility = ##f
  % 1
  \time 4/4
  d2_\markup { \italic "Ped. simile" }
  a2
  |
  % 2
  ees2
  bes2
  |
  % 3
  \time 5/4
  d2.~
  \tuplet 3/2 {
  d4
  a8~
  }
  a4
  |
  % 4
  \time 4/4
  c2
  g2
  |
  % 5
  d2.
  a4
  |
  % 6
  <g,, g,>2
  <d, d>2
  |
  % 7
  <aes,, aes,>2
  <ees, ees>2
  |
  % 8
  <g,, g,>1
  |
  % 9
  \time 5/4
  <a,, a,>1~
  \tuplet 3/2 {
  <a,, a,>4
  <b,, b,>8~
  }
  |
  % 10
  <b,, b,>1~
  \tuplet 3/2 {
  <b,, b,>4
  <c, c>8~
  }
  |
  % 11
  \time 4/4
  <c, c>1
  |
  % 12
  \time 5/4
  <f,, f,>1
  <a,, a,>4
  |
  % 13
  \time 6/4
  <g,, g,>4
  <d, d>4
  <g,, g,>8
  <a,, a,>8~
  \tuplet 3/2 {
  <a,, a,>8
  <bes,, bes,>4~
  }
  \tuplet 3/2 {
  <bes,, bes,>8
  <g,, g,>4~
  }
  <g,, g,>4
  |
  % 14
  \time 7/4
  <a,, a,>2
  e,4
  a,4
  b,4
  cis2
  |
  % 15
  \time 4/4
  <d, d>1
  |
  % 16
  <bes,, bes,>1
  |
  % 17
  <aes,, aes,>1
  |
  % 18
  <a,, a,>1
  |
  % 19
  <d, d>1
  |
  % 20
  <ees, ees>1
  |
  % 21
  <d, d>1
  |
  % 22
  \time 3/4
  <g,, g,>2.
  |
  % 23
  \time 4/4
  <g,, g,>1
  |
  \bar "|."
}
\score {
 \new PianoStaff <<
   \new Staff = "up" { \upper }
   \new Staff = "low" { \lower }
 >>
 \layout {
  ragged-right = ##f
  ragged-last = ##f
  \context { \PianoStaff \override StaffGrouper.staff-staff-spacing.basic-distance = #12 }
  \context { \Score \override SpacingSpanner.uniform-stretching = ##t }
 }
}
