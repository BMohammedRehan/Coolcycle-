'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'motion/react';
import {
  BrainCircuit,
  ChevronDown,
  Filter,
  Search,
  ShoppingBag,
  Sparkles,
  X,
  ArrowRight,
} from 'lucide-react';
import { ProductCard } from '@/components/shop/ProductCard';
import { CompareModal } from '@/components/shop/CompareModal';
import { formatINR, products } from '@/lib/data/products';
import { useApp } from '@/lib/context/AppContext';

type SortKey = 'featured' | 'price-low' | 'price-high' | 'rating';

const capacities = ['All', '1.0 Ton', '1.5 Ton', '1.8 Ton', '2.0 Ton'];
const productTypes = ['All', 'Split AC', 'Window AC', 'Portable AC'];
const starOptions = ['All', '5', '4', '3'];

export function ShopExperience() {
  const [query, setQuery] = useState('');
  const [capacity, setCapacity] = useState('All');
  const [type, setType] = useState('All');
  const [stars, setStars] = useState('All');
  const [sort, setSort] = useState<SortKey>('featured');
  const [showFilters, setShowFilters] = useState(false);
  const [compare, setCompare] = useState<string[]>([]);
  const [showCompare, setShowCompare] = useState(false);

  const { addToCart: contextAddToCart, cartCount, cartTotal, addNotification } = useApp();

  const visibleProducts = useMemo(() => {
    const normalized = query.trim().toLowerCase();

    const filtered = products.filter((product) => {
      const searchableText = [
        product.brand,
        product.model,
        product.capacity,
        product.type,
      ]
        .join(' ')
        .toLowerCase();

      const matchesQuery = !normalized || searchableText.includes(normalized);
      const matchesCapacity = capacity === 'All' || product.capacity === capacity;
      const matchesType = type === 'All' || product.type === type;
      const matchesStars = stars === 'All' || product.stars === Number(stars);

      return matchesQuery && matchesCapacity && matchesType && matchesStars;
    });

    return [...filtered].sort((a, b) => {
      if (sort === 'price-low') return a.price - b.price;
      if (sort === 'price-high') return b.price - a.price;
      if (sort === 'rating') return b.rating - a.rating;
      return b.rating * 10 + b.reviews / 100 - (a.rating * 10 + a.reviews / 100);
    });
  }, [capacity, query, sort, stars, type]);

  function handleAddToCart(productId: string) {
    const product = products.find((p) => p.id === productId);
    if (product) {
      contextAddToCart(product, 1);
    }
  }

  function toggleCompare(id: string) {
    setCompare((current) => {
      if (current.includes(id)) {
        return current.filter((item) => item !== id);
      }
      if (current.length >= 3) {
        addNotification({
          title: 'Compare Limit Reached',
          message: 'You can compare up to 3 products at a time.',
          type: 'system',
          link: '#',
        });
        return current;
      }
      return [...current, id];
    });
  }

  function clearFilters() {
    setQuery('');
    setCapacity('All');
    setType('All');
    setStars('All');
    setSort('featured');
  }

  return (
    <div className="shop-page-shell">
      {/* HERO */}
      <section className="shop-hero">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div className="eyebrow">
            <Sparkles size={15} />
            Curated AC Catalog
          </div>

          <h1>
            Find the AC that fits <span>your life.</span>
          </h1>

          <p>
            Curated cooling, transparent specifications, and a smarter path from browsing to buying.
          </p>
        </motion.div>

        <motion.div
          className="shop-hero-actions"
          initial={{ opacity: 0, x: 18 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.1 }}
        >
          <Link className="shop-ai-cta" href="/coolbrain">
            <BrainCircuit size={18} />
            <span>
              <strong>Not sure what to buy?</strong>
              <small>Let CoolBrain match your room.</small>
            </span>
            <ChevronDown size={17} style={{ transform: 'rotate(-90deg)' }} />
          </Link>

          <Link href="/cart" className="shop-cart-button">
            <ShoppingBag size={18} />
            <span>Cart</span>
            <b>{cartCount}</b>
          </Link>
        </motion.div>
      </section>

      {/* SEARCH AND FILTERS */}
      <section className="shop-toolbar glass-card">
        <div className="shop-search-wrap">
          <Search size={18} />
          <input
            type="search"
            placeholder="Search by model, brand, room size..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          {query && (
            <button
              type="button"
              className="shop-clear"
              onClick={() => setQuery('')}
              aria-label="Clear search"
            >
              <X size={16} />
            </button>
          )}
        </div>

        <button
          type="button"
          className="shop-filter-button"
          onClick={() => setShowFilters((open) => !open)}
        >
          <Filter size={16} />
          <span>Filters</span>
          <ChevronDown
            size={16}
            style={{
              transform: showFilters ? 'rotate(180deg)' : 'rotate(0deg)',
              transition: 'transform 0.2s',
            }}
          />
        </button>

        <div className="shop-sort">
          <span>Sort:</span>
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as SortKey)}
          >
            <option value="featured">Featured / Top Rated</option>
            <option value="price-low">Price: Low to High</option>
            <option value="price-high">Price: High to Low</option>
            <option value="rating">Highest Rated</option>
          </select>
        </div>
      </section>

      {/* FILTER DRAWER */}
      <AnimatePresence>
        {showFilters && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="shop-filter-panel glass-card overflow-hidden"
          >
            <div className="shop-filter-group">
              <label>Capacity</label>
              <div className="shop-pills">
                {capacities.map((c) => (
                  <button
                    key={c}
                    type="button"
                    className={capacity === c ? 'active' : ''}
                    onClick={() => setCapacity(c)}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>

            <div className="shop-filter-group">
              <label>Type</label>
              <div className="shop-pills">
                {productTypes.map((t) => (
                  <button
                    key={t}
                    type="button"
                    className={type === t ? 'active' : ''}
                    onClick={() => setType(t)}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>

            <div className="shop-filter-group">
              <label>Energy Rating</label>
              <div className="shop-pills">
                {starOptions.map((s) => (
                  <button
                    key={s}
                    type="button"
                    className={stars === s ? 'active' : ''}
                    onClick={() => setStars(s)}
                  >
                    {s === 'All' ? 'All' : `${s} Star`}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <button
                type="button"
                className="shop-clear hover:text-[var(--cool-primary)]"
                onClick={clearFilters}
              >
                Reset all filters
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* CONTEXT ROW */}
      <div className="shop-context-row">
        <div>
          <strong>{visibleProducts.length}</strong>
          <span>models available</span>
        </div>

        {compare.length > 0 && (
          <div className="shop-chip compare-chip flex items-center">
            <span>{compare.length} selected to compare</span>
            <button
              type="button"
              onClick={() => setShowCompare(true)}
              className="ml-3 text-xs font-bold text-[var(--cool-primary)] hover:underline"
            >
              Compare Now
            </button>
            <button
              type="button"
              onClick={() => setCompare([])}
              className="text-xs ml-3 text-[var(--cool-muted)] hover:underline"
            >
              Clear
            </button>
          </div>
        )}
      </div>

      {/* PRODUCTS GRID */}
      {visibleProducts.length > 0 ? (
        <div className="shop-product-grid">
          <AnimatePresence>
            {visibleProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                selected={compare.includes(product.id)}
                onAdd={() => handleAddToCart(product.id)}
                onToggleCompare={() => toggleCompare(product.id)}
              />
            ))}
          </AnimatePresence>
        </div>
      ) : (
        <div className="shop-empty glass-card">
          <div className="shop-empty-icon">
            <Search size={24} />
          </div>
          <h2>No matching ACs found</h2>
          <p>Try adjusting your search keyword or clearing active filters.</p>
          <button
            type="button"
            className="cool-button cool-button-primary"
            onClick={clearFilters}
          >
            Reset search
          </button>
        </div>
      )}

      {/* BOTTOM FLOATING CART BAR */}
      {cartCount > 0 && (
        <motion.aside
          initial={{ y: 90, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 90, opacity: 0 }}
          transition={{ type: 'spring', stiffness: 280, damping: 24 }}
          className="shop-cart-bar glass-card"
        >
          <div>
            <span>Your cart</span>
            <strong>
              {cartCount} item{cartCount === 1 ? '' : 's'}
            </strong>
          </div>

          <div className="shop-cart-total">
            <strong>{formatINR(cartTotal)}</strong>
            <Link href="/cart" className="cool-button cool-button-secondary">
              View Cart
            </Link>
            <Link href="/checkout" className="cool-button cool-button-primary">
              Checkout <ArrowRight size={15} />
            </Link>
          </div>
        </motion.aside>
      )}

      {/* COOLBRAIN CTA */}
      <section id="coolbrain" className="shop-ai-strip glass-card mt-16">
        <div className="shop-ai-icon">
          <BrainCircuit size={22} />
        </div>

        <div>
          <div className="eyebrow">CoolBrain AI</div>
          <h2>Still deciding? Start with the room, not the model.</h2>
          <p>
            Tell us your room size, sunlight, usage, city, and budget. We’ll calculate the optimal tonnage and match the perfect model.
          </p>
        </div>

        <Link href="/coolbrain" className="cool-button cool-button-secondary">
          Open CoolBrain AI <ArrowRight size={16} />
        </Link>
      </section>

      {/* COMPARE MODAL */}
      {showCompare && (
        <CompareModal
          products={products.filter((p) => compare.includes(p.id))}
          onClose={() => setShowCompare(false)}
          onRemove={(id) => {
            toggleCompare(id);
            if (compare.length <= 1) setShowCompare(false);
          }}
        />
      )}
    </div>
  );
}