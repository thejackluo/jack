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


/* Plan, storylines and event reading */
dialog header{min-height:56px;padding-block:8px}
dialog .ref{grid-template-columns:145px 1fr;padding-block:14px}
dialog .ref b{font:500 13px/1.5 system-ui}
dialog [aria-pressed=true]:not(.categories button,.gallery button){background:#42382d;color:#f1ce9b;border-color:#785d3d}
.planner{display:grid;grid-template-columns:clamp(245px,24vw,340px) minmax(0,1fr);height:100%}
.planner aside{padding:24px 0 0;gap:12px}
.chapters>b,.chapters>.caps{margin-inline:21px}
.chapters>div:last-child{overflow:auto;scrollbar-width:thin;padding-bottom:24px}
.chapters button{display:block;width:100%;text-align:left;padding:14px 21px;border-radius:0;background:#1f2025;border:0;border-bottom:1px solid var(--line);font-size:14px;overflow-wrap:anywhere}
.chapters button[data-do=storyline]{text-transform:capitalize}
.chapters button[aria-pressed=true]{box-shadow:inset 3px 0 var(--jade)}
.planPage{overflow:auto;padding:36px max(5%,(100% - 1120px)/2) 85px;scroll-padding-top:12px}
.planPage>*{max-width:870px;margin-inline:auto}
.dek{font:20px/1.6 var(--serif);color:#dad9d7;margin-bottom:20px}
.sceneLine{padding:24px 0;border-top:1px solid var(--line);margin-top:22px}
.sceneLine h2{margin-top:8px}
.sceneLine p{color:#cbcbd2;margin:10px 0;white-space:pre-line;overflow-wrap:anywhere}
.sceneLine .bare,.worldEvent .bare,.planPage .bare,.eventBody .bare,.readout .bare,.reply .bare{color:var(--jade);text-align:left;padding-inline:4px}
.sceneLine details,.eventBody details{background:none;border:0;padding:6px 0;font-size:14px;color:#c5c6ce}
.sceneNote{padding:6px 16px;border-left:2px solid #9a7f5a;background:#202125}
.sceneNote p b{margin-right:8px}
.flow{max-width:965px}
.flow .tools{gap:6px}
.flow .follow{background:none;padding:11px 14px;margin-bottom:15px}
.eventsList{margin-top:22px;border-left:1px solid #51483c;padding-left:22px;margin-left:5px}
details.beat{background:none;border-radius:0;padding:0;border:0;border-top:1px solid var(--line);margin:0;position:relative}
.beat>summary{display:grid;gap:5px;padding:20px 34px 20px 0;list-style:none}
.beat>summary::-webkit-details-marker{display:none}
.beat>summary:before{content:'';position:absolute;top:24px;left:-27px;width:7px;height:7px;border-radius:50%;background:#27272c;border:1px solid #dcb987}
.beat[open]>summary:before{background:#e8c591}
.beat>summary:after{content:'+';font:22px/1 system-ui;position:absolute;right:5px;top:25px;color:var(--sub)}
.beat[open]>summary:after{content:'−'}
.beat summary small{color:#e4c59d;font-weight:450}
.beat summary strong{font:26px/1.25 var(--serif)}
.beat>summary:hover strong{color:var(--jade)}
.beat summary span,.eventBody p,.worldEvent p{color:#cacbd3;line-height:1.72;font-weight:400;white-space:pre-line}
.eventBody{padding:0 12px 24px 0;max-width:780px}
.eventBody h3{font:600 14px/1.5 system-ui;color:#efeff0;margin:13px 0 4px}
.eventBody h3:first-child{margin-top:0}
.eventBody .chips{margin-top:16px}
.placeHead{display:flex;flex-direction:row-reverse;align-items:flex-start;gap:26px}
.placePicture{width:37%;background:#2c2d33;aspect-ratio:4/3;object-fit:cover;border-radius:6px}
.placeHead>div{flex:1;min-width:0}
.placeHead .contents{margin-top:15px}
.world .chip{margin:2px 0}
.worldEvent{margin:14px 0}
.worldEvent button{font-size:16px}
@container(max-width:670px){.placeHead{display:block}.placePicture{width:100%;max-height:230px;margin-bottom:16px}}
/* Pacing and mentions */
.insights .tools{gap:6px}
.insights .tools button{font-size:13px;padding:7px 10px}
.chartScroll,.heatScroll{overflow:auto;scrollbar-width:thin;border:1px solid var(--line);border-radius:8px;margin:16px 0;max-height:58vh;background:#1f2025}
.wordBars{display:flex;position:relative;height:180px;margin:20px 20px 36px;background:repeating-linear-gradient(0deg,#393a41 0px,#393a41 1px,transparent 1px,transparent 25%)}
.wordBars i{position:absolute;height:2px;background:#d8aa6a;width:100%;z-index:1;pointer-events:none}
.wordBars button{padding:0;position:relative;display:flex;align-items:end;justify-content:center;height:100%;flex:1;background:none;border:none}
.wordBars span{display:block;background:#83c9e6;width:min(34px,68%);border-radius:2px 2px 0 0}
.wordBars button[aria-pressed=true] span{background:#ffde9a}
.wordBars small{position:absolute;bottom:-24px;white-space:nowrap;font-weight:400;font-size:12px}
.heat{width:100%;font-variant-numeric:tabular-nums}
.heat th,.heat td{padding:2px}
.heat th{font-weight:550;padding:8px 4px;color:#dedde2}
.heat td:first-child,.heat th:first-child{text-align:left;padding:4px 10px}
.heat td:first-child span{float:right;color:#bbc1cc;line-height:32px}
.heat td:first-child button{max-width:min(160px,35vw);text-overflow:ellipsis;white-space:nowrap}
.heat td:not(:first-child) button{width:100%;min-width:34px;height:33px;padding:0;font-size:12px;background:color-mix(in srgb,#8dd5eb var(--level),#282931);border:none;border-radius:3px;color:#17181b}
.heat td:not(:first-child) button:disabled{color:#82848e}
.heat td:not(:first-child) button:hover{outline:2px solid var(--jade)}
.strips td:not(:first-child) button{min-width:8px;border-radius:0}
.strips td:not(:first-child){padding:3px 0}
.strips th:not(:first-child){font-size:11px}
.strips td:not(:first-child) button:not(:disabled){box-shadow:inset 2px 0 #eac48f}
.readout{padding:5px 12px;background:#232429;border-radius:5px}
#mentions{padding-bottom:32px}
/* Conversation */
.conversation{display:flex;flex-direction:column;max-width:860px;margin:auto;height:100%;padding:0 24px;min-height:0}
.chatTop{border-bottom:1px solid var(--line);padding:16px 0;max-height:55%;overflow:auto;flex:none}
.chatTop h2{margin:3px 0;font-size:24px}
.context{margin:18px 0 0;padding:14px;background:#202126}
.context .muted{margin:6px 0}
.chatLog{overflow:auto;flex:1;min-height:0;scrollbar-width:thin;padding:12px}
.starters{padding:clamp(16px,8vh,92px) 2px 10px}
.starters h1{font-size:clamp(28px,3vw,40px)}
.starters p{margin:0 0 22px}
.starters .bare{display:block;text-align:left;padding:11px 2px;color:var(--jade);font-weight:450;font-size:15px}
.userText,.replyText{white-space:pre-wrap;overflow-wrap:anywhere;font-size:16px;line-height:1.7}
.userText{background:#303138;border-radius:15px 15px 2px 15px;padding:10px 17px;max-width:83%;width:fit-content;margin:18px 0 26px auto}
.replyText{margin:7px 0 14px}
.replyText button{padding:0;color:var(--jade)}
.composer{padding:10px 0 18px}
.composer .bar{gap:4px}
.composer :is(select,button){padding:7px 9px;font-size:13px}
.composer select{max-width:36%}
.composer select:last-child{margin-left:auto}
.composeBox{display:flex;align-items:end;background:#26272d;border:1px solid #484950;border-radius:14px;padding:10px;margin:9px 0;gap:10px}
.composeBox:focus-within{border-color:#bfa478}
.composeBox textarea{background:none;resize:none;outline:none;border:none;padding:4px;line-height:1.5;min-height:50px;font-size:16px}
.composeBox button{padding:10px 22px}
.composer small{font-size:12px}
@media(max-width:760px){
 .planner{display:flex;flex-direction:column}
 .planner .chapters{padding:0;display:block;height:auto;flex:none}
 .chapters>b,.chapters>.caps{display:none}
 .chapters>div:last-child{display:flex;padding:0;scrollbar-width:none}
 .chapters button{flex:none;padding:14px 16px;font-size:13px;width:auto;max-width:80vw}
 .planPage{padding:22px 15px 85px}
 .planPage .caps{font-size:10px}
 .planPage h1{font-size:30px}
 .eventsList{padding-left:15px}
 .beat>summary:before{left:-20px}
 .beat summary strong{font-size:22px}
 dialog .ref{grid-template-columns:1fr;gap:3px}
 .conversation{padding:0 12px}
 .chatLog{padding:8px 4px}
 .chatTop{padding:9px 0}
 .chatTop h2{font-size:19px}
 .chatTop .bar{gap:2px}
 .chatTop button{font-size:13px;padding:7px 8px}
 .composer{padding:4px 0 10px}
 .composer small{font-size:11px;line-height:1.4;display:block}
 .composer select{max-width:112px}
 .composeBox button{padding:9px 13px}
 .composeBox{margin:6px 0}
 .starters{padding-top:19px}
 .context{padding:8px}
 .heat td:first-child{padding:3px 6px}
 .heat td:first-child button{padding-inline:3px;font-size:13px;max-width:29vw}
 .heat th:first-child{font-size:12px}
}


.writing{grid-template-columns:clamp(225px,21vw,305px) minmax(0,1fr)}
.paperColumn{display:flex;flex-direction:column;min-height:0;min-width:0;flex:1}
.sceneJump,.sceneJump>div{display:flex;align-items:center;gap:6px;min-width:0}
.sceneJump{justify-content:space-between;padding:8px 3%;border-bottom:1px solid var(--line);background:#1b1c20}
.sceneJump>div{position:relative;overflow:auto;scrollbar-width:thin}
.sceneJump button{flex:none;background:none;border:none;white-space:nowrap;color:var(--sub);padding:8px 10px;font-size:13px}
.sceneJump button[aria-pressed=true]{color:var(--jade);background:#332e29}
.writing .planPage{flex:1;overflow-anchor:none;padding:38px 5% 110px}
.writing .planPage>*{max-width:1090px}
.writing .chapterHeading,.proseEdit,.storyQuestion{display:block;border:0;background:transparent;resize:none;padding:0;min-height:0;border-radius:0;overflow:hidden;color:var(--ink);font-weight:400}
.writing .chapterHeading,.storyQuestion{width:100%;font:bold clamp(28px,3vw,42px)/1.2 system-ui;letter-spacing:-.035em;margin-top:8px}
.writing .chapterHeading{margin-bottom:34px}
.writing .chapterHeading:focus,.proseEdit:focus,.storyQuestion:focus{outline:none;box-shadow:-2px 0 var(--jade);padding-left:9px}
.proseEdit:focus{padding-left:0;box-shadow:none}
.leaf{display:grid;grid-template-columns:minmax(0,1fr) clamp(186px,21%,255px);gap:5%;padding-bottom:34px;scroll-margin-top:12px}
.leaf+.leaf{border-top:1px solid var(--line);padding-top:18px}
.leaf .between{margin-bottom:12px}
.leaf .between .bare,.margin .bare{font-size:13px;padding-block:6px}
.leaf :is(.proseEdit,.measureText){font:400 clamp(18px,1.52vw,22px)/1.79 Georgia,'Times New Roman',serif;color:#e3e1dd;caret-color:#ffd79c;letter-spacing:.002em}
.margin{padding-top:44px;font-size:14px;line-height:1.55;color:var(--sub);overflow-wrap:anywhere}
.margin p{margin:0 0 10px;white-space:pre-line}
.margin>div .bare{font-weight:bold;font-size:14px;color:#d9d7d4}
.margin>.names .bare{font-weight:400;font-size:13px;color:var(--sub)}
.focused .margin,.focused .chapters{display:none}
.focused,.focused .leaf{grid-template-columns:minmax(0,1fr)}
.focused .planPage>*{max-width:735px}
.eventEdits{display:grid;gap:14px;padding-block:16px}
.eventEdits label{margin:0;gap:4px}
.eventEdits input,.eventEdits textarea,.eventEdits select{background:#1d1e23;border-color:var(--line);line-height:1.55}
.eventEdits textarea{min-height:58px;resize:none}
.providers{margin:6px 0}
.pair{padding:10px 14px;background:#28292f;font-size:14px;max-height:30vh;overflow:auto}
.pair a{color:var(--jade)}
.revision{background:#222329;padding:18px;border:1px solid #47454a;border-radius:8px;margin-bottom:16px;scroll-margin-top:12px}
.revision small,.revision label{display:block;margin:10px 0}
.revision textarea{font-size:16px;line-height:1.55}
#diff{white-space:pre-wrap;overflow:auto;max-height:35vh;overflow-wrap:anywhere;font:18px/1.7 Georgia,serif}
#diff ins{background:#24483c;color:#b5edc7;text-decoration:none}
#diff del{background:#582f36;color:#ffbbbb}
#exactEdit{white-space:pre-wrap;overflow:auto;max-height:30vh;overflow-wrap:anywhere}
@media(max-width:980px){
 .leaf{grid-template-columns:minmax(0,1fr);gap:6px}
 .margin{padding:0 0 0 12px;border-left:2px solid var(--line)}
 .margin .names{display:none}
}
@media(max-width:760px){
 .writing .planPage{padding:24px 18px 90px}
 .writing .chapterHeading{margin-bottom:18px}
 .focused .chapters{display:none}
 .sceneJump{padding:5px 8px}
 .sceneJump button{font-size:12px}
 .leaf :is(.proseEdit,.measureText){font-size:18px;line-height:1.68}
 .leaf .between{gap:4px}
 .revision{padding:10px}
 .providers{margin:0}
 .providers select{max-width:55%}
}


/* Studio */
main:has(.studioDesk){overflow:hidden;scrollbar-gutter:auto}
.studioDesk{display:grid;height:100%;grid-template-columns:clamp(230px,21vw,305px) minmax(0,1fr);position:relative}
.chatShelf{padding:22px 14px 12px;gap:12px}
.chatShelf>.between{padding:0 6px}
.chatShelf .bare{color:var(--sub);font-size:13px}
.chatShelf .newConversation{background:#28292f;border-color:#404147;text-align:left}
#chatSearch{background:#1b1c21;border-color:#35363d;font-size:14px;padding:10px 12px}
.chatList{flex:1;overflow:auto;scrollbar-width:thin}
.chatList button{width:100%;text-align:left;background:none;border:none;padding:11px 12px;display:grid;gap:4px;margin-bottom:3px}
.chatList button[hidden]{display:none}
.chatList span,.chatTitle b{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0}
.chatList small{font-size:12px}
.chatList button[aria-pressed=true]{background:#352f29;color:#f5d6aa}
.chatList button:hover{background:#292a31}
.studioDesk .conversation{width:100%;max-width:900px;min-width:0}
.chatTop{padding:13px 0;max-height:52%;scrollbar-width:thin}
.chatTitle{display:flex;align-items:center;gap:10px;min-width:0;flex:1}
.chatMenu{margin:0;padding:0;border:none;background:none;position:static}
.chatMenu summary{padding:8px;list-style:none;letter-spacing:2px;color:var(--sub)}
.chatMenu>div{position:absolute;z-index:3;transform:translateX(-70%);display:grid;padding:4px;background:#28292f;border:1px solid #494950;border-radius:8px}
.chatMenu button{border:0;text-align:left}
.studioDesk .smallScreen{display:none}
.chatTop button,.intents button{font-size:13px}
.chatLog{padding:8px 12px 24px;overscroll-behavior:contain}
.chatLog .starters{max-width:615px;margin:auto;padding-top:clamp(24px,11vh,116px)}
.starters h1{font:400 clamp(30px,3vw,42px)/1.2 var(--serif);letter-spacing:-.03em;margin:10px 0}
.starters button.bare{color:#dcdbe1;border-bottom:1px solid var(--line);border-radius:0;width:100%;display:flex;justify-content:space-between}
.starters button.bare:after{content:'';width:6px;height:6px;border-right:1px solid var(--jade);border-top:1px solid var(--jade);margin-right:5px;transform:rotate(45deg)}
.chatLog .reply{padding:0 0 15px}
.reply strong{font-weight:620}
.reply .chatHeading{font-size:19px}
.reply .trace{margin:6px 0;padding:0;background:transparent;border:0}
.trace summary{font-size:13px;color:var(--sub);font-weight:450;padding-block:5px}
.trace>div{border-left:2px solid #4f4840;padding:1px 12px 8px;color:#c7c7ce;font-size:14px}
.trace ol{padding-left:22px;margin:6px 0}
.summaryText{white-space:pre-wrap;overflow-wrap:anywhere;line-height:1.55}
.trace .chips{max-height:145px;overflow:auto}
.replyTools button{font-size:13px;color:var(--sub);padding:4px 6px}
.live .replyText:after{display:inline-block;content:'';margin-left:5px;border-radius:50%;width:8px;height:8px;background:var(--jade)}
.composer{flex:none;padding:10px 0;max-height:60%;overflow:auto;scrollbar-width:thin}
.composeBox{padding:12px 14px;border-radius:16px;margin:6px 0}
.composeBox textarea{min-height:44px;max-height:20vh;field-sizing:content}
.composer .intents button{border-color:transparent;background:none;color:var(--sub)}
.intents button[aria-pressed=true]{background:#302c28;color:var(--jade)}
.composer .footerRow{gap:4px}
.providers,.footerRow .providers{margin:0}
.providers select,.composer .providers select{background:#222329;max-width:215px;font-size:13px}
.providers .siwc{display:inline-flex;align-items:center;gap:8px;background:white;border:1px solid #eee;color:#101010;border-radius:22px;font:550 14px/1.35 Arial,sans-serif;padding:9px 16px}
.providers .siwc:before{content:'';display:block;width:20px;height:20px;filter:invert(1);background:url(./studio-logo.svg) center/contain no-repeat}
.providers .siwc:hover{background:#ececec;color:#111}
.footerRow a,.revision a{color:var(--jade)}
.footerRow>.pair{order:5;flex:1 0 100%;max-height:25vh}
.pair p{margin:6px 0 12px}
.pair[hidden]{display:none}
@media(max-width:760px){
 .studioDesk{display:block}
 .studioDesk .smallScreen{display:inline-block}
 .chatShelf{display:none}
 .showShelf .chatShelf{display:flex;position:absolute;inset:0;z-index:5}
 .showShelf .conversation{visibility:hidden}
 .chatTitle{gap:3px}
 .chatTitle b{font-size:14px}
 .chatTop .bar{gap:3px}
 .chatTop button,.chatMenu summary{padding:7px}
 .chatTop>.between{gap:0}
 .chatLog{padding-inline:3px}
 .chatLog .starters{padding-top:30px}
 .chatLog .replyTools{gap:1px}
 .composer .providers{width:100%;justify-content:space-between}
 .composer .providers select{max-width:42%;padding:7px 5px}
 .composer .providers .siwc{font-size:13px;padding:8px 12px}
 .composer .composeBox{margin-block:5px}
 .composer .composeBox button{padding:11px}
 .composer textarea{font-size:16px}
 .composer .intents button{padding:7px}
 .composer .footerRow{gap:6px}
 .composer .intents{gap:0}
 .composer .intents select{max-width:48%}
}


dialog.deviceLogin[open]{margin:auto;padding:26px 28px;width:min(440px,calc(100vw - 28px));height:max-content;max-height:92dvh;overflow:auto;gap:15px;border-radius:16px;background:#202126;border:1px solid #404149;color:#f5f4f2;box-shadow:0 12px 55px #0006}
.deviceLogin::backdrop{background:#08090bc9}
.deviceLogin h2{font:32px/1.1 Georgia,serif;margin:0}
.deviceLogin p{font-size:15px;color:#dedee3}
.deviceLogin #approval[hidden]{display:none}
.deviceLogin .oneCode{background:#16171a;padding:12px;border-radius:8px;gap:6px}
.deviceLogin code{letter-spacing:.07em;color:#ffdcab;font-size:clamp(18px,5vw,25px);user-select:all;white-space:nowrap}
.deviceLogin .openChat{font-weight:600;display:block;margin:14px 0;padding:13px;border-radius:8px;color:#1b1916;background:#f0d7b0;text-decoration:none;text-align:center}
.deviceLogin small{display:block;color:#b9bac3;font-size:13px;line-height:1.55}
.deviceLogin #deviceHelp{padding-top:12px;border-top:1px solid #3b3b40}
.deviceLogin #cancelDevice{padding:5px;color:#dadbe1}
@media(max-width:425px){dialog.deviceLogin[open]{padding:20px}.deviceLogin #copyCode{padding:7px;font-size:12px}}

`
