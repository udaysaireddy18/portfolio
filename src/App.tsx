import { Navbar } from "./components/Navbar";
import { Footer } from "./components/Footer";
import { Hero } from "./sections/Hero";
import { Marquee } from "./components/Marquee";
import { Projects } from "./sections/Projects";
import { About } from "./sections/About";
import { AILiteracy } from "./sections/AILiteracy";
import { Skills } from "./sections/Skills";
import { Achievements } from "./sections/Achievements";
import { SideProjects } from "./sections/SideProjects";
import { Contact } from "./sections/Contact";
import { useScrollReveal } from "./hooks/useScrollReveal";
import "./styles/tokens.css";
import "./styles/base.css";
import "./styles/animations.css";
import "./styles/effects.css";
import "./styles/app.css";

export default function App() {
  useScrollReveal();
  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <Navbar />
      <main id="main">
        <Hero />
        <Marquee />
        <Projects />
        <AILiteracy />
        <About />
        <Skills />
        <Achievements />
        <SideProjects />
        <Contact />
      </main>
      <Footer />
    </>
  );
}