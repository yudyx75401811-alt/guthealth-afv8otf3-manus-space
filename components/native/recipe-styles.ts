// The site's own visual recipe, written by the design stage and owned by the
// site's engineer from then on. PageRenderer links it in every page's <head>;
// the platform ships no stylesheet of its own, so the site's look is this
// recipe and the styles its engineer writes. Rules that fetch, execute or
// cover the page are not allowed in it.
export const recipeStyles: string = `
:root{--background:#f2f5f3;--surface:#ffffff;--text:#14262b;--accent:#0e3b45;--accent-ink:var(--surface);--secondary:#c22b2b;--band:#0e3b45;--band-ink:#eef3f2;--band-soft:#dbe6e4;--muted:#4e6165;--field:#7d8f90;--tint:#e8eeea;--font:"Noto Sans SC","PingFang SC","Microsoft YaHei","Source Han Sans SC",system-ui,sans-serif;--step-1:15px;--step-2:17px;--step-3:21px;--step-4:30px;--step-5:44px;--sp-1:8px;--sp-2:12px;--sp-3:20px;--sp-4:32px;--sp-5:56px;--sp-6:88px;--radius:10px;--radius-ctl:8px;--container:1200px}
*,*::before,*::after{box-sizing:border-box}
html{color-scheme:light}
body{margin:0;background:var(--background);color:var(--text);font:400 var(--step-2)/1.75 var(--font);-webkit-font-smoothing:antialiased;overflow-wrap:anywhere}
h1,h2,h3,h4{margin:0;font-weight:700;line-height:1.3;letter-spacing:0;text-wrap:balance}
h1{font-size:var(--step-5)}h2{font-size:var(--step-4)}h3{font-size:var(--step-3)}h4{font-size:var(--step-2)}
p,li,dd,figcaption{text-wrap:pretty}
p{margin:0 0 var(--sp-3);max-width:36em}
.container{width:100%;max-width:var(--container);margin-inline:auto;padding-inline:clamp(16px,4vw,32px)}
a{color:var(--accent);text-underline-offset:.22em}
p a,li a,dd a{text-decoration:underline}
:focus-visible{outline:3px solid var(--accent);outline-offset:2px}
.band :focus-visible{outline-color:#ffffff}
main{display:block}
.skip-link{position:absolute;left:16px;top:-56px;z-index:80;background:var(--accent);color:#ffffff;padding:10px 16px;border-radius:0 0 var(--radius-ctl) 0;font-size:var(--step-1);text-decoration:none;transition:top .15s ease}
.skip-link:focus{top:0}
.modal-card{pointer-events:auto}
.site-head{background:var(--background)}
.head-in{display:flex;align-items:center;justify-content:space-between;gap:var(--sp-3);min-height:72px}
.brand{display:inline-flex;align-items:center;gap:10px;font-weight:700;font-size:var(--step-2);color:var(--text);text-decoration:none;white-space:nowrap}
.brand svg{width:30px;height:30px;flex:none}
.brand .brand-logo{width:30px;height:30px;flex:none}
.head-in nav ul{display:flex;align-items:center;gap:clamp(12px,2vw,26px);margin:0;padding:0;list-style:none}
.head-in nav a{font-size:var(--step-1);color:var(--text);text-decoration:none;padding:8px 2px;display:inline-block}
.head-in nav a:hover{color:var(--accent);text-decoration:underline;text-decoration-thickness:2px}
.head-in nav a[aria-current="page"]{color:var(--accent);text-decoration:underline;text-decoration-thickness:2px}
.band{background:var(--band);color:var(--band-ink);padding:var(--sp-4) 0 var(--sp-5)}
.band h1{color:#ffffff}
.lead-col > p{color:var(--band-soft);text-wrap:balance}
.band .band-lede a{color:#ffffff;text-decoration:underline;text-underline-offset:.22em}
.band .band-lede a:hover{text-decoration-thickness:2px}
.band-updated{margin:0;font-size:13px;line-height:1.5;color:var(--band-ink);opacity:.8}
.page-head .band-updated{color:var(--muted);opacity:1}
.band-grid{display:grid;grid-template-columns:minmax(0,7fr) minmax(0,5fr);gap:clamp(20px,3vw,44px);align-items:stretch}
.lead-col{display:flex;flex-direction:column;gap:var(--sp-3);min-width:0}
.card,.tool-card{background:var(--surface);color:var(--text);border-radius:var(--radius);padding:var(--sp-3)}
.tool-card{display:flex;position:relative;flex-direction:column;gap:var(--sp-2)}
.case-head{display:flex;align-items:baseline;justify-content:space-between;gap:var(--sp-2);margin:0;font-weight:700;font-size:var(--step-2)}
.case-head span{font-weight:400;font-size:var(--step-1);color:var(--muted)}
.tool-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px var(--sp-2);margin:0;padding:0;border:0}
.case-form{display:flex;flex-direction:column;gap:var(--sp-2);margin:0}
.field{display:flex;flex-direction:column;gap:4px;font-size:var(--step-1);color:var(--muted);min-width:0}
.field select,.field input,.field textarea{min-height:44px;width:100%;padding:0 12px;border:1px solid var(--field);border-radius:var(--radius-ctl);background:var(--surface);color:var(--text);font:400 16px/1.5 var(--font);appearance:none;transition:border-color .16s ease,background-color .16s ease}
.field select{background-image:linear-gradient(45deg,transparent 49%,var(--accent) 50%),linear-gradient(-45deg,transparent 49%,var(--accent) 50%);background-size:6px 6px,6px 6px;background-position:calc(100% - 20px) 50%,calc(100% - 14px) 50%;background-repeat:no-repeat;padding-right:38px}
.field select:hover{border-color:var(--accent);background-color:#fbfcfb}
.field select:focus-visible,.field input:focus-visible,.field textarea:focus-visible{border-color:var(--accent)}
.btn{display:inline-flex;align-items:center;justify-content:center;min-height:48px;padding:0 26px;border:0;border-radius:var(--radius-ctl);font:700 var(--step-2)/1 var(--font);cursor:pointer;transition:background-color .18s ease,color .18s ease,transform .12s ease}
.btn-primary{background:var(--accent);color:var(--accent-ink);width:100%}
.btn-primary:hover{background:#0a2e36}
.btn-primary:active{background:#08262c;transform:translateY(1px)}
.btn-primary[aria-disabled="true"]{background:#40565b;color:#e7eded;cursor:not-allowed}
.btn-secondary{display:inline-flex;align-items:center;justify-content:center;min-height:44px;padding:0 18px;border:1px solid var(--field);border-radius:var(--radius-ctl);background:var(--surface);color:var(--text);font:700 15px/1 var(--font);cursor:pointer;transition:border-color .16s ease,background-color .16s ease,transform .12s ease}
.btn-secondary:hover{border-color:var(--accent);background:#f2f6f4}
.btn-secondary:active{background:#e7eeec;transform:translateY(1px)}
.btn-secondary[aria-disabled="true"]{color:var(--muted);border-color:#b9c6c2;background:var(--surface);cursor:not-allowed}
.btn-quiet{background:transparent;color:var(--accent);text-decoration:underline;min-height:44px;padding:0 4px;border:0;cursor:pointer}
.link-row{display:flex;flex-wrap:wrap;gap:2px var(--sp-4);align-items:center;margin:0;padding:0;list-style:none}
.link-quiet{display:inline-flex;align-items:center;min-height:44px;padding:8px 2px;background:none;border:0;color:var(--accent);font:400 var(--step-1)/1.5 var(--font);text-decoration:underline;text-underline-offset:.22em;cursor:pointer}
.link-quiet:hover{text-decoration-thickness:2px}
.link-quiet:active{opacity:.85}
.band .link-quiet{color:#ffffff}
.hint{margin:0;font-size:var(--step-1);color:var(--muted);max-width:none}
.case-note{margin:0;font-size:var(--step-1);color:var(--muted);max-width:none}
/* Any muted text that lands directly on the dark band must take the band's soft ink: #4e6165 on #0e3b45 is 1.86:1. */
.band :where(.case-note,.hint,figcaption,.scale-cap,.meter-label){color:var(--band-soft)}
/* 亮色卡面（白纸工具卡）里的弱化文字仍用页面墨色：带墨 #dbe6e4 落在 #ffffff 上只有 1.27:1。 */
.band :where(.card,.tool-card) :where(.case-note,.hint,figcaption,.scale-cap,.meter-label){color:var(--muted)}
.result{display:none;background:var(--tint);border-radius:var(--radius-ctl);padding:14px 16px 16px}
.result.show{display:block;animation:rise-in .28s ease}
@keyframes rise-in{from{opacity:0;transform:translateY(6px)}}
.result-err{background:#faf1f0;color:#7d1d1a;border-radius:var(--radius-ctl);padding:14px 16px;font-size:var(--step-2);margin:0}
.verdict{margin:0 0 10px;font-size:var(--step-3);font-weight:700;line-height:1.3}
.verdict.lv3{color:var(--secondary)}
.scale-cap{margin:0 0 6px;font-size:var(--step-1);color:var(--muted)}
.scale{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin:0 0 12px}
.scale span{height:10px;border-radius:2px;background:#cfd9d5}
.scale span[data-fill="1"]{background:#7d958f}
.scale span[data-fill="2"]{background:var(--accent)}
.scale span[data-fill="3"]{background:var(--secondary)}
.meter{display:grid;grid-template-columns:repeat(3,1fr);gap:5px;margin:0}
.meter i{display:block;height:11px;border-radius:3px;background:#d3ddd9}
.meter i.on{background:var(--accent)}
.meter-label{margin:6px 0 0;font-size:var(--step-1);color:var(--muted)}
.prep-day{margin:0 0 var(--sp-3)}
.prep-day h4{margin:0;line-height:1.45}
.prep-day h4 time{margin-left:8px;font-size:var(--step-1);font-weight:400;color:var(--muted)}
.prep-list{list-style:none;margin:6px 0 0;padding:0}
.prep-item{display:flex;align-items:flex-start;gap:10px;padding:9px 0;min-height:44px}
.prep-item input[type="checkbox"]{width:24px;height:24px;margin:2px 0 0;accent-color:var(--accent);flex:none}
.prep-item span{font-size:16px;line-height:1.55}
.prep-flag{display:inline-block;margin-left:8px;padding:2px 8px;border-radius:999px;background:var(--tint);color:var(--accent);font-size:13px;font-weight:700}
.sheet{background:#ffffff;border:1px solid #b9c6c2;border-radius:8px;padding:18px 20px 16px;margin:0}
.sheet-title{margin:0;font-size:var(--step-3);font-weight:700}
.sheet-meta{margin:2px 0 10px;font-size:13px;color:var(--muted)}
.sheet-rows{margin:0;padding:0}
.sheet-row{display:grid;grid-template-columns:118px minmax(0,1fr);gap:2px 14px;padding:8px 0;border-top:1px solid #e2e9e6}
.sheet-row:first-child{border-top:0}
.sheet-row dt{margin:0;font-size:15px;font-weight:700;color:var(--text)}
.sheet-row dd{margin:0;font-size:16px;line-height:1.6;overflow-wrap:anywhere}
.sheet-row dd.empty{color:var(--muted)}
.sheet-foot{margin:10px 0 0;font-size:13px;color:var(--muted)}
.sheet-actions{display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin-top:var(--sp-2)}
.cards{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:var(--sp-2)}
.card h3{margin:0 0 6px;font-size:var(--step-2)}
.card p{margin:0;font-size:var(--step-1)}
.two-col{display:grid;grid-template-columns:minmax(0,7fr) minmax(0,5fr);gap:clamp(20px,3vw,44px);align-items:start}
.section-head{margin:0 0 var(--sp-3)}
.section-head p{margin:0;max-width:none}
.prose{min-width:0}
.prose p{max-width:none}
.prose ul{margin:0;padding-left:1.2em}
.faq-list{display:flex;flex-direction:column;gap:var(--sp-3);margin:0}
.faq-item{margin:0}
.faq-item h3{margin:0 0 4px;font-size:var(--step-2)}
.faq-item p{margin:0;max-width:none}
.media{display:block;margin:0;overflow:hidden;border-radius:var(--radius)}
.media img{display:block;width:100%;height:100%;object-fit:cover;filter:saturate(.82) brightness(.96)}
figcaption{font-size:var(--step-1);color:var(--muted);margin-top:10px;line-height:1.6}
.section{padding:var(--sp-6) 0}
.modal-mask{position:absolute;inset:0;z-index:70;pointer-events:none;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(7,26,30,.55);overflow-y:auto;border-radius:inherit}
.modal-card{width:100%;max-width:460px;background:var(--surface);color:var(--text);border-radius:var(--radius);padding:22px;box-shadow:0 18px 50px rgba(7,26,30,.35)}
.modal-card h3{margin:0 0 8px;font-size:var(--step-3)}
.modal-card p{margin:0 0 10px;max-width:none}
.modal-actions{display:flex;flex-wrap:wrap;gap:10px;margin-top:6px}
.site-foot{background:var(--band);color:var(--band-ink);padding:var(--sp-5) 0 var(--sp-4);margin-top:var(--sp-6)}
.site-foot a{color:#ffffff;font-size:var(--step-1);text-decoration:none}
.site-foot a:hover{text-decoration:underline;text-decoration-thickness:2px}
.site-foot ul{list-style:none;margin:0;padding:0;display:grid;gap:6px}
.foot-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:var(--sp-3) var(--sp-4);margin:0}
.foot-grid h3{margin:0 0 8px;font-size:var(--step-1);color:#ffffff}
.foot-note{margin:var(--sp-4) 0 0;font-size:var(--step-1);color:var(--band-soft);max-width:60em}
.foot-small{margin:10px 0 0;font-size:13px;color:var(--band-soft)}
.menu-toggle{display:none;align-items:center;border:1px solid var(--line);background:var(--surface);color:var(--text);border-radius:8px;padding:10px 14px;min-height:44px;font-size:15px;font-weight:700;cursor:pointer}
@media (max-width:900px){
  .menu-toggle{display:inline-flex}
  .site-nav{display:none;width:100%}
  .site-nav.open{display:block}
  .site-nav ul{flex-direction:column;gap:2px}
}
@media (max-width:900px){.band-grid,.row,.intro-grid,.two-col{grid-template-columns:1fr}.media img{max-height:300px}.head-in{flex-wrap:wrap;justify-content:flex-start;row-gap:6px;padding-top:10px;padding-bottom:10px}.head-in nav ul{flex-wrap:wrap}}
@media (max-width:640px){h1{font-size:23px;line-height:1.26}h2{font-size:24px}.band{padding-top:12px;padding-bottom:36px}.tool-card{padding:12px;gap:8px}.tool-grid,.check-grid{gap:6px 10px}.field{font-size:13px;gap:3px}.field select{min-height:44px;font-size:16px;padding:0 34px 0 10px;background-position:calc(100% - 18px) 50%,calc(100% - 12px) 50%}.btn{min-height:46px}.section{padding:48px 0}.check-grid{grid-template-columns:1fr}.scale{grid-template-columns:1fr;grid-template-rows:repeat(3,12px);gap:5px}.cards{grid-template-columns:1fr}.sheet{padding:14px}.sheet-row{grid-template-columns:92px minmax(0,1fr);gap:2px 10px}.modal-card{padding:16px}}
/* — 红旗页：阅读栏、条目栈、三级结论去向卡 — */
.read-col{max-width:720px;margin-inline:auto}
.section--tint{background:var(--surface)}
.stack{display:grid;gap:var(--sp-2);margin:0}
.stack h3{margin:0;font-size:var(--step-2)}
.stack p{margin:0}
.steps{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:var(--sp-2);margin:0}
.step-card h3{margin:0 0 4px;font-size:var(--step-2)}
.step-card h3.lv3{color:var(--secondary)}
.scale--card{margin:0 0 8px}
.two-col .media img{max-height:560px}
@media (max-width:900px){.steps{grid-template-columns:1fr}.two-col .media img{max-height:300px}}
/* 首页两栏配图收得更紧：配图不撑高区块，首页阅读长度回到约5屏 */
@media (min-width:901px){.page-home .two-col .media img{max-height:400px}}
/* — 准备清单页：分日步骤表、数据表、红旗带 — */
.steps-list{margin:var(--sp-2) 0 0;padding-left:20px;display:grid;gap:var(--sp-1)}
.steps-list li{padding-left:2px}
.steps-list strong{font-weight:700}
.faq-col{display:flex;flex-direction:column;gap:var(--sp-3);min-width:0}
.faq-col h2{margin:0}
.faq-col .faq-item h3{font-size:var(--step-2);margin:0 0 4px}
.two-col--wide{grid-template-columns:minmax(0,8fr) minmax(0,4fr)}
.flag-band{background:var(--band);color:var(--band-ink);border-radius:var(--radius);padding:var(--sp-3);height:100%}
.flag-band h2,.flag-band .stack h3{color:#ffffff}
.flag-band a{color:#ffffff;text-decoration:underline}
.table-wrap{overflow-x:auto;margin:var(--sp-2) 0 0}
.data-table{width:100%;border-collapse:collapse;font-size:var(--step-1)}
.data-table caption{caption-side:top;text-align:left;font-weight:700;font-size:var(--step-2);padding:0 0 var(--sp-1)}
.data-table th{text-align:left;padding:10px 12px;background:var(--tint);font-size:var(--step-1)}
.data-table td{padding:10px 12px;border-top:1px solid #dfe7e4;vertical-align:top}
.data-table .table-time{margin:var(--sp-1) 0 0;font-size:13px;color:var(--muted)}
/* — 站务/法务页：表单卡、状态行、页头与便签卡 — */
.form-card{background:var(--surface);border-radius:var(--radius);padding:var(--sp-3);display:flex;flex-direction:column;gap:var(--sp-2);height:100%}
.form-card .field label{color:var(--text);font-weight:700}
.form-note{margin:0;font-size:13px;color:var(--muted)}
.form-status{margin:0;min-height:1.4em;font-size:var(--step-1);color:var(--muted)}
.form-status[data-state="ok"]{color:#17604a;font-weight:700}
.form-status[data-state="invalid"],.form-status[data-state="rate"],.form-status[data-state="network"],.form-status[data-state="server"]{color:#8a2320}
.band .link-row .link-quiet{color:var(--band-ink)}
.band .link-row .btn-secondary{color:var(--band-ink);border-color:var(--band-ink)}
.page-head{padding:var(--sp-5) 0 var(--sp-4)}
.page-head h1{margin:0 0 var(--sp-2)}
.page-head .band-lede{color:var(--muted);margin:0}
.note-card{background:var(--tint);border-radius:var(--radius);padding:var(--sp-3);height:100%}
.note-card h2,.note-card h3{margin:0 0 var(--sp-1);font-size:var(--step-3)}
.note-card p{margin:0 0 var(--sp-1)}
.note-card p:last-child{margin:0}
.steps-list strong{display:block;margin-bottom:2px}
@media (max-width:900px){.cards{grid-template-columns:1fr}}
@media (max-width:640px){.form-card{padding:16px}.page-head{padding:28px 0 20px}}
@media print{
body{background:#ffffff}
body *{visibility:hidden}
.print-root,.print-root *{visibility:visible}
.print-root{position:absolute;top:0;left:0;width:100%;margin:0;padding:0}
.print-root .noprint,.print-root .sheet-actions{display:none!important}
.sheet{border-color:#000000}
}
@media (prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}
/* — 准备页（胃镜/肠镜）栅格变体：首屏要点|工具两档、要点|照片左右互换、注意卡与红旗带对半 — */
.band-grid--even{grid-template-columns:repeat(2,minmax(0,1fr))}
.band-grid--tool-wide{grid-template-columns:minmax(0,5fr) minmax(0,7fr)}
.two-col--rev{grid-template-columns:minmax(0,5fr) minmax(0,7fr)}
.row--halves{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:clamp(20px,3vw,44px);align-items:stretch}
.flag-band h2{font-size:var(--step-3)}
@media (max-width:900px){.band-grid--even,.band-grid--tool-wide,.two-col--rev,.row--halves{grid-template-columns:1fr}}
`;
