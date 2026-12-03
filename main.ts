import{readdirSync as R,readFileSync as F,writeFileSync as W,mkdirSync as K}from'node:fs';
const I=process.env.MAKEFUN_INPUT_DIR??'/input',O=process.env.MAKEFUN_OUTPUT_DIR??'/output';
const[V,N,D,U,E,A,C]='#VALUE!|#NAME?|#DIV/0!|#NUM!|#REF!|#N/A|#CIRC!'.split('|').map(c=>({e:c}));
const J=v=>v&&typeof v=='object'&&typeof v.e=='string';
const Z=x=>Number.isFinite(x)?x:U;
const H=s=>[s.charCodeAt(0)-64,+s.slice(1)];
const Y=(y,m,d)=>{const t=new Date(0);t.setUTCFullYear(y,m-1,d);return t.getTime()/864e5};
const RX=/\s*(?:(\d+(?:\.\d+)?)|("(?:[^"]|"")*")|(\$?[A-Z]\$?[1-9]\d{0,2}(?::\$?[A-Z]\$?[1-9]\d{0,2})?)(?![A-Za-z0-9_.(])|([A-Za-z_][A-Za-z0-9_.]*)|(<>|<=|>=|[-+*/^&=<>%(),]))/y;
function T(s){s=s.trim();const t=[];let m;RX.lastIndex=0;while(RX.lastIndex<s.length){m=RX.exec(s);t.push(m.slice(1))}return t}
function P(s){
 const t=T(s);let i=0;
 const is=v=>t[i]&&t[i][4]===v;
 const prim=()=>{
  const k=t[i++];
  if(k[0]!==undefined)return['l',+k[0]];
  if(k[1]!==undefined)return['l',k[1].slice(1,-1).replaceAll('""','"')];
  if(k[2]!==undefined){const p=k[2].replaceAll('$','').split(':'),a=H(p[0]),b=p[1]?H(p[1]):a;return[p[1]?'g':'r',Math.min(a[0],b[0]),Math.min(a[1],b[1]),Math.max(a[0],b[0]),Math.max(a[1],b[1])]}
  if(k[3]!==undefined){
   const w=k[3].toUpperCase();
   if(is('(')){i++;const a=[];if(!is(')')){a.push(cmp());while(is(',')){i++;a.push(cmp())}}if(!is(')'))throw 0;i++;return['f',w,a]}
   return w==='TRUE'?['l',true]:w==='FALSE'?['l',false]:['w',w];
  }
  if(k[4]==='('){const e=cmp();if(!is(')'))throw 0;i++;return e}
  throw 0;
 };
 const un=()=>is('-')||is('+')?['u',t[i++][1],un()]:prim();
 const pc=()=>{let a=un();while(is('%')){i++;a=['u','%',a]}return a};
 const cmp=[['^'],['*','/'],['+','-'],['&'],['=','<>','<','>','<=','>=']].reduce((nx,ops)=>()=>{let a=nx();while(t[i]&&t[i][4]!==undefined&&ops.includes(t[i][4])){const o=t[i++][4];a=['b',o,a,nx()]}return a},pc);
 return cmp();
}
function B(text){
 const M=new Map(),o=[];
 for(const S of text.split('\n')){
  if(!S)continue;
  const p=S.split('\t'),ref=p[0],s=p[1],c=ref.charCodeAt(0)-64,r=+ref.slice(1),x={};
  if(s[0]==='='){x.a=P(s.slice(1));o.push([ref,c,r])}
  else x.v=s[0]==="'"?s.slice(1):{TRUE:true,FALSE:false}[s]??(/^-?\d+(\.\d+)?$/.test(s)?+s:s);
  M.set(r*32+c,x);
 }
 const w=(n,s)=>{
  if(n[0]==='r'||n[0]==='g')for(let r=n[2];r<=n[4];r++)for(let c=n[1];c<=n[3];c++){const x=M.get(r*32+c);if(x&&x.a)s.push(x)}
  else for(const c of n[0]==='b'?[n[2],n[3]]:n[0]==='u'?[n[2]]:n[0]==='f'?n[2]:[])w(c,s)
 };
 const circ=new Set();
 const reach=(f,t,s)=>{const d=[];w(t.a,d);for(const y of d){if(y===f)return 1;if(!s.has(y)){s.add(y);if(reach(f,y,s))return 1}}return 0};
 for(const f of[...M.values()].filter(x=>x.a))if(reach(f,f,new Set()))circ.add(f);
 const NR=/^\s*([+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?)\s*(%?)\s*$/;
 const tn=v=>typeof v==='number'?v:v===null?0:J(v)?v:typeof v==='boolean'?+v:(m=>m?+m[1]/(m[2]?100:1):V)(NR.exec(v));
 const tt=v=>typeof v==='string'?v:v===null?'':J(v)?v:typeof v==='boolean'?(v?'TRUE':'FALSE'):v===0?'0':String(+v.toPrecision(15));
 const tb=v=>typeof v==='boolean'||J(v)?v:v===null?false:typeof v==='number'?v!==0:(u=>u==='TRUE'?true:u==='FALSE'?false:V)(v.toUpperCase());
 const G=v=>typeof v==='number'?0:typeof v==='string'?1:2;
 const od=(a,b)=>{
  if(a===null)a=b===null?0:typeof b==='number'?0:typeof b==='string'?'':false;
  if(b===null)b=typeof a==='number'?0:typeof a==='string'?'':false;
  const x=G(a),y=G(b);
  if(x!==y)return x<y?-1:1;
  if(x===1)return(a=a.toLowerCase())<(b=b.toLowerCase())?-1:a>b?1:0;
  return a<b?-1:a>b?1:0;
 };
 const lk=(v,l,t)=>{
  let f=-1;
  for(let k=0;k<l.length;k++){
   const x=l[k];
   if(x===null||v===null||J(x)||J(v)||G(x)!==G(v))continue;
   const o=od(x,v);
   if(!t){if(!o)return k}
   else if(o*t<=0)f=k;
   else break;
  }
  return f;
 };
 const WT=n=>(v=>J(v)?v:Math.trunc(v))(tn(ev(n)));
 const Q=n=>n[0]==='r'||n[0]==='g'?n.slice(1):null;
 const L=q=>{const o=[];for(let r=q[1];r<=q[3];r++)for(let c=q[0];c<=q[2];c++)o.push(val(c,r));return o};
 const nums=a=>{const o=[];for(const n of a){const q=Q(n);for(const v of q?L(q):[tn(ev(n))]){if(J(v))return v;if(typeof v==='number')o.push(v)}}return o};
 const ag=(a,f)=>{const x=nums(a);return J(x)?x:f(x)};
 const cn=v=>typeof v==='number'||typeof v==='boolean'||(typeof v==='string'&&!J(tn(v)));
 const val=(c,r)=>{const x=M.get(r*32+c);if(!x)return null;if(circ.has(x))return C;if(!x.a)return x.v;if(x.v===undefined)x.v=ev(x.a)??0;return x.v};
 function bi(op,a,b){
  if(op==='&'){const s=tt(a),t=tt(b);return J(s)?s:J(t)?t:s+t}
  if(op==='='||op[0]==='<'||op[0]==='>'){
   if(J(a))return a;
   if(J(b))return b;
   const o=od(a,b);
   return{'=':o===0,'<>':o!==0,'<':o<0,'>':o>0,'<=':o<=0,'>=':o>=0}[op];
  }
  const x=tn(a);if(J(x))return x;
  const y=tn(b);if(J(y))return y;
  if(op==='^'){
   if(x===0&&y===0)return U;
   if(x===0&&y<0)return D;
   const p=Math.pow(x,y);
   return Number.isNaN(p)?U:Z(p);
  }
  return op==='/'&&y===0?D:Z(op==='+'?x+y:op==='-'?x-y:op==='*'?x*y:x/y);
 }
 const side=(a,l)=>{if(a.length<1||a.length>2)return V;const t=tt(ev(a[0]));if(J(t))return t;const n=a.length===2?WT(a[1]):1;if(J(n))return n;if(n<0)return V;return l?t.slice(0,n):n===0?'':t.slice(-n)};
 const part=(a,k)=>{if(a.length!==1)return V;let n=tn(ev(a[0]));if(J(n))return n;n=Math.floor(n);if(n<61||n>2958465)return U;const d=new Date(864e5*(n-25569));return k?k>1?d.getUTCDate():d.getUTCMonth()+1:d.getUTCFullYear()};
 const F={
  SUM:a=>ag(a,x=>Z(x.reduce((s,v)=>s+v,0))),AVERAGE:a=>ag(a,x=>x.length?Z(x.reduce((s,v)=>s+v,0)/x.length):D),MIN:a=>ag(a,x=>x.reduce((m,v)=>v<m?v:m,x.length?x[0]:0)),MAX:a=>ag(a,x=>x.reduce((m,v)=>v>m?v:m,x.length?x[0]:0)),
  COUNT:a=>a.reduce((k,x)=>{const q=Q(x);return k+(q?L(q).filter(v=>typeof v==='number').length:cn(ev(x))?1:0)},0),
  IF:a=>a.length<2||a.length>3?V:(c=>J(c)?c:c?ev(a[1]):a.length===3?ev(a[2]):false)(tb(ev(a[0]))),
  VLOOKUP:a=>{if(a.length<3||a.length>4)return V;const v=ev(a[0]);if(J(v))return v;if(v===null)return A;const q=Q(a[1]);if(!q)return V;const c=WT(a[2]);if(J(c))return c;const p=a.length===4?tb(ev(a[3])):true;if(J(p))return p;if(c<1)return V;if(c>q[2]-q[0]+1)return E;const k=lk(v,L([q[0],q[1],q[0],q[3]]),p?1:0);return k<0?A:val(q[0]+c-1,q[1]+k)},
  INDEX:a=>{if(a.length<2||a.length>3)return V;const q=Q(a[0]);if(!q)return V;let r=WT(a[1]);if(J(r))return r;let c=1;if(a.length===3){c=WT(a[2]);if(J(c))return c}else if(q[1]===q[3]&&q[2]>q[0]){c=r;r=1}if(r<1||c<1)return V;if(r>q[3]-q[1]+1||c>q[2]-q[0]+1)return E;return val(q[0]+c-1,q[1]+r-1)},
  MATCH:a=>{if(a.length<2||a.length>3)return V;const v=ev(a[0]);if(J(v))return v;if(v===null)return A;const q=Q(a[1]);if(!q)return V;let t=1;if(a.length===3){t=WT(a[2]);if(J(t))return t;t=Math.sign(t)}if(q[1]!==q[3]&&q[0]!==q[2])return A;const k=lk(v,L(q),t);return k<0?A:k+1},
  CONCAT:a=>{let s='';for(const n of a)for(const v of Q(n)?L(Q(n)):[ev(n)]){const t=tt(v);if(J(t))return t;s+=t}return s},
  LEFT:a=>side(a,1),RIGHT:a=>side(a,0),LEN:a=>a.length!==1?V:(t=>J(t)?t:t.length)(tt(ev(a[0]))),YEAR:a=>part(a,0),MONTH:a=>part(a,1),DAY:a=>part(a,2),
  DATE:a=>{if(a.length!==3)return V;const p=a.map(WT);for(const x of p)if(J(x))return x;const[y,m,d]=p;if(y<1900||y>9999)return U;const o=y*12+m-1,g=Math.floor(o/12),s=Y(g,o-g*12+1,1)+d-1+25569;return s<61||s>2958465?U:s}
 };
 function ev(n){
  switch(n[0]){
   case 'l':return n[1];case 'r':return val(n[1],n[2]);case 'g':return V;case 'w':return N;
   case 'u':{const v=ev(n[2]),x=tn(v);if(n[1]==='+')return v;if(J(x))return x;return n[1]==='%'?x/100:x===0?0:-x}
   case 'f':return Object.hasOwn(F,n[1])?F[n[1]](n[2]):N;
   default:return bi(n[1],ev(n[2]),ev(n[3]));
  }
 }
 const fmt=v=>J(v)?v.e:typeof v==='boolean'?(v?'TRUE':'FALSE'):typeof v==='string'?JSON.stringify(v):String(v||0);
 return o.map(p=>p[0]+'\t'+fmt(val(p[1],p[2]))+'\n').join('');
}
for(const d of R(I).sort()){K(O+'/'+d,{recursive:true});W(O+'/'+d+'/values.txt',B(F(I+'/'+d+'/workbook.txt','utf8')))}
