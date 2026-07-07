const fs = require('fs');
const path = require('path');
const dir = 'c:/Users/arnel/Downloads/h/donate (1)/donate';
const files = fs.readdirSync(dir).filter(f => f.endsWith('.html'));
const faviconLink = '  <link rel="icon" href="assets/images/donatehublogo.png">';
const newLogoHTML = '<img src="assets/images/donatehublogo.png" alt="DonateHub Logo" class="logo-mark" style="width: 40px; height: 40px; object-fit: contain; background: transparent; color: transparent; border-radius: 8px;">';
const authLogoHTML = '<div style="text-align: center; margin-bottom: 24px;"><img src="assets/images/donatehublogo.png" alt="DonateHub Logo" style="width: 64px; height: 64px; object-fit: contain; border-radius: 12px;"></div>';
let count = 0;
for (const file of files) {
  const fp = path.join(dir, file);
  let c = fs.readFileSync(fp, 'utf8');
  let ch = false;
  if (!c.includes('rel="icon"') && c.includes('</head>')) {
    c = c.replace('</head>', faviconLink + '\n</head>');
    ch = true;
  }
  if (c.includes('<div class="logo-mark">$</div>')) {
    c = c.replace(/<div class="logo-mark">\$<\/div>/g, newLogoHTML);
    ch = true;
  }
  if (c.includes('<div class="logo-mark">DH</div>')) {
    c = c.replace(/<div class="logo-mark">DH<\/div>/g, newLogoHTML);
    ch = true;
  }
  if (c.includes('class="auth-card">') && !c.includes('width: 64px')) {
    c = c.replace('class="auth-card">', 'class="auth-card">\n      ' + authLogoHTML);
    ch = true;
  }
  if (ch) {
    fs.writeFileSync(fp, c);
    count++;
  }
}
console.log('Updated ' + count + ' files.');
