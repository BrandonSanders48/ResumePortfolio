import puppeteer from "puppeteer";

export async function renderPdf(combinedHtml: string) {
  let browser;
  try {
    browser = await puppeteer.launch({
      headless: true,
      executablePath: process.env.PUPPETEER_EXECUTABLE_PATH || undefined,
      args: ["--no-sandbox", "--disable-setuid-sandbox"],
    });
    const page = await browser.newPage();
    await page.setContent(combinedHtml, { waitUntil: "domcontentloaded", timeout: 60000 });
    await page.waitForNetworkIdle({ idleTime: 500, timeout: 60000 }).catch(() => {});
    // Network going idle means the font files finished downloading, not that
    // the browser has finished swapping them in (font-display: swap can
    // still be showing the fallback font at that point) -- wait for the
    // actual font-loading promise too so the PDF never captures a
    // fallback-font frame that would look heavier/different from the preview.
    await page.evaluate(() => document.fonts.ready).catch(() => {});
    return await page.pdf({ format: "letter", printBackground: true });
  } finally {
    await browser?.close();
  }
}
