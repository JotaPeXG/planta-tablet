// Junta index.html + geom.js + vistas.js num arquivo só (planta-tablet.html): dá para copiar para o tablet e abrir no Chrome sem hospedar nada.
const fs = require('fs');
let h = fs.readFileSync('index.html', 'utf8');
const inline = (nome) => '<script>\n' + fs.readFileSync(nome, 'utf8') + '\n</script>';
h = h.replace(/<script src="logo\.js[^"]*"><\/script>/, () => inline('logo.js'))   // v1.85: abertura com a logo animada
     .replace(/<script src="geom\.js[^"]*"><\/script>/, () => inline('geom.js'))
     .replace(/<script src="three\.min.js[^"]*"><\/script>/, () => inline('three.min.js'))
     .replace(/<script src="calc\.js[^"]*"><\/script>/, () => inline('calc.js'))
     .replace(/<script src="cor\.js[^"]*"><\/script>/, () => inline('cor.js'))   // v1.93: janela de escolher cor
     .replace(/<script src="vistas\.js[^"]*"><\/script>/, () => inline('vistas.js'))
     .replace(/<script src="drive\.js[^"]*"><\/script>/, () => inline('drive.js'))
     .replace(/<script src="pdf\.js[^"]*"><\/script>/, () => inline('pdf.js'))
     .replace(/<script src="biblioteca\.js[^"]*"><\/script>/, () => inline('biblioteca.js'))   // v1.90
     .replace(/<script src="construtor\.js[^"]*"><\/script>/, () => inline('construtor.js'))   // v1.98: construtor de módulo
     .replace(/<script src="aparelho\.js[^"]*"><\/script>/, () => inline('aparelho.js'))   // v2.02: trena, voz, tela ligada
     .replace(/<script src="obra\.js[^"]*"><\/script>/, () => inline('obra.js'))   // v2.02: fotos, anotações, prumo/nível, esquadro, toque longo, versões
     .replace(/<script src="ar\.js[^"]*"><\/script>/, () => inline('ar.js'))   // v2.02: realidade aumentada
     .replace('<link rel="manifest" href="manifest.webmanifest">\n', '')
     .replace(/<link rel="icon" href="[^"]*">/, () => '<link rel="icon" href="data:image/png;base64,' + fs.readFileSync('projete-192.png').toString('base64') + '">')   // v1.75: a logo vai dentro do arquivo único
     .replace('<img src="projete-192.png"', () => '<img src="data:image/png;base64,' + fs.readFileSync('projete-192.png').toString('base64') + '"');   // v2.01: logo do botão do menu
fs.writeFileSync('planta-tablet.html', h);
console.log('planta-tablet.html', h.length, 'bytes');
