const fs = require('node:fs');
const path = require('node:path');
const {createHash} = require('node:crypto');

// The published portfolio stores these MP4s as ordered chunks in Git.
const sources = [
  ['gallardo-montali/story-01', 7, '5d595742de8df28048e3c3961c4f23a4459e9939927c90585606c8ed502a9f65'],
  ['gallardo-montali/story-03', 7, '9c1a65d84c477e3a387d2d741ca93f0b5b2a75206d77606c8274deccbb55fc33'],
  ['sin-querer-queriendo/hero', 10, 'd2b956a9a33667b20a53886faf0e080535a29020de598e721eef39c2d4afd98a'],
  ['robertino-2027-teaser-10s', 5, 'cc4cb28e609149b5fb13917a4186a9edf0b6ffc6db50d869fad80f03f6279320']
];

module.exports = function videos(out) {
  for (const [name, count, checksum] of sources) {
    const bytes = Buffer.concat(Array.from({length:count}, (_, index) =>
      fs.readFileSync(path.join('media-source', name + '.' + String(index).padStart(2,'0') + '.part'))));
    if (createHash('sha256').update(bytes).digest('hex') !== checksum) throw Error('Corrupt video: ' + name);
    const file = path.join(out, 'assets/videos', name + '.mp4');
    fs.mkdirSync(path.dirname(file), {recursive:true});
    fs.writeFileSync(file, bytes);
  }
};
