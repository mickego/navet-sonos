
/* --------------------------------------------------------------------- CSS */
const CSS = `
:host{display:block;--ns-accent:var(--primary-color,#03a9f4);--ns-card:var(--ha-card-background,var(--card-background-color,#1e1e1e));--ns-text:var(--primary-text-color,#e6e6e6);--ns-sub:var(--secondary-text-color,#9aa0a6);
--ns-line:var(--divider-color,rgba(127,127,127,.28));--ns-fill:rgba(127,127,127,.13);--ns-fill2:rgba(127,127,127,.24);--ns-r:var(--ha-card-border-radius,18px);color:var(--ns-text);font-family:var(--ha-font-family-body,var(--paper-font-body1_-_font-family,Roboto,sans-serif));-webkit-tap-highlight-color:transparent}
*{box-sizing:border-box}
ha-icon{--mdc-icon-size:22px;display:inline-flex;flex:none}
ha-icon.mini{--mdc-icon-size:15px}ha-icon.big{--mdc-icon-size:54px;opacity:.5}
button{font:inherit;color:inherit;cursor:pointer;border:0;background:none;padding:0}
button:disabled{opacity:.35;cursor:default}
input,select,textarea{font:inherit;color:inherit}
.card{background:var(--ns-card);border-radius:var(--ns-r);border:var(--ha-card-border-width,1px) solid var(--ha-card-border-color,var(--ns-line));box-shadow:var(--ha-card-box-shadow,none);overflow:hidden;position:relative}
.pad{padding:16px}.center{text-align:center}.sub{color:var(--ns-sub);font-size:13px}.small{font-size:11.5px}.bad{color:var(--error-color,#e45)}
.hdr{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;margin-bottom:12px}
.hdr h2{display:flex;align-items:center;gap:10px;margin:0;font-size:19px;font-weight:600;letter-spacing:.2px}.hdr h2 ha-icon{color:var(--ns-accent)}
.acts{display:flex;align-items:center;gap:6px;flex-wrap:wrap}
.btn{display:inline-flex;align-items:center;gap:7px;height:38px;padding:0 15px;border-radius:19px;font-weight:500;font-size:14px;transition:.15s;white-space:nowrap}
.btn ha-icon{--mdc-icon-size:19px}.btn.sm{height:30px;padding:0 12px;font-size:13px}
.btn.flat{background:var(--ns-fill)}.btn.flat:hover{background:var(--ns-fill2)}
.btn.solid{background:var(--ns-accent);color:var(--text-primary-color,#fff)}.btn.solid:hover{filter:brightness(1.1)}
.ib{width:42px;height:42px;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;flex:none;transition:.15s;background:var(--ns-fill)}
.ib:hover{background:var(--ns-fill2)}.ib.sm{width:34px;height:34px}.ib.sm ha-icon{--mdc-icon-size:19px}.ib.xs{width:28px;height:28px}.ib.xs ha-icon{--mdc-icon-size:16px}
.ib.on{background:var(--ns-accent);color:var(--text-primary-color,#fff)}
.ib.big-btn{width:62px;height:62px;background:var(--ns-accent);color:var(--text-primary-color,#fff);box-shadow:0 6px 18px rgba(0,0,0,.3)}.ib.big-btn ha-icon{--mdc-icon-size:34px}
.chips{display:flex;flex-wrap:wrap;gap:6px;align-items:center}.chips.scroll{flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none;padding-bottom:2px}.chips.scroll::-webkit-scrollbar{display:none}
.chip{display:inline-flex;align-items:center;gap:6px;height:34px;padding:0 13px;border-radius:17px;background:var(--ns-fill);font-size:13.5px;white-space:nowrap;transition:.15s;border:1px solid transparent}
.chip:hover{background:var(--ns-fill2)}.chip.sm{height:28px;padding:0 10px;font-size:12.5px}.chip small{opacity:.6}
.chip.on{background:var(--ns-accent);color:var(--text-primary-color,#fff)}.chip.add{border:1px dashed var(--ns-line);background:none}
.chip[style*="--c"]{border-color:var(--c)}
.chipwrap{display:inline-flex;align-items:center;gap:2px}
.pill{display:inline-flex;align-items:center;gap:5px;padding:3px 10px;border-radius:12px;background:var(--ns-fill);font-size:12px}
.sect{margin:6px 0 14px;display:flex;flex-direction:column;gap:8px}
.lbl{font-size:12px;font-weight:600;text-transform:uppercase;letter-spacing:.6px;color:var(--ns-sub);display:flex;align-items:center;gap:6px}
.row{display:flex;gap:8px;align-items:center}.row.wrap{flex-wrap:wrap}.row.between{justify-content:space-between}.row.end{justify-content:flex-end}
.txt{width:100%;min-height:38px;padding:8px 12px;border-radius:12px;border:1px solid var(--ns-line);background:var(--ns-fill);outline:none;transition:.15s}
.txt:focus{border-color:var(--ns-accent);background:transparent}textarea.txt{resize:vertical;line-height:1.4}.mono{font-family:ui-monospace,Menlo,Consolas,monospace;font-size:12.5px}.txt.bad{border-color:var(--error-color,#e45)}
select.txt{appearance:auto}.modes{margin:8px 0}.ritem .bthumb{background-size:contain;background-repeat:no-repeat;background-position:center;background-color:var(--ns-fill)}.ritem .btitle{display:flex;flex-direction:column;min-width:0}.ritem .btitle b{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.radio .chips{margin:10px 0}select option,select optgroup{background-color:var(--card-background-color,#1e1e1e);color:var(--primary-text-color,#e6e6e6)}select option:checked{background-color:var(--ns-accent);color:var(--text-primary-color,#fff)}
.sel{display:inline-flex;align-items:center;gap:6px;background:var(--ns-fill);border-radius:19px;padding:0 6px 0 12px;height:38px}
.sel select{background:transparent;border:0;outline:none;height:36px;max-width:220px;color:inherit}
/* sliders */
input[type=range]{-webkit-appearance:none;appearance:none;width:100%;height:30px;background:transparent;margin:0;cursor:pointer;--v:50%;touch-action:pan-y}
input[type=range]::-webkit-slider-runnable-track{height:10px;border-radius:6px;background:linear-gradient(to right,var(--ns-accent) var(--v),var(--ns-fill2) var(--v))}
input[type=range]::-webkit-slider-thumb{-webkit-appearance:none;width:22px;height:22px;margin-top:-6px;border-radius:50%;background:#fff;border:0;box-shadow:0 1px 6px rgba(0,0,0,.45)}
input[type=range]::-moz-range-track{height:10px;border-radius:6px;background:var(--ns-fill2)}input[type=range]::-moz-range-progress{height:10px;border-radius:6px;background:var(--ns-accent)}
input[type=range]::-moz-range-thumb{width:22px;height:22px;border:0;border-radius:50%;background:#fff;box-shadow:0 1px 6px rgba(0,0,0,.45)}
input[type=range]:disabled{opacity:.35}
.vrow{display:flex;align-items:center;gap:8px}.vrow .vname{min-width:76px;max-width:130px;font-size:13px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.vrow .val{min-width:26px;text-align:right;font-size:13px;color:var(--ns-sub);font-variant-numeric:tabular-nums}.vrow.main .vname{font-weight:600}
/* switch / checkbox */
.switch{position:relative;display:inline-block;width:46px;height:26px;flex:none}.switch input{opacity:0;width:0;height:0}
.switch i{position:absolute;inset:0;background:var(--ns-fill2);border-radius:13px;transition:.2s}.switch i::after{content:"";position:absolute;left:3px;top:3px;width:20px;height:20px;border-radius:50%;background:#fff;transition:.2s;box-shadow:0 1px 3px rgba(0,0,0,.4)}
.switch input:checked+i{background:var(--ns-accent)}.switch input:checked+i::after{transform:translateX(20px)}
.chk{display:inline-flex;align-items:center;gap:9px;cursor:pointer;font-size:14px}.chk input{display:none}.chk i{width:20px;height:20px;border-radius:6px;border:2px solid var(--ns-sub);flex:none;position:relative;transition:.15s}
.chk input:checked+i{background:var(--ns-accent);border-color:var(--ns-accent)}.chk input:checked+i::after{content:"";position:absolute;left:5px;top:1px;width:5px;height:10px;border:solid #fff;border-width:0 2px 2px 0;transform:rotate(45deg)}
.chk.sm{font-size:12.5px}.chk small{color:var(--ns-sub)}
.rad{display:inline-flex}.rad input{display:none}.rad i{width:20px;height:20px;border-radius:50%;border:2px solid var(--ns-sub);position:relative}.rad input:checked+i{border-color:var(--ns-accent)}.rad input:checked+i::after{content:"";position:absolute;inset:3px;border-radius:50%;background:var(--ns-accent)}
.rgroup{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px;margin-bottom:12px}
.rbtn{display:flex;align-items:center;gap:8px;padding:11px 12px;border-radius:14px;background:var(--ns-fill);cursor:pointer;font-size:13.5px;border:1px solid transparent}.rbtn input{display:none}.rbtn.on{border-color:var(--ns-accent);background:color-mix(in srgb,var(--ns-accent) 18%,transparent)}
/* equalizer */
.eq{display:inline-flex;align-items:flex-end;gap:2px;height:14px}.eq i{width:3px;background:currentColor;border-radius:2px;animation:nseq 1s infinite ease-in-out}.eq i:nth-child(2){animation-delay:.25s}.eq i:nth-child(3){animation-delay:.5s}
@keyframes nseq{0%,100%{height:3px}50%{height:14px}}
/* now playing */
.np{padding:0;min-height:330px}.np-bg{position:absolute;inset:-30px;background:var(--art,none) center/cover no-repeat;filter:blur(38px) saturate(1.4);opacity:.5;transform:scale(1.2)}
.np-bg::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,transparent,var(--ns-card) 92%)}
.np-in{position:relative;padding:16px;display:flex;flex-direction:column;gap:12px}
.np-main{display:flex;gap:16px;align-items:center}
.art{width:132px;height:132px;flex:none;border-radius:16px;background:var(--ns-fill2);overflow:hidden;display:flex;align-items:center;justify-content:center;box-shadow:0 10px 30px rgba(0,0,0,.35)}.art img{width:100%;height:100%;object-fit:cover}
.meta{min-width:0;display:flex;flex-direction:column;gap:5px}.meta .title{font-size:21px;font-weight:700;line-height:1.2;overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}.meta .sub{font-size:14px}
.prog{display:flex;align-items:center;gap:10px;font-size:12px;color:var(--ns-sub);font-variant-numeric:tabular-nums}.prog.none{display:none}.prog .bar{flex:1;height:5px;border-radius:3px;background:var(--ns-fill2);overflow:hidden}.prog .bar i{display:block;height:100%;width:0;background:var(--ns-accent);transition:width 1s linear}
.ctl{display:flex;align-items:center;justify-content:center;gap:12px}
.members{display:flex;flex-direction:column;gap:2px}.np-extra{display:flex;gap:8px;flex-wrap:wrap}
.say{display:flex;gap:8px}.say .txt{border-radius:19px}
.is-playing.np .art{animation:nsglow 4s ease-in-out infinite}@keyframes nsglow{50%{box-shadow:0 10px 38px color-mix(in srgb,var(--ns-accent) 55%,transparent)}}
/* rooms */
.ggrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(310px,1fr));gap:12px}
.gcard{background:var(--ns-fill);border-radius:16px;padding:12px;display:flex;flex-direction:column;gap:6px;border:1px solid transparent;transition:.2s}.gcard.is-playing{border-color:color-mix(in srgb,var(--ns-accent) 55%,transparent);background:color-mix(in srgb,var(--ns-accent) 9%,var(--ns-fill))}
.ghead{display:flex;align-items:center;gap:10px}.gart{width:52px;height:52px;border-radius:12px;background:var(--ns-fill2) center/cover;flex:none;display:flex;align-items:center;justify-content:center;position:relative;color:var(--ns-sub)}
.gart .eq{position:absolute;left:5px;bottom:5px;color:#fff;filter:drop-shadow(0 0 3px #000)}
.gtitle{flex:1;min-width:0;display:flex;flex-direction:column;cursor:pointer}.gtitle b{font-size:15px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.gtitle .sub{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.addrow{display:flex;flex-direction:column;gap:5px;margin-top:4px;padding-top:8px;border-top:1px dashed var(--ns-line)}
/* scenes */
.tgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:12px}
.tile{position:relative;overflow:hidden;min-height:112px;border-radius:20px;padding:14px;display:flex;flex-direction:column;justify-content:flex-end;gap:2px;cursor:pointer;background:var(--ns-fill);transition:transform .15s,box-shadow .2s;user-select:none;isolation:isolate}
.tile[style*="--c"]{color:#fff;background:linear-gradient(150deg,color-mix(in srgb,var(--c) 92%,#fff 8%),color-mix(in srgb,var(--c) 55%,#000))}
.tile:hover{transform:translateY(-2px)}.tile:active{transform:scale(.97)}
.tile .tbg{position:absolute;inset:0;background-size:cover;background-position:center;z-index:-1}.tile .tbg::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(0,0,0,.05),rgba(0,0,0,.7))}
.tile:has(.tbg){color:#fff}
.ticon{position:absolute;top:12px;left:14px}.ticon ha-icon{--mdc-icon-size:30px}.tile:not([style*="--c"]) .ticon{color:var(--ns-accent)}
.tname{font-weight:650;font-size:16px;line-height:1.2}.tsub{font-size:12px;opacity:.78;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.tile.active{box-shadow:0 0 0 2px var(--c,var(--ns-accent)),0 8px 26px color-mix(in srgb,var(--c,var(--ns-accent)) 45%,transparent)}
.tile .eq{position:absolute;top:14px;right:44px;color:#fff}.tile.add{background:none;border:2px dashed var(--ns-line);align-items:center;justify-content:center;text-align:center;color:var(--ns-sub)}.tile.add .ticon{position:static}
.tile .tmr{position:absolute;top:8px;right:8px;background:rgba(0,0,0,.22);color:inherit;opacity:0;transition:.2s}.tile:hover .tmr,.tile:focus-within .tmr{opacity:1}
@media(hover:none){.tile .tmr{opacity:.8}}
.tile .tedit{position:absolute;top:8px;right:6px;left:6px;display:flex;justify-content:center;gap:3px;flex-wrap:nowrap}.tile .tedit .ib{background:rgba(0,0,0,.35);color:#fff;width:26px;height:26px}.tile.editing .ticon,.tile.editing .eq,.tile.editing .tm{display:none}.tile.editing{padding-top:40px}
.tile.editing{cursor:default}.tile.editing:hover{transform:none}.tile .tm{position:absolute;top:12px;right:46px;background:rgba(0,0,0,.35);color:#fff}
.tile.pulse{animation:nspulse .7s ease}@keyframes nspulse{30%{transform:scale(.94);filter:brightness(1.35)}100%{transform:none}}
.scenes.compact .tile{min-height:76px;border-radius:16px;padding:10px 12px 10px 48px;justify-content:center}.scenes.compact .ticon{top:50%;transform:translateY(-50%);left:12px}.scenes.compact .tsub{display:none}.scenes.compact .tgrid{grid-template-columns:repeat(auto-fill,minmax(170px,1fr))}
.scenes.list .tgrid{grid-template-columns:1fr}.scenes.list .tile{min-height:60px;flex-direction:row;align-items:center;justify-content:flex-start;padding:10px 14px 10px 56px;gap:12px}.scenes.list .ticon{top:50%;transform:translateY(-50%)}.scenes.list .tsub{margin-left:auto;margin-right:40px}.scenes.list .tm{position:static;margin-left:8px}.scenes.list .eq{top:50%;transform:translateY(-50%);right:50px}.scenes.list .tmr{top:50%;transform:translateY(-50%)}
/* browser */
.linkbox{display:flex;gap:8px;margin-bottom:10px}.linkbox .txt{border-radius:19px}.crumbs{display:flex;flex-wrap:wrap;gap:2px;align-items:center;margin:4px 0 8px;font-size:13px}.crumb{padding:4px 8px;border-radius:8px;color:var(--ns-sub)}.crumb.last{color:var(--ns-text);font-weight:600}.crumb:hover{background:var(--ns-fill)}.sep{color:var(--ns-sub)}
.blist{display:flex;flex-direction:column;gap:2px;margin-top:8px;max-height:60vh;overflow:auto}
.bitem{display:flex;align-items:center;gap:12px;padding:6px 8px;border-radius:12px}.bitem:hover{background:var(--ns-fill)}
.bthumb{width:48px;height:48px;border-radius:10px;background:var(--ns-fill2) center/cover;flex:none;display:flex;align-items:center;justify-content:center;color:var(--ns-sub)}.bthumb.dir,.btitle[data-click]{cursor:pointer}
.btitle{flex:1;min-width:0;font-size:14.5px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.bacts{display:flex;gap:4px}
.blist.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:12px;flex-direction:unset}
.bitem.g{flex-direction:column;align-items:stretch;gap:6px;padding:6px;text-align:center}.bitem.g .bthumb{width:100%;height:auto;aspect-ratio:1;border-radius:12px}.bitem.g .btitle{white-space:normal;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}.bitem.g .bacts{justify-content:center}
/* schedules */
.srow{display:flex;align-items:center;gap:12px;padding:10px 4px;border-bottom:1px solid var(--ns-line);flex-wrap:wrap}.srow.off .sinfo{opacity:.55}.sinfo{display:flex;flex-direction:column;flex:1;min-width:160px}.snext{font-size:12px}.sacts{display:flex;gap:2px}
.trow{display:flex;align-items:center;gap:10px;padding:4px 0;font-size:14px}.trow span[data-countdown]{font-variant-numeric:tabular-nums;color:var(--ns-accent);margin-left:auto}
/* main card */
.mcard{display:flex;flex-direction:column;gap:12px}.mhead{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap}.mhead h1{margin:0;font-size:24px;font-weight:700}
.mtabs{display:flex;gap:4px;background:var(--ns-fill);padding:4px;border-radius:26px;overflow-x:auto;scrollbar-width:none;max-width:100%}.mtab{display:inline-flex;align-items:center;gap:7px;height:38px;padding:0 15px;border-radius:20px;font-size:14px;font-weight:500;white-space:nowrap;color:var(--ns-sub);transition:.2s}.mtab.on{background:var(--ns-accent);color:var(--text-primary-color,#fff);box-shadow:0 3px 10px rgba(0,0,0,.25)}
@media(max-width:560px){.mtab span{display:none}.mtab{padding:0 14px}.mtab.on span{display:inline}}
.mbody{display:flex;flex-direction:column;gap:12px}.ov{display:grid;grid-template-columns:minmax(0,1.5fr) minmax(0,1fr);gap:12px;align-items:start}.ov-l{display:flex;flex-direction:column;gap:12px}.ov-r{position:sticky;top:72px}
@media(max-width:1000px){.ov{grid-template-columns:1fr}.ov-r{position:static;order:-1}}
.toast{position:fixed;left:50%;bottom:26px;transform:translate(-50%,30px);background:#222d;color:#fff;padding:10px 18px;border-radius:22px;font-size:14px;opacity:0;pointer-events:none;transition:.25s;z-index:99;backdrop-filter:blur(8px);max-width:90vw}
.toast.show{opacity:1;transform:translate(-50%,0)}.toast.bad{background:#b3261eee}
@media(max-width:480px){.np-main{flex-direction:column;align-items:flex-start}.art{width:100%;height:auto;aspect-ratio:1;max-height:300px}.vrow .vname{min-width:60px;max-width:90px}}
`;
const EDITOR_CSS = `
select option,select optgroup{background-color:var(--card-background-color,#1e1e1e);color:var(--primary-text-color,#e6e6e6)}select option:checked{background-color:var(--ns-accent);color:var(--text-primary-color,#fff)}
div.overlay.overlay{z-index:100}
.overlay{position:fixed;inset:0;z-index:9998;background:rgba(0,0,0,.55);backdrop-filter:blur(6px);display:flex;align-items:center;justify-content:center;padding:12px}
.dlg{background:var(--ns-card);color:var(--ns-text);border-radius:22px;padding:20px;width:min(420px,100%);display:flex;flex-direction:column;gap:14px;box-shadow:0 20px 60px rgba(0,0,0,.5);max-height:94vh}
.dlg.wide{width:min(780px,100%);padding:0;gap:0;overflow:hidden}.dlg h3{margin:0;font-size:19px}.dlg p{margin:0}
.dhead,.dfoot{flex:none}.dhead{display:flex;align-items:center;justify-content:space-between;padding:14px 18px;border-bottom:1px solid var(--ns-line)}
.tabs{display:flex;flex:none;gap:4px;padding:8px 14px;overflow-x:auto;border-bottom:1px solid var(--ns-line)}.tab{flex:none}.tab{padding:8px 14px;border-radius:18px;font-size:14px;white-space:nowrap;color:var(--ns-sub)}.tab.on{background:var(--ns-accent);color:var(--text-primary-color,#fff)}
.dbody{padding:16px 18px;overflow:auto;display:flex;flex-direction:column;gap:14px;flex:1;min-height:260px}.dfoot{display:flex;justify-content:flex-end;gap:8px;padding:12px 18px;border-top:1px solid var(--ns-line)}
.fld{display:flex;flex-direction:column;gap:6px}.grid2{display:grid;grid-template-columns:1fr 1fr;gap:10px}@media(max-width:560px){.grid2{grid-template-columns:1fr}}
.sw{width:30px;height:30px;border-radius:50%;border:2px solid transparent;display:inline-flex;align-items:center;justify-content:center}.sw.on{border-color:var(--ns-text);box-shadow:0 0 0 2px var(--ns-card) inset}.sw.none{background:var(--ns-fill)}
.elist{display:flex;flex-direction:column;gap:6px}.erow{display:flex;align-items:center;gap:12px;padding:8px 10px;border-radius:14px;background:var(--ns-fill);flex-wrap:wrap}.erow.on{background:color-mix(in srgb,var(--ns-accent) 12%,var(--ns-fill))}.erow .chk{min-width:170px}.erow .vrow{flex:1;min-width:150px}
.part{background:var(--ns-fill);border-radius:14px;padding:10px;display:flex;flex-direction:column;gap:8px}.phead{display:flex;justify-content:space-between;align-items:center}.phead b{display:flex;align-items:center;gap:6px;font-size:13px}.parts{display:flex;flex-direction:column;gap:8px}
.previewbox{background:var(--ns-fill);border-left:3px solid var(--ns-accent);padding:10px 12px;border-radius:8px;font-style:italic}
.chosen{display:flex;align-items:center;gap:12px;padding:8px;border-radius:14px;background:var(--ns-fill)}.chosen img{width:48px;height:48px;border-radius:10px;object-fit:cover}.chosen div{flex:1;min-width:0;display:flex;flex-direction:column}.chosen b{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.chosen .sub{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.isl ha-form{display:block}.dlg .browser{padding:0;border:0;background:none}.dlg .blist{max-height:46vh}
`;
