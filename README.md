# Joshua Shollenberger — Personal Portfolio

A standalone, multi-page HTML/CSS/JavaScript portfolio. No build tools or dependencies.

## Design reference

Read the [Website Design Standards](WEBSITE_DESIGN_STANDARDS.md) before adding a page or changing shared styles. The guide includes a section template, numbering rules, responsive checks and a release checklist.

## Open locally
Open index.html in a browser, or open this folder in VS Code. For a local web server run:
```sh
python3 -m http.server 8000
```
Then open http://localhost:8000.

## Structure
- index.html — homepage and selected work
- pages/ — About, Experience, Projects, Technical Lab, Journal, Résumé, Services, Contact
- css/global.css — colors, typography, spacing and global rules
- css/navigation.css — shared navigation
- css/components.css — buttons, tags, cards
- css/home.css, terminal.css, projects.css, experience.css, contact.css — specific layouts
- js/navigation.js — responsive menu
- js/terminal.js — animated skills feed (edit the lines array to add skills)
- assets/images/ — add your own screenshots here
- assets/documents/ — add your résumé here

## Before publishing
Confirm your email and GitHub link (carried over from your original portfolio), add employment dates, titles and accomplishments, actual project screenshots, and any remaining profile details. No external publication was performed. The project illustrations are deliberately simple placeholders until actual screenshots are available.

## Page colors
The shared css/themes.css defines coordinated color palettes. Each HTML page selects its theme with the data-theme attribute on its html element. The selected navigation item uses that page accent; hovering another item previews its own accent. The homepage and animated terminal remain green.

## Résumé
The silver-themed pages/resume.html provides a print-friendly public résumé and PDF download. The PDF omits street address and phone number. Update the HTML and PDF together when the résumé changes. Experience includes the supplied employment timeline and education.

LinkedIn profile supplied and linked from Home and Contact.

## Individual case studies
Three project pages are located in pages/projects/. Their overview links are available on Home, Projects and relevant Technical Lab cards. Add genuine project screenshots in the matching assets/images subfolder and replace gallery placeholders when ready. Do not use invented project or demo links.

## Skills directory
The About page uses css/about.css and js/skills.js. Skills are separated into professional experience, project experience, and currently learning; filter controls progressively enhance the page. Credentials are listed from the provided résumé, without invented verification links.

## Interactive terminal
The Home terminal starts in automatic feed mode. Select Interactive CLI to enter safe, fixed portfolio commands, or Live feed to return. The command allowlist and content are in js/terminal.js. The terminal does not run system commands or access any external computer.

## Terminal security
The terminal is a read-only simulation. Only predefined ASCII command names are accepted; unknown input is never echoed, retained in history, inserted into HTML, or transmitted. Outputs are built with textContent and fixed links, never eval, dynamic HTML or shell execution. Limits: 100 input characters, 50 accepted commands in history, 30 output entries. The homepage meta CSP blocks form submission, connections, object embeds and base URL changes. External profile links use noopener/noreferrer.

When deploying over HTTPS, configure and verify these HTTP security headers at your hosting provider (the meta policy alone does not provide all of these protections):
Content-Security-Policy: default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self'; font-src 'self'; object-src 'none'; base-uri 'none'; form-action 'none'; connect-src 'none'; frame-ancestors 'none'
X-Content-Type-Options: nosniff
Referrer-Policy: strict-origin-when-cross-origin

If you add external assets or services in future, review this policy before changing it. No live hosting headers have been verified. Do not paste private data into the terminal.

## Motion and transitions
Shared motion is defined in css/animations.css; js/animations.js optionally applies a brief entrance effect as panels first enter the viewport. All content is visible without JavaScript. Same-origin cross-document view transitions are progressive enhancement; unsupported browsers use ordinary navigation with entrance effects. Reduced-motion preferences and print formatting disable visual motion. The terminal command allowlist and security policy are unchanged.

## Personal branding
The original JS emblem combines a shield, abstract chevrons, a flame and a command prompt. The navigation mark uses the active page accent; the favicon and standalone SVG retain homepage green. This is a personal design and does not reproduce an official USMC or fire-service insignia or imply a specific rank. Assets are in assets/branding; styles in css/branding.css.

## Torque Theory local demo
Copied the supplied five-page class website into demos/torque-theory, excluding Git history, class paperwork and unrelated screenshots. Fixed case-sensitive references in the copied files. Home, Services, About Us, Location and Contact are navigable in the sandboxed frame. The demo is visibly labeled a class project; external Google Maps, external fonts and live contact links are disabled, and the contact form is a static visual preview with no inputs or submission. The iframe uses an empty sandbox without permission for scripts, same-origin, form submission, popups or top navigation. All five standalone demo pages also prohibit scripts using a restrictive meta CSP. Please verify rights to the classroom project's imagery and obtain any required collaborator permission before public publication. Original source folder is unchanged.

Hosting CSP: amend the previously suggested global policy to allow frame-src 'self' on the portfolio case-study page ; the demo pages do not require scripts. A global frame-ancestors 'none' policy must not be applied to the embedded demo; use frame-ancestors 'self' there. Live deployment headers still require verification.
