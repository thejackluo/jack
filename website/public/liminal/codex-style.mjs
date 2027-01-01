export const styles = `
:host{all:initial}
*{box-sizing:border-box}
dialog{
 --ink:#eff2f5;--sub:#b1bbc6;--paper:#191d23;--rail:#13171c;--soft:#242a32;--line:#343c46;
 --jade:#9edcd5;--selected:#233e41;--rust:#ffb4a2;
 --ui:DeskUI,system-ui,sans-serif;--serif:DeskText,Georgia,serif;
 color-scheme:dark;scrollbar-color:#58636f transparent;
 color:var(--ink);font:15px/1.5 var(--ui);background:var(--paper);width:100%;height:100%;
 max-width:none;max-height:none;inset:0;border:0;margin:0;padding:0;overflow:hidden
}
dialog[open]{display:flex;flex-direction:column}
header,nav,.bar,.chips,.hero,.tools,.between,.identity{display:flex;align-items:center;gap:10px}
/* One author toolbar. Keep the active tool visible in narrow windows. */
.moreTools{display:none}
.mast{display:flex;align-items:center;gap:clamp(12px,2vw,34px);padding:9px 22px;background:var(--rail);border-bottom:1px solid var(--line);flex:none}
header{display:contents}
.identity{gap:9px}
.identity svg{color:var(--jade)}
.identity strong{font:23px var(--serif)}
header .bar{order:3;justify-content:end;margin-left:auto}
header .bar button{white-space:nowrap}
header [data-do=exit]{background:transparent;border:0;display:grid;place-items:center;padding:9px}
nav{flex:1;overflow:auto;gap:3px;scrollbar-width:thin}
nav button{flex:none;padding:10px clamp(8px,.86vw,15px);white-space:nowrap;color:var(--sub);font-weight:500}
nav button.on{background:var(--selected);color:var(--jade)}
@media(max-width:1050px){
 .mast{flex-wrap:wrap;gap:3px 8px;padding:4px 14px 6px}
 .identity strong{font-size:20px}
 .identity svg{width:21px}
 header .bar{gap:4px;flex:1}
 nav{order:4;flex-basis:100%;scrollbar-width:none;scroll-padding:14px}
 nav button{padding:10px 12px}
}
@media(max-width:760px){
 .mast{padding-inline:10px}
 nav{display:grid;grid-template-columns:repeat(5,auto);gap:3px}
 nav button{padding:10px 4px;font-size:14px}
 nav .moreTools{display:block;grid-area:1/5}
 nav .moreTools:after{content:' ▾'}
 nav .moreTools[aria-expanded=true]:after{content:' ▴'}
 nav:not(:has(.moreTools[aria-expanded=true])) .extra{display:none}
 nav .extra{padding-inline:2px}
 nav [data-v=Threads]{grid-column:span 2}
 #sync{font-size:13px}
 header .bar:has([data-do=undoEdit]) #sync{display:none}
 header .bar button{padding:9px 8px;font-size:13px}
}
@media(max-width:365px){
 nav button{font-size:13px;padding-inline:2px}
 .mast{padding-inline:6px}
 .sceneJump button[data-do=index]{font-size:13px}
}
@media(max-height:500px){
 .mast{flex-wrap:nowrap}
 .identity,#sync{display:none}
 nav{order:2;flex:1}
 header .bar{flex:0 0 auto}
}

button,input,textarea,select{font:inherit;color:inherit;max-width:100%;min-width:0;border-radius:6px;border:1px solid #454650;padding:9px 11px;background:var(--soft)}
button{cursor:pointer;font-size:14px;font-weight:500;line-height:1.35;transition:background .12s}

button:disabled{opacity:.57;cursor:default}
::placeholder{color:var(--sub);opacity:1}
button:focus-visible,input:focus,select:focus,textarea:focus,summary:focus-visible{outline:2px solid var(--jade);outline-offset:1px}

nav button,.bare,.ref{background:none;border:none}

.bar,.chips,.tools,.between{flex-wrap:wrap}
.between{justify-content:space-between}
.tools{margin:14px 0}
.tools input{flex:1}
h1,h2,h3,p{margin:0;overflow-wrap:anywhere}
h1,h2,h3{font-family:var(--serif);font-weight:400;line-height:1.16}
h1{font-size:clamp(29px,3vw,40px);margin:0;line-height:1.28;text-wrap:balance}
h1+p{margin-top:7px}
h1 small{font:14px var(--ui);margin-left:5px;white-space:nowrap}
h2{font-size:26px;margin:22px 0 10px}
h3{font-size:21px}
small,.small,.muted{font-size:13px;color:var(--sub);overflow-wrap:anywhere}

.caps,.chapterStats{font-size:14px;line-height:1.5;color:var(--sub);font-weight:500;font-variant-numeric:tabular-nums}
main{flex:1;min-height:0;overflow:auto;scrollbar-gutter:stable}
aside{display:flex;flex-direction:column;min-height:0;gap:10px;border-right:1px solid var(--line)}
.list{overflow:auto;flex:1;padding-bottom:24px}
.item{border:0;width:100%;text-align:left;background:none;display:flex;align-items:center;gap:11px;padding:10px;word-break:break-word}
.item span{min-width:0;display:grid;gap:2px}
.item strong{font-size:15px;font-weight:580}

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
.chip{display:inline-block;font-size:13px;padding:4px 10px;border-radius:5px;background:var(--soft);border:none;color:#e0dfe5;overflow-wrap:anywhere}
.chip:hover,.selected{background:#235650;color:white}

.fields,.cols{display:grid;grid-template-columns:1fr 1fr;gap:12px}
.fields{margin:20px 0}
.card,details,.notice{border:1px solid var(--line);background:var(--soft);border-radius:8px;padding:15px 18px;min-width:0;overflow-wrap:anywhere}
.card p,.card h3{margin-top:5px}
details{margin:10px 0}
summary{cursor:pointer;font-weight:570}
.notice{background:var(--soft);margin:12px 0}
.ref{padding:10px 0;width:100%;text-align:left;font-family:var(--serif);font-size:16px;font-weight:400;display:grid;grid-template-columns:76px 1fr;gap:8px;border-bottom:1px solid var(--line);overflow-wrap:anywhere}
.ref b{font:12px/1.8 ui-monospace,monospace;color:var(--jade)}
.bad{color:var(--rust)}

.scroll{overflow:auto;max-height:62vh;border:1px solid var(--line);border-radius:8px;background:var(--soft)}
table{width:100%;border-spacing:0;font-size:13px;text-align:center}
th,td{border-bottom:1px solid var(--line);padding:4px;white-space:nowrap}
th{background:var(--soft);position:sticky;top:0;z-index:1}
th:first-child,td:first-child{position:sticky;left:0;text-align:left;background:var(--soft);max-width:210px}
th:first-child{z-index:2}
td:first-child button{max-width:200px;text-overflow:ellipsis;overflow:hidden}
td button{padding:6px 8px}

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

 .desktop{display:none}
 .mobile{display:inline-block}
 aside,article{height:100%}
 .grid.reading aside,.grid.browsing article{display:none}

 .sheet{padding:19px 16px 76px}
 .hero{position:relative;display:block;margin:19px 0}
 .portrait{float:right;width:95px;height:114px;margin:0 0 12px 12px}
 .hero:after{display:block;clear:both;content:''}
 .lead{font-size:18px}
 .fields,.cols{grid-template-columns:1fr}
 .fields{gap:8px}
 h2{font-size:23px}

 .card,details{padding:13px}
 .ref{grid-template-columns:63px 1fr}
 .tools{gap:6px}
 input,textarea,select,aside select{font-size:16px}
 td:first-child button{max-width:123px;padding-left:3px}
 .identity{gap:6px}

 .between{gap:6px}
}
@media(min-width:761px){.hero .portrait{order:2}.hero>div{flex:1}}

/* Author library and article pages */

dialog button:hover{background:#33414b;color:var(--ink)}
dialog button.primary,dialog .save{background:var(--jade);color:#112528}
dialog button.primary:hover,dialog .save:hover{background:#c1eee7;color:#102427}
main:has(.grid,.planner){overflow:hidden;scrollbar-gutter:auto}
.grid{display:grid;grid-template-rows:auto minmax(0,1fr);grid-template-columns:clamp(322px,30vw,430px) minmax(0,1fr);height:100%}
.grid :is(input,button){border-color:var(--line);background:var(--soft)}
.grid .bare,.grid .ref{background:transparent}
article .selected{color:var(--jade);background:var(--selected)}
.categories{grid-column:1/-1;display:flex;align-items:center;gap:3px;padding:7px 16px;overflow:auto;background:var(--paper);border-bottom:1px solid var(--line);scrollbar-width:thin}
.categories button,.group,.find,.pickerRow,.rowTitle{display:flex;align-items:center;gap:9px}
.categories button{flex:none;color:var(--sub);border:none;background:none;white-space:nowrap;padding:10px 14px;font-weight:500}
.categories [aria-pressed=true]{color:var(--jade);background:var(--selected)}
.categories svg{height:18px;width:18px}
aside{background:var(--rail);padding:0;gap:0;min-width:0}
.find{padding:16px 16px 10px}
.find input{flex:1;background:var(--soft);font-size:15px}
.find button{flex-shrink:0}
.pickerRow{margin:0 16px;padding:0 4px 0 0;background:var(--soft);border:1px solid var(--line);border-radius:8px;position:relative;overflow:hidden}
.pickerRow:before{content:'';position:absolute;inset:calc(50% - 15px) 38px calc(50% - 15px) 6px;background:var(--selected);border-radius:5px}
.pickerRow>div:last-child{display:grid}
.pickerRow button{font-size:18px;height:33px;padding:0;width:31px;background:none;border:0;color:var(--jade)}
.wheel{flex:1;min-width:0;position:relative;height:78px;scroll-snap-type:y mandatory;overflow-y:auto;overscroll-behavior:contain;scrollbar-width:none;padding:24px 0;mask-image:linear-gradient(transparent,#000 31%,#000 69%,transparent)}
.wheel:focus-visible{outline:2px solid var(--jade);outline-offset:-2px}
.wheel>div{height:30px;line-height:30px;scroll-snap-align:center;padding:0 14px;cursor:pointer;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:#cbcbd2;font-size:14px}
.wheel [aria-selected=true]{font-weight:600;color:var(--jade)}
aside>.between{padding:4px 16px}
aside .bare{color:var(--sub);font-size:13px;padding:8px 0 8px 9px}
.list{scrollbar-width:thin;overscroll-behavior:contain;scroll-padding-top:46px}
.list>p{padding:12px 16px}
.group{width:100%;text-align:left;justify-content:space-between;font-size:16px;font-weight:650;padding:13px 18px;border:0;border-bottom:1px solid var(--soft);border-radius:0;position:sticky;top:0;z-index:1}
.group small{margin-left:auto;font-weight:450}
.group i{width:9px;height:9px;transform:rotate(45deg);border-right:2px solid var(--sub);border-bottom:2px solid var(--sub);margin:-4px 3px 0 7px}
.group[aria-expanded=true] i{transform:rotate(225deg);margin-top:5px}
.grid .item{border-radius:0;border-bottom:1px solid var(--line);padding:15px 16px;gap:14px;background:none}
.grid .item.active{background:var(--selected);color:var(--jade)}
.item .rowTitle{display:flex;justify-content:space-between;gap:5px}
.item>span{flex:1;gap:5px}
.item em{font-size:13px;font-style:normal;background:#36363d;padding:2px 6px;border-radius:4px;color:#dddde1}
.item small{font-size:13.5px;line-height:1.45;font-weight:400;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden}
.thumb{height:54px;width:54px;border-radius:14px;background:var(--soft);color:#999aa6;object-position:top}
.thumb svg{width:26px;height:26px}
article{container-type:inline-size;scroll-padding-top:18px;scrollbar-width:thin;overscroll-behavior:contain}
article .sheet{padding:24px clamp(20px,5cqw,56px) 100px}
form .cols#fields label:has([rows="6"]){grid-column:1/-1}
form .cols#fields textarea{font-size:15px;line-height:1.55}
button:focus-visible{outline-offset:-2px}
#query::placeholder{color:#aaaab5}
article .chip{color:#e0dfe5;border:1px solid #3b3c44;border-radius:6px;padding:6px 10px;font-size:13px}

.trail:not(:empty){display:flex;gap:8px;align-items:center}
.entryHead{border-bottom:1px solid var(--line);padding-bottom:20px;margin:6px 0 24px;gap:14px}
.entryHead>div:first-child{min-width:0;flex:1 1 270px}
.entryHead .muted{margin:5px 0 0;font-size:14px}
.wiki .prose,.wiki .lead{font:16px/1.74 var(--ui);color:#d2dae2;margin:0 0 1em;max-width:70ch}
.wiki .lead{font-size:17px;color:var(--ink)}
.bio{display:grid;grid-template-columns:minmax(0,1fr) 32%;column-gap:5%;align-items:start;grid-template-rows:auto 1fr}
.profile{grid-column:2;grid-row:1/3;min-width:0;border-radius:8px;overflow:hidden;background:var(--soft)}
#portrait{display:block;width:100%;aspect-ratio:4/5;object-fit:cover;object-position:center 12%;background:#666d7c}
.gallery{display:flex;gap:6px;padding:9px}
.gallery button{padding:0;flex:1;overflow:hidden;background:#39383d;border:2px solid transparent}
.gallery button[aria-pressed=true]{border-color:var(--jade)}
.gallery img{width:100%;aspect-ratio:1;object-fit:cover;object-position:top;display:block}
dl{margin:0}
dl div{display:flex;justify-content:space-between;gap:10px;align-items:baseline;padding:10px 13px;border-top:1px solid var(--line);font-size:13px;overflow-wrap:anywhere;flex-wrap:wrap}
dt{color:#b6b5c1}
dd{margin:0}
blockquote{margin:0 0 20px;font:21px/1.5 var(--serif);color:var(--jade);overflow-wrap:anywhere}
blockquote button{color:var(--sub);font:13px var(--ui);padding:5px}
.contents{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));border-top:1px solid var(--line);padding:14px 0;gap:3px 8px}
.contents b{grid-column:1/-1;padding:2px 4px 7px;font-size:14px}
.contents button{text-align:left;font-size:14px;color:var(--jade);padding:7px 4px;font-weight:500;overflow-wrap:anywhere}
.wiki h2{border-bottom:1px solid var(--line);padding:0 0 10px;margin:34px 0 16px;font-size:26px}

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
 .contents{padding:10px}
 .contents button{min-height:36px}
}
@media(max-width:760px){
 .grid{grid-template-columns:minmax(0,1fr)}
 .categories{display:grid;grid-template-columns:auto auto auto auto;gap:2px;padding:5px 8px}
 .categories button{padding:10px 2px;font-size:13px;justify-content:center}
 .categories svg{display:none}
 article .sheet:has(.entryHead+.wiki){display:grid;grid-template-columns:1fr auto;align-items:center}
 .entryHead:has(+.wiki){display:contents}
 .entryHead>div:first-child{grid-column:1/-1;grid-row:2;margin:16px 0}
 .entryHead .bar{grid-area:1/2}
 .trail{grid-area:1/1;flex-wrap:wrap}
 article .sheet>.wiki,article .sheet>.hero{grid-column:1/-1}
 .trail button{padding:9px 5px}
 .entryHead .bar button{font-size:14px}
 .entryHead .muted{margin:4px 0}

 .grid .item{padding:14px;gap:12px}



 article .bar{gap:5px}
 article .between button{padding:8px;font-size:13px}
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

dialog .ref{grid-template-columns:145px 1fr;padding-block:14px}
dialog .ref b{font:500 13px/1.5 var(--ui)}
dialog [aria-pressed=true]:not(.categories button,.gallery button,.heat button,.wordBars button){background:var(--selected);color:var(--jade);border-color:transparent}
.planner{display:grid;grid-template-columns:clamp(245px,24vw,340px) minmax(0,1fr);height:100%}
.planner aside{padding:22px 0 0;gap:5px}
.chapters>.between{padding:0 20px;font-size:17px}
.chapters>b{margin-inline:20px;color:var(--sub);font-size:13px;font-weight:400}
.chapters>div:last-child{overflow:auto;scrollbar-width:thin;padding:12px 9px 20px}
.chapters button[data-do]{display:flex;align-items:baseline;gap:12px;width:100%;text-align:left;padding:12px 11px;background:transparent;border:0;font:14px/1.5 var(--ui);overflow-wrap:anywhere}
.chapters .no{flex:none;color:var(--sub);width:24px;font-variant-numeric:tabular-nums}
.chapters [aria-pressed=true] .no{color:inherit}
.chapters .between button[data-do]{display:none}
.chapters button[data-do=addChapter]{color:var(--jade);margin-top:8px}
.chapters button[data-do=storyline]{text-transform:capitalize}
.chapters button[data-do]:hover,.grid .item:hover,.grid button.bare:hover,.grid .categories button:hover{background:#33414b;color:var(--ink)}

.planPage{overflow:auto;padding:36px max(5%,(100% - 1120px)/2) 85px;scroll-padding-top:12px}
.planPage>*{max-width:870px;margin-inline:auto}
.dek{font:20px/1.6 var(--serif);color:#dad9d7;margin-bottom:20px}

.sceneLine .bare,.worldEvent .bare,.planPage .bare,.eventBody .bare,.readout .bare,.reply .bare{color:var(--jade);text-align:left;padding-inline:4px}
.sceneLine details,.eventBody details{background:none;border:0;padding:6px 0;font-size:14px;color:#c5c6ce}

.flow{max-width:965px}
.flow .tools{gap:6px}
.flow .follow{background:none;padding:11px 14px;margin-bottom:15px}
.eventsList{margin-top:22px;border-left:1px solid var(--line);padding-left:22px;margin-left:5px}
details.beat{background:none;border-radius:0;padding:0;border:0;border-top:1px solid var(--line);margin:0;position:relative}
.beat>summary{display:grid;gap:5px;padding:20px 34px 20px 0;list-style:none}
.beat>summary::-webkit-details-marker{display:none}
.beat>summary:before{content:'';position:absolute;top:24px;left:-27px;width:7px;height:7px;border-radius:50%;background:#27272c;border:1px solid var(--jade)}
.beat[open]>summary:before{background:var(--jade)}
.beat>summary:after{content:'+';font:22px/1 system-ui;position:absolute;right:5px;top:25px;color:var(--sub)}
.beat[open]>summary:after{content:'−'}
.beat summary small{color:var(--jade);font-weight:450}
.beat summary strong{font:26px/1.25 var(--serif)}
.beat>summary:hover strong{color:var(--jade)}
.beat summary span,.eventBody p,.worldEvent p{color:#cacbd3;line-height:1.72;font-weight:400;white-space:pre-line}
.beat[open]>summary :is(strong,span){display:none}
.beat[open]>summary{padding-bottom:6px}
.eventBody{padding:0 12px 24px 0;max-width:780px}
.eventBody h3{font:600 14px/1.5 var(--ui);color:#efeff0;margin:13px 0 4px}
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
.chartScroll,.heatScroll{overflow:auto;scrollbar-width:thin;border:1px solid var(--line);border-radius:8px;margin:16px 0;max-height:58vh;background:var(--soft)}
.wordBars{display:flex;position:relative;height:180px;margin:20px 20px 36px;border-bottom:1px solid #53606d}
.wordBars i{position:absolute;height:2px;background:#d8aa6a;width:100%;z-index:1;pointer-events:none}
.wordBars button{padding:0;position:relative;display:flex;align-items:end;justify-content:center;height:100%;flex:1;background:none;border:none}
.wordBars span{display:block;background:var(--jade);width:min(34px,68%);border-radius:2px 2px 0 0}
.wordBars button[aria-pressed=true] span{background:#ffde9a}
.wordBars small{position:absolute;bottom:-24px;white-space:nowrap;font-weight:400;font-size:13px}
.heat{width:100%;font-variant-numeric:tabular-nums}
.heat th,.heat td{padding:2px}
.heat th{font-weight:500;padding:8px 4px;color:#dedde2}
.heat td:first-child,.heat th:first-child{text-align:left;padding:4px 10px}
.heat td:first-child span{float:right;color:#bbc1cc;line-height:32px}
.heat td:first-child button{max-width:min(160px,35vw);white-space:normal;overflow-wrap:anywhere;text-align:left;font-weight:500}
.heat td:not(:first-child) button{width:100%;min-width:34px;height:33px;padding:0;font-size:13px;background:color-mix(in srgb,var(--jade) var(--level),#282931);border:none;border-radius:3px;color:#17181b}
.heat td:not(:first-child) button:disabled{color:#82848e}
.heat td:not(:first-child) button:hover{outline:2px solid var(--jade)}
.strips td:not(:first-child) button{min-width:8px;border-radius:0}
.strips td:not(:first-child){padding:3px 0}
.strips th:not(:first-child){font-size:13px}
.strips td:not(:first-child) button:not(:disabled){border-radius:1px}
.readout{padding:5px 12px;background:var(--soft);border-radius:5px}
#mentions{padding-bottom:32px}
/* Conversation */
.conversation{display:flex;flex-direction:column;max-width:860px;margin:auto;height:100%;padding:0 24px;min-height:0}
.chatTop{border-bottom:1px solid var(--line);padding:16px 0;max-height:55%;overflow:auto;flex:none}
.chatTop h2{margin:3px 0;font-size:24px}
.context{margin:18px 0 0;padding:14px;background:var(--soft)}
.context .muted{margin:6px 0}
.chatLog{overflow:auto;flex:1;min-height:0;scrollbar-width:thin;padding:12px}

.userText,.replyText{white-space:pre-wrap;overflow-wrap:anywhere;font-size:16px;line-height:1.7}
.userText{background:var(--soft);border-radius:15px 15px 2px 15px;padding:10px 17px;max-width:83%;width:fit-content;margin:18px 0 26px auto}
.replyText{margin:7px 0 14px}
.replyText button{padding:0;color:var(--jade)}
.composer{padding:10px 0 18px}
.composer .bar{gap:4px}
.composer :is(select,button){padding:7px 9px;font-size:13px}
.composer select{max-width:36%}
.composer select:last-child{margin-left:auto}
.composeBox{display:flex;align-items:end;background:var(--soft);border:1px solid #484950;border-radius:14px;padding:10px;margin:9px 0;gap:10px}
.composeBox:focus-within{border-color:var(--jade)}
.composeBox textarea{background:none;resize:none;outline:none;border:none;padding:4px;line-height:1.5;min-height:50px;font-size:16px}
.composeBox button{padding:10px 22px}
.composer small{font-size:13px}
@media(max-width:760px){
 .planner{display:flex;flex-direction:column}
 .planner .chapters{padding:0;display:block;height:auto;flex:none}
 .planner:not(.writing) .chapters>.between{display:none}
 .planner:not(.writing) .chapters>div:last-child{display:flex;padding:5px 10px;scrollbar-width:none}
 .chapters button[data-do=storyline]{flex:none;width:auto}

 .planPage{padding:22px 15px 85px}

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
 .composer small{font-size:13px;line-height:1.4;display:block}
 .composer select{max-width:112px}
 .composeBox button{padding:9px 13px}
 .composeBox{margin:6px 0}
 .starters{padding-top:19px}
 .context{padding:8px}
 .heat td:first-child{padding:3px 6px}
 .heat td:first-child button{padding-inline:3px;font-size:13px;max-width:29vw}
 .heat th:first-child{font-size:13px}
}

.writing{grid-template-columns:clamp(225px,21vw,305px) minmax(0,1fr)}
.paperColumn{display:flex;flex-direction:column;min-height:0;min-width:0;flex:1}
.sceneJump,.sceneJump>div{display:flex;align-items:center;gap:6px;min-width:0}
.sceneJump{justify-content:space-between;padding:8px 3%;border-bottom:1px solid var(--line);background:var(--paper)}
.sceneJump>div{position:relative;overflow:auto;scrollbar-width:thin}
.sceneJump button{flex:none;background:none;border:none;white-space:nowrap;color:var(--sub);padding:8px 10px;font-size:13px}
.sceneJump button[aria-pressed=true]{color:var(--jade);background:var(--selected)}
.writing .planPage{flex:1;overflow-anchor:none;padding:38px 5% 110px}
.writing .planPage>*{max-width:1090px}
.writing .chapterHeading,.proseEdit,.measureText,.storyQuestion{display:block;border:0;background:transparent;resize:none;padding:0;min-height:0;border-radius:0;overflow:hidden;color:var(--ink);font-weight:400;caret-color:var(--jade)}
.writing .chapterHeading,.storyQuestion{width:100%;font:400 clamp(30px,3vw,42px)/1.3 var(--serif);margin:0;overflow-wrap:anywhere}
.storyQuestion{margin:10px 0 20px;font-size:clamp(26px,2.4vw,36px)}
.chapterStats{margin-top:6px;margin-bottom:26px;padding-bottom:22px;border-bottom:1px solid var(--line)}
.writing .chapterHeading:focus,.proseEdit:focus,.storyQuestion:focus{outline:none}
.writing .chapterHeading:focus,.storyQuestion:focus{color:var(--jade)}
.leaf:focus-within .caps{color:var(--jade)}

.leaf{display:grid;grid-template-columns:minmax(0,1fr) clamp(186px,21%,255px);gap:5%;padding-bottom:34px;scroll-margin-top:12px}
.leaf+.leaf{border-top:1px solid var(--line);padding-top:18px}
.leaf .between{margin-bottom:12px}
.leaf .between .bare,.margin .bare{font-size:13px;padding-block:6px}
.leaf :is(.proseEdit,.measureText){font:400 clamp(18px,1.42vw,21px)/1.72 var(--serif);color:#e3e7ec}
.margin{margin:0;padding:0;align-self:start;background:none;border:none;color:var(--sub);font-size:14px;line-height:1.6}
.margin summary{font-weight:500;padding-block:6px;margin-bottom:12px}
.margin .bare{color:var(--jade)}
.margin p{margin:0 0 10px;white-space:pre-line}
.margin>div .bare{font-weight:bold;font-size:14px;color:#d9d7d4}
.margin>.names .bare{font-weight:400;font-size:13px;color:var(--sub)}
.focused .margin,.focused .chapters{display:none}
.focused,.focused .leaf{grid-template-columns:minmax(0,1fr)}
.focused .planPage>*{max-width:735px}
.threadName{margin-right:8px}
.threadName:first-letter{text-transform:uppercase}
.providers{margin:6px 0}
.pair{padding:10px 14px;background:var(--soft);font-size:14px;max-height:30vh;overflow:auto}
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
 .margin{border-top:1px solid var(--line);border-radius:0;padding-top:8px}
 .margin .names{display:none}
}
@media(max-width:760px){
 .writing .planPage{padding:19px 18px 90px}
 .chapterStats{margin-bottom:13px;padding-bottom:14px}
 .writing .chapters{display:none}
 .writing.indexOpen .chapters{display:flex;flex:1;padding-top:16px;gap:4px}
 .writing.indexOpen .paperColumn{visibility:hidden}
 .writing.indexOpen{position:relative}
 .writing.indexOpen .chapters{position:absolute;inset:0;z-index:2}
 .focused .sceneJump [data-do=index]{display:none}
 .chapters .between button[data-do]{display:block;width:auto}
 .sceneJump [data-do=index]{color:var(--ink)}
 .sceneJump>div{flex:1;scrollbar-width:none;gap:2px;scroll-snap-type:x proximity}
 .sceneJump>div button{min-width:32px;padding-inline:4px}
 .sceneJump>div button{scroll-snap-align:start}
 .sceneJump button:is([data-do=index],[data-do=focusMode]){padding-inline:6px}
 .sceneJump button{min-height:40px}
 .leaf .between{margin-bottom:8px}
 .focused .chapters{display:none}
 .sceneJump{padding:5px 6px;gap:4px}
 .sceneJump button{font-size:14px}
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
.chatShelf .newConversation{background:var(--soft);border-color:#404147;text-align:left}
#chatSearch{background:#1b1c21;border-color:var(--line);font-size:14px;padding:10px 12px}
.chatList{flex:1;overflow:auto;scrollbar-width:thin}
.chatList button{width:100%;text-align:left;background:none;border:none;padding:11px 12px;display:grid;gap:4px;margin-bottom:3px}
.chatList button[hidden]{display:none}
.chatList span,.chatTitle b{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0}
.chatList small{font-size:13px}
.chatList button[aria-pressed=true]{background:var(--selected);color:var(--jade)}
.chatList button:hover{background:#292a31}
.studioDesk .conversation{width:100%;max-width:900px;min-width:0}
.chatTop{padding:13px 0;max-height:52%;scrollbar-width:thin}
.chatTop:has(.context[hidden]){overflow:visible}
.chatTitle{display:flex;align-items:center;gap:10px;min-width:0;flex:1}
.chatMenu{margin:0;padding:0;border:none;background:none;position:static}
.chatMenu summary{padding:8px;list-style:none;letter-spacing:2px;color:var(--sub)}
.chatMenu>div{position:absolute;z-index:3;transform:translateX(-70%);display:grid;padding:4px;background:var(--soft);border:1px solid #494950;border-radius:8px}
.chatMenu button{border:0;text-align:left}
.studioDesk .smallScreen{display:none}
.chatTop button,.intents button{font-size:13px}
.chatLog{padding:8px 12px 24px;overscroll-behavior:contain}
.chatLog .starters{max-width:605px;margin:auto;padding-top:clamp(24px,10vh,105px)}
.subject{display:flex;align-items:center;gap:18px;margin-bottom:28px}
.subject>div{min-width:0}
.subjectArt{width:72px;height:82px;object-fit:cover;object-position:top;border-radius:8px;background:var(--soft)}
.subject h1{font-size:clamp(26px,3vw,36px)}
.subject p{margin:6px 0 0;font-size:14px}
.starters button.bare{align-items:center;text-align:left;gap:18px;padding:16px 3px;font-size:16px;font-weight:400}
.starters button.bare:after{flex:none}

.starters button.bare{color:#dcdbe1;border-bottom:1px solid var(--line);border-radius:0;width:100%;display:flex;justify-content:space-between}
.starters button.bare:after{content:'';width:6px;height:6px;border-right:1px solid var(--jade);border-top:1px solid var(--jade);margin-right:5px;transform:rotate(45deg)}
.chatLog .reply{padding:0 0 15px}
.reply strong{font-weight:620}
.reply .chatHeading{font-size:19px}
.reply .trace{margin:6px 0;padding:0;background:transparent;border:0}
.trace summary{font-size:13px;color:var(--sub);font-weight:450;padding-block:5px}
.trace>div{border-left:2px solid var(--line);padding:1px 12px 8px;color:#c7c7ce;font-size:14px}
.trace ol{padding-left:22px;margin:6px 0}
.summaryText{white-space:pre-wrap;overflow-wrap:anywhere;line-height:1.55}
.trace .chips{max-height:145px;overflow:auto}
.replyTools button{font-size:13px;color:var(--sub);padding:4px 6px}

.composer{flex:none;padding:10px 0;max-height:60%;overflow:auto;scrollbar-width:thin}
.composeBox{padding:12px 14px;border-radius:16px;margin:6px 0}
.composeBox textarea{min-height:44px;max-height:20vh;field-sizing:content}
.composer .intents button{border-color:transparent;background:none;color:var(--sub)}
.intents button[aria-pressed=true]{background:var(--selected);color:var(--jade)}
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
 .chatTitle{min-width:110px}
 #chatState:empty{display:none}
 .chatTop .bar{gap:3px}
 .chatTop button,.chatMenu summary{padding:7px}
 .chatTop>.between{gap:8px}
 .chatLog{padding-inline:3px}
 .chatLog .starters{padding-top:22px}
 .subject{gap:12px;margin-bottom:16px}
 .subjectArt{width:54px;height:62px}
 .subject p{font-size:13px}
 .starters button.bare{padding-block:14px;font-size:15px}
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

dialog.deviceLogin[open]{margin:auto;padding:26px 28px;width:min(440px,calc(100vw - 28px));height:max-content;max-height:92dvh;overflow:auto;gap:15px;border-radius:16px;background:var(--soft);border:1px solid #404149;color:#f5f4f2;box-shadow:none}
.deviceLogin::backdrop{background:#08090bc9}
.deviceLogin h2{font:30px/1.25 var(--serif);margin:0}
.deviceLogin p{font-size:15px;color:#dedee3}
.deviceLogin #approval[hidden]{display:none}
.deviceLogin .oneCode{background:var(--rail);padding:12px;border-radius:8px;gap:6px}
.deviceLogin code{letter-spacing:.07em;color:var(--jade);font-size:clamp(18px,5vw,25px);user-select:all;white-space:nowrap}
.deviceLogin .openChat{font-weight:600;display:block;margin:14px 0;padding:13px;border-radius:8px;color:#1b1916;background:var(--jade);text-decoration:none;text-align:center}
.deviceLogin small{display:block;color:#b9bac3;font-size:13px;line-height:1.55}
.deviceLogin #deviceHelp{padding-top:12px;border-top:1px solid #3b3b40}
.deviceLogin #cancelDevice{padding:5px;color:#dadbe1}
@media(max-width:425px){dialog.deviceLogin[open]{padding:20px}.deviceLogin #copyCode{padding:7px;font-size:13px}}

/* A continuous article, with metadata out of the reading column. */
.visualSheet{display:grid;grid-template-columns:minmax(0,1fr) clamp(220px,23vw,300px);column-gap:clamp(30px,5vw,80px);align-items:start;max-width:1180px;padding-top:0}
.editorTop{grid-column:1/-1;position:sticky;top:0;background:var(--paper);z-index:3;padding:10px 0 6px;border-bottom:1px solid var(--line)}
.editorTop select{font-size:14px;padding:7px;background:var(--rail)}
.editorTop .between{margin-bottom:6px}
.formatBar{display:flex;align-items:center;gap:3px;flex-wrap:wrap}
.formatBar button{background:transparent;border:0;border-radius:4px;padding:7px 10px;min-width:36px;height:36px;color:var(--sub)}
.formatBar button:is(:hover,:focus-visible):enabled,.formatBar [aria-pressed=true]{color:var(--jade);background:var(--selected)}
.formatBar [data-format=bold]{font-weight:750;font-size:17px}
.formatBar [data-format=italic]{font:italic 600 18px var(--serif)}
.formatBar :is([data-format=undo],[data-format=redo]){font:22px/1 system-ui;padding-block:4px}
.wiki h2 .sectionEdit{font:500 14px/1.35 var(--ui);color:var(--jade);vertical-align:middle;margin-left:8px;padding:6px 9px}
.folio .docSlot{scroll-margin-top:170px}
.folio,.articleTools{min-width:0;padding-top:27px}
.articleTitle,.eventTitle{display:block;width:100%;font:400 clamp(30px,3vw,40px)/1.28 var(--serif);padding:0;resize:none;overflow:hidden;border:none;background:transparent;min-height:0;caret-color:var(--jade);margin:0 0 14px;scroll-margin-top:114px}
.eventTitle{font-size:26px;margin:4px 0 9px}
.eventBody .formatBar{border-block:1px solid var(--line);margin:0 0 12px;padding:3px 0}
.eventMeta{margin:14px 0}
.eventMeta summary,.articleTools summary{cursor:pointer;color:var(--sub);padding:10px 0;font-weight:550;font-size:15px}
.folio h2{margin:32px 0 8px;padding-bottom:8px;font-size:24px;border-bottom:1px solid var(--line)}
.docSlot .ProseMirror{position:relative;white-space:break-spaces;overflow-wrap:anywhere;word-wrap:break-word;min-height:2.4em;font:400 clamp(17px,1.3vw,19px)/1.72 var(--serif);color:var(--ink);padding:5px 0;caret-color:var(--jade);scroll-margin-top:122px}
.docSlot .ProseMirror:focus{outline:1px solid var(--line);outline-offset:6px}
.docSlot .ProseMirror p{font:inherit;color:inherit;white-space:inherit}
.ProseMirror-hideselection *::selection{background:transparent}
.richText{overflow-wrap:anywhere}
:is(.richText,.ProseMirror) p+p{margin-top:1em}
:is(.richText,.ProseMirror) li p{margin:0}
:is(.richText,.ProseMirror) li{margin-block:5px}
:is(.richText,.docSlot) a{color:var(--jade);text-underline-offset:3px}
:is(.richText,.docSlot) blockquote{margin:1em 1.4em;font-style:italic;color:var(--sub)}
.richText h3,.docSlot .ProseMirror h3{margin:18px 0 7px;font:600 19px/1.5 var(--ui)}
.ProseMirror p:only-child:has(>br.ProseMirror-trailingBreak:only-child)::before{content:'Start writing…';color:var(--sub);float:left;height:0;pointer-events:none}
.articleTools{height:auto;overflow:visible;gap:0;border:0;scroll-margin-top:110px}
.articleTools .editorPicture{width:100%;max-height:230px;object-fit:cover;object-position:center 25%;border-radius:6px;margin-bottom:12px}
.articleTools details{border-bottom:1px solid var(--line);padding-bottom:6px}
.articleTools details[open] summary{color:var(--ink)}
.articleTools :is(label,input,select,textarea):not(.check,[type=checkbox]){width:100%;font-size:14px}
.articleTools label:not(.check){margin:6px 0 13px;color:var(--sub)}
.articleTools :is(input,textarea,select){color:var(--ink);background:var(--rail);border-color:var(--line)}
.articleTools .bad{margin-top:10px;align-self:start}
dialog.linkChooser[open]{margin:auto;padding:20px;width:min(440px,92vw);height:min(530px,75dvh);gap:12px;border:1px solid var(--line);border-radius:10px}
.linkChooser::backdrop{background:#08090bc9}
.linkOptions{display:grid;align-content:start;overflow:auto;gap:2px;padding:3px}
.linkOptions button{text-align:left;overflow-wrap:anywhere}
#autoContext{max-height:12vh;overflow:auto;margin:0 0 4px}
#autoContext button{color:var(--jade);padding:4px 7px;text-align:left;overflow-wrap:anywhere}
.deviceLogin .check input{flex:0 0 16px}
.deviceLogin .check{align-items:flex-start;color:var(--ink);font:14px/1.5 var(--ui)}
@media(max-width:760px){
 .visualSheet{grid-template-columns:minmax(0,1fr)}
 .editorTop :is(.between,.bar){gap:4px}
 .editorTop :is(button,select){padding-inline:5px}
 .editorTop select{max-width:34vw}
 .formatBar{gap:0}
 .formatBar button{min-width:30px;padding-inline:5px;font-size:14px}
 .folio{padding-top:20px}
 .articleTools .editorPicture{display:none}
 .articleTools :is(input,textarea,select):not([type=checkbox]){font-size:16px}
 .eventBody{padding-right:0}
}
@media(max-width:385px){
 .formatBar button{min-width:27px;padding-inline:4px}
 .formatBar [data-format=heading]{font-size:0}
 .formatBar [data-format=heading]:after{content:'H';font:600 16px var(--ui)}
}
@media(max-height:500px){.editorTop{position:static}}

/* Studio writing and review */
.leaf .sceneStudio{gap:4px}
.leaf .sceneStudio button{padding-inline:7px}
[data-do=writeTarget],.sceneStudio [data-do=writeTarget],.composer .intents [data-do=writeTarget]{color:var(--jade)}
.leaf .sceneStudio [data-do=revise]{color:var(--sub)}
dialog.writerPopup[open]{margin:auto;padding:0;width:min(540px,94vw);height:max-content;max-height:90dvh;border:1px solid #444d58;border-radius:12px;overflow:auto;background:var(--paper)}
.writerPopup::backdrop{background:#080b0fbd}
.writerPopup .popupHead{border-bottom:1px solid var(--line);padding:14px 20px;gap:6px;flex:none}
.popupHead h2{margin:0;font:24px/1.3 var(--serif)}
.targetBody,.reviewContent{padding:18px 23px;overflow:auto;min-height:0}
.targetSelect{flex-wrap:nowrap}
.targetSelect [name=writeChapter]{flex:1}
.targetSelect [name=writeScene]{width:auto}
.rangePreview,.bookEdge,.writingStart p{white-space:pre-wrap;overflow-wrap:anywhere;font:16px/1.6 var(--serif);color:var(--sub);margin:18px 0}
.rangePreview{max-height:17dvh;overflow:auto;padding-right:4px}
.targetButtons{display:grid}
.targetButtons button{display:flex;align-items:center;justify-content:space-between;border:0;border-top:1px solid var(--line);border-radius:0;text-align:left;background:transparent;padding:13px 6px;font-size:16px}
.targetButtons small,.otherStory small,.writingHead small{display:block;color:var(--sub);font-weight:400;margin-top:3px}
.targetButtons button span+span{font-size:23px;color:var(--jade)}
.otherStory{border-top:1px solid var(--line);padding:12px 6px 6px}
.otherStory button{color:var(--jade);padding:4px 0;font-size:15px}
.writingHead{display:flex;align-items:center;justify-content:space-between;margin-top:10px;gap:7px}
.writingHead>div:first-child{min-width:0;overflow-wrap:anywhere}
.writingHead .bar{flex:none;gap:0}
.writingHead button{color:var(--jade)}
.writingHead small{max-width:45ch;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.chatLog .writingStart{padding-top:clamp(18px,5vh,58px)}
.writingStart h1{font-size:clamp(25px,2.4vw,34px)}
.writingStart p:empty,.bookEdge:empty,.reviewWarning:empty{display:none}
.writingStart p{max-height:9em;overflow:auto}
.turnOptions{display:grid;align-items:start;gap:4px;margin:12px 0}
.turnOptions button{color:var(--jade);padding:10px 12px;text-align:left;border:1px solid var(--line);width:fit-content;overflow-wrap:anywhere;line-height:1.55}
.chatLog .draftText,.reviewContent textarea,.storyPages{font:18px/1.7 var(--serif);white-space:pre-wrap;overflow-wrap:anywhere}
dialog.reviewDraft[open],dialog.readStory[open]{width:min(820px,94vw)}
.reviewContent textarea{display:block;width:100%;margin-top:12px;resize:vertical;min-height:175px;background:var(--rail);caret-color:var(--jade)}
.reviewActions{border-top:1px solid var(--line);justify-content:flex-end;padding:12px 20px}
.reviewWarning{margin-top:10px;color:var(--rust)}
.reviewContent #diff{padding-top:10px;font-family:var(--serif)}
.context .material textarea{font-size:16px}
.composer:has(.writingModes){overflow:auto;max-height:46dvh;flex:none}
@media(max-width:760px){
 .writingHead{align-items:flex-start;margin-top:5px;font-size:14px}
 .writingHead .bar{display:grid}
 .writingHead .bar button{padding:4px 7px;text-align:right}
 .chatLog .writingStart{padding-top:18px}
 .chatLog .writingStart button.bare{font-size:15px;line-height:1.48;padding-block:12px}
 .writerPopup .popupHead,.reviewActions{padding:10px 13px}
 .targetBody,.reviewContent{padding:14px}
 .reviewActions{gap:3px}
 .reviewActions button{padding-inline:8px}
 .targetSelect select{font-size:16px}
 .sceneStudio button{min-height:36px}
 .leaf .between{gap:3px}
 .leaf .sceneStudio{margin-left:auto}
 .writingStart p{margin-block:10px}
 .chatTop:has(.writingHead){overflow:auto}
 .chatTop:has(.writingHead .bar) .chatMenu>div{position:fixed;right:10px;transform:none}
}
@media(max-height:520px){
 .chatTop:has(.writingHead) .writingHead{display:none}
 .composer:has(.writingModes){max-height:40dvh}
}
.chatTitle button{flex:none}
.resumeWriting{color:var(--jade);padding-inline:0;margin-top:8px;max-width:100%;text-align:left;overflow-wrap:anywhere}
.reviewContent textarea{field-sizing:content;min-height:120px;max-height:47dvh}
@media(max-width:760px){
 .chatTitle:has(button){min-width:0}
 .chatTitle button{padding-inline:2px}
 .writingHead>.bar button{line-height:1.55}
 .chatLog .writingStart button.bare{padding-block:10px}
 .chatLog .writingStart p{max-height:7em}
}
`
