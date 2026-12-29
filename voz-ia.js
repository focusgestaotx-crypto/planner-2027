/* Voz natural que roda no próprio aparelho (Supertonic 3, da Supertone, sobre o ONNX Runtime).
   Este arquivo é um "worker": gera o áudio em segundo plano, sem travar a tela e sem mandar nada para a internet.
   Recebe {a:'abre', arq:{nome:ArrayBuffer}, fios} e {a:'fala', id, t, voz, ritmo, passos}; devolve {a:'pronta'}, {a:'audio', id, som, hz} ou {a:'erro'}. */
importScripts('vozia/ort.wasm.min.js');
const HZ=44100,PED=512*6,CAN=24*6,E={};let IDX,TTL,DP,cancelado=0;
const f32=(d,s)=>new ort.Tensor('float32',d,s);
async function abre({arq,fios}){
  ort.env.wasm.wasmPaths=new URL('vozia/',self.location.href).href;ort.env.wasm.numThreads=self.crossOriginIsolated?fios||1:1;ort.env.logLevel='error';
  const op={executionProviders:['wasm'],graphOptimizationLevel:'all',enableCpuMemArena:true,enableMemPattern:false};
  IDX=new Int32Array(arq['unicode_indexer.bin']);const v=arq['voice.bin'];TTL=new Float32Array(v,48,10*50*256);DP=new Float32Array(v,48+4*10*50*256,10*8*16);
  for(const[k,n]of[['dur','duration_predictor'],['txt','text_encoder'],['vet','vector_estimator'],['voc','vocoder']]){E[k]=await ort.InferenceSession.create(new Uint8Array(arq[n+'.onnx']),op);delete arq[n+'.onnx']}
}
const limpa=t=>{t=t.normalize('NFKD').replace(/\p{Extended_Pictographic}|\u{FE0F}/gu,'').replace(/[–‑—]/g,'-').replace(/[“”«»]/g,'"').replace(/[‘’´`]/g,"'").replace(/[_[\]|/#→←·]/g,' ').replace(/ ([,.!?;:'])/g,'$1').replace(/\s+/g,' ').trim();if(!/[.!?;:,'")…]$/.test(t))t+='.';return`<pt>${t}</pt>`};
async function fala({id,t,voz=6,ritmo=1,passos=8}){
  const x=limpa(t),n=x.length,ids=new BigInt64Array(n);for(let i=0;i<n;i++)ids[i]=BigInt(Math.max(0,IDX[x.charCodeAt(i)]));
  const text_ids=new ort.Tensor('int64',ids,[1,n]),text_mask=f32(new Float32Array(n).fill(1),[1,1,n]),style_ttl=f32(TTL.slice(voz*12800,(voz+1)*12800),[1,50,256]),style_dp=f32(DP.slice(voz*128,(voz+1)*128),[1,8,16]);
  const dur=(await E.dur.run({text_ids,style_dp,text_mask})).duration.data[0]/ritmo,{text_emb}=await E.txt.run({text_ids,style_ttl,text_mask}),L=Math.ceil(dur*HZ/PED);
  let z=new Float32Array(CAN*L);for(let i=0;i<z.length;i++)z[i]=Math.sqrt(-2*Math.log(Math.random()||1e-9))*Math.cos(6.2831853*Math.random());
  const latent_mask=f32(new Float32Array(L).fill(1),[1,1,L]),total_step=f32(Float32Array.of(passos),[1]);
  for(let k=0;k<passos;k++){await respira();if(id<=cancelado)return null;z=(await E.vet.run({noisy_latent:f32(z,[1,CAN,L]),text_emb,style_ttl,text_mask,latent_mask,total_step,current_step:f32(Float32Array.of(k),[1])})).denoised_latent.data}
  await respira();if(id<=cancelado)return null;const w=(await E.voc.run({latent:f32(z,[1,CAN,L])})).wav_tts.data;return w.slice(0,Math.floor(dur*HZ))}
/* respira entre as etapas: deixa chegar o aviso de "cala" */
const canal=new MessageChannel();let solta=null;canal.port1.onmessage=()=>{const f=solta;solta=null;f&&f()};const respira=()=>new Promise(o=>{solta=o;canal.port2.postMessage(0)});
let fila=Promise.resolve();
onmessage=e=>{const m=e.data;if(m.a==='cala'){cancelado=m.id;return}fila=fila.then(async()=>{try{if(m.a==='abre'){const t0=performance.now();await abre(m);postMessage({a:'pronta',ms:performance.now()-t0,fios:ort.env.wasm.numThreads})}else{await respira();if(m.id<=cancelado)return;const t0=performance.now(),som=await fala(m);if(som)postMessage({a:'audio',id:m.id,i:m.i,som,hz:HZ,ms:performance.now()-t0},[som.buffer])}}catch(x){postMessage({a:'erro',id:m.id,i:m.i,quando:m.a,erro:String(x&&x.message||x).slice(0,300)})}})};
