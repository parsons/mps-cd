import puppeteer from 'puppeteer'

const browser = await puppeteer.launch()
const page = await browser.newPage()
console.log(await browser.version())
console.log(await page.evaluate(() => ({
	gridLanes: CSS.supports('display', 'grid-lanes'),
	masonry: CSS.supports('display', 'masonry'),
	masonryRows: CSS.supports('grid-template-rows', 'masonry'),
	flowTolerance: CSS.supports('flow-tolerance', 'normal'),
	itemTolerance: CSS.supports('item-tolerance', 'normal'),
	gridLanesDirection: CSS.supports('grid-lanes-direction', 'row'),
	randomShared: CSS.supports('order', 'random(element-shared, 1, 5, 1)'),
	randomBy: CSS.supports('order', 'random(1, 5, by 1)'),
	randomStep: CSS.supports('order', 'random(1, 5, 1)'),
	randomIdent: CSS.supports('order', 'random(--shift element-shared, 1, 5, by 1)'),
})))
await browser.close()
