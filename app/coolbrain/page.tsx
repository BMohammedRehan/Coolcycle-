import React from 'react';
import { BrainCircuit } from 'lucide-react';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { CoolBrainChat } from '@/components/chat/CoolBrainChat';

export default function CoolBrainPage() {
  return (
    <main className="landing-page min-h-screen flex flex-col">
      <Navbar />
      <div className="coolbrain-page-shell">
        <div className="coolbrain-page-heading">
          <div className="eyebrow"><BrainCircuit size={15} /> CoolBrain AI</div>
          <h1>Ask better questions.<br /><span>Stay cooler.</span></h1>
          <p>Your intelligent AC companion for choosing, troubleshooting, and getting more from every degree.</p>
        </div>
        <CoolBrainChat />
      </div>
      <Footer />
    </main>
  );
}
