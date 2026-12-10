> [!NOTE]
> This is an in-progress, ground-up rebuild of the [previous MPS CD site](https://github.com/parsons/mpscd.parsons.edu), for reasons of simplicity, flexibility, and longevity. More to come!

<br>

# MPS CD

This is the program site for [Parsons’ Master of Professional Studies in Communication Design (MPS CD)](https://www.newschool.edu/parsons/mps-communication-design/).

<br>

## The Setup

You will need `pnpm` [on your machine](https://pnpm.io/installation). Then run `pnpm install` once to grab our handful of [build dependencies](package.json).

The site is made with [Build Awesome](https://www.11ty.dev) (née Eleventy). The commented [config file](buildawesome.config.js) tells much of our story.

<br>

### Data

Our content is fully abstracted and separated into the [`data` folder](data/), organized in [YAML files](https://www.11ty.dev/docs/data-custom/#yaml) (over JSON) for commenting and syntax forgiveness—even our [Markdown text strings](data/text.yaml)!

We don’t need to generate/manage any project lists; files-in-folders builds our BA/11ty [global data](https://www.11ty.dev/docs/data-global/) schema via some [`buildawesomeComputed.js`](data/buildawesomeComputed.js) construction.

Original/high-res project images are included there too, for simplicity—they are then resized, as needed, on build.

<br>

### HTML

Pulling from this, our [pages](pages/) are strung together with some [components](templates/components/) using 11ty’s default `.liquid` [template engine](https://www.11ty.dev/docs/languages/liquid/) to generate good, old-fashioned, semantic HTML.

[Pages](pages/) and template [“sections”](templates/components/sections/) are singular/used once; [“blocks”](templates/components/blocks/) are looped/used multiple times. Everything is wrapped through the [`base.liquid`](/templates/base.liquid) layout.

<br>

### CSS

Our CSS is all native, too! We pull in a [reset](assets/styles/reset.css), using “BA” just to [bundle](https://www.11ty.dev/docs/plugins/bundle/) the [base styles](assets/styles/) listed in [`styles.liquid`](templates/components/styles.liquid) and at the start of component files ([like so](https://github.com/search?q=repo%3Aparsons%2Fmps-cd%20content%3A%22%3Cstyle%20buildawesome%3Abucket%3D%5C%22components%5C%22%3E%22&type=code)). These are output to [cascade layers](https://developer.mozilla.org/en-US/docs/Web/CSS/@layer) and [`@scope`](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@scope) targeting; the bundling gives us newly-hashed filenames each build. Page-specific styles/overrides are included inline (and unlayered) [on top](https://github.com/search?q=repo%3Aparsons%2Fmps-cd%20content%3A%22%3Cstyle%3E%22&type=code) of these.

Broadly, the site tries to embrace our current, modern CSS *renaissance*:

- [`@container` queries](https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_containment/Container_queries)
- [`@scope` targeting](https://developer.mozilla.org/en-US/docs/Web/CSS/@scope)
- [`@layer` cascade](https://developer.mozilla.org/en-US/docs/Web/CSS/@layer)
- [`grid-lanes` (née *masonry*)](https://webkit.org/blog/17660/introducing-css-grid-lanes/)
- [`anchor-name` positioning](https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_anchor_positioning)
- [`:has()` parent-selection](https://developer.mozilla.org/en-US/docs/Web/CSS/:has)
- [`::details-content`](https://developer.mozilla.org/en-US/docs/Web/CSS/::details-content)/[`content-visibility`](https://developer.mozilla.org/en-US/docs/Web/CSS/content-visibility)
- [`interactivity` in CSS](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/interactivity)
- [`text-box` trimming](https://developer.mozilla.org/en-US/docs/Web/CSS/text-box) 🥹
- [`color-mix()` blending](https://developer.mozilla.org/en-US/docs/Web/CSS/color_value/color-mix)
- [`@property` computation](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@property)
- [Native nesting](https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_nesting)
- [Logical properties](https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_logical_properties_and_values)
- [Copious variables](https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Cascading_variables/Using_custom_properties)
- A bit of [`round()`-ing](https://developer.mozilla.org/en-US/docs/Web/CSS/round)
- Even some [`random()` ordering](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Values/random)

…thus it will play best with recent, auto-updating Chrome/Safari/Firefox. What a time to be alive!

<br>

### JS

Our (pretty minimal) JS follows a similar strategy: some small shared utilities in [`base.js`](assets/scripts/base.js), a bundle for [a couple component-based](https://github.com/search?q=repo%3Aparsons%2Fmps-cd%20content%3A%22%3Cscript%20buildawesome%3Abucket%3D%5C%22components%5C%22%3E%22&type=code) enhancements, and a little [inline page script](https://github.com/search?q=repo%3Aparsons%2Fmps-cd%20content%3A%22%3Cscript%3E%22&type=code).

Javascript is really *optional*, though—our core site functionality should work without it! We make heavy use of recent, native HTML behaviors—[`details` groups](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/details#name), [`dialog` attributes](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/dialog#attributes), [`button` commands](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/button#command), etc. towards this. The best JS is the least JS!

<br>

### Etc.

Some other things to note:

- Some JS is used [to update](https://github.com/search?q=repo%3Aparsons%2Fmps-cd%20content%3A%22explore.addEventListener%28%27toggle%27%2C%20%28%7B%20target%20%7D%29%20%3D%3E%20%7B%22&type=code) [the URL](https://github.com/search?q=repo%3Aparsons%2Fmps-cd%20content%3A%22const%20openDialogFromHash%20%3D%20%28%29%20%3D%3E%20%7B%22&type=code) with the “Explore” (work examples) state—for sharing and such. On interior pages (like `curriculum/`) we remove the folder name so shared links will open on the landing/index.

- To avoid any ordering decisions/problems/ranking, we [shuffle](https://github.com/search?q=repo%3Aparsons%2Fmps-cd%20content%3A%22config.addFilter%28%27shuffle%27%2C%20%28items%29%20%3D%3E%20%7B%22&type=code) our [people and projects](https://github.com/search?q=repo%3Aparsons%2Fmps-cd%20content%3A%22%7C%20shuffle%20%25%7D%22&type=code) each time the site is built. This is also mixed up (visually) each load with some new, fancy [`random()` CSS](https://github.com/search?q=repo%3Aparsons%2Fmps-cd%20content%3A%22--random%3A%20random%281%2C%20sibling-count%28%29%2C%201%29%22&type=code).

- We’re all-in on [relative URLs](https://github.com/search?q=repo%3Aparsons%2Fmps-cd%20content%3A%22const%20toRelative%20%3D%20%28from%2C%20target%29%20%3D%3E%20%7B%22&type=code) with [`url`](https://github.com/search?q=repo%3Aparsons%2Fmps-cd%20content%3A%22config.addFilter%28%27url%27%2C%20function%20%28target%29%20%7B%22&type=code) and [`getBundleFileUrl`](https://github.com/search?q=repo%3Aparsons%2Fmps-cd%20content%3A%22config.addShortcode%28%27getBundleFileUrl%27%2C%20%28%28%29%20%3D%3E%20%7B%22&type=code) filter overrides, for dev/hosting ergonomics/portability. We also get [`SITE_URL`](https://github.com/search?q=repo%3Aparsons%2Fmps-cd%20content%3A%22SITE_URL%22%20NOT%20path%3A%2F%5EREADME%5C.md%24%2F&type=code) from the Pages CI, so things should “just work.”

- No asset production required! Each page [generates](https://github.com/search?q=repo%3Aparsons%2Fmps-cd%20content%3A%22templates%2Fmeta.liquid%22%20NOT%20path%3A%2F%5EREADME%5C.md%24%2F&type=code) its own `og:image` through a sidecar [`meta.liquid`](templates/meta.liquid)—which is saved to a PNG, on build, with [Puppeteer](https://pptr.dev/). (Everything is a web page, [indeed](https://typography-interaction-2627.github.io/topic/everything/)!)

- This currently uses a [`macos-latest`](https://github.com/search?q=repo%3Aparsons%2Fmps-cd%20content%3A%22macos-latest%22%20NOT%20path%3A%2F%5EREADME%5C.md%24%2F&type=code) CI runner, to get *Helvetica* for the `sans-serif` in the images. This seems to cause intermittent failures, [GitHub-side](https://github.com/actions/runner/issues/4833); using proper `@font-face` later will likely obviate.

- A legacy `favicon.ico` is likewise generated on build from the modern [`favicon.svg`](assets/icons/favicon.svg) using [`png-to-ico`](https://github.com/steambap/png-to-ico)—we’re all code, here.

- A `robots.txt` and `sitemap.xml` are also generated on deployment, via BA/11ty [virtual templates](https://www.11ty.dev/docs/virtual-templates/).

- Getting the “outline” look on a `stroke` SVG (our big “Apply” button) is unnecessarily complicated. To avoid expanding/baking the path in a new asset, we use an [SVG filter](https://developer.mozilla.org/en-US/docs/Web/SVG/Reference/Element/filter) in [`outline.liquid`](templates/components/outline.liquid). (I would *not* recommend this to others.)


<br>

## Development and Deployment

For local development, `pnpm serve` will build/serve the `_site` output right at `http://localhost/`.

For “production” deployment, the site is automatically [built/served on GitHub Pages](https://parsons.github.io/mps-cd/), via [an action/workflow](.github/workflows/build-deploy.yaml) when there are changes pushed to `main`.

<br>

## Use and Re-use

This repo is made <kbd>Public</kbd> (&thinsp;[*“source available”*](https://en.wikipedia.org/wiki/Source-available_software)&thinsp;) for personal and educational, non-commercial use, under the [CC BY-NC-SA 4.0 license](https://creativecommons.org/licenses/by-nc-sa/4.0/). Such as one might consider this “software,” it’s provided as-is and without any warranty. You’ve got this!

The [student work](data/students/) is shown under the [CC BY-NC-ND 4.0 license](http://creativecommons.org/licenses/by-nc-nd/4.0/), and all their respective rights are reserved.

<br>

## Questions

This iteration was put together by [@mfehrenbach](https://github.com/mfehrenbach), if anything else comes up!

✊
