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
 title = "TBC"
 subtitle = "Solo piano"
 composer = "Jack Luo"
}
upper = {
  \clef treble \numericTimeSignature \key d \minor
  \autoLineBreaksOff
  \tempo "Allegro leggero" 4 = 130
  % 1
  \time 4/4
  r4
  c''8-.\mp
  r8
  r8
  b'8-.
  r4
  |
  % 2
  r4
  c''8-.
  r8
  r8
  b'8-.
  r4
  |
  % 3
  r4
  c''8-.
  r8
  r8
  bes'8-.
  r4
  |
  % 4
  r4
  d''8-.
  r8
  r8
  c''8-.
  r4
  |
  \break
  % 5
  \tempo \markup { \italic "con brio" }
  r4
  c''8--\mf
  r8
  r8
  b'8
  a'8
  f'8
  |
  % 6
  r4
  b'4
  a'8
  g'8
  r8
  e'8
  |
  % 7
  r4
  <f' c''>8
  r8
  r8
  bes'8
  a'8
  f'8
  |
  \break
  % 8
  r4
  <e' a'>8\mp
  r16
  g'16
  e'4
  cis'8
  r8
  |
  % 9
  \tempo \markup { \italic "poco marcato" }
  r4
  <f' c''>8--\mf
  r8
  r8
  b'8
  a'8
  c''8
  |
  % 10
  r4
  <e' e''>4
  d''8
  c''8
  r8
  g'8
  |
  \break
  % 11
  r4
  <a' f''>8
  r8
  r8
  e''8
  d''8
  a'8
  |
  % 12
  r4
  <g' e''>4
  d''8
  bes'8
  r8
  g'8
  |
  % 13
  r4
  <g' d''>8--\mp
  r8
  r8
  c''8
  bes'8
  g'8
  |
  \break
  % 14
  r4
  <a' e''>4
  d''8
  c''8
  r8
  a'8
  |
  % 15
  r4
  <bes' g''>8
  r8
  r8
  f''8
  e''8
  d''8
  |
  % 16
  \tempo \markup { \italic "rit." }
  r4
  <a' e''>4\p
  r8
  cis''4
  r8
  |
  \pageBreak
  % 17
  \tempo \markup { \italic "dolce, legato" }
  f'16\p
  a'16
  c''16
  e''16
  f''4
  e''8
  c''8
  r8
  a'8
  |
  % 18
  g'16
  c''16
  e''16
  g''16
  e''8.
  d''16
  c''8
  g'8
  r4
  |
  \break
  % 19
  e'16\mp
  g'16
  a'16
  c''16
  e''4
  c''8
  a'8
  r8
  g'8
  |
  % 20
  f'16
  a'16
  c''16
  e''16
  d''8.
  c''16
  a'8
  f'8
  r4
  |
  % 21
  \tempo \markup { \italic "cresc." }
  d'16\mf
  g'16
  bes'16
  d''16
  f''4
  d''8
  bes'8
  r8
  g'8
  |
  \break
  % 22
  ees'16
  g'16
  bes'16
  d''16
  g''8.
  f''16
  ees''8
  d''8
  r4
  |
  % 23
  f'16\f
  a'16
  c''16
  f''16
  a''4
  g''8
  f''8
  r8
  e''8
  |
  % 24
  e''8
  cis''8
  a'8
  g'8
  e'16
  cis'16
  a16
  e16
  r4
  |
  \break
  % 25
  \tempo \markup { \italic "a tempo" }
  r4
  <c'' f'' c'''>8-.\f
  r8
  r8
  <b' b''>8-.
  r4
  |
  % 26
  r4
  <c'' c'''>8-.
  r8
  r8
  <g' g''>8-.
  r8
  e''8
  |
  % 27
  r4
  <a' f'' c'''>8\arpeggio-.\mf
  r8
  r8
  <bes' bes''>8-.
  r4
  |
  % 28
  r4
  <bes' d'' d'''>8\arpeggio-.
  r8
  r8
  <c'' c'''>8-.
  r8
  g''8
  |
  \break
  % 29
  \tempo \markup { \italic "dim." }
  r4
  <g' d''>8-.\mp
  r8
  r8
  bes'8-.
  r8
  g'8
  |
  % 30
  r4
  c''8-.
  r8
  r8
  cis''8-.
  r8
  a'8
  |
  % 31
  \tempo \markup { \italic "rit." }
  r4
  c''4\p
  r8
  b'4
  r8
  |
  % 32
  r4
  <e' f' a'>4.\pp
  d''4.\fermata
  |
  \bar "|."
}
lower = {
  \clef bass \numericTimeSignature \key d \minor
  \autoLineBreaksOff
  % 1
  \time 4/4
  d16_\markup { \italic "leggiero" }
  a16
  e'16
  f'16
  r2
  r4
  |
  % 2
  d16
  a16
  e'16
  f'16
  r2
  r4
  |
  % 3
  bes,16
  f16
  a16
  d'16
  r2
  r4
  |
  % 4
  ees,16
  ees16
  g16
  g16
  r2
  r4
  |
  % 5
  d16_\markup { \italic "poco ped." }
  a16
  e'16
  f'16
  r2
  r4
  |
  % 6
  c16
  g16
  d'16
  e'16
  r2
  r4
  |
  % 7
  bes,16
  f16
  a16
  d'16
  r2
  r4
  |
  % 8
  a,16
  e16
  bes16
  cis'16
  r2
  r4
  |
  % 9
  d16
  a16
  e'16
  f'16
  r4
  a8
  e'8
  r4
  |
  % 10
  c16
  g16
  c'16
  e'16
  r4
  g8
  c'8
  r4
  |
  % 11
  bes,16
  f16
  d'16
  f'16
  r4
  f8
  d'8
  r4
  |
  % 12
  g,16
  d16
  g16
  bes16
  r4
  d8
  g8
  r4
  |
  % 13
  ees,16
  bes,16
  g16
  d'16
  r4
  bes,8
  g8
  r4
  |
  % 14
  f,16
  c16
  a16
  e'16
  r4
  c8
  a8
  r4
  |
  % 15
  g,16
  d16
  bes16
  f'16
  r4
  d8
  bes8
  r4
  |
  % 16
  a,16
  e16
  bes16
  cis'16
  r2
  r4
  |
  % 17
  bes,8
  f8
  d'4
  r8
  a4
  r8
  |
  % 18
  c8
  g8
  e'4
  r8
  c'4
  r8
  |
  % 19
  a,8
  e8
  c'4
  r8
  g4
  r8
  |
  % 20
  d8
  a8
  f'4
  r8
  c'4
  r8
  |
  % 21
  g,8
  d8
  bes4
  r8
  f4
  r8
  |
  % 22
  ees,8
  bes,8
  g4
  r8
  d4
  r8
  |
  % 23
  f,8
  c8
  a4
  r8
  f4
  r8
  |
  % 24
  a,8
  e8
  cis'4
  r8
  bes4
  r8
  |
  % 25
  d16
  a16
  e'16
  f'16
  r2
  r4
  |
  % 26
  c16
  g16
  d'16
  e'16
  r2
  r4
  |
  % 27
  bes,16
  f16
  a16
  d'16
  r2
  r4
  |
  % 28
  ees,16
  bes,16
  g16
  d'16
  r2
  r4
  |
  % 29
  g,16
  d16
  bes16
  d'16
  r2
  r4
  |
  % 30
  a,16
  e16
  bes16
  cis'16
  r2
  r4
  |
  % 31
  d16
  a16
  e'16
  f'16
  r2
  r4
  |
  % 32
  d,16
  a,16
  d16
  a16
  r2
  r4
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
