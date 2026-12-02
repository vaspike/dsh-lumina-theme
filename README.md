---
description: "Install Lumina theme to add mist-blue palettes, conversation media backgrounds, independent reading opacity, and local smart colors to a DSH profile."
kind: "package-bundle"
---

# dsh-lumina-theme

English | [中文](README.zh.md)

## Summary

Lumina adds a mist-blue theme, image and video backgrounds, independent reading opacity, and local smart palettes to DSH. Version 0.1.0 is an installable profile bundle with no build step. Add this directory through **Plugins → Add plugin**. Turn the theme on or off in **Settings → General → Lumina theme**; detailed options live in the dedicated **Lumina theme** settings tab, which appears while the theme is enabled. Disabling the theme restores the built-in palette and removes its media layers.

## Table of Contents

- [Use this package](#use-this-package)
- [Understand the implementation](#understand-the-implementation)
- [Model Experience](#model-experience)
- [Known Limitations and Deferred Work](#known-limitations-and-deferred-work)
- [Dev Note](#dev-note)

-----

<a id="use-this-package"></a>
## Use this package

### Configure the theme

The General Settings row contains only the theme switch. The switch applies or removes the complete theme without changing the built-in Appearance preference. All detailed controls live in the dedicated Lumina theme settings tab, registered while the theme is enabled and hidden when it is off.

The **Background** section selects an image or a video. Images and videos each ship two bundled presets served by the plugin. Both types accept an HTTP(S) URL or a local file. Video playback is muted and loops, with autoplay and manual play or pause controls; unexpected pauses resume automatically while autoplay is on, and stored video is served with HTTP Range support. Reduced-motion preferences disable autoplay but leave manual playback available.

User presets pin a named background for quick switching. After loading a local file or a URL, enter a name and save: the preset stores that media plus a snapshot of the current appearance (colors, opacity, blur, scrim, protection, autoplay, palette mode). Clicking a user preset applies its media and restores its appearance; image and video presets remain independent. User presets can be deleted, while bundled presets cannot; deleting the preset currently in use falls back to that type's bundled default. The preset row shows the first six entries and collapses the rest behind a Show all toggle.

Media renders inside Conversation content, including blank and active phases. The sidebar, Settings, and global panels retain solid surfaces. Media layers do not intercept pointer input, and existing Conversation content, composers, and overlays retain their stacking behavior.

### Adjust colors and reading opacity

Smart analysis reads a downsampled image or video frame in the browser. It recommends light or dark mode from OKLCH lightness, extracts color clusters, and applies generated palettes for both modes. The recommended scheme is applied unless the user changes it while analysis is running.

The editor exposes six base colors in each mode: page background, card surface, primary text, secondary text, accent, and border base. Use the color picker or edit a `#RRGGBB` value and press Enter or leave the field. Other surfaces derive from these values. Success, warning, error, completion, and syntax colors remain unchanged. A color-scheme row above the editor switches the active light or dark mode, shows the algorithm's recommendation, and writes the built-in Appearance preference.

**Ambient surface opacity** controls non-reading areas. **Reading surface opacity** independently controls Conversation and code backgrounds while independent reading opacity is enabled. Turning that preference off makes reading surfaces follow the ambient value. Low reading opacity shows a warning without blocking the user's choice. The active conversation header uses the palette's page ground color, opaque, with a fine frosted noise and a hue-preserving OKLCH lightness gradient (deeper at top, ground at bottom) so it reads as acrylic glass without graying in light mode while staying dimmer than the reading surface; it follows the active palette and has no separate settings.

### Persistence and recovery

The Host configuration stores the theme switch, media selection, remote URLs, opacity values, autoplay, palette mode, all twelve color values, and the saved user presets. Changes apply immediately and save through the DSH configuration form. A rejected write reports that the change is active only for the current page.

Local files are uploaded to the Host and copied into a fixed directory under the DSH data home (`lumina/media`), then referenced by a stored name, so they survive restarts. Media loading failures restore the last working background and preserve the current palette. Analysis failures keep the current palette and leave manual editing available. Retrying playback does not regenerate colors. A Clean unused media action deletes stored files that neither the current preferences nor any saved preset references.

-----

<a id="understand-the-implementation"></a>
## Understand the implementation

<details>
<summary>Implementation internals — click to expand</summary>

The Host entry declares volatile preferences through its Config schema and serves them through the DSH settings seam. The schema also declares a volatile `presets` array of named media-and-appearance snapshots. It also registers two authenticated web-server routes: a POST upload that copies user media into `lumina/media` under the DSH data home, and a prefix GET that serves stored files by validated name. The Client controller owns immutable snapshots, ordered preference writes, media analysis cancellation, and video elements. No browser preference writes use localStorage.

Color palettes apply through `ctx.theme.overrideTokens()` as light/dark pairs, preserving the built-in light, dark, and system choices. UI contributions use `settings.general.item` (the toggle row), `settings.section` and `settings.section.icon` (the dedicated tab, registered while enabled), and `conversation.hero.frame`; no application root or document body is replaced. All registrations and resources have plugin-owned disposal paths.

`tests/palette-core-smoke.mjs` checks color conversion, clustering, generated contrast, source parsing, preset normalization, locale parity, and package contents.

</details>

-----

<a id="model-experience"></a>
## Model Experience

None. The bundle changes browser presentation only and adds no model-facing tool, prompt, or session event.

#### KV Cache effect

None. The bundle neither assembles nor sends a provider request.

-----

<a id="known-limitations-and-deferred-work"></a>
## Known Limitations and Deferred Work

- Media covers Conversation content only; the sidebar, Settings, and global panels do not display the image or video.
- Stored media live under the DSH data home; a deleted file or unsupported codec falls back to the preset.
- Remote media can display without pixel access, but smart analysis requires CORS and a browser-supported image or video codec.
- Each mounted Conversation frame owns its media element. Multiple visible Conversations can increase video decoding and rendering cost.
- Palette contrast checks apply to opaque surfaces. Lower user-selected opacity requires visual review, which is why the editor keeps an independent reading-opacity warning.
- Uploads are capped (32 MiB images, 512 MiB video) and restricted to known image/video MIME types; stored names are validated before serving.
- User presets cannot be renamed; delete and re-save to change a name.
- A URL preset stores the link, not the file, so it can fail offline or when the remote changes.

<a id="dev-note"></a>
### Dev Note

None.
