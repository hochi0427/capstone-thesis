import { computed, getCurrentScope, onScopeDispose, ref, shallowRef, watch } from 'vue'
import { robotMissions, robotSlots } from '../data/robotLab.js'
import { assessRobot, checkCompatibility, componentById, emptyAssembly, validateInstallation } from '../game/robotLabLogic.js'

const sessionKey = 'robot-lab:session:v1'

function newSession() {
  return { stage: 'workbench', missionIndex: 0, assembly: emptyAssembly(), tested: false, hasTested: false, finishedBuilds: [] }
}

export function useRobotLab(role, browser = globalThis.window) {
  const canEdit = role === 'builder'
  const storageUnavailable = ref(false)

  function readSession() {
    try {
      const saved = JSON.parse(browser?.localStorage.getItem(sessionKey) ?? 'null')
      if (saved && robotMissions[saved.missionIndex] &&
          ['workbench', 'reflection', 'summary'].includes(saved.stage) &&
          saved.assembly && Array.isArray(saved.finishedBuilds)) return saved
    } catch (error) {
      if (!(error instanceof SyntaxError)) storageUnavailable.value = true
    }
    return null
  }

  const session = shallowRef(readSession() ?? newSession())
  const stage = computed(() => session.value.stage)
  const missionIndex = computed(() => session.value.missionIndex)
  const mission = computed(() => robotMissions[missionIndex.value])
  const assembly = computed(() => session.value.assembly)
  const testResult = computed(() => session.value.tested ? assessRobot(assembly.value, mission.value) : null)
  const results = computed(() => session.value.finishedBuilds.map((build, index) => ({
    mission: robotMissions[index],
    result: assessRobot(build, robotMissions[index])
  })))
  const completed = computed(() => testResult.value?.success ?? false)
  const hasTested = computed(() => session.value.hasTested)
  const selectedComponent = ref(null)
  const selectedSlot = ref(null)
  const feedback = ref(null)
  const installedCount = computed(() => robotSlots.filter(slot => assembly.value[slot.id]).length)
  const selectedPart = computed(() => componentById[selectedComponent.value])
  const selectedSocket = computed(() => robotSlots.find(slot => slot.id === selectedSlot.value))
  const compatibility = computed(() => checkCompatibility(selectedPart.value, selectedSocket.value))
  const readyToTest = computed(() => installedCount.value === robotSlots.length)
  watch([selectedComponent, selectedSlot], () => { feedback.value = null }, { flush: 'sync' })

  function clearSelection() {
    selectedComponent.value = null
    selectedSlot.value = null
    feedback.value = null
  }

  function restoreSession() {
    const saved = readSession()
    if (storageUnavailable.value) return
    const next = saved ?? newSession()
    if (next.missionIndex !== missionIndex.value || next.stage !== stage.value) clearSelection()
    session.value = next
  }

  function receiveUpdate(event) {
    if (event.key === sessionKey || event.key === null) restoreSession()
  }

  if (role && browser && getCurrentScope()) {
    browser.addEventListener('storage', receiveUpdate)
    browser.addEventListener('pageshow', restoreSession)
    onScopeDispose(() => {
      browser.removeEventListener('storage', receiveUpdate)
      browser.removeEventListener('pageshow', restoreSession)
    })
  }

  function saveSession(changes) {
    session.value = { ...session.value, ...changes }
    try {
      browser?.localStorage.setItem(sessionKey, JSON.stringify(session.value))
    } catch {
      storageUnavailable.value = true
    }
  }

  function install() {
    if (!canEdit || stage.value !== 'workbench') return
    const result = validateInstallation(assembly.value, selectedComponent.value, selectedSlot.value)
    if (result.ok) {
      saveSession({ assembly: { ...assembly.value, [selectedSlot.value]: selectedComponent.value }, tested: false })
      selectedComponent.value = null
    }
    feedback.value = { tone: result.ok ? 'success' : 'caution', message: result.message }
  }

  function remove(slot) {
    if (!canEdit || stage.value !== 'workbench') return
    const part = componentById[assembly.value[slot]]
    if (!part) return
    saveSession({ assembly: { ...assembly.value, [slot]: null }, tested: false })
    feedback.value = { tone: 'neutral', message: `${part.name} returned to the shelf. Fill the empty socket before testing again.` }
  }

  function runTest() {
    if (!canEdit || stage.value !== 'workbench' || !readyToTest.value) return
    saveSession({ tested: true, hasTested: true })
    feedback.value = { tone: 'neutral', message: 'Field test recorded. Review the results together.' }
  }

  function finishMission() {
    if (!canEdit || stage.value !== 'workbench' || !testResult.value) return
    saveSession({ stage: 'reflection', finishedBuilds: [...session.value.finishedBuilds, assembly.value] })
  }

  function advance() {
    if (!canEdit || stage.value !== 'reflection') return
    if (missionIndex.value + 1 === robotMissions.length) {
      saveSession({ stage: 'summary' })
      return
    }
    clearSelection()
    saveSession({ ...newSession(), missionIndex: missionIndex.value + 1, finishedBuilds: session.value.finishedBuilds })
  }

  function reset() {
    if (!canEdit) return
    clearSelection()
    saveSession(newSession())
  }

  return {
    stage, mission, missionIndex, results, assembly, selectedComponent, selectedSlot, selectedSocket, selectedPart,
    compatibility, installedCount, readyToTest, completed, testResult, hasTested, feedback, storageUnavailable,
    finishMission, advance, install, remove, runTest, reset
  }
}
