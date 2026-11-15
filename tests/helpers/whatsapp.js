export async function stubWhatsApp(page) {
  await page.addInitScript(() => {
    window.__opened = [];
    window.open = (url) => {
      window.__opened.push(String(url));
      return null;
    };
  });
}

export async function openedWhatsAppLinks(page) {
  return page.evaluate(() => window.__opened);
}

export function whatsappMessage(url) {
  return decodeURIComponent(url.split('text=')[1]);
}
