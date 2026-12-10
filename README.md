# Joshua Shollenberger — Personal Portfolio

A standalone, multi-page HTML/CSS/JavaScript portfolio. No build tools or dependencies.

## Open locally
Open index.html in a browser, or open this folder in VS Code. For a local web server run:
```sh
python3 -m http.server 8000
```
Then open http://localhost:8000.

## Structure
- index.html — homepage and selected work
- pages/ — About, Experience, Projects, Technical Lab, Contact
- css/global.css — colors, typography, spacing and global rules
- css/navigation.css — shared navigation
- css/components.css — buttons, tags, cards
- css/home.css, terminal.css, projects.css, experience.css, contact.css — specific layouts
- js/navigation.js — responsive menu
- js/terminal.js — animated skills feed (edit the lines array to add skills)
- assets/images/ — add your own screenshots here
- assets/documents/ — add your résumé here

## Before publishing
Confirm your email and GitHub link (carried over from your original portfolio), add employment dates, titles and accomplishments, actual project screenshots, LinkedIn profile and résumé. No external publication was performed. The project illustrations are deliberately simple placeholders until actual screenshots are available.

## Page colors
The shared css/themes.css defines six coordinated color palettes. Each HTML page selects its theme with the data-theme attribute on its html element. The selected navigation item uses that page accent; hovering another item previews its own accent. The homepage and animated terminal remain green.
