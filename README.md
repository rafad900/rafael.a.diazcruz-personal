# Personal Website

### Check it out by visiting: https://rafad900.github.io/rafael.a.diazcruz-personal/

### Article search

The Articles page ranks articles by semantic similarity using Transformers.js and the
quantized `Xenova/all-MiniLM-L6-v2` model. The first search downloads approximately
23 MB of model weights from Hugging Face; inference and article indexing run in the
visitor's browser without an API key. Model files may be cached by the browser.
Search ranks all articles, so even the least relevant results are still shown.

### Site views

The footer displays a public [Hits](https://hits.sh/) counter. It counts badge loads,
not unique visitors: refreshes and bots may be counted, while browser caching or
blocked requests may miss views. Navigating between React routes does not reload the
footer, so it does not count every page transition. The service hosts the count and
does not support resetting it. Its [privacy policy](https://hits.sh/privacy/) says
the counter does not use cookies or track IP addresses.

### QMC Lab

The QMC Lab is an educational hydrogen variational Monte Carlo example, not a
QMCPACK calculation. It uses `mcmc-ts` to generate independent Metropolis-Hastings
chains in the browser, then plays back their post-warm-up positions in Three.js.
The displayed running energy uses the trial wavefunction exp(-alpha * r) in
atomic units. Samples are correlated and no statistical uncertainty is estimated.

### Agent Debate

The debate page runs the advocate, challenger, and reviewer sequentially using
the same `HuggingFaceTB/SmolLM2-135M-Instruct` model in a browser Web Worker.
The first run downloads roughly 137 MB of model weights from Hugging Face; no API
key or model server is needed. The model is small and may produce weak, incomplete,
or inaccurate arguments. It does not browse or fact-check sources. This is a
simple prompt workflow, not a LangGraph implementation.

### Matrix Rain

The Matrix Rain page animates green characters on a responsive HTML canvas. It
starts paused when the browser requests reduced motion and includes controls for
playback, speed, density, and resetting the animation.

GitHub Pages direct links use the route allowlist in `public/404.html`; add new
standalone routes there when they are introduced. Individual blog posts currently
depend on navigation state and are not supported as direct links.

### Thanks!
