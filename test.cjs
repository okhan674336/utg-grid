const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const code = fs.readFileSync('index.html','utf8').split('<script>')[1].split('</script>')[0];
let file;
class Element {
  constructor(){this.children=[]}
  append(child){this.children.push(child)}
  replaceChildren(){this.children=[]}
  insertRow(){const r=new Element();this.append(r);return r}
  createTHead(){return this.insertRow()}
  createTBody(){return this.insertRow()}
  click(){this.onclick?.()}
}
const els = {};
const get = id => els[id] ??= new Element();
const ctx = {document:{getElementById:get,createElement:()=>new Element(),addEventListener(){}},
  URL:{createObjectURL(f){file=f}}, Blob, setTimeout(){},confirm:()=>true};
get('cols').value=8;get('rows').value=13;get('data').value='';
vm.runInNewContext(code,ctx);
assert.equal(get('save').disabled,true);
get('demo').click();
assert.equal(get('count').textContent,'11 / 12');
assert.equal(get('low').textContent,4.8);
get('save').click();
file.text().then(text=>assert.equal(text,'Row,C1,C2,C3,C4\r\nR1,5.0,5.2,4.9,5.1\r\nR2,4.8,5.0,,5.2\r\nR3,5.1,4.9,5.2,5.0'));
const grid=ctx.makeGrid('4.990\t\t5.2\r\n0,5.00,\n',3,2);
assert.equal(grid.count,4);
assert.equal(grid.min,0);
assert.equal(grid.data[1].join(','),'R1,4.990,,5.2');
assert.equal(grid.data[2].join(','),'R2,0,5.00,');
assert.throws(()=>ctx.makeGrid('1 2 3',2,1),/Too many/);
assert.throws(()=>ctx.makeGrid('1\n\n2',2,4),/empty line/);
assert.throws(()=>ctx.makeGrid('5',1.5,2),/columns/);
for(const raw of ['-4','NaN','=1+1','7mm','4.2.3','1e6']){
  get('data').value=raw;
  ctx.render();
  assert.equal(get('status').className,'error');
  assert.equal(get('save').disabled,true);
  assert.equal(get('save').onclick,null);
}
