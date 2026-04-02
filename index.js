// ─── DATA ───
const CATEGORIES = {
  "Cocktail":{color:"#dc2626",items:[["Mojito",6],["Margarita",6.5],["Cosmopolitan",7],["Long Island",8],["Piña Colada",6.5],["Aperol Spritz",6]]},
  "Mineralne":{color:"#2563eb",items:[["Jana 0.5L",2],["Jana 0.25L",1.3],["Jamnica 0.5L",2],["Jamnica 0.25L",1.3],["Römerquelle",2.5],["S.Pellegrino",3.5]]},
  "Vino Čaša":{color:"#06b6d4",items:[["Graševina",3],["Malvazija",4],["Plavac Mali",4.5],["Merlot",4],["Cabernet",4.5],["Rosé",3.5]]},
  "Glavna jela":{color:"#16a34a",items:[["Ramstek",12.5],["Biftek 1kg",33],["Burger Dana",10],["Ćevapi",7],["Pljeskavica",8],["Bečki odrezak",11],["Zagrebački odrezak",12],["Lungić",14.5]]},
  "Predjela":{color:"#ca8a04",items:[["Bruschetta",5],["Carpaccio",8.5],["Pršut&Sir",7],["Juha dana",3.5],["Salata Caprese",6],["Tartar",9]]},
  "Juhe":{color:"#0d9488",items:[["Goveđa",3.5],["Kokošja",3],["Grah",3.5],["Krem od bundeve",4],["Riblja",4.5],["Minestrone",3.5]]},
  "Salate":{color:"#16a34a",items:[["Sezonska salata",3],["Caesar",6],["Grčka",5],["Shopska",4],["Caprese",5.5],["Mješana",3.5]]},
  "Cigarete":{color:"#9333ea",items:[["Marlboro",5.3],["Lucky Strike",5],["Camel",5],["Winston",4.8],["Davidoff",5.5],["Pall Mall",4.5]]},
  "Napitci":{color:"#2563eb",items:[["Coca-Cola",2.5],["Fanta",2.5],["Sprite",2.5],["Sok naranca",3],["Cedevita",2.3],["Red Bull",4]]},
  "Sokovi":{color:"#06b6d4",items:[["Naranca",3],["Jabuka",3],["Limunada",3.5],["Smoothie",4.5],["Grejp",3],["Višnja",3]]},
  "Vino":{color:"#db2777",items:[["Graševina 0.75L",12],["Malvazija 0.75L",14.5],["Plavac Mali 0.75L",17],["Dingač",33],["Postup",26.5],["Rosé 0.75L",12.5]]},
  "Dom.Žestoka":{color:"#f97316",items:[["Rakija Loza",2.5],["Rakija Šljiva",2.5],["Travarica",2.5],["Pelinkovac",3],["Orahovac",3],["Medica",3.5]]},
  "Strana Žestoka":{color:"#dc2626",items:[["Jack Daniels",4.5],["Johnnie Walker",4.5],["Absolut",4],["Jägermeister",3.5],["Hennessy",6.5],["Chivas",5]]},
  "Pivo":{color:"#ca8a04",items:[["Ožujsko 0.5L",3],["Karlovačko 0.5L",3],["Pan 0.5L",2.5],["Heineken",3.5],["Stella Artois",3.5],["Leffe",4.5]]},
  "Deserti":{color:"#db2777",items:[["Palačinke",4],["Čokoladna torta",4.5],["Cheesecake",5],["Tiramisu",5.5],["Panna Cotta",4.5],["Voćna salata",3.5]]},
  "Pizza":{color:"#e94560",items:[["Margherita",6],["Capricciosa",7],["Quattro Formaggi",8],["Šunka",6.5],["Funghi",6.5],["Diavola",7.5]]},
  "Kava":{color:"#0d9488",items:[["Espresso",1.3],["Cappuccino",2],["Macchiato",1.5],["Latte",2.5],["Turska kava",1.3],["Kakao",2.5]]}
};

let currentOrder = [];
let tables = {};
for(let i=1;i<=20;i++) tables[i]=[];
let currentTable = 1;
let numInput = "";
let selectedIdx = -1;
let history = [];
const operator = "Bojan Bojanić";

// Load from localStorage
try {
  const d = JSON.parse(localStorage.getItem('remaris_data'));
  if(d){ history=d.history||[]; if(d.tables) for(let k in d.tables) tables[parseInt(k)]=d.tables[k]; }
} catch(e){}

function saveData(){
  localStorage.setItem('remaris_data',JSON.stringify({history,tables}));
}

// ─── INIT ───
function init(){
  const now=new Date();
  document.getElementById('hdr-date').textContent=now.toLocaleDateString('hr-HR',{day:'numeric',month:'long',year:'numeric'});
  document.getElementById('hdr-time').textContent=now.toLocaleDateString('hr-HR',{weekday:'long'})+' '+now.toLocaleTimeString('hr-HR');

  // Categories
  const bar=document.getElementById('cat-bar');
  bar.innerHTML='';
  for(const[name,data] of Object.entries(CATEGORIES)){
    const b=document.createElement('button');
    b.className='cat-btn';
    b.style.background=data.color;
    b.textContent=name;
    b.onclick=()=>selectCategory(name);
    bar.appendChild(b);
  }

  // Clock
  setInterval(()=>{
    const n=new Date();
    document.getElementById('hdr-time').textContent=n.toLocaleDateString('hr-HR',{weekday:'long'})+' '+n.toLocaleTimeString('hr-HR');
  },1000);

  // Table input
  document.getElementById('table-input').addEventListener('change',function(){
    changeTable(parseInt(this.value)||1);
  });
}

function selectCategory(cat){
  const area=document.getElementById('items-area');
  const data=CATEGORIES[cat];
  area.innerHTML=`<div style="width:100%;color:${data.color};font-size:16px;font-weight:700;margin-bottom:4px">${cat.toUpperCase()}</div>`;
  data.items.forEach(([name,price])=>{
    const b=document.createElement('button');
    b.className='item-btn';
    b.style.background=data.color;
    b.innerHTML=`${name}<span class="price">${price.toFixed(2)} €</span>`;
    b.onclick=()=>addToOrder(name,price);
    area.appendChild(b);
  });
}

function addToOrder(name,price){
  let qty=1;
  if(numInput){
    const n=parseInt(numInput);
    if(n>0) qty=n;
    numInput="";
    document.getElementById('num-display').textContent="0";
  }
  const existing=currentOrder.find(i=>i.name===name&&i.discount===0);
  if(existing){ existing.qty+=qty; }
  else currentOrder.push({name,price,qty,discount:0});
  selectedIdx=currentOrder.length-1;
  refreshOrder();
}

function refreshOrder(){
  const list=document.getElementById('order-list');
  if(!currentOrder.length){
    list.innerHTML='<div id="order-logo">REMARIS</div>';
    document.getElementById('items-count').textContent='0 artikala';
    document.getElementById('total-val').textContent='0.00 €';
    return;
  }
  list.innerHTML='';
  let total=0, count=0;
  currentOrder.forEach((it,idx)=>{
    const dp=it.price*(1-it.discount/100);
    const rowTotal=dp*it.qty;
    total+=rowTotal; count+=it.qty;
    const row=document.createElement('div');
    row.className='order-row'+(idx===selectedIdx?' selected':'');
    row.innerHTML=`<span>${it.name}</span><span>${it.price.toFixed(2)}</span><span>${it.discount?it.discount+'%':'-'}</span><span>${dp.toFixed(2)}</span><span>${it.qty}</span><span>${rowTotal.toFixed(2)}</span>`;
    row.onclick=()=>{selectedIdx=idx;refreshOrder()};
    list.appendChild(row);
  });
  document.getElementById('items-count').textContent=count+' artikala';
  document.getElementById('total-val').textContent=total.toFixed(2)+' €';
  tables[currentTable]=[...currentOrder];
  saveData();
}

function getTotal(){return currentOrder.reduce((s,i)=>s+i.price*(1-i.discount/100)*i.qty,0)}

// ─── NUMPAD ───
function numPress(v){
  if(v===','||v==='.'){if(!numInput.includes('.'))numInput+='.'}
  else numInput+=v;
  document.getElementById('num-display').textContent=numInput||'0';
}
function numClear(){numInput="";document.getElementById('num-display').textContent="0"}

// ─── ACTIONS ───
function clearOrder(){
  if(!currentOrder.length)return;
  if(confirm('Obrisati cijeli račun?')){currentOrder=[];selectedIdx=-1;refreshOrder()}
}
function removeItem(){
  if(!currentOrder.length)return;
  if(selectedIdx>=0&&selectedIdx<currentOrder.length) currentOrder.splice(selectedIdx,1);
  else currentOrder.pop();
  selectedIdx=Math.min(selectedIdx,currentOrder.length-1);
  refreshOrder();
}
function applyDiscount(){
  if(!currentOrder.length){alert('Nema artikala');return}
  const idx=selectedIdx>=0?selectedIdx:currentOrder.length-1;
  const d=prompt('Unesite popust (%):','10');
  if(d!==null){const v=parseInt(d);if(v>=0&&v<=100){currentOrder[idx].discount=v;refreshOrder()}}
}
function changePrice(){
  if(!currentOrder.length)return;
  const idx=selectedIdx>=0?selectedIdx:currentOrder.length-1;
  const p=prompt('Nova cijena (€):',currentOrder[idx].price.toFixed(2));
  if(p!==null){const v=parseFloat(p);if(v>=0){currentOrder[idx].price=v;refreshOrder()}}
}
function showTotal(){
  if(!currentOrder.length){alert('Račun je prazan');return}
  const count=currentOrder.reduce((s,i)=>s+i.qty,0);
  alert(`Artikala: ${count}\nUKUPNO: ${getTotal().toFixed(2)} €`);
}
function changeTable(t){
  if(t<1||t>20)return;
  tables[currentTable]=[...currentOrder];
  currentTable=t;
  document.getElementById('table-input').value=t;
  currentOrder=tables[t]?[...tables[t]]:[];
  selectedIdx=-1;
  refreshOrder();
}
function selectTable(){
  const t=prompt('Broj stola (1-20):',currentTable);
  if(t){changeTable(parseInt(t))}
}
function transferTable(){
  if(!currentOrder.length){alert('Račun je prazan');return}
  const t=prompt('Na koji stol? (1-20):');
  if(t){
    const n=parseInt(t);
    if(n>=1&&n<=20&&n!==currentTable){
      tables[n]=(tables[n]||[]).concat(currentOrder);
      currentOrder=[];tables[currentTable]=[];
      refreshOrder();
      alert('Račun prebačen na stol '+n);
    }
  }
}
function logout(){
  if(confirm('Želite li se odjaviti?')){
    tables[currentTable]=[...currentOrder];
    saveData();
    alert('Uspješno ste se odjavili!');
  }
}

// ─── PAYMENT ───
function payCash(){pay('Gotovina')}
function payCard(){pay('Kartica')}

function pay(method){
  if(!currentOrder.length){alert('Račun je prazan');return}
  const total=getTotal();
  const overlay=document.createElement('div');
  overlay.className='modal-overlay';
  overlay.innerHTML=`
  <div class="modal">
    <h2>💶 PLAĆANJE - ${method.toUpperCase()}</h2>
    <label>ZA PLATITI:</label>
    <div class="total-display">${total.toFixed(2)} €</div>
    <label>PRIMLJENO OD KUPCA:</label>
    <input type="text" class="pay-input" id="pay-received" placeholder="0.00" autofocus>
    <div class="change-display" id="pay-change" style="color:var(--yellow)">OSTATAK: -</div>
    <div id="pay-status" style="text-align:center;font-size:12px"></div>
    <div class="quick-amounts">
      ${[5,10,20,50,100].map(a=>`<button onclick="document.getElementById('pay-received').value='${a}';document.getElementById('pay-received').dispatchEvent(new Event('input'))">${a} €</button>`).join('')}
      <button style="background:var(--green-cat)" onclick="document.getElementById('pay-received').value='${total.toFixed(2)}';document.getElementById('pay-received').dispatchEvent(new Event('input'))">TOČNO</button>
    </div>
    <div class="modal-btns">
      <button style="background:var(--green-cat)" id="pay-confirm">✓ POTVRDI</button>
      <button style="background:var(--accent)" onclick="this.closest('.modal-overlay').remove()">✗ ODUSTANI</button>
    </div>
  </div>`;
  document.body.appendChild(overlay);
  const inp=document.getElementById('pay-received');
  const ch=document.getElementById('pay-change');
  const st=document.getElementById('pay-status');
  inp.focus();
  inp.addEventListener('input',()=>{
    const v=parseFloat(inp.value.replace(',','.'));
    if(isNaN(v)){ch.textContent='OSTATAK: -';ch.style.color='var(--yellow)';st.textContent='';return}
    const diff=v-total;
    if(diff>=0){ch.textContent=`OSTATAK: ${diff.toFixed(2)} €`;ch.style.color='var(--green)';st.innerHTML='<span style="color:var(--green)">✓ Dovoljno!</span>'}
    else{ch.textContent=`NEDOSTAJE: ${Math.abs(diff).toFixed(2)} €`;ch.style.color='var(--accent)';st.innerHTML='<span style="color:var(--accent)">✗ Premalo!</span>'}
  });
  const confirm=()=>{
    const v=parseFloat(inp.value.replace(',','.'));
    if(isNaN(v)){alert('Unesite ispravan iznos!');return}
    if(v<total){alert(`Premalo! Nedostaje ${(total-v).toFixed(2)} €`);return}
    overlay.remove();
    finalizePayment(method,total,v,v-total);
  };
  document.getElementById('pay-confirm').onclick=confirm;
  inp.addEventListener('keydown',e=>{if(e.key==='Enter')confirm()});
}

function finalizePayment(method,total,received,change){
  const id='R-'+Math.floor(10000+Math.random()*90000);
  const now=new Date();
  const order={id,items:currentOrder.map(i=>({...i})),total,received,change,method,table:currentTable,operator,time:now.toLocaleString('hr-HR')};
  history.push(order);
  tables[currentTable]=[];
  saveData();
  showReceipt(order);
  currentOrder=[];selectedIdx=-1;
  refreshOrder();
}

function showReceipt(order){
  const pdvBase=(order.total/1.25).toFixed(2);
  const pdvAmt=(order.total-order.total/1.25).toFixed(2);
  const zki=Math.floor(10000000+Math.random()*90000000)+'-'+Math.floor(1000+Math.random()*9000);
  const jir=Math.floor(10000000+Math.random()*90000000)+'-'+Math.floor(1000+Math.random()*9000);
  let rows='';
  order.items.forEach(it=>{
    const dp=it.price*(1-it.discount/100);
    const t=dp*it.qty;
    rows+=`<tr><td>${it.name}</td><td class="right">${it.qty}</td><td class="right">${dp.toFixed(2)}</td><td class="right">${t.toFixed(2)}</td></tr>`;
    if(it.discount>0) rows+=`<tr><td colspan="4" style="font-size:10px;color:#888">  (popust ${it.discount}%)</td></tr>`;
  });

  const overlay=document.createElement('div');
  overlay.className='modal-overlay';
  overlay.innerHTML=`
  <div class="modal" style="padding:0;background:#eee">
    <div class="receipt-box" id="receipt-content">
      <div class="center bold" style="font-size:16px">RESTORAN REMARIS</div>
      <div class="center" style="font-size:11px;color:#555">Ul. Kneza Branimira 12<br>10000 Zagreb, Hrvatska<br>OIB: 12345678901<br>Tel: 01 35 35 090</div>
      <div class="sep"></div>
      <div>Račun br: ${order.id}</div>
      <div>Datum: ${order.time}</div>
      <div>Stol: ${order.table}</div>
      <div>Operater: ${order.operator}</div>
      <div class="sep"></div>
      <table><tr><th>Artikl</th><th class="right">Kol</th><th class="right">Cij.</th><th class="right">Ukupno</th></tr>${rows}</table>
      <div class="sep"></div>
      <div style="display:flex;justify-content:space-between;font-size:16px;font-weight:700"><span>UKUPNO:</span><span>${order.total.toFixed(2)} EUR</span></div>
      <div class="sep"></div>
      <div>Način plaćanja: ${order.method}</div>
      <div>Primljeno: ${order.received.toFixed(2)} EUR</div>
      <div style="font-weight:700">Vraćeno: ${order.change.toFixed(2)} EUR</div>
      <div class="sep"></div>
      <div style="font-size:11px">Osnovica (PDV 25%): ${pdvBase} EUR</div>
      <div style="font-size:11px">PDV (25%): ${pdvAmt} EUR</div>
      <div style="font-size:11px;font-weight:700">UKUPNO S PDV-om: ${order.total.toFixed(2)} EUR</div>
      <div class="sep"></div>
      <div class="center" style="font-weight:700;margin:8px 0">Hvala Vam na posjeti!<br>Dobar tek! 🍽️</div>
      <div class="center" style="font-size:10px;color:#888">ZKI: ${zki}<br>JIR: ${jir}</div>
    </div>
    <div class="receipt-btns" style="padding:12px;background:#eee">
      <button style="background:#2563eb" onclick="printReceipt()">🖨️ ISPIŠI</button>
      <button style="background:#16a34a" onclick="saveReceipt()">💾 SPREMI</button>
      <button style="background:#dc2626" onclick="this.closest('.modal-overlay').remove()">✕ ZATVORI</button>
    </div>
  </div>`;
  document.body.appendChild(overlay);
}

function printReceipt(){
  const content=document.getElementById('receipt-content').innerHTML;
  const w=window.open('','','width=420,height=700');
  w.document.write(`<html><head><title>Račun</title><style>body{font-family:'Courier New',monospace;padding:20px;font-size:13px;line-height:1.5}.center{text-align:center}.bold{font-weight:700}.sep{border-top:1px dashed #999;margin:6px 0}table{width:100%;border-collapse:collapse;font-size:12px}th{text-align:left;border-bottom:1px solid #999;padding:2px 0;font-size:11px}td{padding:2px 0}.right{text-align:right}@media print{body{margin:0;padding:10px}}</style></head><body>${content}</body></html>`);
  w.document.close();
  w.focus();
  w.print();
}

function saveReceipt(){
  const el=document.getElementById('receipt-content');
  const text=el.innerText;
  const blob=new Blob([text],{type:'text/plain;charset=utf-8'});
  const a=document.createElement('a');
  a.href=URL.createObjectURL(blob);
  a.download='Racun_'+Date.now()+'.txt';
  a.click();
  URL.revokeObjectURL(a.href);
}

function closeDay(){
  if(!history.length){alert('Nema narudžbi za danas');return}
  const today=new Date().toLocaleDateString('hr-HR');
  const todayOrders=history.filter(o=>o.time.includes(today.split('.').slice(0,2).join('.')));
  const total=todayOrders.reduce((s,o)=>s+o.total,0);
  const cash=todayOrders.reduce((s,o)=>s+(o.method==='Gotovina'?o.total:0),0);
  const card=todayOrders.reduce((s,o)=>s+(o.method==='Kartica'?o.total:0),0);
  alert(`DNEVNI ZAKLJUČAK\n${'─'.repeat(25)}\nDatum: ${today}\nRačuna: ${todayOrders.length}\n${'─'.repeat(25)}\nGotovina: ${cash.toFixed(2)} €\nKartica: ${card.toFixed(2)} €\n${'─'.repeat(25)}\nUKUPNO: ${total.toFixed(2)} €`);
}

init();