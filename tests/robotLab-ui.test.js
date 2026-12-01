import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { parse, compileScript } from '@vue/compiler-sfc'
import { createRenderer, nextTick } from 'vue'
import { robotComponents, robotMissions, robotSlots, reflectionQuestions } from '../src/data/robotLab.js'

// Mount the actual compiled Vue interface in a lightweight host. No browser or new dependency.
const moduleCache = new Map()
function componentUrl(file) {
  if (moduleCache.has(file)) return moduleCache.get(file)
  const { descriptor } = parse(readFileSync(file, 'utf8'), { filename: file })
  let code = compileScript(descriptor, { id: file, inlineTemplate: true }).content
  code = code.replaceAll('import.meta.env.BASE_URL', JSON.stringify('/capstone-thesis/'))
  for (const match of [...code.matchAll(/from\s+(['"])([^'"]+)\1/g)]) {
    const specifier = match[2]
    const target = specifier === 'vue' ? import.meta.resolve('vue') : specifier.endsWith('.vue') ? componentUrl(resolve(dirname(file), specifier)) : pathToFileURL(resolve(dirname(file), specifier)).href
    code = code.replace(match[0], `from ${JSON.stringify(target)}`)
  }
  const url = 'data:text/javascript;base64,' + Buffer.from(code).toString('base64')
  moduleCache.set(file, url)
  return url
}
function createHost() {
  const node = (type, text = '') => ({
    type, text, children: [], props: {}, style: {}, parent: null,
    get options() { return this.children.filter(child => child.type === 'option') },
    addEventListener() {}, removeEventListener() {}, focus() {}, scrollIntoView() {}
  })
  const insert = (el, parent, anchor) => {
    if (el.parent) el.parent.children.splice(el.parent.children.indexOf(el), 1)
    el.parent = parent
    const index = parent.children.indexOf(anchor)
    parent.children.splice(index < 0 ? parent.children.length : index, 0, el)
  }
  const renderer = createRenderer({
    createElement: type => node(type), createText: text => node('#text', text), createComment: text => node('#comment', text),
    setText: (el, text) => { el.text = text }, setElementText: (el, text) => { el.text = text; el.children = [] },
    patchProp: (el, key, old, value) => { el.props[key] = value; if (key === 'value') el._value = value }, insert,
    remove(el) { el.parent?.children.splice(el.parent.children.indexOf(el), 1) }, parentNode: el => el.parent,
    nextSibling(el) { return el.parent?.children[el.parent.children.indexOf(el) + 1] }, querySelector: () => null, setScopeId() {},
    insertStaticContent(html, parent, anchor) { const el = node('#static', html); insert(el, parent, anchor); return [el, el] }
  })
  return { renderer, root: node('root') }
}

// Each mounted role receives its own window and storage events from writes in the other window.
function createBrowser() {
  const values = new Map()
  const tabs = new Set()
  return search => {
    const events = new Map()
    const tab = {
      location: { search },
      localStorage: {
        getItem: key => values.get(key) ?? null,
        setItem(key, value) {
          if (values.get(key) === value) return
          values.set(key, value)
          for (const other of tabs) if (other !== tab) other.dispatch('storage', { key })
        }
      },
      addEventListener(type, listener) { events.set(type, listener) },
      removeEventListener(type) { events.delete(type) },
      dispatch(type, event) { events.get(type)?.(event) }
    }
    tabs.add(tab)
    return tab
  }
}

test('the separate role URLs share assembly, tests, and mission progress across tabs and refreshes', async () => {
  const RobotLab = (await import(componentUrl(resolve('src/components/RobotLab.vue')))).default
  const browser = createBrowser()
  const labUrl = '?prototype=robot-lab'
  const all = el => [el, ...el.children.flatMap(all)]
  function mount(search) {
    const { renderer, root } = createHost()
    globalThis.window = browser(search)
    globalThis.document = { title: 'Capstone Thesis' }
    const app = renderer.createApp(RobotLab)
    app.mount(root)
    const find = predicate => all(root).find(predicate)
    const text = () => all(root).map(el => el.text).join(' ')
    const button = label => find(el => el.type === 'button' &&
      (all(el).map(child => child.text).filter(Boolean).join(' ') === label || el.props['aria-label'] === label))
    const click = async (label) => {
      const control = typeof label === 'function' ? find(label) : button(label)
      assert(control, 'Expected control to exist: ' + label)
      assert(!control.props.disabled, 'Expected control to be enabled: ' + label)
      await control.props.onClick()
      await nextTick()
    }
    const socket = label => click(el => el.props.class?.split(' ').includes('socket-button') && el.children.some(child => child.text === label))
    const install = async (part, destination, action = 'Install component') => {
      await click('Select ' + part)
      await socket(destination)
      await click(action)
    }
    return { app, find, text, click, socket, install, button, title: document.title }
  }

  const lobby = mount(labUrl)
  for (const id of ['builder', 'component-guide']) {
    assert(lobby.find(el => el.type === 'a' && el.props.href.endsWith(labUrl + '&role=' + id) && el.props.target === '_blank'))
  }
  lobby.app.unmount()

  const builderUrl = labUrl + '&role=builder'
  const guideUrl = labUrl + '&role=component-guide'
  let guide = mount(guideUrl)
  let builder = mount(builderUrl)
  assert.equal(builder.title, 'Builder — Robot Lab')
  assert.equal(guide.title, 'Component Guide — Robot Lab')
  assert.match(builder.text(), /Handle with care\./)
  assert.match(guide.text(), /Handle with care\./)
  assert.match(builder.text(), /1\. Choose a component\. 2\. Choose a socket\. 3\. Install it\./)
  assert(builder.button('Test robot').props.disabled)
  assert(!guide.find(el => el.type === 'button'))
  for (const part of robotComponents) {
    assert(!builder.text().includes(part.function))
    assert(guide.text().includes(part.function))
  }
  assert(!builder.text().includes(robotMissions[0].guideTip))
  assert(guide.text().includes(robotMissions[0].guideTip))
  assert.match(guide.text(), /Supplies 8 units.*Fits Body \/ Power/)
  assert.match(guide.text(), /Uses 1 unit.*Fits Head \/ Control/)
  assert.match(guide.text(), /No socket on this chassis/)
  const guideSockets = () => guide.find(el => el.props['aria-label'] === 'Installed components by socket')
  const shownInGuide = () => all(guideSockets()).map(el => el.text).join(' ')
  for (const slot of robotSlots) assert(shownInGuide().includes(slot.label))
  assert(!all(guideSockets()).some(el => el.type === 'button'))

  await builder.click('Select Zyron Core')
  await builder.socket('Body / Power')
  assert.match(builder.text(), /Zyron Core cannot connect to Body \/ Power/)
  assert(builder.button('Install component').props.disabled)
  assert.doesNotMatch(shownInGuide(), /Zyron Core/)
  await builder.click('Select Luma Capsule')
  assert.doesNotMatch(builder.text(), /Zyron Core cannot connect/)
  assert(!builder.button('Install component').props.disabled)
  await builder.click('Install component')
  assert.match(shownInGuide(), /Body \/ Power Luma Capsule/)

  // Reopening either URL restores the latest mission and installed parts.
  guide.app.unmount()
  guide = mount(guideUrl)
  builder.app.unmount()
  builder = mount(builderUrl)
  assert.match(shownInGuide(), /Body \/ Power Luma Capsule/)
  assert(builder.find(el => el.props['aria-label'] === '1 of 4 modules installed'))

  await builder.install('Orbi Motor', 'Legs / Movement')
  await builder.install('Flux Stabilizer', 'Arms / Tools')
  await builder.install('Nexo Sensor', 'Head / Control')
  await builder.click('Test robot')
  for (const tab of [builder, guide]) {
    assert.match(tab.text(), /75 \/ 100 points/)
    assert.match(tab.text(), /The power source cannot cover the installed load/)
  }
  await builder.install('Volt Cell', 'Body / Power', 'Replace component')
  assert.match(shownInGuide(), /Body \/ Power Volt Cell/)
  assert.doesNotMatch(guide.text(), /Field test results/)
  await builder.socket('Head / Control')
  await builder.click('Remove Nexo Sensor from Head / Control')
  assert.match(shownInGuide(), /Head \/ Control Empty socket/)
  assert(builder.button('Test again').props.disabled)
  await builder.install('Nexo Sensor', 'Head / Control')
  await builder.click('Test again')
  assert.match(guide.text(), /100 \/ 100 points/)
  await builder.click('Finish mission with this score')
  assert.match(guide.text(), /Reflecting on the mission/)
  for (const question of reflectionQuestions) assert(builder.text().includes(question))

  await builder.click('Go to the next mission')
  for (const tab of [builder, guide]) assert.match(tab.text(), /Ready, set, bake\./)
  assert(guide.text().includes(robotMissions[1].guideTip))
  assert.doesNotMatch(shownInGuide(), /Volt Cell/)
  assert(!guide.find(el => el.type === 'button'))

  await builder.install('Volt Cell', 'Body / Power')
  await builder.install('Orbi Motor', 'Legs / Movement')
  await builder.install('Axion Joint', 'Arms / Tools')
  await builder.install('Nexo Sensor', 'Head / Control')
  await builder.click('Test robot')
  assert.match(guide.text(), /75 \/ 100 points/)
  await builder.click('Finish mission with this score')
  await builder.click('See both mission results')
  builder.app.unmount()
  builder = mount(builderUrl)
  assert.match(builder.text(), /Both missions complete/)
  assert.match(builder.text(), /100 \/ 100 points/)
  assert.match(builder.text(), /75 \/ 100 points/)
  assert.match(guide.text(), /Both missions complete/)
  await builder.click('Play again')
  assert.match(guide.text(), /Handle with care\./)
  assert.doesNotMatch(shownInGuide(), /Volt Cell/)
  assert.doesNotMatch(guide.text(), /Field test results/)
  builder.app.unmount()
  guide.app.unmount()
})
