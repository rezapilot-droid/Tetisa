/* ساخت نسخه تک‌فایل مستقل: فونت‌ها، لوگو، CSS، JS و کتابخانه‌ها همه درون‌خطی
   اجرا: node build-standalone.js  →  mobayeename.html */
const fs = require('fs');
const path = require('path');

const ROOT = __dirname;
const b64 = (p, mime) => 'data:' + mime + ';base64,' + fs.readFileSync(path.join(ROOT, p)).toString('base64');

let appCss = fs.readFileSync(path.join(ROOT, 'src/css/app.css'), 'utf8');
const docCss = fs.readFileSync(path.join(ROOT, 'src/css/doc.css'), 'utf8');

// فونت‌ها → data URI
const fontDir = path.join(ROOT, 'src/fonts');
const fonts = {};
for (const f of fs.readdirSync(fontDir)) {
  if (!f.endsWith('.woff2')) continue;
  fonts[f] = b64('src/fonts/' + f, 'font/woff2');
  appCss = appCss.split("url('../fonts/" + f + "')").join("url('" + fonts[f] + "')");
}

// لوگو → data URI
const logo = b64('src/assets/logo-full.png', 'image/png');

// فونت‌ها به‌صورت داده درون‌خطی برای خروجی HTML (تا روی file:// هم کار کند)
const fontData = {};
for (const f of Object.keys(fonts)) {
  fontData[f.replace(/\.woff2$/, '')] = fonts[f];
}

const jsFiles = ['persian.js', 'icons.js', 'data.js', 'render.js', 'paginate.js', 'store.js', 'export.js', 'ui.js'];
let appJs = '';
for (const f of jsFiles) {
  let src = fs.readFileSync(path.join(ROOT, 'src/js', f), 'utf8');
  src = src.split("'src/assets/logo-full.png'").join("'" + logo + "'");
  appJs += '\n/* ===== ' + f + ' ===== */\n' + src + '\n';
}

// تزریق داده فونت‌ها و CSS سند به‌عنوان متغیرهای سراسری،
// تا خروجی HTML/PDF حتی روی file:// (بدون دسترسی شبکه) هم فونت و استایل داشته باشد
appJs = 'window.__FONT_DATA__ = ' + JSON.stringify(fontData) + ';\n' +
        'window.__DOC_CSS__ = ' + JSON.stringify(docCss) + ';\n' + appJs;

let vendorJs = '';
for (const v of ['docx.umd.js', 'html2canvas.min.js', 'jspdf.umd.min.js']) {
  vendorJs += '\n/* ===== ' + v + ' ===== */\n' + fs.readFileSync(path.join(ROOT, 'src/vendor', v), 'utf8') + '\n';
}

const html = `<!DOCTYPE html>
<html lang="fa" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>مبایعه‌نامه‌نویس حرفه‌ای | استودیوی تنظیم قرارداد</title>
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='8' fill='%230f766e'/%3E%3Ctext x='16' y='22' font-size='17' text-anchor='middle' fill='%23f8fafc' font-family='Tahoma'%3E%D9%85%3C/text%3E%3C/svg%3E">
<style>
${appCss}
</style>
<style>
${docCss}
</style>
</head>
<body>
<div id="app"></div>
<script>
${vendorJs}
</script>
<script>
${appJs}
</script>
<script>
window.addEventListener('DOMContentLoaded', function () {
  try { App.init(); }
  catch (err) {
    console.error(err);
    document.getElementById('app').innerHTML =
      '<div style="padding:40px;font-family:Tahoma;direction:rtl;text-align:center">' +
      '<h2>خطا در بارگذاری برنامه</h2><pre style="text-align:left;direction:ltr;background:#fff;padding:14px;border-radius:8px;overflow:auto;max-width:900px;margin:auto">' +
      String(err && err.stack || err).replace(/</g, '&lt;') + '</pre></div>';
  }
});
</script>
</body>
</html>
`;

fs.writeFileSync(path.join(ROOT, 'mobayeename.html'), html, 'utf8');
console.log('mobayeename.html  ' + (fs.statSync(path.join(ROOT, 'mobayeename.html')).size / 1024).toFixed(1) + ' KB');
