// Each little print is drawn in the same 320-unit square. Paths animate once
// when the case is selected. The reverse side retains the product screenshot.
const repeat = (count, draw) => Array.from({ length: count }, (_, i) => draw(i)).join('')
const paper = '#fff0ce'
const gold = '#ffc37b'
const colors = ['#f89670', '#ffd996', '#ffedcc', '#a6d7c9', '#c09adf']
const sky = () =>
  repeat(28, i => {
    const x = (i * 143 + 71) % 320,
      y = ((i * i * 7 + 53) % 160) + 29
    return i % 6
      ? `<circle cx="${x}" cy="${y}" r=".95" fill="${paper}"/>`
      : `<path d="M${x} ${y - 5}l1 4 4 1-4 1-1 4-1-4-4-1 4-1Z" fill="${paper}"/>`
  })
const skyline = (y, ink) =>
  `<g fill="${ink}">${repeat(24, i => {
    const h = 10 + ((i * 23 + i * i * 6) % 38)
    return `<path d="M${i * 14} ${y}v-${h}h15v${h}Z"/>`
  })}</g>`
const prints = {
  conjugation: () => `
    ${sky()}
    <circle cx="160" cy="158" r="104" fill="#ffa474" />
    <path d="M0 224h55v-17h39v-25h122v15h51v15h53v108H0Z" fill="#854d73"/>
    <path d="M0 259h72v-14h44v8h92v-10h68v-14h44v91H0Z" fill="#41294e"/>
    <image href="/conjugation/fox.png" x="79" y="83" width="162" height="153" style="image-rendering:pixelated"/>
    `,
  'senate-throne': () => `
    <g transform="rotate(-9 160 160)">
      <rect x="69" y="69" width="182" height="182" rx="8" fill="#102238" stroke="#eac37c" stroke-width="3"/>
      <path d="M130 70v180m60 0V70M70 130h180m0 60H70" stroke="#eac37c" opacity=".65"/>
      <path class="penTrace" pathLength="1" d="M138 148l13 9 9-17 9 17 13-9-7 28h-30z" stroke="#edc16f" fill="#edc16f"/>
      ${repeat(8, i => `<circle cx="${100+60*([0,1,2,2,2,1,0,0][i])}" cy="${100+60*([0,0,0,1,2,2,2,1][i])}" r="16" stroke="#ffedcc" stroke-width="2" fill="${i%2?'#8cb9d7':'#ce5750'}"/>`)}
    </g>`,
  tandem: () => `
    <path d="M0 0h320v320H0z" fill="#243954"/>
    ${sky()}
    <circle cx="186" cy="135" r="95" fill="#e97852"/>
    <circle cx="186" cy="135" r="71" fill="#ffb562"/>
    <path d="M0 171l71-36 56 24 65-48 109 63 19-4v150H0Z" fill="#46536b"/>
    <path d="M0 199l67-24 110 36 95-51 48 10v150H0Z" fill="#182739"/>
    <g transform="rotate(-12 152 160)">
      <rect x="89" y="46" width="123" height="222" rx="24" fill="#152436" stroke="${paper}" stroke-width="4"/>
      <rect x="99" y="56" width="103" height="202" rx="15" fill="#ffd7a0"/>
      <rect x="130" y="62" width="40" height="9" rx="5" fill="#152436"/>
      <circle cx="133" cy="119" r="22" fill="#f17442"/>
      <path d="M99 164l67-60 36 43v77H99Z" fill="#778ea1"/>
      <path d="M137 130l29-26 21 25-16-9 5 11-12-13-7 11 2-9Z" fill="${paper}"/>
      <path d="M99 153l47 29 56-23v64H99Z" fill="#294462"/>
      <path d="M99 188h103v34H99z" fill="#f8ae68"/>
      <path d="M99 191h73l-32 6h62v6h-47l-33 9h80v13H99z" fill="#294462"/>
      ${repeat(3,i=>`<rect x="${111+30*i}" y="230" width="19" height="19" rx="5" fill="${['#e45a3c','#425e77','#bc7053'][i]}"/>`)}
      <path class="penTrace" pathLength="1" d="M150 269v11q0 26-31 26H-30" stroke="${paper}" stroke-width="5" fill="none"/>
    </g>
    <path d="M179 155l25 92 14-27 30 33 16-15-30-31 31-10Z" fill="#f46638" stroke="${paper}" stroke-width="5" stroke-linejoin="round"/>`,
  'into-space-4': () => `
    <path fill="#142d50" d="M0 0h320v320H0z"/>
    ${sky()}
    <circle cx="64" cy="106" r="31" fill="${paper}"/>
    <path d="M56 77a31 31 0 0 0 33 46A31 31 0 0 1 56 77" fill="#dfb593"/>
    <path d="M-5 235Q166 207 325 325H-5Z" fill="#377b92" stroke="#a6d7c9" stroke-width="7"/>
    <path fill="#92c9b2" d="M-2 246q62-9 112 6l-24 11-27-4-20 15-41-10zM117 268l26-8 43 14 29 24-52-6z"/>
    <g class="takeoff">
      <g transform="translate(176 164) rotate(39)" stroke="#38243d" stroke-width="3" stroke-linejoin="round">
        <path d="M-13 51Q-23 74 0 132Q22 73 13 51Z" fill="#ec734b"/>
        <path d="M-8 53L0 103 8 53Z" fill="#ffda81" stroke="none"/>
        <path d="M-17 32h34l5 22h-44Z" fill="#9eaab6"/>
        <path d="M-23 2l-22 28-3 32 33-24h30l33 24-3-32L23 2Z" fill="#dc5145"/>
        <path d="M0-94Q-40-48-23 39H23Q40-48 0-94Z" fill="${paper}"/>
        <path d="M0-94Q-14-77-20-56H20Q14-77 0-94ZM-26 16H26L25 28H-25Z" fill="#e95446"/>
        <circle cy="-20" r="16" fill="${gold}"/><circle cy="-20" r="11" fill="#337c96"/>
        <path d="M-5-23l4-4" stroke="${paper}" stroke-linecap="round"/>
      </g>
    </g>`,
  'agent-school': () => `
    ${sky()}
    <circle cx="185" cy="168" r="85" fill="#e96d55"/>
    <circle cx="185" cy="168" r="73" fill="#ffab65"/>
    <circle cx="185" cy="168" r="62" fill="#ffe2a1"/>
    <path d="M-10 219C63 246 146 121 51 174S130 310 203 171" stroke="${paper}" stroke-width="2.3" stroke-dasharray="6 5" fill="none"/>
    <g class="takeoff">
      <path fill="#932c47" d="M83 160L278 85 174 224 149 181Z"/>
      <path fill="#fffcdf" d="M67 149L279 84 140 176Z"/>
      <path fill="#bd5f4a" d="M140 176L279 84 141 209Z"/>
      <path fill="#f69e69" d="M140 176L279 84 163 182 141 209Z"/>
      <path fill="#fff2ca" d="M160 176L279 84 196 222Z"/>
      <path fill="#ffc985" d="M160 176L279 84 173 193Z"/>
    </g>
    ${skyline(279, '#552036')}
    <path fill="#421a34" d="M0 254Q55 244 145 256T330 237V330H0Z"/>
    ${repeat(6, i => `<path d="M${31 * i} ${269 + i * 2}h${42 - i * 3}" stroke="#d35c5e" stroke-width="1.3"/>`)}`,
  rolo: () => `
    <g fill="none" stroke="#92d1b3" stroke-width="1.2">${repeat(8, i => `<circle cx="160" cy="172" r="${77 + i * 11}" opacity="${0.73 - i * 0.08}"/>`)}</g>
    <g class="fan">
      ${repeat(
        7,
        i => `<g transform="rotate(${i * 16 - 55} 160 229)">
      <path fill="${['#ed8057', '#eca076', '#ffcc74', '#d4dca0', '#a9e5c7', '#6db7a8', '#fff1d1'][i]}" stroke="#16453e" stroke-width="2.2" d="M105 236V94Q105 87 113 87H138V80H169V87H207Q215 87 215 95V236Z"/>
      <circle cx="159" cy="124" r="18" fill="#28716b"/><path d="M128 167A31 24 0 0 1 190 167Z" fill="#28716b"/>
      <path d="M123 182h73m-73 8h46" stroke="#28716b" stroke-width="3"/></g>`
      )}
      <circle cx="160" cy="229" r="13" fill="#144440" stroke="#f7bb70" stroke-width="5"/>
    </g>`,
  weave: () => {
    const warp = repeat(
      10,
      i =>
        '<path transform="translate(0 ' +
        i * 4.5 +
        ')" d="M-15 74C94 9 143 295 231 148S311 52 357 112" stroke="' +
        colors[Math.floor(i / 2)] +
        '" stroke-width="3.5"/>'
    )
    return `
    <g fill="none">
    ${warp}
    ${repeat(10, i => '<path transform="translate(0 ' + i * 4.5 + ')" d="M-15 167C76 275 124 3 223 105S302 247 355 180" stroke="' + colors[4 - Math.floor(i / 2)] + '" stroke-width="3.5"/>')}
    <clipPath id="woven"><rect x="157" width="164" height="320"/></clipPath>
    <g clip-path="url(#woven)">${warp}</g>
    <path class="penTrace" d="M-8 175C43 182 76 213 121 120S219 102 237 191 290 241 339 187" pathLength="1" stroke="#ffe6c7" stroke-width="2"/></g>`
  },
  'magk-excel': () => `
    <g transform="matrix(.89 .39 -.89 .39 160 97)" fill="none" stroke="#88baca" stroke-width="1.5">
    ${repeat(10, i => `<path d="M-40 ${i * 24}H264M${i * 24} -40V264"/>`)}</g>
    <g class="inkRise">${repeat(4, i => {
      const x = 47 + i * 58,
        y = 221 - i * 12,
        h = [39, 67, 82, 111][i]
      return `<g transform="translate(${x} ${y})"><path d="M0 0V-${h}l25 11V11Z" fill="${colors[3 - i]}"/><path d="M25 11V${11 - h}l25-11V0Z" fill="${['#4d948c', '#b6cab2', '#ff975b', '#bf5c52'][i]}"/><path d="M0 -${h}l25-11 25 11-25 11Z" fill="${paper}"/></g>`
    })}</g>`,
  efficore: () => `
    <g fill="none" stroke="#ffce78">${repeat(33, i => `<path d="M160 79V${i % 2 ? 55 : 31}" transform="rotate(${i * 7 - 112} 160 157)"/>`)}</g>
    <circle cx="160" cy="157" r="71" fill="#ffad54"/>
    <circle cx="160" cy="157" r="56" fill="#ffe5a6"/>
    <path d="M-1 200L60 127 142 177 205 144 280 166 321 137V242H0Z" fill="#aa693c"/>
    <path d="M-1 160L92 199 160 181 222 119 322 169V233H0Z" fill="#4e7563"/>
    <path d="M0 168Q152 209 322 162V322H0Z" fill="#173a38"/>
    <g stroke="#c7d799" stroke-width="1.35" fill="none">${repeat(12, i => `<path d="M${49 + i * 19} 191L${-99 + i * 45} 270"/>`)}
      ${[191, 199, 210, 226, 248, 272].map(y => `<path d="M0 ${y}H320"/>`).join('')}</g>
    <path d="M153 191H191L200 209H150Z" fill="#ffb86c"/>`,
  arkos: () => `
    ${sky()}
    <g class="inkRise" stroke="#4a253e" stroke-width="1">${repeat(
      4,
      i => `<g transform="translate(160 ${236 - i * 39})">
      <path fill="${colors[i]}" d="M-101 0V12L0 53V41Z"/>
      <path fill="#ae6479" d="M101 0V12L0 53V41Z"/>
      <path fill="${colors[4 - i]}" d="M-101 0L0-41 101 0 0 41Z"/>
      <path d="M-51-20L51 20M-51 20L51-20M-51 0L0-20 51 0 0 20Z" fill="none"/>
    </g>`
    )}</g>`,
  asymmetry: () => `
    ${sky()}
    <g transform="rotate(-20 160 172)">
      <circle cx="109" cy="173" r="83" stroke="#e0a7cb" fill="#974f80"/>
      <circle cx="211" cy="173" r="83" stroke="#86bdda" fill="#336390"/>
      <path fill="#ffce82" d="M160 107A83 83 0 0 1 160 239A83 83 0 0 1 160 107Z"/>
      <path class="penTrace" pathLength="1" stroke="#fff5dd" fill="none" stroke-width="2.6" d="M64 193L92 128 160 170 223 211 251 138 159 170Z"/>
      ${[
        [64, 193],
        [92, 128],
        [223, 211],
        [251, 138],
      ]
        .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="8" fill="${paper}"/>`)
        .join('')}
      <circle cx="160" cy="170" r="14" fill="#3a2855" stroke="${paper}" stroke-width="4"/>
    </g>`,
  't-run': () => `
    <circle cx="218" cy="141" r="64" fill="#ffca7a"/>
    ${skyline(185, '#672238')}
    <path d="M6 165V109H25V165M15 111V91M272 173V90L297 103V174" fill="#4c1d39" stroke="#4c1d39"/>
    <path d="M0 179H320V320H0Z" fill="#311d33"/>
    <g fill="none" stroke="#f8ac76" stroke-width="2"><path d="M0 214L320 185M0 233L320 191M0 261L320 198M0 275L320 201"/></g>
    <g class="arrive">
      <path d="M27 219V126Q27 106 48 106H117L311 161V193L117 222Z" fill="#fff0cd"/>
      <path d="M118 110L311 161V193L118 221Z" fill="#c2b6b0"/>
      <path d="M27 186H118L311 183V189L118 208H27Z" fill="#e5503d"/>
      <path d="M30 133Q30 124 39 124H107Q115 124 115 132V179H30Z" fill="#311e35"/>
      ${repeat(8, i => `<path fill="#311e35" d="M${124 + i * 23} ${126 + i * 5}l17 4v${47 - i * 5.4}h-17Z"/>`)}
      <path d="M61 222H112V230H61ZM38 112H105V119H38Z" fill="#231e2d"/>
      <circle cx="72" cy="150" r="20" fill="#fff2d7"/><path stroke="#241828" stroke-width="6" d="M60 143H84M72 143V164"/>
      <circle cx="43" cy="197" r="6" fill="#fff"/><circle cx="102" cy="197" r="6" fill="#fff"/>
    </g>`,
  jackputer: () => `
    <g fill="none" stroke="#d1adde" stroke-width="2.1">${repeat(4, j => `<g transform="rotate(${j * 90} 160 170)">${repeat(7, i => `<path class="penTrace" pathLength="1" d="M${118 + i * 14} 113v-18l${(i - 3) * 12}-12v-10"/><circle cx="${118 + i * 14 + (i - 3) * 12}" cy="73" r="3.4" fill="#edac6b"/>`)}</g>`)}</g>
    <rect x="101" y="111" width="118" height="118" rx="6" fill="#201e37" stroke="#dfae85" stroke-width="4"/>
    <path d="M105 150h26v12h9m-35 28h26v-12h9m0-32h16a24 24 0 0 1 0 48h-16Zm40 24a7 7 0 1 1 14 0a7 7 0 1 1-14 0m14 0h21" stroke="${gold}" stroke-width="4" fill="none"/>`,
  jackipedia: () => `
    ${sky()}
    <g fill="none" stroke="#f3aa78" stroke-width="2"><path class="penTrace" pathLength="1" d="M158 205L111 110 212 137 251 82 92 162 69 114 160 81 211 137 158 205Z"/>
    ${[
      [111, 110],
      [212, 137],
      [251, 82],
      [92, 162],
      [69, 114],
      [160, 81],
    ]
      .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="7" fill="${paper}"/>`)
      .join('')}</g>
    ${repeat(
      2,
      i => `<g transform="translate(160 200)scale(${i ? -1 : 1} 1)"><path fill="#f48a65" d="M0 63Q-57 44-119 62V-27L0 13Z"/>
    ${repeat(4, j => `<path fill="${paper}" stroke="#6b5270" d="M0 58Q-42 ${25 - j * 3} ${-112 + j * 7} ${50 - j * 12}v-84Q-53 -19 0 5Z"/>`)}</g>`
    )}`,
  'vify-ai': () => `
    <g transform="rotate(-9 155 162)" fill="#f7e4bc" stroke="#284051" stroke-width="3">
      <rect x="55" y="99" width="195" height="119" rx="3"/>
      <path d="M55 218L153 142 250 218Z" fill="#ffd294"/>
      <path d="M55 99L153 172 250 99Z" fill="#fff3d5"/>
    </g>
    <g class="inkRise">
      <path d="M213 219L261 266" stroke="#ee9265" stroke-width="17" stroke-linecap="round"/>
      <circle cx="179" cy="182" r="53" fill="#25213a" stroke="#80d2c9" stroke-width="8"/>
      <path d="M179 145L213 205H145Z" fill="#f6ac76"/>
      <path stroke="#4f2235" stroke-width="6" d="M179 166V185M179 190V196"/>
    </g>`,
  calendai: () => `
    ${sky()}
    <g transform="rotate(-9 160 164)" class="calendar">
    <rect x="69" y="93" width="185" height="168" rx="10" fill="#e68c74"/>
    <rect x="65" y="88" width="185" height="168" rx="10" fill="#ffebc4"/>
    <path d="M65 100Q65 88 78 88H237Q250 88 250 100V129H65Z" fill="#ee795e"/>
    ${repeat(6, i => `<rect x="${83 + 28 * i}" y="76" width="8" height="28" rx="4" fill="#f4c58a" stroke="#632d50" stroke-width="1.7"/>`)}
    ${repeat(28, i => `<rect x="${77 + (i % 7) * 24}" y="${146 + Math.floor(i / 7) * 26}" width="17" height="15" rx="2" fill="${i === 11 ? '#dc5a4b' : '#ad93a9'}"/>`)}
    <path class="penTrace" pathLength="1" fill="none" stroke="#861640" stroke-width="4" d="M194 161C165 143 157 187 178 193S217 154 184 156"/>
    </g>`,
}
export function illustration(id) {
  if (!Object.hasOwn(prints, id)) return ''
  return `<svg class="printArt" aria-hidden="true" viewBox="0 0 320 320" preserveAspectRatio="xMidYMid slice">${prints[id]()}</svg>`
}
