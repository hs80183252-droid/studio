import { UtensilsCrossed } from 'lucide-react';

export function AppHeader() {
  return (
    <header className="border-b sticky top-0 bg-background/80 backdrop-blur-sm z-10">
      <div className="container mx-auto flex items-center gap-4 h-20">
        <UtensilsCrossed className="h-8 w-8 text-primary" />
        <h1 className="text-3xl md:text-4xl font-headline font-bold text-foreground">
          OrderEase
        </h1>
      </div>
    </header>
  );
}
