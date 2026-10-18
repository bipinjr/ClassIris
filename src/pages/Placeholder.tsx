// ponytail: stand-in for pages built in later phases; each route swaps to its real page when built.
export default function Placeholder({ title, next }: { title: string; next: string }) {
  return (
    <div className="mx-auto max-w-6xl px-4 py-8 md:px-10 md:py-12">
      <h1 className="text-3xl font-semibold [font-stretch:88%]">{title}</h1>
      <p className="mt-3 max-w-prose text-muted-foreground">{next}</p>
    </div>
  )
}
