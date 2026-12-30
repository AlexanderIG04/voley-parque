// Nombres de usuario: qué forma tienen y cuáles no se admiten
export const NICK=/^[A-Za-z0-9_ÁÉÍÓÚÜÑáéíóúüñ]{3,14}$/;
export const plain=n=>n.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
// se buscan en cualquier parte del nombre (insultos, odio, sexo, violencia y los que suplantan al juego)
const ANY=['puta','puto','hijoput','polla','pollon','mierda','cabron','gilipoll','capullo','zorra','maricon','bollera','travelo','subnormal','retrasado','mongolo','imbecil','estupid','pendejo',
  'follar','folla','follad','chupame','mamada','pajero','pajill','porno','violador','violacion','violar','pederast','pedofil','nazi','hitler','fascist','negrata','sudaca','moraco','racista','terrorist','yihad','suicid','matate','muerete','asesin',
  'nigga','nigger','fuck','shit','bitch','pussy','whore','faggot','retard','penis','vagina'];
// palabras cortas: solo si son el nombre entero o un trozo separado por _ o números (para no vetar «Penélope» o «Ridículo»)
const WORD=['marica','verga','culo','culos','teta','tetas','pene','penes','ano','sexo','semen','pedo','anal','dick','cock','rape','sex','isis','kkk','eta','coca','porro'];
const START=['invitado','admin','volleypark','moderador','soporte','oficial'];
const LEET={0:'o',1:'i',3:'e',4:'a',5:'s',7:'t'};
export function banned(name){
  if(/co+ñ+o/i.test(name))return true;
  const p=plain(name),leet=p.replace(/[013457]/g,d=>LEET[d]);
  const joined=leet.replace(/[^a-z]/g,''),forms=[joined,joined.replace(/(.)\1{2,}/g,'$1'),joined.replace(/(.)\1{2,}/g,'$1$1')];
  if(ANY.some(w=>forms.some(f=>f.includes(w))))return true;
  const parts=[...p.split(/[^a-z]+/),...forms];
  if(parts.some(x=>WORD.includes(x)))return true;
  return START.some(w=>p.startsWith(w)||joined.startsWith(w));
}
