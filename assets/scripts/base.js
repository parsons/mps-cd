// For per-direction safe areas.
const updateRotation = () => {
	for (const [property, angle] of [['--clockwise', 270], ['--counter-clockwise', 90]])
		document.documentElement.style.setProperty(property, screen.orientation?.angle === angle ? 'true' : '')
}

updateRotation()

screen.orientation?.addEventListener('change', updateRotation)
