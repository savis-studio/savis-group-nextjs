import { Button } from "@/components/ui";
import { JOURNEY_STEPS, type JourneyBarSpec } from "@/lib/journey-bar";

/** "Your next step": where the visitor is on the Discover to Engage journey, and what to do next. */
export function JourneyBar({ spec }: { spec: JourneyBarSpec }) {
  return (
    <section className="sv-jb" aria-label="Your next step">
      <div className="sv-wrap">
        <ol className="sv-jb__steps">
          {JOURNEY_STEPS.map((s, i) => (
            <li key={s} className={i < spec.stage ? "done" : i === spec.stage ? "on" : undefined} aria-current={i === spec.stage ? "step" : undefined}>
              <i>{i + 1}</i><span>{s}</span>
            </li>
          ))}
        </ol>
        <div className="sv-jb__next">
          <b>Your next step</b>
          <div>{spec.next.map(([label, href], i) => <Button key={href + label} href={href} variant={i === 0 ? "primary" : "ghost"}>{label}</Button>)}</div>
        </div>
      </div>
    </section>
  );
}
