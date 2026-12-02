# dsh-mastery

A **Skills** button in the DeepSeek Harness composer, just left of the model picker.

Click it and a list opens. Each row is a bundle of agent skills with a switch, and clicking a row
opens it to show the skills inside. Turn a bundle on and its skills become available to the model in
that one conversation. Turn it off and they are gone. Nothing is global, and nothing is copied into
your project.

A skill that is on carries a slow pulsing ring. The number next to its name is how many times the
model actually opened that skill in this chat, so you can tell a skill it used from a skill it
ignored.

![The Skills button in the composer, showing 7 bundles on](docs/composer.png)

That is a real screenshot: the button sits between the permission picker and the effort pill, and
the number is how many bundles are on in that chat.

![The open list: a bundle expanded to its skills, two more collapsed](docs/rail.png)

> The second image is drawn by [`docs/rail.py`](docs/rail.py), not a screenshot. It shows the shape
> of the open list, including the pulsing ring on a skill that is on and the `↑2` on a bundle whose
> clone is two commits behind.

## A switch is an offer, not an order

Turning a bundle on puts its skills in front of the model. It does not make the model read them. The
model sees a skill's name and its one-line description, and only opens the full text when it decides
that skill is relevant.

So a chat can end with a bundle switched on and `never loaded` beside every skill in it. That is the
model passing on them, not a broken switch. The counter exists to keep those two cases apart.

Naming the skill works better than flipping the switch. `run the antislop pass over this` tells the
model what to do. A bundle that is merely on leaves it to guess from a one-line description.

## What you get

| Piece | What it does |
| --- | --- |
| **The list** | One button in the composer. It opens a panel that floats above the chat, so the composer row cannot clip it. |
| **Collapse** | Every bundle starts closed, showing its name, how many skills it holds, and its switch. Click the header to open it, click again to close. Eleven bundles hold 40 skills, so the list stays short until you want detail. |
| **Switch** | Adds or removes a bundle's skills for this conversation. The model sees the change on its next step, not next session. |
| **Aura** | A skill whose bundle is on pulses slowly. If your system asks for reduced motion, it holds a steady glow instead. |
| **Count** | Counts real use. It goes up only when the model actually opens a skill, and it is shown per skill. |
| **`↑N`** | How many commits a bundle's clone is behind its upstream. Hidden when it is level, when the source is not a git clone, or when the check failed. |
| **Memory** | Which bundles are on is saved per chat. Reopen a chat and its switches come back. |

The plugin never copies skills into itself. A bundle is a directory, usually somebody else's
repository clone, and the plugin reads the `SKILL.md` files from there.

## The eleven bundles

Seven are clones of other people's repositories. Four are written here and ship inside the package.

| Bundle | Where it comes from | What is inside |
| --- | --- | --- |
| **3Dviz** | [`viettranx/3dviz-pro-max`](https://github.com/viettranx/3dviz-pro-max) | 3D scenes, explainers and interactive models. |
| **Anti-Slop** | [`miqdadbadjuber/Anti-Slop`](https://github.com/miqdadbadjuber/Anti-Slop) | The core filter plus its code, copy, layout, UI and human-writing variants. |
| **Interface** | [`jakubkrehel/skills`](https://github.com/jakubkrehel/skills) | Interface craft: layout, type, colour, motion, accessibility, components. |
| **Taste** | [`Leonxlnx/taste-skill`](https://github.com/Leonxlnx/taste-skill) | Design taste for front-end work, with a real browser gate. |
| **3D Web** | [`Moh4696/open-3d-skills`](https://github.com/Moh4696/open-3d-skills) | three.js scenes, scroll films, exploded views, render reels, frame capture. |
| **Cinematic** | [`Moh4696/cinematic-skill`](https://github.com/Moh4696/cinematic-skill) | Narrated documentary films rendered with Skia and Python. |
| **Anatomy** | [`wheresryan22/anatomy`](https://github.com/wheresryan22/anatomy) | Isometric SVG figures where the machine is the explanation, with a geometry audit that fails the build. |
| **Assay** | [`skills/assay/`](skills/assay/SKILL.md) | A procedure for work where being wrong costs something. |
| **Maquette** | [`skills/maquette/`](skills/maquette/SKILL.md) | Form before surface: reference plates, silhouette gates, a construction menu, a measurement script. |
| **Art Direction** | [`skills/art-direction/`](skills/art-direction/SKILL.md) | The nine-field brief, three identity landmarks, a blind scorer, a delivery budget. |
| **Material Mastery** | [`skills/material-mastery/`](skills/material-mastery/SKILL.md) | Seven numbers at G5, taken the same way twice, plus the named material failure patterns. |

### The four written here

None of these four is cloned. Each ships in the package, so installing the plugin gives you the
current text and there is no upstream to check.

- **Assay** pulls together three public reasoning-discipline skills
  ([mrtooher/fable-mode](https://github.com/mrtooher/fable-mode),
  [codeclawd/fable-mode](https://github.com/codeclawd/fable-mode),
  [chitinlabs/mythos-skill](https://github.com/chitinlabs/mythos-skill)) into one document: pick how
  much rigor the task deserves, rotate thinking lenses until they stop changing the answer, act in
  steps you can observe, and close with a ledger that separates what you verified from what you did
  not. It says plainly that a checklist shapes procedure and does not add capability.
- **Maquette** covers the form half of a 3D delivery: reference before geometry, silhouette overlap,
  a feature ledger, a part inventory, a read test at delivery size. It carries
  `scripts/imgmeasure.py`, a Pillow-only measuring tool, so a report can quote numbers instead of
  adjectives.
- **Art Direction** covers the brief half: nine fields, three identity landmarks, a delivery budget,
  and a blind scorer who quotes the brief's own list. It also says what to do when nobody wrote a
  brief, which is to say so rather than score a build against nothing.
- **Material Mastery** covers the surface half: seven numbers at G5, each taken the same way twice,
  and the named failure patterns (painted clay, glazed ceramic, grey plastic metal) with the
  measurement that catches each one.

## Install

You need the DeepSeek Harness desktop or web GUI, and Node 22 or newer. The plugin has no
dependencies.

From GitHub, in your harness profile directory:

```bash
dsh plugin --profile desktop add github:santera-pixel/dsh-mastery
```

From a local checkout:

```bash
dsh plugin --profile desktop add link:/absolute/path/to/dsh-mastery
```

`dsh plugin <args>` forwards to pnpm inside the profile directory. If your profile does not pick the
bundle up on its own, add `dsh-mastery` to the `dsh.profile.bundles` array in
`~/.dsh/profiles/<profile>/package.json`. That array is what the loader reads, and
[`cordis.patch.yml`](cordis.patch.yml) is the row it inserts.

The plugin id cannot hot-load. Restart the harness after installing, then reload the GUI tab.

## Point it at your own clones

On first mount the plugin writes `~/.dsh/mastery/config.json`. Only the `root` paths matter, so you
can point them at any clone of a skills repository:

```json
{
  "version": 5,
  "updates": { "autoCheck": true, "autoPull": false, "intervalHours": 6, "timeoutSeconds": 60 },
  "bundles": [
    {
      "id": "antislop",
      "label": "Anti-Slop",
      "title": "Anti-Slop",
      "blurb": "The core filter plus its code, copy, layout, UI and human-writing variants",
      "root": "C:/Users/you/.dsh/mastery/sources/Anti-Slop"
    }
  ]
}
```

A `config.json` from an older release (`"version": 1`, `2`, `3` or `4`) is upgraded once on mount.
Bundles it has never seen are appended, everything you edited stays as it is, and the file is
rewritten at version 5. After that the list is yours, and a bundle you delete stays deleted.

By default the seven clones are expected under `<DSH_HOME>/mastery/sources/`. Setting
`DSH_MASTERY_SOURCES` overrides that base directory for all of them:

```bash
git clone https://github.com/viettranx/3dviz-pro-max            "$DSH_HOME/mastery/sources/3dviz-pro-max"
git clone https://github.com/miqdadbadjuber/Anti-Slop           "$DSH_HOME/mastery/sources/Anti-Slop"
git clone https://github.com/jakubkrehel/skills                 "$DSH_HOME/mastery/sources/jakubkrehel-skills"
git clone https://github.com/Leonxlnx/taste-skill               "$DSH_HOME/mastery/sources/taste-skill"
git clone https://github.com/Moh4696/open-3d-skills             "$DSH_HOME/mastery/sources/open-3d-skills"
git clone https://github.com/Moh4696/cinematic-skill            "$DSH_HOME/mastery/sources/cinematic-skill"
git clone https://github.com/wheresryan22/anatomy               "$DSH_HOME/mastery/sources/anatomy"
```

An existing `config.json` always wins over the defaults, so an install that already points somewhere
else is never moved.

## Do the skills update themselves?

No. The seven clone-backed sources are ordinary git clones on disk. The plugin reads them and never
rewrites them on its own. The four written bundles ship in the package and have no upstream at all.

What it does instead:

- on mount, and every `intervalHours` (6 by default), it runs `git fetch` per bundle. That is network
  only, with no working-tree writes, and the result goes into `~/.dsh/mastery/updates.json` so the
  `↑N` arrows survive a restart;
- `skill_rail` with `action=updates` fetches right now and reports each bundle in words;
- `skill_rail` with `action=update` (optionally `bundle: "antislop"`) runs
  `git pull --ff-only --no-rebase` and re-registers the new text for every live session, so the model
  reads the new version at its next toggle.

Fast-forward only, on purpose. These are somebody else's clones, and a merge commit or a rebase would
rewrite their history. If the branches have diverged the pull fails and tells you which bundle and
why. Nothing is forced.

`autoPull` is off by default because a fast-forward silently changes what the model will read the
next time you flip a switch. Turn it on in `config.json` if you would rather that happened by itself.
`autoCheck` is on by default, because a stale arrow is worse than no arrow.

## Tool and HTTP surface

The `skill_rail` tool, which the model can call, and the `/dsh-mastery` routes, which the list uses,
share one state object.

| Tool call | Route | Effect |
| --- | --- | --- |
| `skill_rail` `{action:"status"}` | `GET /dsh-mastery/state?sessionId=…` | Bundles, their skills, switches, load counts, source status. A stale cache triggers a background check. |
| `skill_rail` `{action:"enable", bundle:"interface"}` | `POST /dsh-mastery/toggle` | Add or remove one bundle for one session. |
| `skill_rail` `{action:"updates"}` | `POST /dsh-mastery/updates/check` | `git fetch` every bundle and save the result. |
| `skill_rail` `{action:"update", bundle?}` | `POST /dsh-mastery/updates/pull` | Fast-forward one bundle or all of them, and re-register live sessions. |
| list | `GET /dsh-mastery/updates` | Cached status, no network. |
| list | `GET /dsh-mastery/health` | Plugin id, store directory, bundle count. |

`status` prints one block per bundle:

```
ON   3Dviz (3dviz): 1 skill (3d-scene-builder) · body loaded 2×
      source: up to date with origin/main @ d077e0e (2026-09-11), 12 edited files locally
off  Anti-Slop (antislop): 6 skills (antislop, antislop-code, …) · never loaded
      source: 4 commits behind origin/main @ 41b85ed (2026-11-10)
ON   Assay (assay): 1 skill (assay) · never loaded
      source: authored in this package, so there is no upstream to check
```

## How it works

1. **Discovery** walks each bundle root, depth 6 and 8 000 files, skipping `node_modules`, `.git`,
   `dist` and the like. It parses the YAML frontmatter and keeps the body in memory.
2. **Activation** finds the live agent for the session, reaches its skill registry, and calls
   `skills.register(...)` with a disposer kept for that session. The shipped `skill` tool reads the
   same registry, which is why a registered skill becomes loadable and shows up in the catalog.
3. **Counting** listens on the harness `tools/result` feed. A `skill` result whose name belongs to an
   enabled bundle bumps that session's counter.
4. **Updates** live in [`lib/git.js`](lib/git.js), the only file that shells out to git, with
   `GIT_TERMINAL_PROMPT=0` so a missing credential can never block a turn.

State lives in `~/.dsh/mastery/`: `config.json`, `state.json`, `updates.json`. An install upgrading
from the plugin's earlier name moves `~/.dsh/skillrail/` into place on first mount. If both
directories exist the old one is left alone and a note is logged.

## Permissions and safety

- Reads any directory you put in `config.json`, and runs `git fetch` and `git pull --ff-only` inside it.
- Never pushes, never force-updates, never deletes, never writes skill bodies.
- Network access is limited to `git fetch`, and only when `autoCheck` is on or you ask for it.
- Bounded: 512 KiB per `SKILL.md`, 256 KiB per body, 8 000 files per walk, 60 s per git call.

## Development

```bash
node selfcheck.mjs      # frontmatter, config upgrade, and every bundle's skill names (skips missing clones)
node tests/updates.mjs  # describeUpdate, settings merge, lib/git.js against a throwaway repo
node tests/http.mjs     # mounts the plugin with a fake context and drives every route
node tests/client.mjs   # the browser half: the list, the aura, the per-skill counts, the settings panel
npm pack --dry-run      # what ships
```

All four suites run in CI on every push, or `npm test` locally. CI also checks that the packed
tarball holds the runtime files and no tests, and that the packed entry point still exports `apply()`.

The gates were tested by running them against a real fixture and editing only where a run exposed a
hole. That record, including the runs that failed and the bug in the measurement script that a re-run
found, is [docs/gate-hardening.md](docs/gate-hardening.md).

## Compatibility

Built against the DeepSeek Harness `desktop` profile, using the Cordis plugin API: `webServer`,
`skills`, `agents`, `tools`, `workingDirectory`. It needs a profile that exposes the Web GUI and the
shipped `skill` tool. MIT licensed.
