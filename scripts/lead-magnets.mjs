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
 *   form         inline signup inside the card: lead-form.js settings (api, redirect,
 *                prefix) and the button label. Same API, thank-you page and events as
 *                the magnet's own landing page.
 */

export const LEAD_MAGNETS = {
  "prd-template": {
    form: { api: "/api/subscribe/prd-template/", redirect: "/free-prd-template/thank-you/", prefix: "prd_template", button: "Send me the template" },
    label: "Free template",
    title: "The PRD Template",
    description: "Blank, filled in, and the order to fill it in. A PRD engineering will actually read.",
    image: "/assets/images/lead-magnets/prd-template-cover-wide.webp?v=regen",
    href: "/free-prd-template/",
  },
  "case-study": {
    form: { api: "/api/subscribe/roi-case-study/", redirect: "/roi-case-study-skill/thank-you/", prefix: "roi_skill", button: "Send me the skill" },
    label: "Free Claude Skill",
    title: "The 15 Minute Case Study",
    description: "Turn rough project notes into a case study that proves what changed.",
    image: "/assets/images/lead-magnets/15-minute-case-study-cover-wide.webp?v=regen",
    href: "/roi-case-study-template/",
  },
  // Clicks on this card fire decision_record_card_click (page_slug, placement), see build-letters.mjs.
  "decision-record": {
    form: { api: "/api/subscribe/decision-record/", redirect: "/decision-record/thank-you/", prefix: "decision_record", button: "Send me the skill" },
    label: "Free Claude Skill",
    title: "The 10 Minute Decision Record",
    description: "Answer 4 questions. Know what you're building.",
    image: "/assets/images/lead-magnets/decision-record-cover.jpg?v=wrist",
    href: "/decision-record/",
  },
  "design-rationale-template": {
    form: { api: "/api/subscribe/design-rationale-template/", redirect: "/design-rationale-template/thank-you/", prefix: "design_rationale", button: "Send me the template" },
    label: "Free template",
    title: "The Design Rationale Template",
    description: "The six lines as a Word doc, plus three decisions filled in so you can see what good looks like.",
    image: "/assets/images/lead-magnets/design-rationale-template-cover-wide.webp",
    // No landing page: the cover links to the template section of the letter.
    href: "/letters/design-rationale/#design-rationale-template",
  },
  // Clicks on this card fire builder_loop_card_click (page_slug, placement), see build-letters.mjs.
  "builder-loop": {
    form: { api: "/api/subscribe/builder-loop/", redirect: "/builder-loop/thank-you/", prefix: "builder_loop", button: "Send me the playbook" },
    label: "Free playbook",
    title: "The Builder Loop",
    description: "Kickoff to 2-week readout in eight short lessons.",
    image: "/assets/images/lead-magnets/builder-loop-cover.jpg?v=wrist",
    href: "/builder-loop/?utm_source=site&utm_medium=letter&utm_campaign=builder-loop",
  },
  "funnel-simulator": {
    form: { api: "/api/subscribe/funnel-simulator/", redirect: "/funnel-simulator/thank-you/", prefix: "funnel_sim", button: "Send me the simulator" },
    label: "Free Claude Skill",
    title: "The Funnel Simulator",
    description: "Map every step from visitor to paid. Find the leak and rank every fix by revenue.",
    image: "/assets/images/lead-magnets/funnel-simulator-cover-wide.webp?v=regen",
    href: "/funnel-simulator/?utm_source=site&utm_medium=letter&utm_campaign=funnel-analysis",
    link: "Get it free",
    // Live node map instead of the cover image (funnelNodesMedia in build-letters.mjs).
    media: "funnel-nodes",
  },
};

export const DEFAULT_LEAD_MAGNET = "case-study";
