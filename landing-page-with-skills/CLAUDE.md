# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

A practice project for building single-file landing pages with the `frontend-design` skill. There is no build system, package manager, linter or test suite. Each page is one self-contained `.html` file that opens straight from disk in a browser.

Current page: `mindful_paws.html`, a landing page for a pet grooming salon. It has a hero, a 3-step price quiz, services, a gallery and a booking form.

## Constraints for pages

- One HTML file with inline `<style>` and `<script>`. No frameworks and no external dependencies. That includes web fonts and CDN links: use system font stacks.
- Before designing or restyling a page, load the `frontend-design` skill.

## Checking a page

There are no tests. To check a page:

- Syntax-check the inline script: extract the `<script>` body to a scratch file and run `node --check` on it.
- Screenshot it with headless Chrome, then look at the image:
  `google-chrome --headless=new --disable-gpu --window-size=1280,2400 --screenshot=<scratch>/shot.png "file://$PWD/mindful_paws.html"`
  Use a taller window, or crop with PIL, to see the lower sections. Use a narrow width such as 390 to check the mobile layout.

## mindful_paws.html structure

- **Design tokens:** CSS custom properties in `:root` (palette, font stacks, type scale). Change colours and type there, not in individual rules.
- **Quiz:** the price data lives in the `SERVICES`, `SIZES` and `PETS` objects at the top of the script. The estimate is base price × size multiplier + pet adjustment, rounded to $5.
  - Steps are `.step` elements switched by `goTo()`, which handles the enter and leave transition classes.
  - The service options are rendered from `SERVICES`, and Puppy First Groom is shown only when the pet is a dog.
- **Quiz to booking:** "Book this visit" pre-fills `#f-service`. The `<option>` text in the booking form must exactly match the `SERVICES[...].name` strings.
- **Booking form:** validated client-side through the `validators` map. Dates must be from tomorrow onward and on Tuesday to Saturday. Submitting only shows an in-page confirmation; nothing is sent to a server.
- **Reduced motion:** both the CSS and the JS (`reduceMotion`) respect `prefers-reduced-motion`. Keep both in sync when adding motion.

## Skills

`.claude/skills/frontend-design` is a symlink to `.agents/skills/frontend-design`. It was installed from `anthropics/skills`, with the version pinned in `skills-lock.json`. The lock file stores a `computedHash` for the installed skill, so local edits to it will probably stop matching that hash.
