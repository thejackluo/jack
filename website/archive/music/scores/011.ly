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
 title = "Mom"
 subtitle = "Solo piano"
 composer = "Jack Luo"
}
upper = {
  \clef treble \time 3/4 \key c \major
  \autoLineBreaksOff
  \tempo "Con tenerezza" 4 = 128
  % 1
  \ottava #1
  e'''2.\p
  |
  % 2
  d'''4
  e'''8
  d'''4~
  d'''8
  |
  % 3
  c'''2.
  |
  \break
  % 4
  a''4\mp
  c'''8
  b''4~
  b''8
  |
  % 5
  g''2.
  |
  % 6
  a''4
  b''8
  c'''4
  a'''8
  |
  \break
  \tempo \markup { \italic "poco rit." }
  % 7
  d'''2.\mf~
  |
  % 8
  <fis'' d'''~>8 d'''2
  dis'''8
  |
  \break
  \tempo \markup { \italic "a tempo" }
  % 9
  e'''8\p
  g'''4~
  g'''4~
  g'''8
  |
  % 10
  d'''4
  e'''16
  d'''16
  e'''16
  d'''16~
  d'''8
  c'''8
  |
  % 11
  \ottava #0
  c'''2
  g''4
  |
  \break
  % 12
  a''8
  c'''4
  g''4
  e''8
  |
  % 13
  f''4\mp
  g''4
  e''8.
  f''16
  |
  % 14
  e''2~
  e''8
  c''8
  |
  \pageBreak
  \tempo \markup { \italic "rit." }
  % 15
  c''2.~
  |
  % 16
  c''2
  c''4
  |
  \break
  \tempo "Meno mosso" 4 = 120
  % 17
  ees''2\mp
  c''4
  |
  % 18
  f''4.
  g''8
  g''4~
  |
  % 19
  g''2.
  |
  \break
  % 20
  ees''8.\mf
  c''16
  ees''4.
  c''16
  ees''16
  |
  % 21
  f''4
  c''16
  f''16
  g''4~
  g''8~
  |
  % 22
  g''2
  d'16
  g'16
  bes'16
  d''16
  |
  \break
  \tempo \markup { \italic "con forza" }
  % 23
  bes''16\f
  g''16
  d''8
  g'16
  bes'16
  d''16
  g''16
  f''16
  e''16
  f''8~
  |
  % 24
  f''4
  d''8
  fis'8
  a'8
  c''8
  |
  \break
  % 25
  d''8
  d''8
  fis''16
  d'16
  a''16
  d'16
  cis'''16
  a'16
  d'''8
  |
  \tempo \markup { \italic "dolce" }
  % 26
  <g'' d'''>4\p
  d'''8
  c'''16
  <f'' c''' f'''>16\fermata~
  <f'' c''' f'''>4
  |
  \bar "|."
}
lower = {
  \clef bass \time 3/4 \key c \major
  \autoLineBreaksOff
  % 1
  <c, c>16
  g16
  c'16
  \clef treble
  g'16
  c''16
  d''8
  c'16
  g'16
  c''16
  e''8
  |
  % 2
  \clef bass
  <c, c>16
  aes16
  d'16
  \clef treble
  aes'16
  c''16
  e''8
  d'16
  aes'16
  c''16
  f''8
  |
  % 3
  \clef bass
  <c, c>16
  g16
  c'16
  \clef treble
  g'16
  c''16
  e''8
  c'16
  g'16
  c''16
  d''8
  |
  % 4
  \clef bass
  <a,, a,>16
  e16
  a16
  \clef treble
  e'16
  a'16
  c''16
  \clef bass
  g,,16
  g16
  \clef treble
  e'16
  g'16
  a'8
  |
  % 5
  \clef bass
  <f,, f,>16
  c16
  f16
  c'16
  \clef treble
  f'16
  g'8
  f16
  c'16
  f'16
  a'8
  |
  % 6
  \clef bass
  <a,, a,>16
  e16
  a16
  \clef treble
  e'16
  a'16
  b'8
  a16
  e'16
  a'16
  c''8
  |
  % 7
  \clef bass
  g,,16
  c,16
  d,16
  d16
  g16
  c'16
  \clef treble
  d'16
  c'16
  g'16
  c''16
  d''16
  f''16
  |
  % 8
  \clef bass
  g,16
  \clef treble
  d''16
  c''16
  fis'16
  c'16
  d'16
  \clef bass
  c'16
  g16
  d16
  d,16
  c,16
  g,,16
  |
  % 9
  <c, c>16
  g16
  c'16
  \clef treble
  g'16
  c''16
  d''8
  c'16
  g'16
  c''16
  e''8
  |
  % 10
  \clef bass
  <c, c>16
  g16
  c'16
  \clef treble
  bes'16
  c''16
  e''8
  c'16
  bes'16
  c''16
  f''8
  |
  % 11
  \clef bass
  <c, c>16
  g16
  c'16
  \clef treble
  g'16
  b'16
  e''16
  g16
  c'16
  g'16
  b'16
  d''8
  |
  % 12
  \clef bass
  <a,, a,>16
  e16
  a16
  \clef treble
  e'16
  g'16
  b'8
  \clef bass
  <g, g>16
  \clef treble
  e'16
  g'16
  a'8
  |
  % 13
  \clef bass
  <f,, f,>16
  c16
  f16
  c'16
  \clef treble
  f'16
  g'8
  f16
  c'16
  f'16
  a'8
  |
  % 14
  \clef bass
  <a,, a,>16
  e16
  a16
  \clef treble
  e'16
  a'16
  b'8
  a16
  e'16
  a'8.
  |
  % 15
  \clef bass
  r16
  c,16
  d,16
  d16
  g16
  c'16
  \clef treble
  d'16
  c'16
  g'16
  c''16
  d''16
  f''16
  |
  % 16
  g''16
  ees''16
  c''16
  g'16
  c'16
  ees'16
  \clef bass
  d'16
  g16
  ees16
  ees,16
  d,16
  ees,,16
  |
  % 17
  c,16
  ees,16
  c8
  ees16
  aes16
  ees'16
  c'16
  aes16
  c8
  a,16
  |
  % 18
  e,16
  <a, f>16
  f,16
  a,16
  c16
  a16
  d,16
  g,16
  d8
  g16
  b16
  |
  % 19
  d'16
  c'16
  b16
  d16~
  d16
  b,16
  g,16
  <d g>16
  g,16
  b,16
  d16
  b16
  |
  % 20
  <ees,, c,>16
  ees,16
  c8
  ees16
  aes16
  ees'16
  d'16
  c'16
  c8
  aes,16
  |
  % 21
  ees,16
  <a, f>16
  f,16
  a,16
  c16
  a16
  <g,, d,>16
  g,16
  d8
  g16
  bes16
  |
  % 22
  \clef treble
  d'16
  bes'16
  a'16
  \clef bass
  d16~
  d16
  bes,16
  g,16
  <d bes>16
  g,16
  bes,16
  d16
  g16
  |
  % 23
  d,16
  g,16
  bes,8
  d16
  g16
  d'16
  bes16
  a16
  bes,8
  a,16
  |
  % 24
  d,16
  <a, d>16
  f,16
  a,16
  c16
  a16
  c,8
  c8
  fis16
  a16
  |
  % 25
  c'8
  d'16
  c16
  c'16
  a,16
  fis,16
  d,16
  fis,16
  a,16
  cis16
  d16
  |
  % 26
  \clef treble
  c''16
  g'16
  e'16
  c'16~
  c'8.
  bes'16~
  bes'16
  a'16
  f'16
  bes16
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
