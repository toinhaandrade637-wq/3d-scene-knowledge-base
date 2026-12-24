'use strict';
// V77-specific replay. Check the local scene files before loading project code.
const fs = require('node:fs');
const {createHash} = require('node:crypto');
const manifest = require('../../cases/lihua-v77/evidence/checksums.json');
for (const [file, digest] of Object.entries(manifest.inputs)) {
  if (file.startsWith('stills/')) continue;
  if (!fs.existsSync(file) ||
      createHash('sha256').update(fs.readFileSync(file)).digest('hex') !== digest) {
    throw new Error('Run from an unchanged V77 scene checkout. Mismatch in ' + file);
  }
}
