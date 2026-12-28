import Link from "next/link";

type LegalSection = {
  title: string;
  paragraphs: string[];
};

type LegalPageProps = {
  eyebrow: string;
  title: string;
  intro: string;
  sections: LegalSection[];
};

export function LegalPage({ eyebrow, title, intro, sections }: LegalPageProps) {
  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-12 text-[#4A2B26] sm:px-6 sm:py-16">
      <p className="text-xs font-bold uppercase tracking-[.2em] text-[#D54F62]">{eyebrow}</p>
      <h1 className="mt-2 font-serif text-4xl font-semibold sm:text-5xl">{title}</h1>
      <p className="mt-5 leading-7 text-[#5E4842]">{intro}</p>
      <div className="mt-8 space-y-7">
        {sections.map((section) => (
          <section key={section.title}>
            <h2 className="font-serif text-2xl font-semibold">{section.title}</h2>
            {section.paragraphs.map((paragraph) => (
              <p key={paragraph} className="mt-2 leading-7 text-[#5E4842]">{paragraph}</p>
            ))}
          </section>
        ))}
      </div>
      <p className="mt-10 border-t border-[#eadbdd] pt-5 text-sm leading-6 text-[#705950]">
        Questions about an order? <Link href="/contact" className="font-semibold text-[#B34353] underline-offset-2 hover:underline">Contact Cake Roven</Link> before placing it.
      </p>
    </main>
  );
}
