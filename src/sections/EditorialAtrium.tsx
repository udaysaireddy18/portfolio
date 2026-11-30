import { certifications, profile, projects, skillCategories } from "../data/portfolio";
import { ArrowRightIcon, LayersIcon, MailIcon } from "../components/icons";
import { scrollToSection } from "../utils/scrollToSection";
import "./editorial-atrium.css";

const folders = [
  {
    id: "about",
    title: "About me",
    hint: "The person behind the code",
    glyph: "✳",
    tone: "gold",
    depth: 0.09,
  },
  {
    id: "skills",
    title: "Skill map",
    hint: `${skillCategories.length} real categories`,
    glyph: "⌘",
    tone: "sage",
    depth: 0.13,
  },
  {
    id: "projects",
    title: "Work",
    hint: `${projects.length} featured build`,
    glyph: "◈",
    tone: "lilac",
    depth: 0.11,
  },
  {
    id: "contact",
    title: "Say hello",
    hint: "Ideas, projects, collaboration",
    glyph: "↗",
    tone: "clay",
    depth: 0.15,
  },
];

const process = ["Learn", "Build", "Refine", "Ship"];

/** An editorial collage that bridges the 3D hero and the structured sections. */
export function EditorialAtrium() {
  return (
    <section className="section atrium" id="atrium" aria-labelledby="atrium-heading">
      <div className="atrium__wash" aria-hidden="true" />

      <div className="container container--wide atrium__inner">
        <header className="atrium__head reveal">
          <p className="atrium__hand">A little about the person</p>
          <h2 className="atrium__title" id="atrium-heading">
            Code, data <em>&amp;</em> light.
          </h2>
          <p className="atrium__lead">
            One portfolio, several dimensions: the engineer, the data-curious student, and the
            photographer. This is the index — the details are in the folders below.
          </p>
        </header>

        <div className="atrium__scene">
          <svg className="atrium__path" viewBox="0 0 100 600" preserveAspectRatio="none" aria-hidden="true">
            <path
              d="M62 -10 C62 28 35 38 35 78 C35 118 68 125 68 165 C68 205 37 218 37 258 C37 298 68 310 68 350 C68 390 36 402 36 442 C36 482 64 496 64 536 C64 566 48 584 48 610"
              fill="none"
              stroke="currentColor"
              strokeWidth="26"
              strokeLinecap="round"
            />
          </svg>

          <figure className="atrium__piece atrium__identity" data-parallax="0.05">
            <span className="atrium__clip" aria-hidden="true" />
            <div className="atrium__identity-card">
              <p className="atrium__card-kicker">ID · portfolio</p>
              <div className="atrium__monogram" aria-hidden="true">
                {profile.initials}
              </div>
              <p className="atrium__card-name">
                {profile.nameUpper.split(" ").slice(-3).join(" ")}
              </p>
              <dl>
                <div>
                  <dt>Focus</dt>
                  <dd>Software · Data · Photography</dd>
                </div>
                <div>
                  <dt>Based in</dt>
                  <dd>{profile.location}</dd>
                </div>
                <div>
                  <dt>Now</dt>
                  <dd>{profile.year} B.Tech CSE</dd>
                </div>
              </dl>
              <p className="atrium__card-foot">Aditya University · est. in ideas</p>
            </div>
            <figcaption className="atrium__caption">A portrait in progress</figcaption>
          </figure>

          <figure className="atrium__piece atrium__plate atrium__plate--now" data-parallax="0.08">
            <svg className="atrium__waves" viewBox="0 0 400 600" preserveAspectRatio="none" aria-hidden="true">
              <g fill="none" stroke="currentColor" strokeWidth="1.2">
                <path d="M-10 40 C40 22 80 58 130 40 S220 22 270 42 S360 60 410 38" />
                <path d="M-10 96 C50 80 90 112 150 96 S250 78 300 98 S380 112 410 94" opacity=".7" />
                <path d="M-10 150 C30 136 70 166 120 150 S210 132 260 152 S350 168 410 146" />
                <path d="M-10 210 C40 194 100 226 160 210 S260 192 320 212 S390 222 410 206" opacity=".6" />
                <path d="M-10 268 C30 254 80 284 130 268 S220 250 280 270 S370 284 410 262" />
                <path d="M-10 330 C50 314 100 346 160 330 S250 314 300 332 S380 344 410 326" opacity=".7" />
                <path d="M-10 392 C40 378 90 406 140 392 S230 374 290 394 S370 408 410 388" />
                <path d="M-10 452 C50 438 110 466 170 452 S260 436 320 454 S390 464 410 448" opacity=".6" />
              </g>
            </svg>
            <div className="atrium__plate-text">
              <p className="atrium__plate-title">Currently</p>
              <p className="atrium__plate-words">
                <em>{profile.year} B.Tech CSE</em>
                <em>{profile.university}</em>
                <em>{certifications.length} certifications</em>
              </p>
              <span className="atrium__plate-rule" />
            </div>
          </figure>

          <figure className="atrium__piece atrium__plate atrium__plate--process" data-parallax="0.06">
            <div className="atrium__plate-text">
              <p className="atrium__plate-title" lang="en">Process</p>
              <p className="atrium__plate-words">
                {process.map((step) => (
                  <em key={step}>{step}</em>
                ))}
              </p>
              <span className="atrium__plate-rule" />
            </div>
          </figure>

          <div className="atrium__piece atrium__drawing atrium__drawing--temple" data-parallax="0.04" aria-hidden="true">
            <svg viewBox="0 0 500 260" preserveAspectRatio="xMidYMid meet">
              <g fill="none" stroke="currentColor" strokeWidth="1.1">
                <path d="M70 92 L250 30 L430 92 Z" />
                <path d="M92 86 L250 40 L408 86" opacity=".6" />
                <path d="M62 92 H438 V108 H62 Z M62 116 H438 M62 108 V122 H438 V108" />
                <path d="M84 122 V226 M100 122 V226 M128 122 V226 M144 122 V226 M172 122 V226 M188 122 V226 M216 122 V226 M232 122 V226 M268 122 V226 M284 122 V226 M312 122 V226 M328 122 V226 M356 122 V226 M372 122 V226 M400 122 V226 M416 122 V226" />
                <path d="M52 226 H448 V234 H52 Z M42 234 H458 V242 H42 Z M32 242 H468 V250 H32 Z" />
                <path d="M250 0 V260" strokeDasharray="10 4 2 4" opacity=".5" />
              </g>
              <g fill="none" stroke="currentColor" strokeWidth="1.1" opacity=".65">
                <path d="M32 250 A218 218 0 0 1 250 32" />
                <path d="M468 250 A218 218 0 0 0 250 32" />
              </g>
            </svg>
          </div>

          <div className="atrium__piece atrium__drawing atrium__drawing--plan" data-parallax="0.03" aria-hidden="true">
            <svg viewBox="0 0 600 300" preserveAspectRatio="xMidYMid meet">
              <g fill="none" stroke="currentColor" strokeWidth="5" strokeLinejoin="miter">
                <path d="M80 270 V176 H40 V96 H112 V24 H222 V60 H300 V24 H384 V96 H470 V160 H540 V270" />
                <path d="M150 270 V214 H246 V270 M318 270 V214 H420 V270" />
                <path d="M112 96 H160 M222 60 V120 H300 V60 M384 96 H340 M160 96 V170 H340 V96" />
              </g>
              <g fill="none" stroke="currentColor" strokeWidth="1.2" opacity=".6">
                <path d="M40 136 H160 M340 128 H470 M222 170 V214 M300 170 V214 M470 216 H540" />
                <rect x="196" y="145" width="88" height="34" />
                <path d="M10 286 H590" strokeDasharray="3 4" />
              </g>
            </svg>
          </div>

          <p className="atrium__hand atrium__hand--note" data-parallax="0.1">
            still building, still noticing
          </p>

          <nav className="atrium__folders" aria-label="Portfolio sections">
            {folders.map((folder) => (
              <button
                type="button"
                key={folder.id}
                className={`atrium__folder atrium__folder--${folder.tone}`}
                onClick={() => scrollToSection(folder.id)}
                data-parallax={String(folder.depth)}
              >
                <span className="atrium__folder-papers" aria-hidden="true">
                  {folder.glyph}
                </span>
                <span className="atrium__folder-body">
                  <span className="atrium__folder-title">{folder.title}</span>
                  <span className="atrium__folder-hint">{folder.hint}</span>
                  <ArrowRightIcon width={15} height={15} />
                </span>
              </button>
            ))}
          </nav>

          <div className="atrium__quiet-links" data-parallax="0.04">
            <LayersIcon width={14} height={14} />
            <span>
              {skillCategories.reduce((sum, category) => sum + category.skills.length, 0)} skills ·{" "}
              {projects.length} project · open to collaborations
            </span>
            <MailIcon width={14} height={14} />
          </div>
        </div>
      </div>
    </section>
  );
}
