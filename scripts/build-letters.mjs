#!/usr/bin/env node
/**
 * Letters — the blog at /letters/.
 *
 * Source:  letters/_posts/*.md   (Markdown with a front-matter block)
 * Output:  letters/index.html, letters/<slug>/index.html, letters-sitemap.xml
 *
 *   npm run build:letters     (builds letters, then fills the shared partials)
 *
 * Front matter (one `key: value` per line):
 *   title        H1 on the page (the human headline)
 *   seoTitle     <title> tag, keyword first, ~60 chars max (defaults to title)
 *   titleSuffix  true = append " | Tyler White" to <title> and og:/twitter: titles (off by default:
 *                Google already shows the site name above the result, so the suffix only uses up title space)
 *   description  meta description, ~155 chars max
 *   subtitle     one-line dek under the H1 and in lists
 *   slug         URL: /letters/<slug>/
 *   date         YYYY-MM-DD published
 *   updated      YYYY-MM-DD last meaningful edit (defaults to date)
 *   topic        case-studies | kickoffs | ai-workflow | career
 *   keyword      primary search term (for the record and the automation)
 *   cta          case-study | decision-record | builder-loop | builder-kickoff | newsletter
 *   leadMagnet   sidebar lead magnet card: a slug from scripts/lead-magnets.mjs,
 *                or "none" to hide it (defaults to DEFAULT_LEAD_MAGNET)
 *   roiSkillCard true = a 15 Minute Case Study card right after the lead magnet
 *                card (inline and sidebar). In the body, [text](/roi-case-study-template/ "roi-skill")
 *                makes a tracked inline link (letters_roi_skill_click).
 *   decisionRecordCard true = a 10 Minute Decision Record card in that same second-card
 *                slot (use instead of roiSkillCard). leadMagnet: decision-record makes it the main card.
 *                Either way, clicks fire decision_record_card_click with page_slug + placement.
 *   offer        optional one-line pitch for the case study early offer (letters no longer show it)
 *   cover        optional image path (1536x1024); lists fall back to a typographic tile
 *   coverAlt     alt text for the cover on the letter page and in share tags
 *   coverSize    WxH of the cover when it isn't 1536x1024 (e.g. 1200x800)
 *   socialTitle  og:/twitter: title, used as written (defaults to the <title>)
 *   socialDescription  og:/twitter: description (defaults to description)
 *   featured     true = hero on /letters/ (else the newest letter)
 *   popular      true = in the "Most popular" strip
 *   homeFeatured true = in the homepage's featured letters (newest 3; falls back to popular)
 *   source       Kit broadcast id(s) the letter was built from
 *   readerOffer  builder-kickoff | hireable-course: the paid product newsletter readers see
 *                instead of the free lead magnet cards and the end CTA (see READER_OFFERS).
 *                A reader is anyone who arrives with utm_source=kit (every email link has it);
 *                the browser remembers it, so later visits count too. Everyone else keeps the
 *                free lead magnet. Readers never see the newsletter signup (they're on the list).
 *   inlineCard   false = no lead magnet card early in the body on phones/tablets
 *                (the sidebar card and the end CTA stay)
 *   draft        true = built (for preview) but noindex and left out of lists
 *
 * In the body, `<!-- dots:lost-files | alt text -->` places an animated dot drawing (scripts/letter-dots.mjs) and
 * `<!-- offer:<lead-magnet-slug> -->` places that lead magnet's card
 * right there (e.g. offer:prd-template) instead of the automatic spot lower down,
 * `<!-- newsletter -->` places the inline signup and
 * `<!-- cta -->` places the call-to-action block. Without markers the signup
 * goes before the third H2 and the CTA goes at the end.
 */

import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import crypto from "crypto";
import { marked } from "marked";
import { LEAD_MAGNETS, DEFAULT_LEAD_MAGNET } from "./lead-magnets.mjs";
import { dots } from "./dot-icons.mjs";
import { dotsCss, DOTS_JS } from "./dot-loops.mjs";
import { letterDots } from "./letter-dots.mjs";
import { parseStat, kpiStrip, dashboard, loadDashboards, DASH_JS } from "./case-study-dashboard.mjs";

// Cache-busting: Vercel serves CSS/JS with max-age=86400, so an unchanged URL keeps
// browsers on a stale file for up to a day. Append a short content hash instead,
// so any change to the file gives it a new URL.
const ASSET_ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const assetHashes = new Map();
function asset(p) {
  if (!assetHashes.has(p)) {
    const file = path.join(ASSET_ROOT, p);
    const hash = fs.existsSync(file)
      ? crypto.createHash("md5").update(fs.readFileSync(file)).digest("hex").slice(0, 8)
      : null;
    assetHashes.set(p, hash ? `${p}?v=${hash}` : p);
  }
  return assetHashes.get(p);
}

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");

// ── Letters CSS bundle ────────────────────────────────────────────────────
// The full bundle is deferred. A smaller sheet blocks first paint: nav, type,
// and the article/index header. Signup, figures, and the video player ride
// along in the deferred file so they don't hold up the cover.
const LETTERS_BUNDLE = "/assets/css/dist/letters.bundle.css";
const LETTERS_CRITICAL = "/assets/css/dist/letters.critical.css";
function rewriteCssUrls(css, base) {
  return css.replace(
    /url\(\s*(['"]?)(?!data:|https?:|\/)([^'")]+)\1\s*\)/g,
    (m, q, rel) => `url(${q}${new URL(rel, "https://x" + base).pathname}${q})`
  );
}
function readCssPart(file, base) {
  const css = fs.readFileSync(path.join(ROOT, file), "utf8").replace(/@import\s+url\([^)]+\)\s*;?/g, "");
  return `/* ${file} */\n${rewriteCssUrls(css, base)}`;
}
(function buildLettersBundle() {
  const full = [
    ["/assets/css/system/hamburger-icon.css", "/assets/css/system/"],
    ["/assets/css/dist/critical.css", "/assets/css/dist/"],
    ["/assets/css/system/nav-standalone.css", "/assets/css/system/"],
    ["/assets/css/system/pages/letters.css", "/assets/css/system/pages/"],
  ];
  const banner = "/* Generated by scripts/build-letters.mjs. Do not edit. */\n";
  fs.writeFileSync(path.join(ROOT, LETTERS_BUNDLE.slice(1)), banner + full.map(([f, b]) => readCssPart(f, b)).join("\n"));

  const lettersCss = fs.readFileSync(path.join(ROOT, "assets/css/system/pages/letters.css"), "utf8").split("\n");
  // Lines 1–803 are the shell, index, and post header/body. 1191–1247 is the
  // responsive padding that keeps the title under the nav. The rest is below
  // the fold (signup, related, figures, video).
  const marked = (fs.readFileSync(path.join(ROOT, "assets/css/system/pages/letters.css"), "utf8").match(/\/\* critical:start \*\/[\s\S]*?\/\* critical:end \*\//g) || []).join("\n");
  // The slice can stop inside an @media block; close it so the marked rules below aren't swallowed by it.
  const shell = [...lettersCss.slice(0, 803), ...lettersCss.slice(1190, 1247)].join("\n");
  const bare = shell.replace(/\/\*[\s\S]*?\*\//g, "");
  const open = (bare.match(/{/g) || []).length - (bare.match(/}/g) || []).length;
  const above = [shell, "}".repeat(Math.max(0, open)), marked].join("\n");
  const blocking = [
    ["/assets/css/system/hamburger-icon.css", "/assets/css/system/"],
    ["/assets/css/system/tokens.css", "/assets/css/system/"],
    ["/assets/css/system/background.css", "/assets/css/system/"],
    ["/assets/css/system/fonts.css", "/assets/css/system/"],
    ["/assets/css/system/eyebrows.css", "/assets/css/system/"],
    ["/assets/css/system/page-transitions.css", "/assets/css/system/"],
    ["/assets/css/system/headings.css", "/assets/css/system/"],
    ["/assets/css/system/nav-standalone.css", "/assets/css/system/"],
  ];
  fs.writeFileSync(
    path.join(ROOT, LETTERS_CRITICAL.slice(1)),
    banner + blocking.map(([f, b]) => readCssPart(f, b)).join("\n") + "\n/* letters above the fold */\n" + rewriteCssUrls(above, "/assets/css/system/pages/")
  );
})();

// Serve a .webp next to a .jpg/.png cover when one exists.
function coverWebp(src) {
  const webp = src.replace(/\.(jpe?g|png)$/i, ".webp");
  const hasWebp = webp !== src && src.startsWith("/") && fs.existsSync(path.join(ROOT, webp.slice(1)));
  return hasWebp ? webp : null;
}

function coverSmall(webp) {
  const small = webp.replace(/\.webp$/, "-800.webp");
  return fs.existsSync(path.join(ROOT, small.slice(1))) ? small : null;
}

function coverPicture(src, attrs) {
  const webp = coverWebp(src);
  const img = `<img src="${esc(src)}" ${attrs} />`;
  if (!webp) return img;
  const small = coverSmall(webp);
  const sizes = attrs.includes("letter__cover") ? "(max-width: 760px) 100vw, 728px" : "320px";
  const srcset = small ? `${esc(small)} 800w, ${esc(webp)} 1536w` : esc(webp);
  const sizesAttr = small ? ` sizes="${sizes}"` : "";
  return `<picture><source srcset="${srcset}"${sizesAttr} type="image/webp" />${img}</picture>`;
}

// Fetch the cover before the parser reaches the <img>, so it can be the first paint.
function coverPreload(src) {
  if (!src) return "";
  const webp = coverWebp(src);
  const small = webp && coverSmall(webp);
  if (small) {
    return `  <link rel="preload" as="image" imagesrcset="${esc(small)} 800w, ${esc(webp)} 1536w" imagesizes="(max-width: 760px) 100vw, 728px" type="image/webp" fetchpriority="high" />\n`;
  }
  const href = webp || src;
  const type = webp ? ' type="image/webp"' : "";
  return `  <link rel="preload" as="image" href="${esc(href)}"${type} fetchpriority="high" />\n`;
}
const POSTS_DIR = path.join(ROOT, "letters", "_posts");
const OUT_DIR = path.join(ROOT, "letters");

// Case study clips: play only while on screen; reduced motion keeps the poster still.
// Chat bubbles and small diagrams play once, when they scroll into view.
const CS_CHAT_JS = `<script>(function(){var n=[].slice.call(document.querySelectorAll(".cs-chat"));if(!n.length||!("IntersectionObserver" in window)||(window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches))return;n.forEach(function(el){el.classList.add("is-waiting");});var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.remove("is-waiting");e.target.classList.add("is-in");io.unobserve(e.target);}});},{threshold:0.4});n.forEach(function(el){io.observe(el);});})();</script>\n`;
const CS_CLIP_JS = `<script>(function(){var v=[].slice.call(document.querySelectorAll("video.cs-clip"));if(!v.length)return;var still=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;if(window.matchMedia&&matchMedia("(max-width: 640px)").matches)v.forEach(function(el){var d=el.dataset;if(d.mSrc){el.poster=d.mPoster;el.width=d.mW;el.height=d.mH;el.src=d.mSrc;}});v.forEach(function(el){el.removeAttribute("autoplay");el.pause();});if(still||!("IntersectionObserver" in window)){if(!still)v.forEach(function(el){el.play().catch(function(){});});return;}var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.play().catch(function(){});}else{e.target.pause();}});},{threshold:0.35});v.forEach(function(el){io.observe(el);});})();</script>\n`;

// Pixel size of a local PNG, JPEG or WebP (no dependency). Returns null when unknown.
// Cache-busting for media that gets re-encoded under the same name (clips, posters).
function bust(href) {
  if (!href || !href.startsWith("/") || href.includes("?")) return href;
  try { return href + "?v=" + crypto.createHash("md5").update(fs.readFileSync(path.join(ROOT, href))).digest("hex").slice(0, 8); } catch { return href; }
}
function imageSize(href) {
  if (!href || /^https?:/.test(href)) return null;
  let b;
  try { b = fs.readFileSync(path.join(ROOT, decodeURI(href.split("?")[0]))); } catch { return null; }
  if (b.readUInt32BE(0) === 0x89504e47) return { w: b.readUInt32BE(16), h: b.readUInt32BE(20) };
  if (b.toString("ascii", 0, 4) === "RIFF" && b.toString("ascii", 8, 12) === "WEBP") {
    const t = b.toString("ascii", 12, 16);
    if (t === "VP8X") return { w: 1 + b.readUIntLE(24, 3), h: 1 + b.readUIntLE(27, 3) };
    if (t === "VP8L") { const v = b.readUInt32LE(21); return { w: (v & 0x3fff) + 1, h: ((v >> 14) & 0x3fff) + 1 }; }
    if (t === "VP8 ") return { w: b.readUInt16LE(26) & 0x3fff, h: b.readUInt16LE(28) & 0x3fff };
    return null;
  }
  if (b[0] === 0xff && b[1] === 0xd8) {
    let i = 2;
    while (i < b.length) {
      if (b[i] !== 0xff) { i++; continue; }
      const m = b[i + 1], len = b.readUInt16BE(i + 2);
      if (m >= 0xc0 && m <= 0xcf && m !== 0xc4 && m !== 0xc8 && m !== 0xcc) return { w: b.readUInt16BE(i + 7), h: b.readUInt16BE(i + 5) };
      i += 2 + len;
    }
  }
  return null;
}

// ── Podcast videos ────────────────────────────────────────────────────────
// Drop <!-- video:YOUTUBE_ID --> on its own line in a post. Metadata and the
// takeaways shown under the player live in letters/_videos.json. Renders a
// click-to-load thumbnail (no YouTube JS until play) plus VideoObject schema.
const VIDEOS_FILE = path.join(ROOT, "letters", "_videos.json");
const VIDEOS = fs.existsSync(VIDEOS_FILE) ? JSON.parse(fs.readFileSync(VIDEOS_FILE, "utf8")) : {};
const PLAY_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.14v13.72a1 1 0 0 0 1.52.85l10.6-6.86a1 1 0 0 0 0-1.7L9.52 4.3A1 1 0 0 0 8 5.14Z" fill="currentColor"/></svg>';
function videoBlock(id) {
  const v = VIDEOS[id];
  const mins = Math.round(v.seconds / 60);
  return `<figure class="letter-video" data-video-id="${id}">
  <div class="letter-video__frame">
    <button class="letter-video__play" type="button" aria-label="Play video: ${esc(v.title)}">
      <picture><source srcset="https://i.ytimg.com/vi_webp/${id}/sddefault.webp" type="image/webp" /><img src="https://i.ytimg.com/vi/${id}/sddefault.jpg" alt="" width="640" height="480" loading="lazy" decoding="async" /></picture>
      <span class="letter-video__btn">${PLAY_ICON}</span>
    </button>
  </div>
  <figcaption class="letter-video__cap">
    <span class="letter-video__eyebrow">The Design Table Podcast &middot; ${mins} min</span>
    <span class="letter-video__title">${esc(v.title)}</span>
    <ul class="letter-video__takeaways">${v.takeaways.map((t) => `<li>${esc(t)}</li>`).join("")}</ul>
  </figcaption>
</figure>`;
}
function videoSchema(id) {
  const v = VIDEOS[id];
  const m = Math.floor(v.seconds / 60), sec = v.seconds % 60;
  return {
    "@context": "https://schema.org",
    "@type": "VideoObject",
    name: v.title,
    description: v.description,
    thumbnailUrl: [`https://i.ytimg.com/vi/${id}/maxresdefault.jpg`, `https://i.ytimg.com/vi/${id}/hqdefault.jpg`],
    uploadDate: v.uploadDate,
    duration: `PT${m}M${sec}S`,
    contentUrl: `https://www.youtube.com/watch?v=${id}`,
    embedUrl: `https://www.youtube.com/embed/${id}`,
    publisher: { "@type": "Organization", name: "The Design Table Podcast", url: "https://www.designtablepodcast.com" },
  };
}
const SITE = "https://www.mrtylerwhite.com";
const KIT_FORM = "https://app.kit.com/forms/4969496/subscriptions";
const AUTHOR_IMG = "/assets/images/tyler-white-avatar-v2.jpg";
const DEFAULT_OG = "/assets/images/og-home.jpg";
// Letter covers are generated at 1536x1024 (3:2).
const COVER_W = 1536;
const COVER_H = 1024;

const TOPICS = {
  "case-studies": "Case Studies",
  kickoffs: "Kickoffs & PRDs",
  "ai-workflow": "AI Workflow",
  career: "Career",
};

const CTAS = {
  "case-study": {
    eyebrow: "Free Claude Skill",
    title: "Show what your last project was worth.",
    body: "The 15 Minute Case Study. Paste your rough notes, answer the hard questions, walk away with the business story.",
    href: "/roi-case-study-template/",
    label: "Get the 15 Minute Case Study",
    offerEyebrow: "Free Claude Skill",
    offer: "Turn your last project into a case study that shows what it was worth, in 15 minutes.",
  },
  "decision-record": {
    eyebrow: "Free Claude Skill",
    title: "Is it worth building?",
    body: "The 10 Minute Decision Record. Answer 4 questions about the feature you're about to start. Walk into your kickoff knowing what you're building, what you're not, and how you'll know it worked.",
    href: "/decision-record/",
    label: "Get the 10 Minute Decision Record",
    offerEyebrow: "Free Claude Skill",
    offer: "Answer 4 questions. Know what you're building.",
  },
  "builder-loop": {
    eyebrow: "Free playbook",
    title: "Shipping is easy now.\nHitting the target isn't.",
    body: "The Builder Loop. The playbook I run on every project, from kickoff to the 2-week readout. Eight short lessons and one example feature followed all the way around.",
    href: "/builder-loop/?utm_source=site&utm_medium=letter&utm_campaign=builder-loop",
    label: "Get the free Builder Loop playbook",
    offerEyebrow: "Free playbook",
    offer: "Kickoff to 2-week readout in eight short lessons.",
  },
  "builder-kickoff": {
    eyebrow: "Builder Kickoff™ · $97",
    title: "Run the kickoff.\nGet the PRD.",
    body: "Seven short lessons. Record your next kickoff, and get the PRD, the business case and the prototype direction the same day.",
    href: "/builder-kickoff/",
    label: "See how Builder Kickoff works",
    offerEyebrow: "Builder Kickoff™",
    offer: "Run one kickoff and leave with the PRD, the business case and the prototype prompt.",
  },
  "funnel-simulator": {
    eyebrow: "Free Claude Skill",
    title: "Find the leak.\nThen aim.",
    body: "The Funnel Simulator. Map every step from visitor to paid on one screen, pull in your real numbers, and rank every fix by what it's worth.",
    href: "/funnel-simulator/?utm_source=site&utm_medium=letter&utm_campaign=funnel-analysis",
    label: "Get the free Funnel Simulator",
    offerEyebrow: "Free Claude Skill",
    offer: "Map your funnel, find the leak, rank every fix by revenue.",
  },
  newsletter: null,
};

// ── Reader offers (front matter `readerOffer`) ────────────────────────────
// What newsletter readers see in place of the free lead magnet: one featured
// paid product per letter, always at full price (the subscriber code only goes out
// as a thank-you in the last Foundation email). `card` feeds the sidebar/inline card, `cta` the end
// block (same shape as CTAS). Clicks fire letters_reader_offer_click.
const HIREABLE_COURSE_URL = "https://www.designtablepodcast.com/products/become-a-modern-in-demand-product-designer";
const READER_OFFERS = {
  "builder-kickoff": {
    card: {
      label: "Builder Kickoff™ · $97",
      title: "Run the kickoff. Get the PRD.",
      description: "Seven short lessons. Leave your next kickoff with the PRD, the business case and the prototype direction.",
      href: "/builder-kickoff/?utm_source=site&utm_medium=letter&utm_campaign=reader-offer",
      link: "See how it works",
    },
    cta: {
      ...CTAS["builder-kickoff"],
      href: "/builder-kickoff/?utm_source=site&utm_medium=letter&utm_campaign=reader-offer",
    },
  },
  "hireable-course": {
    card: {
      label: "Course · $129",
      title: "Become a Hireable Product Designer",
      description: "The course Nick and I built. Prototype in code, then present the work so you get the job.",
      href: `${HIREABLE_COURSE_URL}?utm_source=mrtylerwhite&utm_medium=letter&utm_campaign=reader-offer`,
      link: "Get the course",
    },
    cta: {
      eyebrow: "Become a Hireable Product Designer · $129",
      title: "Ship it as a link.\nGet hired.",
      body: "The course Nick and I built for designers who need the job. Prototype in code so your work ships as a link, then present it so you get hired.",
      href: `${HIREABLE_COURSE_URL}?utm_source=mrtylerwhite&utm_medium=letter&utm_campaign=reader-offer`,
      label: "See the course",
    },
  },
};
// Audience wrappers: CSS hides .aud-reader unless <html> has .is-reader, and .aud-cold when it does.
const forAudience = (html, who) => html.replace(/<aside class="/g, `<aside class="aud-${who} `);
// Runs in <head> before paint so the right card shows without a flash.
const READER_DETECT = `<script>try{if(new URLSearchParams(location.search).get("utm_source")==="kit")localStorage.setItem("mtw_reader","1");if(localStorage.getItem("mtw_reader")==="1")document.documentElement.classList.add("is-reader")}catch(e){}</script>`;

// Small product mock beside each CTA (decorative; hidden from screen readers).
const CHECK = `<svg viewBox="0 0 16 16" width="12" height="12" aria-hidden="true"><path d="M3.5 8.5l3 3 6-7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const ctaStep = (title, meta, state) => `<div class="cta-step cta-step--${state}"><span class="cta-step__ico">${state === "done" ? CHECK : '<span class="cta-spin"></span>'}</span><span class="cta-step__text"><span class="cta-step__title">${title}</span><span class="cta-step__meta">${meta}</span></span><span class="cta-step__state">${state === "done" ? "Done" : "Running"}</span></div>`;
const CTA_ART = {
  "builder-kickoff": `<div class="letter-cta__art" aria-hidden="true"><div class="cta-card">
    <div class="cta-card__head"><span class="cta-card__dot"></span>Builder Kickoff&trade; workflow</div>
    ${ctaStep("Kickoff recorded", "60 min &middot; 4 people", "done")}
    ${ctaStep("Problem and bet", "Recovery 35% &rarr; 60%", "done")}
    ${ctaStep("PRD drafted", "From the transcript", "done")}
    ${ctaStep("Prototype prompt", "Writing&hellip;", "live")}
  </div></div>`,
  "decision-record": `<div class="letter-cta__art" aria-hidden="true"><div class="cta-card cta-card--chat">
    <div class="cta-card__head"><span class="cta-card__dot"></span>The 10 Minute Decision Record</div>
    <div class="cta-msg cta-msg--ai">How much time is this worth to you?</div>
    <div class="cta-msg cta-msg--you">Two weeks, tops.</div>
    <div class="cta-msg cta-msg--ai">What are you NOT doing?</div>
    <div class="cta-step cta-step--done cta-step--result"><span class="cta-step__ico">${CHECK}</span><span class="cta-step__text"><span class="cta-step__title">Decision record drafted</span><span class="cta-step__meta">Decision &middot; appetite &middot; what&rsquo;s out</span></span></div>
  </div></div>`,
  "builder-loop": `<div class="letter-cta__art" aria-hidden="true"><div class="cta-card">
    <div class="cta-card__head"><span class="cta-card__dot"></span>The Builder Loop</div>
    ${[["Find the target", "One decision sentence"], ["Write it down", "The brief everyone builds against"], ["Prove it&rsquo;s worth hitting", "Two insights, one number"], ["Build toward it", "Prototype in five days"], ["Check your aim", "Quality pass and visual QA"], ["Did you hit it?", "2-week readout"]]
      .map(([t, m], i) => `<div class="cta-step cta-step--num"><span class="cta-step__ico cta-step__num">${i + 1}</span><span class="cta-step__text"><span class="cta-step__title">${t}</span><span class="cta-step__meta">${m}</span></span></div>`).join("\n    ")}
  </div></div>`,
  "hireable-course": `<div class="letter-cta__art" aria-hidden="true"><div class="cta-card">
    <div class="cta-card__head"><span class="cta-card__dot"></span>Become a Hireable Product Designer</div>
    ${ctaStep("Start the project right", "The kickoff questions", "done")}
    ${ctaStep("Prototype in code", "Live link with variations", "done")}
    ${ctaStep("Sell the work", "Portfolio and interview", "live")}
  </div></div>`,
  "case-study": `<div class="letter-cta__art" aria-hidden="true"><div class="cta-card cta-card--chat">
    <div class="cta-card__head"><span class="cta-card__dot"></span>The 15 Minute Case Study</div>
    <div class="cta-msg cta-msg--ai">What actually changed after you shipped?</div>
    <div class="cta-msg cta-msg--you">Billing tickets dropped by about half.</div>
    <div class="cta-msg cta-msg--ai">From what baseline, over how long?</div>
    <div class="cta-step cta-step--done cta-step--result"><span class="cta-step__ico">${CHECK}</span><span class="cta-step__text"><span class="cta-step__title">Business story drafted</span><span class="cta-step__meta">Decision &middot; tradeoff &middot; result</span></span></div>
  </div></div>`,
};

// ── Inline figures ────────────────────────────────────────────────────────
// Drop <!-- figure:name --> on its own line in a post to place one of these.
// Built from Tailark's illustration primitives (tailark.com/illustrations/flow):
// muted tray, white ring-1 cards, h-1 skeleton lines, foreground/15 connectors
// with an animated gradient beam, and a black/75 node. Brand brown replaces their accent colours.
const lucideIcon = (cls, paths) =>
  `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`;
const ICON = {
  receipt: '<path d="M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1Z"/><path d="M16 8h-6a2 2 0 1 0 0 4h4a2 2 0 1 1 0 4H8"/><path d="M12 17.5v-11"/>',
  signature: '<path d="m21 17-2.156-1.868A.5.5 0 0 0 18 15.5v.5a1 1 0 0 1-1 1h-2a1 1 0 0 1-1-1c0-2.545-3.991-3.97-8.5-4a1 1 0 0 0 0 5c4.153 0 4.745-11.295 5.708-13.5a2.5 2.5 0 1 1 3.31 3.284"/><path d="M3 21h18"/>',
  split: '<path d="M16 3h5v5"/><path d="M8 3H3v5"/><path d="M12 22v-8.3a4 4 0 0 0-1.172-2.872L3 3"/><path d="m15 9 6-6"/>',
  scale: '<path d="m16 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z"/><path d="m2 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z"/><path d="M7 21h10"/><path d="M12 3v18"/><path d="M3 7h2c2 0 5-1 7-2 2 1 5 2 7 2h2"/>',
  alert: '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><path d="M12 9v4"/><path d="M12 17h.01"/>',
  check: '<circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/>',
  dashboard: '<rect width="7" height="9" x="3" y="3" rx="1"/><rect width="7" height="5" x="14" y="3" rx="1"/><rect width="7" height="9" x="14" y="12" rx="1"/><rect width="7" height="5" x="3" y="16" rx="1"/>',
  wand: '<path d="m21.64 3.64-1.28-1.28a1.21 1.21 0 0 0-1.72 0L2.36 18.64a1.21 1.21 0 0 0 0 1.72l1.28 1.28a1.2 1.2 0 0 0 1.72 0L21.64 5.36a1.2 1.2 0 0 0 0-1.72"/><path d="m14 7 3 3"/><path d="M5 6v4"/><path d="M19 14v4"/><path d="M10 2v2"/><path d="M7 8H3"/><path d="M21 16h-4"/><path d="M11 3H9"/>',
  trend: '<path d="M16 7h6v6"/><path d="m22 7-8.5 8.5-5-5L2 17"/>',
  users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
  pen: '<path d="M12 20h9"/><path d="M16.376 3.622a1 1 0 0 1 3.002 3.002L7.368 18.635a2 2 0 0 1-.855.506l-2.872.838a.5.5 0 0 1-.62-.62l.838-2.872a2 2 0 0 1 .506-.854z"/>',
  rocket: '<path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z"/><path d="m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z"/><path d="M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0"/><path d="M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5"/>',
  lightbulb: '<path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"/><path d="M9 18h6"/><path d="M10 22h4"/>',
  search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
  filter: '<polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/>',
  user: '<path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
  calendar: '<path d="M8 2v4"/><path d="M16 2v4"/><rect width="18" height="18" x="3" y="4" rx="2"/><path d="M3 10h18"/>',
  x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
  message: '<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/>',
  refresh: '<path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 16H3v5"/>',
};
const skel = `<div class="tk-skel"><div class="tk-row"><i class="tk-f"></i><i class="tk-w8"></i></div><div class="tk-row"><i class="tk-f"></i><i class="tk-w8"></i></div><div class="tk-row"><i class="tk-full"></i></div><div class="tk-row tk-row--1"><i class="tk-3"></i><i class="tk-3"></i></div><div class="tk-row tk-row--1 tk-mt4"><i class="tk-23"></i><i class="tk-3"></i></div><div class="tk-row tk-row--1"><i class="tk-3"></i><i class="tk-3"></i></div></div>`;
const usageCard = (l1, l2, icon) => `<div class="tk-card tk-usage"><div class="tk-usage__head"><div class="tk-usage__title">${l1} <br>${l2}</div>${lucideIcon("tk-usage__ico", ICON[icon])}</div>${skel}</div>`;
const pill = (label, icon, tone, sub = "") => `<div class="tk-card tk-pill${sub ? " tk-pill--tile" : ""}">${sub ? `<div class="tk-tile tk-tile--${tone}">${lucideIcon("tk-ico", ICON[icon])}</div><div><div class="tk-pill__label">${label}</div><div class="tk-pill__sub">${sub}</div></div>` : `${lucideIcon(`tk-ico tk-ico--${tone}`, ICON[icon])}<span class="tk-pill__label">${label}</span>`}</div>`;
const beamGrad = (id, x1, y1, x2, y2) => `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"><stop offset="0%" stop-color="#D16D54" stop-opacity="0"/><stop offset="50%" stop-color="#E99C89"/><stop offset="100%" stop-color="#D16D54"/></linearGradient>`;

const tilePill = (label, sub, icon, tone, d, extra = "") => `<div class="tk-card tk-pill tk-pill--tile tk-rise${extra}" style="--d:${d}s"><div class="tk-tile tk-tile--${tone}">${lucideIcon("tk-ico", ICON[icon])}</div><div><div class="tk-pill__label">${label}</div><div class="tk-pill__sub">${sub}</div></div></div>`;
const browserBar = `<div class="tk-browser__bar"><i></i><i></i><i></i></div>`;
const statCard = (num, label, d) => `<div class="tk-card tk-stat tk-rise" style="--d:${d}s"><div class="tk-stat__num">${num}</div><div class="tk-stat__label">${label}</div></div>`;
const gridCard = (year, outcome, dx, d) => `<div class="tk-gcard tk-rise" style="--d:${d}s;--dx:${dx}px"><div class="tk-card tk-gcard__in"><div class="tk-gcard__top"><span class="tk-dot tk-dot--${outcome}"></span><span class="tk-gcard__year">${year}</span></div><div class="tk-skel"><div class="tk-row"><i class="tk-full"></i></div><div class="tk-row tk-row--1"><i class="tk-23"></i><i class="tk-3"></i></div></div></div></div>`;




// ── Kickoff letter charts ──────────────────────────────────────────────────
// Same idiom as day60-chart (tk-chart head, desktop + phone drawings, tk-draw / tk-fade on scroll).
// Two-group comparisons use solid brand vs. hatched brand, like the Builder Loop course charts.
const kcHatch = (id) => `<pattern id="${id}" patternUnits="userSpaceOnUse" width="7" height="7" patternTransform="rotate(45)"><rect width="7" height="7" fill="rgba(209,109,84,0.12)"/><path d="M0 0V7" stroke="#C95336" stroke-width="2.2"/></pattern>`;
const kcAxes = (d, ticks, fmt) => ticks.map((v) => { const y = d.Y(v); return `<text x="${d.x0 - 10}" y="${(y + 4).toFixed(1)}" text-anchor="end" font-size="${d.fs}" fill="#52525b">${fmt(v)}</text><path d="M${d.x0} ${y.toFixed(1)} H${d.x1}" stroke="rgba(35,9,20,0.06)"/>`; }).join("");
function kcScopeSvg(cls, W, H, x0, x1, fs, gid) {
  const T = 18, B = 250, max = 20, n = 8;
  const X = (i) => x0 + (i / n) * (x1 - x0), Y = (v) => B - (v / max) * (B - T);
  const d = { x0, x1, fs, Y };
  const withList = [6, 6, 7, 7, 7, 7, 7, 7, 7], without = [6, 7, 9, 11, 12, 14, 15, 17, 18];
  const pts = (a) => a.map((v, i) => `${X(i).toFixed(1)} ${Y(v).toFixed(1)}`);
  const xl = (cls === "tk-ring__m" ? [0, 4, 8] : [0, 2, 4, 6, 8]).map((i) => `<text x="${X(i).toFixed(1)}" y="${B + 22}" text-anchor="${i === 0 ? "start" : i === n ? "end" : "middle"}" font-size="${fs}" fill="#52525b">${i === 0 ? "Kickoff" : "Week " + i}</text>`).join("");
  return `<svg class="${cls}" viewBox="0 0 ${W} ${H}" fill="none" font-family="Inter, var(--ds-font-body)">
      <defs><linearGradient id="${gid}" x1="0" y1="${T}" x2="0" y2="${B}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#D16D54" stop-opacity="0.18"/><stop offset="1" stop-color="#D16D54" stop-opacity="0.02"/></linearGradient></defs>
      ${kcAxes(d, [0, 5, 10, 15, 20], (v) => v)}${xl}
      <path class="tk-fade" d="M${pts(withList).join(" L")} L${X(n)} ${B} L${X(0)} ${B} Z" fill="url(#${gid})"/>
      <path class="tk-draw" pathLength="1" d="M${pts(without).join(" L")}" stroke="#a1a1aa" stroke-width="1.75" stroke-dasharray="1" stroke-linecap="round" stroke-linejoin="round"/>
      <path class="tk-draw" pathLength="1" d="M${pts(withList).join(" L")}" stroke="#AA462D" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
      <g class="tk-fade"><circle cx="${X(n)}" cy="${Y(18)}" r="5" fill="#fff" stroke="#a1a1aa" stroke-width="2.5"/><text x="${X(n) - 10}" y="${Y(18) - 10}" text-anchor="end" font-size="${fs}" font-weight="600" fill="#71717a">No out list &middot; 18</text>
      <circle cx="${X(n)}" cy="${Y(7)}" r="5" fill="#fff" stroke="#AA462D" stroke-width="2.5"/><text x="${X(n) - 10}" y="${Y(7) - 12}" text-anchor="end" font-size="${fs}" font-weight="600" fill="#AA462D">Out list written &middot; 7</text></g>
      </svg>`;
}
function kcCostSvg(cls, W, H, x0, x1, fs, hid) {
  const T = 18, B = 250, max = 120;
  const Y = (v) => B - (v / max) * (B - T), d = { x0, x1, fs, Y };
  const bars = [["Kickoff", 1, "solid"], ["Design, week 2", 8, "hatch"], ["Build, week 4", 40, "hatch"], ["After launch", 120, "hatch"]];
  const slot = (x1 - x0) / bars.length, bw = Math.min(64, slot * 0.56);
  const body = bars.map(([lab, v, kind], i) => {
    const cx = x0 + slot * (i + 0.5), top = Math.min(Y(v), B - 3), h = B - top, r = Math.min(5, h / 2), bx = cx - bw / 2;
    const dPath = `M${bx.toFixed(1)} ${B} V${(top + r).toFixed(1)} Q${bx.toFixed(1)} ${top.toFixed(1)} ${(bx + r).toFixed(1)} ${top.toFixed(1)} H${(bx + bw - r).toFixed(1)} Q${(bx + bw).toFixed(1)} ${top.toFixed(1)} ${(bx + bw).toFixed(1)} ${(top + r).toFixed(1)} V${B} Z`;
    const fill = kind === "solid" ? `fill="#C95336"` : `fill="url(#${hid})" stroke="#C95336" stroke-width="1.5"`;
    const words = lab.split(", ");
    return `<path class="tk-grow" style="--d:${(0.3 + i * 0.18).toFixed(2)}s" d="${dPath}" ${fill}/>
      <text class="tk-fade" x="${cx.toFixed(1)}" y="${(top - 10).toFixed(1)}" text-anchor="middle" font-size="${fs + 2}" font-weight="700" fill="#230914">${v}h</text>
      <text x="${cx.toFixed(1)}" y="${B + 20}" text-anchor="middle" font-size="${fs}" fill="#52525b">${words[0]}</text>${words[1] ? `<text x="${cx.toFixed(1)}" y="${B + 20 + fs + 3}" text-anchor="middle" font-size="${fs}" fill="#71717a">${words[1]}</text>` : ""}`;
  }).join("");
  return `<svg class="${cls}" viewBox="0 0 ${W} ${H}" fill="none" font-family="Inter, var(--ds-font-body)">
      <defs>${kcHatch(hid)}</defs>
      ${kcAxes(d, [0, 40, 80, 120], (v) => v + "h")}${body}
      </svg>`;
}
const KC_LEGEND = (a, b, bKind) => `<div class="tk-chart__legend"><span><i class="kc-sw kc-sw--solid"></i>${a}</span><span><i class="kc-sw kc-sw--${bKind}"></i>${b}</span></div>`;
// Interactive: drag the sliders, see what skipping the hour costs. Logic in /assets/js/kickoff-cost.js.
const kcRange = (id, label, min, max, step, val, fmt) => `<div class="kc-row"><label for="kc-${id}">${label}</label><output for="kc-${id}" data-kc-out="${id}">${fmt}</output><input id="kc-${id}" name="${id}" type="range" min="${min}" max="${max}" step="${step}" value="${val}" /></div>`;
const KICKOFF_CALCULATOR = `<figure class="letter-fig kc" data-kickoff-cost>
  <div class="tk-tray"><div class="tk-ring tk-chart kc__card">
    <div class="tk-chart__head"><div><p class="tk-chart__title">What skipping the kickoff costs</p><p class="tk-chart__sub">Drag the sliders to match your team. One hour now vs. the rework later.</p></div>
      <div class="tk-chart__kpi"><b data-kc-out="ratio">80&times;</b><span>what the hour costs</span></div></div>
    <div class="kc__inputs">
      ${kcRange("people", "People on the project", 2, 12, 1, 5, "5")}
      ${kcRange("cost", "Weekly cost per person", 1500, 6000, 250, 3000, "$3,000")}
      ${kcRange("weeks", "Weeks lost to rework", 0, 6, 0.5, 2, "2 weeks")}
    </div>
    <div class="kc__bars">
      <div class="kc__bar"><span class="kc__lab">The 60-minute kickoff</span><span class="kc__track"><i class="kc__fill kc__fill--solid" data-kc-bar="kickoff"></i></span><b data-kc-out="kickoff">$375</b></div>
      <div class="kc__bar"><span class="kc__lab">The rework you skip it for</span><span class="kc__track"><i class="kc__fill kc__fill--hatch" data-kc-bar="rework"></i></span><b data-kc-out="rework">$30,000</b></div>
    </div>
  </div></div>
  <figcaption>The math is simple on purpose: people &times; weekly cost &times; weeks of rework, against one hour of the same people.</figcaption>
</figure>`;

// Tailark "Invoice" (tailark.com/illustrations/workspace): stacked card, mono amount,
// mini signed document, label rows fading out at the bottom. Real numbers instead of placeholders.
const invoiceCard = (id, amount, sub, roi, rows, caption) => `<figure class="letter-fig">
  <div class="tk-tray"><div class="tk-invc-stage" aria-hidden="true"><div class="tk-invc-stack"><span class="tk-invc-ghost tk-invc-ghost--1"></span><span class="tk-invc-ghost tk-invc-ghost--2"></span>
    <div class="tk-invc">
      <div class="tk-invc__top">
        <div>
          ${lucideIcon("tk-invc__logo", ICON.receipt)}
          <div class="tk-invc__id">${id}</div>
          <div class="tk-invc__amount" data-count="${amount.replace(/[^0-9]/g, "")}" data-prefix="${amount.startsWith("$") ? "$" : ""}">${amount}</div>
          <div class="tk-invc__due">${sub}${roi ? ` <span class="tk-invc__roi">${roi}</span>` : ""}</div>
        </div>
      </div>
      <div class="tk-invc__rows">${rows.map(([k, v], n) => `<div class="tk-invc__row" style="--d:${(0.55 + n * 0.09).toFixed(2)}s"><span>${k}</span><b>${v}</b></div>`).join("")}</div>
    </div>
  </div></div></div>
  <figcaption>${caption}</figcaption>
</figure>`;


// ROI of design calculator: fixed time, variable scope. Start from the bet (weeks x people x cost),
// then the change you expect, then the verdict. Same invoice card as the worked examples.
const calcIn = (id, label, val, suffix, step = "any", prefix = "") => `<div class="tk-invc__row roi-calc__row"><label for="rc-${id}">${label}</label><span class="roi-calc__in">${prefix ? `<i>${prefix}</i>` : ""}<input id="rc-${id}" name="${id}" type="number" inputmode="decimal" min="0" step="${step}" value="${val}" />${suffix ? `<i>${suffix}</i>` : ""}</span></div>`;
const ROI_CALCULATOR = `<div class="tk-tray roi-calc" data-roi-calc>
  <div class="tk-invc-stage"><div class="tk-invc-stack"><span class="tk-invc-ghost tk-invc-ghost--1" aria-hidden="true"></span><span class="tk-invc-ghost tk-invc-ghost--2" aria-hidden="true"></span>
    <form class="tk-invc roi-calc__card" novalidate onsubmit="return false">
      <div class="roi-calc__tabs" role="tablist" aria-label="What the work moves">
        <button type="button" role="tab" aria-selected="true" data-lever="cost">Cost</button>
        <button type="button" role="tab" aria-selected="false" data-lever="revenue">Revenue</button>
        <button type="button" role="tab" aria-selected="false" data-lever="retention">Retention</button>
      </div>
      <div class="tk-invc__top">
        <div>
          ${lucideIcon("tk-invc__logo", ICON.receipt)}
          <div class="tk-invc__id">ROI-004 &middot; YOURS</div>
          <output class="tk-invc__amount" data-out="value" aria-live="polite">$5,760</output>
          <div class="tk-invc__due"><span data-out="valueLabel">Saved in year one</span> <span class="tk-invc__roi" data-out="roiChip">&minus;28% ROI</span></div>
        </div>
      </div>
      <div class="roi-calc__group">
        <div class="roi-calc__label">The bet</div>
        <div class="tk-invc__rows">
          ${calcIn("weeks", "Weeks", 1, "wks", "0.5")}
          ${calcIn("people", "People on it", 2, "", "1")}
          ${calcIn("rate", "Weekly cost each", 4000, "", "100", "$")}
        </div>
      </div>
      <div class="roi-calc__group">
        <div class="roi-calc__label">The change</div>
        <div class="tk-invc__rows" data-lever-fields="cost">
          ${calcIn("tickets", "Tickets a month", 120, "", "1")}
          ${calcIn("minutes", "Minutes each", 12, "min", "1")}
          ${calcIn("support", "Support cost", 40, "/hr", "1", "$")}
          ${calcIn("cut", "Tickets cut by", 50, "%", "1")}
        </div>
        <div class="tk-invc__rows" data-lever-fields="revenue" hidden>
          ${calcIn("trials", "Trials a month", 1000, "", "1")}
          ${calcIn("convFrom", "Trial to paid now", 8, "%", "0.1")}
          ${calcIn("convTo", "After the change", 9, "%", "0.1")}
          ${calcIn("acvR", "Contract value", 1200, "/yr", "1", "$")}
        </div>
        <div class="tk-invc__rows" data-lever-fields="retention" hidden>
          ${calcIn("customers", "Customers", 2000, "", "1")}
          ${calcIn("churnFrom", "Monthly churn now", 2, "%", "0.1")}
          ${calcIn("churnTo", "After the change", 1.8, "%", "0.1")}
          ${calcIn("acvC", "Contract value", 1200, "/yr", "1", "$")}
        </div>
      </div>
      <div class="roi-calc__group roi-calc__result">
        <div class="tk-invc__rows">
          <div class="tk-invc__row"><span>The bet costs</span><b data-out="cost">$8,000</b></div>
          <div class="tk-invc__row"><span>Worth betting up to</span><b data-out="maxWeeks">0.7 wks</b></div>
          <div class="tk-invc__row"><span>Pays back in</span><b data-out="payback">17 months</b></div>
        </div>
        <p class="roi-calc__verdict" data-out="verdict">Doesn&rsquo;t pay back this year. Cut scope until it fits the bet.</p>
      </div>
    </form>
  </div></div>
</div>`;

// Vertical funnel (funnel analysis letter): steps narrow top to bottom, a pulse runs down
// each connector with the step-to-step rate beside it, and the leak gets the brown ring + tag.
const funnelStep = (label, sub, num, icon, w, d, leak = false) => `<div class="tk-card tk-fstep tk-rise${leak ? " tk-fstep--leak" : ""}" style="--d:${d}s;--w:${w}px"><div class="tk-tile tk-tile--${leak ? "brown" : "muted"}">${lucideIcon("tk-ico", ICON[icon])}</div><div><div class="tk-pill__label">${label}</div><div class="tk-pill__sub">${sub}</div></div><div class="tk-fstep__num">${num}</div>${leak ? '<div class="tk-tag tk-fstep__tag">THE LEAK</div>' : ""}</div>`;
const funnelLink = (rate, id, d, leak = false) => `<div class="tk-fconn tk-rise" style="--d:${d}s"><svg class="tk-lines tk-lines--static" width="2" height="36" viewBox="0 0 2 36" fill="none"><path d="M1 0V36"/><path class="tk-pulse" pathLength="1" d="M1 0V36" stroke="url(#${id})"/><defs>${beamGrad(id, 1, 0, 1, 36)}</defs></svg><span class="tk-fconn__rate${leak ? " tk-fconn__rate--leak" : ""}">${rate}</span></div>`;

const FIGURES = {
  "funnel-example": `<figure class="letter-fig">
  <div class="tk-tray"><div class="tk-stage tk-stage--funnel" role="img" aria-label="Funnel: 1,000 visitors, 100 sign up (10%), 40 activate (40%), 6 pay (15%). Activation is the leak.">
    ${funnelStep("Visitors", "Last 30 days", "1,000", "users", 320, 0.1)}
    ${funnelLink("10% sign up", "tkfa-1", 0.2)}
    ${funnelStep("Sign up", "Created an account", "100", "pen", 290, 0.3)}
    ${funnelLink("40% activate", "tkfa-2", 0.4, true)}
    ${funnelStep("Activate", "Saw why it&rsquo;s worth paying for", "40", "lightbulb", 260, 0.5, true)}
    ${funnelLink("15% pay", "tkfa-3", 0.6)}
    ${funnelStep("Pay", "Paying customers", "6", "receipt", 230, 0.7)}
  </div></div>
  <figcaption>Funnel analysis example with illustrative numbers. Moving activation from 40% to 60% gets you 9 customers without one extra visitor.</figcaption>
</figure>`,
  // Tailark flow: three usage cards → node → invoice
  "timeline-vs-decisions": `<figure class="letter-fig">
  <div class="tk-tray"><div class="tk-stage tk-stage--merge" aria-hidden="true">
    <svg class="tk-lines tk-lines--merge" viewBox="0 0 227 274" fill="none">
      <path d="M226 2.5V62C226 73.05 217.05 82 206 82H140.5C129.45 82 120.5 90.95 120.5 102V151"/>
      <path d="M112.5 0.5V273"/>
      <path d="M0.5 1V62.5C0.5 73.55 9.45 82.5 20.5 82.5H84.5C95.55 82.5 104.5 91.45 104.5 102.5V151"/>
      <path class="tk-beam" d="M226 2.5V62C226 73.05 217.05 82 206 82H140.5C129.45 82 120.5 90.95 120.5 102V151" stroke="url(#tkf1-r)"/>
      <path class="tk-beam tk-beam--late" d="M112.5 0.5V273" stroke="url(#tkf1-v)"/>
      <path class="tk-beam tk-beam--ink" d="M0.5 1V62.5C0.5 73.55 9.45 82.5 20.5 82.5H84.5C95.55 82.5 104.5 91.45 104.5 102.5V151"/>
      <defs>${beamGrad("tkf1-r", 226, 0, 120, 151)}${beamGrad("tkf1-v", 112, 30, 112, 320)}</defs>
    </svg>
    <div class="tk-grid3">${usageCard("The", "decision", "split")}${usageCard("The", "tradeoff", "scale")}${usageCard("What went", "wrong", "alert")}</div>
    <div class="tk-node">${lucideIcon("tk-node__ico", ICON.check)}</div>
    <div class="tk-doc-wrap"><div class="tk-tag">RESULT</div><div class="tk-card tk-doc"><div class="tk-doc__title">CASE STUDY</div>${skel}<div class="tk-doc__bar"></div></div></div>
  </div></div>
  <figcaption>Build the case study from the decisions. The result has somewhere to land.</figcaption>
</figure>`,
  // Tailark flow: trigger pill → dark pill → three outputs
  "title-rewrite": `<figure class="letter-fig">
  <div class="tk-tray"><div class="tk-stage tk-stage--fan" aria-hidden="true">
    <svg class="tk-lines tk-lines--fan" viewBox="0 0 400 240" fill="none">
      <path d="M60 120 H160"/><path d="M220 120 H260"/>
      <path d="M260 120 Q280 120 290 100 L310 50 Q320 30 340 30"/><path d="M260 120 H340"/><path d="M260 120 Q280 120 290 140 L310 190 Q320 210 340 210"/>
      <path class="tk-pulse" pathLength="1" d="M60 120 H160" stroke="url(#tkf2-in)"/>
      <path class="tk-pulse tk-pulse--out" pathLength="1" d="M220 120 H260 Q280 120 290 100 L310 50 Q320 30 340 30" stroke="url(#tkf2-o1)"/>
      <path class="tk-pulse tk-pulse--out" pathLength="1" d="M220 120 H340" stroke="url(#tkf2-o2)"/>
      <path class="tk-pulse tk-pulse--out" pathLength="1" d="M220 120 H260 Q280 120 290 140 L310 190 Q320 210 340 210" stroke="url(#tkf2-o3)"/>
      <defs>${beamGrad("tkf2-in", 220, 120, 160, 120)}${beamGrad("tkf2-o1", 220, 120, 320, 60)}${beamGrad("tkf2-o2", 220, 120, 340, 120)}${beamGrad("tkf2-o3", 220, 120, 320, 180)}</defs>
    </svg>
    <div class="tk-fan">
      ${pill("Dashboard 2.0", "dashboard", "muted")}
      <div class="tk-dark-pill">${lucideIcon("tk-ico tk-ico--brown", ICON.wand)}<span>Rewrite the title</span></div>
      <div class="tk-outs">${pill("The result", "trend", "brown")}${pill("Who it helped", "users", "brown")}${pill("What you did", "pen", "brown")}</div>
    </div>
  </div></div>
  <figcaption>Result first. Who it helped. What you did, last.</figcaption>
</figure>`,
  // Tailark flow: data source → node → three outputs
  "what-went-wrong-slide": `<figure class="letter-fig">
  <div class="tk-tray"><div class="tk-stage tk-stage--split" aria-hidden="true">
    <svg class="tk-lines tk-lines--split" viewBox="0 0 173 165" fill="none">
      <path d="M92.5 81.5V119.18C92.5 128.01 99.66 135.18 108.5 135.18H156.5C165.34 135.18 172.5 142.34 172.5 151.18V164.5"/>
      <path d="M80.5 81.5V119.18C80.5 128.01 73.34 135.18 64.5 135.18H16.5C7.66 135.18 0.5 142.34 0.5 151.18V164.5"/>
      <path d="M86.5 81V164.5"/><path d="M86.5 0.5V80.5"/>
      <path class="tk-flow tk-flow--in" d="M86.5 0.5V80.5" stroke="url(#tkf3-src)"/>
      <path class="tk-flow" d="M92.5 81.5V119.18C92.5 128.01 99.66 135.18 108.5 135.18H156.5C165.34 135.18 172.5 142.34 172.5 151.18V164.5" stroke="url(#tkf3-r)"/>
      <path class="tk-flow" d="M80.5 81.5V119.18C80.5 128.01 73.34 135.18 64.5 135.18H16.5C7.66 135.18 0.5 142.34 0.5 151.18V164.5" stroke="url(#tkf3-l)"/>
      <path class="tk-flow" d="M86.5 81V164.5" stroke="url(#tkf3-c)"/>
      <defs>${beamGrad("tkf3-src", 86.5, 0, 86.5, 81)}${beamGrad("tkf3-c", 86.5, 81, 86.5, 165)}${beamGrad("tkf3-r", 92, 81, 173, 165)}${beamGrad("tkf3-l", 81, 81, 0, 165)}</defs>
    </svg>
    ${pill("What we launched", "rocket", "muted", "Version one")}
    <div class="tk-node tk-node--split">${lucideIcon("tk-node__ico", ICON.alert)}</div>
    <div class="tk-split-outs">${pill("The bet", "lightbulb", "muted")}${pill("The signal", "search", "muted")}${pill("The fix", "refresh", "brown")}</div>
  </div></div>
  <figcaption>What we launched, why we bet on it, how we found out it missed, what we changed. That slide makes the rest of the deck believable.</figcaption>
</figure>`,
  // Tailark flow: three visitors → filter node → keep one, lose the rest
  "portfolio-filter": `<figure class="letter-fig">
  <div class="tk-tray"><div class="tk-stage tk-stage--filter" aria-hidden="true">
    <div class="tk-flow-row">
      <div class="tk-col">${tilePill("Recruiter", "Skimming ten tabs", "user", "muted", 0.1)}${tilePill("Hiring manager", "Needs retention fixed", "user", "brown", 0.22)}${tilePill("Casual visitor", "Just looking", "user", "muted", 0.34)}</div>
      <svg class="tk-lines tk-lines--static" width="64" height="164" viewBox="0 0 64 164" fill="none">
        <path d="M0 22C32 22 32 82 64 82"/><path d="M0 82H64"/><path d="M0 142C32 142 32 82 64 82"/>
        <path class="tk-pulse" pathLength="1" d="M0 22C32 22 32 82 64 82" stroke="url(#tkp1-a)"/>
        <path class="tk-pulse" pathLength="1" d="M0 82H64" stroke="url(#tkp1-b)"/>
        <path class="tk-pulse" pathLength="1" d="M0 142C32 142 32 82 64 82" stroke="url(#tkp1-c)"/>
        <defs>${beamGrad("tkp1-a", 0, 22, 64, 82)}${beamGrad("tkp1-b", 0, 82, 64, 82)}${beamGrad("tkp1-c", 0, 142, 64, 82)}</defs>
      </svg>
      <div class="tk-node tk-node--inline tk-rise" style="--d:0.5s">${lucideIcon("tk-node__ico", ICON.filter)}</div>
      <svg class="tk-lines tk-lines--static" width="64" height="164" viewBox="0 0 64 164" fill="none">
        <path d="M0 82C32 82 32 42 64 42"/><path d="M0 82C32 82 32 122 64 122"/>
        <path class="tk-pulse tk-pulse--out" pathLength="1" d="M0 82C32 82 32 42 64 42" stroke="url(#tkp1-d)"/>
        <defs>${beamGrad("tkp1-d", 0, 82, 64, 42)}</defs>
      </svg>
      <div class="tk-col tk-col--outs">${tilePill("Keeps scrolling", "Your kind of problem", "check", "brown", 0.75)}${tilePill("Closes the tab", "Not a fit. Good.", "x", "muted", 0.85, " tk-leave")}</div>
    </div>
  </div></div>
  <figcaption>A highlight reel tries to keep everyone. A filter keeps the right reader and lets the rest go.</figcaption>
</figure>`,
  // Tailark browser card: hero line, then three numbers count up under it while a scan line sweeps the page
  "proof-strip": `<figure class="letter-fig">
  <div class="tk-tray"><div class="tk-stage tk-stage--proof" aria-hidden="true">
    <div class="tk-card tk-browser tk-rise" style="--d:0.05s">
      ${browserBar}
      <div class="tk-browser__body">
        <div class="tk-hero"><span class="tk-tag tk-tag--inline">HERO</span><div class="tk-hero__line"><i></i></div><div class="tk-hero__line tk-hero__line--short"><i></i></div></div>
        <div class="tk-stats">${statCard('<span class="tk-count tk-count--a"></span>%', "Fewer tickets", 0.45)}${statCard('<span class="tk-count tk-count--b"></span>&times;', "Activation", 0.6)}${statCard('<span class="tk-count tk-count--c"></span> days', "Faster setup", 0.75)}</div>
        <div class="tk-faded"><div class="tk-faded__card"></div><div class="tk-faded__card"></div><div class="tk-faded__card"></div></div>
      </div>
      <div class="tk-scan"></div>
    </div>
  </div></div>
  <figcaption>Three numbers right under the hero. They know the shape of your impact before they read a word. (Numbers are illustrative.)</figcaption>
</figure>`,
  // Tailark segmented toggle: the same six case studies re-sort from date to outcome
  "outcome-grid": `<figure class="letter-fig">
  <div class="tk-tray"><div class="tk-stage tk-stage--sort" aria-hidden="true">
    <div class="tk-toggle tk-rise"><span class="tk-toggle__thumb"></span><span class="tk-toggle__opt tk-toggle__opt--date">By date</span><span class="tk-toggle__opt tk-toggle__opt--out">By outcome</span></div>
    <div class="tk-cols"><span><i class="tk-dot tk-dot--conv"></i>Conversion</span><span><i class="tk-dot tk-dot--ret"></i>Retention</span><span><i class="tk-dot tk-dot--adopt"></i>Adoption</span></div>
    <div class="tk-sortgrid">${gridCard("2024", "conv", 132, 0.2)}${gridCard("2025", "ret", -132, 0.28)}${gridCard("2023", "adopt", 0, 0.36)}${gridCard("2021", "conv", 132, 0.44)}${gridCard("2022", "ret", -132, 0.52)}${gridCard("2020", "adopt", 0, 0.6)}</div>
  </div></div>
  <figcaption>Same six projects. Sorted by date, they tell your career story. Sorted by outcome, they answer the reader's problem.</figcaption>
</figure>`,
  // Tailark flow: case study ends on one button → click → a conversation
  "exit-path": `<figure class="letter-fig">
  <div class="tk-tray"><div class="tk-stage tk-stage--exit" aria-hidden="true">
    <div class="tk-flow-row">
      <div class="tk-card tk-doc tk-doc--exit tk-rise" style="--d:0.1s">
        <div class="tk-doc__title">CASE STUDY</div>
        <div class="tk-rhythm"><span>Problem</span><span>Constraint</span><span>Decision</span><span>Number</span></div>
        ${skel}
        <div class="tk-cta-btn">${lucideIcon("tk-ico", ICON.calendar)}<span>Book a call</span></div>
        <svg class="tk-cursor" viewBox="0 0 24 24" fill="#230914" stroke="#fff" stroke-width="1.5" stroke-linejoin="round"><path d="M4 3l7 17 2.5-7.5L21 10z"/></svg>
      </div>
      <svg class="tk-lines tk-lines--static" width="72" height="40" viewBox="0 0 72 40" fill="none">
        <path d="M0 20H72"/>
        <path class="tk-pulse tk-pulse--click" pathLength="1" d="M0 20H72" stroke="url(#tkp4-a)"/>
        <defs>${beamGrad("tkp4-a", 0, 20, 72, 20)}</defs>
      </svg>
      ${tilePill("Conversation started", "No hunting for a contact page", "message", "brown", 0.6, " tk-booked")}
    </div>
  </div></div>
  <figcaption>Every case study ends on one obvious next step. Nobody who just read your proof should have to go looking for you.</figcaption>
</figure>`,
  // Tailark flow (same as portfolio-filter): three levers → ROI node → keep the money, drop the vibes
  "roi-levers": `<figure class="letter-fig">
  <div class="tk-tray"><div class="tk-stage tk-stage--filter" aria-hidden="true">
    <div class="tk-flow-row">
      <div class="tk-col">${tilePill("Revenue", "More people buy", "trend", "brown", 0.1)}${tilePill("Retention", "Fewer people leave", "users", "brown", 0.22)}${tilePill("Cost", "Cheaper to run", "scale", "brown", 0.34)}</div>
      <svg class="tk-lines tk-lines--static" width="64" height="164" viewBox="0 0 64 164" fill="none">
        <path d="M0 22C32 22 32 82 64 82"/><path d="M0 82H64"/><path d="M0 142C32 142 32 82 64 82"/>
        <path class="tk-pulse" pathLength="1" d="M0 22C32 22 32 82 64 82" stroke="url(#tkr1-a)"/>
        <path class="tk-pulse" pathLength="1" d="M0 82H64" stroke="url(#tkr1-b)"/>
        <path class="tk-pulse" pathLength="1" d="M0 142C32 142 32 82 64 82" stroke="url(#tkr1-c)"/>
        <defs>${beamGrad("tkr1-a", 0, 22, 64, 82)}${beamGrad("tkr1-b", 0, 82, 64, 82)}${beamGrad("tkr1-c", 0, 142, 64, 82)}</defs>
      </svg>
      <div class="tk-node tk-node--inline tk-rise" style="--d:0.5s">${lucideIcon("tk-node__ico", ICON.check)}</div>
      <svg class="tk-lines tk-lines--static" width="64" height="164" viewBox="0 0 64 164" fill="none">
        <path d="M0 82C32 82 32 42 64 42"/><path d="M0 82C32 82 32 122 64 122"/>
        <path class="tk-pulse tk-pulse--out" pathLength="1" d="M0 82C32 82 32 42 64 42" stroke="url(#tkr1-d)"/>
        <defs>${beamGrad("tkr1-d", 0, 82, 64, 42)}</defs>
      </svg>
      <div class="tk-col tk-col--outs">${tilePill("ROI", "(value &minus; cost) / cost", "check", "brown", 0.75)}${tilePill("“Users loved it”", "Not a number. Doesn&rsquo;t count.", "x", "muted", 0.85, " tk-leave")}</div>
    </div>
  </div></div>
  <figcaption>Every design decision that matters moves money one of three ways. Anything else is a vibe.</figcaption>
</figure>`,
  // Tailark flow (same as title-rewrite): feature request → set the baseline → metric, baseline, target
  "baseline-first": `<figure class="letter-fig">
  <div class="tk-tray"><div class="tk-stage tk-stage--fan" aria-hidden="true">
    <svg class="tk-lines tk-lines--fan" viewBox="0 0 400 240" fill="none">
      <path d="M60 120 H160"/><path d="M220 120 H260"/>
      <path d="M260 120 Q280 120 290 100 L310 50 Q320 30 340 30"/><path d="M260 120 H340"/><path d="M260 120 Q280 120 290 140 L310 190 Q320 210 340 210"/>
      <path class="tk-pulse" pathLength="1" d="M60 120 H160" stroke="url(#tkr2-in)"/>
      <path class="tk-pulse tk-pulse--out" pathLength="1" d="M220 120 H260 Q280 120 290 100 L310 50 Q320 30 340 30" stroke="url(#tkr2-o1)"/>
      <path class="tk-pulse tk-pulse--out" pathLength="1" d="M220 120 H340" stroke="url(#tkr2-o2)"/>
      <path class="tk-pulse tk-pulse--out" pathLength="1" d="M220 120 H260 Q280 120 290 140 L310 190 Q320 210 340 210" stroke="url(#tkr2-o3)"/>
      <defs>${beamGrad("tkr2-in", 220, 120, 160, 120)}${beamGrad("tkr2-o1", 220, 120, 320, 60)}${beamGrad("tkr2-o2", 220, 120, 340, 120)}${beamGrad("tkr2-o3", 220, 120, 320, 180)}</defs>
    </svg>
    <div class="tk-fan">
      ${pill("Feature request", "message", "muted")}
      <div class="tk-dark-pill">${lucideIcon("tk-ico tk-ico--brown", ICON.calendar)}<span>Kickoff</span></div>
      <div class="tk-outs">${pill("The metric", "search", "brown")}${pill("The baseline", "dashboard", "brown")}${pill("The target", "trend", "brown")}</div>
    </div>
  </div></div>
  <figcaption>Pick the metric, write down the baseline, agree on the target. Before anyone opens Figma.</figcaption>
</figure>`,
  // Tailark flow (same as timeline-vs-decisions): three numbers → node → the receipt
  "roi-receipt": `<figure class="letter-fig">
  <div class="tk-tray"><div class="tk-stage tk-stage--merge" aria-hidden="true">
    <svg class="tk-lines tk-lines--merge" viewBox="0 0 227 274" fill="none">
      <path d="M226 2.5V62C226 73.05 217.05 82 206 82H140.5C129.45 82 120.5 90.95 120.5 102V151"/>
      <path d="M112.5 0.5V273"/>
      <path d="M0.5 1V62.5C0.5 73.55 9.45 82.5 20.5 82.5H84.5C95.55 82.5 104.5 91.45 104.5 102.5V151"/>
      <path class="tk-beam" d="M226 2.5V62C226 73.05 217.05 82 206 82H140.5C129.45 82 120.5 90.95 120.5 102V151" stroke="url(#tkr3-r)"/>
      <path class="tk-beam tk-beam--late" d="M112.5 0.5V273" stroke="url(#tkr3-v)"/>
      <path class="tk-beam tk-beam--ink" d="M0.5 1V62.5C0.5 73.55 9.45 82.5 20.5 82.5H84.5C95.55 82.5 104.5 91.45 104.5 102.5V151"/>
      <defs>${beamGrad("tkr3-r", 226, 0, 120, 151)}${beamGrad("tkr3-v", 112, 30, 112, 320)}</defs>
    </svg>
    <div class="tk-grid3">${usageCard("The", "baseline", "dashboard")}${usageCard("The", "change", "trend")}${usageCard("What it", "cost", "scale")}</div>
    <div class="tk-node">${lucideIcon("tk-node__ico", ICON.check)}</div>
    <div class="tk-doc-wrap"><div class="tk-tag">THE RECEIPT</div><div class="tk-card tk-doc"><div class="tk-doc__title">ROI OF DESIGN</div>${skel}<div class="tk-doc__bar"></div></div></div>
  </div></div>
  <figcaption>Baseline, change, cost. Put all three in the case study and the number explains itself.</figcaption>
</figure>`,
  // Tailark flow (same as roi-levers): three asks → the swap → in with a trade, or parked
  "scope-swap": `<figure class="letter-fig">
  <div class="tk-tray"><div class="tk-stage tk-stage--filter" aria-hidden="true">
    <div class="tk-flow-row">
      <div class="tk-col">${tilePill("CSV export", "Sales asked", "message", "brown", 0.1)}${tilePill("Dashboard view", "The VP asked", "user", "brown", 0.22)}${tilePill("Empty states", "You did it", "pen", "brown", 0.34)}</div>
      <svg class="tk-lines tk-lines--static" width="64" height="164" viewBox="0 0 64 164" fill="none">
        <path d="M0 22C32 22 32 82 64 82"/><path d="M0 82H64"/><path d="M0 142C32 142 32 82 64 82"/>
        <path class="tk-pulse" pathLength="1" d="M0 22C32 22 32 82 64 82" stroke="url(#tks1-a)"/>
        <path class="tk-pulse" pathLength="1" d="M0 82H64" stroke="url(#tks1-b)"/>
        <path class="tk-pulse" pathLength="1" d="M0 142C32 142 32 82 64 82" stroke="url(#tks1-c)"/>
        <defs>${beamGrad("tks1-a", 0, 22, 64, 82)}${beamGrad("tks1-b", 0, 82, 64, 82)}${beamGrad("tks1-c", 0, 142, 64, 82)}</defs>
      </svg>
      <div class="tk-node tk-node--inline tk-rise" style="--d:0.5s">${lucideIcon("tk-node__ico", ICON.scale)}</div>
      <svg class="tk-lines tk-lines--static" width="64" height="164" viewBox="0 0 64 164" fill="none">
        <path d="M0 82C32 82 32 42 64 42"/><path d="M0 82C32 82 32 122 64 122"/>
        <path class="tk-pulse tk-pulse--out" pathLength="1" d="M0 82C32 82 32 42 64 42" stroke="url(#tks1-d)"/>
        <defs>${beamGrad("tks1-d", 0, 82, 64, 42)}</defs>
      </svg>
      <div class="tk-col tk-col--outs">${tilePill("Dashboard in", "Bulk edit out. VP&rsquo;s call.", "check", "brown", 0.75)}${tilePill("Export parked", "Next cycle. Logged.", "x", "muted", 0.85, " tk-leave")}</div>
    </div>
  </div></div>
  <figcaption>Every request goes through the same gate. Something comes in, something goes out, and somebody&rsquo;s name is on the call.</figcaption>
</figure>`,
  // Tailark flow (same as baseline-first): new request → the question → swap, park or re-bet
  "scope-triage": `<figure class="letter-fig">
  <div class="tk-tray"><div class="tk-stage tk-stage--fan" aria-hidden="true">
    <svg class="tk-lines tk-lines--fan" viewBox="0 0 400 240" fill="none">
      <path d="M60 120 H160"/><path d="M220 120 H260"/>
      <path d="M260 120 Q280 120 290 100 L310 50 Q320 30 340 30"/><path d="M260 120 H340"/><path d="M260 120 Q280 120 290 140 L310 190 Q320 210 340 210"/>
      <path class="tk-pulse" pathLength="1" d="M60 120 H160" stroke="url(#tks2-in)"/>
      <path class="tk-pulse tk-pulse--out" pathLength="1" d="M220 120 H260 Q280 120 290 100 L310 50 Q320 30 340 30" stroke="url(#tks2-o1)"/>
      <path class="tk-pulse tk-pulse--out" pathLength="1" d="M220 120 H340" stroke="url(#tks2-o2)"/>
      <path class="tk-pulse tk-pulse--out" pathLength="1" d="M220 120 H260 Q280 120 290 140 L310 190 Q320 210 340 210" stroke="url(#tks2-o3)"/>
      <defs>${beamGrad("tks2-in", 220, 120, 160, 120)}${beamGrad("tks2-o1", 220, 120, 320, 60)}${beamGrad("tks2-o2", 220, 120, 340, 120)}${beamGrad("tks2-o3", 220, 120, 320, 180)}</defs>
    </svg>
    <div class="tk-fan">
      ${pill("Can we also&hellip;", "message", "muted")}
      <div class="tk-dark-pill">${lucideIcon("tk-ico tk-ico--brown", ICON.split)}<span>Problem or solution?</span></div>
      <div class="tk-outs">${pill("Swap it in", "scale", "brown")}${pill("Park it", "calendar", "brown")}${pill("Re-bet", "refresh", "brown")}</div>
    </div>
  </div></div>
  <figcaption>Three honest answers to every also. A quiet yes isn&rsquo;t one of them.</figcaption>
</figure>`,
  // Tailark flow (same as scope-swap): the thumbnail data → reading it → Nick's read, Claude's read
  "trap-read": `<figure class="letter-fig">
  <div class="tk-tray"><div class="tk-stage tk-stage--filter" aria-hidden="true">
    <div class="tk-flow-row">
      <div class="tk-col">${tilePill("Top thumbnail", "Best click-through", "trend", "brown", 0.1)}${tilePill("One word", "TRAP", "message", "brown", 0.22)}${tilePill("All caps", "Big and loud", "alert", "brown", 0.34)}</div>
      <svg class="tk-lines tk-lines--static" width="64" height="164" viewBox="0 0 64 164" fill="none">
        <path d="M0 22C32 22 32 82 64 82"/><path d="M0 82H64"/><path d="M0 142C32 142 32 82 64 82"/>
        <path class="tk-pulse" pathLength="1" d="M0 22C32 22 32 82 64 82" stroke="url(#tkf1-a)"/>
        <path class="tk-pulse" pathLength="1" d="M0 82H64" stroke="url(#tkf1-b)"/>
        <path class="tk-pulse" pathLength="1" d="M0 142C32 142 32 82 64 82" stroke="url(#tkf1-c)"/>
        <defs>${beamGrad("tkf1-a", 0, 22, 64, 82)}${beamGrad("tkf1-b", 0, 82, 64, 82)}${beamGrad("tkf1-c", 0, 142, 64, 82)}</defs>
      </svg>
      <div class="tk-node tk-node--inline tk-rise" style="--d:0.5s">${lucideIcon("tk-node__ico", ICON.search)}</div>
      <svg class="tk-lines tk-lines--static" width="64" height="164" viewBox="0 0 64 164" fill="none">
        <path d="M0 82C32 82 32 42 64 42"/><path d="M0 82C32 82 32 122 64 122"/>
        <path class="tk-pulse tk-pulse--out" pathLength="1" d="M0 82C32 82 32 42 64 42" stroke="url(#tkf1-d)"/>
        <defs>${beamGrad("tkf1-d", 0, 82, 64, 42)}</defs>
      </svg>
      <div class="tk-col tk-col--outs">${tilePill("Nick reads", "Emotional word. Big. Caps.", "check", "brown", 0.75)}${tilePill("Claude reads", "Say &ldquo;trap&rdquo; again", "x", "muted", 0.85, " tk-leave")}</div>
    </div>
  </div></div>
  <figcaption>Same data, two reads. One of them is taste.</figcaption>
</figure>`,
  // Tailark flow (same as scope-triage): stuck in a prompt → draw it → the loop back into Claude
  "seventy-thirty": `<figure class="letter-fig">
  <div class="tk-tray"><div class="tk-stage tk-stage--fan" aria-hidden="true">
    <svg class="tk-lines tk-lines--fan" viewBox="0 0 400 240" fill="none">
      <path d="M60 120 H160"/><path d="M220 120 H260"/>
      <path d="M260 120 Q280 120 290 100 L310 50 Q320 30 340 30"/><path d="M260 120 H340"/><path d="M260 120 Q280 120 290 140 L310 190 Q320 210 340 210"/>
      <path class="tk-pulse" pathLength="1" d="M60 120 H160" stroke="url(#tkf2-in)"/>
      <path class="tk-pulse tk-pulse--out" pathLength="1" d="M220 120 H260 Q280 120 290 100 L310 50 Q320 30 340 30" stroke="url(#tkf2-o1)"/>
      <path class="tk-pulse tk-pulse--out" pathLength="1" d="M220 120 H340" stroke="url(#tkf2-o2)"/>
      <path class="tk-pulse tk-pulse--out" pathLength="1" d="M220 120 H260 Q280 120 290 140 L310 190 Q320 210 340 210" stroke="url(#tkf2-o3)"/>
      <defs>${beamGrad("tkf2-in", 220, 120, 160, 120)}${beamGrad("tkf2-o1", 220, 120, 320, 60)}${beamGrad("tkf2-o2", 220, 120, 340, 120)}${beamGrad("tkf2-o3", 220, 120, 320, 180)}</defs>
    </svg>
    <div class="tk-fan">
      ${pill("Can&rsquo;t describe it", "message", "muted")}
      <div class="tk-dark-pill">${lucideIcon("tk-ico tk-ico--brown", ICON.pen)}<span>Draw it</span></div>
      <div class="tk-outs">${pill("Claude adds a frame", "wand", "brown")}${pill("You draw it", "pen", "brown")}${pill("Claude builds it", "rocket", "brown")}</div>
    </div>
  </div></div>
  <figcaption>When the words run out, pick up the pen. About 70% Claude, 30% Figma.</figcaption>
</figure>`,
  // Tailark flow (same as scope-swap): three of the four questions → the tradeoff call → a decision, or more talking
  "kickoff-questions": `<figure class="letter-fig">
  <div class="tk-tray"><div class="tk-stage tk-stage--filter" aria-hidden="true">
    <div class="tk-flow-row">
      <div class="tk-col">${tilePill("What we&rsquo;re solving", "One sentence", "search", "brown", 0.1)}${tilePill("What we&rsquo;re not", "The out list", "x", "brown", 0.22)}${tilePill("Time we really have", "The appetite", "calendar", "brown", 0.34)}</div>
      <svg class="tk-lines tk-lines--static" width="64" height="164" viewBox="0 0 64 164" fill="none">
        <path d="M0 22C32 22 32 82 64 82"/><path d="M0 82H64"/><path d="M0 142C32 142 32 82 64 82"/>
        <path class="tk-pulse" pathLength="1" d="M0 22C32 22 32 82 64 82" stroke="url(#tkk1-a)"/>
        <path class="tk-pulse" pathLength="1" d="M0 82H64" stroke="url(#tkk1-b)"/>
        <path class="tk-pulse" pathLength="1" d="M0 142C32 142 32 82 64 82" stroke="url(#tkk1-c)"/>
        <defs>${beamGrad("tkk1-a", 0, 22, 64, 82)}${beamGrad("tkk1-b", 0, 82, 64, 82)}${beamGrad("tkk1-c", 0, 142, 64, 82)}</defs>
      </svg>
      <div class="tk-node tk-node--inline tk-rise" style="--d:0.5s">${lucideIcon("tk-node__ico", ICON.scale)}</div>
      <svg class="tk-lines tk-lines--static" width="64" height="164" viewBox="0 0 64 164" fill="none">
        <path d="M0 82C32 82 32 42 64 42"/><path d="M0 82C32 82 32 122 64 122"/>
        <path class="tk-pulse tk-pulse--out" pathLength="1" d="M0 82C32 82 32 42 64 42" stroke="url(#tkk1-d)"/>
        <defs>${beamGrad("tkk1-d", 0, 82, 64, 42)}</defs>
      </svg>
      <div class="tk-col tk-col--outs">${tilePill("A decision", "Written down. Owned.", "check", "brown", 0.75)}${tilePill("&ldquo;Cool, we&rsquo;re aligned&rdquo;", "Agreed to keep talking.", "x", "muted", 0.85, " tk-leave")}</div>
    </div>
  </div></div>
  <figcaption>Three constraints go in, the tradeoff call happens in the middle. What comes out is a decision, or another meeting.</figcaption>
</figure>`,
  // Tailark flow (same as scope-swap): the three roles → the room → decisions, or opinions
  "kickoff-room": `<figure class="letter-fig">
  <div class="tk-tray"><div class="tk-stage tk-stage--filter" aria-hidden="true">
    <div class="tk-flow-row">
      <div class="tk-col">${tilePill("Product", "Owns the problem", "message", "brown", 0.1)}${tilePill("Engineering", "Owns what&rsquo;s possible", "dashboard", "brown", 0.22)}${tilePill("Design", "Owns the path", "pen", "brown", 0.34)}</div>
      <svg class="tk-lines tk-lines--static" width="64" height="164" viewBox="0 0 64 164" fill="none">
        <path d="M0 22C32 22 32 82 64 82"/><path d="M0 82H64"/><path d="M0 142C32 142 32 82 64 82"/>
        <path class="tk-pulse" pathLength="1" d="M0 22C32 22 32 82 64 82" stroke="url(#tkk2-a)"/>
        <path class="tk-pulse" pathLength="1" d="M0 82H64" stroke="url(#tkk2-b)"/>
        <path class="tk-pulse" pathLength="1" d="M0 142C32 142 32 82 64 82" stroke="url(#tkk2-c)"/>
        <defs>${beamGrad("tkk2-a", 0, 22, 64, 82)}${beamGrad("tkk2-b", 0, 82, 64, 82)}${beamGrad("tkk2-c", 0, 142, 64, 82)}</defs>
      </svg>
      <div class="tk-node tk-node--inline tk-rise" style="--d:0.5s">${lucideIcon("tk-node__ico", ICON.users)}</div>
      <svg class="tk-lines tk-lines--static" width="64" height="164" viewBox="0 0 64 164" fill="none">
        <path d="M0 82C32 82 32 42 64 42"/><path d="M0 82C32 82 32 122 64 122"/>
        <path class="tk-pulse tk-pulse--out" pathLength="1" d="M0 82C32 82 32 42 64 42" stroke="url(#tkk2-d)"/>
        <defs>${beamGrad("tkk2-d", 0, 82, 64, 42)}</defs>
      </svg>
      <div class="tk-col tk-col--outs">${tilePill("Decisions", "Three people, one call.", "check", "brown", 0.75)}${tilePill("Extra stakeholder", "More opinions, same hour.", "x", "muted", 0.85, " tk-leave")}</div>
    </div>
  </div></div>
  <figcaption>Small room on purpose. Every extra person adds opinions faster than they add decisions.</figcaption>
</figure>`,
  // Tailark flow (same as scope-triage): the recording → the skill → what you walk out with
  "kickoff-transcript": `<figure class="letter-fig">
  <div class="tk-tray"><div class="tk-stage tk-stage--fan" aria-hidden="true">
    <svg class="tk-lines tk-lines--fan" viewBox="0 0 400 240" fill="none">
      <path d="M60 120 H160"/><path d="M220 120 H260"/>
      <path d="M260 120 Q280 120 290 100 L310 50 Q320 30 340 30"/><path d="M260 120 H340"/><path d="M260 120 Q280 120 290 140 L310 190 Q320 210 340 210"/>
      <path class="tk-pulse" pathLength="1" d="M60 120 H160" stroke="url(#tkk3-in)"/>
      <path class="tk-pulse tk-pulse--out" pathLength="1" d="M220 120 H260 Q280 120 290 100 L310 50 Q320 30 340 30" stroke="url(#tkk3-o1)"/>
      <path class="tk-pulse tk-pulse--out" pathLength="1" d="M220 120 H340" stroke="url(#tkk3-o2)"/>
      <path class="tk-pulse tk-pulse--out" pathLength="1" d="M220 120 H260 Q280 120 290 140 L310 190 Q320 210 340 210" stroke="url(#tkk3-o3)"/>
      <defs>${beamGrad("tkk3-in", 220, 120, 160, 120)}${beamGrad("tkk3-o1", 220, 120, 320, 60)}${beamGrad("tkk3-o2", 220, 120, 340, 120)}${beamGrad("tkk3-o3", 220, 120, 320, 180)}</defs>
    </svg>
    <div class="tk-fan">
      ${pill("Kickoff recording", "message", "muted")}
      <div class="tk-dark-pill">${lucideIcon("tk-ico tk-ico--brown", ICON.wand)}<span>Claude skill</span></div>
      <div class="tk-outs">${pill("PRD draft", "pen", "brown")}${pill("Business case", "trend", "brown")}${pill("Prototype prompt", "rocket", "brown")}</div>
    </div>
  </div></div>
  <figcaption>One hour of talking, three documents the same day. Nobody has to remember anything.</figcaption>
</figure>`,
  // Kickoff letter: scope over time, with and without a written out list (example data)
  "kickoff-scope-chart": `<figure class="letter-fig">
  <div class="tk-tray"><div class="tk-ring tk-chart" aria-hidden="true">
    <div class="tk-chart__head">
      <div><p class="tk-chart__title">Scope after the kickoff</p><p class="tk-chart__sub">Items in scope, week by week. Same project, two kickoffs.</p>${KC_LEGEND("Out list written", "No out list", "muted")}</div>
      <div class="tk-chart__kpi"><b>3&times;</b><span>the scope it started with</span></div>
    </div>
      ${kcScopeSvg("tk-ring__d", 600, 290, 52, 580, 12, "kcg-sd")}
      ${kcScopeSvg("tk-ring__m", 360, 300, 40, 350, 13, "kcg-sm")}
  </div></div>
  <figcaption>Example data. Without an out list, every &ldquo;while we&rsquo;re in there&rdquo; gets a quiet yes. With one, the line stays flat.</figcaption>
</figure>`,
  // Kickoff letter: hours to change one decision, by when it gets made (example data)
  "kickoff-cost-bars": `<figure class="letter-fig">
  <div class="tk-tray"><div class="tk-ring tk-chart" aria-hidden="true">
    <div class="tk-chart__head">
      <div><p class="tk-chart__title">What one decision costs, by when you make it</p><p class="tk-chart__sub">Team hours to settle the same scope call.</p>${KC_LEGEND("Decided in the kickoff", "Deferred", "hatch")}</div>
      <div class="tk-chart__kpi"><b>120h</b><span>vs 1h in the room</span></div>
    </div>
      ${kcCostSvg("tk-ring__d", 600, 300, 52, 580, 12, "kch-d")}
      ${kcCostSvg("tk-ring__m", 360, 310, 40, 350, 12, "kch-m")}
  </div></div>
  <figcaption>Example data. &ldquo;We&rsquo;ll figure it out&rdquo; doesn&rsquo;t remove the decision. It just moves it to where it costs the most.</figcaption>
</figure>`,
  // Tailark flow (same as scope-swap): where the learning comes from → the readout → a real number, or a vibe
  "ship-and-learn": `<figure class="letter-fig">
  <div class="tk-tray"><div class="tk-stage tk-stage--filter" aria-hidden="true">
    <div class="tk-flow-row">
      <div class="tk-col">${tilePill("Analytics", "What people did", "dashboard", "brown", 0.1)}${tilePill("Sales calls", "What buyers said", "message", "brown", 0.22)}${tilePill("Users", "What broke", "users", "brown", 0.34)}</div>
      <svg class="tk-lines tk-lines--static" width="64" height="164" viewBox="0 0 64 164" fill="none">
        <path d="M0 22C32 22 32 82 64 82"/><path d="M0 82H64"/><path d="M0 142C32 142 32 82 64 82"/>
        <path class="tk-pulse" pathLength="1" d="M0 22C32 22 32 82 64 82" stroke="url(#tkb1-a)"/>
        <path class="tk-pulse" pathLength="1" d="M0 82H64" stroke="url(#tkb1-b)"/>
        <path class="tk-pulse" pathLength="1" d="M0 142C32 142 32 82 64 82" stroke="url(#tkb1-c)"/>
        <defs>${beamGrad("tkb1-a", 0, 22, 64, 82)}${beamGrad("tkb1-b", 0, 82, 64, 82)}${beamGrad("tkb1-c", 0, 142, 64, 82)}</defs>
      </svg>
      <div class="tk-node tk-node--inline tk-rise" style="--d:0.5s">${lucideIcon("tk-node__ico", ICON.calendar)}</div>
      <svg class="tk-lines tk-lines--static" width="64" height="164" viewBox="0 0 64 164" fill="none">
        <path d="M0 82C32 82 32 42 64 42"/><path d="M0 82C32 82 32 122 64 122"/>
        <path class="tk-pulse tk-pulse--out" pathLength="1" d="M0 82C32 82 32 42 64 42" stroke="url(#tkb1-d)"/>
        <defs>${beamGrad("tkb1-d", 0, 82, 64, 42)}</defs>
      </svg>
      <div class="tk-col tk-col--outs">${tilePill("Predicted vs actual", "Week 2. Written down.", "check", "brown", 0.75)}${tilePill("&ldquo;People seemed to like it&rdquo;", "Not a receipt.", "x", "muted", 0.85, " tk-leave")}</div>
    </div>
  </div></div>
  <figcaption>&ldquo;Ship and learn&rdquo; only counts if something actually comes back. Otherwise it&rsquo;s just shipping.</figcaption>
</figure>`,
  // The Builder Loop as a ring: six stages clockwise, the day-60 call feeds stage 1 again.
  // Two drawings: wide for desktop, tall with bigger type for phones (CSS swaps them).
  "loop-ring": `<figure class="letter-fig">
  <div class="tk-tray"><div class="tk-ring" aria-hidden="true">
      <svg class="tk-ring__d" viewBox="0 0 600 340" fill="none" font-family="Inter, var(--ds-font-body)">
      <path d="M80 170 A220 118 0 1 1 520 170 A220 118 0 1 1 80 170" stroke="rgba(35,9,20,0.14)" stroke-width="1.5"/>
      <path d="M80 170 A220 118 0 1 1 520 170 A220 118 0 1 1 80 170" stroke="rgba(209,109,84,0.35)" stroke-width="2" stroke-dasharray="3 6"/><circle class="tk-smoke" r="8.8" opacity="0.10"><animateMotion dur="7.0s" begin="0.35s" repeatCount="indefinite" path="M80 170 A220 118 0 1 1 520 170 A220 118 0 1 1 80 170"/></circle><circle class="tk-smoke" r="7.7" opacity="0.18"><animateMotion dur="7.0s" begin="0.28s" repeatCount="indefinite" path="M80 170 A220 118 0 1 1 520 170 A220 118 0 1 1 80 170"/></circle><circle class="tk-smoke" r="6.6" opacity="0.26"><animateMotion dur="7.0s" begin="0.21s" repeatCount="indefinite" path="M80 170 A220 118 0 1 1 520 170 A220 118 0 1 1 80 170"/></circle><circle class="tk-smoke" r="5.4" opacity="0.34"><animateMotion dur="7.0s" begin="0.14s" repeatCount="indefinite" path="M80 170 A220 118 0 1 1 520 170 A220 118 0 1 1 80 170"/></circle><circle class="tk-smoke" r="4.3" opacity="0.42"><animateMotion dur="7.0s" begin="0.07s" repeatCount="indefinite" path="M80 170 A220 118 0 1 1 520 170 A220 118 0 1 1 80 170"/></circle><circle class="tk-dot" r="3.2"><animateMotion dur="7.0s" begin="-0.00s" repeatCount="indefinite" path="M80 170 A220 118 0 1 1 520 170 A220 118 0 1 1 80 170"/></circle><circle class="tk-smoke" r="7.2" opacity="0.10"><animateMotion dur="7.0s" begin="-0.65s" repeatCount="indefinite" path="M80 170 A220 118 0 1 1 520 170 A220 118 0 1 1 80 170"/></circle><circle class="tk-smoke" r="6.2" opacity="0.18"><animateMotion dur="7.0s" begin="-0.72s" repeatCount="indefinite" path="M80 170 A220 118 0 1 1 520 170 A220 118 0 1 1 80 170"/></circle><circle class="tk-smoke" r="5.3" opacity="0.26"><animateMotion dur="7.0s" begin="-0.79s" repeatCount="indefinite" path="M80 170 A220 118 0 1 1 520 170 A220 118 0 1 1 80 170"/></circle><circle class="tk-smoke" r="4.4" opacity="0.34"><animateMotion dur="7.0s" begin="-0.86s" repeatCount="indefinite" path="M80 170 A220 118 0 1 1 520 170 A220 118 0 1 1 80 170"/></circle><circle class="tk-smoke" r="3.5" opacity="0.42"><animateMotion dur="7.0s" begin="-0.93s" repeatCount="indefinite" path="M80 170 A220 118 0 1 1 520 170 A220 118 0 1 1 80 170"/></circle><circle class="tk-dot" r="2.6"><animateMotion dur="7.0s" begin="-1.00s" repeatCount="indefinite" path="M80 170 A220 118 0 1 1 520 170 A220 118 0 1 1 80 170"/></circle><circle class="tk-smoke" r="7.2" opacity="0.10"><animateMotion dur="7.0s" begin="-1.65s" repeatCount="indefinite" path="M80 170 A220 118 0 1 1 520 170 A220 118 0 1 1 80 170"/></circle><circle class="tk-smoke" r="6.2" opacity="0.18"><animateMotion dur="7.0s" begin="-1.72s" repeatCount="indefinite" path="M80 170 A220 118 0 1 1 520 170 A220 118 0 1 1 80 170"/></circle><circle class="tk-smoke" r="5.3" opacity="0.26"><animateMotion dur="7.0s" begin="-1.79s" repeatCount="indefinite" path="M80 170 A220 118 0 1 1 520 170 A220 118 0 1 1 80 170"/></circle><circle class="tk-smoke" r="4.4" opacity="0.34"><animateMotion dur="7.0s" begin="-1.86s" repeatCount="indefinite" path="M80 170 A220 118 0 1 1 520 170 A220 118 0 1 1 80 170"/></circle><circle class="tk-smoke" r="3.5" opacity="0.42"><animateMotion dur="7.0s" begin="-1.93s" repeatCount="indefinite" path="M80 170 A220 118 0 1 1 520 170 A220 118 0 1 1 80 170"/></circle><circle class="tk-dot" r="2.6"><animateMotion dur="7.0s" begin="-2.00s" repeatCount="indefinite" path="M80 170 A220 118 0 1 1 520 170 A220 118 0 1 1 80 170"/></circle><circle class="tk-smoke" r="7.2" opacity="0.10"><animateMotion dur="7.0s" begin="-2.65s" repeatCount="indefinite" path="M80 170 A220 118 0 1 1 520 170 A220 118 0 1 1 80 170"/></circle><circle class="tk-smoke" r="6.2" opacity="0.18"><animateMotion dur="7.0s" begin="-2.72s" repeatCount="indefinite" path="M80 170 A220 118 0 1 1 520 170 A220 118 0 1 1 80 170"/></circle><circle class="tk-smoke" r="5.3" opacity="0.26"><animateMotion dur="7.0s" begin="-2.79s" repeatCount="indefinite" path="M80 170 A220 118 0 1 1 520 170 A220 118 0 1 1 80 170"/></circle><circle class="tk-smoke" r="4.4" opacity="0.34"><animateMotion dur="7.0s" begin="-2.86s" repeatCount="indefinite" path="M80 170 A220 118 0 1 1 520 170 A220 118 0 1 1 80 170"/></circle><circle class="tk-smoke" r="3.5" opacity="0.42"><animateMotion dur="7.0s" begin="-2.93s" repeatCount="indefinite" path="M80 170 A220 118 0 1 1 520 170 A220 118 0 1 1 80 170"/></circle><circle class="tk-dot" r="2.6"><animateMotion dur="7.0s" begin="-3.00s" repeatCount="indefinite" path="M80 170 A220 118 0 1 1 520 170 A220 118 0 1 1 80 170"/></circle><circle class="tk-smoke" r="7.2" opacity="0.10"><animateMotion dur="7.0s" begin="-3.65s" repeatCount="indefinite" path="M80 170 A220 118 0 1 1 520 170 A220 118 0 1 1 80 170"/></circle><circle class="tk-smoke" r="6.2" opacity="0.18"><animateMotion dur="7.0s" begin="-3.72s" repeatCount="indefinite" path="M80 170 A220 118 0 1 1 520 170 A220 118 0 1 1 80 170"/></circle><circle class="tk-smoke" r="5.3" opacity="0.26"><animateMotion dur="7.0s" begin="-3.79s" repeatCount="indefinite" path="M80 170 A220 118 0 1 1 520 170 A220 118 0 1 1 80 170"/></circle><circle class="tk-smoke" r="4.4" opacity="0.34"><animateMotion dur="7.0s" begin="-3.86s" repeatCount="indefinite" path="M80 170 A220 118 0 1 1 520 170 A220 118 0 1 1 80 170"/></circle><circle class="tk-smoke" r="3.5" opacity="0.42"><animateMotion dur="7.0s" begin="-3.93s" repeatCount="indefinite" path="M80 170 A220 118 0 1 1 520 170 A220 118 0 1 1 80 170"/></circle><circle class="tk-dot" r="2.6"><animateMotion dur="7.0s" begin="-4.00s" repeatCount="indefinite" path="M80 170 A220 118 0 1 1 520 170 A220 118 0 1 1 80 170"/></circle><circle class="tk-smoke" r="7.2" opacity="0.10"><animateMotion dur="7.0s" begin="-4.65s" repeatCount="indefinite" path="M80 170 A220 118 0 1 1 520 170 A220 118 0 1 1 80 170"/></circle><circle class="tk-smoke" r="6.2" opacity="0.18"><animateMotion dur="7.0s" begin="-4.72s" repeatCount="indefinite" path="M80 170 A220 118 0 1 1 520 170 A220 118 0 1 1 80 170"/></circle><circle class="tk-smoke" r="5.3" opacity="0.26"><animateMotion dur="7.0s" begin="-4.79s" repeatCount="indefinite" path="M80 170 A220 118 0 1 1 520 170 A220 118 0 1 1 80 170"/></circle><circle class="tk-smoke" r="4.4" opacity="0.34"><animateMotion dur="7.0s" begin="-4.86s" repeatCount="indefinite" path="M80 170 A220 118 0 1 1 520 170 A220 118 0 1 1 80 170"/></circle><circle class="tk-smoke" r="3.5" opacity="0.42"><animateMotion dur="7.0s" begin="-4.93s" repeatCount="indefinite" path="M80 170 A220 118 0 1 1 520 170 A220 118 0 1 1 80 170"/></circle><circle class="tk-dot" r="2.6"><animateMotion dur="7.0s" begin="-5.00s" repeatCount="indefinite" path="M80 170 A220 118 0 1 1 520 170 A220 118 0 1 1 80 170"/></circle><circle class="tk-smoke" r="7.2" opacity="0.10"><animateMotion dur="7.0s" begin="-5.65s" repeatCount="indefinite" path="M80 170 A220 118 0 1 1 520 170 A220 118 0 1 1 80 170"/></circle><circle class="tk-smoke" r="6.2" opacity="0.18"><animateMotion dur="7.0s" begin="-5.72s" repeatCount="indefinite" path="M80 170 A220 118 0 1 1 520 170 A220 118 0 1 1 80 170"/></circle><circle class="tk-smoke" r="5.3" opacity="0.26"><animateMotion dur="7.0s" begin="-5.79s" repeatCount="indefinite" path="M80 170 A220 118 0 1 1 520 170 A220 118 0 1 1 80 170"/></circle><circle class="tk-smoke" r="4.4" opacity="0.34"><animateMotion dur="7.0s" begin="-5.86s" repeatCount="indefinite" path="M80 170 A220 118 0 1 1 520 170 A220 118 0 1 1 80 170"/></circle><circle class="tk-smoke" r="3.5" opacity="0.42"><animateMotion dur="7.0s" begin="-5.93s" repeatCount="indefinite" path="M80 170 A220 118 0 1 1 520 170 A220 118 0 1 1 80 170"/></circle><circle class="tk-dot" r="2.6"><animateMotion dur="7.0s" begin="-6.00s" repeatCount="indefinite" path="M80 170 A220 118 0 1 1 520 170 A220 118 0 1 1 80 170"/></circle>
      <path d="M-5 -4 L2 0 L-5 4" transform="translate(190.0 67.8) rotate(-17.2)" stroke="#D16D54" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M-5 -4 L2 0 L-5 4" transform="translate(410.0 67.8) rotate(17.2)" stroke="#D16D54" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M-5 -4 L2 0 L-5 4" transform="translate(520.0 170.0) rotate(90.0)" stroke="#D16D54" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M-5 -4 L2 0 L-5 4" transform="translate(410.0 272.2) rotate(162.8)" stroke="#D16D54" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M-5 -4 L2 0 L-5 4" transform="translate(190.0 272.2) rotate(-162.8)" stroke="#D16D54" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M-5 -4 L2 0 L-5 4" transform="translate(80.0 170.0) rotate(-90.0)" stroke="#D16D54" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
      <text x="300" y="152.2" text-anchor="middle" font-size="13.0" font-weight="700" fill="#230914">Week 2: make one call</text>
      <text x="300" y="172.0" text-anchor="middle" font-size="11.5" fill="#71717a">Keep &middot; Iterate &middot; Investigate &middot; Stop</text>
      <text x="300" y="189.8" text-anchor="middle" font-size="11.5" font-weight="600" fill="#AA462D">What you learned is the next target</text>
      <g class="tk-ring__node" transform="translate(300.0 52.0)"><rect x="-68.5" y="-15.0" width="137" height="29.9" rx="15.0" fill="#fff" stroke="rgba(35,9,20,0.08)"/><circle cx="-52.4" cy="0" r="9.2" fill="rgba(209,109,84,0.16)"/><text x="-52.4" y="3.7" text-anchor="middle" font-size="9.9" font-weight="700" fill="#AA462D">1</text><text x="-37.5" y="4.0" font-size="11.5" font-weight="600" fill="#230914">Find the target</text></g>
      <g class="tk-ring__node" transform="translate(490.5 111.0)"><rect x="-62.0" y="-15.0" width="124" height="29.9" rx="15.0" fill="#fff" stroke="rgba(35,9,20,0.08)"/><circle cx="-45.9" cy="0" r="9.2" fill="rgba(209,109,84,0.16)"/><text x="-45.9" y="3.7" text-anchor="middle" font-size="9.9" font-weight="700" fill="#AA462D">2</text><text x="-31.0" y="4.0" font-size="11.5" font-weight="600" fill="#230914">Write it down</text></g>
      <g class="tk-ring__node" transform="translate(490.5 229.0)"><rect x="-98.0" y="-15.0" width="196" height="29.9" rx="15.0" fill="#fff" stroke="rgba(35,9,20,0.08)"/><circle cx="-81.9" cy="0" r="9.2" fill="rgba(209,109,84,0.16)"/><text x="-81.9" y="3.7" text-anchor="middle" font-size="9.9" font-weight="700" fill="#AA462D">3</text><text x="-67.0" y="4.0" font-size="11.5" font-weight="600" fill="#230914">Prove it’s worth hitting</text></g>
      <g class="tk-ring__node" transform="translate(300.0 288.0)"><rect x="-68.5" y="-15.0" width="137" height="29.9" rx="15.0" fill="#fff" stroke="rgba(35,9,20,0.08)"/><circle cx="-52.4" cy="0" r="9.2" fill="rgba(209,109,84,0.16)"/><text x="-52.4" y="3.7" text-anchor="middle" font-size="9.9" font-weight="700" fill="#AA462D">4</text><text x="-37.5" y="4.0" font-size="11.5" font-weight="600" fill="#230914">Build toward it</text></g>
      <g class="tk-ring__node" transform="translate(109.5 229.0)"><rect x="-65.5" y="-15.0" width="131" height="29.9" rx="15.0" fill="#fff" stroke="rgba(35,9,20,0.08)"/><circle cx="-49.4" cy="0" r="9.2" fill="rgba(209,109,84,0.16)"/><text x="-49.4" y="3.7" text-anchor="middle" font-size="9.9" font-weight="700" fill="#AA462D">5</text><text x="-34.5" y="4.0" font-size="11.5" font-weight="600" fill="#230914">Check your aim</text></g>
      <g class="tk-ring__node tk-ring__node--hot" transform="translate(109.5 111.0)"><rect x="-68.5" y="-15.0" width="137" height="29.9" rx="15.0" fill="#230914" stroke="#230914"/><circle cx="-52.4" cy="0" r="9.2" fill="#D16D54"/><text x="-52.4" y="3.7" text-anchor="middle" font-size="9.9" font-weight="700" fill="#fff">6</text><text x="-37.5" y="4.0" font-size="11.5" font-weight="600" fill="#fff">Did you hit it?</text></g>
      </svg>
      <svg class="tk-ring__m" viewBox="0 0 360 470" fill="none" font-family="Inter, var(--ds-font-body)">
      <path d="M70 235 A110 180 0 1 1 290 235 A110 180 0 1 1 70 235" stroke="rgba(35,9,20,0.14)" stroke-width="1.5"/>
      <path d="M70 235 A110 180 0 1 1 290 235 A110 180 0 1 1 70 235" stroke="rgba(209,109,84,0.35)" stroke-width="2" stroke-dasharray="3 6"/><circle class="tk-smoke" r="8.8" opacity="0.10"><animateMotion dur="7.0s" begin="0.35s" repeatCount="indefinite" path="M70 235 A110 180 0 1 1 290 235 A110 180 0 1 1 70 235"/></circle><circle class="tk-smoke" r="7.7" opacity="0.18"><animateMotion dur="7.0s" begin="0.28s" repeatCount="indefinite" path="M70 235 A110 180 0 1 1 290 235 A110 180 0 1 1 70 235"/></circle><circle class="tk-smoke" r="6.6" opacity="0.26"><animateMotion dur="7.0s" begin="0.21s" repeatCount="indefinite" path="M70 235 A110 180 0 1 1 290 235 A110 180 0 1 1 70 235"/></circle><circle class="tk-smoke" r="5.4" opacity="0.34"><animateMotion dur="7.0s" begin="0.14s" repeatCount="indefinite" path="M70 235 A110 180 0 1 1 290 235 A110 180 0 1 1 70 235"/></circle><circle class="tk-smoke" r="4.3" opacity="0.42"><animateMotion dur="7.0s" begin="0.07s" repeatCount="indefinite" path="M70 235 A110 180 0 1 1 290 235 A110 180 0 1 1 70 235"/></circle><circle class="tk-dot" r="3.2"><animateMotion dur="7.0s" begin="-0.00s" repeatCount="indefinite" path="M70 235 A110 180 0 1 1 290 235 A110 180 0 1 1 70 235"/></circle><circle class="tk-smoke" r="7.2" opacity="0.10"><animateMotion dur="7.0s" begin="-0.65s" repeatCount="indefinite" path="M70 235 A110 180 0 1 1 290 235 A110 180 0 1 1 70 235"/></circle><circle class="tk-smoke" r="6.2" opacity="0.18"><animateMotion dur="7.0s" begin="-0.72s" repeatCount="indefinite" path="M70 235 A110 180 0 1 1 290 235 A110 180 0 1 1 70 235"/></circle><circle class="tk-smoke" r="5.3" opacity="0.26"><animateMotion dur="7.0s" begin="-0.79s" repeatCount="indefinite" path="M70 235 A110 180 0 1 1 290 235 A110 180 0 1 1 70 235"/></circle><circle class="tk-smoke" r="4.4" opacity="0.34"><animateMotion dur="7.0s" begin="-0.86s" repeatCount="indefinite" path="M70 235 A110 180 0 1 1 290 235 A110 180 0 1 1 70 235"/></circle><circle class="tk-smoke" r="3.5" opacity="0.42"><animateMotion dur="7.0s" begin="-0.93s" repeatCount="indefinite" path="M70 235 A110 180 0 1 1 290 235 A110 180 0 1 1 70 235"/></circle><circle class="tk-dot" r="2.6"><animateMotion dur="7.0s" begin="-1.00s" repeatCount="indefinite" path="M70 235 A110 180 0 1 1 290 235 A110 180 0 1 1 70 235"/></circle><circle class="tk-smoke" r="7.2" opacity="0.10"><animateMotion dur="7.0s" begin="-1.65s" repeatCount="indefinite" path="M70 235 A110 180 0 1 1 290 235 A110 180 0 1 1 70 235"/></circle><circle class="tk-smoke" r="6.2" opacity="0.18"><animateMotion dur="7.0s" begin="-1.72s" repeatCount="indefinite" path="M70 235 A110 180 0 1 1 290 235 A110 180 0 1 1 70 235"/></circle><circle class="tk-smoke" r="5.3" opacity="0.26"><animateMotion dur="7.0s" begin="-1.79s" repeatCount="indefinite" path="M70 235 A110 180 0 1 1 290 235 A110 180 0 1 1 70 235"/></circle><circle class="tk-smoke" r="4.4" opacity="0.34"><animateMotion dur="7.0s" begin="-1.86s" repeatCount="indefinite" path="M70 235 A110 180 0 1 1 290 235 A110 180 0 1 1 70 235"/></circle><circle class="tk-smoke" r="3.5" opacity="0.42"><animateMotion dur="7.0s" begin="-1.93s" repeatCount="indefinite" path="M70 235 A110 180 0 1 1 290 235 A110 180 0 1 1 70 235"/></circle><circle class="tk-dot" r="2.6"><animateMotion dur="7.0s" begin="-2.00s" repeatCount="indefinite" path="M70 235 A110 180 0 1 1 290 235 A110 180 0 1 1 70 235"/></circle><circle class="tk-smoke" r="7.2" opacity="0.10"><animateMotion dur="7.0s" begin="-2.65s" repeatCount="indefinite" path="M70 235 A110 180 0 1 1 290 235 A110 180 0 1 1 70 235"/></circle><circle class="tk-smoke" r="6.2" opacity="0.18"><animateMotion dur="7.0s" begin="-2.72s" repeatCount="indefinite" path="M70 235 A110 180 0 1 1 290 235 A110 180 0 1 1 70 235"/></circle><circle class="tk-smoke" r="5.3" opacity="0.26"><animateMotion dur="7.0s" begin="-2.79s" repeatCount="indefinite" path="M70 235 A110 180 0 1 1 290 235 A110 180 0 1 1 70 235"/></circle><circle class="tk-smoke" r="4.4" opacity="0.34"><animateMotion dur="7.0s" begin="-2.86s" repeatCount="indefinite" path="M70 235 A110 180 0 1 1 290 235 A110 180 0 1 1 70 235"/></circle><circle class="tk-smoke" r="3.5" opacity="0.42"><animateMotion dur="7.0s" begin="-2.93s" repeatCount="indefinite" path="M70 235 A110 180 0 1 1 290 235 A110 180 0 1 1 70 235"/></circle><circle class="tk-dot" r="2.6"><animateMotion dur="7.0s" begin="-3.00s" repeatCount="indefinite" path="M70 235 A110 180 0 1 1 290 235 A110 180 0 1 1 70 235"/></circle><circle class="tk-smoke" r="7.2" opacity="0.10"><animateMotion dur="7.0s" begin="-3.65s" repeatCount="indefinite" path="M70 235 A110 180 0 1 1 290 235 A110 180 0 1 1 70 235"/></circle><circle class="tk-smoke" r="6.2" opacity="0.18"><animateMotion dur="7.0s" begin="-3.72s" repeatCount="indefinite" path="M70 235 A110 180 0 1 1 290 235 A110 180 0 1 1 70 235"/></circle><circle class="tk-smoke" r="5.3" opacity="0.26"><animateMotion dur="7.0s" begin="-3.79s" repeatCount="indefinite" path="M70 235 A110 180 0 1 1 290 235 A110 180 0 1 1 70 235"/></circle><circle class="tk-smoke" r="4.4" opacity="0.34"><animateMotion dur="7.0s" begin="-3.86s" repeatCount="indefinite" path="M70 235 A110 180 0 1 1 290 235 A110 180 0 1 1 70 235"/></circle><circle class="tk-smoke" r="3.5" opacity="0.42"><animateMotion dur="7.0s" begin="-3.93s" repeatCount="indefinite" path="M70 235 A110 180 0 1 1 290 235 A110 180 0 1 1 70 235"/></circle><circle class="tk-dot" r="2.6"><animateMotion dur="7.0s" begin="-4.00s" repeatCount="indefinite" path="M70 235 A110 180 0 1 1 290 235 A110 180 0 1 1 70 235"/></circle><circle class="tk-smoke" r="7.2" opacity="0.10"><animateMotion dur="7.0s" begin="-4.65s" repeatCount="indefinite" path="M70 235 A110 180 0 1 1 290 235 A110 180 0 1 1 70 235"/></circle><circle class="tk-smoke" r="6.2" opacity="0.18"><animateMotion dur="7.0s" begin="-4.72s" repeatCount="indefinite" path="M70 235 A110 180 0 1 1 290 235 A110 180 0 1 1 70 235"/></circle><circle class="tk-smoke" r="5.3" opacity="0.26"><animateMotion dur="7.0s" begin="-4.79s" repeatCount="indefinite" path="M70 235 A110 180 0 1 1 290 235 A110 180 0 1 1 70 235"/></circle><circle class="tk-smoke" r="4.4" opacity="0.34"><animateMotion dur="7.0s" begin="-4.86s" repeatCount="indefinite" path="M70 235 A110 180 0 1 1 290 235 A110 180 0 1 1 70 235"/></circle><circle class="tk-smoke" r="3.5" opacity="0.42"><animateMotion dur="7.0s" begin="-4.93s" repeatCount="indefinite" path="M70 235 A110 180 0 1 1 290 235 A110 180 0 1 1 70 235"/></circle><circle class="tk-dot" r="2.6"><animateMotion dur="7.0s" begin="-5.00s" repeatCount="indefinite" path="M70 235 A110 180 0 1 1 290 235 A110 180 0 1 1 70 235"/></circle><circle class="tk-smoke" r="7.2" opacity="0.10"><animateMotion dur="7.0s" begin="-5.65s" repeatCount="indefinite" path="M70 235 A110 180 0 1 1 290 235 A110 180 0 1 1 70 235"/></circle><circle class="tk-smoke" r="6.2" opacity="0.18"><animateMotion dur="7.0s" begin="-5.72s" repeatCount="indefinite" path="M70 235 A110 180 0 1 1 290 235 A110 180 0 1 1 70 235"/></circle><circle class="tk-smoke" r="5.3" opacity="0.26"><animateMotion dur="7.0s" begin="-5.79s" repeatCount="indefinite" path="M70 235 A110 180 0 1 1 290 235 A110 180 0 1 1 70 235"/></circle><circle class="tk-smoke" r="4.4" opacity="0.34"><animateMotion dur="7.0s" begin="-5.86s" repeatCount="indefinite" path="M70 235 A110 180 0 1 1 290 235 A110 180 0 1 1 70 235"/></circle><circle class="tk-smoke" r="3.5" opacity="0.42"><animateMotion dur="7.0s" begin="-5.93s" repeatCount="indefinite" path="M70 235 A110 180 0 1 1 290 235 A110 180 0 1 1 70 235"/></circle><circle class="tk-dot" r="2.6"><animateMotion dur="7.0s" begin="-6.00s" repeatCount="indefinite" path="M70 235 A110 180 0 1 1 290 235 A110 180 0 1 1 70 235"/></circle>
      <path d="M-5 -4 L2 0 L-5 4" transform="translate(125.0 79.1) rotate(-43.4)" stroke="#D16D54" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M-5 -4 L2 0 L-5 4" transform="translate(235.0 79.1) rotate(43.4)" stroke="#D16D54" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M-5 -4 L2 0 L-5 4" transform="translate(290.0 235.0) rotate(90.0)" stroke="#D16D54" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M-5 -4 L2 0 L-5 4" transform="translate(235.0 390.9) rotate(136.6)" stroke="#D16D54" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M-5 -4 L2 0 L-5 4" transform="translate(125.0 390.9) rotate(-136.6)" stroke="#D16D54" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M-5 -4 L2 0 L-5 4" transform="translate(70.0 235.0) rotate(-90.0)" stroke="#D16D54" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
      <text x="180" y="191.4" text-anchor="middle" font-size="13.5" font-weight="700" fill="#230914">Week 2: make one call</text>
      <text x="180" y="212.0" text-anchor="middle" font-size="12" fill="#71717a">Keep &middot; Iterate &middot; Investigate &middot; Stop</text>
      <text x="180" y="230.6" text-anchor="middle" font-size="12" font-weight="600" fill="#AA462D">What you learned is the next target</text>
      <g class="tk-ring__node" transform="translate(180.0 55.0)"><rect x="-71.5" y="-15.6" width="143" height="31.2" rx="15.6" fill="#fff" stroke="rgba(35,9,20,0.08)"/><circle cx="-54.7" cy="0" r="9.6" fill="rgba(209,109,84,0.16)"/><text x="-54.7" y="3.8" text-anchor="middle" font-size="10.3" font-weight="700" fill="#AA462D">1</text><text x="-39.1" y="4.2" font-size="12" font-weight="600" fill="#230914">Find the target</text></g>
      <g class="tk-ring__node" transform="translate(275.3 145.0)"><rect x="-65.0" y="-15.6" width="130" height="31.2" rx="15.6" fill="#fff" stroke="rgba(35,9,20,0.08)"/><circle cx="-48.2" cy="0" r="9.6" fill="rgba(209,109,84,0.16)"/><text x="-48.2" y="3.8" text-anchor="middle" font-size="10.3" font-weight="700" fill="#AA462D">2</text><text x="-32.6" y="4.2" font-size="12" font-weight="600" fill="#230914">Write it down</text></g>
      <g class="tk-ring__node" transform="translate(253.5 296.6)"><rect x="-102.5" y="-15.6" width="205" height="31.2" rx="15.6" fill="#fff" stroke="rgba(35,9,20,0.08)"/><circle cx="-85.7" cy="0" r="9.6" fill="rgba(209,109,84,0.16)"/><text x="-85.7" y="3.8" text-anchor="middle" font-size="10.3" font-weight="700" fill="#AA462D">3</text><text x="-70.1" y="4.2" font-size="12" font-weight="600" fill="#230914">Prove it’s worth hitting</text></g>
      <g class="tk-ring__node" transform="translate(180.0 415.0)"><rect x="-71.5" y="-15.6" width="143" height="31.2" rx="15.6" fill="#fff" stroke="rgba(35,9,20,0.08)"/><circle cx="-54.7" cy="0" r="9.6" fill="rgba(209,109,84,0.16)"/><text x="-54.7" y="3.8" text-anchor="middle" font-size="10.3" font-weight="700" fill="#AA462D">4</text><text x="-39.1" y="4.2" font-size="12" font-weight="600" fill="#230914">Build toward it</text></g>
      <g class="tk-ring__node" transform="translate(76.6 296.6)"><rect x="-68.5" y="-15.6" width="137" height="31.2" rx="15.6" fill="#fff" stroke="rgba(35,9,20,0.08)"/><circle cx="-51.7" cy="0" r="9.6" fill="rgba(209,109,84,0.16)"/><text x="-51.7" y="3.8" text-anchor="middle" font-size="10.3" font-weight="700" fill="#AA462D">5</text><text x="-36.1" y="4.2" font-size="12" font-weight="600" fill="#230914">Check your aim</text></g>
      <g class="tk-ring__node tk-ring__node--hot" transform="translate(84.7 145.0)"><rect x="-71.5" y="-15.6" width="143" height="31.2" rx="15.6" fill="#230914" stroke="#230914"/><circle cx="-54.7" cy="0" r="9.6" fill="#D16D54"/><text x="-54.7" y="3.8" text-anchor="middle" font-size="10.3" font-weight="700" fill="#fff">6</text><text x="-39.1" y="4.2" font-size="12" font-weight="600" fill="#fff">Did you hit it?</text></g>
      </svg>
  </div></div>
  <figcaption>Shipping is the halfway point. The call you make at the two-week readout becomes the next target, and you go round again.</figcaption>
</figure>`,
  // Time series (dashboard-card style): header + KPI, gridlines, one accent line with a
  // soft fill, baseline/target dashed, hollow marker + tooltip at day 60. Phone layout too.
  "day60-chart": `<figure class="letter-fig">
  <div class="tk-tray"><div class="tk-ring tk-chart" aria-hidden="true">
    <div class="tk-chart__head">
      <div><p class="tk-chart__title">Invited workspaces</p><p class="tk-chart__sub">New workspaces with 2+ members. Baseline and target set at kickoff.</p></div>
      <div class="tk-chart__kpi"><b>26%</b><span>&uarr; 8 pts vs baseline</span></div>
    </div>
      <svg class="tk-ring__d" viewBox="0 0 600 290" fill="none" font-family="Inter, var(--ds-font-body)">
      <defs><linearGradient id="tkcg-d" x1="0" y1="18" x2="0" y2="250" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#D16D54" stop-opacity="0.18"/><stop offset="1" stop-color="#D16D54" stop-opacity="0.02"/></linearGradient></defs>
      <text x="42" y="254.0" text-anchor="end" font-size="12" fill="#52525b">10%</text><path d="M52 250.0 H580" stroke="rgba(35,9,20,0.06)"/>
      <text x="42" y="207.6" text-anchor="end" font-size="12" fill="#52525b">15%</text><path d="M52 203.6 H580" stroke="rgba(35,9,20,0.06)"/>
      <text x="42" y="161.2" text-anchor="end" font-size="12" fill="#52525b">20%</text><path d="M52 157.2 H580" stroke="rgba(35,9,20,0.06)"/>
      <text x="42" y="114.8" text-anchor="end" font-size="12" fill="#52525b">25%</text><path d="M52 110.8 H580" stroke="rgba(35,9,20,0.06)"/>
      <text x="42" y="68.4" text-anchor="end" font-size="12" fill="#52525b">30%</text><path d="M52 64.4 H580" stroke="rgba(35,9,20,0.06)"/>
      <text x="42" y="22.0" text-anchor="end" font-size="12" fill="#52525b">35%</text><path d="M52 18.0 H580" stroke="rgba(35,9,20,0.06)"/>
      <text x="52.0" y="272" text-anchor="start" font-size="12" fill="#52525b">Launch</text>
      <text x="184.0" y="272" text-anchor="middle" font-size="12" fill="#52525b">Day 4</text>
      <text x="316.0" y="272" text-anchor="middle" font-size="12" fill="#52525b">Day 7</text>
      <text x="448.0" y="272" text-anchor="middle" font-size="12" fill="#52525b">Day 11</text>
      <text x="580.0" y="272" text-anchor="end" font-size="12" fill="#52525b">Day 14</text>
      <path d="M52 175.8 H580" stroke="#a1a1aa" stroke-width="1" stroke-dasharray="4 4"/><text x="580" y="191.8" text-anchor="end" font-size="11.5" font-weight="600" fill="#71717a">Baseline 18%</text>
      <path d="M52 64.4 H580" stroke="#D16D54" stroke-width="1" stroke-dasharray="4 4"/><text x="56" y="57.4" font-size="11.5" font-weight="600" fill="#AA462D">Target 30%</text>
      <path class="tk-fade" d="M52.0 175.8 L113.6 172.0 L175.2 160.9 L236.8 147.9 L298.4 134.9 L360.0 123.8 L421.6 114.5 L483.2 108.0 L544.8 103.4 L580.0 101.5 L580.0 250 L52.0 250 Z" fill="url(#tkcg-d)"/>
      <path class="tk-draw" pathLength="1" d="M52.0 175.8 L113.6 172.0 L175.2 160.9 L236.8 147.9 L298.4 134.9 L360.0 123.8 L421.6 114.5 L483.2 108.0 L544.8 103.4 L580.0 101.5" stroke="#AA462D" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"/>
      <path class="tk-fade" d="M580.0 109.5 V250" stroke="#71717a" stroke-width="1" stroke-dasharray="3 3"/>
      <circle class="tk-fade" cx="580.0" cy="101.5" r="6" fill="#fff" stroke="#AA462D" stroke-width="3"/>
      <g class="tk-fade"><rect x="462.8" y="48.1" width="103.2" height="46.8" rx="10" fill="#fff" stroke="rgba(35,9,20,0.08)" style="filter:drop-shadow(0 6px 12px rgba(0,0,0,0.08))"/><text x="514.4" y="66.1" text-anchor="middle" font-size="12" fill="#52525b">Day 14 &middot; iterate</text><text x="514.4" y="85.3" text-anchor="middle" font-size="15" font-weight="700" fill="#230914">26%</text></g>
      </svg>
      <svg class="tk-ring__m" viewBox="0 0 360 300" fill="none" font-family="Inter, var(--ds-font-body)">
      <defs><linearGradient id="tkcg-m" x1="0" y1="18" x2="0" y2="250" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#D16D54" stop-opacity="0.18"/><stop offset="1" stop-color="#D16D54" stop-opacity="0.02"/></linearGradient></defs>
      <text x="30" y="254.0" text-anchor="end" font-size="13" fill="#52525b">10%</text><path d="M40 250.0 H350" stroke="rgba(35,9,20,0.06)"/>
      <text x="30" y="207.6" text-anchor="end" font-size="13" fill="#52525b">15%</text><path d="M40 203.6 H350" stroke="rgba(35,9,20,0.06)"/>
      <text x="30" y="161.2" text-anchor="end" font-size="13" fill="#52525b">20%</text><path d="M40 157.2 H350" stroke="rgba(35,9,20,0.06)"/>
      <text x="30" y="114.8" text-anchor="end" font-size="13" fill="#52525b">25%</text><path d="M40 110.8 H350" stroke="rgba(35,9,20,0.06)"/>
      <text x="30" y="68.4" text-anchor="end" font-size="13" fill="#52525b">30%</text><path d="M40 64.4 H350" stroke="rgba(35,9,20,0.06)"/>
      <text x="30" y="22.0" text-anchor="end" font-size="13" fill="#52525b">35%</text><path d="M40 18.0 H350" stroke="rgba(35,9,20,0.06)"/>
      <text x="40.0" y="273" text-anchor="start" font-size="13" fill="#52525b">Launch</text>
      <text x="195.0" y="273" text-anchor="middle" font-size="13" fill="#52525b">Day 7</text>
      <text x="350.0" y="273" text-anchor="end" font-size="13" fill="#52525b">Day 14</text>
      <path d="M40 175.8 H350" stroke="#a1a1aa" stroke-width="1" stroke-dasharray="4 4"/><text x="350" y="192.8" text-anchor="end" font-size="12.5" font-weight="600" fill="#71717a">Baseline 18%</text>
      <path d="M40 64.4 H350" stroke="#D16D54" stroke-width="1" stroke-dasharray="4 4"/><text x="44" y="57.4" font-size="12.5" font-weight="600" fill="#AA462D">Target 30%</text>
      <path class="tk-fade" d="M40.0 175.8 L76.2 172.0 L112.3 160.9 L148.5 147.9 L184.7 134.9 L220.8 123.8 L257.0 114.5 L293.2 108.0 L329.3 103.4 L350.0 101.5 L350.0 250 L40.0 250 Z" fill="url(#tkcg-m)"/>
      <path class="tk-draw" pathLength="1" d="M40.0 175.8 L76.2 172.0 L112.3 160.9 L148.5 147.9 L184.7 134.9 L220.8 123.8 L257.0 114.5 L293.2 108.0 L329.3 103.4 L350.0 101.5" stroke="#AA462D" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"/>
      <path class="tk-fade" d="M350.0 109.5 V250" stroke="#71717a" stroke-width="1" stroke-dasharray="3 3"/>
      <circle class="tk-fade" cx="350.0" cy="101.5" r="6" fill="#fff" stroke="#AA462D" stroke-width="3"/>
      <g class="tk-fade"><rect x="224.2" y="46.2" width="111.8" height="50.7" rx="10" fill="#fff" stroke="rgba(35,9,20,0.08)" style="filter:drop-shadow(0 6px 12px rgba(0,0,0,0.08))"/><text x="280.1" y="65.7" text-anchor="middle" font-size="13" fill="#52525b">Day 14 &middot; iterate</text><text x="280.1" y="86.5" text-anchor="middle" font-size="16" font-weight="700" fill="#230914">26%</text></g>
      </svg>
  </div></div>
  <figcaption>Baseline and target go in the brief before design starts. At day 14 you plot what actually happened: 26% against a 30% target. Four points short, so the call is iterate. (The playbook&rsquo;s worked example.)</figcaption>
</figure>`,
  "appetite-cost": invoiceCard("APPETITE &middot; 6 WEEKS", "$112,500", "What the room costs", "",
    [["People", "5: design, PM, 3 eng"], ["Blended salary", "$150k a year"], ["Loaded", "&times;1.3 &rarr; $3,750 a week each"], ["The room", "$18,750 a week"], ["Break-even", "8 accounts at $15k"]],
    "Price the room before you price the feature. Illustrative numbers: use your own blended rate, never anyone&rsquo;s real salary."),
  "roi-ex-cost": invoiceCard("ROI-001 &middot; COST", "$5,760", "Saved a year", "+44% in 2 yrs",
    [["Tickets", "120 &rarr; 60 a month"], ["Time", "12 min each"], ["Rate", "$40 an hour"], ["Cost", "$8,000"], ["Year one", "&minus;28%"]],
    "Half the tickets, $5,760 a year back. Negative in year one, +44% over two. Illustrative numbers."),
  "roi-ex-revenue": invoiceCard("ROI-002 &middot; REVENUE", "$144,000", "New ARR in a year", "860% ROI",
    [["Trials", "1,000 a month"], ["Trial to paid", "8% &rarr; 9%"], ["Contract", "$1,200 a year"], ["New customers", "10 a month"], ["Cost", "$15,000"]],
    "One extra point of conversion, 10 more customers a month, every month. Illustrative numbers."),
  "roi-ex-retention": invoiceCard("ROI-003 &middot; RETENTION", "$57,600", "ARR kept a year", "",
    [["Customers", "2,000"], ["Contract", "$1,200 a year"], ["Monthly churn", "2% &rarr; 1.8%"], ["Lost a month", "40 &rarr; 36"], ["Kept a month", "$4,800"]],
    "Four fewer customers leaving every month. Nobody throws a party for that. Finance notices anyway. Illustrative numbers."),
};

const esc = (s = "") =>
  String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function parsePost(file) {
  const raw = fs.readFileSync(file, "utf8");
  const m = raw.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  if (!m) throw new Error(`${path.relative(ROOT, file)}: missing front matter`);
  const meta = {};
  for (const line of m[1].split("\n")) {
    const kv = line.match(/^([A-Za-z]+):\s*(.*)$/);
    if (!kv) continue;
    let v = kv[2].trim().replace(/^(["'])(.*)\1$/, "$2");
    if (v === "true") v = true;
    else if (v === "false") v = false;
    meta[kv[1]] = v;
  }
  for (const key of ["title", "description", "slug", "date", "topic", "cta"]) {
    if (!meta[key]) throw new Error(`${path.relative(ROOT, file)}: front matter needs "${key}"`);
  }
  if (!TOPICS[meta.topic]) throw new Error(`${meta.slug}: unknown topic "${meta.topic}"`);
  if (!(meta.cta in CTAS)) throw new Error(`${meta.slug}: unknown cta "${meta.cta}"`);
  meta.updated = meta.updated || meta.date;
  meta.seoTitle = meta.seoTitle || meta.title;
  // coverSize: WxH when the cover isn't the standard 1536x1024 (e.g. a lead magnet cover).
  const cs = String(meta.coverSize || "").match(/^(\d+)x(\d+)$/);
  meta.coverW = cs ? Number(cs[1]) : COVER_W;
  meta.coverH = cs ? Number(cs[2]) : COVER_H;
  meta.body = m[2];
  meta.words = m[2].replace(/<!--[\s\S]*?-->/g, "").split(/\s+/).filter(Boolean).length;
  meta.readMins = Math.max(1, Math.round(meta.words / 230));
  meta.url = `${SITE}/letters/${meta.slug}/`;
  return meta;
}

const fmtDate = (iso) =>
  new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });

const slugifyHeading = (text) =>
  text.toLowerCase().replace(/<[^>]+>/g, "").replace(/&[a-z#0-9]+;/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

// Reader avatars from the Senja testimonials widget, saved locally at 192px.
// Newsletter signup: warm card, copper brush scribble in the corner and a
// brush underline under "already" (assets/images/brand/brush-*.webp).
// `floating` is the roomier in-article version; the sidebar is compact.
function newsletterBlock(location, { floating = true } = {}) {
  return `<aside class="aud-cold letter-signup${floating ? " letter-signup--float" : ""}" aria-label="Newsletter">
  <div class="letter-signup__inner">
    <p class="ds-eyebrow letter-signup__eyebrow">The ROI of Design</p>
    <p class="letter-signup__title">Get credit for the work you <span class="letter-signup__mark">already</span> ship.</p>
    <p class="letter-signup__body">Every Saturday: how to turn your design work into numbers execs actually fund.</p>
    <form class="letter-signup__form" data-newsletter-form data-track-location="${location}" method="post" action="${KIT_FORM}" novalidate>
      <input type="hidden" name="fields[signup_source]" value="${location}" data-signup-source />
      <label class="screen-reader-text" for="nl-${location}">Email address</label>
      <div class="letter-signup__field">
        <input id="nl-${location}" class="letter-signup__input" name="email_address" type="email" autocomplete="email" placeholder="Enter your email address..." required />
        <button class="letter-signup__btn" type="submit">Subscribe <span aria-hidden="true">&rarr;</span></button>
      </div>
      <p class="letter-signup__error" data-newsletter-error role="alert" aria-live="polite"></p>
    </form>
  </div>
</aside>`;
}

// Lead magnet card: sticky in the right column on desktop, inline after the
// intro (before the first H2) on smaller screens. Same markup, two placements;
// CSS shows exactly one of them.
// Funnel Simulator card media: the simulator's Full map nodes in light mode, live.
// Pure SVG (scales with the card): flow dots run along each wire (SMIL animateMotion),
// the leak's halo pulses. Reduced motion hides the dots and stops the pulse (CSS).
function funnelNodesMedia() {
  const W = 220, H = 112;
  const ico = {
    users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
    pen: '<path d="M12 20h9"/><path d="M16.376 3.622a1 1 0 0 1 3.002 3.002L7.368 18.635a2 2 0 0 1-.855.506l-2.872.838a.5.5 0 0 1-.62-.62l.838-2.872a2 2 0 0 1 .506-.854z"/>',
    bulb: '<path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"/><path d="M9 18h6"/><path d="M10 22h4"/>',
    card: '<rect width="20" height="14" x="2" y="5" rx="2"/><path d="M2 10h20"/>',
  };
  const nodes = [
    { x: 24, y: 44, t: "Visitors", v: "1,000", i: "users", lane: "mkt" },
    { x: 356, y: 44, t: "Sign up", v: "100", i: "pen", lane: "mkt" },
    { x: 24, y: 250, t: "Activate", v: "40", i: "bulb", lane: "prod", leak: true },
    { x: 356, y: 250, t: "Pay", v: "6", i: "card", lane: "prod" },
  ];
  const node = (n) => `<g class="fn-node${n.leak ? " fn-node--leak" : ""}" transform="translate(${n.x} ${n.y})">
    ${n.leak ? `<rect class="fn-halo" x="-7" y="-7" width="${W + 14}" height="${H + 14}" rx="24"><animate attributeName="opacity" values="0.25;0.7;0.25" dur="2.4s" repeatCount="indefinite"/></rect>` : ""}
    <rect class="fn-card" width="${W}" height="${H}" rx="18"/>
    <rect class="fn-lane fn-lane--${n.lane}" x="0" y="18" width="4" height="${H - 36}" rx="2"/>
    <rect class="fn-tile" x="18" y="16" width="44" height="44" rx="11"/>
    <g class="fn-ico" transform="translate(28 26)" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ico[n.i]}</g>
    <text class="fn-t" x="76" y="46">${n.t}</text>
    <line class="fn-rule" x1="18" y1="72" x2="${W - 18}" y2="72"/>
    <text class="fn-v" x="18" y="${H - 12}">${n.v}<tspan class="fn-u" dx="8">/ mo</tspan></text>
    ${n.leak ? `<g transform="translate(${W - 128} -15)"><rect class="fn-flag" width="118" height="28" rx="14"/><text class="fn-flag__t" x="59" y="19.5" text-anchor="middle">Biggest leak</text></g>` : ""}
  </g>`;
  const wires = [
    { d: "M244 100 H356", lab: "10%", lx: 300, ly: 100, n: 3 },
    { d: "M466 156 C466 214 134 192 134 250", lab: "40%", lx: 300, ly: 203, n: 3, hot: true },
    { d: "M244 306 H356", lab: "15%", lx: 300, ly: 306, n: 2 },
  ];
  const wire = (w, k) => {
    const dur = 2.4;
    const dots = Array.from({ length: w.n }, (_, j) => `<circle class="fn-dot" r="5"><animateMotion dur="${dur}s" begin="${(-(dur / w.n) * j - k * 0.4).toFixed(2)}s" repeatCount="indefinite" path="${w.d}"/></circle>`).join("");
    return `<path class="fn-wire${w.hot ? " fn-wire--hot" : ""}" d="${w.d}"/>${dots}`;
  };
  const label = (w) => `<g class="fn-lab${w.hot ? " fn-lab--hot" : ""}"><rect x="${w.lx - 32}" y="${w.ly - 15}" width="64" height="30" rx="15"/><text x="${w.lx}" y="${w.ly + 6}" text-anchor="middle">${w.lab}</text></g>`;
  return `<svg class="fn-map" viewBox="0 0 600 400" role="img" aria-label="Funnel Simulator map: 1,000 visitors, 100 sign up, 40 activate, 6 pay. Activation is the biggest leak.">
  <defs><pattern id="fn-grid" width="20" height="20" patternUnits="userSpaceOnUse"><circle cx="1.5" cy="1.5" r="1.5" class="fn-gridDot"/></pattern></defs>
  <rect class="fn-bg" width="600" height="400"/><rect width="600" height="400" fill="url(#fn-grid)"/>
  ${wires.map(wire).join("")}
  ${nodes.map(node).join("")}
  ${wires.map(label).join("")}
</svg>`;
}

function leadMagnetFor(post) {
  if (post.leadMagnet === "none") return null;
  const slug = post.leadMagnet || DEFAULT_LEAD_MAGNET;
  const lm = LEAD_MAGNETS[slug];
  if (!lm) throw new Error(`${post.slug}: unknown leadMagnet "${slug}" (see scripts/lead-magnets.mjs)`);
  return { slug, ...lm };
}
function leadMagnetCard(lm, where, post, extraClass = "") {
  // The Decision Record and Builder Loop cards report their own event with the page and placement.
  const ownEvent = { "decision-record": "decision_record_card_click", "builder-loop": "builder_loop_card_click" }[lm.slug];
  const track = ownEvent && post
    ? `data-track-event="${ownEvent}" data-track-location="${where}_${lm.slug}" data-track-param-page-slug="${esc(post.slug)}" data-track-param-placement="card"`
    : `data-track-event="letters_lead_magnet_click" data-track-location="${where}_${lm.slug}"`;
  return `<aside class="lm-card lm-card--${where}${extraClass}" aria-label="${esc(lm.label)}: ${esc(lm.title)}">
  <p class="lm-card__label">${esc(lm.label)}</p>
  <a class="lm-card__media${lm.media ? ` lm-card__media--${lm.media}` : ""}" href="${lm.href}" tabindex="-1" aria-hidden="true" ${track}>${lm.media === "funnel-nodes" ? funnelNodesMedia() : `<img src="${lm.image}" alt="" width="1200" height="800" loading="lazy" decoding="async" />`}</a>
  <p class="lm-card__title">${esc(lm.title)}</p>
  <p class="lm-card__desc">${esc(lm.description)}</p>
  ${lm.form ? leadMagnetForm(lm, where, post) : `<a class="lm-card__link" href="${lm.href}" ${track}>${esc(lm.link || "Download free")} <span aria-hidden="true">&rarr;</span></a>`}
</aside>`;
}
// Inline signup inside the card (lead-form.js): same API, thank-you page and events
// as the magnet's landing page, so a signup here counts exactly like one there.
let leadFormCount = 0;
function leadMagnetForm(lm, where, post) {
  const id = `lmf-${++leadFormCount}`;
  const f = lm.form;
  return `<form class="lm-card__form" data-lead-form data-subscribe-api="${f.api}" data-success-redirect="${f.redirect}" data-track-prefix="${f.prefix}" data-lead-magnet-location="${where}_${post ? esc(post.slug) : "letter"}" novalidate>
    <label class="screen-reader-text" for="${id}-name">First name</label>
    <input id="${id}-name" class="lm-card__input" type="text" name="firstName" placeholder="First name" autocomplete="given-name" required data-lead-first-name>
    <label class="screen-reader-text" for="${id}-email">Email address</label>
    <input id="${id}-email" class="lm-card__input" type="email" name="email" placeholder="Your email" autocomplete="email" inputmode="email" required data-lead-email>
    <button type="submit" class="lm-card__submit" data-lead-submit data-track-location="${where}_${lm.slug}"><span data-lead-label>${esc(f.button)}</span> <span aria-hidden="true">&rarr;</span></button>
    <p class="lm-card__error" data-lead-error role="alert" hidden></p>
    <p class="lm-card__note">Goes to your inbox. Unsubscribe anytime.</p>
  </form>`;
}

// Reader offer card: the lm-card component, with the product mock as its media.
function readerOfferFor(post) {
  if (!post.readerOffer) return null;
  const o = READER_OFFERS[post.readerOffer];
  if (!o) throw new Error(`${post.slug}: unknown readerOffer "${post.readerOffer}" (see READER_OFFERS)`);
  return o;
}
function readerCard(post, where) {
  const o = readerOfferFor(post);
  if (!o) return "";
  const c = o.card;
  const track = `data-track-event="letters_reader_offer_click" data-track-location="${where}_${post.readerOffer}" data-track-param-page-slug="${esc(post.slug)}" data-track-param-placement="card"`;
  const art = (CTA_ART[post.readerOffer] || "").replace('class="letter-cta__art"', 'class="lm-card__art"');
  return `<aside class="aud-reader lm-card lm-card--${where}" aria-label="${esc(c.label)}: ${esc(c.title)}">
  <p class="lm-card__label">${esc(c.label)}</p>
  <a class="lm-card__media lm-card__media--product" href="${c.href}" tabindex="-1" aria-hidden="true" ${track}>${art}</a>
  <p class="lm-card__title">${esc(c.title)}</p>
  <p class="lm-card__desc">${esc(c.description)}</p>
  <a class="lm-card__link" href="${c.href}" ${track}>${esc(c.link)} <span aria-hidden="true">&rarr;</span></a>
</aside>`;
}
function readerCtaBlock(post) {
  const o = readerOfferFor(post);
  const c = o.cta;
  const art = CTA_ART[post.readerOffer] || "";
  return `<aside class="aud-reader letter-cta${art ? " letter-cta--art" : ""}" aria-label="${esc(c.label)}">
  <div class="letter-cta__text">
  <p class="ds-eyebrow letter-cta__eyebrow">${esc(c.eyebrow)}</p>
  <p class="letter-cta__title">${esc(c.title).replace(/\n/g, "<br />")}</p>
  <p class="letter-cta__body">${esc(c.body)}</p>
  <a class="letter-cta__btn" href="${c.href}" data-track-event="letters_reader_offer_click" data-track-location="end_${post.readerOffer}" data-track-param-page-slug="${esc(post.slug)}" data-track-param-placement="end">${esc(c.label)} &rarr;</a>
  </div>${art}
</aside>`;
}
// End of a letter: the usual CTA, plus the reader version when the letter has one.
function endBlock(post) {
  if (!post.readerOffer) return ctaBlock(post.cta);
  return `${forAudience(ctaBlock(post.cta), "cold")}\n${readerCtaBlock(post)}`;
}
// Free card for everyone else, paid card for readers.
function withReader(freeHtml, post, where) {
  if (!post.readerOffer) return freeHtml;
  return `${freeHtml ? forAudience(freeHtml, "cold") : ""}${readerCard(post, where)}`;
}

// The 10 Minute Decision Record card in the second-card slot (front matter `decisionRecordCard: true`).
// lm-card--roi gives it the same spacing as the 15 Minute Case Study card it replaces.
function decisionRecordCard(post, where) {
  return leadMagnetCard({ slug: "decision-record", ...LEAD_MAGNETS["decision-record"] }, where, post, " lm-card--roi");
}
// Second card under the main lead magnet card, if the letter asks for one.
function secondCard(post, where) {
  if (post.decisionRecordCard === true) return `\n${decisionRecordCard(post, where)}`;
  if (post.roiSkillCard === true) return `\n${roiSkillCard(post, where)}`;
  return "";
}

// The 15 Minute Case Study card for PRD letters (front matter `roiSkillCard: true`).
// Same lm-card component (with the skill's cover), placed right after the PRD template card.
// Clicks fire letters_roi_skill_click with page_slug + placement (analytics.js).
const ROI_SKILL = LEAD_MAGNETS["case-study"];
function roiSkillTrack(post, placement, where) {
  return `data-track-event="letters_roi_skill_click" data-track-location="${where}_roi-skill" data-track-param-page-slug="${esc(post.slug)}" data-track-param-placement="${placement}"`;
}
function roiSkillCard(post, where) {
  return `<aside class="lm-card lm-card--${where} lm-card--roi" aria-label="${esc(ROI_SKILL.label)}: ${esc(ROI_SKILL.title)}">
  <p class="lm-card__label">${esc(ROI_SKILL.label)}</p>
  <a class="lm-card__media" href="${ROI_SKILL.href}" tabindex="-1" aria-hidden="true" ${roiSkillTrack(post, "card", where)}><img src="${ROI_SKILL.image}" alt="" width="1200" height="800" loading="lazy" decoding="async" /></a>
  <p class="lm-card__title">Your PRD says what to build. Can you prove it worked?</p>
  <p class="lm-card__desc">The 15 Minute Case Study walks you through what changed, why, and what it was worth.</p>
  <a class="lm-card__link" href="${ROI_SKILL.href}" ${roiSkillTrack(post, "card", where)}>Try the 15 Minute Case Study <span aria-hidden="true">&rarr;</span></a>
</aside>`;
}

const LM_MIN_GAP_WORDS = 150;
function inlineCardIndex(html) {
  const offerAt = html.indexOf('<aside class="letter-offer');
  const from = offerAt >= 0 ? html.indexOf("</aside>", offerAt) + 8 : 0;
  const words = (chunk) => chunk.replace(/<[^>]+>/g, " ").split(/\s+/).filter(Boolean).length;
  const re = /<h2 /g;
  re.lastIndex = from;
  let fallback = -1;
  for (let m; (m = re.exec(html)); ) {
    if (/<\/aside>\s*$/.test(html.slice(0, m.index))) continue; // right after another box
    if (fallback < 0) fallback = m.index;
    if (offerAt < 0 || words(html.slice(from, m.index)) >= LM_MIN_GAP_WORDS) return m.index;
  }
  return fallback;
}

// Slim offer placed before the first H2 (see header comment).
// sidebarDup: the desktop sidebar card promotes the same page, so the offer
// is hidden where the sidebar shows (CSS) and kept on phones and tablets.
function earlyOfferBlock(post, sidebarDup = false) {
  const c = CTAS[post.cta];
  if (!c) return "";
  if (post.offer === "none") return "";
  const icon = post.cta === "case-study"
    ? `<img class="letter-offer__icon" src="/assets/images/roi-case-study-template/claude-icon.svg" alt="" width="48" height="48" />`
    : "";
  return `<aside class="letter-offer${sidebarDup ? " letter-offer--sidebar-dup" : ""}" aria-label="${esc(c.label)}">
  <div class="letter-offer__lead">${icon}<p class="letter-offer__text"><span class="letter-offer__eyebrow">${esc(c.offerEyebrow)}</span> ${esc(post.offer || c.offer)}</p></div>
  <a class="letter-offer__btn" href="${c.href}" data-track-event="letters_offer_click" data-track-location="early_${post.cta}">${esc(c.label)} &rarr;</a>
</aside>`;
}

function ctaBlock(key) {
  const c = CTAS[key];
  if (!c) return newsletterBlock("letters_end");
  const art = CTA_ART[key] || "";
  return `<aside class="letter-cta${art ? " letter-cta--art" : ""}" aria-label="${esc(c.label)}">
  <div class="letter-cta__text">
  <p class="ds-eyebrow letter-cta__eyebrow">${esc(c.eyebrow)}</p>
  <p class="letter-cta__title">${esc(c.title).replace(/\n/g, "<br />")}</p>
  <p class="letter-cta__body">${esc(c.body)}</p>
  <a class="letter-cta__btn" href="${c.href}" data-track-event="letters_cta_click" data-track-location="${key}">${esc(c.label)} &rarr;</a>
  </div>${art}
</aside>`;
}

// ── Code blocks ───────────────────────────────────────────────────────────
// Fences render as Tailark's Quartz "Code Demo 4" (dark): file tabs over a
// scrolling editor with line numbers, plus a copy button.
// Name the file in the info string: ```markdown prd-template.md
// Adjacent fences with no prose between them merge into one card with a tab each.
// Behaviour lives in /assets/js/code-block.js.

// Lucide icons at Tailark's size-3: braces for data, hash for markdown, file-text otherwise.
const lucide = (paths) =>
  `<svg class="cb-tab__icon" viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${paths}</svg>`;
const ICONS = {
  braces: lucide('<path d="M8 3H7a2 2 0 0 0-2 2v5a2 2 0 0 1-2 2 2 2 0 0 1 2 2v5c0 1.1.9 2 2 2h1"/><path d="M16 21h1a2 2 0 0 0 2-2v-5c0-1.1.9-2 2-2a2 2 0 0 1-2-2V5a2 2 0 0 0-2-2h-1"/>'),
  hash: lucide('<line x1="4" x2="20" y1="9" y2="9"/><line x1="4" x2="20" y1="15" y2="15"/><line x1="10" x2="8" y1="3" y2="21"/><line x1="16" x2="14" y1="3" y2="21"/>'),
  file: lucide('<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M10 9H8"/><path d="M16 13H8"/><path d="M16 17H8"/>'),
};
const LANG_ICON = { json: "braces", js: "braces", ts: "braces", markdown: "hash", md: "hash" };
const DEFAULT_FILE = { markdown: "template.md", md: "template.md", text: "prompt.txt", txt: "prompt.txt", json: "data.json" };
const COPY_ICON = `<svg class="cb-copy__icon" viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg>`;
const CHECK_ICON = `<svg class="cb-copy__done" viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M20 6 9 17l-5-5"/></svg>`;

// Light markdown highlighting: headings, list markers, "Label:" keys, [placeholders], **bold**.
function highlightLine(line, lang) {
  let s = esc(line);
  if (lang !== "markdown" && lang !== "md") {
    return s.replace(/^(\s*)(-|\d+\.)(\s)/, '$1<span class="cb-tok-mark">$2</span>$3');
  }
  if (/^#{1,6}\s/.test(line)) return `<span class="cb-tok-head">${s}</span>`;
  s = s.replace(/^(\s*)(-|\*|\d+\.)(\s)/, '$1<span class="cb-tok-mark">$2</span>$3');
  s = s.replace(/(<\/span>\s)([A-Z][A-Za-z0-9 /&;'’-]{1,40}:)(?=\s|$)/, '$1<span class="cb-tok-key">$2</span>');
  s = s.replace(/\*\*([^*]+)\*\*/g, '<span class="cb-tok-strong">**$1**</span>');
  s = s.replace(/\[([^\]]+)\]/g, '<span class="cb-tok-ph">[$1]</span>');
  return s;
}

let codeBlockSeq = 0;

function renderCodeBlock(text, info = "") {
  const [rawLang = "text", fileName] = info.trim().split(/\s+/);
  const lang = rawLang.toLowerCase();
  const file = fileName || DEFAULT_FILE[lang] || `snippet.${lang}`;
  const lines = text.replace(/\n$/, "").split("\n");
  const body = lines.map((l) => `<span class="cb-line"><span>${highlightLine(l, lang)}</span></span>`).join("");
  return {
    id: `cb-${++codeBlockSeq}`,
    tab: `${ICONS[LANG_ICON[lang] || "file"]}<span>${esc(file)}</span>`,
    html: `<pre class="cb-pre" data-lang="${esc(lang)}"><code>${body}</code></pre>`,
  };
}

function codeCardHtml(blocks) {
  const tabs = blocks
    .map(
      (b, i) =>
        `<button type="button" role="tab" class="cb-tab" id="${b.id}-tab" aria-controls="${b.id}" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}">${b.tab}</button>`
    )
    .join("");
  const panels = blocks
    .map(
      (b, i) =>
        `<div class="cb-panel" role="tabpanel" id="${b.id}" aria-labelledby="${b.id}-tab"${i === 0 ? "" : " hidden"}><div class="cb-scroll" tabindex="0">${b.html}</div></div>`
    )
    .join("");
  return `<figure class="cb is-first-active" data-code-block>
  <div class="cb-bar">
    <div class="cb-tabs" role="tablist" aria-label="Code files">${tabs}</div>
    <button type="button" class="cb-copy" aria-label="Copy code">${COPY_ICON}${CHECK_ICON}<span class="cb-copy__label">Copy</span></button>
  </div>
  ${panels}
  <span class="cb-status screen-reader-text" role="status" aria-live="polite"></span>
</figure>`;
}

// ── FAQ accordion ─────────────────────────────────────────────────────────
// The "## … FAQ" section's "### question" + answer pairs render as one column
// of <details> rows (Tailark Quartz faqs-1, minus the two columns). The first
// row starts open. FAQ schema still comes from the Markdown (faqSchema).
const FAQ_CHEVRON = `<svg class="letter-faq__chev" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>`;
function faqAccordion(html) {
  return html.replace(/(<h2 [^>]*>[^<]*FAQ[^<]*<\/h2>\s*)([\s\S]*?)(?=<h2 |<!-- cta -->|<aside |$(?![\s\S]))/, (all, head, body) => {
    const items = [...body.matchAll(/<h3 id="([^"]+)">([\s\S]*?)<\/h3>([\s\S]*?)(?=<h3 |$(?![\s\S]))/g)];
    if (items.length < 2) return all;
    const rows = items.map(([, id, q, a], i) =>
      `<details class="letter-faq__item" name="letter-faq" id="${id}"${i === 0 ? " open" : ""}><summary class="letter-faq__q"><span>${q}</span>${FAQ_CHEVRON}</summary><div class="letter-faq__a">${a.trim()}</div></details>`
    ).join("\n");
    return `${head}<div class="letter-faq">\n${rows}\n</div>\n`;
  });
}

function renderBody(post) {
  const toc = [];
  const renderer = new marked.Renderer();
  renderer.heading = function ({ tokens, depth }) {
    const html = this.parser.parseInline(tokens);
    const id = slugifyHeading(html);
    if (depth === 2) toc.push({ id, html });
    return `<h${depth} id="${id}">${html}</h${depth}>\n`;
  };
  renderer.link = function ({ href, title, tokens }) {
    const text = this.parser.parseInline(tokens);
    const external = /^https?:\/\//.test(href) && !href.startsWith(SITE);
    const t = title ? ` title="${esc(title)}"` : "";
    return external
      ? `<a href="${esc(href)}"${t} target="_blank" rel="noopener noreferrer">${text}</a>`
      : `<a href="${esc(href)}"${t}>${text}</a>`;
  };
  const codeBlocks = [];
  renderer.code = function ({ text, lang }) {
    codeBlocks.push(renderCodeBlock(text, lang));
    return `<!--codeblock:${codeBlocks.length - 1}-->\n`;
  };
  let html = marked.parse(post.body, { renderer, gfm: true });
  // Merge runs of adjacent fences into one tabbed card, then swap in the markup.
  html = html.replace(/<!--codeblock:\d+-->(?:\s*<!--codeblock:\d+-->)*/g, (run) =>
    codeCardHtml([...run.matchAll(/codeblock:(\d+)/g)].map((m) => codeBlocks[Number(m[1])]))
  );
  // Tables sit in Tailark Mist's tray + faux-browser card (three window dots).
  html = html
    .replace(
      /<table>/g,
      '<div class="letter-table"><div class="letter-table__card"><div class="letter-table__dots" aria-hidden="true"><span></span><span></span><span></span></div><div class="letter-table__scroll"><table>'
    )
    .replace(/<\/table>/g, "</table></div></div></div>");

  html = faqAccordion(html);
  html = html.replace(/<!-- roi-calculator -->/g, ROI_CALCULATOR);
  html = html.replace(/<!-- kickoff-calculator -->/g, KICKOFF_CALCULATOR);
  html = html.replace(/<!-- dots:([a-z-]+) \| ([^>]+?) -->/g, (mm, name, alt) => letterDots(name, esc(alt)));
  html = html.replace(/<!-- figure:([a-z0-9-]+) -->/g, (mm, name) => {
    if (!FIGURES[name]) throw new Error(`${post.slug}: unknown figure "${name}"`);
    return FIGURES[name];
  });
  const videos = [];
  html = html.replace(/<!-- video:([A-Za-z0-9_-]{11}) -->/g, (mm, id) => {
    if (!VIDEOS[id]) throw new Error(`${post.slug}: video ${id} missing from letters/_videos.json`);
    videos.push(id);
    return videoBlock(id);
  });
  if (html.includes("<!-- newsletter -->")) html = html.replace("<!-- newsletter -->", newsletterBlock("letters_inline"));
  else {
    let n = 0;
    html = html.replace(/<h2 /g, (mm) => (++n === 3 ? `${newsletterBlock("letters_inline")}\n<h2 ` : mm));
  }
  // <!-- offer:prd-template --> pins the lead magnet card (same component and
  // config as the sidebar) to that spot. Phones/tablets show it; desktop has the sidebar.
  let pinned = false;
  html = html.replace(/(?:<p>)?<!-- offer:([a-z0-9-]+) -->(?:<\/p>)?/g, (mm, slug) => {
    const m = LEAD_MAGNETS[slug];
    if (!m) throw new Error(`${post.slug}: unknown offer "${slug}" (see scripts/lead-magnets.mjs)`);
    pinned = true;
    return withReader(leadMagnetCard({ slug, ...m }, "inline", post) + secondCard(post, "inline"), post, "inline");
  });
  const lm = leadMagnetFor(post);
  // Inline lead magnet card (phones/tablets only; desktop shows the sidebar).
  // Goes before the first H2 that isn't directly after another box, unless pinned above.
  if ((lm || post.readerOffer) && !pinned && post.inlineCard !== false) {
    const at = inlineCardIndex(html);
    const free = lm ? leadMagnetCard(lm, "inline", post) + secondCard(post, "inline") : "";
    if (at >= 0) html = `${html.slice(0, at)}${withReader(free, post, "inline")}\n${html.slice(at)}`;
  }
  // [text](/roi-case-study-template/ "roi-skill") in a post = tracked inline link to the skill.
  html = html.replace(
    new RegExp(`<a href="${ROI_SKILL.href}" title="roi-skill">`, "g"),
    `<a href="${ROI_SKILL.href}" ${roiSkillTrack(post, "inline", "body")}>`
  );
  if (html.includes("<!-- cta -->")) html = html.replace("<!-- cta -->", endBlock(post));
  else html += `\n${endBlock(post)}`;
  return { html, toc, videos };
}

function headCommon({ title, description, socialTitle, socialDescription, canonical, ogImage, ogImageAlt, ogImageSize, ogType, noindex, jsonld, extraHead = "" }) {
  const img = ogImage.startsWith("http") ? ogImage : SITE + ogImage;
  const imgSize = ogImageSize
    ? `\n  <meta property="og:image:width" content="${ogImageSize[0]}" />\n  <meta property="og:image:height" content="${ogImageSize[1]}" />`
    : "";
  const imgAlt = ogImageAlt ? `\n  <meta property="og:image:alt" content="${esc(ogImageAlt)}" />` : "";
  const shareTitle = socialTitle || title;
  const shareDesc = socialDescription || description;
  const twAlt = ogImageAlt ? `\n  <meta name="twitter:image:alt" content="${esc(ogImageAlt)}" />` : "";
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${esc(title)}</title>
  ${READER_DETECT}
  <meta name="description" content="${esc(description)}" />
  <link rel="canonical" href="${canonical}" />
${noindex ? '  <meta name="robots" content="noindex" />\n' : ""}
  <meta property="og:type" content="${ogType}" />
  <meta property="og:site_name" content="Tyler White" />
  <meta property="og:title" content="${esc(shareTitle)}" />
  <meta property="og:description" content="${esc(shareDesc)}" />
  <meta property="og:url" content="${canonical}" />
  <meta property="og:image" content="${img}" />${imgSize}${imgAlt}
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:site" content="@mrtylerwhite" />
  <meta name="twitter:title" content="${esc(shareTitle)}" />
  <meta name="twitter:description" content="${esc(shareDesc)}" />
  <meta name="twitter:image" content="${img}" />${twAlt}
  <link rel="alternate" type="application/rss+xml" title="Letters · Tyler White" href="${SITE}/letters/feed.xml" />
${jsonld.map((j) => `  <script type="application/ld+json">${JSON.stringify(j)}</script>`).join("\n")}

  <link rel="icon" href="/favicon.ico" sizes="any" />
  <link rel="icon" href="/favicon-32x32.png" type="image/png" sizes="32x32" />
  <link rel="icon" href="/icon-192.png" type="image/png" sizes="192x192" />
  <link rel="apple-touch-icon" href="/apple-touch-icon.png" />

  <link rel="preconnect" href="https://use.typekit.net" crossorigin />
  <link rel="preconnect" href="https://p.typekit.net" crossorigin />
  <link rel="preload" as="style" href="https://use.typekit.net/fks5kmr.css" fetchpriority="low" onload="this.onload=null;this.rel='stylesheet'" />
  <noscript><link rel="stylesheet" href="https://use.typekit.net/fks5kmr.css" /></noscript>
  <link rel="stylesheet" href="${asset(LETTERS_CRITICAL)}" />
  <link rel="stylesheet" href="${asset(LETTERS_BUNDLE)}" media="print" onload="this.media='all'" />
  <noscript><link rel="stylesheet" href="${asset(LETTERS_BUNDLE)}" /></noscript>
  <link rel="stylesheet" href="${asset("/assets/css/system/site-footer.css")}" media="print" onload="this.media='all'" />
  <noscript><link rel="stylesheet" href="${asset("/assets/css/system/site-footer.css")}" /></noscript>
${extraHead}<!-- partial:head -->
<!-- /partial:head -->
</head>`;
}

const BODY_CLASSES =
  "ds-standalone-nav et_fixed_nav et_show_nav et_header_style_left et_pb_svg_logo et_divi_100_custom_hamburger_menu et_divi_100_custom_hamburger_menu--style-2 et_divi_100_custom_hamburger_menu--type-1 et_button_no_icon et_button_custom_icon et_pb_button_helper_class";

const shellOpen = (extraClass) => `<body class="${extraClass} ${BODY_CLASSES}">
<div id="page-container">
<!-- partial:header -->
<!-- /partial:header -->`;

const shellClose = `<!-- partial:footer hide="portfolio strategy" -->
<!-- /partial:footer -->
</div>
<script src="${asset("/assets/js/mobile-menu-a11y.js")}" defer></script>
<script src="${asset("/assets/js/newsletter-form.js")}" defer></script>
<script src="${asset("/assets/js/bot-guard.js")}" defer></script>
<script src="${asset("/assets/js/lead-form.js")}" defer></script>
<script src="${asset("/assets/js/gtm-defer.js")}" defer></script>
<script src="${asset("/assets/js/analytics.js")}" defer></script>
<script src="${asset("/assets/js/consent.js")}" defer></script>
</body>
</html>
`;

function tile(post, cls, eager = false) {
  return post.cover
    ? coverPicture(post.cover, `class="${cls}" alt="" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async" width="320" height="200"`)
    : `<span class="${cls} letters-tile letters-tile--${post.topic}" aria-hidden="true"><span>${esc(TOPICS[post.topic])}</span></span>`;
}


// ── AI-search helpers ────────────────────────────────────────────────────
// Author identity, shared by every letter's schema so AI search can tie the byline to one person.
const AUTHOR = {
  "@type": "Person",
  name: "Tyler White",
  url: `${SITE}/about/`,
  jobTitle: "Director of Product Design",
  image: `${SITE}/assets/images/tyler-white-headshot.jpg`,
  sameAs: ["https://www.linkedin.com/in/mrtylerwhite/", "https://x.com/mrtylerwhite", "https://www.instagram.com/mrtylerwhite"],
};
const plainText = (md) =>
  md
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/```[\s\S]*?```/g, "")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, "")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/[*_`]+/g, "")
    .replace(/^\s*[-*]\s+/gm, "")
    .replace(/^\s*\d+\.\s+/gm, "")
    .replace(/\s+/g, " ")
    .trim();
// The "## … FAQ" section, split on "### question" headings, becomes FAQPage schema.
function faqSchema(post) {
  const m = post.body.match(/^##\s+[^\n]*FAQ[^\n]*\n([\s\S]*?)(?=^##\s|$(?![\s\S]))/m);
  if (!m) return null;
  const items = [...m[1].matchAll(/^###\s+(.+)\n([\s\S]*?)(?=^###\s|$(?![\s\S]))/gm)]
    .map(([, q, a]) => ({ q: plainText(q), a: plainText(a) }))
    .filter((x) => x.q && x.a);
  if (items.length < 2) return null;
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((x) => ({ "@type": "Question", name: x.q, acceptedAnswer: { "@type": "Answer", text: x.a } })),
  };
}
const ANSWER_CSS = `  <style>
  .letter-answer{position:relative;margin:24px 0 0}
  .letter-answer__head{margin:0 2px 8px}
  #page-container .letter-answer p.letter-answer__title{margin:0;font-size:14px;line-height:1.3;font-weight:500;color:#230914}
  .letter-answer__bubble{border-radius:11px;background:#f3f1ee;box-shadow:0 0 0 1px rgba(0,0,0,.05)}
  #page-container .letter-answer p.letter-answer__text{margin:0;padding:11px 13px;border-radius:11px;background:#fff;box-shadow:0 0 0 1px rgba(0,0,0,.07),0 1px 2px rgba(0,0,0,.04);font-size:15px;line-height:1.55;color:#2F2228}
  .letter-answer__foot{padding:6px 13px 7px;font-size:12.5px;color:#71717a}
  @media (max-width:600px){#page-container .letter-answer p.letter-answer__text{font-size:14.5px}}
  </style>
`;

function postPage(post, related) {
  const { html, toc, videos } = renderBody(post);
  const lmPick = leadMagnetFor(post);
  const lmSide = withReader(lmPick
    ? leadMagnetCard(lmPick, "sidebar", post) + secondCard(post, "sidebar")
    : "", post, "sidebar");
  const canonical = post.url;
  const jsonld = [
    {
      "@context": "https://schema.org",
      "@type": "BlogPosting",
      headline: post.title,
      description: post.description,
      datePublished: post.date,
      dateModified: post.updated,
      image: post.cover
        ? {
            "@type": "ImageObject",
            url: SITE + post.cover,
            width: post.coverW,
            height: post.coverH,
            caption: post.coverAlt || undefined,
          }
        : SITE + DEFAULT_OG,
      mainEntityOfPage: canonical,
      url: canonical,
      keywords: post.keyword || undefined,
      wordCount: post.words,
      abstract: post.answer ? plainText(post.answer) : undefined,
      author: AUTHOR,
      publisher: { "@type": "Person", name: "Tyler White", url: `${SITE}/` },
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: `${SITE}/` },
        { "@type": "ListItem", position: 2, name: "Letters", item: `${SITE}/letters/` },
        { "@type": "ListItem", position: 3, name: post.title, item: canonical },
      ],
    },
    ...videos.map(videoSchema),
    faqSchema(post),
  ].filter(Boolean);

  const tocHtml = toc.length >= 3
    ? `<nav class="letter-toc" aria-label="In this letter">
        <p class="letter-toc__label">In this letter</p>
        <ol>${toc.map((t) => `<li><a href="#${t.id}">${t.html}</a></li>`).join("")}</ol>
      </nav>`
    : "";

  const relatedHtml = related.length
    ? `<section class="letters-related" aria-labelledby="related-heading">
        <h2 id="related-heading" class="letters-label">Keep reading</h2>
        <ul class="letters-list">${related.map(listItem).join("")}</ul>
      </section>`
    : "";

  return `${headCommon({
    title: post.titleSuffix === true ? `${post.seoTitle} | Tyler White` : post.seoTitle,
    description: post.description,
    socialTitle: post.socialTitle,
    socialDescription: post.socialDescription,
    canonical,
    ogImage: post.cover || DEFAULT_OG,
    ogImageAlt: post.cover ? post.coverAlt : undefined,
    ogImageSize: post.cover ? [post.coverW, post.coverH] : undefined,
    ogType: "article",
    noindex: post.draft === true,
    jsonld,
    extraHead: coverPreload(post.cover) + (post.answer ? ANSWER_CSS : "") + (html.includes("data-code-block") || html.includes("tk-invc")
      ? `  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Geist+Mono:wght@400;500;600&display=swap" />
`
      : ""),
  })}
${shellOpen("letters-page letter-page")}
<main class="letter" id="main-content">
  ${lmSide ? '<div class="letter__layout">\n  ' : ""}<article class="letter__article">
    <header class="letter__header">
      <a class="letter__back ds-enter" href="/letters/" data-track-event="letters_back_click"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12H5"/><path d="m12 19-7-7 7-7"/></svg>All letters</a>
      <h1 class="letter__title ds-enter ds-enter-d1">${esc(post.title)}</h1>
      ${post.subtitle ? `<p class="letter__subtitle ds-enter ds-enter-d1">${esc(post.subtitle)}</p>` : ""}
      <div class="letter__byline ds-enter ds-enter-d2">
        <img class="letter__avatar" src="${AUTHOR_IMG}" alt="" width="36" height="36" />
        <p><a href="/about/" rel="author">Tyler White</a><time datetime="${post.date}">${fmtDate(post.date)}</time></p>
      </div>
      <div class="letter__bar ds-enter ds-enter-d2">
        <span>${post.readMins} min read · <a href="/letters/#${post.topic}">${esc(TOPICS[post.topic])}</a></span>
        <button type="button" class="letter__share" data-share-url="${canonical}">Share</button>
      </div>
    </header>
    ${post.cover ? coverPicture(post.cover, `class="letter__cover" alt="${esc(post.coverAlt || "")}" width="${post.coverW}" height="${post.coverH}" fetchpriority="high" decoding="async"`) : ""}
    ${post.answer ? `<aside class="letter-answer" aria-label="The short answer"><div class="letter-answer__head"><p class="letter-answer__title">The short answer</p></div><div class="letter-answer__bubble"><p class="letter-answer__text">${marked.parseInline(post.answer)}</p><div class="letter-answer__foot">The full breakdown is below ↓</div></div></aside>` : ""}
    ${tocHtml}
    <div class="letter__body">
${html}
    </div>
    <footer class="letter__author">
      <img class="letter__avatar letter__avatar--lg" src="${AUTHOR_IMG}" alt="" width="64" height="64" loading="lazy" />
      <div>
        <p class="letter__author-name">Tyler White</p>
        <p class="letter__author-bio">Design leader with 16 years in the field, writing about how design decisions turn into revenue, retention and the seat at the table. Creator of Builder Kickoff™.</p>
      </div>
    </footer>
  </article>
  ${lmSide ? `<div class="letter__side">${lmSide}</div>\n  </div>` : ""}
  ${relatedHtml}
</main>
<script>
(function () {
  var btn = document.querySelector("[data-share-url]");
  if (!btn) return;
  btn.addEventListener("click", async function () {
    var url = btn.getAttribute("data-share-url");
    try {
      if (navigator.share) { await navigator.share({ title: document.title, url: url }); return; }
      await navigator.clipboard.writeText(url);
      btn.textContent = "Link copied";
      setTimeout(function () { btn.textContent = "Share"; }, 2000);
    } catch (_) {}
  });
})();
</script>
${html.includes("data-code-block") ? `<script src="${asset("/assets/js/code-block.js")}" defer></script>\n` : ""}${html.includes("letter-fig") ? `<script src="${asset("/assets/js/letter-figures.js")}" defer></script>\n` : ""}${html.includes("letter-video") ? `<script src="${asset("/assets/js/letter-video.js")}" defer></script>\n` : ""}${html.includes("letter-faq__item") ? `<script src="${asset("/assets/js/letter-faq.js")}" defer></script>\n` : ""}${html.includes("data-roi-calc") ? `<script src="${asset("/assets/js/roi-calculator.js")}" defer></script>\n` : ""}${html.includes("letter__dots") ? DOTS_JS : ""}${html.includes("data-kickoff-cost") ? `<script src="${asset("/assets/js/kickoff-cost.js")}" defer></script>\n` : ""}${shellClose}`;
}

function listItem(post) {
  return `<li class="letters-list__item" data-topic="${post.topic}">
  <a class="letters-list__link" href="/letters/${post.slug}/">
    <span class="letters-list__text">
      <span class="letters-list__title">${esc(post.title)}</span>
      ${post.subtitle ? `<span class="letters-list__sub">${esc(post.subtitle)}</span>` : ""}
      <span class="letters-list__meta"><time datetime="${post.date}">${fmtDate(post.date)}</time> · ${esc(TOPICS[post.topic])}</span>
    </span>
    ${tile(post, "letters-list__thumb")}
  </a>
</li>`;
}

function indexPage(posts) {
  const featured = posts.find((p) => p.featured === true) || posts[0];
  // The featured letter only appears once; the strip and list show everything else.
  const rest = posts.filter((p) => p !== featured);
  const popular = rest.filter((p) => p.popular === true).slice(0, 4);
  const topicsUsed = Object.keys(TOPICS).filter((t) => posts.some((p) => p.topic === t));
  const description =
    "Letters from Tyler White on proving what design is worth: PRDs and kickoffs, case studies that show impact, and AI workflows for product designers.";

  const jsonld = [
    {
      "@context": "https://schema.org",
      "@type": "Blog",
      name: "Letters · Tyler White",
      url: `${SITE}/letters/`,
      description,
      author: { "@type": "Person", name: "Tyler White", url: `${SITE}/about/` },
      blogPost: posts.map((p) => ({ "@type": "BlogPosting", headline: p.title, url: p.url, datePublished: p.date })),
    },
  ];

  return `${headCommon({
    title: "Letters: Product Design, PRDs and Design ROI | Tyler White",
    description,
    canonical: `${SITE}/letters/`,
    ogImage: DEFAULT_OG,
    ogType: "website",
    noindex: false,
    jsonld,
    extraHead: featured ? coverPreload(featured.cover) : "",
  })}
${shellOpen("letters-page letters-index")}
<main class="letters" id="main-content">
  <header class="letters-hero ds-enter ds-enter-d1">
    <h1 class="ds-eyebrow letters-hero__eyebrow">Letters</h1>
    <p class="letters-hero__title">Design moves the business.<br /> Most designers can't show the receipts.</p>
  </header>

  ${featured ? `<a class="letters-feature ds-enter ds-enter-d2" href="/letters/${featured.slug}/">
    ${tile(featured, "letters-feature__art", true)}
    <span class="letters-feature__text">
      <span class="letters-feature__eyebrow"><time datetime="${featured.date}">${fmtDate(featured.date)}</time> · ${esc(TOPICS[featured.topic])}</span>
      <span class="letters-feature__title">${esc(featured.title)}</span>
      ${featured.subtitle ? `<span class="letters-feature__sub">${esc(featured.subtitle)}</span>` : ""}
      <span class="letters-feature__cta"><span class="letters-feature__arrow" aria-hidden="true">&rarr;</span>Read the latest</span>
    </span>
  </a>` : ""}

  ${popular.length ? `<section class="letters-popular" aria-labelledby="popular-heading">
    <div class="letters-row-head">
      <h2 id="popular-heading" class="letters-label">Most popular</h2>
      <a class="letters-viewall" href="#latest-heading">View all</a>
    </div>
    <ul class="letters-popular__grid">${popular.map((p) => `<li><a href="/letters/${p.slug}/">
      ${tile(p, "letters-popular__thumb")}
      <span class="letters-popular__text">
        <span class="letters-popular__title">${esc(p.title)}</span>
        <span class="letters-popular__cat">${esc(TOPICS[p.topic])}</span>
      </span></a></li>`).join("")}</ul>
  </section>` : ""}

  ${rest.length ? `<div class="letters-columns">
    <section class="letters-latest" aria-labelledby="latest-heading">
      <div class="letters-latest__head">
        <h2 id="latest-heading" class="letters-label">Latest</h2>
      </div>
      ${topicsUsed.length > 1 ? `<div class="letters-chips ds-enter ds-enter-d2" role="tablist" aria-label="Filter by topic">
    <button type="button" role="tab" aria-selected="true" data-topic-filter="all">All</button>
    <span class="letters-chips__divider" aria-hidden="true"></span>
    ${topicsUsed.map((t) => `<button type="button" role="tab" aria-selected="false" data-topic-filter="${t}" id="${t}">${esc(TOPICS[t])}</button>`).join("")}
  </div>` : ""}
      <ul class="letters-list">${featured ? listItem(featured).replace('<li class="letters-list__item"', '<li class="letters-list__item" data-featured hidden') : ""}${rest.map(listItem).join("")}</ul>
      <p class="letters-empty" hidden>No letters match that yet.</p>
    </section>
    <aside class="letters-sidebar">
      ${newsletterBlock("letters_sidebar", { floating: false })}
    </aside>
  </div>` : `<div class="letters-solo">${newsletterBlock("letters_sidebar", { floating: false })}</div>`}
</main>
<script>
(function () {
  var tabs = document.querySelectorAll("[data-topic-filter]");
  var items = document.querySelectorAll(".letters-latest .letters-list__item");
  var page = document.querySelector(".letters");
  var empty = document.querySelector(".letters-empty");
  var latestLabel = document.getElementById("latest-heading");
  var topic = "all";
  function apply() {
    var filtering = topic !== "all";
    page.classList.toggle("is-filtering", filtering);
    if (latestLabel) latestLabel.textContent = filtering ? "Results" : "Latest";
    var shown = 0;
    items.forEach(function (li) {
      var okTopic = topic === "all" || li.dataset.topic === topic;
      var hideFeatured = li.hasAttribute("data-featured") && !filtering;
      li.hidden = !okTopic || hideFeatured;
      if (!li.hidden) shown++;
    });
    if (empty) empty.hidden = shown !== 0;
  }
  function setTopic(t) {
    topic = t;
    tabs.forEach(function (b) { b.setAttribute("aria-selected", String(b.dataset.topicFilter === t)); });
    apply();
  }
  tabs.forEach(function (b) { b.addEventListener("click", function () { setTopic(b.dataset.topicFilter); history.replaceState(null, "", b.dataset.topicFilter === "all" ? location.pathname : "#" + b.dataset.topicFilter); }); });
  var hash = location.hash.slice(1);
  if (hash && document.querySelector('[data-topic-filter="' + hash + '"]')) setTopic(hash);
})();
</script>
${shellClose}`;
}

function feed(posts) {
  const items = posts
    .map(
      (p) => `  <item>
    <title>${esc(p.title)}</title>
    <link>${p.url}</link>
    <guid isPermaLink="true">${p.url}</guid>
    <pubDate>${new Date(`${p.date}T12:00:00Z`).toUTCString()}</pubDate>
    <description>${esc(p.description)}</description>
  </item>`
    )
    .join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
<channel>
  <title>Letters · Tyler White</title>
  <link>${SITE}/letters/</link>
  <atom:link href="${SITE}/letters/feed.xml" rel="self" type="application/rss+xml" />
  <description>Tyler White on proving what design is worth: PRDs and kickoffs, case studies that show impact, and AI workflows for product designers.</description>
${items}
</channel>
</rss>
`;
}

function sitemap(posts) {
  const latest = posts.reduce((a, p) => (p.updated > a ? p.updated : a), "1970-01-01");
  const urls = [
    `\t<url>\n\t\t<loc>${SITE}/letters/</loc>\n\t\t<lastmod>${latest}</lastmod>\n\t</url>`,
    ...posts.map((p) => `\t<url>\n\t\t<loc>${p.url}</loc>\n\t\t<lastmod>${p.updated}</lastmod>\n\t</url>`),
  ];
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join("\n")}\n</urlset>\n`;
}

function registerSitemap(file) {
  const p = path.join(ROOT, file);
  if (!fs.existsSync(p)) return;
  const xml = fs.readFileSync(p, "utf8");
  if (xml.includes("/letters-sitemap.xml")) return;
  const entry = `\t<sitemap>\n\t\t<loc>${SITE}/letters-sitemap.xml</loc>\n\t</sitemap>\n`;
  fs.writeFileSync(p, xml.replace("</sitemapindex>", `${entry}</sitemapindex>`));
  console.log(`  registered letters-sitemap.xml in ${file}`);
}

function write(rel, content) {
  const p = path.join(ROOT, rel);
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, content, "utf8");
  console.log("  wrote", rel);
}

// ── Build ─────────────────────────────────────────────────────────────────
const all = fs
  .readdirSync(POSTS_DIR)
  .filter((f) => f.endsWith(".md"))
  .map((f) => parsePost(path.join(POSTS_DIR, f)))
  .sort((a, b) => (a.date < b.date ? 1 : -1));

const slugs = new Set();
for (const p of all) {
  if (slugs.has(p.slug)) throw new Error(`Duplicate slug "${p.slug}"`);
  slugs.add(p.slug);
}

const published = all.filter((p) => p.draft !== true);

// Remove generated folders for letters that no longer exist.
for (const name of fs.readdirSync(OUT_DIR)) {
  const dir = path.join(OUT_DIR, name);
  if (name.startsWith("_") || !fs.statSync(dir).isDirectory() || slugs.has(name)) continue;
  if (fs.existsSync(path.join(dir, "index.html"))) {
    fs.rmSync(dir, { recursive: true });
    console.log("  removed stale", `letters/${name}/`);
  }
}

for (const post of all) {
  // "Keep reading": same topic first, then letters this one links to, then the newest, so every letter shows three.
  const others = published.filter((p) => p.slug !== post.slug);
  const linked = new Set([...post.body.matchAll(/\]\(\/letters\/([a-z0-9-]+)\/\)/g)].map((m) => m[1]));
  const related = [
    ...others.filter((p) => p.topic === post.topic),
    ...others.filter((p) => p.topic !== post.topic && linked.has(p.slug)),
    ...others.filter((p) => p.topic !== post.topic && !linked.has(p.slug)),
  ].slice(0, 3);
  write(`letters/${post.slug}/index.html`, postPage(post, related));
}
write("letters/index.html", indexPage(published));
// Homepage "Featured letters": generated between <!-- letters:home-featured --> markers in /index.html.
{
  const homePath = path.join(ROOT, "index.html");
  const picks = (published.some((p) => p.homeFeatured === true)
    ? published.filter((p) => p.homeFeatured === true)
    : published.filter((p) => p.popular === true)).slice(0, 3);
  const items = picks.map((p) => `<li><a class="home-letters__row" href="/letters/${p.slug}/">
${tile(p, "home-letters__thumb")}
<span class="home-letters__text"><span class="home-letters__title">${esc(p.title)}</span>${p.subtitle ? `<span class="home-letters__sub">${esc(p.subtitle)}</span>` : ""}<span class="home-letters__meta"><time datetime="${p.date}">${fmtDate(p.date)}</time> · ${esc(TOPICS[p.topic])}</span></span>
</a></li>`).join("\n");
  if (fs.existsSync(homePath)) {
    const home = fs.readFileSync(homePath, "utf8");
    const next = home.replace(/(<!-- letters:home-featured -->)[\s\S]*?(<!-- \/letters:home-featured -->)/, `$1\n<ul class="home-letters__list">\n${items}\n</ul>\n$2`);
    if (next !== home) { fs.writeFileSync(homePath, next); console.log("  updated → index.html featured letters"); }
  }
}
write("letters/feed.xml", feed(published));
write("letters-sitemap.xml", sitemap(published));
// llms.txt: keep the "## Letters" section in sync with the published letters (newest first).
{
  const llmsPath = path.join(ROOT, "llms.txt");
  if (fs.existsSync(llmsPath)) {
    const llms = fs.readFileSync(llmsPath, "utf8");
    const lines = published.map((p) => `- [${p.seoTitle}](${p.url}): ${p.description}`);
    lines.push(`- [All Letters](${SITE}/letters/): The full archive.`);
    const next = llms.replace(/## Letters\n[\s\S]*?(?=\n## )/, `## Letters\n\n${lines.join("\n")}\n`);
    if (next !== llms) { fs.writeFileSync(llmsPath, next); console.log("  updated → llms.txt"); }
  }
}
registerSitemap("sitemap.xml");
registerSitemap("sitemap_index.xml");

// ── Case studies ──────────────────────────────────────────────────────────
// Source:  casestudies/_studies/*.md   Output: casestudies/<slug>/index.html
// Same single-column article as a letter, plus a project meta row, hero
// media, a results strip and "More case studies". Front matter:
//   order, slug, title, seoTitle, description, eyebrow, subtitle,
//   client, clientDesc, role, focus,
//   heroVideo + poster  |  heroImage
//   stats   "value|label|icon|up:chip ;; ..."  (real numbers only; icon and chip optional)
//   Results dashboard: <!-- cs-dashboard --> in the body, spec in scripts/data/case-study-dashboards.json
//   note    optional context callout (older projects, missing data)
//   cta     case-study | builder-kickoff
//   titleSuffix  true = append " | Tyler White" to <title> (off by default, same as letters)
//   theme: scenes = the product redrawn as live scenes on the home page maroon. Markup lives in
//   scripts/case-scenes/<slug>.mjs (exports scenes). In the body: <!-- dark --> ... <!-- /dark --> is a
//   full-width maroon section, <!-- light --> the same width on the page colour, <!-- scene:name --> drops a scene in.
const STUDIES_DIR = path.join(ROOT, "casestudies", "_studies");

function parseStudy(file) {
  const raw = fs.readFileSync(file, "utf8");
  const m = raw.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  if (!m) throw new Error(`${path.relative(ROOT, file)}: missing front matter`);
  const meta = {};
  for (const line of m[1].split("\n")) {
    const kv = line.match(/^([A-Za-z]+):\s*(.*)$/);
    if (kv) meta[kv[1]] = kv[2].trim().replace(/^(["'])(.*)\1$/, "$2");
  }
  for (const key of ["title", "description", "slug", "client", "role", "cta"]) {
    if (!meta[key]) throw new Error(`${path.relative(ROOT, file)}: front matter needs "${key}"`);
  }
  if (!(meta.cta in CTAS)) throw new Error(`${meta.slug}: unknown cta "${meta.cta}"`);
  meta.order = Number(meta.order || 99);
  meta.seoTitle = meta.seoTitle || meta.title;
  meta.stats = (meta.stats || "").split(";;").map((s) => s.trim()).filter(Boolean).map(parseStat);
  meta.body = m[2];
  meta.words = m[2].split(/\s+/).filter(Boolean).length;
  meta.readMins = Math.max(1, Math.round(meta.words / 230));
  meta.url = `${SITE}/casestudies/${meta.slug}/`;
  return meta;
}

function renderStudyBody(study) {
  const renderer = new marked.Renderer();
  renderer.heading = function ({ tokens, depth }) {
    const html = this.parser.parseInline(tokens);
    return `<h${depth} id="${slugifyHeading(html)}">${html}</h${depth}>\n`;
  };
  renderer.link = function ({ href, title, tokens }) {
    const text = this.parser.parseInline(tokens);
    const external = /^https?:\/\//.test(href) && !href.startsWith(SITE);
    return external
      ? `<a href="${esc(href)}" target="_blank" rel="noopener noreferrer">${text}</a>`
      : `<a href="${esc(href)}">${text}</a>`;
  };
  // Media on a quiet panel with a centred caption. A caption ending in {mid} makes a narrower panel, for a single piece of the product; {tall} fits a portrait phone video.
  const shot = (media, title) => {
    const size = (/\s*\{(mid|tall)\}\s*$/.exec(title || "") || [])[1];
    const cap = title ? `<span class="cs-cap">${String(title).replace(/\s*\{(?:mid|tall)\}\s*$/, "").replace(/&lt;(\/?b)&gt;/g, "<$1>").replace(/&amp;(#\d+;)/g, "&$1")}</span>` : "";
    return `<span class="cs-shot${size ? ` cs-shot--${size}` : ""}"><span class="cs-canvas">${media}</span>${cap}</span><!--/shot-->`;
  };
  // Real pixel size: width/height stop layout shift, and max-width keeps a small image from being upscaled (blurry).
  renderer.image = ({ href, text, title }) => {
    // ![alt](/clip.mp4) → silent looping clip; the same-name .webp is its poster and its size.
    if (/\.mp4$/i.test(href)) {
      const poster = href.replace(/\.mp4$/i, ".webp");
      const pd = imageSize(poster);
      const pAttr = pd ? ` poster="${esc(bust(poster))}" width="${pd.w}" height="${pd.h}"` : "";
      // Optional portrait cut for phones: /clip-m.mp4 + /clip-m.webp beside the wide one. CS_CLIP_JS swaps it in under 640px.
      const mHref = href.replace(/\.mp4$/i, "-m.mp4");
      const mPoster = href.replace(/\.mp4$/i, "-m.webp");
      const md = fs.existsSync(path.join(ROOT, mHref)) ? imageSize(mPoster) : null;
      const mAttr = md ? ` data-m-src="${esc(bust(mHref))}" data-m-poster="${esc(bust(mPoster))}" data-m-w="${md.w}" data-m-h="${md.h}"` : "";
      const clip = `<video class="cs-clip" src="${esc(bust(href))}"${pAttr}${mAttr} autoplay muted loop playsinline preload="metadata" aria-label="${String(text).replace(/"/g, "&quot;")}"></video>`;
      return shot(clip, title);
    }
    const dim = imageSize(href);
    const size = dim ? ` width="${dim.w}" height="${dim.h}" style="max-width:${dim.w}px"` : "";
    const img = `<img src="${esc(href)}" alt="${esc(text)}"${size} loading="lazy" decoding="async" />`;
    return title ? shot(img, title) : img;   // a still with a caption gets the same panel as a clip
  };
  let html = marked.parse(study.body, { renderer, gfm: true });
  // A paragraph holding only images becomes a figure: one wide shot, or a grid.
  html = html.replace(/<p>((?:\s*(?:<img [^>]+>|<video [^>]+><\/video>|<span class="cs-shot[^>]*>[\s\S]*?<!--\/shot-->)\s*)+)<\/p>/g, (mm, imgs) => {
    const n = (imgs.replace(/(<span class="cs-shot[^>]*>)[\s\S]*?<!--\/shot-->/g, "$1").match(/<img |<span class="cs-shot[^>]*>|<video (?![^>]*cs-clip)/g) || []).length;
    return `<figure class="cs-media${n > 1 ? ` cs-media--grid cs-media--${Math.min(n, 4)}` : ""}">${imgs.trim()}</figure>`;
  });
  // A paragraph that is just one link reads as a button.
  html = html.replace(/<p>(<a href="[^"]+"(?: target="_blank" rel="noopener noreferrer")?>)([^<]+)<\/a><\/p>/g,
    (mm, open, label) => `<p class="cs-linkout">${open.replace("<a ", '<a class="cs-linkout__btn" data-track-event="case_study_link_click" ')}${label} <span aria-hidden="true">&rarr;</span></a></p>`);
  // Builder Loop structure: <!-- loop:1 --> before an H2 adds the step label; the steps also build the strip at the top.
  const loopLinks = {};
  html = html.replace(/<!--\s*loop:([\d,\s]+)-->\s*<h2 id="([^"]+)"/g, (mm, nums, id) => {
    const ns = nums.split(",").map((s) => parseInt(s, 10)).filter(Boolean);
    ns.forEach((k) => { if (!loopLinks[k]) loopLinks[k] = id; });
    const label = ns.map((k) => `<span>${String(k).padStart(2, "0")}</span> ${LOOP_STEPS[k - 1]}`).join(" &middot; ");
    return `<p class="cs-loop-step">${label}</p>\n<h2 id="${id}"`;
  });
  // TL;DR: problem → decision → impact, with icons; numbers in the impact get emphasis.
  html = html.replace(/<div class="cs-tldr">([\s\S]*?)<\/div>\s*<\/div>/, (mm) => mm
    .replace('<div class="cs-tldr">', '<div class="cs-tldr" role="list">')
    .replace(/<div><p class="cs-k">([^<]+)<\/p>/g, (m2, label) => {
      const key = /impact/i.test(label) ? "impact" : /decision/i.test(label) ? "decision" : "problem";
      return `<div class="cs-tldr__item cs-tldr__item--${key}" role="listitem"><p class="cs-k">${TLDR_ICONS[key]}${label}</p>`;
    })
    .replace(/(cs-tldr__item--impact[\s\S]*?<p>)([\s\S]*?)(<\/p>)/, (m3, a, txt, c) => a + txt.replace(/((?:[+$]|&lt;)?\d[\d.,]*(?:\s?(?:to|–|-)\s?\d[\d.,]*)?(?:%|M| ?minutes?\b| ?min\b| ?months?\b| ?weeks?\b| ?days?\b)?(?: ARR)?)/g, "<strong>$1</strong>") + c));
  // Dot illustrations: <!-- cs-dots:name --> (scripts/dot-icons.mjs).
  html = html.replace(/<!--\s*cs-dots:([a-z-]+)\s*-->/g, (mm, name) => dots(name));
  // Charts: <!-- cs-chart:name --> pulls from scripts/data/case-study-charts.json (python3 scripts/build-case-study-charts.py).
  html = html.replace(/<!--\s*cs-chart:([a-z0-9-]+)\s*-->/g, (mm, name) => CS_CHARTS[name] || "");
  html = html.replace(/(?:<p>)?<!--\s*cs-dashboard\s*-->(?:<\/p>)?/g, () => dashboard(study, study.stats, CS_DASHBOARDS[study.slug]));
  if (false && Object.keys(loopLinks).length) { // "Built with the Builder Loop" strip: removed Dec 2026
    const items = [1, 2, 3, 4, 5].filter((k) => loopLinks[k]).map((k) => `<li><a href="#${loopLinks[k]}"><span>${String(k).padStart(2, "0")}</span>${LOOP_STEPS[k - 1]}</a></li>`).join("");
    html = `<nav class="cs-loop" aria-label="How this case study runs the Builder Loop"><p class="cs-loop__label">Built with the Builder Loop</p><ol>${items}</ol></nav>\n${html}`;
  }
  if (study.sceneSet) {
    html = html.replace(/<!--\s*scene:([a-z-]+)\s*-->/g, (mm, name) => {
      if (!study.sceneSet.scenes[name]) throw new Error(`${study.slug}: unknown scene "${name}"`);
      return study.sceneSet.scenes[name].replace(/src="(\/assets\/[^"]+)"/g, (m2, u) => `src="${asset(u)}"`);
    })
      .replace(/<!--\s*dark\s*-->/g, '<div class="sx-zone" data-nav-theme="dark">').replace(/<!--\s*\/dark\s*-->/g, "</div>")
      .replace(/<!--\s*light\s*-->/g, '<div class="sx-zone sx-zone--light">').replace(/<!--\s*\/light\s*-->/g, "</div>");
  }
  // No product upsells on case studies (removed Dec 2026): the mid-read offer and the end CTA are gone.
  return html;
}
const TLDR_ICONS = {
  problem: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><line x1="12" x2="12" y1="8" y2="12"/><line x1="12" x2="12.01" y1="16" y2="16"/></svg>',
  decision: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m16.24 7.76-1.804 5.411a2 2 0 0 1-1.265 1.265L7.76 16.24l1.804-5.411a2 2 0 0 1 1.265-1.265z"/><circle cx="12" cy="12" r="10"/></svg>',
  impact: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/><polyline points="16 7 22 7 22 13"/></svg>',
};
const LOOP_STEPS = ["Find the target", "Prove it&#8217;s worth hitting", "Build toward it", "Check your aim", "Did you hit it?"];
const CS_CHARTS_FILE = path.join(ROOT, "scripts", "data", "case-study-charts.json");
const CS_CHARTS = fs.existsSync(CS_CHARTS_FILE) ? JSON.parse(fs.readFileSync(CS_CHARTS_FILE, "utf8")) : {};
const CS_DASHBOARDS = loadDashboards(ROOT);

function studyHero(study) {
  if (study.heroVideo) {
    return `<figure class="cs-hero">
      <video class="cs-hero__media" src="${esc(bust(study.heroVideo))}" poster="${esc(bust(study.poster || ""))}" autoplay muted loop playsinline preload="metadata" aria-label="${esc(study.client)} product walkthrough"></video>
      <button type="button" class="cs-hero__sound" data-cs-video-toggle aria-pressed="false">Play with sound</button>
    </figure>${study.heroCredit ? `
    <p class="cs-hero__credit">${esc(study.heroCredit)}</p>` : ""}`;
  }
  if (study.heroImage) {
    return `<figure class="cs-hero"><img class="cs-hero__media" src="${esc(study.heroImage)}" alt="${esc(study.client)}: ${esc(study.focus || "project")}" fetchpriority="high" decoding="async" /></figure>`;
  }
  return "";
}

// Same cover as the home page and /case-studies/: the product in a glass window on a wallpaper, playing on hover or in view.
function studyCard(study) {
  const img = study.cardImage || study.poster || study.heroImage;
  return `<li class="cs-card">
    <a class="cs-card__link" href="/casestudies/${study.slug}/"${study.cardClip ? " data-clip" : ""} data-track-event="case_study_more_click">
      <span class="cs-card__media"><span class="cs-card__zoom">${img ? `<img src="${asset(img)}" alt="" loading="lazy" decoding="async" />` : ""}${study.cardClip ? `<video muted loop playsinline preload="none" data-src="${asset(study.cardClip)}" aria-hidden="true"></video>` : ""}</span></span>
      <span class="cs-card__title">${esc(study.title)}</span>
      <span class="cs-card__meta">${esc(study.cardMeta || study.client)}</span>
    </a>
  </li>`;
}
const CS_CARD_JS = `<script>(function(){var c=[].slice.call(document.querySelectorAll(".cs-card__link[data-clip]"));if(!c.length||!window.matchMedia||matchMedia("(prefers-reduced-motion: reduce)").matches)return;function play(a){var v=a.querySelector("video");if(!v.src)v.src=v.getAttribute("data-src");var p=v.play();if(p&&p.then)p.then(function(){a.classList.add("is-playing");}).catch(function(){});}function stop(a){a.classList.remove("is-playing");a.querySelector("video").pause();}if(matchMedia("(hover: none)").matches&&"IntersectionObserver" in window){var io=new IntersectionObserver(function(es){es.forEach(function(e){(e.isIntersecting?play:stop)(e.target);});},{threshold:.6});c.forEach(function(a){io.observe(a);});return;}c.forEach(function(a){["pointerenter","focus"].forEach(function(n){a.addEventListener(n,function(){play(a);});});["pointerleave","blur"].forEach(function(n){a.addEventListener(n,function(){stop(a);});});});})();</script>\n`;

function studyPage(study, more) {
  const studyBodyHtml = renderStudyBody(study);
  const canonical = study.url;
  const jsonld = [
    {
      "@context": "https://schema.org",
      "@type": "Article",
      headline: study.title,
      description: study.description,
      image: SITE + (study.poster || study.heroImage || DEFAULT_OG),
      mainEntityOfPage: canonical,
      url: canonical,
      author: AUTHOR,
      about: { "@type": "Organization", name: study.client, ...(study.clientUrl ? { url: new URL(study.clientUrl).origin } : {}) },
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: `${SITE}/` },
        { "@type": "ListItem", position: 2, name: "Case studies", item: `${SITE}/case-studies/` },
        { "@type": "ListItem", position: 3, name: study.client, item: canonical },
      ],
    },
  ];
  const meta = [
    ["Client", `${study.client}${study.clientDesc ? `<span>${esc(study.clientDesc)}</span>` : ""}${study.clientUrl ? `<a class="cs-meta__site" href="${esc(study.clientUrl)}" target="_blank" rel="noopener" data-track-event="case_study_client_site_click" aria-label="Visit ${esc(study.client)} (opens in a new tab)">${esc(new URL(study.clientUrl).hostname.replace(/^www\./, ""))}<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17 17 7"/><path d="M8 7h9v9"/></svg></a>` : ""}`],
    ["Role", `${esc(study.role)}${study.roleDesc ? `<span>${esc(study.roleDesc)}</span>` : ""}`],
    ["Focus", esc(study.focus || "")],
    ["Read", `${study.readMins} min`],
  ].filter(([, v]) => v);
  const stats = kpiStrip(study.stats, /<!--\s*cs-dashboard\s*-->/.test(study.body) && !!CS_DASHBOARDS[study.slug], CS_DASHBOARDS[study.slug]);

  return `${headCommon({
    title: String(study.titleSuffix) === "true" ? `${study.seoTitle} | Tyler White` : study.seoTitle,
    description: study.description,
    canonical,
    ogImage: study.poster || study.heroImage || DEFAULT_OG,
    ogType: "article",
    noindex: false,
    jsonld,
    extraHead: (study.sceneSet ? `  <link rel="stylesheet" href="${asset("/assets/css/case-scenes.css")}" />\n${study.sceneSet.css ? `  <link rel="stylesheet" href="${asset(`/assets/css/case-scenes-${study.slug}.css`)}" />\n` : ""}` : "") + (study.poster || study.heroImage ? `  <link rel="preload" as="image" href="${esc(study.poster || study.heroImage)}" fetchpriority="high" />\n` : ""),
  })}
${shellOpen("letters-page letter-page cs-page")}
<main class="letter cs${study.sceneSet ? " cs--scenes" : ""}${study.layout ? ` cs--${esc(study.layout)}` : ""}" id="main-content">
  <article class="letter__article">
    <header class="letter__header cs__header">
      <a class="letter__back ds-enter" href="/case-studies/" data-track-event="case_study_back_click"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12H5"/><path d="m12 19-7-7 7-7"/></svg>All case studies</a>
      ${study.eyebrow ? `<p class="cs__eyebrow ds-enter">${esc(study.eyebrow)}</p>` : ""}
      <h1 class="letter__title ds-enter ds-enter-d1">${esc(study.headline || study.title)}</h1>
      ${study.subtitle ? `<p class="letter__subtitle ds-enter ds-enter-d1">${esc(study.subtitle)}</p>` : ""}
      <dl class="cs-meta ds-enter ds-enter-d2">
        ${meta.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join("")}
      </dl>
    </header>
    ${studyHero(study)}
    ${stats}
    ${study.note ? `<aside class="cs-note"><p><strong>Context.</strong> ${esc(study.note)}</p></aside>` : ""}
    <div class="letter__body cs__body">
${studyBodyHtml}
    </div>
    <footer class="letter__author">
      <img class="letter__avatar letter__avatar--lg" src="${AUTHOR_IMG}" alt="" width="64" height="64" loading="lazy" />
      <div>
        <p class="letter__author-name">Tyler White</p>
        <p class="letter__author-bio">Design leader with 16 years in the field, writing about how design decisions turn into revenue, retention and the seat at the table. Creator of Builder Kickoff™.</p>
      </div>
    </footer>
  </article>
  <section class="cs-more" aria-labelledby="more-heading">
    <h2 id="more-heading" class="letters-label">More case studies</h2>
    <ul class="cs-more__list">${more.map(studyCard).join("")}</ul>
  </section>
</main>
<script>
(function () {
  var btn = document.querySelector("[data-cs-video-toggle]");
  if (!btn) return;
  var v = btn.parentNode.querySelector("video");
  btn.addEventListener("click", function () {
    var on = btn.getAttribute("aria-pressed") !== "true";
    v.muted = !on;
    if (on) { v.currentTime = 0; v.controls = true; v.play(); }
    btn.setAttribute("aria-pressed", String(on));
    btn.textContent = on ? "Mute" : "Play with sound";
  });
})();
</script>
${studyBodyHtml.includes("cs-chart") ? `<script src="${asset("/assets/js/letter-figures.js")}" defer></script>\n` : ""}${studyBodyHtml.includes("cs-dash") ? DASH_JS : ""}${studyBodyHtml.includes("cs-clip") ? CS_CLIP_JS : ""}${study.sceneSet ? `<script src="${asset("/assets/js/case-scenes.js")}" defer></script>\n` : ""}${CS_CARD_JS}${studyBodyHtml.includes("cs-chat") ? CS_CHAT_JS : ""}${studyBodyHtml.includes("cs-dots") ? dotsCss([...studyBodyHtml.matchAll(/cs-dots--([a-z]+)/g)].map((m) => m[1])) + DOTS_JS : ""}${shellClose}`;
}

if (fs.existsSync(STUDIES_DIR)) {
  const studies = fs
    .readdirSync(STUDIES_DIR)
    .filter((f) => f.endsWith(".md"))
    .map((f) => parseStudy(path.join(STUDIES_DIR, f)))
    .sort((a, b) => a.order - b.order);
  for (const study of studies) {
    if (study.theme === "scenes") study.sceneSet = await import(new URL(`./case-scenes/${study.slug}.mjs`, import.meta.url));
  }
  // A scene set can bring its own styles: px becomes calc(px * --u) so one variable scales the whole app.
  for (const { slug, sceneSet } of studies) {
    if (!sceneSet?.css) continue;
    const src = fs.readFileSync(new URL(`./case-scenes/${sceneSet.css}`, import.meta.url), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
    const scaled = src.split("\n").map((l) => {
      if (/^\s*$/.test(l)) return "";
      if (/^[@}]/.test(l)) return l;
      const at = l.indexOf("{");
      const sel = l.slice(0, at).split(/,(?![^(]*\))/).map((x) => `#main-content ${x.trim()}`).join(", ");
      return `${sel} ${l.slice(at).replace(/--u:[\d.]+px/g, (m) => m.replace("px", "PX")).replace(/(-?[\d.]+)px/g, "calc($1 * var(--u))").replace(/PX/g, "px")}`;
    }).filter(Boolean).join("\n");
    write(`assets/css/case-scenes-${slug}.css`, `/* Built from scripts/case-scenes/${sceneSet.css}. Edit that file, then npm run build:letters. */\n@font-face { font-family:"Open Sans"; src:url("/assets/fonts/open-sans/open-sans.woff2") format("woff2"); font-weight:300 800; font-display:swap; }\n${scaled}\n`);
  }
  for (const study of studies) {
    const others = studies.filter((s) => s.slug !== study.slug);
    const at = studies.indexOf(study);
    // The next two in order, wrapping, so every page links forward.
    const more = [...others.slice(at), ...others.slice(0, at)].slice(0, 2);
    write(`casestudies/${study.slug}/index.html`, studyPage(study, more));
  }
  console.log(`Built ${studies.length} case stud${studies.length === 1 ? "y" : "ies"}.`);
}

console.log(`Built ${all.length} letter(s) (${published.length} published).`);
