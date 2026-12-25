// Run with node build.cjs [output.html]. No bundler or network required.
const fs = require('node:fs');
const path = require('node:path');
const read = name => fs.readFileSync(path.join(__dirname, name), 'utf8');
const asset = (name, mime) => 'data:' + mime + ';base64,' +
  fs.readFileSync(path.join(__dirname, name)).toString('base64');
let html = read('index.html')
  .replace('art/icon.svg', asset('art/icon.svg', 'image/svg+xml'))
  .replace('<link rel="stylesheet" href="style.css">', () => '<style>\n' +
    read('style.css').replace('art/Fredoka.ttf', asset('art/Fredoka.ttf', 'font/ttf'))
      .replace(/art\/\w+\.webp/g, name => asset(name,'image/webp')) + '\n</style>')
  .replace(/<script src="([\w.-]+)"><\/script>/g,
    (_, name) => '<script>\n' + read(name) + '\n</script>')
  .replace('art/hugger.webp', asset('art/hugger.webp','image/webp'))
  .replace('</html>', '<!-- Fredoka font license\n' + read('art/OFL.txt') + '\n-->\n</html>');
if (/(?:href|src)="(?!data:)|url\(art\//.test(html)) throw new Error('Unbundled assets');
fs.writeFileSync(process.argv[2] || 'Hugger.html', html);
