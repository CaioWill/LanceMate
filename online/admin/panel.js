// SPDX-License-Identifier: AGPL-3.0-only
const byId = id => document.getElementById(id);
// Presentation-only dictionary; account and operator data are never translated.
const PANEL_TEXT = {
  "Central de Revisão de Conteúdo":["Content review centre","Centro de revisión de contenido"],
  "A revisão curricular está indisponível. As permissões de contribuições textuais não autorizam edição ou publicação curricular.":["Curriculum review is unavailable. Text contribution permissions do not authorize curriculum editing or publishing.","La revisión curricular no está disponible. Los permisos de contribuciones textuales no autorizan la edición ni la publicación curricular."],
  "Última consulta: {date}":["Last query: {date}", "Última consulta: {date}"],
  "Críticos ou esgotados: {number}":["Critical or exhausted: {number}", "Críticos o agotados: {number}"],
  "Consulte as denúncias e registre decisões humanas.":["Read reports and record human review decisions.", "Consulta denuncias y registra decisiones humanas."],
  "Avalie contribuições e responda ao autor.":["Review contributions and reply to the author.", "Evalúa contribuciones y responde al autor."],
  "Consulte mudanças administrativas registradas.":["Read recorded administrative changes.", "Consulta cambios administrativos registrados."],
  "Gerencie concessões de acesso da equipe.":["Manage team access grants.", "Gestiona concesiones de acceso del equipo."],
  "Confira alertas e medições disponíveis.":["Check alerts and available measurements.", "Consulta alertas y mediciones disponibles."],
  "Última atividade carregada":["Latest loaded activity", "Última actividad cargada"],
  "Consulte os dados antes de tomar uma decisão.":["Check the data before making a decision.", "Consulta los datos antes de tomar una decisión."],
  "Permissões anteriores desconhecidas":["Previous grants unknown", "Concesiones anteriores desconocidas"],
  "Abrir {area}":["Open {area}", "Abrir {area}"],
  "Indique a área afetada e o que aconteceu na descrição, quando souber.":["When known, describe the affected area and what happened.", "Si se conoce, describe el área afectada y lo ocurrido."],
  "Visão geral":["Overview", "Vista general"],
  "Modo avançado":["Advanced mode", "Modo avanzado"],
  "Apresentação":["View", "Presentación"],
  "Suas responsabilidades":["Your responsibilities", "Tus responsabilidades"],
  "Consulte uma área para conhecer a situação atual.":["Open an area to see its current status.", "Consulta un área para conocer su situación actual."],
  "Atualizar visão geral":["Refresh overview", "Actualizar vista general"],
  "Não consultado":["Not queried", "Sin consultar"],
  "Registros carregados nesta consulta: {number}":["Records loaded in this query: {number}", "Registros cargados en esta consulta: {number}"],
  "Em análise nos registros carregados: {number}":["Under review among loaded records: {number}", "En revisión entre registros cargados: {number}"],
  "Amostra da fila {state}: {number}":["Sample of {state} queue: {number}", "Muestra de cola {state}: {number}"],
  "Alertas não lidos: {number}":["Unread alerts: {number}", "Alertas sin leer: {number}"],
  "Medições atuais: {current} de {total}":["Current measurements: {current} of {total}", "Mediciones actuales: {current} de {total}"],
  "A consulta não é uma contagem global nem uma confirmação de disponibilidade geral.":["This query is not a global count or confirmation of overall availability.", "Esta consulta no es un total global ni confirma la disponibilidad general."],
  "Consultar área":["Open area", "Consultar área"],
  "Detalhes técnicos":["Technical details", "Detalles técnicos"],
  "Relato original":["Original report", "Relato original"],
  "Descrição original":["Original description", "Descripción original"],
  "Área afetada: não registrada em campo próprio":["Affected area: not recorded in a dedicated field", "Área afectada: no registrada en un campo propio"],
  "A categoria descreve o tipo da contribuição, não necessariamente a área afetada.":["The category describes the contribution type, not necessarily the affected area.", "La categoría describe el tipo de contribución, no necesariamente el área afectada."],
  "O sistema ainda não registra encaminhamento formal ou histórico completo de contribuições.":["The system does not yet record formal assignment or full contribution history.", "El sistema aún no registra asignación formal ni historial completo de contribuciones."],
  "Revisar registro":["Review record", "Revisar registro"],
  "Uma denúncia é um relato, não prova de infração. A decisão registra a triagem; não aplica punição nem altera rating.":["A report is an allegation, not proof of misconduct. A decision records review; it does not impose penalties or change ratings.", "Una denuncia es un relato, no prueba de infracción. La decisión registra la revisión; no sanciona ni modifica ratings."],
  "A resposta será exibida ao autor. A decisão atualiza o estado da contribuição, não implementa a sugestão.":["The reply will be shown to the author. The decision updates the contribution status, not its implementation.", "La respuesta será visible al autor. La decisión actualiza el estado de la contribución, no implementa la sugerencia."],
  "Filtrar categoria nos registros carregados":["Filter category in loaded records", "Filtrar categoría en registros cargados"],
  "Todas as categorias":["All categories", "Todas las categorías"],
  "Nenhum registro carregado corresponde ao filtro.":["No loaded record matches the filter.", "Ningún registro cargado coincide con el filtro."],
  "Perfil de responsabilidade":["Responsibility profile", "Perfil de responsabilidad"],
  "Personalizado / concessões atuais":["Custom / current grants", "Personalizado / concesiones actuales"],
  "Moderador de partidas":["Game report moderator", "Moderador de partidas"],
  "Revisor da comunidade":["Community reviewer", "Revisor de la comunidad"],
  "Auditor":["Auditor", "Auditor"],
  "Colaborador sem acesso administrativo":["Contributor without administrative access", "Colaborador sin acceso administrativo"],
  "Remover acesso":["Remove access", "Quitar acceso"],
  "Perfis sugerem permissões; não são cargos adicionais no servidor.":["Profiles suggest permissions; they are not additional server roles.", "Los perfiles sugieren permisos; no son cargos adicionales del servidor."],
  "Consultar e decidir denúncias de todas as categorias.":["Read and decide reports in all categories.", "Consultar y decidir denuncias de todas las categorías."],
  "Consultar e revisar contribuições de todas as categorias.":["Read and review contributions in all categories.", "Consultar y revisar contribuciones de todas las categorías."],
  "Consultar o registro de operações autorizado, sem editar seus eventos.":["Read the authorized activity log without editing events.", "Consultar el registro de operaciones autorizado, sin editar eventos."],
  "Concessões carregadas":["Loaded grants", "Concesiones cargadas"],
  "Concessões propostas":["Proposed grants", "Concesiones propuestas"],
  "Conta ainda não consultada; acessos anteriores desconhecidos.":["Account not yet queried; previous access is unknown.", "Cuenta aún no consultada; accesos anteriores desconocidos."],
  "Comparação com a última consulta, não garantia de atualização simultânea.":["Comparison with the last query, not a guarantee against concurrent changes.", "Comparación con la última consulta, no garantía contra cambios simultáneos."],
  "Gerenciar equipe é exclusivo do proprietário.":["Team management is owner-only.", "Gestionar equipo es exclusivo del propietario."],
  "A função escolhida não permite essas concessões.":["The selected role does not allow those grants.", "La función elegida no permite esas concesiones."],
  "Informações sobre capacidade":["About capacity", "Información sobre capacidad"],
  "Consumo é a medição disponível; cota é o limite de referência do fornecedor; orçamento é o limite preventivo interno; reserva é espaço planejado para operações e crescimento. Ao aproximar-se do orçamento, confira a fonte e a data antes de decidir. Sem medição não significa consumo zero.":["Usage is the available measurement; quota is the provider reference limit; budget is the internal preventive limit; reserve is space planned for operations and growth. Near budget, check source and date before deciding. No measurement does not mean zero usage.", "Consumo es la medición disponible; cuota es el límite de referencia del proveedor; presupuesto es el límite preventivo interno; reserva es espacio previsto para operaciones y crecimiento. Al acercarse al presupuesto, comprueba fuente y fecha antes de decidir. Sin medición no significa consumo cero."],
  "Ações disponíveis conforme suas concessões":["Actions available under your grants", "Acciones disponibles según tus concesiones"],
  "Detalhes da operação":["Operation details", "Detalles de la operación"],
  "Registro de auditoria":["Audit record", "Registro de auditoría"],
  "Área: {area}":["Area: {area}", "Área: {area}"],
  "Sem dados adicionais no registro.":["No additional data in this record.", "Sin datos adicionales en el registro."],
  "Voltar à visão geral":["Back to overview", "Volver a vista general"],
  "A confirmação expirou. Digite o código atual do autenticador e tente novamente.":["Confirmation expired. Enter the current authenticator code and try again.","La confirmación caducó. Introduce el código actual del autenticador e inténtalo de nuevo."],
  "A conta informada não foi encontrada.":["The specified account was not found.","No se encontró la cuenta indicada."],
  "Abrir painel após a confirmação":["Open panel after confirmation","Abrir panel tras la confirmación"],
  "Abuso":["Abuse","Abuso"],
  "Aceita":["Accepted","Aceptada"],
  "Acessibilidade":["Accessibility","Accesibilidad"],
  "Acesso administrativo indisponível.":["Administrative access unavailable.","Acceso administrativo no disponible."],
  "Acesso administrativo indisponível. Entre novamente com uma conta autorizada.":["Administrative access unavailable. Sign in again with an authorized account.","Acceso administrativo no disponible. Entra de nuevo con una cuenta autorizada."],
  "Adicione esta chave manualmente no autenticador como código baseado em tempo. Mantenha a chave em sigilo.":["Add this key manually in your authenticator as a time-based code. Keep the key secret.","Añade esta clave manualmente en el autenticador como código basado en tiempo. Mantén la clave en secreto."],
  "Administrador":["Administrator","Administrador"],
  "Administração do LanceMate":["LanceMate administration","Administración de LanceMate"],
  "Alterar acesso":["Change access","Modificar acceso"],
  "Arquivada":["Dismissed","Archivada"],
  "Associe um aplicativo autenticador à sua conta antes de acessar o painel.":["Link an authenticator app to your account before accessing the panel.","Vincula una aplicación de autenticación a tu cuenta antes de acceder al panel."],
  "Atribua apenas as permissões existentes. Alterações exigem nova confirmação.":["Assign only existing permissions. Changes require fresh confirmation.","Asigna solo los permisos existentes. Los cambios requieren una nueva confirmación."],
  "Atribuição de propriedade":["Ownership assignment","Asignación de propiedad"],
  "Auditoria":["Audit log","Auditoría"],
  "Autenticador":["Authenticator","Autenticador"],
  "Autenticador confirmado":["Authenticator confirmed","Autenticador confirmado"],
  "Autenticador {number}":["Authenticator {number}","Autenticador {number}"],
  "Cancelar":["Cancel","Cancelar"],
  "Capacidade e alertas":["Capacity and alerts","Capacidad y alertas"],
  "Carregar mais":["Load more","Cargar más"],
  "Carregando…":["Loading…","Cargando…"],
  "Claro":["Light","Claro"],
  "Colaborador":["Contributor","Colaborador"],
  "Conexão indisponível. Consulte o estado antes de repetir a operação.":["Connection unavailable. Check the state before repeating the action.","Conexión no disponible. Consulta el estado antes de repetir la operación."],
  "Configurar autenticador":["Set up authenticator","Configurar autenticador"],
  "Confira a decisão, a justificativa ou as permissões escolhidas.":["Check the decision, rationale or selected permissions.","Comprueba la decisión, la justificación o los permisos elegidos."],
  "Confirmada na triagem":["Substantiated in review","Confirmada en revisión"],
  "Confirmar":["Confirm","Confirmar"],
  "Confirmação indisponível.":["Confirmation unavailable.","Confirmación no disponible."],
  "Confirme a configuração no autenticador":["Confirm setup with your authenticator","Confirma la configuración con el autenticador"],
  "Confirme a decisão: {decision}":["Confirm decision: {decision}","Confirma la decisión: {decision}"],
  "Confirme a entrada no autenticador":["Confirm sign-in with your authenticator","Confirma el acceso con el autenticador"],
  "Confirme a função {role} para {target}":["Confirm role {role} for {target}","Confirma la función {role} para {target}"],
  "Confirme a operação de capacidade no autenticador":["Confirm the capacity action with your authenticator","Confirma la operación de capacidad con el autenticador"],
  "Confirme a remoção de {target}":["Confirm removal of {target}","Confirma la eliminación de {target}"],
  "Confirme no autenticador":["Confirm with your authenticator","Confirma con tu autenticador"],
  "Confirme o e-mail da conta de jogo antes de entrar.":["Confirm the game account email before signing in.","Confirma el correo de la cuenta de juego antes de entrar."],
  "Consulta de medições disponíveis; não representa capacidade comprovada nem contratação de recursos.":["Available measurements; this is not proven capacity or a resource purchase.","Consulta de mediciones disponibles; no representa capacidad comprobada ni contratación de recursos."],
  "Consultar auditoria":["Load audit log","Consultar auditoría"],
  "Consultar capacidade":["Load capacity","Consultar capacidad"],
  "Consultar contribuições":["Load contributions","Consultar contribuciones"],
  "Consultar denúncias":["Load reports","Consultar denuncias"],
  "Consultar equipe":["Load team","Consultar equipo"],
  "Consulte para carregar os registros.":["Load the records to begin.","Consulta para cargar los registros."],
  "Conta anterior {id}":["Previous account {id}","Cuenta anterior {id}"],
  "Conta denunciada: {id}":["Reported account: {id}","Cuenta denunciada: {id}"],
  "Conteúdo didático":["Learning content","Contenido didáctico"],
  "Contribuição atualizada.":["Contribution updated.","Contribución actualizada."],
  "Contribuições":["Contributions","Contribuciones"],
  "Código":["Code","Código"],
  "Código de seis dígitos":["Six-digit code","Código de seis dígitos"],
  "Decisão":["Decision","Decisión"],
  "Decisão de triagem":["Review decision","Decisión de revisión"],
  "Decisão registrada.":["Decision recorded.","Decisión registrada."],
  "Denúncias":["Reports","Denuncias"],
  "Duplicada":["Duplicate","Duplicada"],
  "E-mail":["Email","Correo electrónico"],
  "Editar permissões":["Edit permissions","Editar permisos"],
  "Em análise":["Under review","En revisión"],
  "Entrar":["Sign in","Entrar"],
  "Entrar na administração":["Sign in to administration","Entrar en administración"],
  "Equipe":["Team","Equipo"],
  "Escreva uma resposta para o autor.":["Write a reply for the author.","Escribe una respuesta al autor."],
  "Escuro":["Dark","Oscuro"],
  "Estado da fila":["Queue status","Estado de la cola"],
  "Falha no aplicativo":["App bug","Fallo en la aplicación"],
  "Falha no serviço":["Service error","Error del servicio"],
  "Fila privada de contribuições. A resposta será visível ao autor.":["Private contribution queue. The reply will be visible to the author.","Cola privada de contribuciones. La respuesta será visible al autor."],
  "Fora da equipe":["Not on team","Fuera del equipo"],
  "Função":["Role","Función"],
  "Função: {role}":["Role: {role}","Función: {role}"],
  "Gerar chave de configuração":["Generate setup key","Generar clave de configuración"],
  "Gerenciar equipe":["Manage team","Gestionar equipo"],
  "Grande":["Large","Grande"],
  "Histórico da denúncia":["Report history","Historial de denuncia"],
  "Histórico das operações administrativas registradas pelo servidor.":["History of administrative actions recorded by the server.","Historial de operaciones administrativas registradas por el servidor."],
  "Ideia":["Idea","Idea"],
  "Idioma":["Language","Idioma"],
  "Implementada":["Implemented","Implementada"],
  "Indisponível":["Unavailable","No disponible"],
  "Informe a justificativa.":["Enter a rationale.","Indica la justificación."],
  "Informe o UUID da conta.":["Enter the account UUID.","Indica el UUID de la cuenta."],
  "Interface":["Interface","Interfaz"],
  "Jogo limpo":["Fair play","Juego limpio"],
  "Justificativa":["Rationale","Justificación"],
  "Limite temporário. Aguarde antes de tentar novamente.":["Temporary limit. Wait before trying again.","Límite temporal. Espera antes de volver a intentarlo."],
  "Mantenha esta tela aberta enquanto o operador conclui a atribuição ou recuperação em até cinco minutos.":["Keep this screen open while the operator completes assignment or recovery within five minutes.","Mantén esta pantalla abierta mientras el operador completa la asignación o recuperación en un máximo de cinco minutos."],
  "Moderador":["Moderator","Moderador"],
  "Mudança na equipe":["Team change","Cambio en el equipo"],
  "Muito grande":["Extra large","Muy grande"],
  "Nenhum registro disponível.":["No records available.","No hay registros disponibles."],
  "Nenhuma decisão registrada.":["No recorded decision.","No hay decisiones registradas."],
  "Não foi possível concluir a operação. Confira o código, a sessão ou os dados.":["Could not complete the operation. Check the code, session or data.","No se pudo completar la operación. Comprueba el código, la sesión o los datos."],
  "Não foi possível consultar. Atualize antes de decidir.":["Could not load records. Refresh before deciding.","No se pudieron consultar los registros. Actualiza antes de decidir."],
  "Não foi possível preparar o autenticador.":["Could not set up the authenticator.","No se pudo preparar el autenticador."],
  "O Supabase recusou a entrada. Confira o e-mail e a senha da conta de jogo criada para este projeto.":["Supabase denied sign-in. Check the email and password of the game account created for this project.","Supabase rechazó el acceso. Comprueba el correo y la contraseña de la cuenta de juego creada para este proyecto."],
  "O autenticador não confirmou o código. Confira a conta selecionada e tente com o código atual.":["The authenticator did not confirm the code. Check the selected account and try the current code.","El autenticador no confirmó el código. Comprueba la cuenta seleccionada e inténtalo con el código actual."],
  "O painel ainda não está habilitado neste projeto.":["The panel is not enabled in this project yet.","El panel aún no está habilitado en este proyecto."],
  "O painel precisa da configuração privada de um projeto Supabase.":["The panel needs a private Supabase project configuration.","El panel necesita la configuración privada de un proyecto Supabase."],
  "O registro foi atualizado. Consulte a lista novamente antes de decidir.":["The record was updated. Reload the list before deciding.","El registro se actualizó. Consulta la lista de nuevo antes de decidir."],
  "O registro já não está disponível.":["The record is no longer available.","El registro ya no está disponible."],
  "Operador {actor}":["Operator {actor}","Operador {actor}"],
  "Operação indisponível para este estado.":["Action unavailable for this status.","Operación no disponible para este estado."],
  "Outra pessoa da equipe deve revisar esta contribuição.":["Another team member must review this contribution.","Otro miembro del equipo debe revisar esta contribución."],
  "Outro":["Other","Otro"],
  "Padrão":["Default","Predeterminado"],
  "Painel administrativo":["Administration panel","Panel administrativo"],
  "Permissões":["Permissions","Permisos"],
  "Permissões atualizadas.":["Permissions updated.","Permisos actualizados."],
  "Permissões verificadas pelo servidor a cada operação.":["Permissions are checked by the server for each operation.","El servidor verifica los permisos en cada operación."],
  "Planejada":["Planned","Planificada"],
  "Preparar conta para atribuição ou recuperação de propriedade":["Prepare account for ownership assignment or recovery","Preparar cuenta para asignación o recuperación de propiedad"],
  "Processando…":["Processing…","Procesando…"],
  "Proprietário":["Owner","Propietario"],
  "Próximas contribuições":["More contributions","Más contribuciones"],
  "Próximas denúncias":["More reports","Más denuncias"],
  "Próximo estado":["Next status","Próximo estado"],
  "Próximos membros":["More team members","Más miembros"],
  "Reabrir":["Reopen","Reabrir"],
  "Recebida":["Received","Recibida"],
  "Recuperação de propriedade":["Ownership recovery","Recuperación de propiedad"],
  "Recusada":["Declined","Rechazada"],
  "Referência {id}":["Reference {id}","Referencia {id}"],
  "Registro {id}":["Record {id}","Registro {id}"],
  "Registros anteriores":["Older records","Registros anteriores"],
  "Registros carregados: {number}":["Records loaded: {number}","Registros cargados: {number}"],
  "Remover acesso da equipe":["Remove team access","Quitar acceso del equipo"],
  "Justificativa anterior: {response}":["Previous rationale: {response}","Justificación anterior: {response}"],
  "Resposta anterior: {response}":["Previous reply: {response}","Respuesta anterior: {response}"],
  "Resposta visível ao autor":["Reply visible to author","Respuesta visible al autor"],
  "Revisar contribuição":["Review contribution","Revisar contribución"],
  "Revisar contribuições":["Review contributions","Revisar contribuciones"],
  "Revisar decisão":["Review decision","Revisar decisión"],
  "Revisar denúncias":["Review reports","Revisar denuncias"],
  "Revisar mudança de acesso":["Review access change","Revisar cambio de acceso"],
  "Revisão de contribuição":["Contribution review","Revisión de contribución"],
  "Sair":["Exit","Salir"],
  "Selecione o autenticador e informe um código válido.":["Select the authenticator and enter a valid code.","Selecciona el autenticador e introduce un código válido."],
  "Sem permissões":["No permissions","Sin permisos"],
  "Senha":["Password","Contraseña"],
  "Sessão administrativa":["Administrative session","Sesión administrativa"],
  "Sessão encerrada.":["Session ended.","Sesión cerrada."],
  "Sessão indisponível.":["Session unavailable.","Sesión no disponible."],
  "Sessão local encerrada. O servidor não confirmou a revogação.":["Local session ended. The server did not confirm revocation.","Sesión local cerrada. El servidor no confirmó la revocación."],
  "Sistema":["System","Sistema"],
  "Sua sessão expirou. Entre novamente.":["Your session expired. Sign in again.","Tu sesión ha caducado. Entra de nuevo."],
  "Tamanho do texto":["Text size","Tamaño del texto"],
  "Tema":["Theme","Tema"],
  "Teste":["Testing","Prueba"],
  "Tradução":["Translation","Traducción"],
  "Triagem humana dos relatos e histórico de decisões. A triagem não altera ratings ou resultados.":["Human review of reports and decision history. Review does not change ratings or results.","Revisión humana de denuncias e historial de decisiones. La revisión no modifica ratings ni resultados."],
  "UUID da conta":["Account UUID","UUID de la cuenta"],
  "Área restrita. As operações dependem da autorização vigente e da confirmação com autenticador.":["Restricted area. Actions depend on current authorization and authenticator confirmation.","Área restringida. Las operaciones dependen de la autorización vigente y de la confirmación con autenticador."],
  "Áreas administrativas":["Administration areas","Áreas administrativas"]
};
const locale=()=>byId("capacity-language").value;
const tr=(key,values={})=>{
 const phrase=locale()==="pt-BR"?key:PANEL_TEXT[key]?.[locale()==="en"?0:1]??key;
 return phrase.replace(/\{(\w+)\}/g,(match,k)=>Object.hasOwn(values,k)?String(values[k]):match);
};
const localizedNodes=new WeakMap();
function bindText(node,render){
 const text=document.createTextNode(render());
 node.replaceChildren(text);node.removeAttribute("data-tr");
 node.dataset.localized="true";localizedNodes.set(node,{text,render});
 return node;
}
function bound(tag,render){return bindText(document.createElement(tag),render);}
function translated(tag,key,values){return bound(tag,()=>tr(key,values));}
function translatePanel(){
 document.documentElement.lang=locale();
 for(const node of document.querySelectorAll("[data-tr]"))node.textContent=tr(node.dataset.tr);
 for(const node of document.querySelectorAll("[data-localized]")){
  const entry=localizedNodes.get(node);if(entry)entry.text.nodeValue=entry.render();
 }
 document.querySelector(".admin-nav").setAttribute("aria-label",tr("Áreas administrativas"));
 document.title=tr("Administração do LanceMate");
}
const show = (id, visible) => {
 byId(id).hidden = !visible;
 const link=document.querySelector('.admin-nav [data-section="'+id+'"]');
 if(link)link.hidden=!visible;
};
let statusMessage="";
const status = message => { statusMessage=message; bindText(byId("status"),()=>tr(message)); };
const listStatus=(section,key,values)=>bindText(byId(section+"-status"),()=>tr(key,values));

const uuid = value => typeof value === "string" && /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(value);
const roles = {owner:"Proprietário", administrator:"Administrador", moderator:"Moderador", contributor:"Colaborador"};
const decisions = {open:"Em análise", dismissed:"Arquivada", substantiated:"Confirmada na triagem"};
const categories = {abuse:"Abuso", fair_play:"Jogo limpo", other:"Outro"};
const contributionCategories = {idea:"Ideia",bug:"Falha no aplicativo",accessibility:"Acessibilidade",interface:"Interface",
  code:"Código",translation:"Tradução",content:"Conteúdo didático",testing:"Teste"};
const contributionStates = {received:"Recebida",reviewing:"Em análise",accepted:"Aceita",planned:"Planejada",
  implemented:"Implementada",duplicate:"Duplicada",declined:"Recusada"};
const contributionTransitions = {received:["reviewing","duplicate","declined"],reviewing:["accepted","duplicate","declined"],
  accepted:["planned","implemented","reviewing"],planned:["implemented","reviewing"],implemented:["reviewing"],duplicate:["reviewing"],declined:["reviewing"]};
const permissionLabels = {"reports.review":"Revisar denúncias", "audit.read":"Consultar auditoria", "staff.manage":"Gerenciar equipe",
  "community.review":"Revisar contribuições"};
const limits = {administrator:["reports.review","audit.read","community.review"],
  moderator:["reports.review","community.review"], contributor:[]};
const labels = (permissions = []) => permissions.map(value => permissionLabels[value] ? tr(permissionLabels[value]) : value).join(", ") || tr("Sem permissões");
const date = value => value != null && Number.isFinite(new Date(value).getTime()) ? new Date(value).toLocaleString(locale()) : "—";
const localized = (dictionary, value) => tr(Object.hasOwn(dictionary, value) ? dictionary[value] : "Indisponível");
const authMessages = new Map([
  ["invalid_credentials", "O Supabase recusou a entrada. Confira o e-mail e a senha da conta de jogo criada para este projeto."],
  ["email_not_confirmed", "Confirme o e-mail da conta de jogo antes de entrar."],
  ["mfa_verification_failed", "O autenticador não confirmou o código. Confira a conta selecionada e tente com o código atual."],
  ["mfa_challenge_expired", "A confirmação expirou. Digite o código atual do autenticador e tente novamente."]
]);

let config, token, factors = [], unverifiedFactor, pendingAction, busy = false, preparingRecovery = false;
let lifecycle = new AbortController();
let verificationReturn=null;
let cursors = {};
let adminMode="simple",activeSection="overview",effectiveSections=new Set(),overviewData=new Map(),staffCache=new Map();
try{if(localStorage.getItem("lm-admin-view")==="advanced")adminMode="advanced";}catch(_){}
function applyAdminMode(mode, persist=false){
 adminMode=mode==="advanced"?"advanced":"simple";
 document.documentElement.dataset.adminMode=adminMode;
 byId("admin-mode").value=adminMode;
 if(persist)try{localStorage.setItem("lm-admin-view",adminMode);}catch(_){}
 selectAdminSection(activeSection,false);syncTechnicalDetails();
}
function selectAdminSection(section, focus=true){
 if(section!=="overview"&&!effectiveSections.has(section))return;
 activeSection=section;
 for(const node of document.querySelectorAll(".admin-sections > section"))node.classList.toggle("admin-selected",node.id===section);
 for(const link of document.querySelectorAll(".admin-nav a")){
   if(link.dataset.section===section)link.setAttribute("aria-current","location");else link.removeAttribute("aria-current");
 }
 if(focus){const heading=byId(section).querySelector("h2");heading.tabIndex=-1;heading.focus({preventScroll:true});heading.scrollIntoView({block:"start"});}
}
function syncTechnicalDetails(root=document){
 for(const node of root.querySelectorAll("details[data-technical],.capacity-technical"))node.open=adminMode==="advanced";
}
const responsibilities={cases:"Consulte as denúncias e registre decisões humanas.",community:"Avalie contribuições e responda ao autor.",audit:"Consulte mudanças administrativas registradas.",staff:"Gerencie concessões de acesso da equipe.",capacity:"Confira alertas e medições disponíveis."};
const sectionNames={cases:"Denúncias",community:"Contribuições",staff:"Equipe",audit:"Auditoria",capacity:"Capacidade e alertas"};
function renderOverview(){
 const root=byId("overview-cards");root.replaceChildren();
 for(const section of effectiveSections){
  const card=textElement("article","");card.className="admin-overview-card";
  const data=overviewData.get(section);
  card.append(translated("h3",sectionNames[section]),translated("p",responsibilities[section]));
  if(data?.error)card.append(translated("p","Não foi possível consultar. Atualize antes de decidir."));
  else if(data?.loading)card.append(translated("p","Carregando…"));
  else if(section==="capacity"&&data){
    card.append(translated("p","Alertas não lidos: {number}",{number:data.unread}),
      translated("p","Medições atuais: {current} de {total}",{current:data.current,total:data.total}),translated("p","Críticos ou esgotados: {number}",{number:data.critical}));
  }else if(data){
    if(section==="cases")card.append(translated("p","Em análise nos registros carregados: {number}",{number:data.pending}));
    if(section==="community")card.append(bound("p",()=>tr("Amostra da fila {state}: {number}",{state:localized(contributionStates,data.state),number:data.count})));
    else card.append(translated("p","Registros carregados nesta consulta: {number}",{number:data.count}));
    if(section==="audit"&&data.latest)card.append(bound("p",()=>tr("Última atividade carregada")+": "+date(data.latest)));
  }else card.append(translated("p","Não consultado"));
  if(data?.at)card.append(bound("p",()=>tr("Última consulta: {date}",{date:date(data.at)})));
  const open=bound("button",()=>tr("Abrir {area}",{area:tr(sectionNames[section])}));open.type="button";
  open.onclick=()=>{if(busy)return;selectAdminSection(section);void run(()=>section==="capacity"?loadCapacity():loadPage(section));};
  card.append(open);root.append(card);
 }
}
function disclosure(label,...children){
 const details=document.createElement("details");details.className="admin-disclosure";if(label==="Detalhes técnicos"||label==="Detalhes da operação"){details.dataset.technical="true";details.open=adminMode==="advanced";}const body=document.createElement("div");body.className="admin-detail-body";body.append(...children);details.append(translated("summary",label),body);return details;
}
function contextHelp(label,key){return disclosure(label,translated("p",key));}
function applyCategoryFilter(){
 const value=byId("community-category").value;
 const records=[...byId("community-list").querySelectorAll("article")];
 for(const record of records)record.hidden=Boolean(value&&record.dataset.category!==value);
 byId("category-empty").hidden=!(records.length&&records.every(r=>r.hidden));
}
const responsibilityProfiles={
 games:{role:"moderator",grants:["reports.review"]},community:{role:"moderator",grants:["community.review"]},
 audit:{role:"administrator",grants:["audit.read"]},admin:{role:"administrator",grants:["reports.review","audit.read","community.review"]},
 contributor:{role:"contributor",grants:[]},remove:{role:"",grants:[]}
};
function staffComparison(){
 const form=byId("edit-staff"),member=staffCache.get(form.elements.target.value.trim()),role=form.elements.role.value;
 bindText(byId("staff-before"),()=>member?tr("Concessões carregadas")+": "+localized(roles,member.member_role)+" · "+labels(member.permissions):tr("Conta ainda não consultada; acessos anteriores desconhecidos."));
 bindText(byId("staff-after"),()=>tr("Concessões propostas")+": "+(role?localized(roles,role):tr("Remover acesso"))+" · "+labels([...form.elements.permissions].filter(b=>b.checked&&!b.disabled).map(b=>b.value)));
}
function chooseProfile(){
 const profile=responsibilityProfiles[byId("staff-profile").value];if(!profile)return;
 const form=byId("edit-staff");form.elements.role.value=profile.role;
 for(const box of form.elements.permissions)box.checked=profile.grants.includes(box.value);
 updateStaffPermissions();staffComparison();
}

let capacityOwner=false,capacityData=null,capacityTimer=null,capacityRequest=0;

async function request(path, {method = "POST", body, session = token} = {}) {
  const headers = {apikey:config.key};
  if (session) headers.Authorization = "Bearer " + session;
  if (body !== undefined) headers["Content-Type"] = "application/json";
  const response = await fetch(config.origin + path, {
    method, headers, body:JSON.stringify(body), credentials:"omit", redirect:"error",
    cache:"no-store", referrerPolicy:"no-referrer",
    signal:AbortSignal.any([lifecycle.signal, AbortSignal.timeout(12000)])
  });
  if (!response.ok) {
    const failure = await response.json().catch(() => null);
    throw Object.assign(new Error("Falha no serviço"), {
      status:response.status, code:failure?.code ?? failure?.error_code
    });
  }
  if (response.status === 204) return null;
  const payload = await response.text();
  return payload ? JSON.parse(payload) : null;
}
async function rpc(name, body = {}) {
  try {
    return await request("/rest/v1/rpc/lance_admin_" + name, {body});
  } catch (error) {
    if (error.status === 401 || error.status === 403 || error.code === "42501") {
      await closeSession().catch(() => {});
      throw new Error(error.status===401?"Sua sessão expirou. Entre novamente.":"Acesso administrativo indisponível. Entre novamente com uma conta autorizada.");
    }
    if (error.code === "PGRST202" || error.status === 404 && error.code !== "P0404") {
      await closeSession().catch(() => {});
      throw new Error("O painel ainda não está habilitado neste projeto.");
    }
    if (error.code === "P0409") throw new Error("O registro foi atualizado. Consulte a lista novamente antes de decidir.");
    if (error.code === "P0404") throw new Error("O registro já não está disponível.");
    if (error.code === "P0422") throw new Error("Outra pessoa da equipe deve revisar esta contribuição.");
    if (error.code === "23503") throw new Error("A conta informada não foi encontrada.");
    if (error.code === "22023") throw new Error("Confira a decisão, a justificativa ou as permissões escolhidas.");
    throw error;
  }
}

function resetSession() {
  lifecycle.abort();
  lifecycle = new AbortController();
  token = null;
  factors = [];
  unverifiedFactor = null;
  pendingAction = null;
  verificationReturn=null;
  preparingRecovery = false;
  cursors = {};effectiveSections.clear();overviewData.clear();staffCache.clear();activeSection="overview";renderOverview();
  capacityOwner=false;capacityData=null;capacityRequest++;clearInterval(capacityTimer);capacityTimer=null;
  show("capacity",false);show("load-capacity",true);byId("capacity-content").replaceChildren();byId("capacity-status").textContent="";
  for(const section of Object.keys(sectionNames))show(section,false);
  for (const id of ["logout","enrollment","setup-key","verify","recovery","console","more-cases","more-community","more-staff","more-audit"]) show(id,false);
  for (const id of ["case-list","community-list","staff-list","audit-list"]) byId(id).replaceChildren();
  byId("setup-key").querySelector("code").textContent = "";
  byId("role").textContent = "";localizedNodes.delete(byId("role"));
  for(const section of ["cases","community","staff","audit"])listStatus(section,"Consulte para carregar os registros.");
  for(const link of document.querySelectorAll(".admin-nav a"))link.removeAttribute("aria-current");
  byId("edit-staff").reset();byId("staff-profile").value="";staffComparison();
  byId("verify").reset();
  byId("login").elements.recovery.checked = false;
  byId("enroll").disabled = false;
  updateStaffPermissions();
  show("login", Boolean(config));
}
async function closeSession() {
  const session = token;
  resetSession();
  if (!session) return;
  try {
    await request("/auth/v1/logout?scope=local", {session});
  } catch (error) {
    if (error.status !== 401) throw new Error("Sessão local encerrada. O servidor não confirmou a revogação.");
  }
}

async function run(operation) {
  if (busy) return;
  busy = true;
  const buttons = document.querySelectorAll("button:not(:disabled)");
  for (const button of buttons) {
    button.setAttribute("aria-disabled", "true");
  }
  status("Processando…");
  try {
    await operation();
  } catch (error) {
    if (error.name === "AbortError") return;
    status(error.status === 429 ? "Limite temporário. Aguarde antes de tentar novamente."
      : error.status ? authMessages.get(error.code) ?? "Não foi possível concluir a operação. Confira o código, a sessão ou os dados."
      : error instanceof TypeError || error.name === "TimeoutError" ? "Conexão indisponível. Consulte o estado antes de repetir a operação."
      : error.message);
  } finally {
    for (const button of buttons) button.removeAttribute("aria-disabled");
    busy = false;
    if(statusMessage==="Processando…")status("");
  }
}

function acceptToken(result) {
  const candidate = result?.access_token;
  if (typeof candidate !== "string" || candidate.length > 8192 || !/^[\w-]+\.[\w-]+\.[\w-]+$/.test(candidate)) {
    throw new Error("Sessão indisponível.");
  }
  token = candidate;
}
function startVerification(title, action) {
  verificationReturn=document.activeElement;
  pendingAction = action;
  const select = byId("verify").elements.factor;
  const available = unverifiedFactor ? [unverifiedFactor] : factors;
  select.replaceChildren(...available.map((factor, i) =>
    factor.friendly_name ? new Option(factor.friendly_name,factor.id) : Object.assign(translated("option","Autenticador {number}",{number:i+1}),{value:factor.id})));
  bindText(byId("verify-title"),typeof title==="function"?title:()=>tr(title));
  show("factor-label", available.length > 1);
  show("verify", true);
  show("console", false);
  byId("verify").elements.code.focus();
}
async function openConsole() {
  const [access] = await rpc("access");
  if (!access||!Array.isArray(access.permissions)||!Object.hasOwn(roles,access.member_role)) {
    await closeSession();
    throw new Error("Acesso administrativo indisponível.");
  }
  const permissions = access.permissions;
  show("recovery", false);
  bindText(byId("role"),()=>tr("Função: {role}",{role:localized(roles,access.member_role)}));
  capacityOwner=access.member_role==="owner";
  show("capacity",capacityOwner);
  if(!capacityOwner){capacityData=null;capacityRequest++;clearInterval(capacityTimer);capacityTimer=null;byId("capacity-content").replaceChildren();}
  show("cases", permissions.includes("reports.review"));
  show("community", permissions.includes("community.review"));
  show("staff", permissions.includes("staff.manage"));
  show("audit", permissions.includes("audit.read"));
  effectiveSections=new Set(Object.keys(sectionNames).filter(id=>!byId(id).hidden));
  show("console", true);renderOverview();applyAdminMode(adminMode);
  selectAdminSection("overview");

}
function capacityLocale(){return locale();}
function capacityFailure(){
 show("load-capacity",true);
 overviewData.set("capacity",{error:true});renderOverview();
 capacityData=null;clearInterval(capacityTimer);capacityTimer=null;
 byId("capacity-content").replaceChildren();
 byId("capacity-status").textContent=capacityText("capacity_error",capacityLocale());
}
async function loadCapacity({quiet=false}={}){
 if(!capacityOwner||!token)return;
 const seq=++capacityRequest,session=token;
 if(!quiet)byId("capacity-status").textContent=tr("Carregando…");
 try{
  const result=await request("/rest/v1/rpc/lance_admin_capacity",{body:{}});
  if(seq!==capacityRequest||session!==token||!capacityOwner)return;
  capacityData=result;overviewData.set("capacity",{unread:result.unread,current:result.resources.filter(r=>r.availability==="fresh").length,total:result.resources.length,critical:result.resources.filter(r=>r.availability==="fresh"&&r.level>=3).length,at:Date.now()});renderOverview();renderCapacity();show("load-capacity",false);
  byId("capacity-status").textContent=capacityText("unread",capacityLocale())+": "+result.unread;
  if(!capacityTimer)capacityTimer=setInterval(()=>{
   if(capacityOwner&&!busy&&!document.hidden&&!byId("console").hidden&&!byId("capacity-content").querySelector(".capacity-settings[open],.capacity-history[open]")&&!byId("capacity-content").contains(document.activeElement))
    void run(()=>loadCapacity({quiet:true}));
  },120000);
 }catch(error){
  if(seq!==capacityRequest||session!==token||!capacityOwner)return;
  capacityFailure();
  if([401,403].includes(error.status)||error.code==="42501"){await closeSession().catch(()=>{});status(error.status===401?"Sua sessão expirou. Entre novamente.":"Acesso administrativo indisponível.");}
 }
}
function renderCapacity(){
 if(!capacityOwner||!capacityData)return;
 const write=(action,body)=>{
  if(busy||!capacityOwner)return;
  confirmChange("Confirme a operação de capacidade no autenticador",async()=>{
   if(!capacityOwner)return;
   try{await request("/rest/v1/rpc/lance_admin_capacity_"+action,{body});await loadCapacity();}
   catch(error){if([401,403].includes(error.status)||error.code==="42501"){await closeSession().catch(()=>{});throw new Error("Acesso administrativo indisponível.");}throw error;}
  });
 };
 renderCapacityAdmin(byId("capacity-content"),capacityData,{locale:capacityLocale(),
  refresh:()=>run(loadCapacity),
  read:target_id=>run(async()=>{
   try{await request("/rest/v1/rpc/lance_admin_capacity_read",{body:{target_id}});await loadCapacity();}
   catch(error){if([401,403].includes(error.status)||error.code==="42501"){await closeSession().catch(()=>{});throw new Error("Acesso administrativo indisponível.");}throw error;}
  }),change:body=>write("config",body),measure:body=>write("measure",body),plan:body=>write("plan",body)});
 syncTechnicalDetails(byId("capacity-content"));
}
byId("load-capacity").onclick=()=>run(loadCapacity);
byId("capacity-language").onchange=()=>{
 translatePanel();
 if(capacityData){renderCapacity();byId("capacity-status").textContent=capacityText("unread",locale())+": "+capacityData.unread;}
 else if(byId("capacity-status").textContent)byId("capacity-status").textContent=capacityText("capacity_error",locale());
};
byId("admin-theme").onchange=event=>{document.documentElement.dataset.theme=event.target.value;};
byId("admin-text").onchange=event=>{document.documentElement.dataset.text=event.target.value;};
document.querySelector(".admin-nav").addEventListener("click",event=>{
 const link=event.target.closest("a[data-section]");if(!link||link.hidden)return;
 event.preventDefault();selectAdminSection(link.dataset.section);
});
byId("admin-mode").onchange=()=>applyAdminMode(byId("admin-mode").value,true);
byId("overview-refresh").onclick=()=>run(async()=>{
 for(const section of [...effectiveSections]){
  if(!token)return;
  if(section==="capacity"){await loadCapacity();continue;}
  try{await loadPage(section);}catch(error){if(!token)throw error;}
 }
});
byId("community-category").onchange=applyCategoryFilter;
byId("staff-profile").onchange=chooseProfile;
byId("edit-staff").addEventListener("input",event=>{
 if(event.target.name==="permissions")byId("staff-profile").value="";
 staffComparison();
});

function finishSignIn() {
  if (!preparingRecovery) return openConsole();
  show("recovery", true);
  byId("recovery-complete").focus();
}
function confirmChange(title, operation) {
  startVerification(title, async () => {
    show("console", true);
    await operation();
  });
}
function textElement(tag, value) {
  const node = document.createElement(tag);
  node.textContent = value;
  return node;
}

function renderCase(report) {
  const article = document.createElement("article");article.className="admin-record";
  const details = document.createElement("details");
  const historyBody=document.createElement("div");historyBody.className="admin-detail-body";
  details.append(translated("summary","Histórico da denúncia"),historyBody);
  let historyCursor;
  const moreHistory=translated("button","Carregar mais");moreHistory.type="button";
  const loadHistory=()=>run(async()=>{
    const rows=await rpc("report_history",{target_case:report.case_id,...(historyCursor===undefined?{}:{before_revision:historyCursor})});
    if(!details.isConnected)return;
    moreHistory.remove();
    if(!rows.length&&!details.dataset.loaded)historyBody.append(translated("p","Nenhuma decisão registrada."));
    for(const row of rows)historyBody.append(bound("p",()=>date(row.decided_at)+" · "+localized(decisions,row.decision)+" · "+row.rationale));
    details.dataset.loaded="true";
    if(rows.length===50){historyCursor=rows.at(-1).revision;historyBody.append(moreHistory);}
  });
  moreHistory.onclick=loadHistory;
  details.addEventListener("toggle",()=>{if(details.open&&!details.dataset.loaded)loadHistory();});
  article.append(bound("h3",()=>localized(categories,report.category)),
    Object.assign(bound("p",()=>localized(decisions,report.decision) + " · " + date(report.created_at)),{className:"admin-meta"}),
    translated("h4","Relato original"),textElement("p",report.note),disclosure("Detalhes técnicos",translated("p","Conta denunciada: {id}",{id:report.reported}),textElement("p",report.case_id)),details,translated("p","Uma denúncia é um relato, não prova de infração. A decisão registra a triagem; não aplica punição nem altera rating."));
  if(report.rationale)article.append(translated("p","Justificativa anterior: {response}",{response:report.rationale}));
  const form = document.createElement("form");
  const actionLabel = translated("label","Decisão");
  const action = document.createElement("select");
  const options = report.decision === "open" ? ["dismissed","substantiated"] : Object.hasOwn(decisions,report.decision)?["open"]:[];
  if(!options.length){article.append(translated("p","Operação indisponível para este estado."));return article;}
  for (const value of options) action.add(Object.assign(translated("option",value === "open" ? "Reabrir" : decisions[value]),{value}));
  actionLabel.append(action);
  const explanationLabel = translated("label","Justificativa");
  const explanation = document.createElement("textarea");
  explanation.required = true;
  explanation.maxLength = 500;
  explanationLabel.append(explanation);
  const submit = translated("button","Revisar decisão");
  submit.type = "submit";
  form.append(actionLabel,explanationLabel,submit);
  form.addEventListener("submit", event => {
    event.preventDefault();
    if (busy) return;
    const note = explanation.value.trim();
    if (!note) { status("Informe a justificativa."); explanation.focus(); return; }
    const choice = action.value;
    confirmChange(()=>tr("Confirme a decisão: {decision}",{decision:tr(choice === "open" ? "Reabrir" : decisions[choice])}), async () => {
      await rpc("review_report", {target_case:report.case_id, expected_revision:report.revision, resolution:choice, explanation:note});
      status("Decisão registrada.");
      await loadPage("cases");
    });
  });
  article.append(disclosure("Revisar registro",form));
  return article;
}

function renderStaff(member) {
  const item = bound("li",()=>member.user_id + " · " + localized(roles,member.member_role) + " · " + labels(member.permissions) + " ");
  const edit = translated("button","Editar permissões");
  edit.type = "button";
  edit.addEventListener("click", () => {
    if (busy) return;
    const form = byId("edit-staff");
    byId("staff-profile").value="";
    form.elements.target.value = member.user_id;
    form.elements.role.value = member.member_role;
    for (const box of form.elements.permissions) box.checked = member.permissions.includes(box.value);
    updateStaffPermissions();staffComparison();
    form.elements.role.focus();
  });
  if(member.member_role!=="owner")item.append(edit);
  return item;
}
function renderContribution(item) {
  const article = document.createElement("article");article.className="admin-record";article.dataset.category=item.category;
  article.append(textElement("h3",item.title),Object.assign(bound("p",()=>localized(contributionCategories,item.category)+
    " · "+localized(contributionStates,item.state)+" · "+date(item.submitted_at)),{className:"admin-meta"}),translated("p","Área afetada: não registrada em campo próprio"),translated("h4","Descrição original"),textElement("p",item.description),disclosure("Detalhes técnicos",textElement("p",item.id),translated("p","O sistema ainda não registra encaminhamento formal ou histórico completo de contribuições.")),translated("p","A resposta será exibida ao autor. A decisão atualiza o estado da contribuição, não implementa a sugestão."));
  if (item.response) article.append(translated("p","Resposta anterior: {response}",{response:item.response}));
  const form = document.createElement("form");
  const nextLabel = translated("label","Próximo estado");
  const next = document.createElement("select");
  const transitions=Object.hasOwn(contributionTransitions,item.state)?contributionTransitions[item.state]:[];
  if(!transitions.length){article.append(translated("p","Operação indisponível para este estado."));return article;}
  for (const value of transitions) next.add(Object.assign(translated("option",contributionStates[value]),{value}));
  nextLabel.append(next);
  const replyLabel = translated("label","Resposta visível ao autor");
  const reply = document.createElement("textarea");
  reply.required = true;
  reply.maxLength = 500;
  replyLabel.append(reply);
  const submit = translated("button","Revisar contribuição");
  submit.type = "submit";
  form.append(nextLabel,replyLabel,submit);
  form.onsubmit = event => {
    event.preventDefault();
    if (busy) return;
    const message = reply.value.trim();
    if (!message) { status("Escreva uma resposta para o autor."); reply.focus(); return; }
    const state = next.value;
    confirmChange(()=>tr("Confirme a decisão: {decision}",{decision:tr(contributionStates[state])}), async()=>{
      await rpc("review_contribution", {target:item.id,expected_revision:item.revision,next_state:state,reply:message});
      status("Contribuição atualizada.");
      await loadPage("community");
    });
  };
  article.append(disclosure("Revisar registro",form));
  return article;
}
function renderAudit(event) {
  const names = {"staff.change":"Mudança na equipe","report.review":"Decisão de triagem",
    "owner.bootstrap":"Atribuição de propriedade","owner.recover":"Recuperação de propriedade",
    "community.review":"Revisão de contribuição"};
  const item=document.createElement("li");item.className="admin-record";
  const area=event.action.startsWith("staff.")?"Equipe":event.action.startsWith("report.")?"Denúncias":event.action.startsWith("community.")?"Contribuições":event.action.startsWith("capacity.")?"Capacidade e alertas":event.action.startsWith("owner.")?"Proprietário":"Auditoria";
  item.append(bound("h3",()=>localized(names,event.action)),bound("p",()=>tr("Área: {area}",{area:tr(area)})+" · "+date(event.at)),
  disclosure("Detalhes da operação",translated("p","Operador {actor}",{actor:event.actor??event.details?.database_role??"—"}),translated("p","Referência {id}",{id:event.subject}),textElement("p",String(event.id))));
  if (event.action === "staff.change") {
    const describe = state => state?.role ? localized(roles,state.role) + ", " + labels(state.permissions) : tr("Fora da equipe");
    item.append(bound("div",()=>describe(event.details.before) + " → " + describe(event.details.after)));
  }
  if (event.action === "report.review") item.append(bound("div",()=>localized(decisions,event.details.decision)));
  if (event.action === "community.review") item.append(bound("div",()=>localized(contributionStates,event.details.before)+" → "+localized(contributionStates,event.details.after)));
  if (event.action === "owner.recover") item.append(bound("div",()=>tr("Conta anterior {id}",{id:event.details.previous_owner})+" · "+tr("Registro {id}",{id:event.details.incident})));
  return item;
}

const lists = {
  cases:{rpc:"reports",list:"case-list", parameter:"before_case", key:"case_id", render:renderCase},
  community:{rpc:"contributions",list:"community-list",parameter:"before_id",key:"id",render:renderContribution,limit:25},
  staff:{rpc:"staff",list:"staff-list", parameter:"after_user", key:"user_id", render:renderStaff},
  audit:{rpc:"audit",list:"audit-list", parameter:"before_id", key:"id", render:renderAudit}
};
async function loadPage(section, next = false) {
  if(!effectiveSections.has(section)||!token)return;
  const list = lists[section];
  const args = next ? {[list.parameter]:cursors[section]} : {};
  if (section === "community") args.queue_state = byId("community-state").value;
  const prior=next?(overviewData.get(section)||{}):{};
  listStatus(section,"Carregando…");overviewData.set(section,{loading:true});renderOverview();
  let page;
  try{page=await rpc(list.rpc,args);}
  catch(error){
    if(token){
      byId(list.list).replaceChildren();show("more-"+section,false);if(section==="staff"){staffCache.clear();staffComparison();}
      listStatus(section,"Não foi possível consultar. Atualize antes de decidir.");overviewData.set(section,{error:true});renderOverview();
    }
    throw error;
  }
  if (section === "community" && byId("community-state").value !== args.queue_state) {overviewData.delete(section);renderOverview();return;}
  overviewData.set(section,{count:(prior.count||0)+page.length,pending:(prior.pending||0)+page.filter(r=>r.decision==="open").length,state:args.queue_state,latest:prior.latest||page[0]?.at,at:Date.now()});
  if(section==="staff"){if(!next)staffCache.clear();for(const member of page)staffCache.set(member.user_id,member);staffComparison();}
  const target = byId(list.list);
  if (!next) target.replaceChildren();
  if (page.length) target.append(...page.map(list.render));
  else if(!next)target.append(translated(["staff","audit"].includes(section) ? "li" : "p","Nenhum registro disponível."));
  listStatus(section,page.length||next?"Registros carregados: {number}":"",{number:target.children.length});
  cursors[section] = page.at(-1)?.[list.key];
  show("more-" + section,page.length === (list.limit ?? 50));if(section==="community")applyCategoryFilter();renderOverview();
}
function updateStaffPermissions() {
  const form = byId("edit-staff");
  const allowed = limits[form.elements.role.value] ?? [];
  for (const box of form.elements.permissions) {
    box.disabled = !allowed.includes(box.value);
    if (box.disabled) box.checked = false;
  }
}

byId("login").addEventListener("submit", event => {
  event.preventDefault();
  const form = event.currentTarget;
  run(async () => {
    const body = {email:form.elements.email.value.trim(),password:form.elements.password.value};
    preparingRecovery = form.elements.recovery.checked;
    form.elements.password.value = "";
    const initial = await request("/auth/v1/token?grant_type=password", {body});
    acceptToken(initial);
    try {
      const user = await request("/auth/v1/user", {method:"GET"});
      factors = (user.factors ?? []).filter(factor =>
        factor.status === "verified" && factor.factor_type === "totp" && uuid(factor.id));
    } catch (error) {
      await closeSession().catch(() => {});
      throw error;
    }
    show("login", false);
    show("logout", true);
    if (factors.length) startVerification("Confirme a entrada no autenticador",finishSignIn);
    else {
      show("enrollment", true);
      byId("enroll").focus();
    }
  });
});
byId("enroll").addEventListener("click", () => run(async () => {
  const factor = await request("/auth/v1/factors", {body:{factor_type:"totp"}});
  if (!uuid(factor.id) || !/^[A-Z2-7]{16,128}$/.test(factor.totp?.secret)) throw new Error("Não foi possível preparar o autenticador.");
  unverifiedFactor = {id:factor.id,friendly_name:"LanceMate"};
  byId("setup-key").querySelector("code").textContent = factor.totp.secret;
  byId("enroll").disabled = true;
  show("setup-key",true);
  startVerification("Confirme a configuração no autenticador",finishSignIn);
}));
byId("verify").addEventListener("submit", event => {
  event.preventDefault();
  run(async () => {
    const form = byId("verify");
    const factor = form.elements.factor.value;
    const available = unverifiedFactor ? [unverifiedFactor] : factors;
    const code = form.elements.code.value;
    form.elements.code.value = "";
    if (!available.some(entry => entry.id === factor) || !/^\d{6}$/.test(code) || !pendingAction) {
      throw new Error("Selecione o autenticador e informe um código válido.");
    }
    const path = "/auth/v1/factors/" + factor;
    const challenge = await request(path + "/challenge", {body:{}});
    if (!uuid(challenge.id)) throw new Error("Confirmação indisponível.");
    const verified = await request(path + "/verify", {body:{challenge_id:challenge.id,code}});
    acceptToken(verified);
    if (unverifiedFactor) factors = [unverifiedFactor];
    unverifiedFactor = null;
    byId("setup-key").querySelector("code").textContent = "";
    show("setup-key",false);
    show("enrollment",false);
    show("verify",false);
    const action = pendingAction;
    pendingAction = null;
    await action();
  });
});
byId("cancel").addEventListener("click", () => run(async () => {
  if (pendingAction === finishSignIn) return closeSession();
  pendingAction = null;
  byId("verify").reset();
  show("verify",false);
  show("console",true);
  if(verificationReturn?.isConnected)verificationReturn.focus({preventScroll:false});
  verificationReturn=null;
}));
byId("recovery-complete").addEventListener("click", () => run(openConsole));
byId("logout").addEventListener("click", () => run(async () => {
  await closeSession();
  status("Sessão encerrada.");
  byId("login").elements.email.focus();
}));
byId("community-state").replaceChildren(...Object.entries(contributionStates).map(([value,label])=>Object.assign(translated("option",label),{value})));
byId("community-state").addEventListener("change",()=>{
  byId("community-list").replaceChildren();
  listStatus("community","Consulte para carregar os registros.");overviewData.delete("community");renderOverview();byId("category-empty").hidden=true;
  show("more-community",false);
});
for (const section of Object.keys(lists)) {
  byId("load-" + section).addEventListener("click", () => run(() => loadPage(section)));
  byId("more-" + section).addEventListener("click", () => run(() => loadPage(section,true)));
}
byId("edit-staff").elements.role.addEventListener("change",()=>{
 const role=byId("edit-staff").elements.role.value;
 byId("staff-profile").value=({moderator:"games",administrator:"admin",contributor:"contributor","":"remove"})[role]||"";
 chooseProfile();
});
byId("edit-staff").addEventListener("submit", event => {
  event.preventDefault();
  if (busy||!effectiveSections.has("staff")||!token) return;
  const values = new FormData(event.currentTarget);
  const target = String(values.get("target")).trim();
  const role = values.get("role") || null;
  const grants = values.getAll("permissions");
  if (!uuid(target)) { status("Informe o UUID da conta."); return; }
  if((role&&!Object.hasOwn(limits,role))||grants.some(g=>!(limits[role]||[]).includes(g))||staffCache.get(target)?.member_role==="owner"){status("A função escolhida não permite essas concessões.");return;}
  const old=staffCache.get(target);
  confirmChange(()=>tr(role?"Confirme a função {role} para {target}":"Confirme a remoção de {target}",{role:localized(roles,role),target})+" · "+tr("Concessões carregadas")+": "+(old?localized(roles,old.member_role)+" · "+labels(old.permissions):tr("Permissões anteriores desconhecidas"))+" → "+tr("Concessões propostas")+": "+labels(grants), async () => {
    await rpc("set_member", {target,new_role:role,grants});
    byId("edit-staff").reset();byId("staff-profile").value="";
    updateStaffPermissions();staffComparison();
    status("Permissões atualizadas.");
    await loadPage("staff");
  });
});
window.addEventListener("pagehide",resetSession);

for(const [value,label] of Object.entries(contributionCategories))byId("community-category").add(Object.assign(translated("option",label),{value}));
applyAdminMode(adminMode);
translatePanel();
try {
  const response = await fetch("./.env.panel.json", {cache:"no-store",redirect:"error"});
  if (!response.ok) throw new Error("Configuração indisponível");
  const source = await response.json();
  const url = new URL(source.url);
  if (!/^https:\/\/[a-z0-9]+\.supabase\.co\/?$/.test(url.href) ||
      !/^sb_publishable_[A-Za-z0-9_-]{15,180}$/.test(source.publishableKey)) throw new Error("Configuração inválida");
  config = {origin:url.origin,key:source.publishableKey};
  resetSession();
} catch (_) {
  status("O painel precisa da configuração privada de um projeto Supabase.");
}
