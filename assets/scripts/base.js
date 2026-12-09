// For per-direction safe areas.
const updateRotation = () => {
	for (const [property, angle] of [['--safe--left', 270], ['--safe--right', 90]])
		document.documentElement.style.setProperty(property, screen.orientation?.angle === angle ? 'initial' : '')
}

updateRotation()

screen.orientation?.addEventListener('change', updateRotation)

// Remember this page for returning to Info.
const pageUrl = location.pathname + location.search

// Bundled scripts live in `assets/scripts/`, including on subdirectory deployments.
const siteRoot = new URL('../../', import.meta.url).pathname

// Removes folder from URL when browsing “Explore” so sharing goes to index.
const setHash = (id) => history.replaceState(history.state, '', id
	? `${siteRoot}${location.search}#${encodeURIComponent(id)}` : pageUrl)

// Fade images in when they load.
document.querySelectorAll('img.loading').forEach((img) =>
	img
		.decode()
		.catch(() => {})
		.finally(() => img.classList.remove('loading')),
)
