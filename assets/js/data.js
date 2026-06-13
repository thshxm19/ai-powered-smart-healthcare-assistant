export const symptomKnowledge = [
  {
    tags: ["fever", "cough", "sore throat", "cold", "runny nose"],
    condition: "Respiratory infection pattern",
    advice: [
      "Rest, hydrate, and monitor temperature.",
      "Use a mask around others and avoid close contact if symptoms are infectious.",
      "Seek medical care if fever lasts more than 3 days or breathing becomes difficult."
    ]
  },
  {
    tags: ["headache", "migraine", "nausea", "light sensitivity"],
    condition: "Headache or migraine pattern",
    advice: [
      "Rest in a quiet room and drink water.",
      "Track triggers such as sleep loss, screen time, skipped meals, or stress.",
      "Get urgent help for sudden worst-ever headache, weakness, confusion, or neck stiffness."
    ]
  },
  {
    tags: ["stomach pain", "vomiting", "diarrhea", "food poisoning"],
    condition: "Digestive upset pattern",
    advice: [
      "Sip oral rehydration solution or water frequently.",
      "Eat light foods when tolerated.",
      "Consult a doctor for blood in stool, severe dehydration, persistent vomiting, or high fever."
    ]
  },
  {
    tags: ["rash", "itching", "swelling", "allergy"],
    condition: "Skin or allergy pattern",
    advice: [
      "Avoid suspected triggers and keep the area clean.",
      "Do not scratch irritated skin.",
      "Seek urgent care for swelling of lips or face, wheezing, or dizziness."
    ]
  },
  {
    tags: ["chest pain", "breathing trouble", "left arm pain", "sweating"],
    condition: "Possible cardiac or breathing emergency",
    advice: [
      "Call emergency services immediately.",
      "Sit upright and avoid exertion.",
      "Do not drive yourself to hospital if symptoms are severe."
    ],
    emergency: true
  }
];

export const firstAidTopics = [
  {
    title: "Burn",
    keywords: ["burn", "hot", "fire", "steam"],
    steps: [
      "Cool the burn under clean running water for 20 minutes.",
      "Remove tight items near the area before swelling starts.",
      "Cover with a clean non-stick dressing. Do not apply toothpaste or oil."
    ]
  },
  {
    title: "Cut or Bleeding",
    keywords: ["cut", "bleeding", "wound", "injury"],
    steps: [
      "Apply firm pressure with clean cloth or gauze.",
      "Raise the injured area if possible.",
      "Seek urgent care for deep wounds, uncontrolled bleeding, or animal bites."
    ]
  },
  {
    title: "Choking",
    keywords: ["choking", "throat", "blocked"],
    steps: [
      "Ask if the person can cough or speak.",
      "If they cannot breathe, call emergency services.",
      "Use approved choking first-aid technique for the person's age and your training level."
    ]
  },
  {
    title: "Fever",
    keywords: ["fever", "temperature", "flu"],
    steps: [
      "Drink fluids and rest in a cool room.",
      "Use fever medicine only as directed on the label or by a clinician.",
      "Seek care for very high fever, stiff neck, confusion, rash, or fever in young infants."
    ]
  },
  {
    title: "Fainting",
    keywords: ["faint", "dizzy", "collapse"],
    steps: [
      "Lay the person flat and raise their legs slightly.",
      "Loosen tight clothing and check breathing.",
      "Call emergency services if they do not wake quickly or have chest pain."
    ]
  },
  {
    title: "Sprain",
    keywords: ["sprain", "ankle", "twist", "swelling"],
    steps: [
      "Rest the injured joint.",
      "Apply wrapped ice for 15-20 minutes at a time.",
      "Compress gently and elevate. Seek care if unable to bear weight."
    ]
  }
];
