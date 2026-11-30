import { useRef, type PointerEvent as ReactPointerEvent } from "react";
import { certifications, education, profile, projects } from "../data/portfolio";
import { useReducedMotion } from "../hooks/useReducedMotion";
import { useHeroProgress } from "../hooks/useHeroProgress";
import { MagneticButton } from "../components/MagneticButton";
import { SocialLinks } from "../components/SocialLinks";
import { HeroAvatar } from "../components/HeroAvatar";
import { RoleRotator } from "../components/RoleRotator";
import { KineticText } from "../components/KineticText";
import { CountUp } from "../components/CountUp";
import { HeroScene } from "../three/HeroScene";
import { scrollToSection } from "../utils/scrollToSection";
import {
  ArrowRightIcon,
  CameraIcon,
  CodeIcon,
  DatabaseIcon,
  GlobeIcon,
  SendIcon,
} from "../components/icons";
import "./hero.css";

const internship = education.find((item) => item.degree === "Internship");

const stats = [
  { value: "2nd", label: "Year, B.Tech CSE" },
  { value: String(projects.length).padStart(2, "0"), label: "Flagship build" },
  { value: String(certifications.length).padStart(2, "0"), label: "Certifications" },
  { value: internship ? "06" : "—", label: "Month internship" },
];

export function Hero() {
  const heroRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const heroProgressRef = useHeroProgress(heroRef);

  /**
   * Pointer-driven 3D parallax for the whole hero. The copy drifts on a
   * shallow layer, the stage leans as one pod, and the spotlight follows the
   * cursor across the avatar — so the scene reads as a real volume.
   */
  const handleHeroMove = (event: ReactPointerEvent<HTMLElement>) => {
    if (reduced || event.pointerType === "touch" || !heroRef.current || !stageRef.current) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const px = (event.clientX - rect.left) / rect.width;
    const py = (event.clientY - rect.top) / rect.height;

    heroRef.current.style.setProperty("--hero-px", `${((px - 0.5) * 2).toFixed(3)}`);
    heroRef.current.style.setProperty("--hero-py", `${((py - 0.5) * 2).toFixed(3)}`);

    stageRef.current.style.setProperty("--stage-ry", `${((px - 0.5) * 11).toFixed(2)}deg`);
    stageRef.current.style.setProperty("--stage-rx", `${((0.5 - py) * 9).toFixed(2)}deg`);
    stageRef.current.style.setProperty("--stage-x", `${((px - 0.5) * 30).toFixed(2)}px`);
    stageRef.current.style.setProperty("--stage-y", `${((py - 0.5) * 22).toFixed(2)}px`);
    stageRef.current.style.setProperty("--stage-spot-x", `${(px * 100).toFixed(2)}%`);
    stageRef.current.style.setProperty("--stage-spot-y", `${(py * 100).toFixed(2)}%`);
  };

  const resetHero = () => {
    heroRef.current?.style.setProperty("--hero-px", "0");
    heroRef.current?.style.setProperty("--hero-py", "0");
    if (!stageRef.current) return;
    stageRef.current.style.setProperty("--stage-ry", "0deg");
    stageRef.current.style.setProperty("--stage-rx", "0deg");
    stageRef.current.style.setProperty("--stage-x", "0px");
    stageRef.current.style.setProperty("--stage-y", "0px");
    stageRef.current.style.setProperty("--stage-spot-x", "50%");
    stageRef.current.style.setProperty("--stage-spot-y", "50%");
  };

  return (
    <section
      ref={heroRef}
      className="hero"
      id="home"
      aria-labelledby="hero-title"
      onPointerMove={handleHeroMove}
      onPointerLeave={resetHero}
    >
      <div className="hero__viewport">
        <div className="hero__intro" aria-hidden="true">
          <span className="hero__intro-panel hero__intro-panel--left" />
          <span className="hero__intro-panel hero__intro-panel--right" />

          <div className="hero__intro-content">
            <p className="hero__intro-kicker mono">Portfolio / selected work</p>
            <p className="hero__intro-name mono">{profile.nameUpper}</p>
            <p className="hero__intro-title">
              {profile.brandLines[0]}
              <span>{profile.brandLines[1]}</span>
            </p>
            <span className="hero__intro-rule" />
            <p className="hero__intro-cue mono">scroll to open</p>
          </div>
        </div>

        <span className="hero__threshold-veil" aria-hidden="true" />
        <span className="hero__portal" aria-hidden="true" />

        <div className="hero__threshold-copy" aria-hidden="true">
          <p className="hero__threshold-step mono">02 / threshold</p>
          <p className="hero__threshold-line">{profile.brandLines[0]}</p>
          <p className="hero__threshold-line hero__threshold-line--accent">
            {profile.brandLines[1]}
          </p>
          <span className="hero__threshold-rule" />
        </div>

        <div className="hero__chapters mono" aria-hidden="true">
          <span>01 / opening</span>
          <span>02 / threshold</span>
          <span>03 / arrival</span>
        </div>

        <div className="hero__threshold-rail" aria-hidden="true">
          <span />
        </div>

        <div className="container hero__inner">
          <div className="hero__copy">
            <div className="hero__topline reveal">
              <span className="hero__available">
                <span className="hero__available-dot" aria-hidden="true" />
                Open to internships &amp; collaborations
              </span>
              <span className="hero__loc mono">
                <GlobeIcon width={13} height={13} />
                {profile.location}
              </span>
            </div>

            <p className="hero__name reveal" style={{ ["--reveal-delay" as string]: "60ms" }}>
              <span className="hero__name-text">{profile.nameUpper}</span>
              <span className="hero__name-rule" aria-hidden="true" />
            </p>

            <h1 className="hero__title" id="hero-title">
              <span className="hero__title-line">
                <KineticText text="Building with code." delay={120} step={48} />
              </span>
              <span className="hero__title-line hero__title-line--accent">
                <KineticText
                  text="Capturing with creativity."
                  highlight="creativity."
                  delay={240}
                  step={52}
                />
              </span>
            </h1>

            <p className="hero__role reveal" style={{ ["--reveal-delay" as string]: "300ms" }}>
              <span className="sr-only">{profile.professionalTitle}</span>
              <RoleRotator />
            </p>

            <p className="hero__lead reveal" style={{ ["--reveal-delay" as string]: "360ms" }}>
              {profile.heroLead}
            </p>

            <div className="hero__actions reveal" style={{ ["--reveal-delay" as string]: "440ms" }}>
              <MagneticButton onClick={() => scrollToSection("projects")}>
                Explore My Work
                <ArrowRightIcon width={17} height={17} />
              </MagneticButton>
              <MagneticButton variant="ghost" onClick={() => scrollToSection("contact")}>
                Contact Me
                <SendIcon width={16} height={16} />
              </MagneticButton>
            </div>

            <div className="hero__socials reveal" style={{ ["--reveal-delay" as string]: "520ms" }}>
              <SocialLinks />
            </div>

            <dl className="hero__stats reveal" style={{ ["--reveal-delay" as string]: "620ms" }}>
              {stats.map((stat, index) => (
                <div className="hero__stat" key={stat.label} style={{ ["--i" as string]: index }}>
                  <dt className="hero__stat-value">
                    <CountUp value={stat.value} />
                  </dt>
                  <dd className="hero__stat-label">{stat.label}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="hero__stage reveal" style={{ ["--reveal-delay" as string]: "300ms" }}>
            <div className="hero__stage-inner" ref={stageRef}>
              <HeroScene progressRef={heroProgressRef} />
              <span className="hero__stage-halo" aria-hidden="true" />
              <span className="hero__stage-beam" aria-hidden="true" />
              <span className="hero__platform" aria-hidden="true" />
              <span className="hero__stage-spot" aria-hidden="true" />
              <span className="hero__stage-scan" aria-hidden="true" />

              <div className="hero__orbit hero__orbit--a" aria-hidden="true">
                <span className="hero__stage-ring" />
                <span className="hero__satellite" />
              </div>
              <div className="hero__orbit hero__orbit--b" aria-hidden="true">
                <span className="hero__stage-ring hero__stage-ring--inner" />
                <span className="hero__satellite hero__satellite--alt" />
              </div>

              <HeroAvatar />

              <span className="hero__float hero__float--a" aria-hidden="true">
                <CodeIcon width={14} height={14} />
                Python
              </span>
              <span className="hero__float hero__float--b" aria-hidden="true">
                <DatabaseIcon width={14} height={14} />
                Supabase
              </span>
              <span className="hero__float hero__float--c" aria-hidden="true">
                <CameraIcon width={14} height={14} />
                Photography
              </span>

              <div className="hero__now glass" aria-hidden="true">
                <span className="hero__now-label mono">currently</span>
                <strong>2nd year B.Tech CSE</strong>
                <span>Aditya University</span>
              </div>
            </div>
          </div>
        </div>

        <button
          type="button"
          className="hero__scroll"
          onClick={() => scrollToSection("about")}
          aria-label="Scroll to About section"
        >
          <span className="hero__scroll-mouse" aria-hidden="true" />
          <span className="hero__scroll-text mono">scroll</span>
        </button>
      </div>
    </section>
  );
}
