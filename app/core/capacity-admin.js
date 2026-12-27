// SPDX-License-Identifier: AGPL-3.0-only
// Shared owner-only presentation. No credentials, provider calls or persistence.
const CAP_TEXT={
 title:["Capacidade da infraestrutura","Infrastructure capacity","Capacidad de infraestructura"],
 refresh:["Atualizar painel","Refresh dashboard","Actualizar panel"],
 usage:["Consumo e limites","Usage and limits","Consumo y límites"],
 estimate:["Estimativa conservadora","Conservative estimate","Estimación conservadora"],
 additional:["Novas contas estimadas","Estimated additional accounts","Nuevas cuentas estimadas"],
 registered:["Contas registradas","Registered accounts","Cuentas registradas"],
 player_logical_bytes:["Dados atribuíveis (parcial)","Attributable data (partial)","Datos atribuibles (parcial)"],
 headroom:["Margem estimada","Estimated headroom","Margen estimado"],
 existing_gap:["Reserva adicional para contas existentes","Additional reserve for existing accounts","Reserva adicional para cuentas existentes"],
 denominator:["Reserva por nova conta","Reserve per new account","Reserva por nueva cuenta"],
 owner_limit:["Limite administrativo de contas","Administrative account limit","Límite administrativo de cuentas"],
 player_budget:["Orçamento por jogador","Player budget","Presupuesto por jugador"],
 server_budget_note:["O orçamento por jogador refere-se ao servidor; não limita o armazenamento local.","The player budget applies to the server; it does not limit local storage.","El presupuesto por jugador se refiere al servidor; no limita el almacenamiento local."],
 reserve_bytes:["Reserva operacional","Operating reserve","Reserva operativa"],
 pending_bytes:["Reserva para operações pendentes","Pending-operation reserve","Reserva para operaciones pendientes"],
 growth_bytes:["Reserva para crescimento","Growth reserve","Reserva para crecimiento"],
 disclaimer:["Estimativa de armazenamento, não de jogadores simultâneos. Dados parciais, índices, tráfego e recursos compartilhados exigem validação.","Storage estimate, not concurrent players. Partial data, indexes, traffic and shared resources require validation.","Estimación de almacenamiento, no de jugadores simultáneos. Datos parciales, índices, tráfico y recursos compartidos requieren validación."],
 simultaneous:["Usuários simultâneos: não medidos. Conexões Realtime não equivalem a pessoas.","Concurrent users: not measured. Realtime connections are not people.","Usuarios simultáneos: sin medición. Las conexiones Realtime no equivalen a personas."],
 forecast:["Sem previsão de esgotamento: falta histórico.","No exhaustion forecast: not enough history.","Sin previsión de agotamiento: falta historial."],
 channel:["Entrega: central do proprietário com o painel aberto. Sem entrega em segundo plano configurada.","Delivery: owner alert center while the panel is open. Background delivery is not configured.","Entrega: centro del propietario con el panel abierto. Sin entrega en segundo plano configurada."],
 alerts:["Central de alertas","Alert center","Centro de alertas"],
 unread:["Não lidos","Unread","Sin leer"],
 history:["Histórico recente","Recent history","Historial reciente"],
 alert_help:["Sobre os alertas","About alerts","Sobre las alertas"],
 unread_loaded:["Não lidos carregados","Loaded unread alerts","Alertas sin leer cargadas"],
 unread_total:["Não lidos no servidor","Unread on server","Sin leer en el servidor"],
 older_unread:["Há alertas não lidos fora dos 50 registros mais recentes. A consulta atual não permite abrir esses registros.","There are unread alerts outside the latest 50 records. This query cannot open those records.","Hay alertas sin leer fuera de los últimos 50 registros. Esta consulta no permite abrir esos registros."],
 no_unread:["Nenhum alerta não lido nos registros carregados.","No unread alerts among loaded records.","No hay alertas sin leer entre los registros cargados."],
 read_history:["Histórico de alertas lidos","Read alert history","Historial de alertas leídas"],
 recorded_budget_percent:["Percentual registrado do orçamento","Recorded share of preventive budget","Porcentaje registrado del presupuesto"],
 alert_details:["Detalhes do alerta","Alert details","Detalles de la alerta"],
 general:["Estado geral","Overall status","Estado general"],
 critical_count:["Críticos ou esgotados","Critical or exhausted","Críticos o agotados"],
 unknown_count:["Sem medição atual","Without current measurement","Sin medición actual"],
 count_of:["{n} de {total}","{n} of {total}","{n} de {total}"],
 unknown_note:["Sem medição não quer dizer zero: o consumo desses itens não é conhecido agora.","No measurement does not mean zero: the usage of these items is not known right now.","Sin medición no quiere decir cero: el consumo de esos elementos no se conoce ahora."],
 latest:["Últimos 50 registros; ocorrências agrupadas em 15 minutos.","Last 50 records; occurrences grouped within 15 minutes.","Últimos 50 registros; incidencias agrupadas en 15 minutos."],
 none:["Nenhum alerta registrado.","No recorded alerts.","No hay alertas registradas."],
 read:["Marcar como lido","Mark as read","Marcar como leído"],
 read_all:["Marcar todos como lidos","Mark all as read","Marcar todos como leídos"],
 done:["Lido","Read","Leído"],
 normal:["Normal","Normal","Normal"],
 attention:["Atenção","Watch","Atención"],
 warning:["Alerta","Warning","Alerta"],
 critical:["Crítico","Critical","Crítico"],
 exhausted:["Esgotado","Exhausted","Agotado"],
 unknown:["Sem medição","Not measured","Sin medición"],
 stale:["Desatualizada","Stale","Desactualizada"],
 unavailable:["Indisponível","Unavailable","No disponible"],
 fresh:["Atual","Current","Actual"],
 used:["Consumo","Usage","Consumo"],
 quota:["Cota de referência","Reference quota","Cuota de referencia"],
 quota_percent:["Percentual da cota","Share of reference quota","Porcentaje de la cuota"],
 budget_percent:["Percentual do orçamento","Share of preventive budget","Porcentaje del presupuesto"],
 threshold:["Limiares (%)","Thresholds (%)","Umbrales (%)"],
 confirm_title:["Marcar tudo como lido?","Mark everything as read?","¿Marcar todo como leído?"],
 confirm_yes:["Marcar","Mark","Marcar"],
 confirm_read:["Vale também para os alertas não carregados. Isso não resolve os problemas.","This includes alerts that are not loaded. It does not resolve the issues.","Incluye las alertas no cargadas. Esto no resuelve los problemas."],
 budget:["Orçamento preventivo","Preventive budget","Presupuesto preventivo"],
 source:["Fonte","Source","Fuente"],
 local_sql:["Consulta local SQL","Local SQL query","Consulta local SQL"],
 owner_report:["Registro manual do proprietário","Owner manual report","Registro manual del propietario"],
 last:["Última medição","Last measurement","Última medición"],
 window:["Janela","Window","Ventana"],
 point:["Instantânea","Point in time","Instantánea"],
 billing:["Ciclo de cobrança","Billing cycle","Ciclo de facturación"],
 rolling:["Últimos 30 dias","Last 30 days","Últimos 30 días"],
 billing_peak:["Pico no ciclo","Billing-cycle peak","Pico del ciclo"],
 hour:["Hora","Hour","Hora"],
 minutes:["minutos","minutes","minutos"],
 protect:["Proteção de novos segmentos","New segment protection","Protección de nuevos segmentos"],
 on:["Ativada","Enabled","Activada"],
 off:["Desativada","Disabled","Desactivada"],
 manual_only:["Acompanhamento; sem bloqueio automático","Monitoring; no automatic block","Seguimiento; sin bloqueo automático"],
 database:["Banco PostgreSQL","PostgreSQL database","Base PostgreSQL"],
 history_segments:["Segmentos de histórico","History segments","Segmentos de historial"],
 storage:["Arquivos","Files","Archivos"],
 egress:["Tráfego não cacheado","Uncached egress","Tráfico sin caché"],
 cached_egress:["Tráfego cacheado","Cached egress","Tráfico en caché"],
 mau:["Usuários ativos mensais","Monthly active users","Usuarios activos mensuales"],
 realtime_connections:["Pico de conexões Realtime","Realtime peak connections","Pico de conexiones Realtime"],
 realtime_messages:["Mensagens Realtime","Realtime messages","Mensajes Realtime"],
 edge_invocations:["Invocações Edge","Edge invocations","Invocaciones Edge"],
 auth_email:["E-mails Auth","Auth emails","Correos Auth"],
 google_oauth:["Google OAuth","Google OAuth","Google OAuth"],
 postgres_connections:["Conexões PostgreSQL","PostgreSQL connections","Conexiones PostgreSQL"],
 disk:["Disco","Disk","Disco"],
 compute:["Computação (indicador manual)","Compute (manual indicator)","Cómputo (indicador manual)"],
 settings:["Configurações do proprietário","Owner settings","Configuración del propietario"],
 resource:["Recurso","Resource","Recurso"],
 reason:["Justificativa (não inclua dados pessoais)","Reason (no personal data)","Motivo (sin datos personales)"],
 save:["Revisar e confirmar","Review and confirm","Revisar y confirmar"],
 measure:["Registrar medição manual","Record manual measurement","Registrar medición manual"],
 plan:["Planejamento de capacidade","Capacity planning","Planificación de capacidad"],
 measured:["Horário observado","Observed time","Hora observada"],
 start:["Início da janela","Window start","Inicio de ventana"],
 end:["Fim da janela","Window end","Fin de ventana"],
 unavailable_input:["Medição indisponível (sem valor)","Measurement unavailable (no value)","Medición no disponible (sin valor)"],
 interval:["Intervalo de coleta (minutos)","Collection interval (minutes)","Intervalo de recolección (minutos)"],
 follow:["Verifique a origem e atualize a medição.","Check the source and update the measurement.","Comprueba la fuente y actualiza la medición."],
 reduce:["Revise o consumo e as operações não essenciais; preserve dados e partidas.","Review usage and non-essential operations; preserve data and games.","Revisa el consumo y operaciones no esenciales; conserva datos y partidas."],
 blocked:["Novas alocações podem ser recusadas pelo servidor.","New allocations may be refused by the server.","El servidor puede rechazar nuevas asignaciones."],
 recovered:["Consumo normalizado; continue acompanhando.","Usage recovered; continue monitoring.","Consumo normalizado; sigue monitorizando."],
 occurrence:["Ocorrências","Occurrences","Incidencias"],
 capacity_error:["Monitoramento indisponível neste ambiente.","Monitoring unavailable in this environment.","Monitorización no disponible en este entorno."],
 bytes:["bytes","bytes","bytes"],
 users:["usuários","users","usuarios"],
 connections:["conexões","connections","conexiones"],
 messages:["mensagens","messages","mensajes"],
 requests:["requisições","requests","solicitudes"],
 emails:["e-mails","emails","correos"],
 percent:["%","%","%"],
 details_estimate:["Como a estimativa é calculada","How the estimate is calculated","Cómo se calcula la estimación"],
 event_at:["Ocorrido em","Occurred at","Ocurrió el"],
 read_note:["Marcar como lido não resolve o problema.","Marking as read does not resolve the issue.","Marcar como leído no resuelve el problema."],
 monitor:["Continue acompanhando o consumo.","Keep monitoring usage.","Sigue observando el consumo."],
 attention_action:["Confira a tendência e planeje a margem disponível.","Check the trend and plan available headroom.","Comprueba la tendencia y planifica el margen disponible."],
 last_known:["Último consumo registrado","Last recorded usage","Último consumo registrado"],
 technical:["Detalhes técnicos","Technical details","Detalles técnicos"],
 help_title:["Informações sobre capacidade","About capacity","Información sobre capacidad"],
 help_body:["Consumo é a medição disponível; cota é o limite de referência do fornecedor; orçamento é o limite preventivo interno; reserva é espaço planejado para operações e crescimento. Confira a fonte e a data antes de decidir. Sem medição não significa consumo zero.","Usage is the available measurement; quota is the provider reference limit; budget is the internal preventive limit; reserve is space planned for operations and growth. Check source and date before deciding. No measurement does not mean zero usage.","Consumo es la medición disponible; cuota es el límite de referencia del proveedor; presupuesto es el límite preventivo interno; reserva es espacio previsto para operaciones y crecimiento. Comprueba fuente y fecha antes de decidir. Sin medición no significa consumo cero."],
 simulation:["Dados simulados — não são medições do projeto hospedado.","Simulated data — not hosted-project measurements.","Datos simulados — no son mediciones del proyecto alojado."],
 no_charge:["Orçamentos internos não alteram cotas do provedor nem contratam serviços.","Internal budgets do not change provider quotas or purchase services.","Los presupuestos internos no cambian cuotas ni contratan servicios."]
};
function capacityText(key,locale="pt-BR"){
 const i=locale.startsWith("en")?1:locale.startsWith("es")?2:0;
 return Object.hasOwn(CAP_TEXT,key)?CAP_TEXT[key][i]:key;
}
function renderCapacityAdmin(root,data,options={}){
 if(!data||!Array.isArray(data.resources)||!Array.isArray(data.alerts)||!data.settings||!data.estimate)throw Error("capacity payload");
 const locale=options.locale||"pt-BR", t=k=>capacityText(k,locale);
 const el=(tag,text)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;return n;};
 const line=(k,v)=>{
  const row=el("p");row.className="capacity-metric";
  const label=el("span",t(k)+": "),value=el("strong",v);
  label.className="capacity-label";value.className="capacity-value";row.append(label,value);return row;
 };
 const num=(v,unit)=>{
  if(v==null||!Number.isFinite(Number(v)))return "—";
  const n=Number(v),fmt=x=>x.toLocaleString(locale,{maximumFractionDigits:2});
  if(unit==="bytes"&&n>=1e6)return n>=1e9?fmt(n/1e9)+" GB":fmt(n/1e6)+" MB";
  if(unit==="bytes"&&n>=1000)return fmt(n/1000)+" kB";
  return fmt(n)+(unit?" "+t(unit):"");
 };
 const date=v=>v&&Number.isFinite(new Date(v).getTime())?new Date(v).toLocaleString(locale):"—";
 const levels=["normal","attention","warning","critical","exhausted"];
 const button=(key,fn)=>{const b=el("button",t(key));b.type="button";b.onclick=fn;return b;};
 const card=(heading)=>{const x=el("article");x.className="settings-card capacity-card";if(heading)x.append(el("h3",heading));return x;};
 const group=(className,...nodes)=>{const box=el("div");box.className=className;box.append(...nodes);return box;};
 const disclosure=(label,className,...nodes)=>{const d=el("details");d.className=className;d.append(el("summary",t(label)),group("capacity-detail-body",...nodes));return d;};
 const fields=(form,defs)=>{
  for(const [name,key,value,type,min,max] of defs){
   const label=el("label",t(key)+(["budget","amount","player_budget","reserve_bytes","pending_bytes","growth_bytes"].includes(name)?" ("+t(form.dataset.unit||"bytes")+")":"")),input=el(type==="textarea"?"textarea":"input");
   input.name=name;if(type!=="textarea")input.type=type||"number";
   if(type==="checkbox")input.checked=Boolean(value);else input.value=value??"";
   if(min!==undefined)input.min=min;if(max!==undefined)input.max=max;
   if(input.type==="number")input.step="1";
   if(name==="reason"){input.required=true;input.minLength=5;input.maxLength=300;}
   label.append(input);form.append(label);
  }
 };
 const val=(f,k)=>{const s=f.elements[k].value;return s===""?null:Number(s);};
 const reason=f=>f.elements.reason.value.trim();
 const submit=(form,fn)=>{const b=el("button",t("save"));b.type="submit";form.append(b);form.onsubmit=e=>{e.preventDefault();if(form.reportValidity())fn(form);};};
 root.replaceChildren();
 root.classList.add("capacity-panel");
 if(options.simulated)root.append(el("p",t("simulation")));
 root.append(button("refresh",options.refresh||(()=>{})));
 const current=data.resources.filter(r=>r.availability==="fresh");
 // Nothing measured is a dash, never a zero.
 const missing=data.resources.length-current.length,counted=test=>current.length?num(current.filter(test).length):"—",general=card(t("general"));
 general.classList.add("capacity-overview");
 general.append(group("capacity-values",line("critical_count",counted(r=>r.level>=3)),line("warning",counted(r=>r.level===2)),
  line("unknown_count",t("count_of").replace("{n}",num(missing)).replace("{total}",num(data.resources.length)))));
 if(missing)general.append(el("p",t("unknown_note")));
 root.append(general);
 root.append(disclosure("help_title","capacity-explanation",el("p",t("help_body"))));
 const estimate=card();estimate.setAttribute("aria-label",t("estimate"));estimate.classList.add("capacity-estimate");
 const headline=line("additional",num(data.estimate.additional));headline.classList.add("capacity-primary");
 estimate.append(headline,el("p",t("disclaimer")),
 group("capacity-values",line("registered",num(data.estimate.registered)),line("headroom",num(data.estimate.headroom,"bytes")),line("reserve_bytes",num(data.settings.reserve_bytes,"bytes"))),
 el("p",t("simultaneous")),el("p",t("forecast")),el("p",t("server_budget_note")),
 disclosure("details_estimate","capacity-technical",line("existing_gap",num(data.estimate.existing_gap,"bytes")),line("denominator",num(data.estimate.denominator,"bytes")),
 line("owner_limit",num(data.settings.owner_limit)),line("player_budget",num(data.settings.player_budget,"bytes")),line("pending_bytes",num(data.settings.pending_bytes,"bytes")),line("growth_bytes",num(data.settings.growth_bytes,"bytes"))));
 root.append(disclosure("estimate","capacity-section",estimate));
 // The name is on the button that opens it: inside, the card goes straight to what matters.
 const center=card();center.setAttribute("aria-label",t("alerts"));center.classList.add("capacity-alert-center");
 const unread=data.alerts.filter(a=>!a.read),read=data.alerts.filter(a=>a.read);
 const count=line("unread_total",num(data.unread));count.classList.add("capacity-alert-count");
 center.append(count);
 const help=disclosure("alert_help","capacity-alert-help",el("p",t("channel")),el("p",t("latest")));
 center.append(help);
 if(data.unread>0&&options.read){
  const all=button("read_all",async()=>{if(await appAsk({title:t("confirm_title"),text:t("confirm_read"),yes:t("confirm_yes")}))options.read(null);});all.className="capacity-alert-read-all";
  center.append(group("capacity-alert-toolbar",el("p",t("read_note")),all));
 }else if(data.alerts.length)center.append(el("p",t("read_note")));
 if(!data.alerts.length&&data.unread===0)center.append(el("p",t("none")));
 if(data.unread>0||data.alerts.length){const loaded=el("h4",t("unread_loaded")+": "+num(unread.length));loaded.className="capacity-alert-section-title";center.append(loaded);}
 if(data.unread>unread.length)center.append(el("p",t("older_unread")));
 if(!unread.length&&data.alerts.length)center.append(el("p",t("no_unread")));
 const unreadGroup=group("capacity-alert-list capacity-alert-unread"),historyGroup=group("capacity-alert-list capacity-alert-read");
 const history=disclosure("read_history","capacity-history",historyGroup);
 history.querySelector("summary").textContent=t("read_history")+" ("+num(read.length)+")";
 for(const alert of [...unread,...read]){
  const r=data.resources.find(r=>r.id===alert.resource_id),item=el("div");item.className="capacity-alert";item.dataset.read=String(Boolean(alert.read));
  const state=alert.kind==="availability"?t(alert.availability):t(levels[alert.level]||"unknown");
  const stateText=el("p",state);stateText.className="capacity-state";stateText.dataset.availability=alert.availability;
  if(alert.kind!=="availability")stateText.dataset.level=levels[alert.level]||"unknown";
  const resource=el("h5",[r?.service,t(alert.resource_id)].filter(Boolean).join(" · "));resource.className="capacity-alert-resource";
  item.append(group("capacity-alert-identity",resource,stateText));
  const available=alert.availability==="fresh",validPercent=alert.percent!=null&&Number.isFinite(Number(alert.percent));
  const main=line(available?"budget_percent":"recorded_budget_percent",num(alert.percent,"percent"));main.classList.add("capacity-primary");
  item.append(main);
  if(available&&validPercent){
   const bar=el("progress");bar.max=100;bar.value=Math.max(0,Math.min(100,Number(alert.percent)));
   bar.setAttribute("aria-label",t(alert.resource_id)+" · "+t("budget_percent")+" "+num(alert.percent,"percent"));item.append(bar);
  }
  item.append(group("capacity-values",line(!available&&alert.used!=null?"last_known":"used",num(alert.used,r?.unit)),line("budget",num(alert.budget,r?.unit))),
   group("capacity-guidance",el("p",t(!available?"follow":alert.level>=2?"reduce":alert.level===1?"attention_action":"recovered"))),
   group("capacity-event",line("event_at",date(alert.at)),line("occurrence",num(alert.occurrences||1))),
   disclosure("alert_details","capacity-technical capacity-alert-details",line("quota",num(alert.quota,r?.unit))));
  if(r?.protect&&alert.level>=3)item.querySelector(".capacity-guidance").append(el("p",t("blocked")));
  if(alert.read)item.append(el("p",t("done")));else if(options.read){const action=button("read",()=>options.read(alert.id));action.className="capacity-alert-read-one";item.append(action);}
  (alert.read?historyGroup:unreadGroup).append(item);
 }
 if(unread.length)center.append(unreadGroup);
 if(read.length)center.append(history);
 const alerts=disclosure("alerts","capacity-section",center);alerts.querySelector("summary").textContent=t("alerts")+" ("+num(data.unread)+")";alerts.open=data.unread>0;root.append(alerts);
 const grid=el("div");grid.className="capacity-grid";
 for(const r of data.resources){
  const item=card(r.service+" · "+t(r.id));item.classList.add("capacity-resource");
  const stateText=el("p",t(r.availability)+(r.availability==="fresh"&&r.budget!=null?" · "+t(levels[r.level]||"unknown"):""));
  stateText.className="capacity-state";stateText.dataset.availability=r.availability;
  if(r.availability==="fresh"&&r.budget!=null)stateText.dataset.level=levels[r.level]||"unknown";
  const usage=line(r.availability!=="fresh"&&r.used!=null?"last_known":"used",num(r.used,r.unit));usage.classList.add("capacity-primary");
  item.append(stateText,usage);
  if(r.availability!=="fresh"&&r.observed_at)item.append(line("last",date(r.observed_at)));
  if(r.percent!=null&&r.availability==="fresh"){
   const p=el("progress");p.max=100;p.value=Math.max(0,Math.min(100,Number(r.percent)));
   p.setAttribute("aria-label",t(r.id)+" · "+t("budget_percent")+" "+num(r.percent,"percent"));item.append(p,line("budget_percent",num(r.percent,"percent")));
  }
  item.append(group("capacity-values",line("budget",num(r.budget,r.unit)),line("quota",num(r.quota,r.unit))));
  const guidance=group("capacity-guidance",el("p",t(r.availability!=="fresh"?"follow":r.level>=2?"reduce":r.level===1?"attention_action":"monitor")));
  guidance.append(el("p",r.id==="history_segments"?t("protect")+": "+t(r.protect?"on":"off"):t("manual_only")));
  if(r.protect&&r.availability==="fresh"&&r.level>=3)guidance.append(el("p",t("blocked")));
  item.append(guidance);
  const extra=[];
  if(r.quota>0&&r.used!=null&&r.availability==="fresh")extra.push(line("quota_percent",num(100*r.used/r.quota,"percent")),line("threshold",[r.attention,r.warning,r.critical,100].join(" / ")));
  extra.push(line("source",r.source?t(r.source):"—"),line("last",date(r.observed_at)),line("interval",num(r.interval_minutes)),line("window",r.window_start?date(r.window_start)+" – "+date(r.window_end):t(r.window_kind)));
  item.append(disclosure("technical","capacity-technical",...extra));grid.append(item);
 }
 root.append(disclosure("usage","capacity-section",grid,el("p",t("no_charge"))));
 if(!options.change&&!options.measure&&!options.plan)return;
 const section=el("details");section.className="settings-card capacity-settings";section.append(el("summary",t("settings")));
 function chooser(heading,rows,build){
  const box=el("div"),label=el("label",t("resource")),select=el("select"),body=el("div");
  box.append(el("h3",t(heading)),label,body);label.append(select);
  for(const r of rows){const opt=el("option",t(r.id));opt.value=r.id;select.append(opt);}
  const render=()=>{body.replaceChildren();const r=rows.find(r=>r.id===select.value);if(r)body.append(build(r));};
  select.onchange=render;render();section.append(box);
 }
 const formNode=()=>{const f=el("form");f.className="capacity-config-form";return f;};
 if(options.change)chooser("settings",data.resources.filter(r=>r.quota!=null),r=>{
  const f=formNode();f.dataset.unit=r.unit;fields(f,[["budget","budget",r.budget,"number",1,r.quota],["attention","attention",r.attention,"number",5,94],
   ["warning","warning",r.warning,"number",8,97],["critical","critical",r.critical,"number",11,99],
   ["interval","interval",r.interval_minutes,"number",15,10080]]);
  if(r.id==="history_segments")fields(f,[["protect","protect",r.protect,"checkbox"]]);
  fields(f,[["reason","reason","","textarea"]]);
  submit(f,()=>options.change({target:r.id,expected:r.revision,new_budget:val(f,"budget"),new_attention:val(f,"attention"),
   new_warning:val(f,"warning"),new_critical:val(f,"critical"),new_interval:val(f,"interval"),
   new_protect:f.elements.protect?.checked||false,reason:reason(f)}));return f;
 });
 if(options.measure)chooser("measure",data.resources.filter(r=>r.source_kind==="manual"),r=>{
  const f=formNode(),localDate=new Date(Date.now()-new Date().getTimezoneOffset()*60000).toISOString().slice(0,16);
  f.dataset.unit=r.unit;fields(f,[["amount","used",r.used,"number",0,Number.MAX_SAFE_INTEGER],["missing","unavailable_input",false,"checkbox"],
   ["measured","measured",localDate,"datetime-local"]]);
  if(["billing","billing_peak","hour"].includes(r.window_kind))fields(f,[["start","start","","datetime-local"],["end","end","","datetime-local"]]);
  fields(f,[["reason","reason","","textarea"]]);
  const iso=k=>f.elements[k]?.value?new Date(f.elements[k].value).toISOString():null;
  f.elements.measured.required=true;f.elements.amount.required=true;
  if(f.elements.start){f.elements.start.required=true;f.elements.end.required=true;}
  f.elements.missing.onchange=()=>{f.elements.amount.disabled=f.elements.missing.checked;f.elements.amount.required=!f.elements.missing.checked;};
  submit(f,()=>options.measure({target:r.id,amount:f.elements.missing.checked?null:val(f,"amount"),
   measured:iso("measured"),start_at:iso("start"),end_at:iso("end"),reason:reason(f)}));return f;
 });
 if(options.plan){
  const f=formNode(),s=data.settings;
  f.append(el("h3",t("plan")));
  fields(f,[["player_budget","player_budget",s.player_budget,"number",1000000,5000000],["reserve_bytes","reserve_bytes",s.reserve_bytes,"number",50000000,400000000],
   ["pending_bytes","pending_bytes",s.pending_bytes,"number",0,400000000],["growth_bytes","growth_bytes",s.growth_bytes,"number",0,400000000],
   ["owner_limit","owner_limit",s.owner_limit,"number",1,10000],["reason","reason","","textarea"]]);
  submit(f,()=>options.plan({expected:s.revision,new_player_budget:val(f,"player_budget"),new_reserve:val(f,"reserve_bytes"),
   new_pending:val(f,"pending_bytes"),new_growth:val(f,"growth_bytes"),new_owner_limit:val(f,"owner_limit"),reason:reason(f)}));
  section.append(f);
 }
 const body=group("capacity-detail-body",...Array.from(section.children).slice(1));section.append(body);root.append(section);
}
