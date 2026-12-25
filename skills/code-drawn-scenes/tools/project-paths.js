/* The one rule for start.js and look.js: they work inside the project folder, which is the folder you run them from. Links are followed before
   the test, and a link that leads nowhere is refused. */
'use strict';
const fs = require('fs'), path = require('path');

/* is p the folder root, or inside it? A folder whose name starts with two dots (..art) is inside. */
function within(root, p) {
  const rel = path.relative(root, p);
  return rel !== '..' && !rel.startsWith('..' + path.sep) && !path.isAbsolute(rel);
}
/* lstat, or null when there is nothing at all (a dangling link is something) */
function entry(p) {
  try { return fs.lstatSync(p); } catch (e) { if (e.code === 'ENOENT' || e.code === 'ENOTDIR') return null; throw e; }
}
/* where p really is, or would be once made: the nearest existing part with its links followed, then the rest. Throws on a link that leads nowhere. */
function realTarget(p) {
  let head = path.resolve(p);
  const rest = [];
  while (!entry(head)) { rest.unshift(path.basename(head)); head = path.dirname(head); }
  let real;
  try { real = fs.realpathSync(head); } catch (_) { throw new Error('a link that leads nowhere: ' + head); }
  return path.join(real, ...rest);
}
/* quoted for a POSIX shell, so a printed command can be copied */
const quote = (s) => "'" + String(s).replace(/'/g, "'\\''") + "'";
module.exports = { within, entry, realTarget, quote };
