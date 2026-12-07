# Buckley Digital: "Websites that win the next job"

You are a senior product designer and design engineer who builds Framer-quality marketing sites in code. Rebuild the landing page for "Buckley Digital" exactly as specified. Taste matters more than feature count. When in doubt, remove.

THE CONCEPT (everything serves this)
Buckley Digital designs and builds websites and custom quote tools for Australian home improvement businesses: kitchens, bathrooms, roofs, solar, painting, air con and everyone in between. Fixed price, from $2,000. The client is a busy tradie who judges a website by one thing: does it bring in jobs. The site's signature idea: the hero shows a job being won, live. A working, coded quote tool for a sample trade business sits on the left of a product window. It prices a bathroom, the "customer" asks for a quote, and on the right the tradie's phone receives the lead and an SMS reply goes out within seconds. No stock photos of tradies, no screenshots: the product is the hero.

STACK
- Vite + React + TypeScript + Tailwind CSS v4 + Motion (motion/react) for animation. No other UI or animation libraries.
- The source lives in /site. GitHub Pages serves the repo root with no build step, so `npm run build` (run in /site) writes the static index.html and /assets to the repo root. Commit the build output.
- Fonts: self-host the files already in /fonts with @font-face and font-display: swap. Preload Inter.
  - "Inter" (variable, font-optical-sizing: auto) for all UI, headlines and body.
  - "Geist Mono" for prices in the demo, timestamps, step numbers and small meta only.
- All copy in /src/content.ts, including a single `BOOKING_URL` constant (defaults to `mailto:contact@buckleydigital.com.au` until a real booking link is supplied). All tokens as CSS variables in /src/styles/tokens.css.
- privacy.html, onboarding.html, house-3d.html, /images and /fonts stay where they are at the repo root, unchanged, so their URLs keep working. Reference them with relative paths (the site may be served from a subpath).
- Components: Nav, Hero, QuoteDemo, Proof, Work, Services, Process, Statement, Pricing, FAQ, Footer.

DESIGN TOKENS (light / dark)
Every colour token has a light and a dark value, written with CSS light-dark() so components never branch on theme.
                 light      dark
--bg:            #F7F6F2    #0B0B0A   (page background: warm plaster white / warm near-black, never pure #000)
--card:          #FFFFFF    #141413
--ink:           #121211    #EDEDE8   (primary text, never pure #FFF)
--ink-2:         #55534E    #A3A39C   (secondary text)
--ink-3:         #8F8C85    #7A7A72   (tertiary / labels)
--line:          #E7E5DF    #242422   (1px borders)
--line-strong:   #D6D3CB    #34342F
--won:           #1A7F45    #4CC47F   (job-won green: the ONLY accent. Used for prices, the new-lead dot and confirmation ticks. Nothing decorative.)
--won-soft:      #E5F2EA    #14301F
--on-ink:        #F7F6F2    #0B0B0A   (text on --ink buttons)
Radii: 10px (small), 16px (cards), 24px (large surfaces), 999px (pills).
Shadows (layered, never one big blur). Built from colour tokens so they work in both themes: in light mode they are soft; in dark mode depth comes from a deeper black plus a faint top edge (inset 0 1px 0 rgba(255,255,240,.05)), never from glows.
  --shadow-sm: inset 0 1px 0 var(--edge), 0 1px 1px var(--sh-1), 0 2px 4px var(--sh-1)
  --shadow-md: inset 0 1px 0 var(--edge), 0 1px 1px var(--sh-1), 0 4px 8px var(--sh-1), 0 16px 32px -8px var(--sh-2)
  --shadow-lg: inset 0 1px 0 var(--edge), 0 2px 2px var(--sh-1), 0 8px 16px var(--sh-1), 0 32px 64px -16px var(--sh-3)
THEME
- Three modes: Light, Dark and System (follows the OS, the default). System sets no attribute; a saved choice sets data-theme="light" | "dark" on <html>, which pins color-scheme.
- The choice is stored in localStorage and applied by a tiny inline script in <head> before first paint, so there is never a flash of the wrong theme. Keep <meta name="theme-color"> in step.
- Control: a segmented switch of three 1.5px-stroke icons (sun, moon, monitor) with a sliding --card pill (layoutId), role="radiogroup", each option labelled. 28px tall in the nav; full width with text labels and 40px+ targets in the mobile sheet.
Spacing scale: 4, 8, 12, 16, 24, 32, 48, 64, 96, 144.
Container: max-width 1120px, side padding 24px (mobile 20px).

TYPOGRAPHY
- H1: Inter 600, clamp(44px, 6.4vw, 80px), line-height 1.02, letter-spacing -0.045em, --ink, text-wrap: balance.
- H2: Inter 600, clamp(32px, 4.2vw, 52px), line-height 1.06, letter-spacing -0.035em.
- H3: Inter 600, 20px, letter-spacing -0.02em.
- Body: Inter 400, 17px, line-height 1.55, --ink-2, letter-spacing -0.005em.
- Label: Inter 500, 13px, --ink-3.
- Mono: Geist Mono 400, 12px, tabular numbers, --ink-3. Prices inside the demo: Geist Mono 500, --won.
- Wordmark: "Buckley Digital" in Inter 600 18px, letter-spacing -0.035em, preceded by a 12px --ink square with 3px radius, 9px gap. No serif, no all-caps, no letter-spaced logotype.
- Australian spelling throughout (colour, organise). Never more than 2 font weights in one component.

MOTION SYSTEM (consistent everywhere)
- Default spring: { type: "spring", stiffness: 260, damping: 30, mass: 0.9 }.
- Gentle spring for large surfaces: { stiffness: 140, damping: 24 }.
- Entrance: opacity 0→1, y 12→0, blur(4px)→blur(0), once at 20% visibility via whileInView, children stagger 0.06s.
- Hover: buttons scale 1.0→1.02; cards lift y -2 and swap shadow-md → shadow-lg.
- Press: scale 0.98.
- No bouncing, no rotation, no infinite loops anywhere except the new-lead dot (opacity 1→0.35, 2s) while a lead is unread.
- prefers-reduced-motion: no transforms or blur, opacity fades at 150ms, the QuoteDemo shows its finished state (price, lead card and SMS all visible).

BANNED (do not do any of these)
Iridescent or oil-slick gradients. Gradient blobs, aurora, glows. Glassmorphism. Grain or noise overlays. Gradient text. Purple or blue accents. Custom cursors. Full-screen intro or loading animations. Infinite marquees. Decorative glyphs (✦ ✳ →→). Emoji. Hard hats, hammers, wrenches or any trade clip-art icons. Stock photos of smiling tradies. Star ratings, invented reviews, invented testimonials, invented stats or fake logo walls. 3D tilted device mockups. Icons inside coloured circles. Copy words: "unlock", "supercharge", "seamless", "elevate", "solutions", "cutting-edge", "leading", "Australia's #1", "AI-powered", "game-changer". Using --won for anything decorative. Centred everything: left-align unless specified.

SECTIONS

1) NAV
- Sticky, 64px tall. Background --bg at 80% opacity with backdrop-blur(12px). A 1px --line bottom border fades in after 8px of scroll (200ms).
- Left: the wordmark.
- Centre: "Work", "Services", "Process", "Pricing", "FAQ". Inter 500 14px, --ink-2, hover --ink. Smooth-scroll to sections.
- Right: the theme switch (from 1024px up), then primary button "Book a call" → BOOKING_URL. Height 36px, padding 0 14px, radius 10px, background --ink, text --on-ink 14px 500, inset 0 1px 0 rgba(255,255,255,.12), shadow-sm.
- Mobile: links collapse into a sheet that slides down from the nav with the gentle spring, --card background, 44px rows, with the full-width theme switch at the bottom.

2) HERO (left-aligned, two columns on desktop)
- Padding-top 72px, bottom 96px. The pill and H1 run full width (so the H1 holds its two lines); below them a grid of copy 5/12 and QuoteDemo 7/12, gap 48px. Stacks under 1120px with the demo below the copy at full width.
- Above H1: pill "Websites for Australian trades · Since 2020", 28px tall, 1px --line border, --card background, label style.
- H1: "Websites that win / the next job." Second line on its own line.
- Subhead (max-width 420px): "We design and build websites and quote tools for kitchens, bathrooms, roofs, solar and everyone in between. Fixed price, from $2,000."
- Buttons: primary "Book a 15-min call" (44px tall, nav button style); secondary "Try the quote tool", a text button with underline offset 4px, --ink-2, that focuses the QuoteDemo and replays it.
- Under the buttons, mono: "Fixed price · Live in 2–4 weeks · You own it".

3) QUOTE DEMO (right column of the hero: this is the signature)
A coded product window, not an image:
- Outer: --card, radius 24px, 1px --line border, shadow-lg, aspect ratio about 5/4 on desktop. Reserve its height before fonts load.
- Top bar 44px: left, label "Your Bathroom Co. · Brisbane". Right, mono "Demo · nothing is sent".
- Body is split by a 1px --line vertical rule into two panes:
  LEFT, "Customer" (58%): a sample client site's cost calculator. Title "What will my bathroom cost?" (Inter 600 22px, -0.02em). Controls, all real and accessible:
    - Job: segmented control "Full renovation / Ensuite / Refresh" with a sliding --bg pill (layoutId).
    - Size: a range slider 3–15 m² with the value in mono.
    - Finish: chips "Budget / Mid-range / Premium" (1px --line, selected = --ink border).
    - Price: "Estimated price, inc. GST" label, then a range like "$24,800 – $29,500" in mono 28px --won, tabular-nums, which rolls to new values (300ms) whenever an input changes. Rates live in content.ts.
    - Primary button "Get my exact quote".
  RIGHT, "You" (42%, background --bg): the trade owner's phone view. Label "Leads" at the top, then an empty state in --ink-3: "New enquiries land here."
- Choreography (plays once 600ms after the hero is in view, about 6s total, then holds):
  a) 0.6s: Job switches to "Full renovation", the size slider glides from 5 to 8 m², Finish selects "Mid-range". The price rolls up to its value.
  b) 2.2s: the button presses (scale 0.98). The calculator pane crossfades to a two-field form that fills itself: "Sarah", "Paddington", timing "Within 3 months". It submits.
  c) 3.0s: in the right pane a lead card slides in from the top (gentle spring): pulsing --won dot, "New lead" (Inter 600 15px), then "Full renovation · 8 m² · Mid-range", "Paddington · Within 3 months", price range in mono --won, and mono "just now".
  d) 4.0s: an SMS bubble types itself under the card (--card, 1px --line, radius 16px with a 4px bottom-left corner): "Hi Sarah, it's Dan from Your Bathroom Co. Thanks for the quote request. Are you free for a quick call tomorrow at 10?" Label underneath: "Sent automatically via QuoteLeads · 6s after submit".
  e) 5.4s: a thin footer row inside the window fades in, mono: "Enquiry to reply: 6 seconds."
- After the choreography the demo is fully interactive: the visitor can change any input, the price updates, and "Get my exact quote" (with any name they type, defaulting to "You") stacks a new lead card on top with a layout animation. Max 3 cards; the oldest collapses away. Nothing leaves the page.
- Phones (< 640px): the panes become two tabs, "Customer" and "You", with a sliding pill. The choreography switches tabs automatically at step c. Tap targets ≥ 44px.

4) PROOF (quiet, honest)
- Full-width row with 1px --line top and bottom borders, padding 32px 0.
- Three left-aligned stats in a 3-column grid. Big number Inter 600 36px -0.04em tabular-nums, one-line label under it:
  "2020: building websites for trades since", "2–4 weeks from first call to live site", "100% yours: the site, domain and content".
- Numbers count up once on view (1.2s, ease-out). Use only these facts; do not add new numbers.

5) WORK
- H2: "Live sites, not mockups." Label beside it on desktop: "Tap to visit".
- Three rows separated by 1px --line, each a grid of copy 5/12 and preview 7/12:
  (01) Oztech Bathrooms · Bathroom renovations · Sydney → https://oztechbathrooms.com.au
  (02) Stanley's Painting · House painting · Gold Coast → https://www.stanleyspainting.com.au
  (03) QuoteLeads · Lead generation for trades · Australia → https://quoteleads.com.au
- Number in mono, name in H3, trade and city in label style, a "Visit site ↗" text link.
- Preview: a browser-chrome card (--card, radius 16px, 1px --line, 32px top bar with three 8px --line circles) containing the full-page screenshot from /images/work-*-full.webp. On hover (desktop) or when 60% in view (mobile) the screenshot scrolls top to bottom inside the frame over 6s, ease-in-out, and returns on leave. Card hover lift per the motion system.

6) SERVICES (bento, but restrained)
- H2: "One team, from first sketch to first enquiry."
- 12-column grid, 4 cards. Every card: --card, radius 16px, 1px --line, padding 24px, shadow-sm, hover lift. Titles H3, descriptions body. No icons.
  - Wide card (7 cols) "Quote tools": "Cost calculators, colour visualisers and 3D configurators, built on your rates and your jobs." Contains a working roof colour visualiser: /roof-restoration-bd.png or /roof-golden-bd.png tinted on a canvas using /roof-golden-mask.png (red channel = roof sheeting, green = gutters and fascia). Below it, 6 roof colour swatches (24px squares, radius 6px, 1px --line-strong) and 4 gutter swatches; the selected swatch gets a 2px --ink ring. A small "Hold for before" text button shows the original photo while pressed. Under the visualiser, a text link "Give the 3D house a spin ↗" to /house-3d.html.
  - Tall card (5 cols) "Google & Maps": "Show up when your suburb searches for your trade, with a page for every service and area you cover." Contains a coded, plain local-search list: a search field reading "bathroom renovation paddington", then 4 result rows (business name, suburb, a one-line snippet). The top row is "Your Bathroom Co." and is the only one in --ink; the rest are --ink-3 placeholders. No real competitor names, no star ratings.
  - Half card "Websites": "Fast, phone-first sites that show your best work, with quote forms people actually finish." Contains a small coded phone outline (radius 28px, 1px --line-strong) with grey placeholder blocks that assemble into a page on view (layout animation), then a mono "Loaded in 0.9s" label.
  - Half card "Leads & ads": "Need leads too? QuoteLeads runs the ads and follow-up, and plugs straight into your new site." Contains a vertical pipeline of four text chips, "Survey", "Alert", "CRM", "SMS", joined by 1px --ink-3 lines that draw in on view (SVG pathLength 0→1), each with a one-line description beside it.

7) PROCESS (sticky scroll, 3 steps)
- H2 left: "Three steps. No lock-in." Body below it, max-width 440px: "You'll know exactly what you're getting and what it costs before anything is built."
- Desktop: left 5/12 is the list of steps; right 7/12 is a sticky card (top 96px) that changes as you scroll past each step, driven by useScroll + useTransform with crossfades (AnimatePresence, mode "popLayout").
  01 "A quick call": "15 minutes. We look at your site, your Google listing and your local competitors." Card: a coded week calendar with one 15-minute slot being pressed and marked "Booked" with a drawn --won tick.
  02 "A plan and a fixed price": "What will actually make a difference, and exactly what it costs. No pressure to go ahead." Card: a one-page quote document; three line items type in one after another, then a mono total and the label "Fixed price · in writing".
  03 "Live and working": "We build, test and launch it. Then it brings in enquiries while you work." Card: a browser bar whose status chip switches from "Staging" to "Live", followed by a small "New enquiry" notification sliding in with the --won dot.
- Active step: --ink with a 2px --ink left rule and its number in mono. Inactive steps --ink-3.
- Mobile: no sticky behaviour; each step's card sits directly below it.

8) STATEMENT
- One large line, left-aligned, Inter 500, clamp(28px, 3.6vw, 44px), line-height 1.2, letter-spacing -0.03em, max-width 900px:
  "We turn your best jobs into websites that win the next one."
- Words start in --ink-3 and turn --ink one by one as the line scrolls through the viewport (useScroll, scroll-linked, no stagger timers). Reduced motion: all --ink.
- Below: label "Buckley Digital · Since 2020". (No invented testimonial. If a real client quote is supplied later, it replaces this section with the same type treatment and a name and business in label style.)

9) PRICING
- H2: "Fixed price. Yours to keep."
- Two cards side by side, max-width 760px total, left-aligned with the section.
  Website: "From $2,000" (Inter 600 36px, tabular-nums), "Phone-first site that shows your best work, a page for every service and area, quote forms people finish, and the site, domain and content are yours." Button: secondary (1px --line-strong border, --card background) "Book a call".
  Website + quote tool: "Fixed quote after the call", "Everything in Website, plus a cost calculator, colour visualiser or 3D configurator built on your own rates." Button: primary "Book a call". This card has a 1px --ink border instead of --line and a small label "Where most of the work is". It is not scaled, raised or tinted.
- Under the cards, body style: "Need ads and lead follow-up as well? QuoteLeads runs those separately, and only if you want it."
- Feature lists use a 14px check drawn as a 1.5px --ink stroke, no circles. Do not invent any price other than $2,000.

10) FAQ
- 6 questions in an accordion with 1px --line separators. "+" rotates to "×" with the default spring; answer height animates with layout animations. Use these answers as written:
  - "How much does it cost?" → "Websites start from $2,000. If your new site wins you one extra $15,000 job a month, that's $180,000 a year. After a quick call you get a fixed price in writing. If you want ads and lead follow-up as well, QuoteLeads runs those separately, and only if you want it."
  - "How long until I see results?" → "Your site goes live in 2 to 4 weeks. Most clients notice more enquiries within the first month or two, and Google rankings keep building over 3 to 6 months."
  - "Am I locked into a contract?" → "No lock-in contracts. Monthly services can be cancelled with 30 days' notice."
  - "Do I own the website?" → "Yes. The site, domain and content are yours. If you ever leave, you take it with you."
  - "I already have a website. Can you fix it?" → "Sometimes a fix is enough, sometimes a rebuild is cheaper in the long run. We'll tell you honestly on the call."
  - "Where do you work?" → "Brisbane, Sydney, Melbourne and Australia-wide. Everything happens over the phone and online, so it doesn't matter where you're based."

11) FOOTER
- Closing line in H2 style: "Ready for a busier calendar?" with body below: "Book a 15-minute call. We'll look at your website and Google listing and tell you where jobs are slipping through." Primary button "Book a call" beside it on desktop, stacked on mobile.
- Then a 4-column grid in Inter 14px --ink-2: Contact (contact@buckleydigital.com.au, Book a call), Service areas (Brisbane, Sydney, Melbourne, Australia-wide), Site (Work, Services, Process, FAQ), Legal (Privacy policy → /privacy.html, ABN 83 894 208 171).
- Bottom bar: the wordmark left; right, "© 2026 Buckley Digital" in label style and the compact theme switch.

RESPONSIVE
Design and check at 1440, 1024, 768 and 390px, in both light and dark. Hero stacks under 960px. Section vertical padding: 144px desktop, 96px tablet, 72px mobile. No horizontal scroll at any width. Tap targets at least 44px. Most visitors are tradies on a phone between jobs: the 390px layout is the primary one, not an afterthought.

ACCESSIBILITY & QUALITY
- Semantic landmarks, one H1, logical heading order. Keep the existing <title> "Buckley Digital | Websites for home improvement businesses", a meta description and Open Graph tags.
- Every interactive element is keyboard reachable with a visible focus ring: 2px --ink outline, 2px offset, radius matching the element. The demo's slider, segmented controls and chips are real form controls with labels.
- Contrast passes WCAG AA; --ink-3 only for non-essential labels at 13px+. --won on --card and on --bg must pass AA for the prices.
- The lead pane is aria-live="polite" and announces each new lead once, not each typed character of the SMS.
- No layout shift: reserve the QuoteDemo's and work previews' heights; images have width and height; screenshots lazy-load below the fold.
- Lighthouse performance 90+ on mobile. The old hero film (hero.mp4, /frames) is not used on this page; do not load it.

BUILD PROCESS (follow in order)
1. Set up the project, tokens, self-hosted fonts and motion presets. Move the existing static pages and assets into /public. Build Nav and Hero copy only. Check it at 1440px and 390px.
2. Build the QuoteDemo with its choreography, live pricing, lead cards, SMS and mobile tabs. This is the page. Do not move on until it is flawless at every width.
3. Build the remaining sections in order, reusing tokens and motion presets. Do not introduce new colours, radii or shadows.
4. Run the app, take screenshots at 1440px and 390px of every section, and write a list of the 8 weakest things you can see (spacing inconsistencies, alignment errors, anything that looks templated, like a generic agency site or generic AI output). Fix them all. Repeat this review once more.
5. Re-read the BANNED list and remove anything that breaks it, especially any gradient, any invented proof, and any --won used for decoration.
