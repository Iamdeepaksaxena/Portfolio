/* Where the chatbot backend lives.
   - ''  (empty)  -> same origin, i.e. you run `python backend/server.py` and open http://localhost:8010
   - 'https://your-backend.example.com' -> when the site is hosted statically (e.g. GitHub Pages)
     and the backend is deployed elsewhere. Set ALLOWED_ORIGINS on the backend to your site's origin. */
window.CHAT_API_BASE = '';

/* Contact form. By default it posts to the FormSubmit relay, which emails deepakkumar.blyy@gmail.com (no backend needed).
   Leave this empty to use that. To use your own endpoint instead (the backend's /api/contact, Formspree, Web3Forms) put its URL here. */
window.CONTACT_FORM_URL = '';
