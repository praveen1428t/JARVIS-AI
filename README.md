# J.A.R.V.I.S. — Personal AI Assistant

A beginner-friendly browser-based AI assistant starter project. It works on a phone or computer using a modern browser.

## Features

- Chat with Gemini using your own API key
- Voice input (browser speech recognition support required)
- Spoken AI replies (text-to-speech)
- Attach an image and ask questions about it
- Save recent chat history in the browser
- Responsive dark sci-fi interface

## Files

- `index.html` — app structure
- `style.css` — visual design
- `script.js` — chat, Gemini API, voice, image and local history

## Run locally

1. Download or clone this repository.
2. Open `index.html` in a modern browser.
3. Press the settings button (⚙).
4. Add your Gemini API key and save.
5. Start chatting.

For microphone features and best compatibility, use a current version of Chrome and serve the app over HTTPS (GitHub Pages does this).

## Publish with GitHub Pages

1. Open your repository on GitHub.
2. Go to **Settings → Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**.
4. Select branch `main` and folder `/ (root)`.
5. Save, then wait for GitHub Pages to publish the site.

## API key safety

This is a front-end learning project. The API key is stored in the current browser's local storage and sent to Google's Gemini API from the browser. It is **not** a secure production design: anyone who can use your browser profile may be able to access the key, and browser network tools can expose requests. Never commit your API key to GitHub, put it in `script.js`, or share it with anyone. For a public production app, move API calls to a backend server and keep the key on that server.

## Troubleshooting

- **API key missing:** Open Settings and add your key.
- **API error:** Check that the key is valid and that the selected model is available to your account.
- **Microphone not working:** Allow microphone permission and use a browser that supports Web Speech API (typically Chrome).
- **Image upload fails:** Use a common image format such as JPEG or PNG.
- **No sound:** Check device volume and browser audio permissions.

## Privacy

Chat history and the API key are stored locally in your browser. Clearing browser site data may remove them. Do not enter sensitive personal information.
