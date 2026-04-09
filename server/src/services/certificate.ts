import puppeteer from 'puppeteer-core';
import chromium from '@sparticuz/chromium';

export interface CertificateData {
  username: string;
  achievementName: string;
  achievementEmoji: string;
  date: string;
  subtitle: string;
}

function buildCertificateHTML(data: CertificateData): string {
  return `<!DOCTYPE html>
<html>
<head>
<meta charset="UTF-8"/>
<style>
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body {
    width: 900px; height: 636px;
    background: #0d0d0f;
    font-family: 'Segoe UI', Arial, sans-serif;
    overflow: hidden;
    position: relative;
  }

  /* Gradient orbs */
  .orb1 { position:absolute; width:400px; height:400px; border-radius:50%;
    background: radial-gradient(circle, rgba(124,58,237,0.25) 0%, transparent 70%);
    top:-100px; left:-100px; }
  .orb2 { position:absolute; width:350px; height:350px; border-radius:50%;
    background: radial-gradient(circle, rgba(201,184,0,0.15) 0%, transparent 70%);
    bottom:-80px; right:-80px; }
  .orb3 { position:absolute; width:250px; height:250px; border-radius:50%;
    background: radial-gradient(circle, rgba(37,99,235,0.12) 0%, transparent 70%);
    top:50%; right:100px; transform:translateY(-50%); }

  /* Border frame */
  .frame {
    position: absolute; inset: 20px;
    border: 1.5px solid rgba(201,184,0,0.3);
    border-radius: 20px;
    pointer-events: none;
  }
  .frame-inner {
    position: absolute; inset: 26px;
    border: 1px solid rgba(255,255,255,0.06);
    border-radius: 16px;
    pointer-events: none;
  }

  /* Content */
  .content {
    position: relative; z-index: 10;
    height: 100%;
    display: flex; flex-direction: column;
    align-items: center; justify-content: center;
    padding: 40px 60px; gap: 16px;
    text-align: center;
  }

  .logo { font-size: 14px; font-weight: 800; color: rgba(201,184,0,0.7);
    letter-spacing: 3px; text-transform: uppercase; margin-bottom: 4px; }

  .cert-label { font-size: 11px; font-weight: 600; color: rgba(255,255,255,0.35);
    letter-spacing: 4px; text-transform: uppercase; }

  .achievement-emoji { font-size: 64px; line-height: 1; margin: 4px 0; }

  .achievement-name {
    font-size: 32px; font-weight: 900; color: #f0dc00;
    text-shadow: 0 0 40px rgba(201,184,0,0.5);
    letter-spacing: -0.5px; line-height: 1.1;
  }

  .subtitle { font-size: 14px; color: rgba(255,255,255,0.5); font-weight: 500; }

  .divider {
    width: 120px; height: 1px;
    background: linear-gradient(90deg, transparent, rgba(201,184,0,0.4), transparent);
    margin: 4px 0;
  }

  .awarded-to { font-size: 12px; color: rgba(255,255,255,0.4);
    letter-spacing: 2px; text-transform: uppercase; }

  .username {
    font-size: 42px; font-weight: 900; color: #ffffff;
    text-shadow: 0 0 30px rgba(255,255,255,0.2);
    letter-spacing: -1px;
  }

  .date-row {
    display: flex; align-items: center; gap: 20px; margin-top: 8px;
  }
  .date-box {
    background: rgba(255,255,255,0.04);
    border: 1px solid rgba(255,255,255,0.08);
    border-radius: 8px; padding: 6px 16px;
    font-size: 12px; color: rgba(255,255,255,0.5); font-weight: 600;
  }
  .seal {
    width: 52px; height: 52px; border-radius: 50%;
    background: rgba(201,184,0,0.12);
    border: 1.5px solid rgba(201,184,0,0.4);
    display: flex; align-items: center; justify-content: center;
    font-size: 22px;
  }
</style>
</head>
<body>
  <div class="orb1"></div>
  <div class="orb2"></div>
  <div class="orb3"></div>
  <div class="frame"></div>
  <div class="frame-inner"></div>

  <div class="content">
    <div class="logo">⚖️ LexKids</div>
    <div class="cert-label">Certificate of Achievement</div>

    <div class="achievement-emoji">${data.achievementEmoji}</div>
    <div class="achievement-name">${data.achievementName}</div>
    <div class="subtitle">${data.subtitle}</div>

    <div class="divider"></div>

    <div class="awarded-to">Awarded to</div>
    <div class="username">${data.username}</div>

    <div class="date-row">
      <div class="date-box">📅 ${data.date}</div>
      <div class="seal">🏆</div>
      <div class="date-box">lexkids.app</div>
    </div>
  </div>
</body>
</html>`;
}

export async function generateCertificatePNG(data: CertificateData): Promise<Buffer> {
  let executablePath: string;

  // Use system Chrome on Windows (confirmed installed)
  const WINDOWS_CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
  if (require('fs').existsSync(WINDOWS_CHROME)) {
    executablePath = WINDOWS_CHROME;
  } else {
    try {
      executablePath = await chromium.executablePath();
    } catch {
      const paths = [
        '/usr/bin/google-chrome',
        '/usr/bin/chromium-browser',
        '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
      ];
      executablePath = paths.find((p) => require('fs').existsSync(p)) ?? paths[0];
    }
  }

  const browser = await puppeteer.launch({
    executablePath,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage'],
    headless: true,
  });

  try {
    const page = await browser.newPage();
    await page.setViewport({ width: 900, height: 636, deviceScaleFactor: 2 });
    await page.setContent(buildCertificateHTML(data), { waitUntil: 'networkidle0' });
    const screenshot = await page.screenshot({ type: 'png', fullPage: false });
    return Buffer.from(screenshot);
  } finally {
    await browser.close();
  }
}
