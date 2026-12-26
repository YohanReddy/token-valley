// The loading screen. Everything heavy happens in short steps with a painted frame in between, so the coin keeps rolling.
const $ = (id: string) => document.getElementById(id)!
// nobody watches a tab in the background, so it builds straight through; the timer covers browsers that hold frames back
export const paint = () => document.hidden ? Promise.resolve() : new Promise<void>(r => { requestAnimationFrame(() => setTimeout(r)); setTimeout(r, 60) })
let last = performance.now()
export async function step(p: number, text?: string) {
  $('load').style.setProperty('--p', p as unknown as string); if (text) { $('loadmsg').textContent = text; performance.mark(text) }
  await paint(); last = performance.now()
}
// call this often; it only stops for breath when it has worked for a while
export const breathe = async (p: number) => { if (performance.now() - last > 80) await step(p) }
await step(.04)
