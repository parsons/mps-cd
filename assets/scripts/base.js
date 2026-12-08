// For per-direction safe areas.
const updateRotation = () => {
	for (const [property, angle] of [['--safe--left', 270], ['--safe--right', 90]])
		document.documentElement.style.setProperty(property, screen.orientation?.angle === angle ? 'initial' : '')
}

updateRotation()

screen.orientation?.addEventListener('change', updateRotation)

// Fade images in when they load.
document.querySelectorAll('img.loading').forEach((img) =>
	img
		.decode()
		.catch(() => {})
		.finally(() => img.classList.remove('loading')),
)
