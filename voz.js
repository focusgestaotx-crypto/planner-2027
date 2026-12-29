/* Voz: transforma uma frase falada em um pedido. Só texto entra e só dados saem; nada aqui mexe na tela nem salva.
   VOZ.entende(frase, {hoje:Date}) devolve {i:'gasto', valor:35, desc:'Gasolina', ...}. As telas ficam no novo.js. */
(function(W){
const semA=s=>[...String(s).normalize('NFC')].map(c=>{const b=c.normalize('NFD')[0]||c;return b.length===c.length?b:c}).join('').toLowerCase();
const pad=n=>String(n).padStart(2,'0'),ymd=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate()),mais=(d,n)=>{const x=new Date(d);x.setDate(x.getDate()+n);return x};
const UN={um:1,uma:1,dois:2,duas:2,tres:3,quatro:4,cinco:5,seis:6,sete:7,oito:8,nove:9},TE={dez:10,onze:11,doze:12,treze:13,quatorze:14,catorze:14,quinze:15,dezesseis:16,dezessete:17,dezoito:18,dezenove:19},DE={vinte:20,trinta:30,quarenta:40,cinquenta:50,sessenta:60,setenta:70,oitenta:80,noventa:90},CE={cem:100,cento:100,duzentos:200,duzentas:200,trezentos:300,trezentas:300,quatrocentos:400,quinhentos:500,quinhentas:500,seiscentos:600,setecentos:700,oitocentos:800,novecentos:900};
const CONTA=/^(real|reais|mil|copos?|litros?|garrafas?|horas?|dias?|semanas?|windbanners?|win|wind|banners?|adesivos?|placas?|lonas?|cartoes|artes?|sites?|mensagens?|mensagem|contatos?|follow|retornos?|unidades?|camisas?|camisetas?|paineis|painel|faixas?|logos?|posts?)$/;
/* números por extenso viram algarismos: "cento e vinte" → 120. "um" sozinho só vira número antes de coisa que se conta. */
function algarismos(t){const T=t.split(/(\s+)/),o=[];let i=0;
  const lim=w=>w?semA(w).replace(/[.,;!?]+$/,''):'',val=w=>w in UN?[UN[w],1]:w in TE?[TE[w],9]:w in DE?[DE[w],10]:w in CE?[CE[w],100]:/^\d{1,3}$/.test(w)?[+w,+w>99?100:+w>9?9:1,1]:null;
  while(i<T.length){const w=lim(T[i]),v=val(w),dig=/^\d/.test(w);
    if(!v&&w!=='mil'){o.push(T[i++]);continue}
    if((w==='um'||w==='uma')&&!CONTA.test(lim(T[i+2]))){o.push(T[i++]);continue}
    if(dig&&lim(T[i+2])!=='mil'){o.push(T[i++]);continue}
    let tot=0,cur=0,ult=1e6,j=i,fim=i,rab='';
    for(;;){const x=lim(T[j]),y=val(x);
      if(x==='mil'&&!tot){tot=(cur||1)*1000;cur=0;ult=1000}
      else if(y&&(y[1]===9?ult>=100:y[1]<ult)){cur+=y[0];ult=y[1]===9?1:y[1]}
      else break;
      fim=j;rab=(T[j].match(/[.,;!?]+$/)||[''])[0];if(rab)break;
      const a=lim(T[j+2]);if(a==='e'){const p=lim(T[j+4]),q=val(p);if(q&&(q[1]===9?ult>=100:q[1]<ult)&&!(q[2]&&!tot)){j+=4;continue}break}
      if(a==='mil'&&!tot||tot&&val(a)&&val(a)[1]<ult&&!val(a)[2]){j+=2;continue}break}
    o.push(String(tot+cur)+rab);i=fim+1}
  return o.join('')}
const N1='(\\d{1,3}(?:\\.\\d{3})+(?:,\\d{1,2})?|\\d+(?:[.,]\\d{1,2})?)',num=s=>{s=String(s);if(/^\d{1,3}(\.\d{3})+(,\d+)?$/.test(s))s=s.replace(/\./g,'');return +s.replace(',','.')};
const MESES=['janeiro','fevereiro','marco','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro'],SEM=['domingo','segunda','terca','quarta','quinta','sexta','sabado'];
const PRE='(?:\\b(?:na|no|para|pra|pro|em|nesta|neste|nessa|nesse|essa|esse|esta|este|da|do|de|ate|a|o)\\s+(?:a\\s+|o\\s+)?)?';
/* texto com pedaços já usados apagados, sem perder a posição das letras originais */
function Frase(t){this.o=t;this.n=semA(t)}
Frase.prototype.tira=function(m){const a=m.index,b=a+m[0].length;this.o=this.o.slice(0,a)+' '.repeat(b-a)+this.o.slice(b);this.n=this.n.slice(0,a)+' '.repeat(b-a)+this.n.slice(b)};
Frase.prototype.acha=function(re){const m=re.exec(this.n);if(m)this.tira(m);return m};
Frase.prototype.resto=function(){return this.o.replace(/\s+/g,' ').replace(/\s+([,.!?])/g,'$1').replace(/^[\s,.;:!?-]+|[\s,.;:!?-]+$/g,'')};
function data(f,hj,passado){let m;const d0=new Date(hj.getFullYear(),hj.getMonth(),hj.getDate(),12),R=(s)=>new RegExp(PRE+s);
  if(m=f.acha(/\bdaqui\s+(?:a|ha)?\s*(\d+|uma?)\s+(dias?|semanas?|mes|meses)\b/)){const q=m[1][0]==='u'?1:+m[1];if(/^mes/.test(m[2])){const x=new Date(d0);x.setMonth(x.getMonth()+q);return ymd(x)}return ymd(mais(d0,q*(m[2][0]==='s'?7:1)))}
  if(m=f.acha(R('\\bdepois\\s+de\\s+amanha\\b')))return ymd(mais(d0,2));
  if(m=f.acha(R('\\bamanha\\b')))return ymd(mais(d0,1));
  if(m=f.acha(R('\\banteontem\\b')))return ymd(mais(d0,-2));
  if(m=f.acha(R('\\bontem\\b')))return ymd(mais(d0,-1));
  if(m=f.acha(R('\\b(?:hoje|agora)\\b')))return ymd(d0);
  if(m=f.acha(R('(?:dia\\s+)?\\b(\\d{1,2}|primeiro)(?:º|o)?\\s*(?:\\/|de\\s+|do\\s+)\\s*('+MESES.join('|')+'|1[0-2]|0?[1-9])\\b(?:\\s*(?:\\/|de)\\s*(\\d{4}|\\d{2}))?'))){const g=m[1]==='primeiro'?1:+m[1],k=MESES.indexOf(m[2]),me=k<0?+m[2]-1:k;if(g>=1&&g<=31&&me>=0&&me<12){let a=m[3]?(+m[3]<100?2000+ +m[3]:+m[3]):d0.getFullYear();const x=()=>new Date(a,me,g,12);if(!m[3]){if(!passado&&x()<d0)a++;if(passado&&x()>d0)a--}return ymd(x())}}
  if(m=f.acha(R('\\bdia\\s+(\\d{1,2}|primeiro)\\b'))){const g=m[1]==='primeiro'?1:+m[1];if(g>=1&&g<=31){let x=new Date(d0.getFullYear(),d0.getMonth(),g,12);if(!passado&&x<d0||x.getDate()!==g)x=new Date(d0.getFullYear(),d0.getMonth()+1,g,12);if(passado&&x>d0)x=new Date(d0.getFullYear(),d0.getMonth()-1,g,12);return ymd(x)}}
  if(m=f.acha(R('(?:proxim[ao]\\s+)?\\b('+SEM.join('|')+')(?:[\\s-]feira)?\\b(?:\\s+(?:que\\s+vem|passada|passado))?'))){const w=SEM.indexOf(m[1]);let q=(w-d0.getDay()+7)%7;if(passado){q=q?q-7:0}else if(!q)q=7;return ymd(mais(d0,q))}
  if(m=f.acha(R('\\bsemana\\s+que\\s+vem\\b')))return ymd(mais(d0,(8-d0.getDay())%7||7));
  return ''}
function hora(f){let m,h,mi=0,p='',chute=false;const per='(?:\\s+(?:da|de)\\s+(manha|tarde|noite|madrugada))?',ant='(?:\\b(?:(?:la\\s+)?pelas|as|a|das|umas)\\s+)?',mm=x=>x==='meia'?30:+x||0;
  if(m=f.acha(/\b(?:a[so]?\s+)?meio[\s-]dia(\s+e\s+meia)?\b/))return{hora:m[1]?'12:30':'12:00'};
  if(m=f.acha(/\b(?:a\s+)?meia[\s-]noite\b/))return{hora:'00:00'};
  if(m=f.acha(new RegExp(ant+'\\b(\\d{1,2})\\s*(?::|h)\\s*(\\d{2})\\b(?:\\s*(?:h|horas|min|minutos))?'+per))){h=+m[1];mi=+m[2];p=m[3]}
  else if(m=f.acha(new RegExp(ant+'\\b(\\d{1,2})\\s*(?:horas?|h)\\b(?:\\s+e\\s+(\\d{1,2}|meia)(?:\\s+minutos)?)?'+per))){h=+m[1];mi=mm(m[2]);p=m[3]}
  else if(m=f.acha(new RegExp('\\b(?:(?:la\\s+)?pelas|as)\\s+(\\d{1,2})(?:\\s+e\\s+(\\d{1,2}|meia))?\\b(?!\\s*(?:reais|real|copos|mensage))'+per))){h=+m[1];mi=mm(m[2]);p=m[3]}
  else if(m=f.acha(/\b(?:a\s+)?(\d{1,2}|uma)(?:\s+e\s+(\d{1,2}|meia))?\s+da\s+(manha|tarde|noite|madrugada)\b/)){h=m[1]==='uma'?1:+m[1];mi=mm(m[2]);p=m[3]}
  else return null;
  if(h>24||mi>59)return null;if(h===24)h=0;
  if((p==='tarde'||p==='noite')&&h<12)h+=12;else if(p==='noite'&&h===12)h=0;else if(!p&&h>=1&&h<=6){h+=12;chute=true}
  return{hora:pad(h)+':'+pad(mi),chute}}
function dinheiro(f){let m;
  if(m=f.acha(new RegExp('(?:\\b(?:por|de|no valor de|a)\\s+)?r\\$\\s*'+N1+'(\\s*mil\\b)?')))return num(m[1])*(m[2]?1000:1);
  if(m=f.acha(new RegExp('(?:\\b(?:por|de|no valor de|a|sao|foi|foram)\\s+)?\\b'+N1+'\\s*(?:reais|real|contos?|pilas?)\\b(?:\\s+e\\s+(\\d{1,2})(?:\\s*centavos\\b|(?!\\s*\\w*(?:reais|real)))(?=\\s|$|[.,])(?!\\s+(?!de\\b|no\\b|na\\b|em\\b|com\\b|para\\b|pra\\b|pro\\b|por\\b|cada\\b|centavos)\\w))?')))return num(m[1])+(m[2]?+m[2]/100:0);
  if(m=f.acha(/\b(\d{1,2})\s*centavos\b/))return +m[1]/100;
  if(m=f.acha(new RegExp('\\b(?:por|deu|custou|foi|foram|de)\\s+'+N1+'\\b(?:\\s+e\\s+(\\d{2})\\b)?(?!\\s*(?:horas?|h\\b|copos|/|de\\s+(?:'+MESES.join('|')+')))')))return num(m[1])+(m[2]?+m[2]/100:0);
  return 0}
function solto(f){const m=f.acha(new RegExp('\\b'+N1+'\\b(?:\\s+e\\s+(\\d{2})\\b)?'));return m?num(m[1])+(m[2]?+m[2]/100:0):0}
const CATG=[['Alimentação',/mercad|lanch|padari|\bpa[eo]s?\b|almoc|janta|pizza|acai|restaurant|feira|carne|acougue|comida|cafe|leite|fruta|verdur|hambur|salgad|agua mineral|sorvet|doce|bolo|marmit/],['Transporte',/gasolin|combust|uber|\bmoto\b|oficina|pneu|oleo|onibus|passag|taxi|estacion|pedag|corrida de/],['Moradia',/\bluz\b|energia|aluguel|internet|\bgas\b|conta de agua|reforma|movel|limpeza|faxina/],['Material',/lona|tinta|impress|material|haste|adesiv|vinil|ferrament|papel|grafic|arte\b/],['Lazer',/cinema|passeio|parque|praia|brinqued|jogo|festa|presente|show|viage|hotel/]];
const ucf=s=>s?s.charAt(0).toUpperCase()+s.slice(1):s,LIG='de|do|da|dos|das|com|no|na|nos|nas|em|para|pra|pro|por|o|a|os|as|um|uma|uns|umas|e|que|num|numa|ao|la|ai|aqui|meu|minha';
const limpa=(s,re)=>{let a,b=s.trim();do{a=b;const n=semA(b),m=new RegExp('^(?:'+(re||LIG)+')\\b[\\s,]*').exec(n);if(m)b=b.slice(m[0].length).trim();const f=new RegExp('[\\s,]+(?:'+LIG+')$').exec(semA(b));if(f)b=b.slice(0,f.index).trim()}while(a!==b);return b.replace(/^[\s,.;:-]+|[\s,.;:-]+$/g,'')};
const titulo=s=>s.split(' ').map((w,i)=>/^(de|do|da|dos|das|e|com)$/i.test(w)&&i?w.toLowerCase():ucf(w)).join(' ');

/* "para a moto", "coloca 200 na reserva": acha o objetivo ou o desejo na frase. metas = [{v,n}] */
const VG='guarda|guardar|guarde|guardei|guardamos|coloca|colocar|coloque|coloquei|bota|botar|bote|botei|poe|ponha|pus|separa|separar|separe|separei|manda|mandar|mande|mandei|joga|jogar|joguei|deposita|depositar|depositei|junta|juntar|juntei|transfere|transferir|transferi',
  FR='(?:(?:a|o|as|os|um|uma|meu|minha|meus|minhas|da|do|de|dos|das|comprar|objetivo|meta|sonho|desejo|nossa|nosso)\\s+)*',COMUM=/^(comprar|juntar|passar|fazer|original|real|reais|para|quem|pensa|anos|casados|tesouro|direto|objetivo|meta|sonho|guardar|dinheiro|pagar|mais|novo|nova)$/;
function achaDest(t,metas,solto){const n=semA(t);let bom=null;for(const m of metas){const T=semA(m.n).split(/[^a-z0-9]+/).filter(Boolean),W=T.filter(w=>w.length>3&&!COMUM.test(w));
    for(const w of W){const x=new RegExp(solto?`()()()\\b${w}\\b`:`(?:^|[\\s,;.]+)(?:e\\s+)?(?:(?:quero|vou|pode|ja|eu|pra|para)\\s+)*(?:\\b(${VG})\\s+(?:(.{0,45}?)\\s+)?)?(direto\\s+)?\\b(?:para|pra|pro|na|no|em|nas|nos)\\s+${FR}${w}\\b(?:[\\s-]+(?:${T.join('|')}|de|da|do|dos|das)\\b)*(?=$|\\s*[,.!?;]|\\s+(?:e|hoje|ontem|agora|por|r\\$|\\d))`).exec(n);
      if(x){const d={v:m.v,verbo:x[1]||'',meio:x[2]?t.slice(x.index+x[0].indexOf(x[2],x[0].indexOf(x[1])+x[1].length),x.index+x[0].indexOf(x[2],x[0].indexOf(x[1])+x[1].length)+x[2].length):'',dir:!!x[3],a:x.index,b:x.index+x[0].length};if(!bom||d.verbo&&!bom.verbo)bom=d}}}return bom}
const GANHO=/\b(recebi|recebemos|ganhei|ganhamos|entrou|entraram|vendi|vendemos|venda|caiu|pingou|comissao|bicos?|freela|freelance|trampo|fechei|me pag\w+|entrada)\b/,quantia=x=>{const f=new Frase(x||'');return dinheiro(f)||solto(f)},SOBRA=/\b(esse|essa|este|isso|o|os|a|as|um|uma|dinheiro|valor|grana|tudo|metade|mais|la|direto|reais|real|contos?|de|hoje|agora|eu|quero|vou|pouco|ai|meu|minha|que|sobrou|tenho)\b/g;
function comDest(t,metas,op){const n=semA(t);if(/\?$/.test(t)||/\b(agenda|agendar|reuniao|lembra\w*|lembre|compromisso|falta|faltam|quanto|gastei|paguei|comprei|gasto|consert\w+|gasolina)\b/.test(n))return null;
  const d=achaDest(t,metas),so=x=>{const f=new Frase(x),v=dinheiro(f)||solto(f);return f.n.replace(SOBRA,' ').replace(/[^a-z0-9]/g,'')?null:v};
  if(!d){const m=/^(guarda|guardar|guardei|separa|separar|separei|junta|juntar|juntei)\b/.exec(n);if(m){const x=t.slice(m[0].length),v=so(x);if(v!==null)return{i:'guarda',valor:v,dest:'',metade:/metade/.test(semA(x))}}return null}
  let resto=(t.slice(0,d.a)+' '+t.slice(d.b)).replace(/\s+/g,' ').replace(/^[\s,.;]+/,'').trim(),meio=d.meio;if(!GANHO.test(semA(resto))&&GANHO.test(semA(meio))){resto=(resto+' '+meio).trim();meio=''}
  if(GANHO.test(semA(resto))){const p=entende(resto,op);if(p.i==='entrada'||p.i==='venda'&&(d.verbo||d.dir)){const v=/\bmetade\b/.test(semA(meio))?p.valor/2:quantia(meio);if(v&&!p.valor&&!resto.match(/\d/))return{...p,valor:v,dest:d.v};return{...p,dest:d.v,parte:v&&(!p.valor||v<p.valor)?v:0}}return null}
  if(d.verbo){const v=so(meio+' '+resto);if(v!==null)return{i:'guarda',valor:v,dest:d.v,metade:/\bmetade\b/.test(semA(meio))}}return null}
function entende(txt,{hoje=new Date(),nome='',metas=[]}={}){
  let t=String(txt||'').replace(/\s+/g,' ').trim();if(!t)return{i:'nada'};
  const nm=semA(nome).replace(/[^a-z0-9 ]/g,''),ini=new RegExp('^(?:(?:ei|oi|ola|ok|hey|e ai|bom(?!\\s+dia)|entao|por favor|agora|olha|escuta)[\\s,]+)*'+(nm?'(?:'+nm+'\\b[\\s,]*)?':'')+'(?:(?:por favor|voce pode|pode|poderia|eu quero|quero|queria|preciso|eu preciso|da pra|consegue|eu)\\s+(?!fechar|parar|desligar|encerrar|deixar))*');
  const m0=ini.exec(semA(t));if(m0&&m0[0].length<t.length)t=t.slice(m0[0].length);
  t=algarismos(t);if(metas.length){const x=comDest(t,metas,{hoje,nome});if(x)return x}const f=new Frase(t),n=f.n.replace(/[?!.]+$/,'').trim(),dt=p=>data(f,hoje,p),conto=/^(tenho|temos|tem)\b/.test(n)&&!/\?$/.test(t)&&!/\b(algum|alguma|alguma coisa|o que)\b/.test(n)&&/\b(as|a|meio)\s?\d|\d\s*(h|:|horas)|meio[ -]dia/.test(n),q=!conto&&(/\?$/.test(t)||/^(quant|qual|quais|o que|que |como |quando|onde|tem |tenho|falta|sera|me (?:diz|fala|diga|fale|conta quanto))/.test(n));
  // conversa
  if(/^(?:muito )?(obrigad|valeu|brigad)|^(?:pode )?(fechar|fecha|sair|encerrar|encerra|desligar|desliga)$|^(tchau|ate mais|ate logo|so isso|era so isso|por hoje e so|mais nada|nada nao|nao,? obrigad)/.test(n))return{i:'fim',grato:/brigad|valeu/.test(n)};
  if(/^(para|pare|parar|silencio|quieto|chega|cala a boca|fica quieto|pode parar)$/.test(n))return{i:'cala'};
  if(/^(desfaz|desfaca|desfazer|volta atras|cancela (?:isso|o ultimo|a ultima)|apaga (?:isso|o ultimo|a ultima))/.test(n))return{i:'desfaz'};
  if(/\b(apaga|apagar|apague|deleta|deletar|exclui|excluir|remove|remover|limpa tudo)\b/.test(n))return{i:'naoapago'};
  let m;
  if(m=/^me cham[ae] de (.+)$/.exec(n))return{i:'vc',nome:titulo(t.slice(t.length-m[1].length).replace(/[.!?]+$/,''))};
  if(m=/(?:seu nome (?:e|vai ser|agora e|sera)|vou te chamar de|(?:muda|mudar|troca|trocar) (?:o )?seu nome (?:para|pra)|te chamo de)\s+(.+)$/.exec(n))return{i:'nome',nome:titulo(t.slice(f.n.lastIndexOf(m[1])).replace(/[.!?]+$/,'').trim())};
  if(/^(quem e voce|qual (?:e )?(?:o )?seu nome|se apresenta|como voce se chama)/.test(n))return{i:'quem'};
  if(/^(ajuda|me ajuda$|socorro|comandos|o que voce (?:faz|sabe|pode|consegue)|o que (?:eu )?posso (?:falar|pedir|dizer)|como (?:voce )?funciona)/.test(n))return{i:'ajuda'};
  if(/que horas (?:sao|e)|que dia e hoje|qual a data/.test(n))return{i:'qhora'};
  if(/^(bom dia|boa tarde|boa noite)$|\b(resumo|relatorio|status|situacao)\b(?!.*(?:esposa|semana))|como (?:esta|ta|vai|anda|estao|foi) (?:o )?(?:meu |nosso )?dia\b|o que (?:eu )?(?:tenho|temos|tem|falta)(?: (?:pra|para) (?:fazer )?)?(?: ?hoje| ?agora)?(?: hoje)?$|^meu dia$/.test(n)&&!/amanha/.test(n))return{i:'resumo'};
  // a Palavra
  if(/\b(le|ler|leia|le pra|ouvir|escutar|conta|contar|conte|toca|fala|falar|abre|abrir|mostra)\b.*\b(palavra|versiculo|biblia|devocional|historia|oracao)\b|^(a )?palavra (?:de|do) (?:hoje|dia)|versiculo do dia/.test(n)&&!/\b(li|feito|terminei|ja)\b/.test(n))return{i:'palavra',parte:/historia|crianca|filho|menin/.test(n)?'filhos':/oracao/.test(n)?'ore':'tudo'};
  // perguntas
  if(q||/^(?:me )?(mostra|ver|fala|diz)\b.*\b(agenda|contas?|saldo|gastei|vendi)/.test(n)){
    if(/\bagua\b|litros|copos/.test(n)&&!/conta/.test(n))return{i:'qagua'};
    const per=/\bhoje\b/.test(n)?'dia':/semana/.test(n)?'semana':'mes';
    if(/\bgast(?:ei|amos|ou|o)\b/.test(n))return{i:'qgasto',per};
    if(/\b(vendi|vendemos|faturei|faturamos|ganhei|recebi|entrou|vendas|faturamento)\b/.test(n))return{i:'qvenda',per};
    if(/\b(vend(?:er|o)|windbanner)/.test(n)&&/fechar|preciso|falta|tenho/.test(n))return{i:'qmes'};
    if(/\bcontas?\b.*\b(pagar|venc|falta|aberta|abertas|mes)|\b(pagar|vence|vencem|vencendo|boletos?)\b/.test(n))return{i:'qcontas',alvo:n};
    if(/saldo|sobra|dinheiro|financas|fechar o mes|fecha o mes|(?:esta|ta|anda|vai) (?:o )?(?:meu )?mes\b|no vermelho|no azul/.test(n))return{i:'qmes'};
    if(/\bfalta(?:m)?\b/.test(n)&&(m=/\bfalta(?:m)?\b.*?\b(?:para|pra|pro)\b\s*(?:(?:a|o|eu|comprar|minha|meu|juntar)\s+)*(.+)$/.exec(n))&&!/\b(hoje|dia)\b/.test(m[1]))return{i:'qfalta',alvo:m[1].trim()};
    if(/treino|exercicio|treinar/.test(n))return{i:'qtreino'};
    if(/proxim|agora|fazer agora|depois/.test(n)&&!/compromisso|reuniao/.test(n))return{i:'qprox'};
    if(/agenda|compromisso|reuniao|marcad|\btenho\b|\btem\b|amanha/.test(n))return{i:'qagenda',data:dt(false)};
    if(/\bfalta/.test(n))return{i:'resumo'}}
  if(/^(?:minha |a )?agenda(?: (?:de|para|da|do) .+)?$/.test(n)&&(m=dt(false)))return{i:'qagenda',data:m};
  // concluir algo do dia
  const FEZ=/\b(feito|feita|pronto|pronta|conclui|concluido|concluida|terminei|terminado|fiz|finalizei|acabei|completei|cumpri|treinei|corri|li|orei|estudei|brinquei|almocei|jantei|acordei|conversei)\b/,copo=()=>{const w=f.acha(/\b(\d+|uma?|meio|meia)?\s*(copos?|garrafas?)\b/),l=f.acha(/\b(\d+(?:[.,]\d+)?|um|meio)\s*(litros?|l|ml)\b(\s+e\s+meio)?/);if(l){const v=l[1]==='um'?1:l[1]==='meio'?.5:num(l[1]);return l[2]==='ml'?v/250:(v+(l[3]?.5:0))*4}if(w){const v=!w[1]||/^um/.test(w[1])?1:/^mei/.test(w[1])?.5:+w[1];return v*(w[2][0]==='g'?2:1)}return 1};
  if(/\bagua\b/.test(n)&&/\b(bebi|tomei|beber|bebe|registra|marca|mais|copos?|litros?|garrafa|ml)\b/.test(n)&&!/\b(paguei|gastei|conta|reais|comprei)\b/.test(n)||/^(?:bebi|tomei)\b.*\b(copos?|litros?|ml|garrafas?)\b/.test(n))return{i:'agua',copos:Math.max(1,Math.round(copo()))};
  if((m=/\b(?:peso|pesando|pesei)\b\D*(\d{2,3}(?:[.,]\d+)?)(?:\s*(?:kg|quilos?|kilos?))?(?:\s+e\s+(\d{1,3}|meio))?/.exec(n))&&+num(m[1])>=30){const g=m[2]==='meio'?.5:m[2]?+m[2]/(m[2].length>2?1000:10):0;return{i:'peso',valor:num(m[1])+g}}
  if(/\b(mandei|enviei|fiz|prospectei|contatei|chamei)\b/.test(n)&&(m=/(\d+|\buma?\b)\s*(?:novos? |novas? )?(mensage\w*|contatos?|empresas?|follow[\s-]?ups?|retornos?|clientes?)/.exec(n)))return{i:'prosp',n:/^u/.test(m[1])?1:+m[1],f:/^(follow|retorno)/.test(m[2])};
  // dinheiro
  const vz=/\b(vendi|vendemos|venda|vendas|fechei)\b/.test(n),ga=/\b(gastei|paguei|comprei|gasto|gastos|despesa|torrei|gastamos|pagamos|compramos)\b/.test(n),bico=/\b(bicos?|freela|freelance|trampo|dinheiro extra|renda extra|servico extra)\b/.test(n)&&/\d/.test(n),en=bico&&!ga||/\b(recebi|entrou|ganhei|caiu|pingou|comissao|me pagou|me pagaram|entrada|recebemos)\b/.test(n);
  if((vz||en)&&!/^comprei|^gastei|^paguei/.test(n)){
    const quando=dt(true);let v=dinheiro(f);const cada=!!f.acha(/\b(?:cada(?: um)?|a unidade|por unidade)\b/);
    if(vz){f.acha(/\b(?:lanca|lancar|registra|registrar|anota|anotar|fiz|fechei|nova|mais)?\s*(?:a |uma |1 )?(?:vendi|vendemos|venda|vendas|fechei)\b(?:\s+de\b)?/);
      const w=f.acha(/\b(\d+|uma?)?\s*(?:(?:wind(?:ows)?|win|vind|uindi?|vento)[\s-]*ban+er+s?)\b/),wb=!!w;let qt=w?(w[1]&&/^\d/.test(w[1])?+w[1]:1):0,prod=wb?'windbanner':'',cli='';
      if(!wb){const x=f.acha(/^\s*(\d+)\s+/);if(x)qt=+x[1]}
      const c=/\b(?:para|pra|pro|com)\s+(?:(?:a|o|os|as)\s+)?(.+)$/.exec(f.n);if(c){cli=limpa(f.o.slice(c.index+c[0].length-c[1].length));f.tira({index:c.index,0:c[0]})}
      const r=limpa(f.resto());if(!wb)prod=r;else if(!cli&&r)cli=r;
      if(!v){v=0}if(cada&&v)v*=qt||1;if(!v&&!wb){v=solto(f)}
      const nq=qt||1;return{i:'venda',valor:Math.round(v*100)/100,qtd:nq,prod:prod||'venda',cli:titulo(cli),desc:ucf([wb?(nq>1?nq+' windbanners':'windbanner'):(qt>1?qt+' ':'')+prod,titulo(cli)].filter(Boolean).join(' '))||'Venda',data:quando}}
    if(!v)v=solto(f);const com=/comissao/.test(n);f.acha(/\b(?:recebi|recebemos|entrou|entraram|ganhei|caiu|pingou|me pagou|me pagaram|registra|lanca|anota)\b/);bico&&f.acha(/\b(?:fiz|peguei|fechei|deu)\b/);com&&f.acha(/\b(?:de |uma |a )?comissao\b/);f.acha(/\b(?:uma )?entrada\b/);
    return{i:'entrada',valor:v,com,desc:com?'Comissão'+((x=>x?': '+x:'')(limpa(f.resto()))):ucf(limpa(f.resto()))||'Entrada',data:quando}}
  if(ga||/\b(reais|real|r\$|contos?)\b|r\$/.test(n)&&!/\b(marca|marcar|agenda|agendar|reuniao|lembra)\b/.test(n)){
    const quando=dt(true);let v=dinheiro(f);f.acha(/\b(?:registra|registrar|lanca|lancar|anota|anotar|coloca|colocar|poe)\b/);const pg=!!f.acha(/\b(?:paguei|pagamos)\b/);f.acha(/\b(?:gastei|gastamos|comprei|compramos|torrei|(?:um |uma )?(?:gastos?|despesa))\b/);if(!v)v=solto(f);
    f.acha(/\bcontas?\s+d[eoa]\b/);const d=limpa(f.resto()),nd=semA(d),c=CATG.find(([,r])=>r.test(nd));return{i:'gasto',valor:v,desc:ucf(d),cat:c?c[0]:'Outros',pago:pg,data:quando}}
  if(FEZ.test(n)||/\b(marca|marcar|marque|tomei)\b.*\b(como )?(feit[oa]|conclu)|^tomei\b/.test(n)){const s={treinei:'treino',corri:'treino corrida',orei:'biblia oracao',estudei:'espanhol estudar',brinquei:'brincar',almocei:'almoco',jantei:'jantar',acordei:'acordar',conversei:'conversar'};let a=n.replace(/\b(?:marca|marcar|marque|como|feito|feita|pronto|pronta|conclui|concluido|concluida|terminei|terminado|fiz|finalizei|acabei|completei|cumpri|tomei|ja|hoje|de|o|a|os|as|com|do|da|esta|ta|meu|minha|que|eu)\b/g,' ');a=a.replace(/\b(\w+)\b/g,w=>s[w]||w).replace(/\bli\b/,'ler').replace(/\s+/g,' ').trim();return{i:'feito',alvo:a}}
  // telas
  if(m=/^(?:abre|abrir|abra|ir (?:para|pra)|vai (?:para|pra)|va (?:para|pra)|mostra|mostrar|me mostra|entra|entrar|me leva (?:para|pra)|ver)\s+(?:(?:em|na|no|a|o|as|os|minha|meu|minhas|meus|tela|de|da|do)\s+)*(.+)$/.exec(n))return{i:'abrir',alvo:m[1]};
  // agenda
  const ag=/\b(marca|marcar|marque|agenda|agendar|agende|anota|anotar|coloca|colocar|cria|criar|lembra|lembrar|lembre|poe|adiciona|adicionar|compromisso|reuniao|consulta|encontro|entrega|visita|dentista|medico|aniversario|culto|aula|prova|evento|ensaio)\b/.test(n),h=hora(f),d=dt(false);
  if(ag||d&&h||d&&/^[a-z]{2,}[aei]r\b/.test(n)){const av=/\blembr/.test(n);f.acha(/^\s*(?:me\s+)?(?:marca|marcar|marque|agenda|agendar|agende|anota|anotar|coloca|colocar|cria|criar|lembra|lembrar|lembre|poe|adiciona|adicionar)(?:-me)?\b(?:\s+(?:na|pra|para)\s+(?:minha\s+)?agenda\b)?(?:\s+(?:de|que|pra|para|um|uma|o|a)\b)*(?:\s+(?:compromisso|lembrete|evento)\b)?/);f.acha(/\b(?:na|pra|para)\s+(?:a\s+)?(?:minha\s+)?agenda\b/);f.acha(/\bque eu tenho\b/);f.acha(/^\s*(?:tenho|temos|tem)\b/);
    const tt=ucf(limpa(f.resto())),nt=semA(tt);return{i:'agenda',titulo:tt,data:d,hora:h?h.hora:'',chute:!!(h&&h.chute),aviso:av,tipo:/entreg/.test(nt)?'Entrega':/post|reels|conteudo|grava|video|story|stories/.test(nt)?'Conteúdo':/reuni|cliente|proposta|orcamento/.test(nt)?'Reunião':'Pessoal'}}
  if(m=/^(?:minha |meu |meus |minhas |a |o |as |os )?([a-z ]{3,20})$/.exec(n))return{i:'talvez',alvo:m[1],texto:t};
  return{i:'nao',texto:t}}
/* resposta a uma pergunta que o assistente fez: completa só o que falta ou corrige */
function completa(p,txt,{hoje=new Date(),metas=[]}={}){let tt=algarismos(String(txt||'').replace(/\s+/g,' ').trim());const r={...p};let mudou=false;
  if(/^(entrada|venda|guarda)$/.test(p.i)){if(p.i!=='guarda'&&/\b(deixa|deixar|fica|mantem)\b.*\bconta\b|\bnao guard/.test(semA(tt)))return{...r,dest:'',parte:0};
    const d=achaDest(tt,metas)||p.falta==='dest'&&achaDest(tt,metas,true);if(d){r.dest=d.v;mudou=true;const v=d.verbo?quantia(d.meio):0;if(p.i==='guarda'){if(v)r.valor=v}else r.parte=v&&(!p.valor||v<p.valor)?v:/metade/.test(semA(d.meio))?p.valor/2:0;tt=(tt.slice(0,d.a)+' '+tt.slice(d.b)).trim();if(!tt)return r}else if(p.falta==='dest')return null}
  const f=new Frase(tt);
  if(p.i==='agenda'){const h=hora(f),d=data(f,hoje,false);if(h){r.hora=h.hora;r.chute=!!h.chute;mudou=true}if(d){r.data=d;mudou=true}
    if(p.falta==='titulo'&&!mudou){const x=limpa(f.resto());if(x){r.titulo=ucf(x);mudou=true}}}
  else if('valor' in p){const c=/\bcada\b/.test(f.n),v=dinheiro(f)||solto(f);if(v>0){r.valor=c&&p.qtd?v*p.qtd:v;mudou=true}
    else if(p.falta==='desc'){const x=limpa(f.resto());if(x){r.desc=ucf(x);const g=CATG.find(([,q])=>q.test(semA(x)));if(g&&p.i==='gasto')r.cat=g[0];mudou=true}}}
  return mudou?r:null}
const SIM=/^(?:(?:sim|isso|mesmo|e|ta|esta|tudo|confirma|confirmar|confirmo|confirmado|pode|salva|salvar|salve|lanca|lancar|marca|marcar|certo|certinho|correto|ok|okay|beleza|claro|positivo|exato|exatamente|perfeito|manda|ver|bala|aham|uhum|bora|fechado|pronto|com certeza|por favor|quero|ai|chefe|agora)(?:\s+|$))+$/,NAO=/^(?:(?:isso|assim) )?nao\b|^(?:cancela|cancelar|errado|ta errado|esta errado|negativo|deixa pra la|esquece|nada|para|pare)\b/;
const resp=t=>{const n=semA(t).replace(/[.!?,]/g,' ').replace(/\s+/g,' ').trim();return NAO.test(n)?'nao':SIM.test(n)?'sim':''};
W.VOZ={entende,completa,resp,semA,algarismos,titulo}})(typeof window==='undefined'?globalThis:window);
