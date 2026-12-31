const paths = {
  book: 'M12 6Q7 3 2 5V20Q7 18 12 21Q17 18 22 20V5Q17 3 12 6V21',
  guest: 'M16 20C16 13 3 13 3 20M13 8A4 4 0 1 1 5 8A4 4 0 1 1 13 8M19 7V15M15 11H23',
  expand: 'M3 9V4H9M15 4H21V9M3 15V20H9M15 20H21V15',
  shrink: 'M3 9H9V3M15 3V9H21M3 15H9V21M15 21V15H21',
  home: 'M3 11L12 3 21 11V21H15V15H9V21H3Z',
  reset: 'M4 5V11H10M4 11A8 8 0 1 1 5 17',
  mouse: 'M5 9A7 7 0 0 1 19 9V15A7 7 0 0 1 5 15ZM12 6V10',
  screen: 'M2 4H22V17H2ZM12 17V21M8 21H16',
  usb: 'M12 21V3M9 6L12 3 15 6M12 17L6 14V10M12 14L18 11V8M5 10H7M17 8H19M10 20H14',
  bt: 'M5 6L18 17 11 22V2L18 7 5 18',
  keys: 'M2 5H22V19H2ZM6 9H6.3M10 9H10.3M14 9H14.3M18 9H18.3M6 12H6.3M10 12H10.3M14 12H14.3M18 12H18.3M8 15H16',
  plug: 'M8 4V9M16 4V9M5 9H19M7 9V13A5 5 0 0 0 17 13V9M12 18V22',
  download: 'M12 3V15M7 10L12 15 17 10M3 15V20H21V15',
}
export function paint() {
  for (const i of document.querySelectorAll('i[data-icon]'))
    i.innerHTML =
      '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="' +
      paths[i.dataset.icon] +
      '"/></svg>'
}
