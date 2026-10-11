import assert from 'node:assert/strict';
import * as G from '../dist/logic.mjs';
const s=G.createState();
assert.equal(G.unlock(s,1),false,'Cannot buy beyond cash');
assert.equal(G.unlock(s,2),false,'Unlock order enforced');
for(let i=0;i<650;i++){
 const product=i%s.unlocked;
 if(!s.stock[product])G.restock(s,product);
 const count=G.takeStock(s,product,1);
 assert.equal(count,1);
 assert.ok(G.checkout(s,product,count)>0);
 G.unlock(s,s.unlocked);
 for(const u of G.UPGRADES)G.buyUpgrade(s,u.id);
 assert.ok(s.cash>=0);
 assert.ok(s.stock.every(x=>x>=0&&x<=G.capacity(s)));
}
assert.equal(s.unlocked,6,'All products attainable through ordinary sales');
assert.ok(Object.values(s.upgrades).every(Boolean),'All upgrades attainable');
assert.deepEqual(G.normalizeState(JSON.parse(JSON.stringify(s))),s,'Save reload preserves progression');
const damaged=G.normalizeState({version:1,cash:-50,unlocked:99,stock:[-1,999,'oops'],upgrades:null});
assert.ok(damaged.cash>=0&&damaged.unlocked===6&&damaged.stock.every(x=>x>=0&&x<=8));
const recovered=G.createState(); G.takeStock(recovered,0,3);G.restoreReservedStock(recovered,[{product:0,qty:3,paid:false}]);assert.equal(recovered.stock[0],8);
console.log('PASS: normal-play progression, affordability, stock bounds, all unlocks/upgrades, save reload, corrupt save recovery, interrupted customer stock restoration.');
