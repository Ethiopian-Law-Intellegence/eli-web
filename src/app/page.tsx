"use client";

import React, { useState } from "react";
import { Navbar } from "@/components/Navbar";
import { HeroSection } from "@/components/HeroSection";
import { TrustStrip } from "@/components/TrustStrip";
import { TheShiftSection } from "@/components/TheShiftSection";
import { WhyEliGrid } from "@/components/WhyEliGrid";
import { DeepDives } from "@/components/DeepDives";
import { HowItWorksSection } from "@/components/HowItWorksSection";
import { RoadmapSection } from "@/components/RoadmapSection";
import { MetricsStrip } from "@/components/MetricsStrip";
import { ComparisonSection } from "@/components/ComparisonSection";
import { PracticeAreasSection } from "@/components/PracticeAreasSection";
import { FaqSection } from "@/components/FaqSection";
import { CtaBanner } from "@/components/CtaBanner";
import { Footer } from "@/components/Footer";
import { BetaModal } from "@/components/BetaModal";

export default function Home() {
  const [isBetaModalOpen, setIsBetaModalOpen] = useState(false);

  const openBetaModal = () => setIsBetaModalOpen(true);
  const closeBetaModal = () => setIsBetaModalOpen(false);

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col font-sans">
      <Navbar onOpenBetaModal={openBetaModal} />
      <main>
        <HeroSection onOpenBetaModal={openBetaModal} />
        <TrustStrip />
        <TheShiftSection />
        <WhyEliGrid />
        <DeepDives />
        <HowItWorksSection />
        <RoadmapSection />
        <MetricsStrip />
        <ComparisonSection />
        <PracticeAreasSection />
        <FaqSection />
        <CtaBanner onOpenBetaModal={openBetaModal} />
      </main>
      <Footer />
      <BetaModal isOpen={isBetaModalOpen} onClose={closeBetaModal} />
    </div>
  );
}