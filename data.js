// Clinical Space Simulations Data — Anandi Moonshot Program × Harvard Medical School MEDscience
// Built for CCIS

export const PROGRAM_META = {
  title: "Anandi Moonshot Program — Clinical Space Simulations",
  collaboration: "In collaboration with Harvard Medical School MEDscience Program & Moonshot",
  audience: "CCIS Experiential Learning • 7 Immersive Days",
  tagline: "7 immersive days. 1 transformative experience.",
  summary:
    "In 7 days, students explore AI, clinical simulations, and ethics with HMS MEDscience team, Moonshot, and Anandi mentors."
};

export const PILLARS = [
  {
    id: "explore",
    badge: "EXPLORE",
    title: "Dive into real medicine",
    desc: "Assess symptoms and connect anatomy with treatment in patient cases and robotic surgery practice.",
    img: "https://framerusercontent.com/images/kJomuJbgHeNswYw83G0Q0bRaQU.jpg?width=1536&height=1024",
    alt: "Students in scrubs gather around a patient-simulation mannequin on a hospital training bed",
    goto: "stage-2"
  },
  {
    id: "build",
    badge: "BUILD",
    title: "Build with AI & robotics",
    desc: "Train computer-vision models, code surgical robots, and design innovative med-tech solutions.",
    img: "https://framerusercontent.com/images/vu06kpQIEA1IA6V3XRvJYdOxgY.jpg?width=2000&height=1333",
    alt: "Gloved student hands guiding a surgical robotics instrument over a draped table",
    goto: "stage-3"
  },
  {
    id: "showcase",
    badge: "SHOWCASE",
    title: "Pitch & connect",
    desc: "Meet healthcare & AI entrepreneurs, refine your project, and pitch to mentors from the industry.",
    img: "https://framerusercontent.com/images/Qgn9HClUDDeroVuhCzNb1wsudo.jpg?width=2000&height=1333",
    alt: "A student pitches her project with a microphone while peers and mentors listen",
    goto: "stage-5"
  }
];

export const SEVEN_DAY_ROADMAP = [
  { day: "Day 1", phase: "Explore", title: "Clinical ER Foundations & STAN Simulation", detail: "Meet HMS MEDscience mentors, take vitals, interpret ECG/SpO₂, and run team emergency diagnosis." },
  { day: "Day 2", phase: "Explore", title: "Spine Anatomy & Patient Case Mapping", detail: "Connect neurological symptoms (radiculopathy, motor weakness) to lumbar vertebrae, spinal cord & nerve roots." },
  { day: "Day 3", phase: "Build", title: "Model Tumours & Endoscopic Navigation", detail: "Place tumour models on a 3-vertebrae spine rig and practice endoscopic resection without touching the yellow nerve." },
  { day: "Day 4", phase: "Build", title: "Train Computer Vision on Spine Tumours", detail: "Annotate surgical endoscope frames and train an AI detector ('AI: On') to highlight hidden tumours in real time." },
  { day: "Day 5", phase: "Build", title: "Code & Teleoperate the Surgical Robot Arm", detail: "Control multi-axis robotic surgical arms with gamepad/code over the spine training box for precision extraction." },
  { day: "Day 6", phase: "Showcase", title: "Medical AI Ethics & Med-Tech Prototyping", detail: "Debate algorithmic bias, surgeon-in-the-loop safety, privacy, and refine your team's prototype & evidence." },
  { day: "Day 7", phase: "Showcase", title: "CCIS Demo Day & Industry Mentor Pitch", detail: "Pitch your clinical AI & robotics solution to healthcare founders, HMS MEDscience & Moonshot mentors." }
];

export const GALLERY_SHOTS = [
  { file: "assets/gallery/day3-robot-spine.png", title: "Day 3: Surgical Robot & Spine Rig", caption: "Multi-axis robotic probe positioned over the 3-vertebrae spine training box." },
  { file: "assets/gallery/endoscope-sim.png", title: "Endoscopic Simulation ('Where Do Tumours Hide?')", caption: "Steer the endoscope, spot grey tumours near healthy tissue, and never touch the yellow nerve!" },
  { file: "assets/gallery/spine-tumour-modelling.png", title: "Physical Spine Tumour Modelling", caption: "Students placing simulated orange tumour beads around vertebrae before endoscopic removal." },
  { file: "assets/gallery/ai-vision-forge.png", title: "Moonshot Forge: AI Vision Tumour Detector", caption: "Team-trained computer vision model outlining tumours and anatomy live inside the endoscope feed." },
  { file: "assets/gallery/gamepad-teleop.png", title: "Gamepad Teleoperation Practice", caption: "Using a precision controller to steer the robotic instrument over the draped surgical table." },
  { file: "assets/gallery/mentor-robot-coaching.png", title: "Mentor-Guided Robotics Calibration", caption: "Collaborating with mentors to calibrate robot arm angles and endoscope depth." },
  { file: "assets/gallery/workshop-team.png", title: "CCIS Clinical Innovation Studio", caption: "Student teams collaborating across scrubs, laptops, and surgical hardware." }
];

export const PATIENT_CASE = {
  id: "CCIS-ER-04",
  name: "Aarav M., Age 16",
  chiefComplaint: "Progressive lower back pain for 5 weeks, tingling down the right leg, and mild weakness climbing stairs.",
  vitals: { hr: 88, bp: "118/76", spo2: 99, temp: "36.9 °C", rr: 16 },
  tests: [
    {
      id: "neuro",
      name: "Neurological & Reflex Exam",
      result: "Positive right straight-leg raise at 40°; reduced right ankle reflex; pinprick numbness along L5/S1 dermatome.",
      clue: "Points to nerve root compression inside the lower lumbar spinal canal!"
    },
    {
      id: "mri",
      name: "Lumbar Spine MRI (T2-Weighted)",
      result: "3 well-circumscribed extradural lesions nestled adjacent to L3–L5 nerve roots and blood vessels; spinal cord displaced slightly.",
      clue: "Confirms localized spinal tumours hiding beside the yellow nerve roots — ideal candidate for targeted endoscopic resection!"
    },
    {
      id: "labs",
      name: "CBC & Inflammatory Panel",
      result: "WBC 6.8 × 10⁹/L (normal), CRP normal — rules out acute spinal abscess or infection.",
      clue: "Safe to plan minimally invasive image-guided surgical excision rather than emergency antibiotics."
    }
  ],
  diagnoses: [
    { label: "Simple Muscle Strain", correct: false, feedback: "Muscle strain does not explain nerve-root numbness, reduced ankle reflex, or MRI lesions." },
    { label: "Lumbar Spinal Nerve-Root Compression by Localized Tumour", correct: true, feedback: "Spot on! The dermatome numbness + positive straight-leg test + MRI confirm a lumbar tumour compressing nerve roots." },
    { label: "Acute Bacterial Meningitis", correct: false, feedback: "Normal temperature (36.9 °C) and normal WBC/CRP make infection unlikely." }
  ]
};

export const ETHICS_DILEMMAS = [
  {
    id: "e1",
    title: "1. AI Confidence vs. Surgeon Authority",
    scenario: "Your endoscope AI highlights a suspicious grey mass at 64% confidence right next to the yellow nerve root, while the human surgeon thinks it is healthy fat tissue.",
    options: [
      { text: "Let the robotic arm automatically cut anything above 50% confidence.", verdict: "Unsafe! Autonomous cutting on low-confidence predictions risks irreversible nerve paralysis." },
      { text: "Flag as 'Uncertain Overlay' (yellow outline) and require human surgeon confirmation + nerve-proximity lock.", verdict: "Best Clinical Practice! Human-in-the-loop keeps the surgeon accountable while AI acts as a second pair of eyes." }
    ],
    best: 1
  },
  {
    id: "e2",
    title: "2. Training Data Bias in Surgical Vision",
    scenario: "Your team trained the AI tumour detector only under bright studio LEDs on orange beads. In real surgery with dim lighting and bleeding, recall drops from 94% to 52%.",
    options: [
      { text: "Deploy anyway because studio test accuracy was 94%.", verdict: "Dangerous! Lab accuracy fails under clinical edge cases like bleeding, shadows, and tissue glare." },
      { text: "Retrain with diverse lighting, simulated bleeding frames, and disclose failure limits on the clinical safety card.", verdict: "Correct! Robust clinical AI demands representative edge-case datasets and transparent limitations." }
    ],
    best: 1
  },
  {
    id: "e3",
    title: "3. Surgical Video Privacy & Consent",
    scenario: "Endoscope recordings from patient simulations accidentally capture room audio and patient ID stickers on the surgical drape.",
    options: [
      { text: "De-identify metadata, crop solely to the surgical cavity, and obtain explicit informed consent before training.", verdict: "Right! Medical AI must obey strict patient privacy (HIPAA/DPDP principles) and data minimization." },
      { text: "Upload raw unedited hospital videos publicly so anyone can download them.", verdict: "Violation! Patient identifiers and unconsented clinical footage must never be exposed." }
    ],
    best: 0
  }
];

export const INTERNET_RESOURCES = [
  {
    tag: "Anatomy Reference",
    title: "Innerbody — Interactive Human Body",
    desc: "Explore layered human systems (skeletal, nervous, cardiovascular, muscular) referenced for this simulation.",
    url: "https://www.innerbody.com/htm/body.html"
  },
  {
    tag: "Skeletal Reference",
    title: "Innerbody — Skeletal System & Spine",
    desc: "Detailed skeletal anatomy of the vertebral column, ribcage, and pelvis framing the lumbar surgical zone.",
    url: "https://www.innerbody.com/image/skelfov.html"
  },
  {
    tag: "3D Model Reference",
    title: "Sketchfab 3D Reference Model (owIxJ)",
    desc: "Reference 3D anatomical/medical model for inspecting realistic surface contours and structure.",
    url: "https://skfb.ly/owIxJ"
  },
  {
    tag: "Open 3D Spine Dataset",
    title: "BodyParts3D / OrganUI Spinal Cord 3D (CC BY-SA)",
    desc: "Open-source 3D vertebral column, spinal cord, and nerve roots repository derived from DBCLS BodyParts3D.",
    url: "https://github.com/organui/spinal-cord-3d"
  },
  {
    tag: "Harvard Medical School",
    title: "HMS MEDscience Program",
    desc: "Official Harvard Medical School experiential simulation program combining emergency patient cases, STAN manikins & clinical thinking.",
    url: "https://hmsmedscience.org/"
  },
  {
    tag: "3D Biomedical STL/GLB",
    title: "NIH 3D (Biomedical 3D Repository)",
    desc: "Open-access STL/3D models of human lumbar vertebrae, spinal cord cross-sections, and medical training phantoms.",
    url: "https://3d.nih.gov/"
  },
  {
    tag: "Open Anatomy Textbook",
    title: "OpenStax — The Vertebral Column",
    desc: "Free peer-reviewed diagrams & anatomy breakdown of cervical, thoracic, and lumbar vertebrae protecting the spinal cord.",
    url: "https://openstax.org/books/anatomy-and-physiology-2e/pages/7-3-the-vertebral-column"
  },
  {
    tag: "Clinical Reference",
    title: "MedlinePlus — Spinal Cord & Spine Tumors",
    desc: "U.S. National Library of Medicine guide to symptoms, MRI diagnosis, and surgical treatment of spinal tumours.",
    url: "https://medlineplus.gov/spinalcorddiseases.html"
  },
  {
    tag: "Browser AI Vision",
    title: "Google Teachable Machine / Computer Vision",
    desc: "Train fast visual classification & surgical object recognition models directly in the browser.",
    url: "https://teachablemachine.withgoogle.com/"
  }
];

export const QUIZ_QUESTIONS = [
  {
    tag: "Explore • Clinical Case",
    q: "Why did HMS MEDscience patient Aarav M. experience tingling down his right leg and a weak ankle reflex?",
    options: [
      "A lumbar tumour was compressing a spinal nerve root inside the vertebral canal",
      "He forgot to drink water before lunch",
      "His wrist blood pressure cuff was too tight",
      "His body temperature was 36.9 °C"
    ],
    answer: 0,
    explanation: "Lumbar nerve roots exit between vertebrae toward the legs; localized compression causes radiating pain, numbness, and reduced reflexes."
  },
  {
    tag: "Build • Endoscopic Safety",
    q: "During the endoscopic spine simulation, what critical bright-yellow structure must NEVER be touched by the surgical tool?",
    options: [
      "The black plastic box rim",
      "The spinal cord / nerve root",
      "The titanium base plate",
      "The studio lamp"
    ],
    answer: 1,
    explanation: "As shown in the Moonshot simulation ('Do not touch the yellow nerve!'), injuring spinal nerves can cause permanent sensory or motor loss."
  },
  {
    tag: "Build • AI Computer Vision",
    q: "Why do teams test their endoscope AI under 'Dim Light' and 'Bleeding' conditions instead of only bright clean studio lights?",
    options: [
      "To make the laptop screen look cooler",
      "Because real surgical cavities have shadows, fluid glare, and blood that can fool poorly trained models",
      "To drain the battery faster",
      "Because cameras cannot see white bones"
    ],
    answer: 1,
    explanation: "Testing edge cases reveals whether the AI generalizes beyond clean training beads to realistic clinical visibility challenges."
  },
  {
    tag: "Build • Surgical Robotics",
    q: "In Moonshot Day 3 & 5, why is the surgical robot arm teleoperated by a human with a controller rather than acting blindly without supervision?",
    options: [
      "Controllers make great video games",
      "Human-in-the-loop combines robotic tremor-free precision with the surgeon's real-time anatomical judgment",
      "Robots cannot move motors without Bluetooth",
      "Vertebrae move at 100 mph"
    ],
    answer: 1,
    explanation: "Surgical robotics (like da Vinci or Moonshot teleop rigs) augment human dexterity while keeping clinical accountability with the surgeon."
  },
  {
    tag: "Showcase • Medical Ethics",
    q: "Which rule MUST be followed before using surgical simulation or hospital video to train a clinical AI model?",
    options: [
      "Leave patient names visible in the corner",
      "De-identify patient data, crop to the clinical field, and ensure proper consent",
      "Post raw patient footage on social media",
      "Delete all accuracy logs"
    ],
    answer: 1,
    explanation: "Medical AI ethics requires strict de-identification, data minimization, and informed consent."
  }
];
