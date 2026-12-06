/**
 * Lead magnets for the sticky sidebar card on letter pages.
 *
 * A letter picks one with `leadMagnet: <slug>` in its front matter, or
 * `leadMagnet: none` to hide the card. Letters without the field get DEFAULT.
 *
 *   label        small uppercase line above the cover ("Free template")
 *   title        serif title under the cover
 *   description  one line of gray copy
 *   image        cover image path. Spec: 800 x 600 px (4:3), PNG or JPG,
 *                artwork centred with breathing room. It sits in a light
 *                rounded panel, shown at about 300 x 225 on desktop.
 *   href         the lead magnet's landing page
 *   link         link text (defaults to "Download free")
 */

export const LEAD_MAGNETS = {
  "prd-template": {
    label: "Free template",
    title: "The PRD Template",
    description: "Blank, filled in, and the order to fill it in. A PRD engineering will actually read.",
    image: "/assets/images/lead-magnets/prd-template-cover-wide.webp?v=burgundy",
    href: "/free-prd-template/",
  },
  "case-study": {
    label: "Free Claude Skill",
    title: "The 15 Minute Case Study",
    description: "Turn rough project notes into a case study that proves what changed.",
    image: "/assets/images/lead-magnets/15-minute-case-study-cover-wide.webp?v=burgundy",
    href: "/roi-case-study-template/",
  },
  // Clicks on this card fire decision_record_card_click (page_slug, placement), see build-letters.mjs.
  "decision-record": {
    label: "Free Claude Skill",
    title: "The 10 Minute Decision Record",
    description: "Answer 4 questions. Know what you're building.",
    image: "/assets/images/lead-magnets/decision-record-cover.jpg?v=burgundy",
    href: "/decision-record/",
  },
  // Clicks on this card fire builder_loop_card_click (page_slug, placement), see build-letters.mjs.
  "builder-loop": {
    label: "Free playbook",
    title: "The Builder Loop",
    description: "Kickoff to 60-day readout in eight short lessons.",
    image: "/assets/images/lead-magnets/builder-loop-cover.jpg?v=burgundy",
    href: "/builder-loop/?utm_source=site&utm_medium=letter&utm_campaign=builder-loop",
  },
  "funnel-simulator": {
    label: "Free Claude Skill",
    title: "The Funnel Simulator",
    description: "Map every step from visitor to paid. Find the leak and rank every fix by revenue.",
    image: "/assets/images/lead-magnets/funnel-simulator-cover-wide.webp?v=burgundy",
    href: "/funnel-simulator/?utm_source=site&utm_medium=letter&utm_campaign=funnel-analysis",
    link: "Get it free",
    // Live node map instead of the cover image (funnelNodesMedia in build-letters.mjs).
    media: "funnel-nodes",
  },
};

export const DEFAULT_LEAD_MAGNET = "case-study";
