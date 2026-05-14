import { Button } from "../components/ui/button";

interface StoreHeroProps {
  onBrowseAccessories: () => Promise<void>;
  onBrowsePopular: () => Promise<void>;
}

export function StoreHero({ onBrowseAccessories, onBrowsePopular }: StoreHeroProps) {
  return (
    <section
      id="new-arrivals"
      role="region"
      aria-labelledby="store-hero-heading"
      className="overflow-hidden rounded-3xl border bg-white p-5 shadow-sm md:p-6"
      data-testid="store-hero"
    >
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="space-y-2">
          <h1 id="store-hero-heading" className="text-2xl font-semibold tracking-tight text-slate-950 md:text-3xl">
            Shop top workspace essentials
          </h1>
          <p className="text-sm text-slate-500">
            Explore keyboards, monitors, audio, accessories, and everyday setup upgrades.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Button onClick={() => void onBrowsePopular()} data-testid="hero-all-products">All products</Button>
          <Button
            variant="outline"
            onClick={() => void onBrowseAccessories()}
            data-testid="hero-accessories"
          >
            Accessories
          </Button>
        </div>
      </div>
    </section>
  );
}
