# Asklet

A static, browser-based AI prompt and response app. No server-side AI API or API key is required.

## Files

- index.html — app structure, labels, and text
- style.css — layout, colors, and responsive design
- app.js — prompt submission, streaming display, copy, stop, and error handling
- worker.js — loads Transformers.js and the SmolLM2 model, then generates responses in a web worker

## Run locally

Open a terminal in this folder and run:

    python -m http.server 8000

Then visit http://localhost:8000/ in a modern browser. Do not open index.html directly through file://, since module workers need an HTTP origin.

The first request needs a network connection to jsDelivr and Hugging Face and downloads roughly 400 MB of model data. WebGPU is used if available; the app falls back to WebAssembly. Model quality and speed depend on the device. Generation may be slow or fail on low-memory devices.

## Host yourself for free

1. Create a public repository on GitHub.
2. Upload all files in this folder into the repository root.
3. Open Settings → Pages in the repository.
4. Select Deploy from a branch, then main and /(root), and save.
5. When Pages is ready, open the URL shown there. Future commits to the publishing branch update the app.

See https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site

Static hosting providers' free plans may have limits and terms. Each user downloads and runs the model on their own device, so AI inference does not require a paid API.

## Edit

Open any file in a text editor (for example Visual Studio Code). Modify the HTML for text and structure, CSS for styling, and JavaScript for behavior. To change the AI model or generation parameters edit worker.js. Test changes locally before publishing.

The public Asklet Site and a separately hosted copy are independent: editing this export will not automatically update the original Site.

## Dependencies

- Transformers.js 3.8.1: https://huggingface.co/docs/transformers.js/
- SmolLM2-360M-Instruct-ONNX: https://huggingface.co/onnx-community/SmolLM2-360M-Instruct-ONNX
