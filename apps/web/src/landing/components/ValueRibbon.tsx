import { copy } from "../content/copy";

const phrases = copy.ribbon.phrases;

function Sequence({ hidden = false }: { hidden?: boolean }) {
  return (
    <ul className="ribbon-track" aria-hidden={hidden || undefined}>
      {phrases.map((phrase) => (
        <li key={phrase}>
          <span>{phrase}</span>
          <b aria-hidden="true">✿</b>
        </li>
      ))}
    </ul>
  );
}

/**
 * Value ribbon. The sequence is repeated for a seamless marquee (the copy is
 * hidden from assistive technology). Without motion it is a static, wrapped list.
 */
export function ValueRibbon() {
  return (
    <section className="ribbon" aria-label={copy.ribbon.label} tabIndex={0}>
      <div className="ribbon-inner">
        <Sequence />
        <Sequence hidden />
      </div>
    </section>
  );
}
