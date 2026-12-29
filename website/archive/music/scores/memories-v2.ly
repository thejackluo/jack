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
 title = "Memories V2"
 subtitle = "Piano reduction"
 composer = "Jack Luo"
}
upper = {
  \clef treble \numericTimeSignature \time 4/4 \key a \major
  \autoLineBreaksOff
  \tempo "Andante" 4 = 90
  % 1
  r4.
  cis'8
  d'4
  cis'4
  |
  % 2
  r4.
  cis'8
  d'4
  e'4
  |
  % 3
  r4.
  cis'8
  d'4
  cis'4
  |
  % 4
  r4.
  cis'8
  d'4
  e'4
  |
  \break
  \tempo \markup { \italic "cantabile" }
  % 5
  a'4\mp
  b'8
  cis''4
  b'8~
  b'16
  a'8.
  |
  % 6
  b'2.~
  b'8
  a'16
  gis'16
  |
  % 7
  fis'2
  a'8.
  gis'16~
  gis'8
  a'8
  |
  % 8
  b'2.~
  b'16.
  e'32
  fis'32
  gis'32
  a'32
  b'32
  |
  \break
  % 9
  <a' cis''>4\mf
  e''4.
  <cis'' fis''>4
  d''16
  cis''16
  |
  % 10
  <eis' b'>4
  eis''4
  gis''8.
  a''16~
  a''16
  b''16
  eis''8
  |
  % 11
  <d'' fis''>8
  d''16
  gis''16~
  gis''16
  a''16
  d''8
  <dis'' a''>8
  dis''16
  gis''16~
  gis''16
  a''16
  dis''8
  |
  % 12
  <e'' b''>8
  e''8
  e''4
  a''4
  b''4
  |
  \break
  \tempo \markup { \italic "con moto" }
  % 13
  \ottava #1
  <fis'' cis'''>8\f
  cis'''8
  fis'''8
  cis'''16
  gis'''16~
  gis'''16
  a'''8
  gis'''16~
  gis'''16
  fis'''8
  e'''16
  |
  % 14
  <eis'' gis''>8
  gis''8
  fis'''8
  gis''16
  gis'''16~
  gis'''16
  a'''8
  b'''16
  cis''''8.
  b'''16
  |
  \break
  % 15
  <a'' d''' a'''>8
  <d''' b'''>8
  a'''16
  gis'''16
  d'''16
  a'''16~
  a'''16
  b'''8
  a'''16
  gis'''4
  |
  % 16
  <b'' e''' a'''>16
  b'''16
  e'''16
  a'''16
  gis'''8
  <e''' a'''>16
  gis'''16
  b'''4.~
  b'''16
  b'''16
  |
  \pageBreak
  % 17
  <cis''' cis''''>8
  cis'''16
  b'''16~
  b'''8
  <cis''' a'''>8
  b'''8
  cis''''8
  b'''8
  a'''16
  b'''16
  |
  % 18
  <cis''' cis''''>16
  gis'''16
  gis''16
  <cis''' cis''''>16
  gis'''8
  <gis'' fis'''>8
  <cis''' cis''''>16
  gis'''8.~
  gis'''8
  gis'''8
  |
  \break
  % 19
  <a'' d''' a'''>16
  b'''16
  d'''16
  cis''''16~
  cis''''16
  gis'''16
  d'''16
  a'''16~
  a'''16
  b'''8.
  a'''8
  gis'''8
  |
  % 20
  <b'' e''' a'''>16
  b'''16
  e'''16
  cis''''16~
  cis''''16
  gis'''16
  e'''16
  a'''16~
  a'''16
  b'''8.
  b'''8
  b'''8
  |
  \break
  % 21
  <cis''' fis''' cis''''>8\ff
  <fis''' cis''''>8~
  <fis''' cis''''>16
  cis''''8
  cis''''16
  <cis''' fis'''>8
  fis'''16
  cis''''16~
  cis''''16
  cis''''8.
  |
  % 22
  <cis'''' fis''''>8
  fis''''8
  cis''''16
  fis'''8
  fis'''16
  <d''' fis'''>4
  cis'''4
  |
  \break
  \tempo \markup { \italic "dolce" }
  \key d \major
  % 23
  \ottava #0
  b''2\mp
  b''8.
  cis'''16~
  cis'''16
  b''8
  e''16
  |
  % 24
  <a' a''>2
  <a' fis''>2
  |
  % 25
  b''2
  b''8.
  <a'' cis'''>16~
  <a'' cis'''>16
  <b'' d'''>8
  e'''16
  |
  % 26
  <cis''' fis'''>2
  d'''2
  |
  \break
  % 27
  <fis'' g'' b''>4\mf
  b''4
  b''8.
  cis'''16~
  cis'''16
  b''8
  e''16
  |
  % 28
  <cis'' fis'' a''>2
  fis''2
  |
  % 29
  <fis'' g'' b''>2
  b''8.
  a''16~
  a''16
  b''8.
  |
  % 30
  <fis'' a'' cis'''>2
  <a'' d'''>2
  |
  \pageBreak
  \tempo \markup { \italic "cresc." }
  % 31
  \ottava #1
  <fis'' g'' b''>4\f
  <b' b''>4
  <b'' d'''>8.
  cis'''16~
  cis'''16
  b''8
  e''16
  |
  % 32
  <a'' a'''>4
  a'4
  cis''''2
  |
  \break
  % 33
  e''''4
  b'4
  e''''8.
  d''''16~
  d''''16
  e''''8.
  |
  % 34
  <fis'' a'' cis'''>4
  f'''4
  a''2
  |
  \break
  \tempo \markup { \italic "brillante" }
  % 35
  <fis' fis''>4\f
  b''8.
  cis'''16~
  cis'''16
  <b'' d'''>8
  e'''16~
  e'''16
  <b'' d'''>8
  e'''16
  |
  % 36
  <cis''' fis'''>16
  e'''8
  d'''16~
  d'''16
  e'''8
  fis'''16~
  fis'''16
  gis'''8
  ais'''16
  b'''8.
  fis'''16
  |
  \break
  % 37
  <d'' d'''>8
  e'''8
  fis'''16
  a'''8
  cis'''16
  d'''8
  e'''8
  fis'''16
  d''''8.
  |
  % 38
  cis''''8
  d''''8
  cis''''8
  d''''8
  e''''4
  cis''''8
  a'''8
  |
  \break
  % 39
  <fis'' fis'''>8.
  e'''16~
  e'''16
  fis'''8
  cis'''16~
  cis'''16
  fis'''8
  gis'''16~
  gis'''16
  fis'''8
  gis'''16
  |
  % 40
  ais'''8
  b'''8
  ais'''8
  gis'''8
  fis'''4.
  b'''16
  ais'''16
  |
  \pageBreak
  % 41
  <d'' d'''>16
  cis'''8
  d'''16~
  d'''16
  cis'''8
  d'''16~
  d'''16
  e'''8.
  d'''8
  cis'''8
  |
  % 42
  <e'' d'''>16
  cis'''8
  d'''16~
  d'''16
  cis'''8
  d'''16~
  d'''16
  e'''8.
  e'''8
  e'''8
  |
  \break
  % 43
  <fis'' b'' fis'''>8\ff
  <b'' fis'''>8~
  <b'' fis'''>16
  fis'''8
  fis'''16
  <fis'' b''>8
  b''16
  fis'''16~
  fis'''16
  fis'''8.
  |
  % 44
  <fis'' b''>4~
  <fis'' b''>16
  b''8
  b''16
  <e'' a''>4
  dis''4
  |
  \break
  \tempo \markup { \italic "come prima" }
  \key a \major
  % 45
  \ottava #0
  a'4\mp
  b'8
  cis''4
  b'8~
  b'16
  a'8.
  |
  % 46
  b'2.~
  b'8
  a'16
  gis'16
  |
  % 47
  fis'2
  a'8.
  gis'16~
  gis'8
  a'8
  |
  % 48
  b'2.~
  b'16.
  e'32
  fis'32
  gis'32
  a'32
  b'32
  |
  \break
  % 49
  <a' cis''>4\mf
  e''4.
  <cis'' fis''>4
  d''16
  cis''16
  |
  % 50
  <eis' b'>4
  eis''4
  gis''8.
  a''16~
  a''16
  b''16
  eis''8
  |
  % 51
  <d'' fis''>8
  d''16
  gis''16~
  gis''16
  a''16
  d''8
  <dis'' a''>8
  dis''16
  gis''16~
  gis''16
  a''16
  dis''8
  |
  % 52
  <e'' b''>8
  e''8
  e''2.
  |
  \break
  \tempo \markup { \italic "semplice" }
  % 53
  r4.
  cis'8
  d'4
  cis'4
  |
  % 54
  r4.
  cis'8
  d'4
  e'4
  |
  % 55
  r4.
  cis'8
  d'4
  cis'4
  |
  % 56
  r4.
  cis'8
  d'4
  e'4\fermata
  |
  \bar "|."
}
lower = {
  \clef bass \numericTimeSignature \time 4/4 \key a \major
  \autoLineBreaksOff
  % 1
  a,8\p
  e8
  a2.
  |
  % 2
  g,8
  e8
  a2.
  |
  % 3
  a,8
  e8
  a2.
  |
  % 4
  g,8
  e8
  a2.
  |
  % 5
  a,8
  e8
  a8
  cis'8
  d'4
  e'4
  |
  % 6
  cis8
  gis8
  cis'8
  eis'8
  gis'2
  |
  % 7
  d8
  a8
  d'8
  e'8
  fis'2
  |
  % 8
  e8
  b8
  e'8
  fis'8
  gis'2
  |
  % 9
  a,8
  e8
  a8
  cis'8
  d'4
  e'4
  |
  % 10
  cis8
  gis8
  cis'8
  eis'8
  gis'2
  |
  % 11
  d8
  a8
  d'8
  e'8
  fis'4
  a'4
  |
  % 12
  e8
  b8
  e'8
  fis'8
  <a e' a'>4
  <gis' b'>4
  |
  % 13
  <fis, cis>8
  <a cis' fis'>8
  cis8
  fis,8
  <a cis' fis'>8
  fis,8
  cis8
  <a cis' fis'>8
  |
  % 14
  <cis eis>8
  <cis' eis' gis'>8
  eis8
  cis8
  <cis' eis' gis'>8
  cis8
  eis8
  <cis' eis' gis'>8
  |
  % 15
  <d fis>8
  <a d' fis'>8
  fis8
  d8
  <a d' fis'>8
  d8
  fis8
  <a d' fis'>8
  |
  % 16
  <e gis>8
  <b e' gis'>8
  gis8
  e8
  <e' gis' b'>8
  e8
  gis8
  <e' gis' b'>8
  |
  % 17
  <fis, cis>8
  <a cis' fis'>8
  cis8
  fis,8
  <a cis' fis'>8
  fis,8
  cis8
  <a cis' fis'>8
  |
  % 18
  <cis eis>8
  <cis' eis' gis'>8
  eis8
  cis8
  <cis' eis' gis'>8
  cis8
  eis8
  <cis' eis' gis'>8
  |
  % 19
  <d fis>8
  <a d' fis'>8
  fis8
  d8
  <a d' fis'>8
  d8
  fis8
  <a d' fis'>8
  |
  % 20
  <e gis>8
  <b e' gis'>8
  gis8
  e8
  <e' gis' b'>8
  e8
  gis8
  <e' gis' b'>8
  |
  % 21
  \clef treble
  <fis ais>8
  <cis' fis' ais'>8
  ais8
  fis8
  <cis' fis' ais'>8
  fis8
  ais8
  <cis' fis' ais'>8
  |
  % 22
  ais8
  <cis' fis' ais'>8
  ais4
  d''4
  cis''4
  |
  \key d \major
  % 23
  <g' b' d''>1
  |
  % 24
  <fis' cis''>1
  |
  % 25
  <g' b' d''>1
  |
  % 26
  <a' cis'' e''>1
  |
  % 27
  \clef bass
  <g b d'>8
  <g b d'>4
  <g b d'>8~
  <g b d'>16
  <g b d'>8.~
  <g b d'>4
  |
  % 28
  <fis a cis'>1
  |
  % 29
  <g b d'>8
  <g b d'>4
  <g b d'>8~
  <g b d'>16
  <g b d'>8.~
  <g b d'>4
  |
  % 30
  <a cis' e'>1
  |
  % 31
  g,16
  b,16
  d16
  g16
  d16
  g16
  d'16
  g'16
  d'16
  g16
  d16
  g16
  d16
  b,16
  g,16
  b,16
  |
  % 32
  fis,16
  a,16
  cis16
  fis16
  cis16
  fis16
  cis'16
  fis'16
  cis'16
  fis16
  cis16
  fis16
  cis16
  a,16
  fis,16
  a,16
  |
  % 33
  g,16
  b,16
  d16
  g16
  d16
  g16
  d'16
  g'16
  d'16
  g16
  d16
  g16
  d16
  b,16
  g,16
  b,16
  |
  % 34
  a,16
  cis16
  e16
  a16
  e16
  a16
  e'16
  a'16
  <d' a' d''>4
  <e' e''>4
  |
  % 35
  \clef treble
  <b, fis>8
  <d' fis' b'>8
  fis8
  b,8
  <d' fis' b'>8
  b,8
  fis8
  <d' fis' b'>8
  |
  % 36
  <fis ais>8
  <fis' ais' cis''>8
  ais8
  fis8
  <fis' ais' cis''>8
  fis8
  ais8
  <fis' ais' cis''>8
  |
  % 37
  <d g b>8
  <d' g' b'>8
  b8
  g8
  <d' g' b'>8
  g8
  b8
  <d' g' b'>8
  |
  % 38
  <e a cis'>8
  <e' a' cis''>8
  cis'8
  a8
  <a' cis'' e''>8
  a8
  cis'8
  <a' cis'' e''>8
  |
  % 39
  <b, fis>8
  <d' fis' b'>8
  fis8
  b,8
  <d' fis' b'>8
  b,8
  fis8
  <d' fis' b'>8
  |
  % 40
  <fis ais>8
  <fis' ais' cis''>8
  ais8
  fis8
  <fis' ais' cis''>8
  fis8
  ais8
  <fis' ais' cis''>8
  |
  % 41
  <d g b>8
  <d' g' b'>8
  b8
  g8
  <d' g' b'>8
  g8
  b8
  <d' g' b'>8
  |
  % 42
  <e a cis'>8
  <e' a' cis''>8
  cis'8
  a8
  <a' cis'' e''>8
  a8
  cis'8
  <a' cis'' e''>8
  |
  % 43
  <b dis'>8
  <fis' b' dis''>8
  dis'8
  b8
  <fis' b' dis''>8
  b8
  dis'8
  <fis' b' dis''>8
  |
  % 44
  <b dis'>8
  fis'8
  dis'4
  <a e'>4
  dis'4
  |
  \key a \major
  % 45
  \clef bass
  a,8
  e8
  a8
  cis'8
  d'4
  e'4
  |
  % 46
  cis8
  gis8
  cis'8
  eis'8
  gis'2
  |
  % 47
  d8
  a8
  d'8
  e'8
  fis'4
  a'4
  |
  % 48
  e8
  b8
  e'8
  fis'8
  gis'2
  |
  % 49
  a,8
  e8
  a8
  cis'8
  d'4
  e'4
  |
  % 50
  cis8
  gis8
  cis'8
  eis'8
  gis'2
  |
  % 51
  d8
  a8
  d'8
  e'8
  fis'4
  a'4
  |
  % 52
  e8
  b8
  e'8
  fis'8
  gis'2
  |
  % 53
  a,8\p
  e8
  a2.
  |
  % 54
  g,8
  e8
  a2.
  |
  % 55
  a,8\pp
  e8
  a2.
  |
  % 56
  g,8
  e8
  a2.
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
