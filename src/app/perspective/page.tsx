import type { Metadata } from "next";
import Link from "next/link";
import {
  Aperture,
  ArrowRight,
  ArrowUpRight,
  Camera,
  Clock3,
  Gauge,
  Image as ImageIcon,
  Layers,
  Sparkles,
  Sun,
} from "lucide-react";
import LazyCore from "@/components/three/LazyCore";
import AskUdayButton from "@/components/ai/AskUdayButton";
import PerspectiveGallery from "@/components/photography/PerspectiveGallery";
import CameraLab from "@/components/photography/CameraLab";
import { dimensionById, samplePhotos } from "@/config/portfolio";
import { getPublicPhotos } from "@/lib/database/content";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Perspective — How light remembers a moment",
  description:
    "The Perspective dimension of Medapati Uday Sai Reddy: a photography gallery (awaiting original uploads, clearly labelled procedural samples shown), an interactive 3D camera model and an exposure simulator explaining ISO, aperture and shutter speed.",
  alternates: { canonical: "/perspective" },
};

const dim = dimensionById.perspective;

const TRIANGLE = [
  {
    icon: Gauge,
    name: "ISO",
    question: "How sensitive is the sensor?",
    body: "Doubling ISO doubles the brightness of the captured image. Higher ISO also amplifies noise — the trade-off is brightness against cleanliness.",
  },
  {
    icon: Aperture,
    name: "Aperture",
    question: "How wide does the lens open?",
    body: "A smaller f-number is a wider opening that lets in more light and shrinks depth of field. A larger f-number keeps more of the scene in focus.",
  },
  {
    icon: Clock3,
    name: "Shutter speed",
    question: "How long is the sensor exposed?",
    body: "Longer exposures gather more light but blur moving subjects; very short exposures freeze motion and need more light from ISO or aperture.",
  },
] as const;

export default async function PerspectivePage() {
  const photos = await getPublicPhotos();
  const usingSamples = photos.length === 0;

  return (
    <>
      <section className="dim-hero" aria-labelledby="perspective-title">
        <div className="site-container dim-hero-grid">
          <div className="dim-hero-copy">
            <p className="eyebrow">Dimension {dim.number} · Perspective</p>
            <h1 className="dim-hero-title" id="perspective-title">
              How light <br />
              <span className="serif-italic">remembers a moment.</span>
            </h1>
            <p className="dim-hero-lead">
              The visual side of the same curiosity: photography, light and composition. This dimension holds a gallery
              built for original work, an interactive 3D camera and an exposure simulator that uses real EV maths to
              explain ISO, aperture and shutter speed.
            </p>
            <div className="dim-hero-actions">
              <a href="#gallery" className="btn btn-primary">
                <ImageIcon size={15} aria-hidden="true" /> Enter the gallery
              </a>
              <a href="#camera-lab" className="btn btn-ghost">
                <Camera size={15} aria-hidden="true" /> Exposure simulator
              </a>
              <AskUdayButton prompt="Show his photography." className="btn btn-ghost">
                <Sparkles size={15} aria-hidden="true" /> Ask UDAY.AI
              </AskUdayButton>
            </div>
            <dl className="dim-hero-facts">
              <div>
                <dt className="mono-label">Gallery status</dt>
                <dd>{usingSamples ? "Awaiting original uploads · samples labelled" : `${photos.length} original photograph${photos.length === 1 ? "" : "s"} published`}</dd>
              </div>
              <div>
                <dt className="mono-label">Also doing</dt>
                <dd>Video editing · Adobe Premiere Pro</dd>
              </div>
              <div>
                <dt className="mono-label">Camera model</dt>
                <dd>3D · WebGL with a static fallback</dd>
              </div>
            </dl>
          </div>
          <div className="dim-hero-visual">
            <div className="dim-hero-core">
              <LazyCore
                variant="perspective"
                showRings
                showParticles={false}
                interactive
                label="Optical lens — a slowly rotating glass-like torus that evokes a camera lens"
              />
            </div>
            <div className="dim-hero-core-meta">
              <span className="mono-label">Optical lens</span>
              <span className="mono-label">Drag to rotate</span>
            </div>
          </div>
        </div>
      </section>

      <section className="dim-section" id="gallery" aria-labelledby="gallery-title">
        <div className="site-container">
          <div className="dim-section-head" data-reveal>
            <div>
              <p className="eyebrow">01 · The gallery</p>
              <h2 className="dim-title" id="gallery-title">
                A gallery waiting for <span className="serif-italic">the originals.</span>
              </h2>
            </div>
            <p className="dim-section-note">
              Filter by category, open any frame, zoom with Z and step through with the arrow keys. Samples are marked
              on the image, in the caption and in the details panel.
            </p>
          </div>

          <PerspectiveGallery photos={photos} samples={samplePhotos} usingSamples={usingSamples} />

          <div className="gallery-intent" data-reveal>
            <Camera size={16} aria-hidden="true" />
            <p>
              Categories planned for the collection: Nature, Portrait, Street, Architecture, Travel, Cinematic and Black
              and White. When original photographs are uploaded through the private admin dashboard, they replace these
              sample plates automatically — nothing here pretends to be a personal photograph.
            </p>
          </div>
        </div>
      </section>

      <section className="dim-section dim-section-alt" id="camera-lab" aria-labelledby="camera-lab-title">
        <div className="site-container">
          <div className="dim-section-head" data-reveal>
            <div>
              <p className="eyebrow">02 · The exposure simulator</p>
              <h2 className="dim-title" id="camera-lab-title">
                The camera, <span className="serif-italic">taken apart.</span>
              </h2>
            </div>
            <p className="dim-section-note">
              Choose a scene, set ISO, aperture, shutter speed and focal length, and watch the exposure meter, preview
              and depth-of-field readout respond. The exposure triangle is real physics — the preview is a simulation.
            </p>
          </div>

          <CameraLab />

          <div className="exposure-triangle" data-reveal>
            <div className="exposure-triangle-head">
              <p className="eyebrow">Reference · The exposure triangle</p>
              <span className="mono-label">
                <Sun size={12} aria-hidden="true" /> EV = scene brightness
              </span>
            </div>
            <div className="exposure-triangle-grid">
              {TRIANGLE.map((item) => {
                const Icon = item.icon;
                return (
                  <article className="exposure-pillar" key={item.name}>
                    <span className="exposure-pillar-icon" aria-hidden="true">
                      <Icon size={19} strokeWidth={1.5} />
                    </span>
                    <h3>{item.name}</h3>
                    <p className="exposure-pillar-q">{item.question}</p>
                    <p>{item.body}</p>
                  </article>
                );
              })}
            </div>
            <p className="exposure-triangle-note">
              In the simulator each stop doubles or halves the light. Choosing the scene plus an ISO, aperture and
              shutter combination that lands the exposure meter at zero is the same balancing act a photographer does
              before pressing the shutter. The captured preview is drawn on a canvas — it is not a real photograph and
              nothing is uploaded.
            </p>
          </div>
        </div>
      </section>

      <section className="dim-section" aria-labelledby="graphics-link-title">
        <div className="site-container dim-narrow">
          <div className="perspective-graphics-cta" data-reveal>
            <div>
              <p className="eyebrow">From light to pixels</p>
              <h2 className="dim-title" id="graphics-link-title">
                How does a screen <span className="serif-italic">make an image?</span>
              </h2>
              <p>
                The Graphics track in the labs does the same thing a camera pipeline does, in code: trace rays from a
                virtual camera, iterate fractals per pixel and project a rotating cube with perspective.
              </p>
            </div>
            <div className="perspective-graphics-actions">
              <Link href="/labs?tab=graphics" className="btn btn-primary">
                <Layers size={15} aria-hidden="true" /> Open Graphics labs
              </Link>
              <Link href="/labs?tab=graphics#raytracer" className="btn btn-ghost">
                Ray tracer <ArrowUpRight size={15} aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="dim-next">
        <div className="site-container dim-narrow">
          <Link href="/intelligence" className="next-dim-link">
            <span className="next-dim-num">05</span>
            <span className="next-dim-text">
              <strong>Next dimension · Intelligence</strong>
              <small>UDAY.AI, retrieval and the AI laboratories</small>
            </span>
            <ArrowRight size={18} aria-hidden="true" />
          </Link>
          <Link href="/labs?tab=graphics" className="next-dim-link next-dim-secondary">
            <span className="next-dim-num">
              <Layers size={18} aria-hidden="true" />
            </span>
            <span className="next-dim-text">
              <strong>Or open the Graphics labs</strong>
              <small>CPU ray tracing, fractals and rasterization</small>
            </span>
            <ArrowRight size={18} aria-hidden="true" />
          </Link>
        </div>
      </section>
    </>
  );
}
