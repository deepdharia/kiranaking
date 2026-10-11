export const PRODUCTS = [
 {id:'wheat',name:'Wheat',hindi:'गेहूँ',label:'GEHU',price:12,cost:0,color:'#caaa67',light:'#e3ca90',dark:'#917443',type:'sack'},
 {id:'rice',name:'Rice',hindi:'चावल',label:'CHAWAL',price:18,cost:95,color:'#e9dfb6',light:'#f5ebcf',dark:'#b4a978',type:'sack'},
 {id:'sugar',name:'Sugar',hindi:'चीनी',label:'CHEENI',price:26,cost:200,color:'#d5947e',light:'#edb4a1',dark:'#aa6a55',type:'jar'},
 {id:'dal',name:'Dal',hindi:'दाल',label:'DAL',price:38,cost:420,color:'#d3ab56',light:'#efd087',dark:'#977b3d',type:'sack'},
 {id:'oil',name:'Oil',hindi:'तेल',label:'TEL',price:56,cost:750,color:'#91a26b',light:'#bdd298',dark:'#617044',type:'bottle'},
 {id:'ghee',name:'Ghee',hindi:'घी',label:'GHEE',price:80,cost:1200,color:'#d6b35b',light:'#f5d783',dark:'#9e7c32',type:'tin'}
];
export const UPGRADES = [
 {id:'speed',name:'Quick feet',detail:'Move 45% faster around your shop.',cost:100,icon:'↗'},
 {id:'capacity',name:'Bigger shelves',detail:'14 items per shelf. Fewer refill trips.',cost:180,icon:'▤'},
 {id:'cashier',name:'A helping hand',detail:'Hire Meena to collect every payment.',cost:260,icon:'☺'},
 {id:'stocker',name:'Stockroom buddy',detail:'Hire Raju to keep your shelves stocked.',cost:600,icon:'▣'}
];
export const STORAGE_KEY='kirana-king-v1';
export const MAX_QUALITY=25;
export const DAY_SECONDS=180;
export function createState(){return {version:2,cash:45,earned:0,served:0,unlocked:1,stock:[8,0,0,0,0,0],upgrades:{speed:false,capacity:false,cashier:false,stocker:false},quality:[0,0,0,0,0,0],restocked:0,mission:{index:0,baseServed:0,baseEarned:0,baseRestocked:0},autoReinvest:false,tutorial:0,sound:false,playTime:0};}
const finite=(v,max=1e15)=>Number.isFinite(v)&&v>=0?Math.min(v,max):0;
export function normalizeState(raw){const s=createState();if(!raw||![1,2].includes(raw.version))return s;for(const k of ['cash','earned','served','playTime','restocked'])if(Number.isFinite(raw[k])&&raw[k]>=0)s[k]=finite(raw[k]);s.served=Math.floor(s.served);s.restocked=Math.floor(s.restocked);s.unlocked=Math.max(1,Math.min(6,Math.floor(Number(raw.unlocked)||1)));for(const u of UPGRADES)s.upgrades[u.id]=raw.upgrades?.[u.id]===true;const cap=capacity(s);for(let i=0;i<6;i++){s.stock[i]=i<s.unlocked?Math.max(0,Math.min(cap,Math.floor(Number(raw.stock?.[i])||0))):0;s.quality[i]=i<s.unlocked?Math.min(MAX_QUALITY,Math.floor(finite(raw.quality?.[i],MAX_QUALITY))):0;}s.mission.index=Math.floor(finite(raw.mission?.index,1e6));for(const [base,key] of [['baseServed','served'],['baseEarned','earned'],['baseRestocked','restocked']])s.mission[base]=Math.min(s[key],finite(raw.mission?.[base]));s.autoReinvest=raw.autoReinvest===true&&managerAvailable(s);s.tutorial=Math.max(0,Math.min(4,Number(raw.tutorial)||0));s.sound=raw.sound===true;return s;}
export function capacity(s){return s.upgrades.capacity?14:8;}
export function unlock(s,index){const p=PRODUCTS[index];if(!p||index!==s.unlocked||s.cash<p.cost)return false;s.cash-=p.cost;s.unlocked++;s.stock[index]=capacity(s);return true;}
export function buyUpgrade(s,id){const u=UPGRADES.find(v=>v.id===id);if(!u||s.upgrades[id]||s.cash<u.cost)return false;s.cash-=u.cost;s.upgrades[id]=true;return true;}
export function qualityCost(s,index){if(!Number.isInteger(index)||index<0||index>=s.unlocked||s.quality[index]>=MAX_QUALITY)return null;return Math.ceil((90+index*45)*Math.pow(1.24,s.quality[index])/5)*5;}
export function baseSalePrice(s,index,level=s.quality[index]||0){return Math.round(PRODUCTS[index].price*(1+.15*level));}
export function dayInfo(s){const day=Math.floor(s.playTime/DAY_SECONDS)+1,festival=day%4===0;return {day,festival,multiplier:festival?1.25:1,name:festival?'Festival bazaar':'Neighbourhood market',remaining:DAY_SECONDS-s.playTime%DAY_SECONDS};}
export function salePrice(s,index){return Math.round(baseSalePrice(s,index)*dayInfo(s).multiplier);}
export function buyQuality(s,index){const cost=qualityCost(s,index);if(cost===null||s.cash<cost)return false;s.cash-=cost;s.quality[index]++;return true;}
export function takeStock(s,index,requested=1){if(!Number.isInteger(index)||index<0||index>=s.unlocked||!Number.isInteger(requested)||requested<1)return 0;const n=Math.min(s.stock[index],requested);s.stock[index]-=n;return n;}
export function restock(s,index,amount=capacity(s)){if(!Number.isInteger(index)||index<0||index>=s.unlocked||!Number.isFinite(amount))return 0;const n=Math.max(0,Math.min(capacity(s)-s.stock[index],Math.floor(amount)));s.stock[index]+=n;s.restocked+=n;return n;}
export function checkout(s,index,quantity){if(!Number.isInteger(index)||index<0||index>=s.unlocked||!Number.isInteger(quantity)||quantity<1||quantity>3)return 0;const amount=salePrice(s,index)*quantity;s.cash+=amount;s.earned+=amount;s.served++;return amount;}
export function restoreReservedStock(s,customers){const total=s.restocked;for(const c of customers)if(c.qty&&!c.paid)restock(s,c.product,c.qty);s.restocked=total;return s;}
export function currentMission(s){const index=s.mission.index,tier=Math.floor(index/3),kind=['served','earned','restocked'][index%3],target=kind==='served'?6+tier*4:kind==='earned'?Math.round(180*Math.pow(1+tier,1.25)/10)*10:16+tier*8,base=s.mission[{served:'baseServed',earned:'baseEarned',restocked:'baseRestocked'}[kind]],progress=Math.max(0,s[kind]-base),reward=Math.round((70+tier*35)*(kind==='earned'?1.4:1)/5)*5;return {index,kind,target,progress:Math.min(target,progress),reward,ready:progress>=target,title:kind==='served'?`Serve ${target} happy customers`:kind==='earned'?`Earn ₹${target.toLocaleString('en-IN')} from sales`:`Refill ${target} shelf items`,detail:kind==='served'?'Every familiar face makes your shop stronger.':kind==='earned'?'Good quality and busy days go a long way.':'Fresh supplies keep the neighbourhood coming back.'};}
export function claimMission(s){const mission=currentMission(s);if(!mission.ready)return 0;s.cash+=mission.reward;s.mission.index++;s.mission.baseServed=s.served;s.mission.baseEarned=s.earned;s.mission.baseRestocked=s.restocked;return mission.reward;}
export function managerAvailable(s){return s.upgrades.cashier&&s.upgrades.stocker;}
export function setAutoReinvest(s,enabled){s.autoReinvest=Boolean(enabled)&&managerAvailable(s);return s.autoReinvest;}
export function nextAutoPurchase(s){if(s.unlocked<6){const i=s.unlocked;return {type:'product',index:i,name:`Unlock ${PRODUCTS[i].name}`,cost:PRODUCTS[i].cost};}const tool=UPGRADES.filter(u=>!s.upgrades[u.id]).sort((a,b)=>a.cost-b.cost)[0];if(tool)return {type:'upgrade',id:tool.id,name:tool.name,cost:tool.cost};let target=null;for(let i=0;i<s.unlocked;i++){const cost=qualityCost(s,i);if(cost!==null&&(!target||cost<target.cost))target={type:'quality',index:i,name:`${PRODUCTS[i].name} quality ${s.quality[i]+1}`,cost};}return target;}
export function autoProgress(s){if(!s.autoReinvest||!managerAvailable(s))return {reward:0,purchase:null};const reward=claimMission(s),target=nextAutoPurchase(s);let bought=false;if(target&&s.cash>=target.cost)bought=target.type==='product'?unlock(s,target.index):target.type==='upgrade'?buyUpgrade(s,target.id):buyQuality(s,target.index);return {reward,purchase:bought?target:null};}
export function shopRank(s){const quality=s.quality.reduce((a,b)=>a+b,0);return quality>=150?'Kirana legend':quality>=100?'The neighbourhood icon':quality>=50?'Master merchant':quality>=20?'Premium kirana':s.unlocked===6?'Kirana King':['A little dream','A local favourite','Business is blooming','The bustling bazaar','Everybody knows your name'][s.unlocked-1];}
