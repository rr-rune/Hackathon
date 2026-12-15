/**
 * components/motion/text-reveal.tsx — headline lines rise out of a mask, one after another.
 * OWNER: Front end · Created by Dang (UI overhaul, Dec 15)
 * Pass the headline as an array of lines (or one string). Screen readers get the
 * plain text once; the animated copies are hidden from them.
 */
export function TextReveal({ lines, stagger = 90 }: { lines: string | string[]; stagger?: number }) {
  const list = Array.isArray(lines) ? lines : [lines];
  return (
    <>
      <span className="sr-only">{list.join(" ")}</span>
      <span aria-hidden="true">
        {list.map((line, i) => (
          <span key={i} className="text-reveal-line">
            <span style={{ animationDelay: `${i * stagger}ms` }}>{line}</span>
          </span>
        ))}
      </span>
    </>
  );
}
