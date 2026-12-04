/**
 * Builder Loop Challenge: every placeholder for /builder-loop-challenge/ lives here.
 *
 * Fill in a value and the page picks it up on load (assets/js/builder-loop-challenge.js).
 * Anything still in [BRACKETS] shows on the page as is, so nothing goes live by accident.
 *
 * Two things the browser can't change, so edit them by hand in index.html too:
 *   - the [6] in the <meta name="description">, og:description and twitter:description tags
 *   - the og:image / twitter:image path, if you move the image (see ogImage below)
 */
window.challengeConfig = {
  /* Pricing card */
  price: "[PRICE]",
  regularPrice: "[REGULAR PRICE]",

  /* Every "Join the founding cohort" button that doesn't jump to #pricing goes here.
     Use the hosted Kit product page, e.g. https://mrtylerwhite.kit.com/products/<slug>?step=checkout */
  checkoutUrl: "[KIT CHECKOUT URL]",

  /* "Not ready yet?" form: the Kit form people are added to (numbers only, e.g. "1234567").
     They also get the Builder Loop playbook email, same as /builder-loop/. */
  kitFormId: "[KIT FORM ID]",

  /* Urgency bar */
  doorsCloseDate: "[DOORS CLOSE DATE]",
  seats: "[X]",

  /* Cohort basics */
  weeks: "[6]",
  startDate: "[START DATE]",
  sessionDay: "[DAY]",
  sessionTime: "[TIME]",
  hoursPerWeek: "[3]",

  /* Open Graph / Twitter image. The file doesn't exist yet: add a 1200x630 JPG at this path. */
  ogImage: "/assets/images/builder-loop/og.jpg",

  /* Schedule grid: one card per entry, in this order. Add, remove or reorder freely. */
  schedule: [
    {
      week: "Week 1",
      date: "[Date]",
      title: "Run the kickoff",
      body: "Run the 90-minute session with your team. Leave with one agreed problem and an appetite.",
    },
    {
      week: "Week 2",
      date: "[Date]",
      title: "Write the decision record",
      body: "Turn the kickoff into a PRD and a decision record everyone signs.",
    },
    {
      week: "Week 3",
      date: "[Date]",
      title: "Build the prototype",
      body: "Prototype fast with AI. Log edge cases and gaps as you go.",
    },
    {
      week: "Week 4",
      date: "[Date]",
      title: "QA and hand off",
      body: "Check the build against the PRD. Hand off without the back-and-forth.",
    },
    {
      week: "Week 5",
      date: "[Date]",
      title: "Launch with a prediction",
      body: "Set the number you expect to move before it ships.",
    },
    {
      week: "Week 6",
      date: "[Date]",
      title: "Measure and tell the story",
      body: "Read the funnel. Write the case study with a real number in it.",
    },
  ],

  /* Testimonials stay hidden until this is true. Only real quotes from Builder Kickoff buyers. */
  showTestimonials: false,
  testimonials: [
    { quote: "[Real quote from a Builder Kickoff buyer]", attribution: "[Name · Role · Company]" },
    { quote: "[Real quote from a Builder Kickoff buyer]", attribution: "[Name · Role · Company]" },
    { quote: "[Real quote from a Builder Kickoff buyer]", attribution: "[Name · Role · Company]" },
  ],
};
