export default function HomePage() {
  return (
    <main className="min-h-screen bg-[var(--cool-background)] p-8">
      <section className="mx-auto flex min-h-[80vh] max-w-6xl items-center rounded-[2rem] border border-white/60 bg-white/70 p-8 shadow-2xl backdrop-blur-xl">
        <div>
          <p className="mb-4 text-sm font-semibold uppercase tracking-[0.3em] text-[var(--cool-primary)]">Challenge 01</p>
          <h1 className="text-5xl font-black tracking-tight md:text-7xl">CoolCycle</h1>
          <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-600">
            Buy. Service. Resell. Powered by AI &amp; Real Expertise.
          </p>
          <p className="mt-3 text-sm text-slate-500">Project foundation initialized. The game starts here.</p>
        </div>
      </section>
    </main>
  );
}
