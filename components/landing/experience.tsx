import { experienceConfig, experienceSectionConfig } from "@/config/experience";
import { cn } from "@/lib/utils";

const enabledExperience = experienceConfig
  .filter((item) => item.enabled !== false)
  .sort((a, b) => a.order - b.order);

export function Experience() {
  if (!enabledExperience.length) {
    return null;
  }

  return (
    <section className="cv-auto no-js-visible border-t border-dashed pt-6">
      <h2 className="section-heading mb-2">{experienceSectionConfig.title}</h2>
      <div>
        {enabledExperience.map((item, index) => (
          <article
            key={item.id}
            className={cn(
              "px-6 py-4",
              index < enabledExperience.length - 1 && "border-b",
            )}
          >
            <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
              <div>
                <h3 className="text-sm font-medium text-foreground">
                  {item.role}
                </h3>
                <p className="text-xs text-muted-foreground">{item.company}</p>
              </div>
              <span className="font-mono text-xs text-muted-foreground">
                {item.period}
              </span>
            </div>
            <p className="mt-2 text-sm text-muted-foreground">{item.summary}</p>
            {item.highlights?.length ? (
              <ul className="mt-2 list-disc space-y-1 pl-4 text-xs text-muted-foreground">
                {item.highlights.map((highlight) => (
                  <li key={highlight}>{highlight}</li>
                ))}
              </ul>
            ) : null}
          </article>
        ))}
      </div>
    </section>
  );
}
