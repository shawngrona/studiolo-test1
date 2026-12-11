StudioLo in the browser (LUNA wasm engine)
==========================================

StudioLo is a LUNA Add On. This folder runs it in a web browser on the LUNA
engine compiled to WebAssembly, with no LUNA install needed.

The engine is not included. The pages load wasm engine 1_0_0_12 from
/apps/luna/wasm/1_0_0_12/ on the server that hosts them, so this folder runs only when it
is hosted on the same origin as the engine remote:

    https://universe-sites.stage.uaudio.com

(https://universe-sites.stage.uaudio.com/apps/luna/wasm/1_0_0_12/ must stay there.) Opening it from disk or serving it on any
other host does not work. To try the Add On on your own computer, eject it
again without --link-engine, which includes the engine and a local server.

Hosting it
- Upload the whole folder, for example to https://universe-sites.stage.uaudio.com/sites/<site id>/.
- The server must send the cross-origin isolation headers the engine needs
  (Cross-Origin-Opener-Policy: same-origin and
  Cross-Origin-Embedder-Policy: require-corp) with every page.
- Send these files with Cache-Control: no-cache, so a browser never runs a
  stale copy after an update.

Using it
- Click anywhere on the page once: browsers keep audio off until you do.
- The engine starts with no session. Create or open one in the Add On.
- Recording asks to use the microphone when a track is armed; allow it.
