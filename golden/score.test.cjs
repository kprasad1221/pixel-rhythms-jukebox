const assert = require('node:assert/strict');
const {active, ahead, picture, cues, keys, duration} = require('./score.js');
const base = [0,0,0,0,0];
assert.equal(duration * 24,2240);
assert.equal(new Set(keys.join('')).size,15);
assert.equal(cues.length,5);
let end = 0;
for(const [i,c] of cues.entries()){
  assert.ok(c.start>=end && c.end>c.start && c.end<=duration);
  assert.equal(active(c.start),i);
  assert.equal(active(c.end-1/24),i);
  assert.notEqual(active(c.end),i);
  assert.equal(c.takes.length,3);
  assert.equal(c.takes[0][1],4);
  end=c.end;
}
assert.equal(ahead(44.99),3);
assert.equal(active(45),3);
assert.equal(picture(45,[0,0,0,1,0]),5);
assert.equal(picture(45,[0,0,0,2,0]),3);
assert.equal(active(1280/24),-1);
assert.equal(active(60),4);
for(let n=0;n<243;n++){
  const path=base.map((_,i)=>Math.floor(n/(3**i))%3);
  for(let frame=0;frame<2240;frame++){
    const t=frame/24, col=active(t), take=picture(t,path);
    assert.equal(picture(t,base),4);
    assert.ok([3,4,5,'light'].includes(take));
    if((frame>=1280&&frame<1440)||frame>=2080)assert.equal(take,4);
    else assert.equal(take,cues[col].takes[path[col]][1]);
  }
}
console.log('All 243 paths checked across 2,240 frames, including the pool and coda.');
