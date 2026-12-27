import { Link } from "react-router-dom";
import LoopClip from "@/components/LoopClip";
import o1 from "@/assets/drama/o1.webp";
import o2 from "@/assets/drama/o2.webp";
import o4 from "@/assets/drama/o4.webp";

const clips = [
  { n: 1, poster: o1, label: "Walt finds his wife's swimsuit" },
  { n: 4, poster: o4, label: "Carla, the producer, with a coffee" },
  { n: 2, poster: o2, label: "Bev hides behind a car" },
];

/** Homepage: the way into /drama-ads, with three openings of the film playing. */
const DramaBand = () => (
  <section id="drama-ads" className="container section">
    <div className="panel p-6 md:p-10 grid lg:grid-cols-2 items-center gap-10">
      <div>
        <span className="tag">New</span>
        <h2 className="mt-5 text-[28px] md:text-[36px] leading-[1.12]">AI drama ads: your product inside a story people want to finish.</h2>
        <p className="mt-4 text-foreground">
          An old man calls in a TV crew because his wife says she's at water aerobics and he's holding her swimsuit. Two
          minutes later you know exactly what the shop sells. I write, cast and film stories like that with AI, from €490.
        </p>
        <Link to="/drama-ads" className="btn-primary mt-7">See AI drama ads</Link>
      </div>
      <div className="grid grid-cols-3 gap-3">
        {clips.map((c) => (
          <LoopClip key={c.n} src={`/video/drama/opening-${c.n}.mp4`} poster={c.poster} label={c.label} />
        ))}
      </div>
    </div>
  </section>
);

export default DramaBand;
