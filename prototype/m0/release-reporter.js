'use strict';
// Node's test runner may count an empty test file as one successful test.
// A file with registered tests also produces its own per-file summary.
const path = require('node:path');
module.exports = async function* reports(events) {
  for await (const {type,data} of events) {
    if (type==='test:summary' && data.file)
      yield JSON.stringify([path.basename(data.file),data.counts])+'\n';
  }
};
