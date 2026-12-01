import test from 'node:test'
import assert from 'node:assert/strict'
import { robotComponents, robotMissions, robotSlots } from '../src/data/robotLab.js'
import { assessRobot, compatibleSockets, emptyAssembly, validateInstallation } from '../src/game/robotLabLogic.js'
import { useRobotLab } from '../src/composables/useRobotLab.js'

const workingRobot = { head: 'nexo', body: 'volt', arms: 'flux', legs: 'orbi' }

test('an empty chassis cannot complete the mission', () => {
  const result = assessRobot(emptyAssembly())
  assert.equal(result.complete, false)
  assert.equal(result.success, false)
})

test('connector compatibility and build order apply to every install', () => {
  assert.equal(validateInstallation(emptyAssembly(), 'zyron', 'body').ok, false)
  assert.equal(validateInstallation(emptyAssembly(), 'volt', 'head').ok, false)
  assert.equal(validateInstallation(emptyAssembly(), 'orbi', 'legs').ok, false)
  assert.equal(validateInstallation({ ...emptyAssembly(), body: 'volt' }, 'nexo', 'head').ok, false)
  const assembly = emptyAssembly()
  for (const [slot, part] of [['body', 'volt'], ['legs', 'orbi'], ['arms', 'flux'], ['head', 'nexo']]) {
    assert.equal(validateInstallation(assembly, part, slot).ok, true)
    assembly[slot] = part
  }
  assert.equal(assessRobot(assembly).success, true)
})

test('compatible decoys install but fail the relevant mission requirement', () => {
  for (const [slot, part, check] of [['head', 'halo', 'obstacles'], ['legs', 'vela', 'movement'], ['arms', 'axion', 'cargo'], ['body', 'luma', 'power']]) {
    const assembly = { ...workingRobot, [slot]: null }
    assert.equal(validateInstallation(assembly, part, slot).ok, true)
    const result = assessRobot({ ...workingRobot, [slot]: part })
    assert.equal(result.success, false)
    assert.equal(result.checks.find(item => item.id === check).ok, false)
  }
})

test('only one complete configuration satisfies both roles’ requirements', () => {
  const solutions = []
  for (const body of ['zyron', 'volt', 'luma']) for (const head of ['nexo', 'halo']) for (const arms of ['flux', 'axion']) for (const legs of ['orbi', 'vela']) {
    const assembly = { body, head, arms, legs }
    if (assessRobot(assembly).success) solutions.push(assembly)
  }
  assert.deepEqual(solutions, [{ body: 'volt', head: 'nexo', arms: 'flux', legs: 'orbi' }])
})

test('the bakery mission rewards precise placement and scores the energy limit separately from supply', () => {
  const bakery = robotMissions.find(mission => mission.id === 'bakery')
  const bakeryRobot = { ...workingRobot, head: 'halo', arms: 'axion' }
  const result = assessRobot(bakeryRobot, bakery)
  assert.equal(result.score, 100)
  assert.equal(result.success, true)
  assert.deepEqual(assessRobot(bakeryRobot, bakery), result)
  assert.equal(assessRobot(workingRobot, bakery).score, 50)

  const weakSource = assessRobot({ ...bakeryRobot, body: 'luma' }, bakery)
  assert.equal(weakSource.checks.find(check => check.id === 'budget').ok, true)
  assert.equal(weakSource.checks.find(check => check.id === 'power').ok, false)
  assert.equal(weakSource.score, 75)
})

test('the guide socket map uses the same compatibility rules as installation', () => {
  for (const part of robotComponents) {
    const sockets = compatibleSockets(part)
    const assembly = { ...workingRobot }
    for (const slot of robotSlots) {
      assembly[slot.id] = null
      assert.equal(sockets.includes(slot), validateInstallation(assembly, part.id, slot.id).ok)
      assembly[slot.id] = workingRobot[slot.id]
    }
  }
  assert.deepEqual(compatibleSockets(robotComponents.find(part => part.id === 'zyron')), [])
})

test('rejected installs preserve the build', () => {
  const lab = useRobotLab('builder')
  lab.selectedComponent.value = 'volt'
  lab.selectedSlot.value = 'body'
  lab.install()
  lab.selectedComponent.value = 'zyron'
  lab.install()
  assert.deepEqual(lab.assembly.value, { ...emptyAssembly(), body: 'volt' })
  assert.equal(lab.feedback.value.tone, 'caution')
})

test('replacing a weak source repairs the mission; removal and restart clear completion', () => {
  const lab = useRobotLab('builder')
  for (const [slot, part] of [['body', 'luma'], ['legs', 'orbi'], ['arms', 'flux'], ['head', 'nexo']]) {
    lab.selectedComponent.value = part
    lab.selectedSlot.value = slot
    lab.install()
  }
  lab.runTest()
  assert.equal(lab.completed.value, false)
  assert.equal(lab.testResult.value.checks.find(item => item.id === 'power').ok, false)
  lab.selectedComponent.value = 'volt'
  lab.selectedSlot.value = 'body'
  lab.install()
  assert.equal(lab.testResult.value, null)
  lab.runTest()
  assert.equal(lab.completed.value, true)
  lab.remove('head')
  assert.equal(lab.completed.value, false)
  assert.equal(lab.readyToTest.value, false)
  assert.equal(lab.assembly.value.body, 'volt')
  lab.reset()
  assert.deepEqual(lab.assembly.value, emptyAssembly())
  assert.equal(lab.stage.value, 'workbench')
  assert.equal(lab.installedCount.value, 0)
})
