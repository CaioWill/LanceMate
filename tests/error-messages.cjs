// SPDX-License-Identifier: AGPL-3.0-only
// No failure reaches the player in the wrong language or in the words of the programmer.
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const root=path.join(__dirname,".."),read=file=>fs.readFileSync(path.join(root,file),"utf8");
const core=fs.readdirSync(path.join(root,"app/core")).filter(file=>file.endsWith(".js")).map(file=>"app/core/"+file),files=[...core,"app/index.html"];
const keys=new Set(),repeated=[];
for(const file of core)for(const match of read(file).matchAll(/"((?:[^"\\\n]|\\.)+)":\s*\[\s*"/g))keys.add(match[1]);
// Written for who programs: the screen shows the general message.
const INTERNAL=new Set(["Solicitação Android recusada.","A solicitação excede o limite Android.","Solicitação Android indisponível.","Conexão Android indisponível.","Resposta Android incompleta.",
  "Identidade inesperada","Busca cancelada","Inicialização do Stockfish excedeu o limite.","Stockfish indisponível.","Stockfish excedeu o tempo de busca.","Stockfish não respondeu ao cancelamento.",
  "Maia excedeu o tempo de resposta.","Posição terminal do Maia.","Lista de lances incompleta do Maia.","Candidato inválido do Maia.","Resposta inválida do Maia.","Saída inválida do modelo.",
  "Configuração Google indisponível","Configuração Google incompatível com este aplicativo","Destino Google inválido","Retorno inválido","O navegador recusou a autenticação",
  "Configuração alterada.","Modalidade incompatível.","A sala retornou um estado inválido.","A sala retornou um lance inválido.","A sala retornou um turno inválido.",
  "Estado de estudo inválido.","A lição está aberta.","O estudo retornou um lance ilegal.","Lista de estudos inválida.","Base ECO indisponível."]);
const SERVER_INTERNAL=new Set(["Ação de sincronização inválida.","Ação inválida.","Ação de estudo inválida.","Ação de revanche inválida.","Categorias de sincronização inválidas.","Cor inválida.","JSON inválido.","Método inválido.",
  "Origem não autorizada.","RPC de estudo inesperado.","Revisão inválida.","Ritmo inválido.","Solicitação excede o limite.","Tabuleiros inválidos."]);
// The administration has its own texts and reads only the code of the failure.
const ADMIN=/019_admin|020_report|021_owner|025_admin|026_admin/;
const missing=[];
for(const file of files){
  read(file).split("\n").forEach((line,index)=>{
    if(line.length>4000)return;
    for(const match of line.matchAll(/(?:Error|shownError)\("((?:[^"\\]|\\.)+)"/g))
      if(/[à-ú]| .*\.$/i.test(match[1])&&!/^[\x20-\x7e]+$/.test(match[1])&&!keys.has(match[1])&&!INTERNAL.has(match[1]))missing.push(file+":"+(index+1)+" "+match[1]);
    // The raw message of an error never goes to the screen.
    if(/(?:textContent|innerHTML|status|error)\s*=\s*(?:uiText\()?(?:error|e|failure|problem)\.message\b(?!\s*===)/.test(line)&&!/console\.|device-test|error\.own|trial\./.test(file+line))missing.push(file+":"+(index+1)+" raw message on screen: "+line.trim().slice(0,120));
  });
}
const functions=fs.readdirSync(path.join(root,"online/supabase/functions/rooms")).filter(file=>file.endsWith(".ts")).map(file=>"online/supabase/functions/rooms/"+file);
const migrations=fs.readdirSync(path.join(root,"online/supabase/migrations")).filter(file=>!ADMIN.test(file)).map(file=>"online/supabase/migrations/"+file);
for(const file of [...functions,...migrations]){
  const text=read(file);
  for(const match of text.matchAll(/error:\s*"([^"]+)"|message\s*=\s*'([^']+)'|'error',\s*'([^']+)'/g)){
    const value=match[1]||match[2]||match[3];
    if(/[à-ú]| /i.test(value)&&!keys.has(value)&&!SERVER_INTERNAL.has(value)&&!/TOTP|autenticador|justificativa|decidir|Acesso administrativo|Transição|A contribuição mudou|Outra pessoa da equipe|Decisão ou resposta|A propriedade exige|Função ou permissões/.test(value))missing.push(file+" "+value);
  }
}
assert.deepEqual([...new Set(missing)],[],"visible errors without translation");
// One text, one translation.
for(const file of core){const seen=new Map();read(file).split("\n").forEach((line,index)=>{const match=/^\s{2}"((?:[^"\\]|\\.)+)":\s*\[/.exec(line);if(!match)return;if(seen.has(match[1]))repeated.push(file+": "+match[1]);seen.set(match[1],index);});}
assert.deepEqual(repeated,[],"repeated keys");
// The function that chooses the sentence.
const context=vm.createContext({UI_MESSAGES:{"O arquivo contém dados inválidos.":["The file contains invalid data.","x"],"Não foi possível concluir a operação.":["Could not complete the operation.","x"],"Tente de novo.":["Try again.","x"],"Conhecido.":["Known.","x"]},uiLanguage:"en"});
const i18n=read("app/core/i18n.js"),from=i18n.indexOf("function uiText("),to=i18n.indexOf("function applyUILanguage(");
vm.runInContext(i18n.slice(from,to)+";globalThis.pick=errorText;globalThis.shown=shownError;",context);
const pick=error=>context.pick(error);
assert.equal(pick(new Error("Conhecido.")),"Known.");assert.equal(pick(new TypeError("x is not a function")),"Could not complete the operation. Try again.","never a dead end");
assert.equal(pick(null),"Could not complete the operation. Try again.");assert.equal(pick(vm.runInContext("new SyntaxError('x')",context)),"The file contains invalid data.");
assert.equal(pick(context.shown("Lance {n}",{n:3})),"Lance 3");
console.log("Mensagens de erro: nenhuma visível sem tradução, nenhuma chave repetida e nenhum texto interno na tela.");
