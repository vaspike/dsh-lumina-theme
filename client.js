/**
 * Lumina theme browser controller: volatile Host-backed preferences, theme-token
 * palettes, conversation-owned media layers, local color analysis, and settings.
 * No Host Client package is imported; React comes from the module table.
 */
window.__ModuleLoader__.load({
  id: 'dsh-lumina-theme',
  factory(require) {
    const React = require('react')
    const h = React.createElement
    const NS = 'luminaTheme'
    const SOURCE_FIELD = { image: 'imageSource', video: 'videoSource' }
    const PALETTE_KEYS = ['base', 'surface', 'primary', 'secondary', 'accent', 'border']
    const COLOR_FIELD = (scheme, key) => `${scheme}${key[0].toUpperCase()}${key.slice(1)}`
    const DEFAULT_FIELDS = {
      light: { base: '#edf2ee', surface: '#ffffff', primary: '#222b26', secondary: '#58675e', accent: '#386b8c', border: '#223d2f' },
      dark: { base: '#0d120f', surface: '#1a231d', primary: '#e5ece7', secondary: '#a0aea4', accent: '#8eb9d6', border: '#dcebe0' },
    }
    const DEFAULT_PREFERENCES = {
      enabled: true, media: 'image', imageSource: 'preset:daylight', videoSource: 'preset:kk8t46',
      surface: 92, textSurface: 80, blur: 2, shade: 12, protection: true, autoplay: true, paletteMode: 'default',
      ...Object.fromEntries(['light', 'dark'].flatMap(scheme => PALETTE_KEYS.map(key => [COLOR_FIELD(scheme, key), DEFAULT_FIELDS[scheme][key]]))),
    }
    /* Appearance fields a preset snapshots; media selection and enabled stay out. */
    const APPEARANCE_KEYS = ['surface', 'textSurface', 'blur', 'shade', 'protection', 'autoplay', 'paletteMode',
      ...['light', 'dark'].flatMap(scheme => PALETTE_KEYS.map(key => COLOR_FIELD(scheme, key)))]
    const PRESET_NAME_MAX = 24
    const PRESET_VISIBLE = 6
    const en = {
      'settings.title': 'Lumina theme',
      'settings.description': 'Mist-blue palettes, media backgrounds, and local smart colors',
      'settings.enabled': 'Enable Lumina theme',
      'settings.generalHint': 'Detailed options live in the Lumina theme tab.',
      'settings.loading': 'Loading preferences…',
      'background.title': 'Background',
      'background.image': 'Image',
      'background.video': 'Video',
      'background.daylight': 'Daylight portrait',
      'background.nightcity': 'Night rain city',
      'background.imageUrl': 'Image URL',
      'background.videoUrl': 'Video URL',
      'background.loadUrl': 'Load URL',
      'background.localImage': 'Choose local image',
      'background.localVideo': 'Choose local video',
      'background.localNote': 'Local files are copied into the DSH data directory and referenced from there, so they survive restarts.',
      'background.remoteNote': 'Remote media can be displayed without pixel access; smart analysis requires CORS.',
      'preset.nameLabel': 'Save current background and appearance as a preset',
      'preset.namePlaceholder': 'Preset name',
      'preset.save': 'Save preset',
      'preset.delete': 'Delete preset',
      'preset.deleteConfirm': 'Click again to delete',
      'preset.expand': 'Show all',
      'preset.collapse': 'Collapse',
      'palette.title': 'Smart palette',
      'palette.description': 'Generated colors apply automatically. Edit any base color; other layers derive from these values.',
      'palette.reanalyze': 'Analyze background',
      'palette.currentFrame': 'Use current video frame',
      'palette.default': 'Lumina default',
      'palette.generated': 'Smart palette applied',
      'palette.manual': 'Custom palette',
      'palette.light': 'Light',
      'palette.dark': 'Dark',
      'palette.base': 'Page background',
      'palette.surface': 'Card surface',
      'palette.primary': 'Primary text',
      'palette.secondary': 'Secondary text',
      'palette.accent': 'Accent',
      'palette.border': 'Border base',
      'palette.scheme': 'Color scheme',
      'palette.suggested': 'Suggested',
      'palette.loading': 'Analyzing media colors locally…',
      'palette.appliedLight': 'Bright media detected; light palette applied',
      'palette.appliedDark': 'Dark media detected; dark palette applied',
      'palette.appliedBalanced': 'Balanced media brightness; current color scheme retained',
      'palette.manualTheme': 'Palette generated; your manual color-scheme choice was retained',
      'palette.monochrome': 'Low-color media: the default accent is preserved',
      'palette.corrected': 'The extracted accent is adjusted for contrast',
      'palette.error': 'Media analysis failed; the current palette is unchanged',
      'palette.cors': 'The browser could not read this remote media. The URL may be invalid, unsupported, or missing CORS permission.',
      'palette.contrastWarning': 'A text or accent color has less than 4.5:1 contrast with the card surface',
      'opacity.title': 'Opacity and readability',
      'opacity.surface': 'Ambient surface opacity',
      'opacity.surfaceDescription': 'Sidebar, cards, and blank home',
      'opacity.textSurface': 'Reading surface opacity',
      'opacity.textDescription': 'Independent conversation and code background',
      'opacity.blur': 'Background blur',
      'opacity.shade': 'Base-color scrim',
      'opacity.protection': 'Independent reading opacity',
      'opacity.protectionDescription': 'When off, reading surfaces follow the ambient value. Low values show a warning instead of being blocked.',
      'opacity.warning': 'Low reading opacity may reduce contrast over detailed media',
      'video.play': 'Play video',
      'video.pause': 'Pause video',
      'video.autoplay': 'Allow autoplay',
      'video.autoplayDescription': 'Muted and looping. Reduced-motion settings disable autoplay; manual playback remains available.',
      'video.loading': 'Loading video…',
      'video.ready': 'Video loaded',
      'video.playing': 'Video playing',
      'video.paused': 'Video paused',
      'video.error': 'Video failed to load or play',
      'action.cleanupMedia': 'Clean unused media',
      'notice.saveFailed': 'The change is active for this page but could not be saved',
      'notice.invalidUrl': 'Enter a valid http:// or https:// URL',
      'notice.localRequired': 'Select the local file again to use it after a restart',
      'notice.uploading': 'Copying media into the DSH data directory…',
      'notice.uploadFailed': 'Could not store the media; check size and format',
      'notice.cleaned': 'Removed unused media files',
      'notice.cleanFailed': 'Could not clean unused media',
      'notice.mediaRestored': 'Media loading failed; the previous working background was restored',
      'notice.mediaError': 'Media loading failed; check the URL, format, or browser access',
      'notice.invalidColor': 'Use a #RRGGBB color value',
      'notice.presetSaved': 'Preset saved',
      'notice.presetApplied': 'Preset applied',
      'notice.presetDeleted': 'Preset deleted',
      'notice.presetNameRequired': 'Enter a preset name first',
      'notice.presetSourceRequired': 'Only uploaded or URL backgrounds can be saved as presets',
      'notice.dismiss': 'Dismiss notice',
    }
    const zh = {
      'settings.title': 'Lumina 主题',
      'settings.description': '雾蓝色板、媒体背景与本地智能配色',
      'settings.enabled': '启用 Lumina 主题',
      'settings.generalHint': '详细设置位于「Lumina 主题」标签页。',
      'settings.loading': '正在载入设置…',
      'background.title': '背景',
      'background.image': '图片',
      'background.video': '视频',
      'background.daylight': '白日人像',
      'background.nightcity': '夜雨城市',
      'background.imageUrl': '图片 URL',
      'background.videoUrl': '视频 URL',
      'background.loadUrl': '载入 URL',
      'background.localImage': '选择本地图片',
      'background.localVideo': '选择本地视频',
      'background.localNote': '本地文件会复制到 DSH 数据目录并从那里引用，重启后仍然可用。',
      'background.remoteNote': '远程媒体可直接显示；智能分析需要服务器允许 CORS 读取。',
      'preset.nameLabel': '将当前背景与外观保存为预设',
      'preset.namePlaceholder': '预设名称',
      'preset.save': '保存预设',
      'preset.delete': '删除预设',
      'preset.deleteConfirm': '再次点击确认删除',
      'preset.expand': '展开全部',
      'preset.collapse': '收起',
      'palette.title': '智能配色',
      'palette.description': '生成后自动应用。可修改任意基础色，其余层级自动派生。',
      'palette.reanalyze': '重新分析背景',
      'palette.currentFrame': '以当前视频帧取色',
      'palette.default': 'Lumina 默认',
      'palette.generated': '智能配色已应用',
      'palette.manual': '手动配色',
      'palette.light': '浅色',
      'palette.dark': '深色',
      'palette.base': '页面底色',
      'palette.surface': '卡片表面',
      'palette.primary': '主文字',
      'palette.secondary': '次级文字',
      'palette.accent': '强调色',
      'palette.border': '边框基色',
      'palette.scheme': '当前明暗',
      'palette.suggested': '算法建议',
      'palette.loading': '正在本地分析媒体色彩…',
      'palette.appliedLight': '画面偏亮，已应用浅色系配色',
      'palette.appliedDark': '画面偏暗，已应用深色系配色',
      'palette.appliedBalanced': '画面亮度适中，保留当前明暗模式',
      'palette.manualTheme': '已生成配色，保留你手动选择的明暗模式',
      'palette.monochrome': '媒体色彩较少，保留默认强调色',
      'palette.corrected': '提取的强调色已经过对比度修正',
      'palette.error': '媒体分析失败，当前配色保持不变',
      'palette.cors': '浏览器无法读取远程媒体：地址可能失效、格式不受支持，或服务器未允许 CORS',
      'palette.contrastWarning': '文字或强调色与卡片表面的对比度低于 4.5:1',
      'opacity.title': '透明度与阅读',
      'opacity.surface': '氛围表面不透明度',
      'opacity.surfaceDescription': '侧栏、卡片与空白首页',
      'opacity.textSurface': '正文不透明度',
      'opacity.textDescription': '独立控制对话与代码背景',
      'opacity.blur': '背景模糊',
      'opacity.shade': '底色遮罩',
      'opacity.protection': '独立正文透明度',
      'opacity.protectionDescription': '关闭后正文跟随氛围表面。数值过低时只提示，不强制限制。',
      'opacity.warning': '当前正文透明度较低，复杂背景下可能影响阅读',
      'video.play': '播放视频',
      'video.pause': '暂停视频',
      'video.autoplay': '允许自动播放',
      'video.autoplayDescription': '静音循环播放。系统减少动态效果时停用自动播放，仍可手动播放。',
      'video.loading': '正在载入视频…',
      'video.ready': '视频已载入',
      'video.playing': '视频正在播放',
      'video.paused': '视频已暂停',
      'video.error': '视频载入或播放失败',
      'action.cleanupMedia': '清理未使用媒体',
      'notice.saveFailed': '修改已在当前页面生效，但无法保存',
      'notice.invalidUrl': '请输入有效的 http:// 或 https:// 地址',
      'notice.localRequired': '重启后请重新选择本地文件',
      'notice.uploading': '正在把媒体复制到 DSH 数据目录…',
      'notice.uploadFailed': '媒体存储失败，请检查大小与格式',
      'notice.cleaned': '已清理未使用的媒体文件',
      'notice.cleanFailed': '清理未使用媒体失败',
      'notice.mediaRestored': '媒体加载失败，已恢复上一个可用背景',
      'notice.mediaError': '媒体加载失败，请检查地址、格式或浏览器访问限制',
      'notice.invalidColor': '请输入 #RRGGBB 格式的颜色值',
      'notice.presetSaved': '预设已保存',
      'notice.presetApplied': '预设已应用',
      'notice.presetDeleted': '预设已删除',
      'notice.presetNameRequired': '请先输入预设名称',
      'notice.presetSourceRequired': '仅上传或 URL 背景可保存为预设',
      'notice.dismiss': '关闭提示',
    }

    function hexToRgb(hex) {
      const match = /^#([\da-f]{2})([\da-f]{2})([\da-f]{2})$/i.exec(hex)
      if (match === null) throw new Error(`Invalid color: ${hex}`)
      return { r: parseInt(match[1], 16), g: parseInt(match[2], 16), b: parseInt(match[3], 16) }
    }
    function rgbToHex(r, g, b) {
      const channel = value => Math.max(0, Math.min(255, Math.round(value))).toString(16).padStart(2, '0')
      return `#${channel(r)}${channel(g)}${channel(b)}`
    }
    function srgbToLinear(value) {
      const channel = value / 255
      return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4
    }
    function linearToSrgb(value) {
      const channel = value <= 0.0031308 ? value * 12.92 : 1.055 * value ** (1 / 2.4) - 0.055
      return Math.max(0, Math.min(255, Math.round(channel * 255)))
    }
    function rgbToOklch(r, g, b) {
      const red = srgbToLinear(r), green = srgbToLinear(g), blue = srgbToLinear(b)
      const l = Math.cbrt(0.4122214708 * red + 0.5363325363 * green + 0.0514459929 * blue)
      const m = Math.cbrt(0.2119034982 * red + 0.6806995451 * green + 0.1073969566 * blue)
      const s = Math.cbrt(0.0883024619 * red + 0.2817188376 * green + 0.6299787005 * blue)
      const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s
      const aLab = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s
      const bLab = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s
      return { L, C: Math.hypot(aLab, bLab), h: (Math.atan2(bLab, aLab) * 180 / Math.PI + 360) % 360 }
    }
    function oklchToHex(L, C, h) {
      const angle = h * Math.PI / 180, a = C * Math.cos(angle), b = C * Math.sin(angle)
      const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3
      const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3
      const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3
      return rgbToHex(
        linearToSrgb(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s),
        linearToSrgb(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s),
        linearToSrgb(-0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s),
      )
    }
    function relativeLuminance(hex) {
      const { r, g, b } = hexToRgb(hex)
      return 0.2126 * srgbToLinear(r) + 0.7152 * srgbToLinear(g) + 0.0722 * srgbToLinear(b)
    }
    function contrastRatio(left, right) {
      const values = [relativeLuminance(left), relativeLuminance(right)].sort((a, b) => b - a)
      return (values[0] + 0.05) / (values[1] + 0.05)
    }
    function mixColors(left, right, amount) {
      const a = hexToRgb(left), b = hexToRgb(right)
      return rgbToHex(a.r + (b.r - a.r) * amount, a.g + (b.g - a.g) * amount, a.b + (b.b - a.b) * amount)
    }
    function alphaColor(hex, alpha) {
      const { r, g, b } = hexToRgb(hex)
      return `rgba(${r}, ${g}, ${b}, ${alpha})`
    }
    function adjustLightness(hex, amount) {
      const rgb = hexToRgb(hex), { L, C, h } = rgbToOklch(rgb.r, rgb.g, rgb.b)
      return oklchToHex(Math.max(0, Math.min(1, L + amount)), C, h)
    }
    function ensureContrast(hex, backgrounds, minimum, scheme) {
      const targets = Array.isArray(backgrounds) ? backgrounds : [backgrounds]
      const passes = color => targets.every(target => contrastRatio(color, target) >= minimum)
      if (passes(hex)) return hex
      const rgb = hexToRgb(hex), { L, C, h } = rgbToOklch(rgb.r, rgb.g, rgb.b)
      let low = scheme === 'light' ? 0 : L, high = scheme === 'light' ? L : 1
      for (let index = 0; index < 18; index += 1) {
        const middle = (low + high) / 2
        if (passes(oklchToHex(middle, C, h))) high = middle
        else low = middle
      }
      return oklchToHex(high, C, h)
    }
    function ensureAccentContrast(accent, base, surface, scheme) {
      let result = ensureContrast(accent, [base, surface], 4.5, scheme)
      for (let index = 0; index < 4; index += 1) {
        const soft = mixColors(surface, result, scheme === 'light' ? 0.13 : 0.17)
        const next = ensureContrast(result, [base, surface, soft], 4.5, scheme)
        if (next === result) break
        result = next
      }
      return result
    }
    function buildPaletteTokens(fields, scheme) {
      const { base, surface, primary, secondary, accent, border } = fields
      const light = scheme === 'light'
      const softAccent = mixColors(surface, accent, light ? 0.13 : 0.17)
      const onAccent = contrastRatio('#ffffff', accent) >= contrastRatio('#0d1b14', accent) ? '#ffffff' : '#0d1b14'
      return {
        '--dsw-alias-bg-base': base,
        '--dsw-alias-bg-layer-1': mixColors(base, surface, 0.52),
        '--dsw-alias-bg-layer-2': surface,
        '--dsw-alias-bg-layer-3': mixColors(base, border, light ? 0.06 : 0.10),
        '--dsw-alias-bg-overlay': surface,
        '--dsw-specific-sidebar-fill': mixColors(base, surface, 0.24),
        '--dsw-alias-card-fill': surface,
        '--dsw-alias-card-fill-hover': mixColors(surface, accent, 0.045),
        '--dsw-alias-card-tile-fill': alphaColor(accent, 0.075),
        '--dsw-alias-interactive-bg-hover': alphaColor(primary, 0.065),
        '--dsw-alias-border-l1': alphaColor(border, 0.07),
        '--dsw-alias-border-l2': alphaColor(border, 0.11),
        '--dsw-alias-border-l3': alphaColor(border, 0.16),
        '--dsw-alias-border-l4': alphaColor(border, 0.20),
        '--dsw-alias-border-selected': accent,
        '--dsw-alias-label-primary': primary,
        '--dsw-alias-label-primary-dimmed': mixColors(primary, surface, 0.12),
        '--dsw-alias-label-primary-inverted': light ? '#ffffff' : '#101712',
        '--dsw-alias-label-primary-foreground': light ? '#f4f7f4' : '#07100b',
        '--dsw-alias-label-secondary': secondary,
        '--dsw-alias-label-tertiary': secondary,
        '--dsw-alias-label-caption': secondary,
        '--dsw-alias-label-on-color': onAccent,
        '--dsw-alias-menu-icon': secondary,
        '--dsw-alias-link': accent,
        '--dsw-alias-state-business-primary': accent,
        '--dsw-alias-state-business-tertiary': softAccent,
        '--dsw-alias-button-info-fill': accent,
        '--dsw-alias-button-info-hover': adjustLightness(accent, light ? -0.06 : 0.06),
        '--dsw-alias-trajectory-accent': accent,
        '--dsw-specific-input-major': surface,
        '--dsw-specific-bubble': softAccent,
        '--dsw-specific-bubble-highlight': mixColors(surface, accent, light ? 0.18 : 0.23),
        '--dsw-specific-sidebar-nav-item-active': softAccent,
        '--dsw-alias-markdown-code-block': mixColors(base, surface, 0.30),
        '--dsw-alias-markdown-code-block-banner': mixColors(base, surface, 0.48),
        '--dsw-alias-markdown-inline-code': mixColors(surface, primary, 0.075),
        '--dsw-alias-scrollbar-bg-l1': mixColors(base, border, 0.46),
        '--dsw-alias-scrollbar-bg-l2': mixColors(base, border, 0.58),
        '--dsw-alias-scrollbar-hover-l1': mixColors(base, border, 0.58),
        '--dsw-alias-scrollbar-hover-l2': mixColors(base, border, 0.70),
      }
    }
    function paletteTokenOverrides(preferences) {
      const light = buildPaletteTokens(fieldsFromPreferences(preferences, 'light'), 'light')
      const dark = buildPaletteTokens(fieldsFromPreferences(preferences, 'dark'), 'dark')
      return Object.fromEntries(Object.keys(light).map(name => [name, { light: light[name], dark: dark[name] }]))
    }
    function fieldsFromPreferences(preferences, scheme) {
      return Object.fromEntries(PALETTE_KEYS.map(key => [key, preferences[COLOR_FIELD(scheme, key)]]))
    }

    const IMAGE_PRESETS = ['daylight', 'nightcity']
    const VIDEO_PRESETS = ['kk8t46', 'a3a2ae']
    const PRESETS = {
      daylight: { nameKey: 'background.daylight', url: '/lumina-theme/preset/daylight.jpg' },
      nightcity: { nameKey: 'background.nightcity', url: '/lumina-theme/preset/nightcity.jpg' },
      kk8t46: { nameKey: 'background.nightcity', url: '/lumina-theme/preset/kk8t46.mp4' },
      a3a2ae: { nameKey: 'background.daylight', url: '/lumina-theme/preset/a3a2ae.mp4' },
    }
    const DEFAULT_SOURCE = { image: 'preset:daylight', video: 'preset:kk8t46' }

    function sourceFromPreference(preference, type) {
      if (typeof preference === 'string' && preference.startsWith('preset:')) {
        const id = preference.slice(7)
        if (PRESETS[id] && (type === 'image' ? IMAGE_PRESETS : VIDEO_PRESETS).includes(id)) {
          return { kind: 'preset', id, preference, url: PRESETS[id].url, nameKey: PRESETS[id].nameKey }
        }
      }
      if (typeof preference === 'string' && preference.startsWith('url:')) {
        try {
          const url = new URL(preference.slice(4))
          if (url.protocol === 'http:' || url.protocol === 'https:') {
            return { kind: 'url', id: '', preference, url: url.href, label: url.hostname }
          }
        } catch (_invalidDurableUrl) { /* Invalid durable URLs fall back to the preset below. */ }
      }
      if (typeof preference === 'string' && preference.startsWith('stored:')) {
        const name = preference.slice(7)
        if (/^(image|video)-[0-9a-f-]{36}\.(png|jpg|webp|gif|svg|avif|mp4|webm|mov|mkv)$/.test(name)) {
          return { kind: 'stored', id: '', preference, url: `/lumina-theme/media/${name}`, label: name }
        }
      }
      const fallback = DEFAULT_SOURCE[type]
      const id = fallback.slice(7)
      return { kind: 'preset', id, preference: fallback, url: PRESETS[id].url, nameKey: PRESETS[id].nameKey }
    }

    /* crypto.randomUUID is secure-context-only; the GUI may be served over plain
       HTTP on a LAN address, so build a v4 UUID from getRandomValues instead. */
    function randomId() {
      const bytes = new Uint8Array(16)
      crypto.getRandomValues(bytes)
      bytes[6] = (bytes[6] & 0x0f) | 0x40
      bytes[8] = (bytes[8] & 0x3f) | 0x80
      const hex = [...bytes].map(byte => byte.toString(16).padStart(2, '0')).join('')
      return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20, 32)}`
    }
    function normalizePreferences(value) {
      const result = { ...DEFAULT_PREFERENCES, ...(value || {}) }
      for (const key of ['surface', 'textSurface', 'blur', 'shade']) {
        if (typeof result[key] !== 'number') result[key] = DEFAULT_PREFERENCES[key]
      }
      for (const scheme of ['light', 'dark']) for (const key of PALETTE_KEYS) {
        const field = COLOR_FIELD(scheme, key)
        if (!/^#[\da-f]{6}$/i.test(result[field])) result[field] = DEFAULT_PREFERENCES[field]
      }
      return result
    }
    /** Keep only well-formed user presets; snapshot fields fall back to defaults. */
    function normalizePresets(value) {
      if (!Array.isArray(value)) return []
      const seen = new Set()
      const result = []
      for (const entry of value) {
        if (entry === null || typeof entry !== 'object') continue
        const { id, name, type, source } = entry
        if (typeof id !== 'string' || id === '' || seen.has(id)) continue
        if (typeof name !== 'string' || name.trim() === '') continue
        if (type !== 'image' && type !== 'video') continue
        if (typeof source !== 'string' || (!source.startsWith('stored:') && !source.startsWith('url:'))) continue
        if (sourceFromPreference(source, type).preference !== source) continue
        const normalized = normalizePreferences(entry.prefs)
        const prefs = Object.fromEntries(APPEARANCE_KEYS.map(key => [key, normalized[key]]))
        seen.add(id)
        result.push({ id, name: name.trim().slice(0, PRESET_NAME_MAX), type, source, prefs })
      }
      return result
    }

    function drawMediaToCanvas(media, width, height) {
      if (!Number.isFinite(width) || !Number.isFinite(height) || width <= 0 || height <= 0) throw new Error('invalid-media-dimensions')
      const scale = Math.min(96 / width, 96 / height, 1)
      const canvas = document.createElement('canvas')
      canvas.width = Math.max(1, Math.round(width * scale))
      canvas.height = Math.max(1, Math.round(height * scale))
      const context = canvas.getContext('2d', { willReadFrequently: true })
      if (context === null) throw new Error('canvas-unavailable')
      context.drawImage(media, 0, 0, canvas.width, canvas.height)
      return context.getImageData(0, 0, canvas.width, canvas.height)
    }
    function loadAnalysisPixels(source, startTime = 0) {
      return new Promise((resolve, reject) => {
        const image = source.type === 'image' ? new Image() : null
        const video = source.type === 'video' ? document.createElement('video') : null
        const media = image || video
        let settled = false
        const cleanup = () => {
          clearTimeout(timer)
          media.onload = null
          media.onerror = null
          if (video !== null) {
            video.onloadeddata = null
            video.onseeked = null
            video.pause()
            video.removeAttribute('src')
            video.load()
          }
        }
        const succeed = () => {
          if (settled) return
          settled = true
          try {
            const pixels = drawMediaToCanvas(media, image ? image.naturalWidth : video.videoWidth, image ? image.naturalHeight : video.videoHeight)
            cleanup()
            resolve(pixels)
          } catch (error) { cleanup(); reject(error) }
        }
        const fail = () => { if (!settled) { settled = true; cleanup(); reject(new Error('media-load')) } }
        const cancel = () => { if (!settled) { settled = true; cleanup(); reject(new Error('analysis-cancelled')) } }
        const timer = setTimeout(() => { if (!settled) { settled = true; cleanup(); reject(new Error('analysis-timeout')) } }, 15000)
        source.registerCancel(cancel)
        media.onerror = fail
        if (image !== null) {
          image.crossOrigin = 'anonymous'
          image.onload = succeed
          image.src = source.url
        } else {
          video.crossOrigin = 'anonymous'
          video.muted = true
          video.playsInline = true
          video.preload = 'auto'
          video.onloadeddata = () => {
            if (startTime <= 0) { succeed(); return }
            try {
              const duration = Number.isFinite(video.duration) ? video.duration : startTime
              video.currentTime = Math.max(0, Math.min(startTime, duration))
            } catch { succeed() }
          }
          video.onseeked = () => { if (startTime > 0) succeed() }
          video.src = source.url
          video.load()
        }
      })
    }
    function extractColorAnalysis(imageData) {
      const pixels = [], lightness = []
      for (let index = 0; index < imageData.data.length; index += 4) {
        if (imageData.data[index + 3] < 180) continue
        const r = imageData.data[index], g = imageData.data[index + 1], b = imageData.data[index + 2]
        pixels.push({ r, g, b })
        lightness.push(rgbToOklch(r, g, b).L)
      }
      if (pixels.length < 16) throw new Error('not-enough-pixels')
      lightness.sort((a, b) => a - b)
      const medianLightness = lightness[Math.floor(lightness.length / 2)]
      const boxes = [pixels]
      while (boxes.length < 6) {
        let selected = -1, channel = 'r', score = 0
        boxes.forEach((box, index) => {
          if (box.length < 2) return
          for (const name of ['r', 'g', 'b']) {
            const values = box.map(pixel => pixel[name])
            const range = Math.max(...values) - Math.min(...values)
            const candidate = box.length * (range + 1)
            if (candidate > score) { selected = index; channel = name; score = candidate }
          }
        })
        if (selected < 0 || score === 0) break
        const box = boxes[selected].sort((a, b) => a[channel] - b[channel])
        const middle = Math.floor(box.length / 2)
        boxes.splice(selected, 1, box.slice(0, middle), box.slice(middle))
      }
      const clusters = boxes.map(box => {
        const total = box.reduce((sum, pixel) => ({ r: sum.r + pixel.r, g: sum.g + pixel.g, b: sum.b + pixel.b }), { r: 0, g: 0, b: 0 })
        const r = total.r / box.length, g = total.g / box.length, b = total.b / box.length
        return { hex: rgbToHex(r, g, b), count: box.length, ratio: box.length / pixels.length, ...rgbToOklch(r, g, b) }
      }).sort((a, b) => b.count - a.count)
      const candidates = clusters.filter(cluster => cluster.ratio >= 0.008 && cluster.C >= 0.055 && cluster.L > 0.14 && cluster.L < 0.94)
      const accent = candidates.sort((a, b) => {
        const score = cluster => Math.pow(cluster.ratio, 0.3) * cluster.C * (1 - Math.min(0.45, Math.abs(cluster.L - 0.55) * 0.35))
        return score(b) - score(a)
      })[0] || null
      return { clusters, neutral: clusters[0], accent, medianLightness }
    }
    function generatePalettes(analysis) {
      const neutralHue = analysis.neutral.C > 0.012 ? analysis.neutral.h : analysis.accent?.h || rgbToOklch(...Object.values(hexToRgb(DEFAULT_FIELDS.light.accent))).h
      const neutralChroma = Math.max(0.004, Math.min(0.018, analysis.neutral.C * 0.14 + 0.003))
      const result = { light: {}, dark: {} }
      for (const scheme of ['light', 'dark']) {
        const light = scheme === 'light'
        const base = oklchToHex(light ? 0.955 : 0.18, neutralChroma, neutralHue)
        const surface = oklchToHex(light ? 0.985 : 0.235, neutralChroma * 0.82, neutralHue)
        const primary = ensureContrast(oklchToHex(light ? 0.27 : 0.92, 0.012, neutralHue), [base, surface], 4.5, scheme)
        const secondary = ensureContrast(oklchToHex(light ? 0.44 : 0.74, 0.016, neutralHue), [base, surface], 4.5, scheme)
        let accent = DEFAULT_FIELDS[scheme].accent
        if (analysis.accent !== null) {
          const seed = analysis.accent
          accent = oklchToHex(light ? Math.max(0.38, Math.min(0.62, seed.L)) : Math.max(0.70, Math.min(0.86, seed.L)), Math.max(0.06, Math.min(light ? 0.16 : 0.17, seed.C)), seed.h)
          accent = ensureAccentContrast(accent, base, surface, scheme)
        }
        result[scheme] = { base, surface, primary, secondary, accent, border: oklchToHex(light ? 0.28 : 0.86, Math.min(0.028, neutralChroma + 0.008), neutralHue) }
      }
      return result
    }

    function createLuminaController(ctx) {
      const form = ctx.configForms.get('lumina-theme')
      const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
      const listeners = new Set()
      const pending = new Map()
      const videos = new Set()
      let snapshot = {
        revision: 0, ready: false, preferences: { ...DEFAULT_PREFERENCES }, presets: [], appliedPresetId: null,
        sources: { image: sourceFromPreference(DEFAULT_SOURCE.image, 'image'), video: sourceFromPreference(DEFAULT_SOURCE.video, 'video') },
        analysis: { status: 'idle', recommended: null, swatches: [], monochrome: false, accent: null },
        notice: null, colorScheme: ctx.theme.getTheme().active.colorScheme, videoPlaying: false,
        reducedMotion: reducedMotion.matches,
      }
      let themeDisposer = null
      let themeSignature = ''
      let persistTimer = null
      let persistGeneration = 0
      let analysisGeneration = 0
      let cancelAnalysisLoad = null
      let lastValidMedia = null
      let analyzedMediaKey = null
      let disposed = false
      let manualPaused = false
      let applyingPreset = false
      const observable = {
        getSnapshot: () => snapshot,
        subscribe: listener => { listeners.add(listener); return () => { listeners.delete(listener) } },
      }
      function publish() {
        snapshot = { ...snapshot, revision: snapshot.revision + 1 }
        for (const listener of listeners) listener()
      }
      function notify(code, detail = '', tone = '') {
        snapshot = { ...snapshot, notice: { code, detail, tone } }
        publish()
      }
      function syncTheme() {
        const signature = JSON.stringify([snapshot.preferences.enabled, ...PALETTE_KEYS.flatMap(key => [snapshot.preferences[COLOR_FIELD('light', key)], snapshot.preferences[COLOR_FIELD('dark', key)]])])
        if (signature === themeSignature) return
        themeSignature = signature
        if (themeDisposer !== null) { themeDisposer(); themeDisposer = null }
        if (snapshot.preferences.enabled) themeDisposer = ctx.theme.overrideTokens('dsh-lumina-theme', paletteTokenOverrides(snapshot.preferences))
      }
      function updateFromForm() {
        if (disposed) return
        const previousSources = snapshot.sources
        const { presets: rawPresets, ...fields } = { ...form.getSnapshot().value, ...Object.fromEntries(pending) }
        const presets = normalizePresets(rawPresets)
        const preferences = normalizePreferences(fields)
        const sources = {}
        for (const type of ['image', 'video']) {
          const field = SOURCE_FIELD[type]
          if (preferences[field] === 'local' && previousSources[type].preference === 'local') {
            sources[type] = previousSources[type]
          } else {
            if (preferences[field] === 'local') {
              preferences[field] = DEFAULT_SOURCE[type]
              pending.set(field, DEFAULT_SOURCE[type])
              schedulePersist()
              snapshot = { ...snapshot, notice: { code: 'notice.localRequired', detail: '' } }
            }
            sources[type] = previousSources[type].preference === preferences[field]
              ? previousSources[type]
              : sourceFromPreference(preferences[field], type)
          }
          if (previousSources[type].url !== sources[type].url) {
            analysisGeneration += 1
            if (cancelAnalysisLoad !== null) { cancelAnalysisLoad(); cancelAnalysisLoad = null }
          }
        }
        snapshot = { ...snapshot, ready: form.getSnapshot().value !== undefined, preferences, sources, presets }
        if (preferences.media === 'solid') lastValidMedia = { type: 'solid', source: null, preference: null }
        syncTheme()
        publish()
      }
      function persistPending() {
        const entries = [...pending.entries()]
        if (entries.length === 0) return Promise.resolve()
        const ops = entries.map(([field, value]) => ({ op: 'set', path: [field], value }))
        const settle = () => { for (const [field, value] of entries) if (pending.get(field) === value) pending.delete(field); updateFromForm() }
        return form.mutate(ops).then(accepted => {
          settle()
          if (!accepted) notify('notice.saveFailed')
        }).catch(() => { settle(); notify('notice.saveFailed') })
      }
      function schedulePersist() {
        persistGeneration += 1
        if (persistTimer !== null) clearTimeout(persistTimer)
        persistTimer = setTimeout(() => { persistTimer = null; void persistPending() }, 180)
      }
      function flushPersist() {
        if (persistTimer !== null) { clearTimeout(persistTimer); persistTimer = null }
        return persistPending()
      }
      function setPreferences(patch) {
        /* A direct source/appearance edit breaks the applied-preset match; saving or
           deleting presets (presets-only patch) and the enable toggle do not. */
        if (!applyingPreset && snapshot.appliedPresetId !== null && Object.keys(patch).some(key => key !== 'presets' && key !== 'enabled')) {
          snapshot = { ...snapshot, appliedPresetId: null }
        }
        for (const [field, value] of Object.entries(patch)) pending.set(field, value)
        updateFromForm()
        schedulePersist()
      }
      function selectPreset(type, id) {
        const preference = `preset:${id}`
        if (sourceFromPreference(preference, type).preference !== preference) return
        setPreferences({ media: type, [SOURCE_FIELD[type]]: preference })
      }
      function savePreset(type, rawName) {
        let name = String(rawName ?? '').trim().slice(0, PRESET_NAME_MAX)
        if (name === '') { notify('notice.presetNameRequired'); return false }
        const source = snapshot.preferences[SOURCE_FIELD[type]]
        if (typeof source !== 'string' || (!source.startsWith('stored:') && !source.startsWith('url:'))) {
          notify('notice.presetSourceRequired'); return false
        }
        const taken = new Set(snapshot.presets.filter(preset => preset.type === type).map(preset => preset.name))
        if (taken.has(name)) {
          const base = name.slice(0, PRESET_NAME_MAX - 4)
          let suffix = 2
          while (taken.has(`${base} ${suffix}`)) suffix += 1
          name = `${base} ${suffix}`
        }
        const prefs = Object.fromEntries(APPEARANCE_KEYS.map(key => [key, snapshot.preferences[key]]))
        setPreferences({ presets: [...snapshot.presets, { id: randomId(), name, type, source, prefs }] })
        notify('notice.presetSaved', name, 'success')
        return true
      }
      function applyPreset(id) {
        const preset = snapshot.presets.find(entry => entry.id === id)
        if (preset === undefined) return
        const source = sourceFromPreference(preset.source, preset.type)
        /* Restore the snapshot verbatim: a saved default/manual palette must not be
           regenerated when the media loads, so mark it analyzed ahead of the switch. */
        if (preset.prefs.paletteMode !== 'generated') analyzedMediaKey = `${preset.type}:${source.url}`
        applyingPreset = true
        setPreferences({ media: preset.type, [SOURCE_FIELD[preset.type]]: preset.source, ...preset.prefs })
        applyingPreset = false
        snapshot = { ...snapshot, appliedPresetId: id }
        notify('notice.presetApplied', preset.name, 'success')
      }
      function deletePreset(id) {
        const preset = snapshot.presets.find(entry => entry.id === id)
        if (preset === undefined) return
        const patch = { presets: snapshot.presets.filter(entry => entry.id !== id) }
        if (snapshot.preferences[SOURCE_FIELD[preset.type]] === preset.source) {
          const fallback = DEFAULT_SOURCE[preset.type]
          patch[SOURCE_FIELD[preset.type]] = fallback
          /* Keep the restored appearance: don't let auto-analysis regenerate over it. */
          if (snapshot.preferences.paletteMode !== 'generated') analyzedMediaKey = `${preset.type}:${sourceFromPreference(fallback, preset.type).url}`
        }
        setPreferences(patch)
        notify('notice.presetDeleted', preset.name, 'success')
      }
      function loadRemote(type, raw) {
        try {
          const url = new URL(raw)
          if (url.protocol !== 'http:' && url.protocol !== 'https:') throw new Error('protocol')
          setPreferences({ media: type, [SOURCE_FIELD[type]]: `url:${url.href}` })
        } catch { notify('notice.invalidUrl') }
      }
      async function loadLocalFile(type, file) {
        if (!file || !file.type.startsWith(`${type}/`)) return
        notify('notice.uploading')
        try {
          const res = await fetch(`/lumina-theme/api/media?type=${type}`, { method: 'POST', body: file, headers: { 'Content-Type': file.type } })
          if (!res.ok) { notify('notice.uploadFailed'); return }
          const { name } = await res.json()
          setPreferences({ media: type, [SOURCE_FIELD[type]]: `stored:${name}` })
        } catch { notify('notice.uploadFailed') }
      }
      function markValidMedia(type, source) {
        lastValidMedia = { type, source, preference: source.preference }
      }
      function analyzeActiveMedia(type, currentFrame = false) {
        const source = snapshot.sources[type]
        const generation = ++analysisGeneration
        const themeAtStart = snapshot.colorScheme
        if (cancelAnalysisLoad !== null) cancelAnalysisLoad()
        snapshot = { ...snapshot, analysis: { status: 'loading', recommended: null, swatches: [], monochrome: false, accent: null } }
        publish()
        void loadAnalysisPixels({
          type, url: source.url,
          registerCancel: cancel => { cancelAnalysisLoad = cancel },
        }, currentFrame && videos.size > 0 ? [...videos][0].currentTime : 0).then(imageData => {
          if (generation !== analysisGeneration || snapshot.preferences.media !== type || snapshot.sources[type].url !== source.url) return
          cancelAnalysisLoad = null
          const analysis = extractColorAnalysis(imageData)
          const recommended = analysis.medianLightness < 0.58 ? 'dark' : analysis.medianLightness > 0.62 ? 'light' : themeAtStart
          const palettes = generatePalettes(analysis)
          const patch = { paletteMode: 'generated' }
          for (const scheme of ['light', 'dark']) for (const key of PALETTE_KEYS) patch[COLOR_FIELD(scheme, key)] = palettes[scheme][key]
          snapshot = {
            ...snapshot,
            analysis: {
              status: 'applied', recommended, swatches: analysis.clusters.slice(0, 6),
              balanced: analysis.medianLightness >= 0.58 && analysis.medianLightness <= 0.62,
              monochrome: analysis.accent === null, accent: analysis.accent?.hex || null,
              preservedTheme: snapshot.colorScheme !== themeAtStart,
            },
          }
          setPreferences(patch)
          if (snapshot.colorScheme === themeAtStart) ctx.theme.setTheme(recommended)
          publish()
        }).catch(() => {
          if (generation !== analysisGeneration) return
          cancelAnalysisLoad = null
          snapshot = { ...snapshot, analysis: { ...snapshot.analysis, status: 'error' } }
          publish()
        })
      }
      function mediaReady(type, source) {
        if (snapshot.sources[type].url !== source.url) return
        markValidMedia(type, source)
        const key = `${type}:${source.url}`
        if (analyzedMediaKey !== key) {
          analyzedMediaKey = key
          analyzeActiveMedia(type)
        }
      }
      function mediaError(type, source) {
        if (snapshot.sources[type].url !== source.url) return
        const previous = lastValidMedia
        if (previous !== null && previous.source?.url !== source.url) {
          const patch = { media: previous.type }
          if (previous.type !== 'solid') {
            patch[SOURCE_FIELD[previous.type]] = previous.preference
            snapshot = { ...snapshot, sources: { ...snapshot.sources, [previous.type]: previous.source } }
          }
          setPreferences(patch)
          analyzedMediaKey = previous.type === 'solid' ? null : `${previous.type}:${previous.source.url}`
          notify('notice.mediaRestored')
        } else {
          notify('notice.mediaError')
        }
      }
      function syncVideoState() {
        const playing = [...videos].some(video => !video.paused && !video.ended)
        if (playing === snapshot.videoPlaying) return
        snapshot = { ...snapshot, videoPlaying: playing }
        publish()
      }
      function playVideos() {
        manualPaused = false
        for (const video of videos) void video.play().catch(() => { notify('video.error'); syncVideoState() })
      }
      function pauseVideos() { for (const video of videos) video.pause() }
      /* Some codecs/containers pause unexpectedly (buffer stalls, offscreen throttling,
         loop re-buffer). Resume unless the user or a preference intentionally paused. */
      function resumeIfUnexpected(video) {
        if (snapshot.preferences.autoplay && !reducedMotion.matches && !manualPaused && document.visibilityState === 'visible') {
          void video.play().catch(() => {})
        }
      }
      function registerVideo(video) {
        videos.add(video)
        return () => { videos.delete(video); syncVideoState() }
      }
      function setPaletteColor(key, value) {
        if (!/^#[\da-f]{6}$/i.test(value)) { notify('notice.invalidColor'); return }
        analysisGeneration += 1
        if (cancelAnalysisLoad !== null) { cancelAnalysisLoad(); cancelAnalysisLoad = null }
        setPreferences({ [COLOR_FIELD(snapshot.colorScheme, key)]: value.toLowerCase(), paletteMode: 'manual' })
      }
      const offForm = form.subscribe(updateFromForm)
      const offTheme = ctx.on('theme/change', event => {
        if (event.active.colorScheme === snapshot.colorScheme) return
        snapshot = { ...snapshot, colorScheme: event.active.colorScheme }
        publish()
      })
      const onMotion = event => {
        snapshot = { ...snapshot, reducedMotion: event.matches }
        if (event.matches) pauseVideos()
        publish()
      }
      reducedMotion.addEventListener('change', onMotion)
      updateFromForm()
      return {
        observable,
        actions: {
          setPreferences, selectPreset, savePreset, applyPreset, deletePreset, loadRemote, loadLocalFile, setPaletteColor,
          cleanupMedia: async () => {
            try {
              await flushPersist()
              const res = await fetch('/lumina-theme/api/media/cleanup', { method: 'POST' })
              if (!res.ok) { notify('notice.cleanFailed'); return }
              const { removed } = await res.json()
              notify('notice.cleaned', String(removed.length), 'success')
            } catch { notify('notice.cleanFailed') }
          },
          setScheme: scheme => { if (scheme === 'light' || scheme === 'dark') ctx.theme.setTheme(scheme) },
          reanalyze: () => { if (snapshot.preferences.media !== 'solid') analyzeActiveMedia(snapshot.preferences.media) },
          currentFrame: () => { if (snapshot.preferences.media === 'video') analyzeActiveMedia('video', true) },
          toggleVideo: () => { if ([...videos].some(video => video.paused)) playVideos(); else { manualPaused = true; pauseVideos() } },
          setAutoplay: value => {
            setPreferences({ autoplay: value })
            if (value && !reducedMotion.matches) playVideos()
            else { manualPaused = true; pauseVideos() }
          },
          registerVideo, mediaReady, mediaError, syncVideoState, playVideos, pauseVideos, resumeIfUnexpected,
          dismissNotice: () => { snapshot = { ...snapshot, notice: null }; publish() },
        },
        dispose() {
          disposed = true
          offForm(); offTheme()
          reducedMotion.removeEventListener('change', onMotion)
          if (themeDisposer !== null) themeDisposer()
          if (persistTimer !== null) clearTimeout(persistTimer)
          analysisGeneration += 1
          if (cancelAnalysisLoad !== null) cancelAnalysisLoad()
          pauseVideos()
        },
      }
    }

    /* Opaque acrylic: fine fractal noise plus a top sheen over a palette color reads as
       frosted glass without any transparency or backdrop sampling. */
    const HEADER_NOISE = `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='140' height='140'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='3' stitchTiles='stitch'/><feColorMatrix type='saturate' values='0'/></filter><rect width='140' height='140' filter='url(#n)' opacity='0.08'/></svg>`)}")`
    const FRAME_CSS = `
      [data-lumina-theme-frame] > [data-conversation-scroll] { position: relative; background: color-mix(in srgb, var(--dsw-alias-bg-layer-1) var(--lumina-main-opacity), transparent); }
      [data-lumina-theme-frame][data-hero='true'] > [data-conversation-scroll] { background: color-mix(in srgb, var(--dsw-alias-bg-layer-1) var(--lumina-hero-opacity), transparent); }
      .lumina-theme-media { position: absolute; inset: 0; overflow: hidden; pointer-events: none; }
      [data-phase='active'] header[data-window-drag] { background-color: var(--lumina-header-base); background-image: ${HEADER_NOISE}, linear-gradient(to bottom, var(--lumina-header-top), var(--lumina-header-base)); }
      .lumina-theme-media img, .lumina-theme-media video { position: absolute; inset: -28px; width: calc(100% + 56px); height: calc(100% + 56px); max-width: none; object-fit: cover; }
      .lumina-theme-media-shade { position: absolute; inset: 0; background: var(--dsw-alias-label-primary-foreground); }
    `
    function LuminaFrame({ hero, useLumina, actions, children }) {
      const state = useLumina(value => value)
      const videoRef = React.useRef(null)
      const source = state.preferences.media === 'solid' ? null : state.sources[state.preferences.media]
      React.useEffect(() => {
        if (videoRef.current === null) return undefined
        return actions.registerVideo(videoRef.current)
      }, [source?.url, state.preferences.enabled, state.preferences.media])
      if (!state.preferences.enabled) return children
      const solid = state.preferences.media === 'solid'
      const main = solid ? 100 : state.preferences.protection ? state.preferences.textSurface : state.preferences.surface
      const heroOpacity = solid ? 100 : state.preferences.protection ? Math.max(60, state.preferences.surface - 10) : state.preferences.surface
      /* Header: opaque palette ground with a hue-preserving OKLCH lightness gradient
         (deeper top, base bottom) plus fine noise. Same-hue stops avoid the gray
         "dust" that black/white alpha overlays cause in light mode. Vars go on body
         because the header is not a descendant of this frame. */
      const headerBase = state.preferences[COLOR_FIELD(state.colorScheme, 'base')]
      const headerTop = adjustLightness(headerBase, state.colorScheme === 'light' ? -0.07 : -0.05)
      const headerVars = `body{--lumina-header-base:${headerBase};--lumina-header-top:${headerTop};}`
      return h('div', {
        'data-lumina-theme-frame': '', 'data-hero': String(hero),
        style: {
          display: 'contents',
          '--lumina-main-opacity': `${main}%`, '--lumina-hero-opacity': `${heroOpacity}%`,
        },
      },
      h('style', null, FRAME_CSS + headerVars),
      !solid && h('div', { className: 'lumina-theme-media', 'aria-hidden': true },
        state.preferences.media === 'image'
          ? h('img', { src: source.url, alt: '', onLoad: () => actions.mediaReady('image', source), onError: () => actions.mediaError('image', source), style: { filter: `blur(${state.preferences.blur}px) saturate(0.84)` } })
          : h('video', {
              key: source.url, ref: videoRef, src: source.url, muted: true, loop: true, playsInline: true, preload: 'auto',
              onLoadedData: event => { actions.mediaReady('video', source); if (state.preferences.autoplay && !state.reducedMotion) void event.currentTarget.play().catch(() => actions.syncVideoState()); actions.syncVideoState() },
              onPlay: actions.syncVideoState,
              onPause: event => { actions.syncVideoState(); actions.resumeIfUnexpected(event.currentTarget) },
              onEnded: event => { void event.currentTarget.play().catch(() => {}) },
              onError: () => actions.mediaError('video', source), style: { filter: `blur(${state.preferences.blur}px) saturate(0.84)` },
            }),
        h('div', { className: 'lumina-theme-media-shade', style: { opacity: state.preferences.shade / 100 } }),
      ),
      children)
    }

    const SETTINGS_CSS = `
      .lumina-settings, .lumina-settings *, .lumina-settings *::before, .lumina-settings *::after { box-sizing: border-box; }
      .lumina-settings { border-bottom: 0.5px solid var(--dsw-alias-border-l2); }
      .lumina-settings-row { display: flex; align-items: center; justify-content: space-between; gap: 24px; padding: 16px 0; }
      .lumina-settings-title { font-size: 14px; line-height: 20px; color: var(--dsw-alias-label-primary); }
      .lumina-settings-description { margin-top: 4px; color: var(--dsw-alias-label-secondary); font-size: 12px; line-height: 18px; }
      .lumina-settings-actions { display: flex; align-items: center; gap: 10px; flex: 0 0 auto; }
      .lumina-button, .lumina-file { display: inline-flex; align-items: center; justify-content: center; gap: 6px; min-height: 36px; padding: 7px 12px; border: 0.5px solid var(--dsw-alias-border-l3); border-radius: var(--dsw-radius-md); background: var(--dsw-alias-card-fill); color: var(--dsw-alias-label-primary); cursor: pointer; font: inherit; font-size: 12px; }
      .lumina-button.primary { border: 0; background: var(--dsw-alias-button-info-fill); color: var(--dsw-alias-label-on-color); }
      .lumina-button[aria-pressed='true'] { border-color: var(--dsw-alias-border-selected); background: var(--dsw-alias-state-business-tertiary); }
      .lumina-button.text { border: 0; background: transparent; color: var(--dsw-alias-link); }
      .lumina-button:disabled, .lumina-settings input:disabled { opacity: 0.46; cursor: not-allowed; }
      .lumina-file { position: relative; }
      .lumina-file input { position: absolute; inset: 0; width: 100%; height: 100%; opacity: 0; cursor: pointer; }
      .lumina-panel { padding: 0 0 18px; }
      .lumina-section { margin-top: 12px; padding: 16px; border: 0.5px solid var(--dsw-alias-border-l4); border-radius: var(--dsw-radius-xl); background: var(--dsw-alias-card-fill); }
      .lumina-section-title { color: var(--dsw-alias-label-primary); font-size: 13px; font-weight: 500; }
      .lumina-section-description { margin: 3px 0 13px; color: var(--dsw-alias-label-secondary); font-size: 11px; }
      .lumina-segmented { display: inline-flex; gap: 3px; padding: 4px; border: 0.5px solid var(--dsw-alias-border-l2); border-radius: var(--dsw-radius-md); background: var(--dsw-alias-card-tile-fill); }
      .lumina-segmented button { min-width: 72px; min-height: 30px; padding: 5px 12px; border: 0; border-radius: var(--dsw-radius-sm); background: transparent; color: var(--dsw-alias-label-secondary); cursor: pointer; }
      .lumina-segmented button[aria-pressed='true'] { background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-label-primary); }
      .lumina-source { margin-top: 14px; }
      .lumina-preset-row { display: flex; gap: 8px; flex-wrap: wrap; align-items: center; }
      .lumina-preset-chip { display: inline-flex; align-items: stretch; }
      .lumina-preset-chip > .lumina-button:first-child { border-top-right-radius: 0; border-bottom-right-radius: 0; }
      .lumina-preset-delete { min-width: 30px; padding: 7px 8px; border-top-left-radius: 0; border-bottom-left-radius: 0; border-left: 0; color: var(--dsw-alias-label-secondary); font-size: 14px; line-height: 1; }
      .lumina-preset-delete.confirm { color: var(--dsw-alias-label-on-color); background: var(--dsw-alias-state-error-primary); border-color: var(--dsw-alias-state-error-primary); }
      .lumina-preset-chip:has(> .lumina-button[aria-pressed='true']) .lumina-preset-delete { border-color: var(--dsw-alias-border-selected); }
      .lumina-save-field { margin-top: 12px; }
      .lumina-save-row { display: flex; gap: 8px; align-items: center; }
      .lumina-save-row .lumina-input { flex: 1 1 auto; max-width: 280px; }
      .lumina-page { border-bottom: 0; padding-top: 4px; }
      .lumina-url-row { display: flex; flex-direction: column; gap: 8px; margin-top: 12px; }
      .lumina-url-actions { display: flex; gap: 8px; flex-wrap: wrap; }
      .lumina-field { min-width: 0; }
      .lumina-label { display: block; margin-bottom: 5px; color: var(--dsw-alias-label-secondary); font-size: 11px; }
      .lumina-input, .lumina-hex { width: 100%; height: 36px; padding: 7px 10px; border: 0.5px solid var(--dsw-alias-border-l3); border-radius: var(--dsw-radius-md); background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-primary); font: inherit; font-size: 12px; }
      .lumina-note { margin: 10px 0 0; color: var(--dsw-alias-label-secondary); font-size: 11px; overflow-wrap: anywhere; }
      .lumina-switch { position: relative; flex: 0 0 auto; width: 38px; height: 22px; padding: 2px; border: 0; border-radius: 999px; corner-shape: round; background: var(--dsw-alias-state-idle-primary); cursor: pointer; }
      .lumina-switch::after { content: ''; display: block; width: 18px; height: 18px; border-radius: 50%; corner-shape: round; background: var(--dsw-alias-switch-thumb); transition: transform 120ms ease; }
      .lumina-switch[aria-checked='true'] { background: var(--dsw-alias-state-business-primary); }
      .lumina-switch[aria-checked='true']::after { transform: translateX(16px); background: var(--dsw-alias-label-primary-foreground); }
      .lumina-preference { display: flex; align-items: center; justify-content: space-between; gap: 20px; padding: 13px 0; border-top: 0.5px solid var(--dsw-alias-border-l2); }
      .lumina-palette-status { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 10px; border-radius: var(--dsw-radius-lg); background: var(--dsw-alias-card-tile-fill); }
      .lumina-swatches { display: flex; gap: 5px; }
      .lumina-swatch { width: 22px; height: 22px; border: 0.5px solid var(--dsw-alias-border-l3); border-radius: var(--dsw-radius-sm); }
      .lumina-palette-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px 18px; margin-top: 14px; }
      .lumina-scheme-row { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; margin-top: 14px; }
      .lumina-scheme-row .lumina-label { margin: 0; }
      .lumina-scheme-suggested { color: var(--dsw-alias-label-secondary); font-size: 11px; }
      .lumina-palette-item { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
      .lumina-palette-item > span { color: var(--dsw-alias-label-secondary); font-size: 11px; }
      .lumina-color-inputs { display: flex; gap: 6px; }
      .lumina-color-inputs input[type='color'] { width: 34px; height: 30px; padding: 2px; border: 0.5px solid var(--dsw-alias-border-l3); border-radius: var(--dsw-radius-sm); background: var(--dsw-alias-bg-layer-1); }
      .lumina-hex { width: 82px; height: 30px; padding: 5px 7px; font-family: ui-monospace, monospace; font-size: 11px; }
      .lumina-range { display: grid; grid-template-columns: minmax(130px, .65fr) minmax(170px, 1.35fr); align-items: center; gap: 18px; margin-top: 14px; }
      .lumina-range-control { display: grid; grid-template-columns: minmax(0, 1fr) auto; align-items: center; gap: 10px; }
      .lumina-range output { min-width: 42px; color: var(--dsw-alias-label-secondary); font-size: 11px; text-align: right; }
      .lumina-range input { width: 100%; accent-color: var(--dsw-alias-state-business-primary); }
      .lumina-warning, .lumina-notice { margin-top: 12px; padding: 9px 11px; border-radius: var(--dsw-radius-md); background: var(--dsw-alias-state-warn-tertiary); color: var(--dsw-alias-state-warn-label); font-size: 11px; }
      .lumina-notice { display: flex; justify-content: space-between; gap: 12px; }
      .lumina-notice.success { background: var(--dsw-alias-card-tile-fill); color: var(--dsw-alias-label-primary); }
      .lumina-notice button { border: 0; background: transparent; color: inherit; cursor: pointer; padding: 0; }
      .lumina-actions { display: flex; align-items: center; gap: 10px; margin-top: 14px; flex-wrap: wrap; }
      .lumina-actions .lumina-note { margin: 0; }
      .lumina-badge { display: inline-flex; padding: 3px 8px; border-radius: 999px; corner-shape: round; background: var(--dsw-alias-state-business-tertiary); color: var(--dsw-alias-state-business-primary); font-size: 10px; }
      @media (hover: hover) { .lumina-button:hover, .lumina-file:hover { background: var(--dsw-alias-card-fill-hover); } .lumina-button.primary:hover { background: var(--dsw-alias-button-info-hover); } .lumina-preset-delete:hover { color: var(--dsw-alias-state-error-primary); } .lumina-preset-delete.confirm:hover { color: var(--dsw-alias-label-on-color); background: var(--dsw-alias-state-error-primary); } }
      @media (max-width: 700px) {
        .lumina-settings-row { align-items: flex-start; gap: 12px; }
        .lumina-settings-actions { flex-direction: column; align-items: flex-end; }
        .lumina-palette-grid { grid-template-columns: 1fr; }
        .lumina-range { grid-template-columns: 1fr; gap: 7px; }
        .lumina-palette-status { align-items: flex-start; flex-direction: column; }
      }
      @media (pointer: coarse) { .lumina-input, .lumina-hex { font-size: 16px; } }
      @media (prefers-reduced-motion: reduce) { .lumina-switch::after { transition: none; } }
    `

    function Switch({ checked, onChange, label, disabled = false }) {
      return h('button', { type: 'button', className: 'lumina-switch', role: 'switch', 'aria-checked': checked, 'aria-label': label, disabled, onClick: () => onChange(!checked) })
    }
    function Segmented({ value, options, onChange, label }) {
      return h('div', { className: 'lumina-segmented', role: 'group', 'aria-label': label }, options.map(option =>
        h('button', { key: option.value, type: 'button', 'aria-pressed': value === option.value, onClick: () => onChange(option.value) }, option.label)))
    }
    function Range({ label, description, value, min, max, unit = '%', onChange, disabled = false }) {
      const id = React.useId()
      return h('div', { className: 'lumina-range' },
        h('div', null, h('label', { className: 'lumina-label', htmlFor: id }, label), h('div', { className: 'lumina-section-description' }, description)),
        h('div', { className: 'lumina-range-control' },
          h('input', { id, type: 'range', min, max, step: 1, value, disabled, onChange: event => onChange(Number(event.target.value)) }),
          h('output', { htmlFor: id }, `${value}${unit}`)))
    }
    function Notice({ notice, onDismiss, t }) {
      if (!notice) return null
      return h('div', { className: `lumina-notice${notice.tone ? ` ${notice.tone}` : ''}`, role: 'status' },
        h('span', null, `${t(notice.code)}${notice.detail ? ` · ${notice.detail}` : ''}`),
        h('button', { type: 'button', onClick: onDismiss, 'aria-label': t('notice.dismiss') }, '×'))
    }
    function PaletteEditor({ state, actions, t }) {
      const fields = fieldsFromPreferences(state.preferences, state.colorScheme)
      const analysis = state.analysis
      const weak = ['primary', 'secondary', 'accent'].some(key => contrastRatio(fields[key], fields.surface) < 4.5)
      return h('section', { className: 'lumina-section' },
        h('div', { className: 'lumina-settings-row' },
          h('div', null, h('div', { className: 'lumina-section-title' }, t('palette.title')), h('div', { className: 'lumina-settings-description' }, t('palette.description'))),
          h('span', { className: 'lumina-badge' }, t(`palette.${state.preferences.paletteMode}`))),
        h('div', { className: 'lumina-palette-status' },
          h('div', null,
            h('div', null, analysis.status === 'loading' ? t('palette.loading') : analysis.status === 'error' ? t('palette.error') : analysis.recommended === null ? t(`palette.${state.preferences.paletteMode}`) : analysis.preservedTheme ? t('palette.manualTheme') : analysis.balanced ? t('palette.appliedBalanced') : t(`palette.applied${analysis.recommended === 'dark' ? 'Dark' : 'Light'}`)),
            analysis.accent && h('div', { className: 'lumina-section-description' }, `${analysis.monochrome ? t('palette.monochrome') : t('palette.corrected')} · ${analysis.accent}`)),
          h('div', { className: 'lumina-swatches', 'aria-label': 'Palette' }, analysis.swatches.map(cluster => h('span', { key: cluster.hex + cluster.count, className: 'lumina-swatch', style: { background: cluster.hex }, title: cluster.hex })))),
        h('div', { className: 'lumina-scheme-row' },
          h('span', { className: 'lumina-label' }, t('palette.scheme')),
          h(Segmented, {
            value: state.colorScheme, label: t('palette.scheme'),
            options: [{ value: 'light', label: t('palette.light') }, { value: 'dark', label: t('palette.dark') }],
            onChange: actions.setScheme,
          }),
          analysis.recommended !== null && h('span', { className: 'lumina-scheme-suggested' }, `${t('palette.suggested')}: ${t(analysis.recommended === 'dark' ? 'palette.dark' : 'palette.light')}`)),
        h('div', { className: 'lumina-palette-grid' }, PALETTE_KEYS.map(key =>
          h('div', { className: 'lumina-palette-item', key },
            h('span', null, t(`palette.${key}`)),
            h('div', { className: 'lumina-color-inputs' },
              h('input', { type: 'color', value: fields[key], 'aria-label': t(`palette.${key}`), onChange: event => actions.setPaletteColor(key, event.target.value) }),
              h('input', { className: 'lumina-hex', key: fields[key], defaultValue: fields[key], maxLength: 7, spellcheck: false, 'aria-label': `${t(`palette.${key}`)} hex`, onBlur: event => actions.setPaletteColor(key, event.target.value), onKeyDown: event => { if (event.key === 'Enter') event.currentTarget.blur() } }))))),
        analysis.status === 'error' && h('p', { className: 'lumina-warning' }, t('palette.cors')),
        weak && h('p', { className: 'lumina-warning' }, t('palette.contrastWarning')),
        h('div', { className: 'lumina-actions' },
          h('button', { type: 'button', className: 'lumina-button', onClick: actions.reanalyze }, t('palette.reanalyze')),
          state.preferences.media === 'video' && h('button', { type: 'button', className: 'lumina-button', onClick: actions.currentFrame }, t('palette.currentFrame'))))
    }
    function SourceEditor({ type, state, actions, t }) {
      const source = state.sources[type]
      const [url, setUrl] = React.useState('')
      const [presetName, setPresetName] = React.useState('')
      const [showAll, setShowAll] = React.useState(false)
      const [confirmId, setConfirmId] = React.useState(null)
      const inputId = React.useId()
      const nameId = React.useId()
      React.useEffect(() => {
        if (confirmId === null) return undefined
        const timer = setTimeout(() => setConfirmId(null), 3000)
        return () => clearTimeout(timer)
      }, [confirmId])
      const sourceName = source.nameKey ? t(source.nameKey) : source.label
      const builtin = (type === 'image' ? IMAGE_PRESETS : VIDEO_PRESETS).map(id => ({ kind: 'builtin', id, name: t(PRESETS[id].nameKey), preference: `preset:${id}` }))
      const items = [...builtin, ...state.presets.filter(preset => preset.type === type).map(preset => ({ kind: 'user', id: preset.id, name: preset.name, preference: preset.source }))]
      /* Keep the applied preset visible even when the row is collapsed. */
      let visible = showAll ? items : items.slice(0, PRESET_VISIBLE)
      if (!showAll && state.appliedPresetId !== null && !visible.some(item => item.kind === 'user' && item.id === state.appliedPresetId)) {
        const active = items.find(item => item.kind === 'user' && item.id === state.appliedPresetId)
        if (active !== undefined) visible = [...visible.slice(0, PRESET_VISIBLE - 1), active]
      }
      const canSave = source.preference.startsWith('stored:') || source.preference.startsWith('url:')
      const save = () => { if (actions.savePreset(type, presetName)) { setPresetName(''); setShowAll(true) } }
      const remove = item => { if (confirmId === item.id) { actions.deletePreset(item.id); setConfirmId(null) } else setConfirmId(item.id) }
      return h('div', { className: 'lumina-source' },
        h('div', { className: 'lumina-preset-row' },
          visible.map(item => item.kind === 'builtin'
            ? h('button', { key: `builtin:${item.id}`, type: 'button', className: 'lumina-button', 'aria-pressed': source.preference === item.preference, onClick: () => actions.selectPreset(type, item.id) }, item.name)
            : h('span', { key: `user:${item.id}`, className: 'lumina-preset-chip' },
              h('button', { type: 'button', className: 'lumina-button', 'aria-pressed': state.appliedPresetId === item.id, onClick: () => actions.applyPreset(item.id) }, item.name),
              h('button', { type: 'button', className: `lumina-button lumina-preset-delete${confirmId === item.id ? ' confirm' : ''}`, 'aria-label': `${t(confirmId === item.id ? 'preset.deleteConfirm' : 'preset.delete')}: ${item.name}`, title: `${t(confirmId === item.id ? 'preset.deleteConfirm' : 'preset.delete')}: ${item.name}`, onClick: () => remove(item) }, '×'))),
          items.length > PRESET_VISIBLE && h('button', { type: 'button', className: 'lumina-button text', 'aria-expanded': showAll, onClick: () => setShowAll(value => !value) }, showAll ? t('preset.collapse') : `${t('preset.expand')} (${items.length})`)),
        canSave && h('div', { className: 'lumina-field lumina-save-field' },
          h('label', { className: 'lumina-label', htmlFor: nameId }, t('preset.nameLabel')),
          h('div', { className: 'lumina-save-row' },
            h('input', { id: nameId, className: 'lumina-input', value: presetName, maxLength: PRESET_NAME_MAX, placeholder: t('preset.namePlaceholder'), spellcheck: false, onChange: event => setPresetName(event.target.value), onKeyDown: event => { if (event.key === 'Enter') save() } }),
            h('button', { type: 'button', className: 'lumina-button primary', disabled: presetName.trim() === '', onClick: save }, t('preset.save')))),
        h('div', { className: 'lumina-url-row' },
          h('div', { className: 'lumina-field' },
            h('label', { className: 'lumina-label', htmlFor: inputId }, t(`background.${type}Url`)),
            h('input', { id: inputId, className: 'lumina-input', type: 'url', value: url, placeholder: type === 'image' ? 'https://example.com/image.jpg' : 'https://example.com/background.mp4', onChange: event => setUrl(event.target.value), onKeyDown: event => { if (event.key === 'Enter') actions.loadRemote(type, url) } })),
          h('div', { className: 'lumina-url-actions' },
            h('button', { type: 'button', className: 'lumina-button primary', onClick: () => actions.loadRemote(type, url) }, t('background.loadUrl')),
            h('label', { className: 'lumina-file' }, t(`background.local${type === 'image' ? 'Image' : 'Video'}`),
              h('input', { type: 'file', accept: `${type}/*`, onChange: event => { actions.loadLocalFile(type, event.target.files[0]); event.target.value = '' } })))),
        h('p', { className: 'lumina-note' }, `${sourceName || source.preference} · ${t('background.remoteNote')}`),
        type === 'video' && h('div', { className: 'lumina-actions' },
          h('button', { type: 'button', className: 'lumina-button', onClick: actions.toggleVideo }, t(state.videoPlaying ? 'video.pause' : 'video.play')),
          h('span', { className: 'lumina-note' }, t(state.videoPlaying ? 'video.playing' : 'video.paused'))))
    }
    /* General settings keeps only the master toggle; the full panel lives in the
       dedicated settings.section tab, registered while the theme is enabled. */
    function LuminaGeneralRow({ useLumina, actions, t }) {
      const state = useLumina(value => value)
      return h('div', { className: 'lumina-settings' },
        h('style', null, SETTINGS_CSS),
        h('div', { className: 'lumina-settings-row' },
          h('div', null,
            h('div', { className: 'lumina-settings-title' }, t('settings.title')),
            h('div', { className: 'lumina-settings-description' }, t('settings.description')),
            state.preferences.enabled && h('div', { className: 'lumina-settings-description' }, t('settings.generalHint'))),
          h('div', { className: 'lumina-settings-actions' },
            h(Switch, { checked: state.preferences.enabled, onChange: value => actions.setPreferences({ enabled: value }), label: t('settings.enabled') }))))
    }
    function LuminaSectionIcon({ size, active }) {
      return h('svg', { width: size, height: size, viewBox: '0 0 36 36', fill: 'none', 'aria-hidden': true, style: { opacity: active ? 1 : 0.72 } },
        h('circle', { cx: 18, cy: 15, r: 7, fill: '#8eb9d6' }),
        h('path', { d: 'M5 25C10 20 14 20 18 24C22 28 26 27 31 22', stroke: 'currentColor', strokeWidth: 1.6, strokeLinecap: 'round' }),
        h('path', { d: 'M8 29H28', stroke: 'currentColor', strokeWidth: 1.6, strokeLinecap: 'round' }),
        h('path', { d: 'M27 4L28.2 6.8L31 8L28.2 9.2L27 12L25.8 9.2L23 8L25.8 6.8L27 4Z', fill: 'currentColor' }))
    }
    function LuminaSection({ useLumina, actions, t }) {
      const state = useLumina(value => value)
      return h('div', { className: 'lumina-settings lumina-page' },
        h('style', null, SETTINGS_CSS),
        !state.ready
          ? h('div', { className: 'lumina-note' }, t('settings.loading'))
          : h('div', { className: 'lumina-panel' },
            h(Notice, { notice: state.notice, onDismiss: actions.dismissNotice, t }),
            h('section', { className: 'lumina-section' },
              h('div', { className: 'lumina-section-title' }, t('background.title')),
              h('div', { className: 'lumina-section-description' }, t('background.localNote')),
              h(Segmented, {
                value: state.preferences.media, label: t('background.title'),
                options: [{ value: 'image', label: t('background.image') }, { value: 'video', label: t('background.video') }],
                onChange: media => actions.setPreferences({ media }),
              }),
              state.preferences.media !== 'solid' && h(SourceEditor, { key: state.preferences.media, type: state.preferences.media, state, actions, t }),
              h('div', { className: 'lumina-actions' }, h('button', { type: 'button', className: 'lumina-button', onClick: actions.cleanupMedia }, t('action.cleanupMedia')))),
            h(PaletteEditor, { state, actions, t }),
            h('section', { className: 'lumina-section' },
              h('div', { className: 'lumina-section-title' }, t('opacity.title')),
              h(Range, { label: t('opacity.surface'), description: t('opacity.surfaceDescription'), value: state.preferences.surface, min: 60, max: 100, onChange: value => actions.setPreferences({ surface: value }) }),
              h(Range, { label: t('opacity.textSurface'), description: t('opacity.textDescription'), value: state.preferences.textSurface, min: 60, max: 100, disabled: !state.preferences.protection, onChange: value => actions.setPreferences({ textSurface: value }) }),
              h(Range, { label: t('opacity.blur'), value: state.preferences.blur, min: 0, max: 20, unit: ' px', onChange: value => actions.setPreferences({ blur: value }) }),
              h(Range, { label: t('opacity.shade'), value: state.preferences.shade, min: 0, max: 70, onChange: value => actions.setPreferences({ shade: value }) }),
              state.preferences.protection && state.preferences.textSurface < 70 && h('p', { className: 'lumina-warning' }, t('opacity.warning')),
              h('div', { className: 'lumina-preference' },
                h('div', null, h('div', null, t('opacity.protection')), h('div', { className: 'lumina-section-description' }, t('opacity.protectionDescription'))),
                h(Switch, { checked: state.preferences.protection, onChange: value => actions.setPreferences({ protection: value }), label: t('opacity.protection') })),
              h('div', { className: 'lumina-preference' },
                h('div', null, h('div', null, t('video.autoplay')), h('div', { className: 'lumina-section-description' }, t('video.autoplayDescription'))),
                h(Switch, { checked: state.preferences.autoplay && !state.reducedMotion, onChange: actions.setAutoplay, label: t('video.autoplay'), disabled: state.reducedMotion })))))
    }

    return {
      inject: ['theme', 'slots', 'locale', 'configForms'],
      apply(ctx) {
        ctx.effect(() => ctx.locale.register(NS, { en, zh }), 'lumina-theme: dictionaries')
        const controller = createLuminaController(ctx)
        ctx.effect(() => () => controller.dispose(), 'lumina-theme: controller disposal')
        ctx.effect(() => {
          const t = ctx.locale.bind(NS)
          const inject = () => ({ hooks: { lumina: controller.observable }, actions: controller.actions })
          ctx.slots.inject('settings.general.item', () => ctx.slots.register({
            name: 'settings.general.item', id: 'lumina-theme', order: 14, locale: NS, inject,
          }, LuminaGeneralRow))
          ctx.slots.inject('conversation.hero.frame', () => ctx.slots.register({
            name: 'conversation.hero.frame', id: 'lumina-theme-background', inject,
          }, LuminaFrame))
          /* The detailed tab exists only while the theme is enabled; General keeps the sole toggle. */
          let pageOff = null
          const syncPage = () => {
            const snap = controller.observable.getSnapshot()
            const shouldShow = snap.ready && snap.preferences.enabled
            if (shouldShow === (pageOff !== null)) return
            if (shouldShow) {
              const section = ctx.slots.inject('settings.section', () => ctx.slots.register({
                name: 'settings.section', id: 'lumina-theme', order: 14, locale: NS, label: () => t('settings.title'), inject,
              }, LuminaSection))
              const icon = ctx.slots.inject('settings.section.icon', () => ctx.slots.register({
                name: 'settings.section.icon', id: 'lumina-theme',
              }, LuminaSectionIcon))
              pageOff = () => { section(); icon() }
            } else { pageOff(); pageOff = null }
          }
          const off = controller.observable.subscribe(syncPage)
          syncPage()
          return () => { off(); if (pageOff !== null) pageOff() }
        }, 'lumina-theme: settings and conversation layers')
      },
    }
  },
})
