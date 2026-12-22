/* Bella Lunta Krk — runtime configuration.
   Set the endpoints once the Heart Photo Portal backend / Bella Lunta Grok auto-poster is deployed.
   Leave empty ("") to keep submissions in the browser queue (localStorage + IndexedDB) for pickup. */
window.BL_CONFIG = {
  // POST multipart/form-data: photo1, photo2, preview, platform, handle, note, consent, guardian, caption, hashtags, id, submitted_at
  // Compatible with heart-portal-bot/heart_poster.py "serve" mode: POST /upload (multipart photo1, photo2, handle, platform, consent).
  // Use the full public URL, e.g. "https://bellaluntakrk.com/heart-api/upload", once the poster server is deployed behind the site.
  heartQueueEndpoint: "",
  // POST application/json investor inquiries
  investorEndpoint: "",
  // Link to the full 100-idea Soldi deck (PDF / slides). Falls back to soldi.html#ideas.
  soldiDeckUrl: "pitch/"  // empty = keep on-page links; set to a deck PDF/slide URL when the pitch deck is published
};
