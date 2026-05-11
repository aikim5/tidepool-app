
# TidePool: Low Tide Tracker & Tidepooling Guide App

### TL;DR

TidePool is a web-first app (with iOS expansion planned) that helps tidepool enthusiasts — from dedicated hobbyists to traveling families — find the best negative tide windows, discover curated tidepool spots near them, identify marine species, and log what they find. It solves the fragmented, multi-tool planning experience that tidepoolers face today by bringing tide data, location discovery, and species guidance into one purpose-built product.

---

## Goals

### Business Goals

1. Reach 5,000 registered users within 6 months of launch, driven by organic search and community word-of-mouth.
2. Achieve a 40% return visit rate, measured by users who open the app within 30 days of a prior session.
3. Build a high-quality, curated database of 50+ tidepool locations across the US West Coast and East Coast as a defensible content moat.
4. Establish email/push notification opt-in as a core growth loop, targeting 30% of registered users subscribing to tide alerts.
5. Lay the architecture for a future community contribution model and iOS app without requiring a full rewrite.

### User Goals

1. Quickly find upcoming negative tide windows for a specific beach or region without visiting multiple websites.
2. Discover new, high-quality tidepool spots when traveling near the coast.
3. Identify unknown marine species encountered during a visit using photos or a built-in field guide.
4. Log and remember species sightings and locations visited over time.
5. Feel confident about when and where to go, with enough practical context (access notes, difficulty, what to expect) to plan a successful trip.

### Non-Goals

1. General tide tracking for surfing, fishing, boating, or other non-tidepooling activities — this app is tidepool-specific.
2. Community social features (reviews, comments, spot submissions) — deferred to Phase 2.
3. Android native app — web and iOS are the priority; Android follows after iOS validation.

---

## User Stories

### Dedicated Tidepool Enthusiast

* As a frequent tidepooler, I want to see upcoming negative tide windows for my local beach so that I can plan my visits weeks in advance.
* As a frequent tidepooler, I want to log the species I've seen at each location so that I can track my observations over time.
* As a frequent tidepooler, I want to receive a notification when a strong negative tide is coming up at my saved locations so that I never miss a great window.
* As a frequent tidepooler, I want to browse a species field guide filtered by region so that I know what to look for before I arrive.

### Traveler / Casual Visitor

* As a traveler near the coast, I want to find the best tidepool spots near my current location so that I can add a tidepool visit to my trip.
* As a traveler, I want to know what tide conditions are expected during my travel dates so that I can decide if tidepooling is worth planning for.
* As a casual visitor, I want to understand how to read a tide chart and what a negative tide means so that I feel prepared for my first tidepool visit.

### Family / Parent

* As a parent, I want to find family-friendly tidepool spots with easy access and parking so that I can safely bring young children.
* As a parent, I want a simple species guide with photos and kid-friendly descriptions so that my children can learn what they're seeing.

### Educator / Researcher

* As a teacher, I want to plan a field trip by finding accessible tidepool locations with educational resources so that my students have a structured experience.
* As a researcher, I want to log detailed species sightings with location and date so that I can maintain accurate field records.

---

## Functional Requirements

* Tide Data & Alerts (Priority: High)
  * Negative Tide Detection: Surface only negative (minus) tide events, filtered from NOAA tide prediction data, linked to specific tidepool locations and their nearest NOAA station.
  * Tide Window Display: Show the tide window as a visual chart with the low tide peak, recommended arrival time (1 hour before low tide), and the ±90-minute optimal window clearly marked.
  * 30-Day Tide Calendar: Allow users to browse upcoming negative tides for any saved or searched location up to 30 days out, with moon phase displayed per date.
  * Tide Notifications: Registered users can opt in to email alerts for upcoming negative tides at saved locations, with configurable lead time (e.g., 1 day or 3 days before).

* Location Discovery (Priority: High)
  * Spot Search & Map: A map-based interface showing curated tidepool locations. Users can search by city, region, or use current location to find nearby spots.
  * Spot Detail Pages: Each location includes name, region, GPS coordinates, difficulty rating (easy / moderate / challenging), access notes (parking, trail length, fees), commonly seen species, best season, MPA/protected area status, and safety notes.
  * Nearby Spots: Surface the closest tidepool locations to a user's current or searched location, with next upcoming negative tide shown inline for each.
  * Starter Database: Launch with 50+ curated US locations across California, Pacific Northwest (Oregon/Washington), and Maine/New England, seeded from NPS, California State Parks, and trusted regional guides.

* Species Field Guide (Priority: High)
  * Browsable Guide: A searchable, photo-based field guide of common intertidal species organized by region and zone (high tide zone, mid tide zone, low tide zone).
  * Species Detail: Each species entry includes common name, scientific name, description, photo, typical habitat, and which tidepool locations it is commonly found at.
  * Species by Location: Each tidepool spot profile links to its commonly observed species, seeded from blog and NPS source data.

* AI-Assisted Species Identification (Priority: Medium)
  * Photo Upload ID: Registered users can upload a photo of an organism and receive a suggested species match with confidence level, powered by an image recognition API (e.g., iNaturalist API or a vision model).
  * Identification to Log: After identification, the user can save the result directly to their sighting log.

* Trip Logging (Priority: Medium)
  * Sighting Log: Registered users can log species sightings with location, date, optional photo, and notes.
  * Visit History: A chronological log of past visits, showing which spots were visited and what was observed.
  * Saved Locations: Users can save/favorite tidepool spots for quick access and to enable tide notifications.

* User Accounts (Priority: Medium)
  * Guest Access: All browse and discovery features (map, spot pages, tide windows, field guide) are accessible without an account.
  * Account Registration: Email-based sign-up required to unlock logging, saved locations, and tide notifications.
  * Profile Page: Displays saved locations, sighting log summary, and notification preferences.

---

## User Experience

### Entry Point & First-Time User Experience

* Users discover TidePool via organic search (e.g., "best tidepooling near me," "low tide schedule Fitzgerald Marine Reserve") or word of mouth.
* The homepage defaults to a location search prompt with a map and a simple value statement: find negative tides and great tidepool spots near you.
* No sign-up required to explore. Users can browse spots, view tide windows, and read the field guide immediately.
* A subtle, non-intrusive prompt encourages sign-up when users try to save a location or log a sighting.
* First-time users see a brief explainer — one screen or tooltip — clarifying what a negative tide is and why it matters for tidepooling, so that newcomers feel immediately oriented.

### Core Experience

* Step 1: The user arrives on the homepage and either allows location access or types in a coastal city or beach name.
  * The map populates with nearby curated tidepool spots.
  * A summary strip shows the next negative tide event at the closest spot.
  * Clean, minimal UI — no clutter. The map is the hero element.

* Step 2: The user taps or clicks a spot on the map to open the Spot Detail page.
  * Spot name, region, difficulty badge, and access summary are shown at the top.
  * A tide chart for that specific location shows the next 7 days, with negative tide windows highlighted.
  * The optimal visit window is labeled: "Arrive by \[time\], best window \[time\] to \[time\]."
  * Commonly seen species are shown as a visual species strip with photos.
  * Access notes include parking, trail length, entry fees, and MPA rules.
  * Safety tips are displayed contextually — sneaker wave risk, wave exposure level, terrain difficulty, and a reminder to check conditions before departing.

* Step 3: The user browses the 30-day tide calendar for that spot.
  * Negative tides are visually distinct (highlighted, color-coded by depth — darker = lower tide).
  * The animated moon phase illustration updates fluidly as the user scrolls through dates, reflecting the actual lunar phase for each day.
  * A subtle inline callout connects moon phase to tide strength: full and new moons produce stronger spring tides; quarter moons produce weaker neap tides.
  * Users can tap any date to see the full day's tide chart.
  * A "Save this spot" button is present; tapping it prompts sign-up if not logged in.

* Step 4: The user opens the Species Field Guide.
  * Default view shows species organized by region (matching the user's searched area).
  * Each species card shows a photo, common name, and zone label.
  * Tapping a card opens the full species detail view.
  * A search bar allows filtering by name or habitat type.

* Step 5 (Registered users): The user logs a sighting.
  * From any spot page or the field guide, a "Log a Sighting" button is accessible.
  * The user selects or confirms the location, date, and species (manual selection or via AI photo ID).
  * Optional: add a photo and notes.
  * The entry is saved to their Visit Log.

* Step 6 (Registered users): The user sets up a tide notification.
  * From a saved spot page, the user taps "Notify me of upcoming negative tides."
  * They choose lead time (1 day or 3 days in advance).
  * They receive an email alert when a qualifying negative tide is forecast.

### Advanced Features & Edge Cases

* If a user searches an area with no curated spots, the app shows the nearest spots outside that area with a note that more locations are coming.
* If NOAA tide data is unavailable for a given station, the app displays a graceful error and falls back to the nearest available station with a note to the user.
* AI photo identification shows a confidence score; if confidence is low, the app suggests browsing the field guide manually rather than logging an uncertain ID.
* For locations inside Marine Protected Areas, the spot page displays MPA rules prominently (no collecting, no disturbing wildlife) with a link to the official MPA page.
* If a user's saved spot has an upcoming extremely strong negative tide (e.g., below -1.5 ft), the notification and spot page flag it as an exceptional window — a rare opportunity worth prioritizing.

### Safety

Safety is a first-class feature in TidePool. Tidepool environments carry real risks — sneaker waves, rapidly rising tides, slippery surfaces, and remote access — and the app's audience includes families and first-time visitors.

* Every spot detail page includes a Safety section with wave exposure rating (calm / moderate / exposed), terrain difficulty, and any known hazards specific to that location.
* A universal safety tip set is shown to first-time users and accessible at any time: arrive 1 hour before low tide and leave before tides rise; never turn your back on the ocean; wear closed-toe shoes with grip; supervise children at all times; check surf reports before visiting exposed coastlines.
* The tide window display includes a tide-rising indicator as the window closes, reminding users to begin heading back.
* Spots with high wave exposure (e.g., Shi Shi Beach, WA; Hazard Reef, CA) are marked with a prominent caution badge on both the map and spot detail page.

### UI/UX Highlights

* Map-first design: the map is the primary navigation surface, not a list.
* Tide charts use clear, readable visualizations with negative tide windows highlighted in a distinct color (teal or ocean blue) distinct from regular low tides.
* Difficulty badges use color and icon (easy = green circle, moderate = yellow triangle, challenging = red diamond) for fast scanning.
* Species photos are large and high-quality — this is a visual product used in the field.
* Mobile-responsive web design is essential from day one; the web app must feel native-quality on a phone screen since users will access it at the beach.
* Text sizing and contrast must meet WCAG AA accessibility standards.
* Offline considerations: key spot data and tide windows for saved locations should be cacheable for low-connectivity environments (beach conditions). Moon phase calculations via suncalc run entirely client-side and require no network connection.

### Delight & Visual Design

TidePool's visual identity is immersive and nature-inspired — designed to feel like a well-crafted field guide brought to life, not a generic data utility.

* Color palette: deep teals, navy blues, sandy neutrals, and soft whites. Negative tide depth indicators shift toward richer, darker ocean tones as tides go lower, making data feel visceral rather than abstract.
* Moon phase animation (signature interaction): The centerpiece of the calendar experience. A beautifully rendered moon illustration sits prominently above the 30-day calendar and transitions fluidly through all 8 lunar phases — new moon, waxing crescent, first quarter, waxing gibbous, full moon, waning gibbous, last quarter, waning crescent — as the user scrolls through dates. The animation is continuous and tactile, not frame-by-frame or abrupt. The terminator line (the boundary between lit and dark portions of the moon) renders accurately using the phase angle from suncalc, correctly reflecting waxing vs. waning orientation. The moon's illumination percentage is displayed as a subtle label beneath the illustration.
* Tide height visualization: The tide chart uses a fluid water animation or gradient fill that rises and falls with the tide curve, giving an intuitive, embodied sense of tide movement rather than a static line graph.
* Spot illustrations: Each tidepool location card features a hero image or illustrated thumbnail — rich coastal photography that conveys the character of the spot (rocky reef, sea arch, sheltered cove) and makes browsing feel like flipping through a travel magazine.
* Species field guide aesthetic: Designed to feel like a digital naturalist's field journal. Rich, full-bleed photography, clean serif or hybrid typography, and generous white space. Species cards have a tactile, card-like quality. The guide should feel like something worth spending time in, not just a reference lookup.
* Micro-interactions: subtle wave animations on loading states, smooth map pin animations on spot discovery, and a gentle pulse on the "next negative tide" countdown to draw attention without being distracting.

---

## Narrative

Maya is a marine biology graduate student who tidepools several times a month. Planning a visit used to mean opening three browser tabs — NOAA for tides, a state parks blog for location details, and iNaturalist for species reference — then manually cross-referencing dates on her calendar. It worked, but it was tedious, and she occasionally missed a great window because she forgot to check.

She finds TidePool through a Google search for upcoming low tides at Fitzgerald Marine Reserve. She opens the spot page, sees a strong negative tide forecasted for Saturday morning at -1.2 ft, and the app tells her to arrive by 8:15 AM for the best window. She saves the spot and opts in to email alerts so she'll be notified three days before the next one.

She scrolls through the 30-day calendar and notices the moon phase illustration shifting from waxing gibbous toward full moon — the app's inline note confirms this will be a spring tide window, stronger than usual. She marks it on her schedule.

On Saturday, she's at the reserve with her phone. She spots an unfamiliar nudibranch and uses the photo ID feature to get a match. She logs it to her sighting record alongside three other species she observed that morning. When she gets home, her visit log has a clean record of the day: location, date, species list, and her notes.

For Maya, TidePool replaced three tools with one. For the traveling family who finds it the week before a beach trip, it's the difference between stumbling onto a rocky beach at high tide and arriving at the perfect moment to see a sea star up close. TidePool turns a scattered, expert-knowledge-required activity into something anyone can plan confidently.

---

## Success Metrics

### User-Centric Metrics

* 30-day return visit rate: target 40% of active users return within 30 days of first visit.
* Notification opt-in rate: target 30% of registered users enabling tide alerts for at least one saved location.
* Saved locations per user: target average of 2+ saved spots per registered user, indicating genuine engagement.
* Species field guide usage: track page views per session; target at least 30% of sessions including a field guide interaction.

### Business Metrics

* Registered users: 5,000 within 6 months of public launch.
* Organic search traffic: 60% of new visitors arriving via organic search, validating the SEO value of spot and species content pages.
* Email list growth: 2,000+ subscribers to tide alert notifications within 6 months, building an owned audience channel.

### Technical Metrics

* Tide data accuracy: NOAA data loaded and displayed within 2 seconds of spot page load.
* Uptime: 99.5% availability target.
* AI photo ID response time: species identification result returned within 5 seconds of photo upload.
* Mobile web performance: Lighthouse performance score of 85+ on mobile.

### Tracking Plan

* `spot_viewed` — user opens a spot detail page (include: spot_id, region, source)
* `tide_calendar_opened` — user browses the 30-day calendar for a spot
* `moon_phase_interaction` — user scrolls the moon phase calendar animation (include: dates_scrolled, phase_range)
* `location_saved` — user saves a tidepool spot to their profile
* `notification_opted_in` — user enables tide alerts for a saved spot
* `field_guide_opened` — user opens the species field guide
* `species_viewed` — user opens a species detail page (include: species_id, region)
* `photo_id_submitted` — user uploads a photo for AI identification
* `photo_id_result_viewed` — user views the AI identification result
* `sighting_logged` — user saves a sighting to their trip log (include: location_id, species_id, has_photo)
* `signup_prompted` — sign-up modal triggered (include: trigger_context: saved_location, log_sighting, notification)
* `signup_completed` — user successfully registers an account
* `session_start` — session begins (include: source, device_type)
* `safety_tips_viewed` — user opens the safety section on a spot page

---

## Technical Considerations

### Technical Needs

* Framework: Next.js (React + TypeScript) — fullstack, handling both the frontend UI and backend API routes in a single codebase. SSR and SSG are used for SEO-critical pages (spot and species pages). Designed for later extraction into a React Native iOS app.
* Database & Auth: Supabase — PostgreSQL database with Supabase Auth for email-based user accounts. Handles user data, sighting logs, saved locations, and notification preferences.
* Deployment: Vercel — paired with Next.js for seamless SSG/SSR deployment and edge caching.
* Tide Data Layer: NOAA Tides & Currents API as primary source (US coastlines). Architecture should allow swapping in Stormglass for international coverage in a future phase. Negative tide detection logic filters predictions below 0.0 ft (sea level).
* Map: Mapbox — chosen for design control and custom styling to match the nature/field-guide visual identity. Used for interactive spot discovery map and geocoding.
* AI Species ID: iNaturalist Computer Vision API — purpose-built for species identification, returns taxon suggestions with confidence scores that map to the app's field guide entries. Response includes species name, confidence score, and a link to the field guide entry.
* Notification System: Email-based tide alerts for v1, triggered by a scheduled job that checks upcoming negative tides against user-saved locations. Email provider TBD (Resend or SendGrid). Push notifications deferred to iOS app phase.
* Moon Phase Engine: Moon phase data powers the animated calendar feature. Phase is calculated client-side using the suncalc JavaScript library (no API call required) for instant, smooth scroll-linked animation. Data returned includes lunar phase name (e.g., Waxing Gibbous), illumination percentage, and phase angle for rendering the correct terminator line on the moon illustration. Skytime API serves as a supplemental server-side enrichment or caching layer if needed.

### Integration Points

* NOAA Tides & Currents API — tide prediction data and station metadata (primary, free)
* Stormglass API — international tide coverage (Phase 2)
* iNaturalist Computer Vision API — photo-based species identification with confidence scores
* iNaturalist API — species data enrichment (taxonomy, descriptions, CC-licensed photos)
* NOAA MPA Inventory / ProtectedSeas — MPA boundary overlays and regulation data
* Mapbox — map rendering, custom styling, and geocoding
* Supabase — PostgreSQL database and Auth (email sign-up, sessions, account management)
* Email delivery service (Resend or SendGrid — TBD) — tide alert notifications
* suncalc (JavaScript library) — client-side moon phase calculation for scroll animation (no API dependency, works offline)
* Skytime API — server-side moon phase calendar data by date range (free, no key required, used as enrichment layer)

### Data Storage & Privacy

* User account data (email, preferences) managed via Supabase Auth with encryption at rest. Supabase handles password hashing and session management.
* Sighting logs and saved locations stored per user, not shared publicly in v1.
* Photos uploaded for AI identification should not be stored permanently without explicit user consent; processed and discarded by default.
* No selling or sharing of user data. Simple, clear privacy policy.
* GDPR-lite compliance: account deletion and data export available on request.

### Scalability & Performance

* Initial user load is small (side project scale); a lightweight cloud deployment (e.g., single server or serverless functions) is appropriate for v1.
* Tide data can be cached aggressively — NOAA predictions are deterministic and change infrequently. Cache spot-level tide data for 24 hours.
* Spot and species content pages are excellent candidates for static site generation or edge caching for SEO performance.
* Design the data model for spot locations and species to support future community contributions (editable fields, attribution, moderation flags) without requiring a schema rewrite.

### SEO Strategy

Organic search is the primary acquisition channel. The content architecture must be built with SEO as a first-class concern from day one.

* Spot pages (e.g., "/spots/fitzgerald-marine-reserve") and species pages (e.g., "/species/giant-green-anemone") should be statically generated or server-side rendered with full metadata — title tags, meta descriptions, Open Graph tags, and structured data (JSON-LD for locations and species).
* Target long-tail search queries: "low tide schedule \[beach name\]," "tidepooling near \[city\]," "what to see at \[spot name\]," and species identification queries like "purple sea urchin California tidepool."
* Each spot page functions as a landing page for that location's search traffic — include tide schedule, species guide, access info, and safety tips on a single crawlable page.
* Build an internal linking structure between spots and species pages to improve domain authority and crawl depth.
* A simple blog or guide section (e.g., "Best Tidepooling in California") can target broader informational queries and funnel traffic to spot pages.

### Potential Challenges

* NOAA station coverage: not every tidepool spot has a nearby NOAA station with hyper-local precision. Document which station is used for each spot and how far it is from the actual location.
* AI species ID accuracy: intertidal species identification is nuanced. Set user expectations clearly with confidence scores and the recommendation to cross-check with the field guide.
* Offline / low connectivity: beaches often have poor cell service. Prioritize caching of saved spot tide windows and consider a simple offline mode for logged-in users. suncalc moon phase calculations run fully client-side with no connectivity required.
* Photo storage costs: if AI ID grows in usage, photo processing costs can scale. Implement usage limits per user in v1 (e.g., 10 identifications per day).
* Moon phase illustration rendering: the animated moon must visually match the correct lunar phase for each date — including the correct lit side (waxing vs. waning). Use the phase angle from suncalc to render the terminator line accurately. This is a subtle but important detail that engaged users will notice.
* Safety liability: the app surfaces safety tips but is not a substitute for real-time conditions monitoring. Include a clear disclaimer that users should check local surf reports and conditions before visiting, and that TidePool is not responsible for on-site safety decisions.

---

## Milestones & Sequencing

### Project Estimate

Medium — 5–7 weeks for a functional v1 web app.

### Team Size & Composition

Small team: 2 people total.

* 1 Product/Design/Frontend
* 1 Backend/Fullstack engineer (or solo fullstack if building alone)

### Suggested Phases

Phase 1 — Core Foundation & Visual Design System (Weeks 1–2)

* Key Deliverables:
  * Design system established: color palette, typography, component library (map pins, tide charts, difficulty badges, spot cards)
  * NOAA tide API integration with negative tide detection logic
  * Curated spot database seeded with 20–30 locations (California focus first)
  * Map-based spot discovery with location search
  * Spot detail pages with tide chart, access info, and safety section
  * Mobile-responsive web UI, no auth required
  * Basic SEO: static generation of spot pages with metadata and structured data
* Dependencies: NOAA API access, Mapbox or Google Maps account

Phase 2 — Species, Content & Delight (Weeks 3–4)

* Key Deliverables:
  * Species field guide with 40–60 common intertidal species, organized by region and zone
  * Species linked to spot profiles ("commonly seen here")
  * Expand spot database to 50+ locations (add Pacific Northwest and East Coast)
  * MPA status overlay and rules display on spot pages
  * Moon phase animation integrated into the 30-day tide calendar (suncalc client-side, Skytime API enrichment)
  * Tide height water animation / gradient fill on tide charts
  * Spot hero images and illustrated thumbnails sourced and integrated
  * SEO expanded: species pages statically generated with metadata; internal linking between spots and species
* Dependencies: Phase 1 complete; species photo rights confirmed (iNaturalist CC-licensed or original photography); suncalc library integrated

Phase 3 — Accounts, Logging & Notifications (Weeks 5–7)

* Key Deliverables:
  * User account system (email sign-up, login, profile)
  * Saved locations and sighting log
  * Email tide alert notifications with configurable lead time
  * AI photo species identification (basic integration)
  * Analytics tracking plan fully implemented
  * Safety disclaimer and first-time user orientation flow
* Dependencies: Phase 2 complete; email delivery service configured (Resend or SendGrid); vision API access secured