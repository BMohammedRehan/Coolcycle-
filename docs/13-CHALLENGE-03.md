# Challenge 03 — Landing Experience

## Objective
Build a premium, conversion-oriented CoolCycle homepage that explains the product in seconds and routes users into three primary actions: buy, service, resell.

## UX sequence
1. Establish CoolCycle value proposition.
2. Offer immediate Shop / Service actions.
3. Demonstrate trust and operational proof.
4. Introduce CoolBrain as the differentiation layer.
5. Showcase curated ACs.
6. Route users into services.
7. Explain the used-AC lifecycle.
8. Reinforce trust and finish with one clear CTA.

## Efficiency rules
- Reuse `GlassCard`, `CoolButton`, and shared motion primitives.
- Keep the home page mostly static/SSR-friendly except for interactions requiring client state.
- Use CSS for ambient motion; use Motion only for stateful/interactive transitions.
- Keep product/service data local until the backend challenge.
- Avoid remote image dependencies during the prototype stage.
