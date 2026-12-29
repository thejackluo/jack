\version "2.24.3"
#(ly:set-option 'point-and-click #f)
#(set-global-staff-size 17.0)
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
 title = "Imperfect"
 subtitle = "Solo piano"
 composer = "Jack Luo"
}
upper = {
  \clef treble \numericTimeSignature \key ees \minor
  \autoLineBreaksOff
  \tempo "Andantino" 4 = 100
  % 1
  \time 4/4
  r16
  ges''32\mp
  bes''32
  ees'''8
  des'''8
  <ges'' bes''>4~
  <ges'' bes''>32
  aes''32
  c'''16~
  c'''4
  |
  % 2
  <aes'' bes''>1
  |
  \break
  % 3
  \tempo \markup { \italic "con pedale" }
  r16
  ges''32\mf
  bes''32
  ees'''8
  des'''8
  <des'' ges'' bes''>4
  aes''16
  des'''16~
  des'''4
  |
  % 4
  r16.
  c'''32
  <ees'' ees'''>32
  aes'''16.~
  aes'''2~
  aes'''4
  |
  % 5
  \time 2/4
  r4\fermata
  r8..
  ges''32\p
  |
  \break
  % 6
  \time 4/4
  \tempo \markup { \italic "a tempo" }
  <bes'' ees'''>8..
  ges''32
  <aes'' des'''>8..
  ees''32
  <ges'' bes''>8..
  des''32
  <aes'' c'''>8..
  c''32
  |
  % 7
  r32
  \ottava #1
  aes''16
  ees'''16
  <aes''' bes'''>16
  ees''''32~
  ees''''2~
  ees''''4
  \ottava #0
  |
  \break
  % 8
  \tempo \markup { \italic "cantabile" }
  ges''32\mp
  bes''32
  ees'''8
  des'''16~
  des'''8
  bes''4
  ges''4.
  |
  % 9
  aes''16
  c'''16
  des'''4
  aes''8~
  aes''16
  f''8.
  des''8
  ces''8
  |
  \break
  % 10
  f''32\mf
  bes''32
  d'''8
  bes''16~
  bes''8
  aes''4
  f''4.
  |
  % 11
  ees''16
  ges''16
  bes''4
  des'''8~
  des'''16
  <ges'' bes''>8.
  ges''8
  e''8
  |
  % 12
  ees''32
  ges''32
  ces'''8
  bes''16~
  bes''8
  <ges'' aes''>4
  ges''4.
  |
  \pageBreak
  % 13
  f''16
  aes''16
  des'''4
  ees'''8~
  ees'''16
  <aes'' des'''>8.
  aes''8
  ges''8
  |
  % 14
  \tempo \markup { \italic "appassionato" }
  ges''32\f
  bes''32
  ges'''8
  ees'''16~
  ees'''8
  <bes'' des'''>4
  bes''4.
  |
  % 15
  aes''16
  c'''16
  ees'''4
  des'''8~
  des'''16
  c'''8.
  ges''8
  e''8
  |
  \break
  % 16
  \tempo \markup { \italic "rit." }
  f''32\mp
  aes''32
  d'''8
  des'''16~
  des'''8
  <aes'' bes''>4~
  <aes'' bes''>4.
  |
  % 17
  \tempo \markup { \italic "sotto voce" }
  ees'8\p
  ges'16
  bes'16~
  bes'8
  des''8
  ges''8
  bes'8
  ges'4
  |
  % 18
  des'8
  f'16
  aes'16~
  aes'8
  c''8
  f''8
  aes'8
  f'4
  |
  \break
  % 19
  ces'8\mp
  ees'16
  ges'16~
  ges'8
  bes'8
  ees''8
  ges'8
  ees'4
  |
  % 20
  bes8
  d'16
  f'16~
  f'8
  aes'8
  f''8
  f'8
  d'4
  |
  \break
  % 21
  \tempo \markup { \italic "poco a poco cresc." }
  ees'8\mf
  ges'16
  bes'16~
  bes'8
  ees''8
  bes''8
  des''8
  bes'8
  ges'8
  |
  % 22
  ges'8
  bes'16
  des''16~
  des''8
  ges''8
  des'''8
  f''8
  des''8
  bes'8
  |
  \break
  % 23
  aes'8\f
  ces''16
  ees''16~
  ees''8
  aes''8
  ees'''8
  ges''8
  ees''8~
  ees''32
  ces''16.
  |
  % 24
  bes'8
  d''16
  f''16~
  f''8
  bes''8
  d'''8
  aes''8
  f''8
  d''8
  |
  \pageBreak
  % 25
  \tempo \markup { \italic "brillante" }
  \ottava #1
  ees'''32\f
  ges'''32
  <bes'' bes'''>8
  des''''16~
  des''''8
  \ottava #0
  bes''4
  ges''8~
  ges''16
  ees''8.
  |
  % 26
  aes''32
  c'''32
  <des'' des'''>8
  aes''16~
  aes''8
  f''4
  des''8~
  des''16
  aes''8.
  |
  \break
  % 27
  \ottava #1
  ges'''32
  bes'''32
  <ees''' ees''''>8
  des''''16~
  des''''8
  \ottava #0
  bes''4
  ges''8~
  ges''16
  ges''8.
  |
  % 28
  f''32\mf
  bes''32
  <d'' d'''>8
  bes''16~
  bes''8
  aes''4
  f''8~
  f''16
  f''8.
  |
  \break
  % 29
  \tempo \markup { \italic "con forza" }
  \ottava #1
  ees'''32\f
  ges'''32
  <bes'' bes'''>8
  des''''16~
  des''''8
  \ottava #0
  bes''4
  ges''8~
  ges''16
  ees''8.
  |
  % 30
  ees''32
  ges''32
  ces'''8
  bes''16~
  bes''8
  aes''4
  ges''8~
  ges''16
  ees''8.
  |
  \break
  % 31
  \tempo \markup { \italic "dim." }
  \ottava #1
  f'''32\mp
  aes'''32
  des''''8
  ees''''16~
  ees''''8
  \ottava #0
  des'''4
  aes''4.
  |
  % 32
  ges''32
  bes''32
  ges'''8
  ees'''16~
  ees'''8
  des'''4
  bes''4.
  |
  % 33
  \tempo \markup { \italic "dolce" }
  r16
  ges''32\p
  bes''32
  ees'''4
  des'''4
  ges''4.
  |
  \break
  % 34
  r16
  aes''32
  bes''32
  des'''4
  aes''4
  f''4.
  |
  % 35
  \tempo \markup { \italic "rit." }
  r16
  ges''32
  c'''32
  ees'''4
  des'''4
  aes''4.
  |
  % 36
  \tempo \markup { \italic "perdendosi" }
  \tuplet 3/2 {
  r8.
  f'16[\pp
  ges'16
  bes'16]
  }
  ges''8
  des'''4
  ees'''4.\fermata
  |
  \bar "|."
}
lower = {
  \clef treble \numericTimeSignature \key ees \minor
  \autoLineBreaksOff
  % 1
  \time 4/4
  ges'32_\markup { \italic "Ped. simile" }
  bes'16.
  r8
  r8
  ees'4
  bes'4.
  |
  % 2
  <des' aes' bes'>1
  |
  % 3
  ges'16
  bes'16
  des''4
  <ees' bes'>4
  des'32
  bes'16.~
  bes'4
  |
  % 4
  c'32
  aes'32
  bes'8.~
  bes'2~
  bes'4
  |
  % 5
  \clef bass
  \time 2/4
  r4.
  r16.
  ees32
  |
  % 6
  \time 4/4
  r16.
  ees'8
  ges'32~
  ges'8..
  des32~
  des16.
  des'8
  ges'32~
  ges'8..
  c32
  |
  % 7
  r32
  c'32
  ees'32
  ges'8~
  ges'32~
  ges'2~
  ges'4
  |
  % 8
  ces8
  ges8
  bes4
  r8
  ees'4
  r8
  |
  % 9
  des8
  aes8
  des'4
  r8
  f'4
  r8
  |
  % 10
  bes,8
  f8
  bes4
  r8
  d'4
  r8
  |
  % 11
  ees,8
  bes,8
  ges4
  r8
  bes4
  r8
  |
  % 12
  aes,8
  ees8
  bes4
  r8
  ces'4
  r8
  |
  % 13
  des8
  aes8
  des'4
  r8
  f'4
  r8
  |
  % 14
  ges,8
  des8
  bes4
  r8
  des'4
  r8
  |
  % 15
  f,8
  c8
  aes4
  r8
  c'4
  r8
  |
  % 16
  bes,8
  f8
  aes4
  r8
  d'4
  r8
  |
  % 17
  ees,8
  bes,8
  ges8
  bes8
  r8
  bes,4.
  |
  % 18
  des,8
  aes,8
  f8
  aes8
  r8
  aes,4.
  |
  % 19
  ces,8
  ges,8
  ees8
  ges8
  r8
  ges,4.
  |
  % 20
  bes,,8
  f,8
  d8
  aes8
  r8
  f,4.
  |
  % 21
  ees,8
  bes,8
  ges8
  bes8
  r8
  bes,4.
  |
  % 22
  ges,8
  des8
  bes8
  des'8
  r8
  des4.
  |
  % 23
  aes,8
  ees8
  ces'8
  ees'8
  r8
  ees4.
  |
  % 24
  bes,8
  f8
  aes8
  d'8
  r8
  f4.
  |
  % 25
  ees,16
  bes,16
  ges16
  bes16
  r4
  ees,8
  <bes, ges>4.
  |
  % 26
  des16
  aes16
  des'16
  f'16
  r4
  des8
  <aes des'>4.
  |
  % 27
  ces16
  ges16
  bes16
  ees'16
  r4
  ces8
  <ges bes>4.
  |
  % 28
  bes,16
  f16
  bes16
  d'16
  r4
  bes,8
  <f bes>4.
  |
  % 29
  ees,16
  bes,16
  ges16
  bes16
  r4
  ees,8
  <bes, ges>4.
  |
  % 30
  aes,16
  ees16
  bes16
  ces'16
  r4
  aes,8
  <ees bes>4.
  |
  % 31
  des16
  aes16
  des'16
  f'16
  r4
  des8
  <aes des'>4.
  |
  % 32
  ges,16
  des16
  bes16
  des'16
  r4
  ges,8
  <des bes>4.
  |
  % 33
  ces32
  ges32
  bes32
  ees'32
  r8
  r2
  r4
  |
  % 34
  des32
  aes32
  bes32
  f'32
  r8
  r2
  r4
  |
  % 35
  c32
  aes32
  bes32
  ees'32
  r8
  r2
  r4
  |
  % 36
  \tuplet 3/2 {
  ees,16[
  bes,16
  bes16]
  r8.
  }
  r4 r2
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
