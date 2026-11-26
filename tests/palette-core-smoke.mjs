import assert from 'node:assert/strict'
import fs from 'node:fs'
import vm from 'node:vm'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const source = fs.readFileSync(path.join(root, 'client.js'), 'utf8')
const instrumented = source.replace(
  "    return {\n      inject: ['theme', 'slots', 'locale', 'configForms'],",
  `    globalThis.__luminaTest = {
      hexToRgb, rgbToOklch, oklchToHex, contrastRatio, mixColors, buildPaletteTokens,
      extractColorAnalysis, generatePalettes, sourceFromPreference,
      DEFAULT_FIELDS, DEFAULT_PREFERENCES, PALETTE_KEYS, COLOR_FIELD, en, zh,
    }
    return {
      inject: ['theme', 'slots', 'locale', 'configForms'],`,
)
assert.notEqual(instrumented, source, 'Test instrumentation must find the Client return')

const context = vm.createContext({
  console,
  URL,
  encodeURIComponent,
  window: {
    __ModuleLoader__: {
      load({ factory }) {
        return factory(name => {
          assert.equal(name, 'react')
          return { createElement: () => null }
        })
      },
    },
  },
})
vm.runInContext(instrumented, context, { filename: 'lumina-client-instrumented.js' })
const core = context.__luminaTest
assert.equal(core.DEFAULT_FIELDS.light.accent, '#386b8c')
assert.equal(core.DEFAULT_FIELDS.dark.accent, '#8eb9d6')
assert.deepEqual(Object.keys(core.en).sort(), Object.keys(core.zh).sort(), 'Locale dictionaries must carry the same keys')

for (const hex of ['#000000', '#ffffff', '#386b8c', '#8eb9d6', '#c7825a']) {
  const rgb = core.hexToRgb(hex)
  const lab = core.rgbToOklch(rgb.r, rgb.g, rgb.b)
  const roundtrip = core.hexToRgb(core.oklchToHex(lab.L, lab.C, lab.h))
  const actual = Object.values(roundtrip)
  const expected = Object.values(rgb)
  assert.ok(actual.every((value, index) => Math.abs(value - expected[index]) <= 1), `RGB roundtrip failed for ${hex}`)
}

function solidPixelData(r, g, b) {
  const data = new Uint8ClampedArray(64 * 64 * 4)
  for (let index = 0; index < data.length; index += 4) {
    data[index] = r
    data[index + 1] = g
    data[index + 2] = b
    data[index + 3] = 255
  }
  return { data }
}
function blockPixelData() {
  const colors = [[32, 90, 180], [210, 75, 60], [240, 220, 105], [40, 130, 90]]
  const data = new Uint8ClampedArray(64 * 64 * 4)
  for (let y = 0; y < 64; y += 1) {
    for (let x = 0; x < 64; x += 1) {
      const color = colors[(y >= 32 ? 2 : 0) + (x >= 32 ? 1 : 0)]
      const index = (y * 64 + x) * 4
      data[index] = color[0]
      data[index + 1] = color[1]
      data[index + 2] = color[2]
      data[index + 3] = 255
    }
  }
  return { data }
}

assert.ok(core.extractColorAnalysis(solidPixelData(20, 28, 36)).medianLightness < 0.58)
assert.ok(core.extractColorAnalysis(solidPixelData(238, 242, 235)).medianLightness > 0.62)
assert.equal(core.extractColorAnalysis(solidPixelData(128, 128, 128)).accent, null)
const colorful = core.extractColorAnalysis(blockPixelData())
assert.ok(colorful.accent !== null)
assert.ok(colorful.clusters.length >= 4)
const generated = core.generatePalettes(colorful)
for (const scheme of ['light', 'dark']) {
  const fields = generated[scheme]
  for (const key of core.PALETTE_KEYS) assert.match(fields[key], /^#[0-9a-f]{6}$/)
  for (const key of ['primary', 'secondary', 'accent']) {
    for (const background of ['base', 'surface']) {
      assert.ok(core.contrastRatio(fields[key], fields[background]) >= 4.49, `${scheme}/${key} on ${background}`)
    }
  }
  const soft = core.mixColors(fields.surface, fields.accent, scheme === 'light' ? 0.13 : 0.17)
  assert.ok(core.contrastRatio(fields.accent, soft) >= 4.49, `${scheme} soft accent`)
  core.buildPaletteTokens(fields, scheme)
}

assert.equal(core.sourceFromPreference('preset:daylight', 'image').id, 'daylight')
assert.equal(core.sourceFromPreference('preset:nightcity', 'image').url, '/lumina-theme/preset/nightcity.jpg')
assert.equal(core.sourceFromPreference('preset:kk8t46', 'image').id, 'daylight', 'Video presets must not become image sources')
assert.equal(core.sourceFromPreference('preset:daylight', 'video').id, 'kk8t46')
assert.equal(core.sourceFromPreference('url:https://example.com/a b.jpg', 'image').url, 'https://example.com/a%20b.jpg')
assert.equal(core.sourceFromPreference('url:javascript:alert(1)', 'image').id, 'daylight')
assert.equal(core.sourceFromPreference('local', 'image').id, 'daylight', 'Durable local markers need a runtime object URL')
const storedName = 'image-123e4567-e89b-12d3-a456-426614174000.png'
assert.equal(core.sourceFromPreference(`stored:${storedName}`, 'image').url, `/lumina-theme/media/${storedName}`)
assert.equal(core.sourceFromPreference('stored:../../evil.png', 'image').id, 'daylight', 'Stored names must be validated')

const manifest = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'))
assert.equal(manifest.version, '0.1.0')
for (const file of manifest.files) {
  if (file.includes('*')) continue
  assert.ok(fs.existsSync(path.join(root, file)), `Missing packaged file: ${file}`)
}
for (const locale of ['en', 'zh']) {
  const data = JSON.parse(fs.readFileSync(path.join(root, 'locale', `${locale}.json`), 'utf8'))
  assert.ok(data.meta.title)
  assert.ok(data.meta.description)
  assert.equal(data.meta.detail, undefined, 'This version intentionally ships no detail-image document')
}
assert.ok(!source.includes("require('@deepseek-ai"), 'Dynamic Client must not import Harness Client packages')
assert.ok(!source.includes('document.body'), 'Background and settings must not append to document.body')
console.log('Lumina core algorithms, sources, locales, and package checks: OK')
