<script setup>
import { computed, defineAsyncComponent, nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
import { tabs, milestones, m1Content, researchPapers } from './data/thesisData'
import ProjectPlan from './components/ProjectPlan.vue'
import ResearchPlan from './components/ResearchPlan.vue'
import ConceptMap from './components/ConceptMap.vue'
import Ideation from './components/Ideation.vue'

const RobotLab = defineAsyncComponent(() => import('./components/RobotLab.vue'))
const isRobotLab = new URLSearchParams(window.location.search).get('prototype') === 'robot-lab'
const robotLabUrl = `${import.meta.env.BASE_URL}?prototype=robot-lab`

const noteAnchors = new Set(researchPapers.filter(paper => paper.id).map(paper => `research-note-${paper.id}`))
const milestoneAnchors = new Set(researchPapers.flatMap(paper => paper.usedIn?.anchor ? [paper.usedIn.anchor] : []))
function anchorFromUrl() {
  const anchor = window.location.hash.slice(1)
  return noteAnchors.has(anchor) || milestoneAnchors.has(anchor) ? anchor : ''
}
const linkedAnchor = ref(anchorFromUrl())
const activeTab = ref(noteAnchors.has(linkedAnchor.value) ? 'research' : 'repository')
const selectedTag = ref('')
const referenceReturn = ref(null)
const researchTags = [...new Set(researchPapers.flatMap(paper => paper.tags ?? []))]
const filteredPapers = computed(() => selectedTag.value ? researchPapers.filter(paper => paper.tags?.includes(selectedTag.value)) : researchPapers)
async function openReference(id) {
  referenceReturn.value = { scroll: window.scrollY, focus: document.activeElement }
  selectedTag.value = ''
  activeTab.value = 'research'
  await nextTick()
  const note = document.getElementById(`research-note-${id}`)
  note?.scrollIntoView({ block: 'center' })
  note?.focus({ preventScroll: true })
}
async function returnToFindings() {
  const previous = referenceReturn.value
  activeTab.value = 'repository'
  await nextTick()
  window.scrollTo({ top: previous.scroll, behavior: 'instant' })
  previous.focus?.focus({ preventScroll: true })
  referenceReturn.value = null
}
function milestoneFromUrl() {
  const milestoneId = new URLSearchParams(window.location.search).get('milestone')
  return milestones.find((milestone) => String(milestone.id) === milestoneId) ?? milestones[0]
}

const selectedMilestone = ref(milestoneFromUrl())
const conceptMapImage = `${import.meta.env.BASE_URL}images/cps-concept-map.png`

function syncMilestoneFromUrl() {
  selectedMilestone.value = milestoneFromUrl()
  const anchor = anchorFromUrl()
  if (anchor === linkedAnchor.value) return
  linkedAnchor.value = anchor
  activeTab.value = noteAnchors.has(anchor) ? 'research' : 'repository'
  if (activeTab.value === 'research') selectedTag.value = ''
  referenceReturn.value = null
  revealLinkedSection()
}

async function revealLinkedSection() {
  if (!linkedAnchor.value || isRobotLab) return
  await nextTick()
  const target = document.getElementById(linkedAnchor.value)
  target?.scrollIntoView({ block: 'center' })
  target?.focus({ preventScroll: true })
}

onMounted(revealLinkedSection)
window.addEventListener('popstate', syncMilestoneFromUrl)
window.addEventListener('hashchange', syncMilestoneFromUrl)
onBeforeUnmount(() => {
  window.removeEventListener('popstate', syncMilestoneFromUrl)
  window.removeEventListener('hashchange', syncMilestoneFromUrl)
})

function selectTab(tab) {
  activeTab.value = tab.id
  if (!linkedAnchor.value) return
  linkedAnchor.value = ''
  const url = new URL(window.location.href)
  url.hash = ''
  window.history.pushState(null, '', url)
}

function selectMilestone(milestone) {
  selectedMilestone.value = milestone

  const url = new URL(window.location.href)
  if (url.searchParams.get('milestone') !== String(milestone.id) || linkedAnchor.value) {
    url.searchParams.set('milestone', milestone.id)
    if (linkedAnchor.value) url.hash = ''
    linkedAnchor.value = ''
    window.history.pushState(null, '', url)
  }
}
</script>

<template>
  <RobotLab v-if="isRobotLab" />
  <div v-else class="site">
    <!-- Header -->
    <header class="hero">
      <div class="hero-inner">
        <div class="eyebrow">
          NYU · GAMES FOR LEARNING · CAPSTONE THESIS
        </div>

        <h1>
          Capstone
          <span>Thesis</span>
        </h1>

        <p class="intro">
          A living archive of my research, design process,
          development, and reflections throughout my capstone project.
        </p>
      </div>
    </header>

    <!-- Navigation -->
    <nav class="tabs-wrapper">
      <div class="tabs">
        <button
          v-for="tab in tabs"
          :key="tab.id"
          class="tab"
          :class="{ active: activeTab === tab.id }"
          @click="selectTab(tab)"
        >
          <span>{{ tab.label }}</span>

          <span
            v-if="!tab.available"
            class="soon"
          >
            Coming Soon
          </span>
        </button>
      </div>
    </nav>

    <main>
      <!-- Repository -->
      <section
        v-show="activeTab === 'repository'"
        class="repository"
      >
        <div class="section-heading">
          <div>
            <p class="section-label">THESIS REPOSITORY</p>
            <h2>Project Milestones</h2>
          </div>

          <p class="section-description">
            Follow the development of my thesis from early ideas
            through research, prototyping, testing, and final presentation.
          </p>
        </div>

        <!-- Timeline -->
        <div class="timeline-scroll">
          <div class="timeline">

            <div class="timeline-line"></div>

            <button
              v-for="(milestone, index) in milestones"
              :key="milestone.id"
              class="milestone"
              :class="{
                selected: selectedMilestone.id === milestone.id,
                top: index % 2 === 0,
                bottom: index % 2 !== 0
              }"
              @click="selectMilestone(milestone)"
            >
              <div class="milestone-content">
                <span class="milestone-number">
                  {{ milestone.short }}
                </span>

                <span class="milestone-title">
                  {{ milestone.title }}
                </span>
              </div>

              <div class="connector"></div>
              <div class="dot"></div>
            </button>

          </div>
        </div>

        <!-- Selected milestone -->
        <article class="milestone-detail">
          <div class="detail-top">
            <div>
              <p class="detail-label">
                {{ selectedMilestone.short }} ·
                {{ selectedMilestone.semester }}
              </p>

              <h3>
                {{ selectedMilestone.id === 2 ? 'Milestone 2 — Project Plan' : selectedMilestone.id === 3 ? 'Milestone 3 — Research Plan' : selectedMilestone.title }}
              </h3>
            </div>

            <span
              class="status"
              :class="{ current: selectedMilestone.status === 'Current' }"
            >
              {{ selectedMilestone.status }}
            </span>
          </div>

          <div class="divider"></div>

          <div class="detail-body">
            <div
              v-if="selectedMilestone.id === 1"
              class="m1-content"
            >
              <section class="m1-section">
                <p class="content-label">01</p>
                <h4>Project Overview</h4>

                <p v-for="paragraph in m1Content.overview" :key="paragraph">
                  {{ paragraph }}
                </p>
              </section>

              <div class="m1-paired-sections">
                <section class="m1-section concept-map-section">
                  <p class="content-label">02</p>
                  <h4>Concept Map</h4>
                  <p>{{ m1Content.conceptMapIntro }}</p>

                  <div class="concept-map-image-wrapper">
                    <ConceptMap :src="conceptMapImage" />
                  </div>
                </section>

                <section class="m1-section direction-section">
                  <p class="content-label">03</p>
                  <h4>Current Design Direction</h4>
                  <p class="exploratory-note">Exploratory directions, subject to change as the project develops.</p>

                  <div class="direction-list">
                    <div
                      v-for="(direction, index) in m1Content.directions"
                      :key="direction.label"
                      class="direction-item"
                    >
                      <span class="direction-label">{{ direction.label }}</span>
                      <p
                        v-if="index < 3"
                        class="direction-value"
                      >
                        {{ direction.items[0] }}
                      </p>
                      <div
                        v-else
                        class="direction-items"
                      >
                        <span v-for="item in direction.items" :key="item">{{ item }}</span>
                      </div>
                    </div>
                  </div>
                </section>
              </div>

              <section class="m1-section spice-section">
                <div class="spice-heading">
                  <div>
                    <p class="content-label">04</p>
                    <h4>SPICE Framework</h4>
                  </div>

                  <span class="framework-status">Early Framework</span>
                </div>

                <p>
                  To further narrow down my early idea, I used the SPICE framework to think about the context, players, design intervention, and possible ways of evaluating the project.
                </p>

                <div class="spice-list">
                  <div
                    v-for="item in m1Content.spice"
                    :key="item.letter"
                    class="spice-item"
                  >
                    <span class="spice-letter">{{ item.letter }}</span>
                    <div>
                      <strong>{{ item.category }}</strong>
                      <p>{{ item.description }}</p>
                    </div>
                  </div>
                </div>
              </section>
            </div>

            <ProjectPlan v-else-if="selectedMilestone.id === 2" />
            <ResearchPlan v-else-if="selectedMilestone.id === 3" :linked-anchor="linkedAnchor" @reference="openReference" />

            <Ideation v-else-if="selectedMilestone.id === 4" :linked-anchor="linkedAnchor" />

            <div v-else-if="selectedMilestone.id === 5" class="m1-content">
              <section class="m1-section">
                <p class="content-label">PLAYABLE PROTOTYPE</p>
                <h4>Robot Lab — A Collaborative Robot Building Game</h4>
                <p>{{ selectedMilestone.description }}</p>
                <p>A single-device, two-player simulation exploring complementary knowledge and collaborative robot building. An early design prototype for Milestone 5.</p>
                <a class="paper-link" :href="robotLabUrl">Open Robot Lab prototype</a>
              </section>
            </div>

            <div v-else class="m2-placeholder-body">
              <div>
                <p class="content-label">OVERVIEW</p>

                <p class="detail-text">
                  {{ selectedMilestone.description }}
                </p>
              </div>

              <div class="placeholder">
                <span>✦</span>

                <div>
                  <strong>Content coming soon</strong>

                  <p>
                    This milestone will be documented as the project progresses.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </article>
      </section>

      <!-- Research Notes -->
      <section
        v-if="activeTab === 'research'"
        class="research-page"
      >
        <div class="section-heading">
          <div>
            <p class="section-label">THESIS REPOSITORY</p>
            <h2>Research Notes</h2>
          </div>

          <p class="section-description">
            Papers I am reading as I develop the research foundation for my thesis.
          </p>
        </div>

        <button v-if="referenceReturn" type="button" class="notes-return" @click="returnToFindings">← Return to Stage 02 findings</button>
        <label class="notes-filter">Filter by topic
          <select v-model="selectedTag">
            <option value="">All topics</option>
            <option v-for="tag in researchTags" :key="tag" :value="tag">{{ tag }}</option>
          </select>
        </label>
        <div class="research-list">
          <article
            v-for="paper in filteredPapers"
            :key="paper.id ?? paper.citation"
            :id="paper.id ? `research-note-${paper.id}` : undefined"
            tabindex="-1"
            class="research-card"
          >
            <p class="research-citation">
              <template v-if="paper.citationParts">
                <template v-for="(part, index) in paper.citationParts" :key="index"><em v-if="part.italic">{{ part.text }}</em><template v-else>{{ part.text }}</template></template>
              </template>
              <template v-else>{{ paper.citation }}</template>
              <template v-if="paper.usedIn">{{ ' ' + paper.url }}</template>
            </p>
            <div v-if="paper.tags?.length" class="direction-items" aria-label="Research topics">
              <span v-for="tag in paper.tags" :key="tag">{{ tag }}</span>
            </div>
            <p v-if="paper.usedIn" class="research-used-in">
              <strong>Used in</strong>
              <a v-if="paper.usedIn.anchor" :href="`?milestone=${paper.usedIn.milestone}#${paper.usedIn.anchor}`">{{ paper.usedIn.label }}</a>
              <span v-else>{{ paper.usedIn.label }}</span>
            </p>

            <a
              v-if="paper.url"
              class="paper-link"
              :href="paper.url"
              target="_blank"
              rel="noopener noreferrer"
            >
              {{ paper.linkLabel ?? 'View Paper' }} <span aria-hidden="true">→</span>
            </a>
          </article>
        </div>
      </section>

      <!-- Coming Soon pages -->
      <section
        v-else-if="activeTab !== 'repository'"
        class="coming-soon-page"
      >
        <p class="section-label">
          CAPSTONE THESIS
        </p>

        <h2>
          {{
            tabs.find(tab => tab.id === activeTab)?.label
          }}
        </h2>

        <p>
          This section is still being developed.
          More content will be added as the project evolves.
        </p>

        <span class="large-soon">
          Coming Soon
        </span>
      </section>
    </main>

    <footer>
      <span>Hochi Kao</span>
      <span>NYU Games for Learning · Capstone Thesis</span>
    </footer>
  </div>
</template>
