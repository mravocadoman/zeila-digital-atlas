import { lazy, Suspense, useEffect } from "react";
import { useLocation } from "react-router-dom";

import Navigation from "@/components/Navigation";
import Hero from "@/components/Hero";
import ProofStrip from "@/components/ProofStrip";
import WhoFor from "@/components/WhoFor";
import Engagements from "@/components/Engagements";
import CaseStudies from "@/components/CaseStudies";
import Process from "@/components/Process";
import TeachingEdge from "@/components/TeachingEdge";
import Testimonials from "@/components/Testimonials";
import FreeTraining from "@/components/FreeTraining";
import FAQ from "@/components/FAQ";
import ContactForm from "@/components/ContactForm";
import Footer from "@/components/Footer";
import { usePageMeta } from "@/i18n/lang";

// The build logs load in their own chunk, after the page is up.
const BuildingNow = lazy(() => import("@/components/builds/BuildingNow"));

const Index = () => {
  const { hash } = useLocation();

  usePageMeta(
    "Rihards Zeila | AI Marketing Teams, Riga",
    "Marketing and automation consultant. I set up AI that does the repetitive marketing work, like a morning ad check against real orders, the content pipeline and lead routing, and teach your team to run it. 12 years buying ads, up to $5M a year.",
  );

  // Arriving from /about with /#engagements etc.
  useEffect(() => {
    if (!hash) return;
    const el = document.getElementById(hash.slice(1));
    if (el) requestAnimationFrame(() => el.scrollIntoView({ behavior: "smooth" }));
  }, [hash]);

  return (
    <div className="min-h-screen">
      <Navigation />
      <main>
        <Hero />
        <ProofStrip />
        <WhoFor />
        <Suspense fallback={null}>
          <BuildingNow />
        </Suspense>
        <Engagements />
        <CaseStudies />
        <Process />
        <TeachingEdge />
        <Testimonials />
        <FreeTraining />
        <FAQ />
        <ContactForm />
      </main>
      <Footer />
    </div>
  );
};

export default Index;
