"use client";

import { Gift, Flame, Trophy } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { useApp } from "@/lib/context/AppContext";

export default function RewardsPage() {
  const { points, tier, streak, badges, coupons, redeemCoupon } = useApp();

  return (
    <main className="landing-page min-h-screen flex flex-col">
      <Navbar />
      <div className="relative z-10 mx-auto w-full max-w-7xl px-5 pb-16 pt-8 sm:px-8">
        <section className="glass-card mb-8 p-7 sm:p-10">
          <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
            <div>
              <div className="eyebrow"><Gift size={15} /> CoolPoints rewards</div>
              <h1 className="mt-2 text-3xl font-black tracking-tight sm:text-5xl">
                {points.toLocaleString("en-IN")} <span className="text-[var(--cool-primary)]">points</span>
              </h1>
              <p className="mt-2 text-sm text-[var(--cool-muted)]">{tier} member</p>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="glass-card p-4 text-center">
                <Flame className="mx-auto text-orange-400" size={22} />
                <strong className="mt-1 block text-xl">{streak}</strong>
                <span className="text-xs text-[var(--cool-muted)]">day streak</span>
              </div>
              <div className="glass-card p-4 text-center">
                <Trophy className="mx-auto text-[var(--cool-primary)]" size={22} />
                <strong className="mt-1 block text-xl">{badges.filter((badge) => badge.unlocked).length}</strong>
                <span className="text-xs text-[var(--cool-muted)]">badges</span>
              </div>
            </div>
          </div>
        </section>

        <section className="mb-10">
          <h2 className="mb-4 text-2xl font-black">Reward coupons</h2>
          <div className="grid gap-4 md:grid-cols-2">
            {coupons.map((coupon) => (
              <article key={coupon.id} className="glass-card flex items-center justify-between gap-4 p-5">
                <div>
                  <div className="font-black">{coupon.code}</div>
                  <div className="mt-1 text-sm text-[var(--cool-primary)]">{coupon.discount}</div>
                  <div className="mt-1 text-xs text-[var(--cool-muted)]">
                    Minimum spend ₹{coupon.minSpend.toLocaleString("en-IN")} · {coupon.pointsCost} points
                  </div>
                </div>
                <button
                  type="button"
                  className="cool-button cool-button-secondary whitespace-nowrap"
                  disabled={coupon.redeemed || points < coupon.pointsCost}
                  onClick={() => redeemCoupon(coupon.id)}
                >
                  {coupon.redeemed ? "Redeemed" : "Redeem"}
                </button>
              </article>
            ))}
          </div>
        </section>

        <section>
          <h2 className="mb-4 text-2xl font-black">Achievements</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {badges.map((badge) => (
              <article
                key={badge.id}
                className={`glass-card p-5 ${badge.unlocked ? "" : "opacity-55"}`}
              >
                <div className="flex items-start gap-3">
                  <span className="text-2xl" aria-hidden="true">{badge.icon}</span>
                  <div>
                    <h3 className="font-black">{badge.title}</h3>
                    <p className="mt-1 text-xs leading-5 text-[var(--cool-muted)]">{badge.description}</p>
                    {badge.unlocked && (
                      <p className="mt-2 text-[11px] font-bold text-[var(--cool-primary)]">
                        Unlocked {badge.unlockedAt}
                      </p>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>
      </div>
      <Footer />
    </main>
  );
}
