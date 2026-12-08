import { imageDimensionsFromStream } from 'image-dimensions'
import { load } from 'js-yaml'
import { pathToFileURL } from 'node:url'
import { randomInt } from 'node:crypto'
import { RenderPlugin } from '@awesome.me/buildawesome'
import fs from 'node:fs'
import Image from '@11ty/eleventy-img'
import markdownIt from 'markdown-it'
import path from 'node:path'
import pngToIco from 'png-to-ico'
import puppeteer from 'puppeteer'

const toRelative = (from, target) => {
	const directory = from.endsWith('/') ? from : path.dirname(from)
	const relative = path.relative(directory, target) || '.'

	return target.endsWith('/') ? `${relative}/` : relative
}

// Cache for faster local serving.
const outputDir = '.cache/'

export default (config) => {
	// Allow local IP/hostname for `--serve`.
	config.setServerOptions({ host: '0.0.0.0', allowedHosts: ['.local'] })

	// Set common base layout for everything.
	config.addGlobalData('layout', 'base.liquid')

	// Base URL for `og:image` and the sitemap; CI passes the Pages URL, including any custom domain.
	config.addGlobalData('site', process.env.SITE_URL || 'http://localhost')

	config.addPassthroughCopy({ 'assets/icons/favicon.svg': '/favicon.svg' })
	config.addPassthroughCopy('assets/styles/reset.css')

	// Try to future-proof `styles.liquid` for eventual rename:
	// https://github.com/11ty/eleventy-plugin-bundle/blob/main/src/BundlePlucker.js#L8-L12
	config.addBundle('css', {
		bundleHtmlContentFromSelector: 'style[buildawesome:bucket="components"]',
		toFileDirectory: 'assets/styles',
	})

	config.addBundle('page', {
		bundleHtmlContentFromSelector: 'style[buildawesome:bucket="page"]',
		transforms: [(content) => `@layer page {\n${content}\n}`],
	})

	// Component JS, as a file.
	config.addBundle('scripts', {
		bundleHtmlContentFromSelector: 'script[buildawesome:bucket="components"]',
		outputFileExtension: 'js',
		toFileDirectory: 'assets/scripts',
	})

	// Small per-page JS, inline.
	config.addBundle('js', { bundleHtmlContentFromSelector: 'script[buildawesome:bucket="page"]' })
	// Full rebuilds are needed for re-bundling.
	config.addWatchTarget('**/*.css', { resetConfig: true })
	config.addWatchTarget('**/*.js', { resetConfig: true })
	config.addWatchTarget('**/*.svg', { resetConfig: true })

	config.addPlugin(RenderPlugin) // To render out bundled CSS/JS.
	config.addExtension(['css', 'js'], { compile: (content) => () => content }) // Read CSS/JS as-is with `renderFile`.

	// More ergonomic data.
	config.addDataExtension('yaml', (contents) => load(contents))

	const markdown = markdownIt({
		breaks:      true,
		html:        true,
		linkify:     true,
		typographer: true,
	})

	markdown.linkify.set({ fuzzyLink: true }) // Allow “fuzzy” links, ex: example.com

	// Make it available in the templates. (Using regular functions for `this`.)
	config.addFilter('markdown', async function (content) {
		return markdown.render(await this.liquid.parseAndRender(content, this.context.environments))
	})

	// Override filter with relative URLs, for portability.
	config.addFilter('url', function (target) {
		return toRelative(this.page.url, target)
	})

	// CSS and JS bundle placeholders resolve to `/assets/...`; `/.` gets the root prefix without a trailing slash.
	config.addShortcode('getBundleFileUrl', (() => {
		const url = config.getFilter('url')
		const getBundleFileUrl = config.getShortcode('getBundleFileUrl')

		return function (...args) {
			return url.call(this, '/.') + getBundleFileUrl.call(this, ...args)
		}
	})())

	// Per-build shuffling for some base randomness.
	config.addFilter('shuffle', (items) => {
		const shuffled = [...items]

		for (let index = shuffled.length - 1; index > 0; index--)
			shuffled[index] = shuffled.splice(randomInt(index + 1), 1, shuffled[index])[0]

		return shuffled
	})

	// Adds a `nobr` if there is a space (for names).
	config.addFilter('wordsNobr', (content) => String(content).includes(' ') ? `<nobr>${content}</nobr>` : content)

	// Wrap words for text-only clicks.
	config.addFilter('wordSpans', (() => {
		const parser = markdownIt('zero', { html: true }).enable(['html_inline', 'entity'])

		parser.renderer.rules.text = (tokens, index) => tokens[index].content.replace(/\S+/g, (word) => `<span>${parser.utils.escapeHtml(word)}</span>`)

		return (content) => parser.renderInline(String(content))
	})())

	// Inline SVGs.
	config.addShortcode('inlineSvg', async (svg) => (await Image(svg, { dryRun: true, formats: ['svg'] }))?.svg?.[0]?.buffer?.toString())

	// Resize images.
	config.addAsyncShortcode('resizedImg', async function (src, size) {
		const urlPath = '/assets/images/'

		// `eleventy-img` sizes by width only, so get the intrinsic separately.
		const { width: srcWidth, height: srcHeight } =
			await imageDimensionsFromStream(ReadableStream.from(fs.createReadStream(src)))

		const target = size
			? Math.round(
				(srcHeight > srcWidth
					? size * srcWidth / srcHeight // Portrait.
					: size // Landscape/square.
				) * 2) // 2× for display density.
			: null // No size, use original.

		// Generate `.webp` into the persistent cache; reused across builds when unchanged.
		const { url, width, height } = (await Image(src, {
			widths: [target],
			formats: ['webp'],
			outputDir,
			urlPath,
		})).webp[0]

		const [displayWidth, displayHeight] = [width, height].map((pixels) => Math.round(pixels / 2)) // Back to 1×.

		return `<img alt="" class="loading" decoding="async" height="${ displayHeight }" loading="lazy" src="${ toRelative(this.page.url, url) }" style="--ratio: ${ (displayWidth / displayHeight).toFixed(3) }" width="${ displayWidth }">`
	})

	// Meta sidecars for `og:image`.
	config.addTemplate('templates/meta.liquid', fs.readFileSync('templates/meta.liquid', 'utf8'), {
		buildawesomeComputed: { title: ({ meta }) => meta.data.title }, // Overrides the global, for `base.liquid`.
		buildawesomeExcludeFromCollections: true,
		pagination: {
			alias: 'meta',
			data: 'collections.all',
			size: 1,
		},
		permalink: ({ meta }) => `${meta.url}meta.html`,
	})

	config.addWatchTarget('templates/meta.liquid', { resetConfig: true }) // Read once, above.

	// Generate `robots.txt` and `sitemap.xml` on build.
	if (process.env.BUILDAWESOME_RUN_MODE === 'build') {

		config.addTemplate('robots.11ty.js', ({ site }) => [
			'User-agent: *',
			'Content-Signal: ai-train=no, search=yes, ai-input=yes',
			'Disallow: /*meta.html', // HTML sources for `og:image`.
			'',
			`Sitemap: ${site.replace(/\/$/, '')}/sitemap.xml`,
			'',
		].join('\n'), {
			buildawesomeExcludeFromCollections: true,
			dynamicPermalink: false,
			layout: false,
			permalink: '/robots.txt',
		})

		config.addTemplate('sitemap.11ty.js', ({ collections, site }) => [
			'<?xml version="1.0" encoding="utf-8"?>',
			'<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
			...collections.all
				.filter(({ url }) => url)
				.toSorted((a, b) => (a.data.order ?? 0) - (b.data.order ?? 0))
				.flatMap(({ url }) => {
					const location = new URL(`${site.replace(/\/$/, '')}${url}`).href

					return [
						'\t<url>',
						`\t\t<loc>${markdown.utils.escapeHtml(location)}</loc>`,
						'\t</url>',
					]
				}),
			'</urlset>',
			'',
		].join('\n'), {
			buildawesomeExcludeFromCollections: true,
			dynamicPermalink: false,
			layout: false,
			permalink: '/sitemap.xml',
		})
	}

	config.on('buildawesome.after', async ({ runMode, outputMode, results }) => {
		// Copy cached images into the real output after each build.
		if (fs.existsSync(outputDir))
			fs.cpSync(outputDir, path.join(config.directories.output, 'assets/images'), { recursive: true })

		// Generate legacy `favicon.ico` and `og:image` screenshots on build.
		if (runMode === 'build' && outputMode === 'fs') {
			const { png: [{ buffer }] } = await Image('assets/icons/favicon.svg', {
				dryRun: true,
				formats: ['png'],
				widths: [64],
			})

			fs.writeFileSync(path.join(config.directories.output, 'favicon.ico'), await pngToIco([buffer]))

			// Screenshot each `meta.html` sidecar to a `meta.png` beside it, 1800×945 for `og:image`.
			await using browser = await puppeteer.launch({ defaultViewport: { deviceScaleFactor: 3, height: 315, width: 600 } }) // Closes at the end of this block.

			await Promise.all(results
				.filter(({ outputPath }) => outputPath?.endsWith('meta.html'))
				.map(async ({ outputPath }) => {
					const page = await browser.newPage()

					await page.goto(pathToFileURL(outputPath).href) // Relative URLs (see `url` filter) mean no server is needed.
					await page.screenshot({ path: outputPath.replace(/html$/, 'png') })
				}))
		}
	})

	return {
		dir: {
			input: 'pages',
			output: '_site',

			// Relative to `input`.
			data: '../data',
			includes: '../templates/components',
			layouts: '../templates',
		},
	}
}
