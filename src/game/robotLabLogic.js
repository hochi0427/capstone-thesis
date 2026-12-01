import { pointsPerCheck, robotComponents, robotMissions, robotSlots } from '../data/robotLab.js'

export const componentById = Object.fromEntries(robotComponents.map(component => [component.id, component]))
export function emptyAssembly() { return { head: null, body: null, arms: null, legs: null } }

function fitsSocket(part, slot) {
  return part?.slot === slot.id && part.port === slot.port
}

export function compatibleSockets(part) {
  return robotSlots.filter(slot => fitsSocket(part, slot))
}

export function checkCompatibility(part, slot) {
  if (!part || !slot) return null
  if (!fitsSocket(part, slot)) return {
    ok: false, message: `Incompatible. ${part.name} cannot connect to ${slot.label} because its connector does not match. Ask the Component Guide where it fits, then choose another part or socket.`
  }
  return { ok: true, message: `Compatible. ${part.name} fits ${slot.label}.` }
}

export function validateInstallation(assembly, componentId, slotId) {
  const part = componentById[componentId]
  const slot = robotSlots.find(item => item.id === slotId)
  const compatibility = checkCompatibility(part, slot)
  if (!compatibility) return { ok: false, message: 'Choose a component and a socket before installing.' }
  if (!compatibility.ok) return compatibility
  if (assembly[slotId] === componentId) return { ok: false, message: 'This component is already installed in that socket.' }
  if (slot.requires.some(required => !assembly[required])) return {
    ok: false, message: `${slot.label} is missing a required support. Ask the Component Guide which sockets need to be filled first, then try again.`
  }
  return { ok: true, message: `${part.name} installed in ${slot.label}. A successful connection still needs a mission test.` }
}

export function assessRobot(assembly, mission = robotMissions[0]) {
  const parts = Object.fromEntries(robotSlots.map(slot => [slot.id, componentById[assembly[slot.id]]]))
  const complete = robotSlots.every(slot => Boolean(parts[slot.id]))
  const interfacesValid = robotSlots.every(slot => fitsSocket(parts[slot.id], slot))
  const demand = ['head', 'arms', 'legs'].reduce((total, slot) => total + (parts[slot]?.draw ?? 0), 0)
  const enoughPower = complete && (parts.body?.capacity ?? 0) >= demand
  const checks = mission.checks.map(({ id, label, passes, observation }) => {
    const ok = Boolean(passes({ parts, demand, enoughPower }))
    return { id, label, ok, observation, points: ok ? pointsPerCheck : 0 }
  })
  const score = checks.reduce((total, check) => total + check.points, 0)
  const maxScore = checks.length * pointsPerCheck
  return { complete, checks, score, maxScore, success: complete && interfacesValid && score === maxScore }
}
