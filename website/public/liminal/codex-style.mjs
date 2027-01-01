export const styles = `
:host{all:initial}
*{box-sizing:border-box}
dialog{--ink:#24383a;--sub:#5e6e6c;--paper:#fbf9f3;--line:#dbded5;--jade:#1c5e57;--soft:#e1eee8;--rust:#994834;--serif:'Iowan Old Style',Georgia,serif;color:var(--ink);font:15px/1.5 system-ui,sans-serif;background:var(--paper);width:100%;height:100%;max-width:none;max-height:none;inset:0;border:0;margin:0;padding:0;overflow:hidden}
dialog[open]{display:flex;flex-direction:column}
header,nav,.bar,.chips,.hero,.tools,.between,.identity{display:flex;align-items:center;gap:10px}
header{background:#173f40;color:#fffaf0;min-height:66px;padding:10px max(18px,3vw) 10px;justify-content:space-between}
header strong{font:24px var(--serif);letter-spacing:-.7px}
header .bar{flex-wrap:nowrap}
header button{color:inherit;background:#ffffff12;border:1px solid #ffffff40}
nav{background:#fffdf9;border-bottom:1px solid var(--line);padding:0 max(12px,3vw);gap:20px;overflow:auto;flex-shrink:0;scrollbar-width:thin}
button,input,textarea,select{font:inherit;color:inherit;max-width:100%;min-width:0;border-radius:6px;border:1px solid #454650;padding:9px 11px;background:#292a30}
button{cursor:pointer;font-size:14px;font-weight:550;line-height:1.35;transition:background .12s}
button:hover{background:#e8eee8;color:var(--jade)}
button:disabled{opacity:.57;cursor:default}
button:focus-visible,input:focus,select:focus,textarea:focus,summary:focus-visible{outline:2px solid #d2854a;outline-offset:1px}
button.primary{color:white;background:var(--jade);border-color:transparent}
button.primary:hover{background:#174a43}
header .save{background:#f4dfb8;color:#24383a}
nav button,.bare,.ref{background:none;border:none}
nav button{flex:none;white-space:nowrap;font-size:14px;border-bottom:3px solid transparent;padding:14px 0 11px;border-radius:0;color:var(--sub)}
nav .on{border-color:var(--jade);color:var(--jade)}
nav .push{margin-left:auto}
.bar,.chips,.tools,.between{flex-wrap:wrap}
.between{justify-content:space-between}
.tools{margin:14px 0}
.tools input{flex:1}
h1,h2,h3,p{margin:0;overflow-wrap:anywhere}
h1,h2,h3{font-family:var(--serif);font-weight:400;line-height:1.16}
h1{font-size:clamp(31px,3.8vw,52px);letter-spacing:-1.4px;margin:6px 0 13px}
h2{font-size:26px;margin:22px 0 10px}
h3{font-size:21px}
small,.small,.muted{font-size:13px;color:var(--sub);overflow-wrap:anywhere}
header small{color:#d7e6dc}
.caps{font-size:11px;text-transform:uppercase;letter-spacing:1.5px;font-weight:700;color:var(--rust)}
main{flex:1;min-height:0;overflow:auto;scrollbar-gutter:stable}
aside{display:flex;flex-direction:column;min-height:0;gap:10px;background:#f1f1e9;padding:18px 15px 0;border-right:1px solid var(--line)}
.list{overflow:auto;flex:1;padding-bottom:24px}
.item{border:0;width:100%;text-align:left;background:none;display:flex;align-items:center;gap:11px;padding:10px;word-break:break-word}
.item span{min-width:0;display:grid;gap:2px}
.item strong{font-size:15px;font-weight:580}
.item.active{background:#d7e7de;color:#174e48}
.thumb{height:40px;width:40px;flex-shrink:0;object-fit:cover;object-position:50% 25%;border-radius:50%;background:#e6ddca;color:#754a30;display:grid;place-items:center;font:20px var(--serif)}
article{overflow:auto;min-width:0}
.sheet{max-width:1060px;margin:auto;padding:28px clamp(22px,4vw,70px) 90px}
.wide{max-width:1360px}
.hero{gap:26px;justify-content:space-between;margin:22px 0;align-items:flex-start}
.portrait{width:clamp(125px,18vw,220px);height:clamp(155px,20vw,245px);object-fit:cover;object-position:50% 18%;border-radius:52% 52% 5px 5px;background:#eee7d9}
.landscape{border-radius:5px;object-position:center}
.lead,.prose{font:19px/1.55 var(--serif);white-space:pre-line}
.prose{font-size:17px}
.chips{gap:6px;margin:10px 0}
.chip,.badge{display:inline-block;font-size:12px;padding:4px 10px;border-radius:16px;background:var(--soft);border:none;color:#e0dfe5;overflow-wrap:anywhere}
.chip:hover,.selected{background:#235650;color:white}
.badge{background:#f4e7d0;color:#7c4828}
.fields,.cols{display:grid;grid-template-columns:1fr 1fr;gap:12px}
.fields{margin:20px 0}
.card,details,.notice{border:1px solid var(--line);background:#222328;border-radius:8px;padding:15px 18px;min-width:0;overflow-wrap:anywhere}
.card p,.card h3{margin-top:5px}
details{margin:10px 0}
summary{cursor:pointer;font-weight:570}
.notice{background:#393028;margin:12px 0}
.ref{padding:10px 0;width:100%;text-align:left;font-family:var(--serif);font-size:16px;font-weight:400;display:grid;grid-template-columns:76px 1fr;gap:8px;border-bottom:1px solid var(--line);overflow-wrap:anywhere}
.ref b{font:12px/1.8 ui-monospace,monospace;color:var(--jade)}
.bad{color:var(--rust)}
.track{position:relative;padding-left:28px;border-left:1px solid #9aada2;margin-left:10px;padding-bottom:13px}
.track:before{content:'';position:absolute;left:-6px;top:17px;width:11px;height:11px;border-radius:100%;background:var(--jade);box-shadow:0 0 0 4px var(--paper)}
.track .card{padding:15px 22px}
.track h3 button{font:inherit;text-align:left;padding:4px 0;color:var(--jade)}
.scroll{overflow:auto;max-height:62vh;border:1px solid var(--line);border-radius:8px;background:#222328}
table{width:100%;border-spacing:0;font-size:13px;text-align:center}
th,td{border-bottom:1px solid var(--line);padding:4px;white-space:nowrap}
th{background:#303138;position:sticky;top:0;z-index:1}
th:first-child,td:first-child{position:sticky;left:0;text-align:left;background:#292a30;max-width:210px}
th:first-child{z-index:2}
td:first-child button{max-width:200px;text-overflow:ellipsis;overflow:hidden}
td button{padding:6px 8px}
.dot{color:var(--jade);background:var(--soft);min-width:30px;border:0}
.dot.anchor{background:var(--jade);color:#25201b}
td:has(.dot):hover .dot{background:#d6965f;color:#142d2a}
.plot th{text-transform:capitalize}
.plot td{vertical-align:top}
.plot td button{white-space:normal;text-align:left;width:100%;font-size:13px}
.plot td:not(:first-child) button{min-width:118px;background:hsl(var(--band) 21% 23%);border:0;border-left:3px solid hsl(var(--band) 36% 63%);margin:2px 0}
.plot td:not(:first-child) button:hover{background:#564635;color:white}
.plot td:first-child button{min-width:112px}
label{display:grid;gap:5px;font-size:13px;font-weight:600;min-width:0}
label input,label select,label textarea{width:100%;font-size:16px;font-weight:400}
textarea{width:100%;resize:vertical;min-height:82px}
.check{display:flex;align-items:center;gap:8px;font-weight:450;margin:6px 0}
.check input{width:16px;height:16px;accent-color:var(--jade)}
form{display:grid;gap:14px}
.picker{max-height:200px;overflow:auto}
.answer,.brief{white-space:pre-wrap;overflow-wrap:anywhere}
.brief{max-height:320px;overflow:auto;font:14px/1.6 ui-monospace,monospace;margin-top:12px}
#msg:empty{display:none}
#msg{padding:9px 4%;background:#f5dfbd;color:#542e17;max-height:16vh;overflow:auto}
.mobile{display:none}
[hidden]{display:none!important}
@media(max-width:760px){
 header{padding:9px 12px;min-height:56px;gap:5px}
 header strong{font-size:21px}
 header button{font-size:13px;padding:9px}
 header .bar{gap:6px}
 .desktop{display:none}
 .mobile{display:inline-block}
 aside,article{height:100%}
 .grid.reading aside,.grid.browsing article{display:none}
 nav{gap:17px}nav button{font-size:13px}
 .sheet{padding:19px 16px 76px}
 .hero{position:relative;display:block;margin:19px 0}
 .portrait{float:right;width:95px;height:114px;margin:0 0 12px 12px}
 .hero:after{display:block;clear:both;content:''}
 .lead{font-size:18px}
 .fields,.cols{grid-template-columns:1fr}
 .fields{gap:8px}
 h2{font-size:23px}
 .track{padding-left:17px;margin-left:6px}
 .track .card{padding:12px}
 .card,details{padding:13px}
 .ref{grid-template-columns:63px 1fr}
 .tools{gap:6px}
 input,textarea,select,aside select{font-size:16px}
 td:first-child button{max-width:123px;padding-left:3px}
 .identity{gap:6px}
 .badge{font-size:11px;padding:4px 7px}
 .between{gap:6px}
}
@media(min-width:761px){.hero .portrait{order:2}.hero>div{flex:1}}
@media(max-width:390px){header strong{font-size:18px}header small{font-size:11px}header button{padding:8px 6px}}

/* Author library and article pages */
dialog{--ink:#eeedf0;--paper:#191a1e;--sub:#aaaab5;--line:#35363d;--jade:#eac48f;--soft:#2c2d35;--rust:#e7bc82;color-scheme:dark;scrollbar-color:#55565d transparent}
dialog header{background:#16171a;border-bottom:1px solid var(--line)}
dialog header small{color:#bbb9be}
dialog nav{background:#202125}
dialog button:hover{background:#393940;color:var(--ink)}
dialog button.primary,dialog .save{background:#eed4ab;color:#28231f}
dialog button.primary:hover,dialog .save:hover{background:#ffe5bd;color:#171719}
main:has(.grid){overflow:hidden;scrollbar-gutter:auto}
.grid{display:grid;grid-template-rows:auto minmax(0,1fr);grid-template-columns:clamp(322px,30vw,430px) minmax(0,1fr);height:100%}
.grid :is(input,button){border-color:var(--line);background:#292a30}
.grid .bare,.grid .ref{background:transparent}
.categories{grid-column:1/-1;display:flex;align-items:center;gap:6px;padding:10px max(14px,3vw);overflow:auto;background:#202125;border-bottom:1px solid var(--line);scrollbar-width:thin}
.categories button,.group,.find,.pickerRow,.rowTitle{display:flex;align-items:center;gap:9px}
.categories button{flex:none;color:#c0c0c9;border:none;background:none;white-space:nowrap;padding:9px 15px}
.categories [aria-pressed=true]{color:var(--jade);background:#40372e}
.categories svg{height:18px;width:18px}
aside{background:#16171a;padding:0;gap:0;min-width:0}
.find{padding:16px 16px 10px}
.find input{flex:1;background:#202125;font-size:15px}
.find button{flex-shrink:0}
.pickerRow{margin:0 16px;padding:0 4px 0 0;background:#1f2025;border:1px solid #393a41;border-radius:8px;position:relative;overflow:hidden}
.pickerRow:before{content:'';position:absolute;inset:calc(50% - 15px) 38px calc(50% - 15px) 6px;background:#353238;border-radius:5px}
.pickerRow>div:last-child{display:grid}
.pickerRow button{font-size:18px;height:33px;padding:0;width:31px;background:none;border:0;color:#d4c8b7}
.wheel{flex:1;min-width:0;position:relative;height:90px;scroll-snap-type:y mandatory;overflow-y:auto;overscroll-behavior:contain;scrollbar-width:none;padding:30px 0;mask-image:linear-gradient(transparent,#000 32%,#000 68%,transparent)}
.wheel:focus-visible{outline:2px solid var(--jade);outline-offset:-2px}
.wheel>div{height:30px;line-height:30px;scroll-snap-align:center;padding:0 14px;cursor:pointer;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:#cbcbd2;font-size:14px}
.wheel [aria-selected=true]{font-weight:600;color:var(--jade)}
aside>.between{padding:4px 16px}
aside .bare{color:var(--sub);font-size:13px;padding:8px 0 8px 9px}
.list{scrollbar-width:thin;overscroll-behavior:contain;scroll-padding-top:46px}
.list>p{padding:12px 16px}
.group{width:100%;text-align:left;justify-content:space-between;font-size:16px;font-weight:650;padding:13px 18px;border:0;border-bottom:1px solid #303138;border-radius:0;position:sticky;top:0;z-index:1}
.group small{margin-left:auto;font-weight:450}
.group i{width:9px;height:9px;transform:rotate(45deg);border-right:2px solid var(--sub);border-bottom:2px solid var(--sub);margin:-4px 3px 0 7px}
.group[aria-expanded=true] i{transform:rotate(225deg);margin-top:5px}
.grid .item{border-radius:0;border-bottom:1px solid #303137;padding:15px 16px;gap:14px;background:none}
.grid .item.active{background:#302d2b;box-shadow:inset 3px 0 var(--jade);color:var(--jade)}
.item .rowTitle{display:flex;justify-content:space-between;gap:5px}
.item>span{flex:1;gap:5px}
.item em{font-size:11px;font-style:normal;background:#36363d;padding:2px 6px;border-radius:4px;color:#dddde1}
.item small{font-size:13.5px;line-height:1.45;font-weight:400;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden}
.thumb{height:54px;width:54px;border-radius:14px;background:#2c2c32;color:#999aa6;object-position:top}
.thumb svg{width:26px;height:26px}
article{container-type:inline-size;scroll-padding-top:18px;scrollbar-width:thin;overscroll-behavior:contain}
article .sheet{padding:24px clamp(20px,5cqw,56px) 100px}
form .cols#fields label:has([rows="6"]){grid-column:1/-1}
form .cols#fields textarea{font-size:15px;line-height:1.55}
button:focus-visible{outline-offset:-2px}
#query::placeholder{color:#aaaab5}
article :is(.chip,.badge){color:#e0dfe5;border:1px solid #3b3c44;border-radius:6px;padding:6px 10px;font-size:13px}
article :is(.selected,.badge){color:var(--jade);background:#393028;border-color:#554433}
article :is(.hero img,.portrait){background:#2b2c31}
.wiki{margin-top:18px}
.wiki .prose,.wiki .lead{font:16px/1.76 system-ui,sans-serif;color:#d0d0d8;margin:0 0 1em}
.wiki .lead{font-size:17px;color:#e9e9ee}
.wiki h1{border-bottom:1px solid var(--line);padding-bottom:15px;margin-bottom:22px}
.bio{display:grid;grid-template-columns:minmax(0,1fr) 32%;column-gap:5%;align-items:start;grid-template-rows:auto 1fr}
.profile{grid-column:2;grid-row:1/3;min-width:0;border:1px solid #414248;border-radius:10px;overflow:hidden;background:#24252a}
#portrait{display:block;width:100%;aspect-ratio:4/5;object-fit:cover;object-position:center 12%;background:radial-gradient(ellipse at 40% 32%,#8c8282,#514957 67%,#3b3943)}
.gallery{display:flex;gap:6px;padding:9px}
.gallery button{padding:0;flex:1;overflow:hidden;background:#39383d;border:2px solid transparent}
.gallery button[aria-pressed=true]{border-color:var(--jade)}
.gallery img{width:100%;aspect-ratio:1;object-fit:cover;object-position:top;display:block}
dl{margin:0}
dl div{display:flex;justify-content:space-between;gap:10px;align-items:baseline;padding:10px 13px;border-top:1px solid #393a40;font-size:13px;overflow-wrap:anywhere;flex-wrap:wrap}
dt{color:#b6b5c1}
dd{margin:0}
blockquote{margin:0 0 20px;font:italic 21px/1.45 var(--serif);border-left:2px solid var(--rust);padding-left:16px;color:#eacfa9;overflow-wrap:anywhere}
blockquote button{color:var(--sub);font:12px system-ui;padding:5px}
.contents{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));counter-reset:sections;margin-top:8px;background:#222328;border:1px solid var(--line);border-radius:9px;padding:12px 14px;gap:3px 8px}
.contents b{grid-column:1/-1;padding:2px 4px 7px;font-size:14px}
.contents button{counter-increment:sections;text-align:left;font-size:13px;color:#e2c89f;padding:6px 4px;font-weight:500;overflow-wrap:anywhere}
.contents button:before{content:counter(sections,decimal-leading-zero);color:var(--sub);font-size:11px;margin-right:8px}
.wiki h2{border-bottom:1px solid var(--line);padding:0 0 10px;margin:32px 0 14px;font-size:28px}
.notes b,.events button{color:var(--jade)}
.events{margin:12px 0}
.events div{display:flex;align-items:baseline;gap:16px;border-bottom:1px solid var(--line)}
.events button{text-align:left}
@container(max-width:680px){
 .bio{display:flex;flex-direction:column;gap:14px}
 .profile{order:-1;width:100%;display:grid;grid-template-columns:41% minmax(0,1fr)}
 .profile dl{grid-column:2;grid-row:1/3}
 .gallery{gap:3px;padding:5px}
 .profile dl div{gap:4px;padding:8px}
 .contents,.intro{width:100%}
 .wiki .lead,.wiki .prose{font-size:15px}
 .wiki h1{margin-bottom:13px}
 .wiki{margin-top:12px}
 .contents{padding:10px}
 .contents button{min-height:36px}
}
@media(max-width:760px){
 .grid{grid-template-columns:minmax(0,1fr)}
 .categories{display:grid;grid-template-columns:.6fr repeat(3,minmax(0,1fr));padding:5px 8px;gap:2px}
 .categories button{padding:8px 0;justify-content:center;gap:4px;font-size:12px}
 .categories button:first-child{grid-row:1/3;min-height:44px}
 .categories svg{display:none}
 .categories button:first-child{font-size:14px}
 .grid.reading .categories{display:flex;overflow:auto;scrollbar-width:none}
 .grid.reading .categories button{padding:9px 10px;font-size:13px}
 article .sheet{padding:14px 15px 80px}
 article .bar{gap:5px}
 article .between button{padding:8px;font-size:13px}
 .grid.reading .badge{display:none}
 .find{padding:12px 14px 9px}
 .find input{font-size:16px}
 aside{border:none}
}
@media(max-height:600px){
 .pickerRow{height:36px;flex-shrink:0}
 .pickerRow>div:last-child{display:flex}
 .pickerRow:before{right:70px}
 .wheel{height:30px;padding:0}
 .find{padding:5px 12px}
 aside>.between{padding:0 12px}
 .categories{padding:3px 10px}
 .categories button{padding:6px 3px}
 .grid .categories{display:flex}
 .grid .categories button{min-height:30px;padding:6px 8px}
}

`
