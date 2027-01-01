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
button,input,textarea,select{font:inherit;color:inherit;max-width:100%;min-width:0;border-radius:6px;border:1px solid #c8d0c8;padding:9px 11px;background:white}
button{cursor:pointer;font-size:14px;font-weight:550;line-height:1.35;transition:background .12s}
button:hover{background:#e8eee8;color:var(--jade)}
button:disabled{opacity:.57;cursor:default}
button:focus-visible,input:focus,select:focus,textarea:focus,summary:focus-visible{outline:2px solid #d2854a;outline-offset:1px}
button.primary{color:white;background:var(--jade);border-color:transparent}
button.primary:hover{background:#174a43}
header .save{background:#f4dfb8;color:#24383a}
nav button,.bare,.ref{background:none;border:none}
nav button{white-space:nowrap;font-size:14px;border-bottom:3px solid transparent;padding:14px 0 11px;border-radius:0;color:var(--sub)}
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
.grid{display:grid;grid-template-columns:clamp(290px,26vw,375px) 1fr;height:100%}
aside{display:flex;flex-direction:column;min-height:0;gap:10px;background:#f1f1e9;padding:18px 15px 0;border-right:1px solid var(--line)}
aside .bar select{flex:1;}aside select{flex:none;font-size:14px}
aside .bar{gap:6px}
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
.chip,.badge{display:inline-block;font-size:12px;padding:4px 10px;border-radius:16px;background:var(--soft);border:none;color:#235650;overflow-wrap:anywhere}
.chip:hover,.selected{background:#235650;color:white}
.badge{background:#f4e7d0;color:#7c4828}
.fields,.cols{display:grid;grid-template-columns:1fr 1fr;gap:12px}
.fields{margin:20px 0}
.card,details,.notice{border:1px solid var(--line);background:#fffefa;border-radius:8px;padding:15px 18px;min-width:0;overflow-wrap:anywhere}
.card p,.card h3{margin-top:5px}
details{margin:10px 0}
summary{cursor:pointer;font-weight:570}
.notice{background:#f5ebd7;margin:12px 0}
.ref{padding:10px 0;width:100%;text-align:left;font-family:var(--serif);font-size:16px;font-weight:400;display:grid;grid-template-columns:76px 1fr;gap:8px;border-bottom:1px solid var(--line);overflow-wrap:anywhere}
.ref b{font:12px/1.8 ui-monospace,monospace;color:var(--jade)}
.bad{color:var(--rust)}
.track{position:relative;padding-left:28px;border-left:1px solid #9aada2;margin-left:10px;padding-bottom:13px}
.track:before{content:'';position:absolute;left:-6px;top:17px;width:11px;height:11px;border-radius:100%;background:var(--jade);box-shadow:0 0 0 4px var(--paper)}
.track .card{padding:15px 22px}
.track h3 button{font:inherit;text-align:left;padding:4px 0;color:var(--jade)}
.scroll{overflow:auto;max-height:62vh;border:1px solid var(--line);border-radius:8px;background:#fffefa}
table{width:100%;border-spacing:0;font-size:13px;text-align:center}
th,td{border-bottom:1px solid #e8e9df;padding:4px;white-space:nowrap}
th{background:#eff1ea;position:sticky;top:0;z-index:1}
th:first-child,td:first-child{position:sticky;left:0;text-align:left;background:#f3f1e9;max-width:210px}
th:first-child{z-index:2}
td:first-child button{max-width:200px;text-overflow:ellipsis;overflow:hidden}
td button{padding:6px 8px}
.dot{color:var(--jade);background:var(--soft);min-width:30px;border:0}
.dot.anchor{background:var(--jade);color:white}
td:has(.dot):hover .dot{background:#d6965f;color:#142d2a}
.plot th{text-transform:capitalize}
.plot td{vertical-align:top}
.plot td button{white-space:normal;text-align:left;width:100%;font-size:13px}
.plot td:not(:first-child) button{min-width:118px;background:hsl(var(--band) 35% 91%);border:0;border-left:3px solid hsl(var(--band) 32% 43%);margin:2px 0}
.plot td:not(:first-child) button:hover{background:#215d58;color:white}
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
 .grid{display:block}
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
`
