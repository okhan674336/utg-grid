const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const html = fs.readFileSync('index.html','utf8');
const code = html.split('<script>')[1].split('</script>')[0];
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

const test = require('node:test');

test('printing a tall preview releases both scroll limits and keeps the last row', () => {
  const print = html.match(/@media\s+print\s*\{[\s\S]*?#preview\s*\{([^}]*)\}/);
  assert.ok(print, 'expected a print override for #preview');
  assert.match(print[1], /max-height\s*:\s*none/);
  assert.match(print[1], /overflow\s*:\s*visible/);

  get('cols').value = 8;
  get('rows').value = 40;
  get('order').value = 'rows';
  get('data').value = Array.from({length:320}, (_, i) => (i + 1) + '.00').join(' ');
  ctx.render();
  const rows = get('preview').children[0].children[1].children;
  assert.equal(rows.length, 40);
  assert.equal(rows[39].children[0].textContent, 'R40');
  assert.equal(rows[39].children[8].textContent, '320.00');
});

for (const [order, expected] of Object.entries({
  rows: ['1,,3', '4,5,6'],
  columns: ['1,3,5', ',4,6'],
  snakeRows: ['1,,3', '6,5,4'],
  snakeColumns: ['1,4,5', ',3,6']
})) {
  test(order + ' preserves the blank and exports the preview', async () => {
    get('order').value = order;
    get('cols').value = 3;
    get('rows').value = 2;
    get('data').value = '1 - 3 4 5 6';
    ctx.render();
    const preview = get('preview').children[0].children[1].children;
    const visible = preview.map(row => row.children.slice(1)
      .map(cell => cell.textContent === '·' ? '' : cell.textContent).join(','));
    assert.deepEqual(visible, expected);
    assert.equal(get('count').textContent, '5 / 6');
    assert.equal(get('data').value, '1 - 3 4 5 6');
    get('save').click();
    assert.equal(await file.text(), 'Row,C1,C2,C3\r\nR1,' + expected[0] + '\r\nR2,' + expected[1]);
  });
}

test('a partial return pass starts at the far side', () => {
  const grid = ctx.makeGrid('1 2 3 4', 3, 2, 'snakeRows');
  assert.equal(grid.data[2].join(','), 'R2,,,4');
  assert.throws(() => ctx.makeGrid('1', 1, 1, 'unknown'), /scan order/);
});

for (const raw of ['5,2 4,9', '5,2', '5,2\t4,9', '5.0 5,20 4.9', '5.0\n12,75']) {
  test('unclear decimal comma blocks the export: ' + JSON.stringify(raw), () => {
    get('order').value = 'rows';
    get('cols').value = 4;
    get('rows').value = 3;
    get('data').value = raw;
    ctx.render();
    assert.equal(get('status').className, 'error');
    assert.match(get('status').textContent, /is unclear\. Write \d+\.\d+ for one reading, or \d+ \d+ for two\./);
    assert.equal(get('save').disabled, true);
    assert.equal(get('save').onclick, null);
  });
}

test('the decimal comma message comes before the grid size message', () => {
  assert.throws(() => ctx.makeGrid('5,2 4,9', 2, 1), /"5,2" is unclear/);
});

for (const [raw, expected] of [
  ['5.0,5.2,4.9', '5.0,5.2,4.9'],
  ['5, 2, 4', '5,2,4'],
  ['10,12,11', '10,12,11'],
  ['5 ,2', '5,2,'],
  ['5.00, ,4.9', '5.00,,4.9'],
  ['0,5.00,', '0,5.00,'],
  ['5,-', '5,,'],
]) {
  test('commas still separate readings: ' + raw, () => {
    assert.equal(ctx.makeGrid(raw, 3, 1).data[1].join(','), 'R1,' + expected);
  });
}
