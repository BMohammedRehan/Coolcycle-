"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, Repeat } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { useApp } from "@/lib/context/AppContext";
import type { UsedACListing } from "@/lib/data/marketplace";

export default function SellMarketplacePage() {
  const { addMarketplaceListing } = useApp();
  const [submitted, setSubmitted] = useState(false);
  const [listingId, setListingId] = useState("");
  const [brand, setBrand] = useState("");
  const [model, setModel] = useState("");
  const [capacity, setCapacity] = useState<UsedACListing["capacity"]>("1.5 Ton");
  const [condition, setCondition] = useState<UsedACListing["condition"]>("Excellent");
  const [price, setPrice] = useState("");
  const [location, setLocation] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [description, setDescription] = useState("");

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const numericPrice = Number(price);
    if (!brand.trim() || !model.trim() || !location.trim() || !name.trim() || !phone.trim() || numericPrice <= 0) return;

    const listing = addMarketplaceListing({
      brand: brand.trim(),
      model: model.trim(),
      capacity,
      type: "Split AC",
      ageYears: 2,
      condition,
      healthScore: 88,
      price: numericPrice,
      originalPrice: Math.round(numericPrice * 1.55),
      location: location.trim(),
      sellerName: name.trim(),
      sellerPhone: phone.trim(),
      warrantyDays: 30,
      tone: "cyan",
      description: description.trim() || "A well-maintained air conditioner listed for direct sale.",
      refrigerant: "R-32",
      starRating: 4,
      features: ["Recently Serviced", "Remote Included", "Warranty Eligible"],
    });
    setListingId(listing.id);
    setSubmitted(true);
  }

  if (submitted) {
    return (
      <main className="landing-page min-h-screen">
        <Navbar />
        <div className="mx-auto max-w-xl px-5 py-28 text-center">
          <div className="glass-card p-8">
            <CheckCircle2 className="mx-auto text-emerald-500" size={48} />
            <h1 className="mt-4 text-3xl font-black">Listing submitted</h1>
            <p className="mt-3 text-sm text-[var(--cool-muted)]">
              Your used AC is now visible in the marketplace preview.
            </p>
            <div className="mt-6 flex justify-center gap-3">
              <Link href={`/marketplace/${listingId}`} className="cool-button cool-button-primary">View listing</Link>
              <Link href="/marketplace" className="cool-button cool-button-secondary">Browse marketplace</Link>
            </div>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="landing-page min-h-screen">
      <Navbar />
      <div className="relative z-10 mx-auto max-w-3xl px-5 pb-16 pt-8 sm:px-8">
        <Link href="/marketplace" className="mb-5 inline-flex items-center gap-2 text-xs font-bold text-[var(--cool-muted)]">
          <ArrowLeft size={14} /> Back to marketplace
        </Link>
        <div className="glass-card p-6 sm:p-8">
          <div className="eyebrow"><Repeat size={15} /> Sell your used AC</div>
          <h1 className="mt-2 text-3xl font-black">Create a listing</h1>
          <p className="mt-2 text-sm text-[var(--cool-muted)]">Add clear details so buyers can assess the unit quickly.</p>
          <form className="mt-7 grid gap-5 sm:grid-cols-2" onSubmit={submit}>
            <label className="text-xs font-bold">Brand<input required value={brand} onChange={(e) => setBrand(e.target.value)} className="cool-input mt-2" placeholder="Voltas" /></label>
            <label className="text-xs font-bold">Model<input required value={model} onChange={(e) => setModel(e.target.value)} className="cool-input mt-2" placeholder="Vectra 1.5T" /></label>
            <label className="text-xs font-bold">Capacity<select value={capacity} onChange={(e) => setCapacity(e.target.value as UsedACListing["capacity"])} className="cool-input mt-2">{["1.0 Ton","1.5 Ton","1.8 Ton","2.0 Ton"].map((item) => <option key={item}>{item}</option>)}</select></label>
            <label className="text-xs font-bold">Condition<select value={condition} onChange={(e) => setCondition(e.target.value as UsedACListing["condition"])} className="cool-input mt-2">{["Like New","Excellent","Good","Fair"].map((item) => <option key={item}>{item}</option>)}</select></label>
            <label className="text-xs font-bold">Expected price (₹)<input required min="1" type="number" value={price} onChange={(e) => setPrice(e.target.value)} className="cool-input mt-2" /></label>
            <label className="text-xs font-bold">Location<input required value={location} onChange={(e) => setLocation(e.target.value)} className="cool-input mt-2" placeholder="Indiranagar, Bengaluru" /></label>
            <label className="text-xs font-bold">Seller name<input required value={name} onChange={(e) => setName(e.target.value)} className="cool-input mt-2" /></label>
            <label className="text-xs font-bold">Phone<input required value={phone} onChange={(e) => setPhone(e.target.value)} className="cool-input mt-2" placeholder="+91" /></label>
            <label className="text-xs font-bold sm:col-span-2">Description<textarea value={description} onChange={(e) => setDescription(e.target.value)} className="cool-input mt-2 min-h-28" placeholder="Usage, service history, included accessories..." /></label>
            <button type="submit" className="cool-button cool-button-primary sm:col-span-2">Publish listing</button>
          </form>
        </div>
      </div>
      <Footer />
    </main>
  );
}
