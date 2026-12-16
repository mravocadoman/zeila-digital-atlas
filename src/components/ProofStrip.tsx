import rbsLogo from "@/assets/partners/rbs-logo.webp";
import unalLogo from "@/assets/partners/unal-logo.webp";
import risebaLogo from "@/assets/partners/riseba-logo.webp";
import itcLogo from "@/assets/partners/itc-logo.webp";
import lsuaLogo from "@/assets/partners/lsua-logo.webp";
import unilusLogo from "@/assets/partners/unilus-logo.webp";

const partners = [
  { name: "Riga Business School", logo: rbsLogo },
  { name: "Universidad Nacional de Colombia", logo: unalLogo },
  { name: "RISEBA University", logo: risebaLogo },
  { name: "International Trade Centre", logo: itcLogo },
  { name: "Latvijas Sociālās Uzņēmējdarbības Asociācija", logo: lsuaLogo },
  { name: "University of Lusaka", logo: unilusLogo },
];

/**
 * Logos only, in one still row: the stats sit in the hero's facts row above. Mid-grey source
 * art shown white with `brightness-0 invert`; don't drop the invert.
 */
const ProofStrip = () => (
  <section className="container section">
    <span className="kicker">Taught and trained at</span>
    <ul className="mt-10 grid grid-cols-3 md:grid-cols-6 items-center gap-x-8 gap-y-8">
      {partners.map((p) => (
        <li key={p.name} className="flex justify-center">
          <img
            src={p.logo}
            alt={p.name}
            loading="lazy"
            decoding="async"
            className="h-9 md:h-11 w-auto max-w-full object-contain brightness-0 invert opacity-80"
          />
        </li>
      ))}
    </ul>
  </section>
);

export default ProofStrip;
