import { SearchTrigger } from "@/components/search/SubjectSearch";
import { YearCards } from "@/components/home/YearCards";

export default function HomePage() {
  return (
    <div className="container mx-auto max-w-6xl px-4 py-8 sm:py-12">
      <section className="text-center mb-10 sm:mb-16">
        <h1 className="font-display text-3xl font-bold tracking-tight text-foreground sm:text-5xl mb-3 sm:mb-4">
          Your IPU. Simplified.
        </h1>
        <p className="text-base sm:text-lg text-muted-foreground max-w-2xl mx-auto">
          Syllabus, practical files, and previous year questions for Guru Gobind Singh Indraprastha University — all in one place.
        </p>
        <div className="mt-6 sm:mt-8">
          <SearchTrigger variant="bar" />
        </div>
      </section>
      <YearCards />
    </div>
  );
}