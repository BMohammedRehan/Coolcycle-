'use client';

import React from 'react';
import Link from 'next/link';
import { motion } from 'motion/react';
import { Check, Heart, ShoppingBag, Star } from 'lucide-react';
import type { CoolingProduct } from '@/lib/data/products';
import { formatINR } from '@/lib/data/products';

type Props = {
  product: CoolingProduct;
  selected?: boolean;
  onAdd: () => void;
  onToggleCompare: () => void;
};

export function ProductCard({ product, selected = false, onAdd, onToggleCompare }: Props) {
  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.97 }}
      transition={{ duration: 0.28 }}
      className="shop-product-card glass-card group"
      whileHover={{ y: -6 }}
    >
      <Link href={`/shop/${product.id}`} className="block">
        <div className={`shop-product-art shop-art-${product.tone}`}>
          <div className="shop-art-ring" />
          <div className="shop-unit">
            <div className="shop-unit-screen">{product.inverter ? 'IN' : 'AC'}</div>
            <div className="shop-unit-vent" />
          </div>
          <div className="shop-air shop-air-one" />
          <div className="shop-air shop-air-two" />
          <div className="shop-product-badge">{product.badge}</div>
          <button
            type="button"
            className="shop-heart"
            aria-label={`Save ${product.model}`}
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
            }}
          >
            <Heart size={17} />
          </button>
        </div>

        <div className="shop-card-body">
          <div className="shop-card-brand">{product.brand}</div>
          <h3 className="group-hover:text-[var(--cool-primary)] transition-colors">{product.model}</h3>
          <p className="shop-card-description">{product.description}</p>

          <div className="shop-spec-row">
            <span>{product.capacity}</span>
            <span>{product.stars} Star</span>
            <span>{product.inverter ? 'Inverter' : 'Fixed speed'}</span>
          </div>

          <div className="shop-rating">
            <Star size={14} fill="currentColor" />
            <strong>{product.rating}</strong>
            <span>({product.reviews})</span>
          </div>

          <div className="shop-price-row">
            <div>
              <strong>{formatINR(product.price)}</strong>
              <del>{formatINR(product.originalPrice)}</del>
              <span>{product.discount}% off</span>
            </div>
            <span className="shop-warranty">{product.warranty}</span>
          </div>
        </div>
      </Link>

      <div className="px-2 pb-2">
        <div className="shop-card-actions">
          <motion.button
            type="button"
            className="cool-button cool-button-primary shop-add"
            whileTap={{ scale: 0.98 }}
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onAdd();
            }}
          >
            <ShoppingBag size={16} /> Add to cart
          </motion.button>
          <button
            type="button"
            className={`shop-compare ${selected ? 'selected' : ''}`}
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onToggleCompare();
            }}
          >
            {selected ? <Check size={15} /> : null}
            {selected ? 'Compared' : 'Compare'}
          </button>
        </div>
      </div>
    </motion.article>
  );
}
