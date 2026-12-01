// Component Guide reference data and shared mission criteria.
export const robotSlots = [
  { id: 'head', label: 'Head / Control', short: 'Control', port: 'C2', requires: ['body', 'arms'] },
  { id: 'body', label: 'Body / Power', short: 'Power', port: 'P2', requires: [] },
  { id: 'arms', label: 'Arms / Tools', short: 'Tools', port: 'T3', requires: ['body', 'legs'] },
  { id: 'legs', label: 'Legs / Movement', short: 'Movement', port: 'M2', requires: ['body'] }
]

export const robotComponents = [
  { id: 'zyron', name: 'Zyron Core', icon: 'power', slot: 'body', port: 'P1', capacity: 12,
    function: 'A high-output energy source.' },
  { id: 'volt', name: 'Volt Cell', icon: 'power', slot: 'body', port: 'P2', capacity: 8,
    function: 'A compact energy source.' },
  { id: 'luma', name: 'Luma Capsule', icon: 'power', slot: 'body', port: 'P2', capacity: 4,
    function: 'A small energy source.' },
  { id: 'nexo', name: 'Nexo Sensor', icon: 'control', slot: 'head', port: 'C2', draw: 2, detectsObstacles: true,
    function: 'Detects nearby obstacles.' },
  { id: 'halo', name: 'Halo Beacon', icon: 'control', slot: 'head', port: 'C2', draw: 1,
    function: 'Broadcasts the robot’s location.' },
  { id: 'flux', name: 'Flux Stabilizer', icon: 'tools', slot: 'arms', port: 'T3', draw: 3, fragileGrip: true,
    function: 'A cushioned grip that absorbs vibration and protects delicate cargo.' },
  { id: 'axion', name: 'Axion Joint', icon: 'tools', slot: 'arms', port: 'T3', draw: 2, precisePlacement: true,
    function: 'A strong, rigid gripper that can place heavy objects precisely.' },
  { id: 'orbi', name: 'Orbi Motor', icon: 'movement', slot: 'legs', port: 'M2', draw: 2, safeMovement: true,
    function: 'Slow, controlled movement with gentle braking.' },
  { id: 'vela', name: 'Vela Drive', icon: 'movement', slot: 'legs', port: 'M2', draw: 4,
    function: 'Fast movement with abrupt braking.' }
]

export const playerRoles = [
  { id: 'builder', name: 'Builder', description: 'Choose components, install them on the robot, and use the test results to decide what to adjust.' },
  { id: 'component-guide', name: 'Component Guide', description: 'Read the private notes and tell the Builder what parts do, what fits, and how to assemble the robot.' }
]

export const pointsPerCheck = 25

const powerCheck = {
  id: 'power', label: 'Maintain sufficient power',
  passes: ({ enoughPower }) => enoughPower,
  observation: 'The power source cannot cover the installed load. Ask the Component Guide to compare supply and demand, then try a stronger source or lower-draw modules.'
}

export const robotMissions = [
  {
    id: 'cargo', title: 'Handle with care.', theme: 'Fragile cargo',
    goal: 'Build a robot that can carry a fragile object across an obstacle course.',
    guideTip: 'Look for obstacle sensing, a cushioned grip, and gentle braking. Add the energy draw of the three working modules before recommending a power source.',
    checks: [
      { id: 'obstacles', label: 'Detect obstacles', passes: ({ parts }) => parts.head?.detectsObstacles,
        observation: 'The robot missed an obstacle. Look for a control module that can sense objects in its path.' },
      { id: 'movement', label: 'Move safely', passes: ({ parts }) => parts.legs?.safeMovement,
        observation: 'The robot could not stop gently. Look for movement with controlled braking.' },
      { id: 'cargo', label: 'Protect fragile cargo', passes: ({ parts }) => parts.arms?.fragileGrip,
        observation: 'The cargo shook in transit. Look for a grip that cushions vibration.' },
      powerCheck
    ]
  },
  {
    id: 'bakery', title: 'Ready, set, bake.', theme: 'Bakery station',
    goal: 'Build a robot that can carry a baking tray steadily and place it precisely on a marked spot.',
    guideTip: 'Look for precise placement and controlled braking. The mission has no obstacle course, so a lower-draw control module can help keep the total at 5 units or less.',
    checks: [
      { id: 'precision', label: 'Place the tray precisely', passes: ({ parts }) => parts.arms?.precisePlacement,
        observation: 'The tray missed its mark. Look for a gripper that can place objects precisely.' },
      { id: 'stability', label: 'Keep the tray steady in transit', passes: ({ parts }) => parts.legs?.safeMovement,
        observation: 'The tray shifted as the robot stopped. Look for movement with controlled braking.' },
      { id: 'budget', label: 'Use at most 5 energy units', passes: ({ demand }) => demand <= 5,
        observation: 'The installed modules draw more than 5 energy units. Ask the Component Guide where you could lower demand.' },
      powerCheck
    ]
  }
]

export const discussionPrompts = [
  'Builder, ask the Component Guide which socket this part fits.',
  'Component Guide, explain how the part would help with this mission.',
  'Which part would you change based on the test results?',
  'Is there another possible solution?'
]

export const reflectionQuestions = [
  'How did you combine what each of you knew?',
  'What did the test results lead you to change, or what would you try next?'
]
