export const tabs = [
  { id: 'repository', label: 'Repository', available: true },
  { id: 'research', label: 'Research Notes', available: true },
  { id: 'development', label: 'Development Log', available: false },
  { id: 'about', label: 'About', available: false }
]

export const researchPapers = [
  {
    id: 'horn-2023',
    citationParts: [
      { text: 'Horn, A., Urias, E., Klein, J. T., Hess, A., & Zweekhorst, M. B. M. (2023). Expert and non-expert at the same time: Knowledge integration processes and dynamics in interdisciplinary teamwork. ' },
      { text: 'Sustainability Science, 18', italic: true },
      { text: '(5), 2357–2371.' }
    ],
    tags: ['Stage 02', 'Interdisciplinary Collaboration', 'Relative Expertise', 'Knowledge Integration', 'Epistemic Competencies', 'Team Dynamics'],
    usedIn: { label: 'M3 → Identifying the Target Audience', milestone: 3, anchor: 'rp-stage-2' },
    url: 'https://doi.org/10.1007/s11625-023-01365-6'
  },
  {
    id: 'care-griffin-2017',
    citationParts: [
      { text: 'Care, E., & Griffin, P. (2017). Assessment of collaborative problem-solving processes. In B. Csapó & J. Funke (Eds.), ' },
      { text: 'The nature of problem solving: Using research to inspire 21st century learning', italic: true },
      { text: ' (pp. 227–243). OECD Publishing.' }
    ],
    tags: ['Stage 01', 'CPS Framework', 'Social Skills', 'Cognitive Skills', 'CPS Assessment'],
    usedIn: { label: 'M3 → Understanding Collaborative Problem Solving', milestone: 3, anchor: 'rp-stage-1' },
    url: 'https://doi.org/10.1787/9789264273955-16-en'
  },
  {
    id: 'brown-1989',
    citationParts: [
      { text: 'Brown, J. S., Collins, A., & Duguid, P. (1989). Situated cognition and the culture of learning. ' },
      { text: 'Educational Researcher, 18', italic: true },
      { text: '(1), 32–42.' }
    ],
    tags: ['Situated Cognition', 'Learning in Context'],
    usedIn: { label: 'M4 → Theory & Evidence → Primary Learning Lens', milestone: 4, anchor: 'primary-learning-lens' },
    url: 'https://doi.org/10.3102/0013189X018001032'
  },
  {
    id: 'chan-van-aalst-2018',
    citationParts: [
      { text: 'Chan, C. K. K., & van Aalst, J. (2018). Knowledge building: Theory, design, and analysis. In F. Fischer, C. E. Hmelo-Silver, S. R. Goldman, & P. Reimann (Eds.), ' },
      { text: 'International handbook of the learning sciences', italic: true },
      { text: ' (pp. 295–307). Routledge.' }
    ],
    tags: ['Knowledge Building', 'Shared Understanding', 'Idea Improvement'],
    usedIn: { label: 'M4 → Theory & Evidence → Secondary Learning Lens', milestone: 4, anchor: 'secondary-learning-lens' },
    url: 'https://doi.org/10.4324/9781315617572-29'
  },
  {
    id: 'hesse-2015',
    citationParts: [
      { text: 'Hesse, F., Care, E., Buder, J., Sassenberg, K., & Griffin, P. (2015). A framework for teachable collaborative problem solving skills. In P. Griffin & E. Care (Eds.), ' },
      { text: 'Assessment and teaching of 21st century skills: Methods and approach', italic: true },
      { text: ' (pp. 37–56). Springer.' }
    ],
    tags: ['Stage 01', 'CPS Framework', 'Social Skills', 'Cognitive Skills'],
    usedIn: { label: 'M3 → Understanding Collaborative Problem Solving → CPS Skills', milestone: 3, anchor: 'cps-skills' },
    url: 'https://doi.org/10.1007/978-94-017-9395-7_2'
  },
  {
    id: 'mayer-2020',
    citationParts: [
      { text: 'Mayer, R. E. (2020). ' },
      { text: 'Multimedia learning', italic: true },
      { text: ' (3rd ed.). Cambridge University Press.' }
    ],
    tags: ['Multimedia Learning', 'Signaling', 'Pre-training', 'Personalization'],
    usedIn: { label: 'M5 → Media and Technology Choices' },
    linkLabel: 'View Book',
    url: 'https://doi.org/10.1017/9781316941355'
  },
  {
    id: 'plass-2015',
    citationParts: [
      { text: 'Plass, J. L., Homer, B. D., & Kinzer, C. K. (2015). Foundations of game-based learning. ' },
      { text: 'Educational Psychologist, 50', italic: true },
      { text: '(4), 258–283.' }
    ],
    tags: ['Game-Based Learning', 'Challenge–Response–Feedback', 'Social Context'],
    usedIn: { label: 'M5 → Design Principles and Learning Strategies' },
    url: 'https://doi.org/10.1080/00461520.2015.1122533'
  },
  {
    citation:
      'Bartolomé, J., Idoya del Río, I., Martínez, A., Aranguren, A., Laña, I., & Alloza, S. (2025). Game on: Exploring the potential for soft skill development through video games. Information, 16(10), 918.',
    url: 'https://doi.org/10.3390/info16100918'
  },
  {
    citation:
      'Toups Dugas, P. O., Kerne, A., & Hamilton, W. (2009). Game design principles for engaging cooperative play: Core mechanics and interfaces for non-mimetic simulation of fire emergency response. In Proceedings of the 2009 ACM SIGGRAPH Symposium on Video Games.',
    url: 'https://ecologylab.net/research/publications/p71-toups.pdf'
  }
]

export const m1Content = {
  overview: [
    'Some of my favorite multiplayer game experiences are the moments when I realize I cannot solve something by myself. I might have information my teammate does not have, while they might be able to do something I cannot. Sometimes we have to explain what we see, sometimes we have to coordinate our timing, and sometimes we simply have to figure out what the other person is thinking.',
    'Games like It Takes Two and Overcooked create these moments through cooperation, while Among Us creates a very different kind of interaction by combining cooperation, competition, and incomplete information. Even though these games use very different mechanics, the interaction between players becomes an important part of the experience.',
    'This made me start thinking about what actually makes collaboration meaningful in a game. Simply putting two players on the same team does not necessarily mean they are solving problems together. In some games, players can work toward the same goal while still completing most tasks independently. I am more interested in situations where players need each other—where they have to share information, coordinate their actions, understand what their partner knows, and develop a solution together.',
    'For my capstone, I want to explore Collaborative Problem Solving (CPS) through the design of a two-player game. My goal is to create a game where collaboration is not just an option, but an important part of solving the challenges. I am currently interested in mechanics such as different player roles, information asymmetry, shared goals, and interdependent abilities.',
    'Through this project, I hope to explore how game design can create opportunities for players to practice collaborative problem-solving skills through play.'
  ],
  conceptMapIntro:
    'This concept map represents my current thinking about how different game mechanics could create interdependence between players and provide opportunities to practice collaborative problem solving.',
  directions: [
    { label: 'Learning Focus', items: ['Collaborative Problem Solving'] },
    { label: 'Game Format', items: ['Two-Player Multiplayer Game'] },
    { label: 'Core Principle', items: ['Neither player should be able to solve the problem alone.'] },
    {
      label: 'Possible Supporting Skills',
      items: ['Communication', 'Coordination', 'Perspective Taking']
    },
    {
      label: 'Possible Game Mechanics',
      items: [
        'Different Player Roles',
        'Information Asymmetry',
        'Shared Goals',
        'Interdependent Abilities'
      ]
    }
  ],
  spice: [
    {
      letter: 'S',
      category: 'Setting',
      description: 'Multiplayer game-based learning environment'
    },
    {
      letter: 'P',
      category: 'Perspective / Population',
      description: 'Two players; target age group is still to be determined'
    },
    {
      letter: 'I',
      category: 'Intervention / Innovation',
      description: 'A two-player game designed around interdependent collaborative problem solving'
    },
    {
      letter: 'C',
      category: 'Comparison',
      description: 'Still to be determined. A formal comparison may not be necessary for the design project.'
    },
    {
      letter: 'E',
      category: 'Evaluation',
      description: 'Observe collaborative problem-solving behaviors such as information sharing, joint strategy development, coordination, and decision making.'
    }
  ]
}

export const milestones = [
  {
    id: 1,
    short: 'M1',
    title: 'Early Ideas',
    semester: 'Semester 1',
    status: 'Completed',
    description:
      'Initial exploration of my capstone direction, including my interests in multiplayer interaction, cooperation, competition, and learning through games.'
  },
  {
    id: 2,
    short: 'M2',
    title: 'Project Plan',
    semester: 'Semester 1',
    status: 'Current',
    description:
      'Defining the scope of the project, target audience, learning goals, timeline, and overall development plan.'
  },
  {
    id: 3,
    short: 'M3',
    title: 'Research Plan',
    semester: 'Semester 1',
    status: 'Current',
    description:
      'Exploring Collaborative Problem Solving Through Two-Player Game Design.'
  },
  {
    id: 4,
    short: 'M4',
    title: 'Ideation',
    semester: 'Semester 1',
    status: 'Upcoming',
    description:
      'Generating and evaluating game concepts, interaction structures, mechanics, and possible learning experiences.'
  },
  {
    id: 5,
    short: 'M5',
    title: 'Prototype & Design Rationale',
    semester: 'Semester 1',
    status: 'Upcoming',
    description:
      'Developing an early Unity prototype and explaining the learning and game design decisions behind it.'
  },
  {
    id: 6,
    short: 'M6',
    title: 'Video Pitch & First Paper',
    semester: 'Semester 1',
    status: 'Upcoming',
    description:
      'Presenting the project direction and documenting the first major version of the thesis work.'
  },
  {
    id: 7,
    short: 'M7',
    title: 'Project Plan',
    semester: 'Semester 2',
    status: 'Upcoming',
    description:
      'Revising the development plan for the second semester based on feedback and progress.'
  },
  {
    id: 8,
    short: 'M8',
    title: 'Design, Development & Testing',
    semester: 'Semester 2',
    status: 'Upcoming',
    description:
      'Building the main version of the project, conducting playtests, collecting feedback, and iterating on the design.'
  },
  {
    id: 9,
    short: 'M9',
    title: 'EXPO & Final Paper',
    semester: 'Semester 2',
    status: 'Upcoming',
    description:
      'Presenting the final project and completing the thesis paper.'
  }
]

export const milestone2Phases = [
  {
    id: 'discover',
    title: 'Discover',
    date: 'Sep 2026 – Oct 2026',
    description:
      'Explore the problem space and build a research foundation for the project.',
    goal:
      'To determine who I should design for, which Collaborative Problem Solving (CPS) skills the game should focus on, and what game design features could create opportunities for players to practice those skills.',
    methods: [
      {
        title: 'Literature Review on Collaborative Problem Solving',
        details: [
          'CPS components and behaviors',
          'Communication, coordination, and perspective taking'
        ]
      },
      {
        title: 'Learner / Audience Research',
        details: [
          'Age-related CPS and communication needs',
          'Identify potential target audience'
        ]
      },
      {
        title: 'Literature Review on Collaborative and Multiplayer Games',
        details: [
          'Effects on CPS and soft skills',
          'Skill transfer and limitations'
        ]
      },
      {
        title: 'Research on Collaborative Game Design',
        details: [
          'Interdependence',
          'Roles and information asymmetry',
          'Shared goals and abilities'
        ]
      },
      {
        title: 'Precedent Analysis of Existing Games',
        details: [
          'It Takes Two',
          'Overcooked',
          'Other relevant cooperative games'
        ]
      }
    ],
    artifacts: [
      'Research Notes',
      'Literature Matrix',
      'Target Audience Insights',
      'CPS Framework',
      'Precedent Analysis',
      'Design Principles / Requirements'
    ]
  },
  {
    id: 'define',
    title: 'Define',
    date: 'Oct 2026 – Nov 2026',
    description:
      'Synthesize research findings into a focused learning and game design direction.',
    goal:
      'Translate research findings into a clear and evidence-based direction for the game, connecting CPS learning needs with concrete design decisions.',
    methods: [
      {
        title: 'Research Synthesis',
        details: [
          'Compare and organize findings across CPS, learner, and game research',
          'Identify recurring themes and relevant insights'
        ]
      },
      {
        title: 'CPS Skill Prioritization',
        details: [
          'Select CPS skills appropriate for the target learners',
          'Connect selected skills to observable player behaviors'
        ]
      },
      {
        title: 'Learning & Design Alignment',
        details: [
          'Translate CPS skills into learning objectives',
          'Translate research findings into design requirements'
        ]
      },
      {
        title: 'Game Design Framing',
        details: [
          'Define how players should interact and collaborate',
          'Establish the initial game design direction and constraints'
        ]
      },
      {
        title: 'Evaluation Planning',
        details: [
          'Determine what evidence will indicate CPS-related behaviors',
          'Identify appropriate evaluation methods for later playtesting'
        ]
      }
    ],
    artifacts: [
      'CPS Skill Framework',
      'Target Learner Profile',
      'Learning Objectives',
      'Design Requirements',
      'Game Design Direction',
      'Evaluation Plan'
    ]
  },
  {
    id: 'develop',
    title: 'Develop',
    date: 'Nov 2026 – Feb 2027',
    description:
      'Translate the design direction into game mechanics, interaction designs, and playable prototypes.',
    goal:
      'Explore and develop multiplayer game mechanics that create opportunities for players to practice Collaborative Problem Solving.',
    methods: [
      'Ideation',
      'Game mechanic design',
      'Interaction design',
      'Low-fidelity prototyping',
      'Unity prototyping',
      'Iterative game development'
    ],
    artifacts: [
      'Game concepts',
      'Core gameplay loop',
      'Game mechanics documentation',
      'Interaction flow',
      'Low-fidelity prototype',
      'Playable Unity prototype'
    ]
  },
  {
    id: 'deliver',
    title: 'Deliver',
    date: 'Feb 2027 – Apr 2027',
    description:
      'Evaluate, iterate, and refine the game into a final prototype while synthesizing the design findings.',
    goal:
      'Evaluate the design outcomes through player testing, refine the prototype based on evidence, and document the final design findings.',
    methods: [
      'Playtesting',
      'Player observation',
      'Analyze player behavior and feedback',
      'Analyze CPS-related behaviors',
      'Iterative revision',
      'Final evaluation'
    ],
    artifacts: [
      'Playtest protocol',
      'Observation and feedback data',
      'Iteration notes',
      'Final Unity prototype',
      'Design findings',
      'Final thesis paper',
      'Expo / presentation materials'
    ]
  }
]
