const D={orders:[],tickets:[],clients:[],team:[]};let subbed=false,page='dash',query='',dbErr='';
const FORMS={orders:['Commande',[['title','Titre'],['client','Client'],['service','Service','cats'],['status','Statut',['En attente','En cours','Terminée']]]],
tickets:['Ticket',[['title','Sujet'],['client','Client'],['note','Message','area'],['status','Statut',['Ouvert','Fermé']]]],
clients:['Client',[['title','Nom'],['contact','Discord ou e-mail'],['note','Notes','area']]],
team:['Membre',[['title','Pseudo'],['status','Grade',['Admin','Modérateur','Support','Client']]]]};
const NAV=[['dash','Tableau de bord'],['orders','Commandes'],['tickets','Tickets'],['clients','Clients'],['services','Services'],['works','Projets'],['team','Équipe'],['conf','Paramètres']];
function edit_(col,x={}){const[n,f]=FORMS[col];form((x.id?'Modifier : ':'Ajouter : ')+n,f.map(([k,l,t])=>[k,l,x[k],t=='cats'?conf.cats.map(c=>c.name):t]),async o=>{if(!o.title)throw Error('remplis le premier champ.');const{id,...old}=x;await db.doc(col+'/'+(id||uid())).set({...old,...o,at:x.at||Date.now()})})}
function sub(){if(subbed||!db)return;subbed=true;for(const c in D)db.collection(c).onSnapshot(q=>{D[c]=q.docs.map(d=>({...d.data(),id:d.id})).sort((a,z)=>z.at-a.at);draw()},()=>{dbErr='Certaines données ne se chargent pas : vérifie que tu es bien éditeur, puis recharge la page.';draw()})}
function draw(){if(unlocked&&!$('panel').hidden&&!document.activeElement.matches('#q'))dash()}
function go(p){page=p;query='';dash()}
const open2=c=>D[c].filter(x=>x.status!='Terminée'&&x.status!='Fermé').length;
function row(col,x){return el('div',{className:'row'},el('div',{},el('strong',{textContent:x.title}),el('small',{textContent:[x.client,x.service,x.contact,x.note,new Date(x.at).toLocaleDateString('fr-FR')].filter(Boolean).join(' · ')})),x.status&&el('span',{className:'tag',textContent:x.status}),b('Modifier',()=>edit_(col,x)),del(()=>db.doc(col+'/'+x.id).delete()))}
const box=(t,...k)=>el('div',{className:'bx'},el('h3',{textContent:t}),...k);
const none=t=>el('p',{className:'sub',textContent:t});
function chart(){const day=864e5,t0=new Date().setHours(0,0,0,0)-29*day,v=Array(30).fill(0);D.orders.forEach(o=>{const i=Math.floor((o.at-t0)/day);if(i>=0&&i<30)v[i]++});
const m=Math.max(4,...v),pts=v.map((n,i)=>(30+i*19)+','+(170-n/m*150)).join(' '),w=el('div');
w.innerHTML=`<svg viewBox="0 0 600 195" width="100%" role="img" aria-label="Commandes par jour sur 30 jours"><polygon points="30,170 ${pts} 581,170" fill="var(--p)" opacity=".25"/><polyline points="${pts}" fill="none" stroke="var(--p)" stroke-width="3"/><g fill="currentColor" font-size="11"><text x="4" y="24">${m}</text><text x="10" y="174">0</text><text x="30" y="190">il y a 30 jours</text><text x="520" y="190">aujourd’hui</text></g></svg>`;return w}
function content(){const q=query.toLowerCase(),match=x=>(x.title+' '+(x.client||'')).toLowerCase().includes(q);
if(FORMS[page]){const l=D[page].filter(match);return[b('+ Ajouter',()=>edit_(page),'btn'),page=='team'&&none('Les grades servent à organiser l’équipe. Les droits réels se règlent dans le partage du site.'),box(NAV.find(n=>n[0]==page)[1],...(l.length?l.map(x=>row(page,x)):[none('Rien pour le moment.')]))]}
if(page=='services')return[b('+ Ajouter un service',()=>catForm(),'btn'),box('Services',...conf.cats.map(c=>el('div',{className:'row'},el('div',{},el('strong',{textContent:c.name}),el('small',{textContent:c.sub})),b('Modifier',()=>catForm(c)))))];
if(page=='works')return[box('Projets en vitrine',...conf.cats.map(c=>el('div',{className:'row'},el('div',{},el('strong',{textContent:c.name}),el('small',{textContent:works.filter(w=>(alias[w.cat]||w.cat)==c.id).length+' réalisation(s)'})),b('+ Ajouter',()=>workForm(c.id)),b('Voir et modifier',()=>{edit=true;closePanel();$('in').classList.add('off');$('app').inert=false;open_(c.id)}))))];
const stat=(n,v,p)=>el('button',{className:'bx stat',onclick:()=>go(p)},el('span',{textContent:n}),el('strong',{textContent:v}));
const top=conf.cats.map(c=>[c.name,D.orders.filter(o=>o.service==c.name).length]).filter(a=>a[1]).sort((a,z)=>z[1]-a[1]).slice(0,5);
return[el('div',{className:'stats'},stat('Commandes',D.orders.length,'orders'),stat('Clients',D.clients.length,'clients'),stat('Services actifs',conf.cats.length,'services'),stat('Tickets ouverts',open2('tickets'),'tickets')),
el('div',{className:'two'},box('Activité (30 derniers jours)',chart()),box('Commandes récentes',...(D.orders.length?D.orders.slice(0,3).map(o=>el('div',{className:'row'},el('div',{},el('strong',{textContent:o.title}),el('small',{textContent:o.client||''})),el('span',{className:'tag',textContent:o.status}))):[none('Aucune commande.')]))),
el('div',{className:'two'},box('Services les plus demandés',...(top.length?top.map(([n,c])=>{const p=Math.round(c*100/D.orders.length),m=el('meter',{max:100,value:p});return el('div',{className:'row'},el('span',{textContent:n}),m,el('span',{textContent:p+' %'}))}):[none('Ajoute des commandes pour voir le classement.')])),box('Accès rapides',el('div',{className:'quick'},b('+ Nouvelle commande',()=>edit_('orders')),b('Créer un ticket',()=>edit_('tickets')),b('Ajouter un service',()=>catForm()),b('Gérer l’équipe',()=>go('team')))))]}
function dash(){sub();const p=$('panel');p.className='full';
const side=el('aside',{},el('img',{src:'logo-plein.webp',alt:''}),...NAV.map(([k,n])=>{const c=k=='orders'||k=='tickets'?open2(k):0;const x=b(n+(c?' ('+c+')':''),()=>k=='conf'?settings():go(k));if(k==page)x.className='on';return x}),b('Retour au site',closePanel),b('Se déconnecter',()=>{unlocked=false;edit=false;closePanel();render()}));
const s=el('input',{id:'q',type:'search',placeholder:'Rechercher…',value:query,hidden:!FORMS[page]});s.oninput=()=>{query=s.value;$('body_').replaceChildren(...content().filter(Boolean))};
const body=el('div',{id:'body_'},...(assets&&ready?content().filter(Boolean):[none('Modification indisponible : ton compte doit être éditeur. Si c’est déjà le cas, patiente quelques secondes et rouvre le panneau.')]));
p.replaceChildren(side,el('main',{},el('h2',{textContent:'Panneau administrateur'}),s,dbErr&&none(dbErr)||'',body))}
