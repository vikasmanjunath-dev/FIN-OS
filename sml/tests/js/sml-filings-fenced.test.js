// Outside companies write filings: the search tool hands them to the model only inside the data fence.
const assert = require('assert'), fs = require('fs'), path = require('path');
const src = fs.readFileSync(path.join(__dirname, '..', '..', '..', 'js', 'arya-sidebar-panel.js'), 'utf8');
assert.ok(/return fenceData\(chunks\.map\(\(c, i\) =>\s*`\$\{i\+1\}\. \$\{c\.doc_title\}/.test(src), 'filings are not fenced');
assert.ok(/8000\) \+ DATA_RULE \+/.test(src), 'the rule travels with the fenced filings');
console.log('ok: filings fenced');
