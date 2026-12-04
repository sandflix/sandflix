# Sandflix Dedicated GPU Voice-Clone Server (Jessica Chat Only)

Ye server aapki extracted solo girl voice (`assets/audio/jessica_girl_ref.wav`) ko pre-load karke **~0.8–1.4s** mein chat replies generate karta hai.

## Deploy Steps (Modal — $30/month free credits)
1. Install & login:
   ```bash
   pip install modal
   modal token new
   ```
2. Repo root (`Ramayana/`) se deploy karein:
   ```bash
   modal deploy voice-clone-server/modal_app.py
   ```
3. Deploy hone par jo **`.modal.run`** endpoint URL milega, usko `.env` aur **Vercel Environment Variables** mein add karein:
   ```env
   VOICE_CLONE_ENDPOINT_URL=https://<your-modal-url>.modal.run
   ```
   Optional security ke liye `VOICE_CLONE_API_KEY` bhi set kar sakte hain.

> Jaise hi `VOICE_CLONE_ENDPOINT_URL` set hoga, `api/tts.js` automatically Jessica Chat mein aapki exact cloned girl voice use karne lagega (Live STS untouched rahega).
