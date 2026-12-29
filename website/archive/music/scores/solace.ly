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
 title = "Solace"
 subtitle = "Solo piano  ·  Approximate transcription"
 composer = "Jack Luo"
}
upper = {
  \clef treble \numericTimeSignature \time 4/4 \key bes \minor
  \autoLineBreaksOff
  \tempo "Andante" 4 = 72
  % 1
  des''4\p
  bes'8
  f''4
  <bes' des''>8
  ees''4
  |
  % 2
  <ees' aes'>4
  des''8
  <bes' des''>8
  ees'16
  bes'8.
  aes'8
  <f' c''>8
  |
  \break
  % 3
  <bes' des''>4\mp
  ges'8
  ees'8
  bes'4
  aes'4
  |
  % 4
  <ees' ees''>8
  aes'4
  f'8
  <des'' f''>4
  c''4
  |
  \break
  % 5
  \tempo \markup { \italic "cantabile" }
  d'8\mf
  bes'8
  bes'4
  f'4
  aes'8
  c''8
  |
  % 6
  des''4
  ges'4
  c''4
  f'4
  |
  \break
  % 7
  r8
  e'4\mp
  <c'' g''>8
  bes'8
  ees'8
  des'4
  |
  % 8
  \tempo \markup { \italic "con moto" }
  r16
  bes'8\mf
  aes'16
  bes'4
  <ees' ges'>8
  ees''8
  ges'16
  des''16
  c''8
  |
  \break
  % 9
  <ees' des''>8.
  ees''16
  des''16
  aes'16
  f''8
  ges'16
  ees''16
  c''16
  des''16~
  des''8
  c''8
  |
  % 10
  <c' d' f'>8.\f
  d''16~
  d''4.
  bes'8
  aes'4
  |
  \pageBreak
  % 11
  \tempo \markup { \italic "legato" }
  bes'8.\mf
  bes'16
  ges'8
  ees''8
  <des'' ges''>8.
  <des'' ges''>16~
  <des'' ges''>8
  c''8
  |
  % 12
  f''16
  bes'8
  des''16~
  des''8
  r8
  aes'16
  des'8
  des''16~
  des''4
  |
  \break
  % 13
  \tempo \markup { \italic "dolce" }
  <ges' ees''>8\mp
  ees'4
  f''8
  des''4
  bes''8
  c''8
  |
  % 14
  <aes' bes'>16
  ees''16
  aes'8~
  aes'16
  c''16
  f''16
  ees''16
  <a' des''>4
  c''4
  |
  \break
  % 15
  c''16
  <d' bes'>8.~
  <d' bes'>16
  bes'8.~
  bes'16
  des'8.~
  des'4
  |
  % 16
  \tempo \markup { \italic "con energia" }
  r16
  c''8.\mf
  ges'8
  bes'8
  ees''16
  des''16
  c''8
  <ees' c''>16
  des''8
  ees''16
  |
  \break
  % 17
  f''16\f
  ees''16
  des''4
  c''16
  des''16
  ees'16
  c''16
  bes'16
  c''16~
  c''16
  des'16
  c''8
  |
  % 18
  <des' des''>16
  c''16
  bes'8
  ges'8
  bes'16
  des''16~
  des''16
  des''16
  c''16
  des''16
  ees'16
  ees''8.
  |
  \break
  % 19
  \tempo \markup { \italic "dim." }
  f''16\mp
  ees''16
  des''16
  ges''16
  f''16
  ees''8
  des''16
  c''8
  ees'16
  a'16~
  a'16
  ees'8.
  |
  % 20
  \tempo \markup { \italic "lasciar vibrare" }
  r8.
  bes'16\pp~
  bes'8
  <f' bes'>4\fermata~
  <f' bes'>4~
  <f' bes'>8
  |
  \bar "|."
}
lower = {
  \clef bass \numericTimeSignature \time 4/4 \key bes \minor
  \autoLineBreaksOff
  % 1
  <bes, bes>8_\markup { \italic "Ped. simile" }
  f'8~
  f'16
  bes8.~
  bes16
  <bes f'>8.~
  <bes f'>8
  ees16
  bes16
  |
  % 2
  ees8
  bes8
  des'4
  r8.
  ees16
  g4
  |
  % 3
  <ges, ges>8
  aes8
  des'2
  r4
  |
  % 4
  <aes, ges>8
  aes8
  ees'4
  r2
  |
  % 5
  <bes, f bes>4~
  <bes, f bes>16
  bes8.~
  bes4
  r4
  |
  % 6
  ges16
  des'8.
  bes4
  <f, f>8
  c'8
  a4
  |
  % 7
  <e b>8
  e8
  g8.
  c'16
  <ees bes>4
  g4
  |
  % 8
  <ges, ges>8
  <des des'>4
  aes8
  bes8
  des4
  bes8
  |
  % 9
  aes,8
  <aes ees'>4
  bes8
  <ees c'>8
  aes,16
  ees16
  c'8
  c'8
  |
  % 10
  <bes, bes>16
  f8.
  f16
  bes8.~
  bes16
  bes,8.
  aes4
  |
  % 11
  ges16
  ges,16
  des16
  des'16
  bes8
  des8
  ees'16
  aes16
  c'16
  ees'16
  ees16
  aes,8
  ees16
  |
  % 12
  <f bes>16
  bes,16
  f8
  <aes c'>4
  des4
  r8
  <ees bes>16
  <f c'>16
  |
  % 13
  ees16
  <ges, des ges>8
  bes16~
  bes4
  r2
  |
  % 14
  aes8
  bes8~
  bes16
  aes,8
  bes16~
  bes4
  r4
  |
  % 15
  <bes, bes>8
  f16
  bes16~
  bes4
  f4
  <des f>16
  aes,8.
  |
  % 16
  ges16
  des16
  ges16
  aes16~
  aes16
  des8
  aes16
  aes,16
  ees16
  aes16
  bes16
  aes16
  ees16
  aes16
  bes16
  |
  % 17
  bes,16
  f16
  bes8
  a,16
  <ees ees'>16
  a16
  ees16
  aes,16
  des16
  aes16
  des16
  g,16
  c16
  g16
  c16
  |
  % 18
  <ges, ges>16
  des8
  aes16~
  aes16
  des8
  aes16
  aes,16
  ees16
  aes16
  bes16~
  bes16
  ees16
  aes16
  bes16
  |
  % 19
  des16
  f8
  des16
  ges8
  c16
  ees16~
  ees16
  bes,8
  bes16
  f4
  |
  % 20
  bes,1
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
