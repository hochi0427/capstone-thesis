<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { discussionPrompts, playerRoles, pointsPerCheck, reflectionQuestions, robotComponents, robotMissions, robotSlots } from '../data/robotLab.js'
import { compatibleSockets, componentById } from '../game/robotLabLogic.js'
import { useRobotLab } from '../composables/useRobotLab.js'
import RobotIllustration from './RobotIllustration.vue'
import RobotModuleIcon from './RobotModuleIcon.vue'

const roleId = new URLSearchParams(window.location.search).get('role')
const role = playerRoles.find(item => item.id === roleId)
const isBuilder = role?.id === 'builder'

const {
  stage, mission, missionIndex, results, assembly, selectedComponent,
  selectedSlot, selectedSocket, selectedPart, compatibility, installedCount, readyToTest, completed, testResult, hasTested, feedback, storageUnavailable,
  finishMission, advance, install, remove, runTest, reset
} = useRobotLab(role?.id)
const feedbackTone = computed(() => {
  if (compatibility.value?.ok === false || feedback.value?.tone === 'caution') return 'caution'
  return feedback.value?.tone ?? (compatibility.value ? 'success' : 'neutral')
})
const installedParts = computed(() => new Set(Object.values(assembly.value)))
const selectedInstalledPart = computed(() => componentById[assembly.value[selectedSlot.value]])
const shelfParts = [...robotComponents].sort((a, b) => a.name.localeCompare(b.name, 'en'))
const guideParts = computed(() => shelfParts.map(part => ({
  ...part,
  socketLabels: compatibleSockets(part).map(slot => slot.label).join(', ')
})))
const missionHeading = ref(null)
const stageHeading = ref(null)
const resultHeading = ref(null)
const robotSockets = ref(null)
const labUrl = `${import.meta.env.BASE_URL}?prototype=robot-lab`
const thesisUrl = `${import.meta.env.BASE_URL}?milestone=5`

let previousTitle
onMounted(() => { previousTitle = document.title; document.title = role ? `${role.name} — Robot Lab` : 'Robot Lab — A Collaborative Robot Building Game' })
onBeforeUnmount(() => { document.title = previousTitle })
if (isBuilder) watch([stage, missionIndex], () => {
  const heading = stage.value === 'workbench' ? missionHeading : stageHeading
  heading.value?.focus()
}, { flush: 'post' })

async function testBuild() {
  runTest()
  await nextTick()
  resultHeading.value?.focus()
}
</script>

<template>
  <main class="robot-lab">
    <header class="lab-header">
      <a class="lab-brand" :href="thesisUrl" aria-label="Robot Lab, return to Milestone 5"><span class="brand-mark" aria-hidden="true"><RobotModuleIcon kind="control" /></span><span>ROBOT LAB<small>A collaborative building experiment</small></span></a>
      <span class="prototype-label">M5 · LOW-FIDELITY PROTOTYPE</span>
      <div class="lab-header-actions">
        <a v-if="role" :href="labUrl">Role links</a>
        <a :href="thesisUrl">Back to thesis</a>
        <button v-if="isBuilder && stage !== 'summary'" type="button" class="quiet-button" @click="reset">Restart game</button>
      </div>
    </header>

    <section v-if="!role" class="lab-panel flow-panel welcome-panel" aria-labelledby="welcome-title">
      <div>
        <p class="lab-eyebrow">TWO PLAYERS · TWO TABS</p>
        <h1 id="welcome-title" ref="stageHeading" tabindex="-1">Build a robot together.</h1>
        <p>Open both role pages in separate tabs in the same browser. Talk through the mission while the Builder assembles and tests the robot.</p>
        <ul class="role-pairs">
          <li v-for="item in playerRoles" :key="item.id">
            <a :href="`${labUrl}&role=${item.id}`" target="_blank" rel="noopener">Open {{ item.name }} page</a>
            <span>{{ item.description }}</span>
          </li>
        </ul>
      </div>
      <div class="welcome-robot"><RobotIllustration :assembly="assembly" /></div>
    </section>

    <p v-if="role && storageUnavailable" class="sync-notice" role="status">Browser storage is unavailable. The role tabs cannot share progress.</p>

    <section v-if="role" class="mission-banner" aria-labelledby="lab-mission-title">
      <div class="mission-number" aria-hidden="true"><span>MISSION</span><strong>{{ String(missionIndex + 1).padStart(2, '0') }}</strong></div>
      <div class="mission-copy">
        <p class="lab-eyebrow">{{ role.name.toUpperCase() }} · MISSION {{ missionIndex + 1 }} OF {{ robotMissions.length }}</p>
        <h1 id="lab-mission-title" ref="missionHeading" tabindex="-1">{{ mission.title }}</h1>
        <p>{{ mission.goal }}</p>
        <p class="scoring-rule">Each condition earns {{ pointsPerCheck }} points when met.</p>
        <ul class="mission-goals"><li v-for="check in mission.checks" :key="check.id">{{ check.label }}</li></ul>
      </div>
      <svg v-if="mission.id === 'cargo'" class="cargo-illustration" viewBox="0 0 140 120" fill="none" aria-hidden="true"><ellipse cx="70" cy="104" rx="43" ry="8" fill="#d3b880" opacity=".3"/><path d="m31 40 39-21 39 21v45l-39 22-39-22z" fill="#ead49d" stroke="#ae8e54" stroke-width="2"/><path d="m31 40 39 22 39-22M70 62v45M50 30l40 22v20l-17 9V62L50 49z" stroke="#ae8e54" stroke-width="2"/><path d="m48 62 8 8-4 10 8 9" stroke="#ac7951" stroke-width="2.5" stroke-linecap="round"/><path d="M118 23v12M112 29h12M20 72v8M16 76h8" stroke="#bc9749" stroke-width="2" stroke-linecap="round"/></svg>
      <svg v-else class="cargo-illustration" viewBox="0 0 140 120" fill="none" aria-hidden="true">
        <ellipse cx="70" cy="99" rx="51" ry="8" fill="#d3b880" opacity=".3"/>
        <rect x="20" y="48" width="100" height="43" rx="10" fill="#ead49d" stroke="#ae8e54" stroke-width="2"/>
        <path d="M29 81h82M49 38c-9-10 8-12 0-21m21 21c-9-10 8-12 0-21m21 21c-9-10 8-12 0-21" stroke="#ae8e54" stroke-width="2" stroke-linecap="round"/>
        <circle cx="42" cy="64" r="7" fill="#ca9c63"/><circle cx="70" cy="64" r="7" fill="#ca9c63"/><circle cx="98" cy="64" r="7" fill="#ca9c63"/>
      </svg>
    </section>

    <template v-if="role && (!isBuilder || stage === 'workbench')">
      <div class="view-toolbar">
        <details class="discussion-card"><summary>Conversation starters</summary><ul><li v-for="prompt in discussionPrompts" :key="prompt">{{ prompt }}</li></ul></details>
        <div class="assembly-meter" :aria-label="`${installedCount} of 4 modules installed`"><span>{{ installedCount }}<small> / 4 installed</small></span><div class="meter-track"><span :style="{ width: `${installedCount * 25}%` }"></span></div></div>
      </div>
      <div class="lab-workspace" :class="{ 'guide-workspace': !isBuilder }">
        <aside v-if="isBuilder" class="lab-panel inventory-panel" aria-labelledby="inventory-title">
          <p class="lab-eyebrow">PARTS SHELF</p>
          <h2 id="inventory-title">Choose a component</h2>
          <p class="shelf-guidance">The shelf lists part names. Ask the Component Guide what each part does, where it fits, and how much energy it uses or supplies.</p>
          <div class="parts-list">
            <article v-for="part in shelfParts" :key="part.id" class="part-card" :class="{ selected: selectedComponent === part.id, installed: installedParts.has(part.id) }">
              <div class="part-card-top">
                <h3>{{ part.name }}</h3>
                <span v-if="installedParts.has(part.id)" class="part-installed">Installed</span>
                <button v-else type="button" :aria-pressed="selectedComponent === part.id" :aria-label="`Select ${part.name}`" @click="selectedComponent = part.id">{{ selectedComponent === part.id ? 'Selected' : 'Select' }}</button>
              </div>
              <button v-if="selectedComponent === part.id" type="button" class="socket-shortcut" @click="robotSockets?.focus()">Go to robot sockets</button>
            </article>
          </div>
        </aside>

        <aside v-else class="lab-panel notes-panel" aria-labelledby="knowledge-title">
          <p class="lab-eyebrow">PRIVATE FIELD NOTES</p>
          <h2 id="knowledge-title">Component Guide notes</h2>
          <p>Tell the Builder which parts to try, where they fit, and why they suit this mission.</p>
          <h2>Assembly guidance</h2>
          <ul class="flow-list">
            <li>Start with Body / Power, then add Legs / Movement, Arms / Tools, and Head / Control.</li>
            <li>Legs need the body. Arms need the body and legs. The head needs the body and arms.</li>
            <li>{{ mission.guideTip }}</li>
          </ul>
          <h2>Component reference</h2>
          <ul class="notes-grid">
            <li v-for="part in guideParts" :key="part.id" class="part-card">
              <div class="part-card-top"><span class="part-icon" :class="part.icon"><RobotModuleIcon :kind="part.icon" /></span><h3>{{ part.name }}</h3></div>
              <p class="part-description">{{ part.function }}</p>
              <dl class="part-facts">
                <dt>Energy</dt><dd>{{ part.capacity !== undefined ? `Supplies ${part.capacity} units` : `Uses ${part.draw} ${part.draw === 1 ? 'unit' : 'units'}` }}</dd>
                <dt>Fits</dt><dd>{{ part.socketLabels || 'No socket on this chassis' }}</dd>
              </dl>
            </li>
          </ul>
        </aside>

        <section class="lab-panel assembly-panel" aria-labelledby="assembly-title">
          <div class="assembly-panel-heading">
            <div><p class="lab-eyebrow">{{ isBuilder ? 'BUILDER’S WORKBENCH' : 'READ-ONLY WORKBENCH' }}</p><h2 id="assembly-title">{{ isBuilder ? 'Assemble your robot' : 'Current robot assembly' }}</h2></div>
            <span class="build-status" :class="{ complete: completed }">{{ stage === 'summary' ? 'Both missions complete' : stage === 'reflection' ? 'Reflecting on the mission' : completed ? 'All conditions met' : readyToTest ? 'Ready to test' : 'Assembly in progress' }}</span>
          </div>
          <p v-if="isBuilder" id="socket-instructions" class="socket-instructions">1. Choose a component. 2. Choose a socket. 3. Install it.</p>
          <p v-else class="socket-instructions">Changes appear here as the Builder works.</p>
          <div ref="robotSockets" class="robot-stage" role="group" :tabindex="isBuilder ? -1 : undefined" :aria-label="isBuilder ? 'Builder’s robot sockets' : 'Installed components by socket'" :aria-describedby="isBuilder ? 'socket-instructions' : undefined">
            <div class="socket-map" :class="{ 'part-picked': selectedPart }">
              <RobotIllustration :assembly="assembly" :activated="completed" :mission="mission.id" show-sockets />
              <component
                :is="isBuilder ? 'button' : 'div'" v-for="slot in robotSlots" :key="slot.id"
                :class="[isBuilder ? 'socket-button' : 'socket-readout', `socket-${slot.id}`, { filled: assembly[slot.id] }]"
                v-bind="isBuilder ? { type: 'button', 'aria-pressed': selectedSlot === slot.id, onClick: () => { selectedSlot = slot.id } } : {}"
              ><span class="socket-name">{{ slot.label }}</span><span class="socket-value">{{ assembly[slot.id] ? componentById[assembly[slot.id]].name : 'Empty socket' }}</span></component>
            </div>
          </div>
          <div v-if="isBuilder" class="install-strip">
            <p><strong>{{ selectedPart?.name ?? 'No component selected' }}</strong><span>{{ selectedSocket ? selectedSocket.label : 'Choose a marked socket on the robot' }}</span></p>
            <button type="button" class="primary-button" aria-describedby="assembly-feedback" :disabled="!compatibility?.ok" @click="install">{{ selectedInstalledPart ? 'Replace component' : 'Install component' }}</button>
            <button v-if="selectedInstalledPart" type="button" class="quiet-button remove-part" :aria-label="`Remove ${selectedInstalledPart.name} from ${selectedSocket.label}`" @click="remove(selectedSlot)">Remove</button>
          </div>
          <div v-if="isBuilder" id="assembly-feedback" class="assembly-feedback" :class="feedbackTone" role="status" aria-live="polite" aria-atomic="true">
            <span class="feedback-mark" aria-hidden="true">{{ feedbackTone === 'caution' ? '?' : feedbackTone === 'success' ? '✓' : 'i' }}</span>
            <div>
              <p v-if="compatibility">{{ compatibility.message }}</p>
              <p v-if="feedback && feedback.message !== compatibility?.message">{{ feedback.message }}</p>
              <p v-if="!compatibility && !feedback">Select a part and a socket to check whether they fit.</p>
            </div>
          </div>
          <div v-if="isBuilder" class="test-strip">
            <div><h3>Field test</h3><p>{{ readyToTest ? 'Builder, run the test to see which conditions your robot meets.' : 'Fill all four sockets to run a test.' }}</p></div>
            <button type="button" class="test-button" :disabled="!readyToTest" @click="testBuild">{{ hasTested ? 'Test again' : 'Test robot' }}</button>
          </div>
          <section v-if="testResult" class="result-panel" aria-labelledby="test-result-title">
            <h3 id="test-result-title" ref="resultHeading" tabindex="-1">Field test results <span>{{ testResult.score }} / {{ testResult.maxScore }} points</span></h3>
            <ul class="test-observations">
              <li v-for="check in testResult.checks" :key="check.id" :class="{ passed: check.ok }">
                <strong>{{ check.label }}</strong><span>{{ check.ok ? 'Met' : 'Missed' }} · +{{ check.points }} pts</span>
                <p v-if="!check.ok">{{ check.observation }}</p>
                <p v-else-if="check.id === 'power'">The power source covers the installed load.</p>
              </li>
            </ul>
            <p v-if="isBuilder && testResult.success">Builder, your robot meets every condition. You can record this score or try a different build.</p>
            <p v-else-if="isBuilder">Builder, use the missed conditions to decide what to change. Ask the Component Guide about alternatives, then swap a part and test again or record this score.</p>
            <button v-if="isBuilder" type="button" class="primary-button" @click="finishMission">Finish mission with this score</button>
          </section>
        </section>
      </div>
    </template>

    <section v-else-if="isBuilder && stage === 'reflection'" class="lab-panel flow-panel" aria-labelledby="reflection-title">
      <p class="lab-eyebrow">MISSION {{ missionIndex + 1 }} · {{ mission.theme.toUpperCase() }}</p>
      <h2 id="reflection-title" ref="stageHeading" tabindex="-1">Reflect together</h2>
      <p>Your final test scored <strong>{{ testResult.score }} / {{ testResult.maxScore }} points.</strong> Take a moment to talk before moving on.</p>
      <ul class="flow-list"><li v-for="question in reflectionQuestions" :key="question">{{ question }}</li></ul>
      <button type="button" class="primary-button" @click="advance">{{ missionIndex + 1 < robotMissions.length ? 'Go to the next mission' : 'See both mission results' }}</button>
    </section>

    <section v-else-if="isBuilder && stage === 'summary'" class="lab-panel flow-panel" aria-labelledby="summary-title">
      <p class="lab-eyebrow">LAB REPORT</p>
      <h2 id="summary-title" ref="stageHeading" tabindex="-1">Both missions complete</h2>
      <div class="summary-results">
        <article v-for="entry in results" :key="entry.mission.id" class="part-card">
          <h2>{{ entry.mission.title }}</h2>
          <p><strong>{{ entry.result.score }} / {{ entry.result.maxScore }} points</strong> · {{ entry.result.checks.filter(check => check.ok).length }} of {{ entry.result.checks.length }} conditions met</p>
          <ul class="flow-list"><li v-for="check in entry.result.checks" :key="check.id">{{ check.ok ? 'Met' : 'Missed' }} · {{ check.label }}</li></ul>
        </article>
      </div>
      <p>This design prototype explores opportunities to practice collaborative problem solving (CPS). Mission scores describe robot performance. The prototype makes no claim about learning gains.</p>
      <button type="button" class="primary-button" @click="reset">Play again</button>
    </section>

    <footer class="lab-footnote"><span>ROBOT LAB · MILESTONE 5</span><p>A design prototype for exploring collaborative problem solving.</p></footer>
  </main>
</template>

<style scoped>
.robot-lab { --lab-ink: #304c45; --lab-muted: #6b7970; --lab-teal: #386b5f; --lab-paper: #fffdf7; --lab-line: #e1dfd1; padding: 24px clamp(18px, 3vw, 52px) 18px; min-height: 100vh; background: radial-gradient(ellipse at 55% 30%, #f7edd5 0, transparent 55%), #f2efe5; color: var(--lab-ink); font: 400 1rem/1.55 'DM Sans', sans-serif; }
.robot-lab * { box-sizing: border-box; }
.robot-lab button, .robot-lab select, .robot-lab a { -webkit-tap-highlight-color: transparent; }
.robot-lab button { font: inherit; cursor: pointer; transition: background .15s ease, border-color .15s ease, box-shadow .15s ease; }
.robot-lab button:disabled { opacity: .4; cursor: default; }
.robot-lab button:focus-visible, .robot-lab a:focus-visible, .robot-lab select:focus-visible, .robot-lab summary:focus-visible { outline: 3px solid #bd7552; outline-offset: 3px; }
.lab-header { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 18px; max-width: 1600px; margin: auto auto 24px; }
.lab-brand { display: flex; align-items: center; gap: 12px; text-decoration: none; color: var(--lab-ink); font-size: 1.35rem; font-weight: 600; letter-spacing: .09em; }
.lab-brand small { display: block; font-size: .75rem; letter-spacing: .01em; font-weight: 400; color: var(--lab-muted); }
.brand-mark { display: grid; place-items: center; width: 47px; height: 47px; border-radius: 14px; background: var(--lab-teal); color: #f5edca; }
.brand-mark svg { width: 31px; height: 31px; }
.prototype-label { font-size: .75rem; letter-spacing: .1em; color: #857a62; }
.lab-header-actions { display: flex; align-items: center; gap: 20px; }
.lab-header-actions a { font-size: .875rem; text-decoration: none; color: #69776a; }
.quiet-button { padding: 9px 14px; border: 1px solid #d6d8ca; border-radius: 9px; background: #fffdf780; color: #496457; font-size: .875rem !important; }
.quiet-button:hover { background: #e9e9db; }
.mission-banner { display: flex; align-items: center; gap: 24px; max-width: 1600px; margin: auto; padding: 25px 30px; border: 1px solid #ddd6c1; border-radius: 18px; background: #f5ecd7; }
.mission-number { align-self: stretch; display: flex; flex-direction: column; justify-content: center; border-right: 1px solid #dbcdad; padding-right: 26px; color: #9d7d43; }
.mission-number span { font-size: .75rem; letter-spacing: .13em; }
.mission-number strong { font: 600 3.2rem/1.2 'Playfair Display', serif; }
.lab-eyebrow { margin: 0; font-size: .75rem; letter-spacing: .11em; font-weight: 600; color: #6d8071; }
.mission-copy { flex: 1; }
.mission-copy .lab-eyebrow { color: #987a48; }
.mission-copy h1 { margin: 4px 0; font: 600 clamp(1.8rem, 3vw, 2.5rem)/1.15 'Playfair Display', serif; color: #354f43; }
.mission-copy > p:not(.lab-eyebrow) { margin: 8px 0 12px; color: #766c56; font-size: .9375rem; }
.mission-goals { display: flex; flex-wrap: wrap; gap: 7px 18px; padding: 0; margin: 0; list-style: none; font-size: .75rem; color: #6d7159; }
.mission-goals li::before { content: ''; display: inline-block; width: 5px; height: 5px; margin: 0 7px 2px 0; border-radius: 50%; background: #a48d56; }
.cargo-illustration { width: 135px; height: 110px; flex-shrink: 0; }
.view-toolbar { display: flex; align-items: center; gap: 25px; max-width: 1600px; margin: 22px auto; }
.assembly-meter { margin-left: auto; min-width: 130px; text-align: right; font-weight: 600; }
.assembly-meter small { font-size: .75rem; font-weight: 400; color: #7b8275; }
.meter-track { margin-top: 5px; height: 5px; border-radius: 5px; background: #dde0d1; overflow: hidden; }
.meter-track span { display: block; height: 100%; border-radius: inherit; background: #759d86; transition: width .2s ease; }
.lab-workspace { display: grid; grid-template-columns: minmax(250px, .8fr) minmax(380px, 1.8fr); gap: 18px; max-width: 1600px; margin: auto; align-items: start; }
.lab-panel { min-width: 0; border: 1px solid var(--lab-line); border-radius: 17px; background: #fffdf9; box-shadow: 0 3px 18px #474b3204; }
.robot-lab h2 { margin: 0; font-size: 1.05rem; font-weight: 600; line-height: 1.35; }
.discussion-card { font-size: .875rem; color: #82907b; }
.discussion-card summary { cursor: pointer; color: #597762; }
.discussion-card ul { margin-bottom: 0; padding-left: 18px; }
.discussion-card li + li { margin-top: 8px; }
.assembly-panel { overflow: hidden; }
.assembly-panel-heading { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 20px 22px 0; }
.assembly-panel-heading h2 { margin-top: 6px; font-size: 1rem; }
.build-status { white-space: nowrap; font-size: .75rem; color: #a38b60; padding: 5px 8px; background: #f6efdd; border-radius: 6px; }
.build-status.complete { background: #e2eedf; color: #47765e; }
.socket-instructions { margin: 10px 22px 12px; font-size: .875rem; }
.robot-stage { margin: 0 14px; border-radius: 13px; background: #f1f4ea; }
.robot-stage:focus-visible { outline: 3px solid #bd7552; outline-offset: 3px; }
.socket-map { position: relative; width: min(100%, 440px); aspect-ratio: 1; margin: auto; }
.socket-button, .socket-readout { position: absolute; width: min(38%, 146px); min-height: 44px; padding: 6px clamp(5px, 1vw, 11px); border: 1px solid #8ea694; border-radius: 9px; background: #fffdf7; color: var(--lab-ink); text-align: left; }
.socket-button.filled, .socket-readout.filled { background: #eaf2e4; }
.part-picked .socket-button { border-color: var(--lab-teal); box-shadow: 0 0 0 2px #386b5f26; }
.socket-readout { border-style: dashed; }
.socket-button:hover, .socket-button[aria-pressed='true'] { color: #fffdf7; background: var(--lab-teal); }
.socket-head { top: 7%; left: 2%; }
.socket-body { top: 27%; right: 2%; }
.socket-arms { top: 49%; left: 2%; }
.socket-legs { top: 73%; right: 2%; }
.socket-name, .socket-value { display: block; font-size: .8125rem; line-height: 1.2; overflow-wrap: anywhere; }
.socket-name { font-weight: 600; }
.socket-value { margin-top: 4px; }
.remove-part { color: #825b2b; }
.install-strip { display: flex; align-items: center; gap: 10px; padding: 17px 22px 13px; }
.install-strip p { flex: 1; min-width: 0; margin: 0; font-size: .75rem; }
.install-strip p strong { font-weight: 500; overflow-wrap: anywhere; }
.install-strip p span { display: block; margin-top: 2px; font-size: .8125rem; color: var(--lab-muted); }
.primary-button { display: flex; align-items: center; gap: 14px; border: 1px solid #386b5f; border-radius: 9px; padding: 11px 14px; background: #386b5f; color: #fffdf7; font-size: .875rem !important; }
.primary-button:hover:not(:disabled) { background: #285549; }
.assembly-feedback { display: flex; align-items: flex-start; gap: 10px; margin: 0 22px 18px; padding: 12px; border-radius: 9px; background: #f4f3eb; color: #67705b; }
.assembly-feedback p { margin: 0; font-size: .875rem; line-height: 1.65; }
.feedback-mark { display: grid; place-items: center; width: 18px; height: 18px; flex-shrink: 0; border: 1px solid currentColor; border-radius: 50%; font-size: .75rem; }
.assembly-feedback.caution { background: #f8eddc; color: #825b2b; }
.assembly-feedback.success { background: #eaf2e4; color: #466e43; }
.test-strip { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 18px 22px; border-top: 1px solid #e8e9dc; background: #fbfcf5; }
.test-strip h3 { margin: 0; font-size: .75rem; font-weight: 500; }
.test-strip p { margin: 4px 0 0; font-size: .875rem; color: var(--lab-muted); }
.test-button { flex-shrink: 0; border: 1px solid #b8bda6; background: #f0f0df; color: #476849; padding: 9px 12px; border-radius: 9px; font-size: .75rem !important; }
.test-button:hover:not(:disabled) { background: #e0e9d5; }
.test-observations { list-style: none; padding: 0 22px 16px; margin: 0; }
.test-observations li { margin-top: 10px; padding: 10px; border-radius: 8px; background: #faf0e0; font-size: .8125rem; color: #a17d50; }
.test-observations li.passed { background: #edf4e6; color: #66825b; }
.test-observations strong { font-weight: 500; }
.test-observations p { margin: 5px 0 0; font-size: .75rem; }
.inventory-panel { padding: 22px 16px 16px; }
.inventory-panel > h2 { padding: 0 4px; font-size: 1rem; }
.parts-list { padding: 14px 4px 0; }
.part-card { padding: 12px 10px; border: 1px solid #e3e5d6; border-radius: 10px; background: #fdfdf8; }
.part-card + .part-card { margin-top: 9px; }
.part-card.selected { border-color: #789c81; background: #f0f5e9; box-shadow: 0 0 0 1px #789c81; }
.part-card.installed { background: #f1f3e9; }
.part-card-top { display: flex; align-items: center; gap: 8px; }
.part-icon { display: grid; place-items: center; flex-shrink: 0; width: 33px; height: 33px; border-radius: 8px; background: #f2e5c2; color: #b29855; }
.part-icon svg { width: 25px; height: 25px; }
.part-icon.control { color: #749781; background: #e3edda; }
.part-icon.tools { color: #b88a6d; background: #f1e0d0; }
.part-icon.movement { color: #8b98ac; background: #e6eaf0; }
.part-card h3 { margin: 0; font-size: .8125rem; font-weight: 500; }
.part-card-top > button { margin-left: auto; flex-shrink: 0; padding: 5px 9px; min-height: 40px; border: 1px solid #d5ddc9; border-radius: 6px; background: #f3f7ed; color: #4c6e43; font-size: .75rem; }
.part-card-top > button:hover:not(:disabled) { background: #dee9d3; }
.part-card-top > button[aria-pressed='true'] { background: #386b5f; color: white; border-color: #386b5f; }
.socket-shortcut { margin-top: 6px; padding: 4px 0; border: 0; background: transparent; color: var(--lab-teal); text-decoration: underline; font-size: .8125rem !important; }
.part-description { margin: 9px 0 0; font-size: .875rem; line-height: 1.65; color: #66765f; }
.part-installed { display: block; font-size: .75rem; color: #7d9670; }
.lab-footnote { display: flex; justify-content: space-between; gap: 24px; align-items: center; max-width: 1600px; margin: 20px auto 0; color: #797a68; font-size: .75rem; }
.lab-footnote > span { flex-shrink: 0; letter-spacing: .06em; }
.lab-footnote p { margin: 0; text-align: center; }

.flow-panel { width: min(920px, 100%); margin: 0 auto; padding: clamp(20px, 4vw, 44px); }
.flow-panel h1, .flow-panel > h2 { margin: 5px 0 12px; font: 600 clamp(1.7rem, 4vw, 2.6rem)/1.15 'Playfair Display', serif; }
.flow-panel h1:focus, .flow-panel > h2:focus, .mission-copy h1:focus, .result-panel h3:focus { outline: none; }
.flow-panel > p:not(.lab-eyebrow) { max-width: 65ch; }
.flow-panel .primary-button { margin-top: 20px; }
.welcome-panel { display: grid; grid-template-columns: 1.35fr 1fr; gap: 24px; align-items: center; }
.welcome-robot { border-radius: 13px; background: #f1f4ea; overflow: hidden; }
.welcome-robot :deep(svg) { max-height: 380px; }
.flow-list { padding-left: 1.3em; }
.flow-list > li + li { margin-top: 8px; }
.role-pairs, .notes-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; margin: 12px 0 18px; padding: 0; list-style: none; }
.role-pairs li { padding: 12px; border-radius: 9px; background: #eef2e8; }
.role-pairs a, .role-pairs span { display: block; }
.role-pairs a { color: var(--lab-teal); font-weight: 600; margin-bottom: 5px; }
.notes-grid > .part-card { margin: 0; }
.notes-grid h3, .parts-list h3 { font-size: .875rem; }
.part-facts { display: grid; grid-template-columns: auto 1fr; gap: 3px 10px; margin: 10px 0 0; font-size: .875rem; }
.part-facts dt { font-weight: 600; }
.part-facts dd { margin: 0; }
.mission-copy > .scoring-rule { margin-bottom: 6px; }
.mission-goals { font-size: .875rem; }
.shelf-guidance { margin: 8px 4px 14px; font-size: .875rem; color: var(--lab-muted); }
.inventory-panel > .lab-eyebrow { padding: 0 4px; margin-bottom: 8px; }
.inventory-panel .part-installed { margin-left: auto; }
.inventory-panel .part-card { padding: 9px 10px; }
.result-panel { padding: 18px 22px 22px; border-top: 1px solid var(--lab-line); }
.result-panel h3 { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 8px; margin: 0 0 12px; font-size: 1rem; }
.result-panel > p { font-size: .9375rem; }
.result-panel .test-observations { padding: 0; }
.test-observations li { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 4px 10px; color: #825b2b; }
.test-observations li.passed { color: #466e43; }
.test-observations p { grid-column: 1 / -1; font-size: .875rem; }
.mission-banner + .flow-panel { margin-top: 18px; }
.notes-panel { padding: 22px; }
.notes-panel > h2 { margin-top: 6px; }
.guide-workspace { grid-template-columns: minmax(0, 1.2fr) minmax(0, 1fr); }
.guide-workspace .assembly-panel { padding-bottom: 14px; }
.guide-workspace .robot-stage { margin-bottom: 14px; }
.sync-notice { max-width: 1600px; margin: 0 auto 12px; padding: 10px 14px; border-radius: 9px; color: #825b2b; background: #f8eddc; }
.summary-results { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-top: 16px; }
.summary-results > .part-card { margin: 0; padding: 14px; }
.summary-results .flow-list { font-size: .9rem; margin-bottom: 0; }
@media (max-width: 900px) {
  .prototype-label { display: none; }
}
@media (max-width: 760px) {
  .robot-lab { padding: 18px 14px; }
  .lab-header, .lab-header-actions { gap: 12px; }
  .mission-banner { padding: 20px; }
  .mission-number, .cargo-illustration { display: none; }
  .view-toolbar { flex-wrap: wrap; gap: 12px; }
  .assembly-meter { min-width: 100px; }
  .lab-workspace { grid-template-columns: minmax(0, 1fr); }
  .guide-workspace .assembly-panel { grid-row: 1; }
  .parts-list { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; }
  .part-card + .part-card { margin-top: 0; }
  .assembly-panel { display: flex; flex-direction: column; }
  .lab-footnote { flex-wrap: wrap; gap: 8px; }
  .welcome-robot :deep(svg) { max-height: 260px; }
}
@media (max-width: 490px) {
  .welcome-panel, .role-pairs, .notes-grid, .summary-results { grid-template-columns: 1fr; }
  .assembly-panel-heading, .install-strip, .test-strip { flex-wrap: wrap; }
  .inventory-panel .part-card-top { align-items: flex-start; flex-direction: column; }
  .inventory-panel .part-card-top > button, .inventory-panel .part-installed { margin-left: 0; }
  .flow-panel .part-card { overflow-wrap: anywhere; }
}
@media (prefers-reduced-motion: reduce) { .robot-lab button, .meter-track span { transition: none; } }
</style>
