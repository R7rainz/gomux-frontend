---
version: 1
slug: "index-html"
primary_target: "index.html"
related_targets: ["docs.html"]
---

# Surface: gomux site landing (index.html), with docs.html in the same world

Scope and mode: landing page, Persuade. The docs page (docs.html) is Read and shares the world, using the familiar docs layout (sidebar contents and one article column).

Audience: developers who live in a terminal on their own machine, many of them tmux users. Job: understand why gomux exists and whether to follow it. Action: watch the repo on GitHub, or build it from source with the copyable command. Proof: the session-persistence mechanism shown working, measured numbers from the briefs, and honest status labels. Constraints: pre-alpha, so every feature carries shipped, in review or planned; no invented users, stars or benchmarks.

Decided without the user: the maintainer delegated every choice, so the roll's assigned direction was built without a decision page.

## Direction contract

THESIS: a kitchen pass. Sessions are order tickets clipped to a steel rail. They stay on the rail while the cook steps away, and the expo reads the whole rail at a glance. This refuses the category default: a dark page with a fake terminal window and neon green text.

OWN-WORLD: brushed stainless ground and rail in cool greys; thermal-paper tickets with serrated tear edges; black impact-printer ink in Departure Mono for ticket print, code and stamps; red ribbon ink (one printer red) only for status modifiers and the single primary action; Archivo, condensed and heavy for headings, normal width for reading text. Dark scheme: the same pass after closing, with the tickets still paper-bright.

STORY: the visitor sees that a session outlives its terminal, understands that gomux is a small layer for their own machine rather than a tmux replacement, sees exactly what works today, and watches the repo or reads the docs.

FIRST VIEWPORT: a steel rail runs across the top and carries the navigation. On the left: a large condensed headline, two lines of plain copy, the red "Watch on GitHub" action and the copyable `go install` command. On the right, three session tickets hang from a second rail; a "Close the terminal" control detaches, the tickets keep counting, and `gomux attach api` brings the screen back. The demo is labeled an illustration of v0.1.

FORM: candidate 5 of 7 (kitchen ticket rail), seed:740e43c3da44ca78. Raises: from the instrument six-pack, each status stamp owns one truth and reads the same everywhere; from HyperCard, every section and ticket can be deep-linked; from the jacquard, every claim traces to its brief or CLAUDE.md section; from the understory, red is reserved for what needs attention.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
