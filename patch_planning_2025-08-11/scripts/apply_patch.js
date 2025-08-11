// Cross-platform patch applier: copies files and injects CSP & .gitignore lines.
const fs = require('fs');
const path = require('path');

const ROOT = process.cwd();
const SRC = path.join(__dirname, '..', 'files');

function ensureDir(p) {
  fs.mkdirSync(p, { recursive: true });
}

function copyRecursive(srcRel) {
  const src = path.join(SRC, srcRel);
  const dst = path.join(ROOT, srcRel);
  const stat = fs.statSync(src);
  if (stat.isDirectory()) {
    ensureDir(dst);
    for (const name of fs.readdirSync(src)) {
      copyRecursive(path.join(srcRel, name));
    }
  } else {
    ensureDir(path.dirname(dst));
    fs.copyFileSync(src, dst);
    console.log('Wrote', srcRel);
  }
}

function injectGitignore() {
  const target = path.join(ROOT, '.gitignore');
  const lines = ['.env', '*.log', 'coverage/'];
  let content = '';
  if (fs.existsSync(target)) content = fs.readFileSync(target, 'utf8');
  let changed = false;
  for (const l of lines) {
    if (!content.includes(l)) {
      content += (content.endsWith('\n') ? '' : '\n') + l + '\n';
      changed = true;
    }
  }
  if (changed || !fs.existsSync(target)) {
    fs.writeFileSync(target, content || lines.join('\n') + '\n', 'utf8');
    console.log('Updated .gitignore');
  }
}

function injectCSP(htmlPath) {
  const full = path.join(ROOT, htmlPath);
  if (!fs.existsSync(full)) return;
  let html = fs.readFileSync(full, 'utf8');
  const meta = `<meta http-equiv="Content-Security-Policy"
        content="default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self'; script-src 'self'; connect-src 'self' http://localhost:3000">`;
  const has = html.includes('Content-Security-Policy');
  if (!has) {
    html = html.replace(/<head[^>]*>/i, (m) => m + '\n  ' + meta + '\n');
    fs.writeFileSync(full, html, 'utf8');
    console.log('Injected CSP into', htmlPath);
  }
}

function main() {
  // Copy all patch files
  copyRecursive('');

  // Ensure .gitignore lines
  injectGitignore();

  // Try CSP injection in common pages
  ['login.html', 'planning.html', 'userManagement.html'].forEach(injectCSP);

  console.log('Patch applied.');
}

main();
