# Neurovascular visualization

Serve the repository root over HTTP so that the prototype is available at
`/brain-3d/`. From the repository root, run:

```sh
python3 -m http.server 3000 --bind 0.0.0.0
```

In another terminal, run:

```sh
cd brain-3d
npm ci
npx playwright install chromium
npm run capture
```

The runner probes for WebGL 2, using SwiftShader when hardware rendering is
unavailable. Set `CHROMIUM_PATH` to use an installed Chromium binary, `BRAIN_URL`
to change the test URL, or `CAPTURE_DIR` to keep successive iterations in
separate directories. The default destination is `visual-captures/`. In a
test environment where Chromium cannot validate the trusted development proxy,
`BRAIN_TEST_PROXY=1` relaxes certificate checks for the capture session.

Each run captures the four modes at 1440 × 900 and at the Pixel 7 CSS viewport.
Open every image and compare the brain's framing, surface highlights, fine vessel
branches and X-ray tissue overlay. Compare both pulse frames at each size to see
where the light sweep lands. The sweep is illustrative and has no clinical
meaning. After rotating the brain, try switching modes to check that the chosen
angle carries across views.

The page loads Three.js and Draco from jsDelivr and the attributed GLB from
GitHub. The local GLB picker appears if the model fails to load.
