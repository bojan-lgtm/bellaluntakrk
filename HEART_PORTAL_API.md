# Heart Photo Portal — submission queue contract

heart-portal.html collects:
- photo1: visitor's social media (profile screenshot / QR / handle card)
- photo2: visitor inside the Lunta Heart
- platform, handle (optional), note (optional), consent (required), guardian (optional)
- preview: branded 1080x1350 "I love Krk Lunta" composite (JPEG)

Flow:
1. Every submission is stored in the browser (IndexedDB "bella-lunta-heart-queue" / store "submissions", plus an index in localStorage "bl-heart-queue").
2. If window.BL_CONFIG.heartQueueEndpoint in assets/js/config.js is set, the portal POSTs multipart/form-data with fields
   photo1, photo2, preview, id, submitted_at, platform, handle, note, consent, guardian, lang, caption, hashtags, post_text, actions_requested, source, status.
3. This matches ../heart-portal-bot/heart_poster.py "serve" mode: POST /upload (multipart: photo1, photo2[, handle, platform, consent]); extra fields are ignored.
   The poster server allows origins https://bellaluntakrk.com and https://www.bellaluntakrk.com, so in production proxy it under the site
   (e.g. /heart-api/upload) rather than exposing port 8787. If the poster requires X-Upload-Token, do not put that secret in browser JS; add it at the proxy.

Caption built by the portal: I love Krk "Lunta" + @handle + note + #ILoveKrk #Lunta #BellaLunta #BellaLuntaCafeBar #KrkIsland #GradKrk #VisitKrk #Croatia.
Staff helper in the browser console: await BLHeartQueue.list().
