# Active Media Queries

Finds a list of all active media queries supported by your browser. Will show you exactly what matches, plus it will respond to changes.

[See it live! 🚀](https://fidian.github.io/active-media-queries/)

## What's detected

* [Media Type](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media#media_types) - The output device type.
* [any-hover](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/any-hover) - Can the user hover over elements? This can match multiple queries.
* [any-pointer](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/any-pointer) - Is there a pointing device? How accurate is it? This can match multiple queries.
* [aspect-ratio](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/aspect-ratio) - The width-to-height aspect ratio of the viewport. This is converted to a decimal number, e.g. 16/9 becomes 1.77778.
* [color](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/color) - Number of bits of color per color component.
* [color-gamut](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/color-gamut) - Color range supported for output.
* [color-index](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/color-index) - Number of indexed colors for display.
* [device-aspect-ratio](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/device-aspect-ratio) - DEPRECATED - Width-to-height aspect ratio of output.
* [device-height](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/device-height) - DEPRECATED - Output device height.
* [device-posture](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/device-posture) - If viewport is flat or folded.
* [device-width](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/device-width) - DEPRECATED - Output device width.
* [display-mode](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/display-mode) - How the application is being displayed.
* [dynamic-range](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/dynamic-range) - The combination of brightness, contrast ratio, and color depth.
* [forced-colors](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/forced-colors) - Does the user agent restrict colors?
* [grid](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/grid) - Does the device use a grid or a bitmap screen?
* [height](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/height) - Height of the viewport, including scrollbar.
* [horizontal-viewport-segments](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/horizontal-viewport-segments) - Number of viewport segments laid out side by side horizontally, such as on a foldable or dual-screen device.
* [hover](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/hover) - Can the user hover over elements?
* [inverted-colors](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/inverted-colors) - Is the user agent or OS inverting colors?
* [monochrome](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/monochrome) - Bits per pixel in the device's monochrome frame buffer.
* [orientation](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/orientation) - Viewport orientation.
* [overflow-block](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/overflow-block) - How does the device handle overflows along the block axis?
* [overflow-inline](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/overflow-inline) - Can content overflowing the inline axis be scrolled?
* [pointer](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/pointer) - Is the input a pointing device? How accurate is it?
* [prefers-color-scheme](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/prefers-color-scheme) - Does the user prefer a light or dark color scheme?
* [prefers-contrast](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/prefers-contrast) - Did the user change the amount of contrast between adjacent colors?
* [prefers-reduced-data](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/prefers-reduced-data) - Has the user requested web content that consumes less bandwidth?
* [prefers-reduced-motion](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/prefers-reduced-motion) - Does the user prefer less motion?
* [prefers-reduced-transparency](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/prefers-reduced-transparency) - Does the user want less transparency or translucent layer effects?
* [resolution](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/resolution) - Output pixel density.
* [scan](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/scan) - Is the display progressive or interlaced?
* [scripting](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/scripting) - Is JavaScript enabled?
* [shape](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/shape) - Distinguish regular and round displays.
* [update](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/update) - How frequently can the device modify the appearance of content.
* [vertical-viewport-segments](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/vertical-viewport-segments) - Number of viewport segments stacked vertically, such as on a foldable or dual-screen device.
* [video-dynamic-range](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/video-dynamic-range) - Combination of brightness, contrast ratio, and color depth supported by video.
* [width](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/width) - Width of the viewport, including scrollbar.

## How it works

The repository contains a file called `queries.json` that drives everything. Each entry is one media feature:

* `enum` features list every keyword in `values`; CSS rules show the ones that match.
* `range` features are measured by the `<range-finder>` element in `range-finder.js`, which searches with `window.matchMedia()` for the edges of the current value in each of the listed `units`, to `decimals` places.
* `mediaType` lists media types such as `print` and `screen`.

The page listens for changes, so resizing the window or changing a system setting (such as dark mode) updates it right away.

## Building

`index.html` (the page served by GitHub Pages) and this `README.md` are generated from the `*.hbs` templates. Do not edit them by hand. With Node.js 20 or newer:

```sh
npm install
npm run build   # or: make
npm test
```

Commit the regenerated files along with your change. CI rebuilds them and fails if they are out of date, then deploys the page to GitHub Pages from `master`.

## License

This project is licensed under the [MIT License](LICENSE.md).
