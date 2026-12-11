# CoolCycle Design System — CoolGlass Premium

## Purpose
Establish one visual language for the entire CoolCycle product.

## Source Direction
- Premium minimalism
- Glass morphism
- Futuristic cyan/blue accents
- Playful micro-interactions
- Responsive layouts
- Light mode default with dark mode support

## Palette
Light: Primary #00B4D8, Secondary #90E0EF, Accent #FFD166, Background #F8F9FA, Text #023047.
Dark: Primary #00E5FF, Secondary #014F86, Accent #FF6B6B, Background #0A1128.

## Component Rules
- Use `GlassCard` for translucent elevated surfaces.
- Use `CoolButton` for primary/secondary/ghost actions.
- Use `MotionBadge` for status, reward, and system tags.
- Use `FadeIn` for intentional entrance motion.

## Accessibility
- Respect `prefers-reduced-motion`.
- Keep text readable over glass surfaces.
- Preserve keyboard focus styles as components expand.

## Performance
- Prefer transform and opacity for motion.
- Avoid large animated layout properties.
- Keep heavy visual effects localized.
