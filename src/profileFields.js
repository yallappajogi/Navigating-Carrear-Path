// The 13 inputs the ML models were trained on.
// "range" is the range most of the training data falls in.
export const PROFILE_GROUPS = [
  {
    title: "Academics",
    fields: [
      { key: "gpa", label: "CGPA", hint: "Out of 10", min: 0, max: 10, step: 0.01 },
      { key: "researchPapers", label: "Research papers", hint: "Number published (typically 0–4)", min: 0, max: 20 },
      { key: "onlineCourses", label: "Online courses", hint: "Completed (typically 0–9)", min: 0, max: 50 },
      { key: "certifications", label: "Certifications", hint: "Earned (typically 0–4)", min: 0, max: 20 },
    ],
  },
  {
    title: "Experience",
    fields: [
      { key: "internships", label: "Internships", hint: "Completed (typically 0–4)", min: 0, max: 10 },
      { key: "projects", label: "Projects", hint: "Built (typically 1–9)", min: 0, max: 20 },
      { key: "hackathonsParticipated", label: "Hackathons", hint: "Participated (typically 0–4)", min: 0, max: 20 },
    ],
  },
  {
    title: "Skills (rate yourself 0–10)",
    fields: [
      { key: "technicalSkills", label: "Technical skills", hint: "0 = beginner, 10 = expert", min: 0, max: 10, step: 0.5 },
      { key: "communicationSkills", label: "Communication skills", hint: "0 to 10", min: 0, max: 10, step: 0.5 },
      { key: "leadershipSkills", label: "Leadership skills", hint: "0 to 10", min: 0, max: 10, step: 0.5 },
      { key: "networkingScore", label: "Networking", hint: "0 to 10", min: 0, max: 10, step: 0.5 },
    ],
  },
  {
    title: "Activities",
    fields: [
      { key: "extracurriculars", label: "Extracurriculars", hint: "Activities (typically 0–4)", min: 0, max: 20 },
      { key: "volunteeringExperience", label: "Volunteering", hint: "Experiences (typically 0–2)", min: 0, max: 20 },
    ],
  },
];

export const ALL_FIELDS = PROFILE_GROUPS.flatMap((g) => g.fields);
