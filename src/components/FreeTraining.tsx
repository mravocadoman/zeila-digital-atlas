import { useReveal } from "@/hooks/use-reveal";
import { useLang } from "@/i18n/lang";
import { SectionHeader } from "@/components/system";

const FreeTraining = () => {
  const reveal = useReveal<HTMLElement>();
  const { t } = useLang();

  return (
    <section id="free-training" ref={reveal.ref} className={`container section ${reveal.className}`}>
      <SectionHeader
        kicker="On YouTube"
        title="Free Meta ads course"
        lead={t(
          "Learn Meta advertising strategies through my comprehensive YouTube playlist. Over 10 lessons covering everything from fundamentals to advanced optimization techniques.",
          "Mans bezmaksas YouTube kurss par Meta reklāmām, vairāk nekā 10 nodarbības no pašiem pamatiem līdz sarežģītākai optimizācijai.",
        )}
      />
      <div className="panel overflow-hidden mt-14 grid lg:grid-cols-[1.7fr_1fr]">
        <div className="aspect-video w-full bg-black">
          <iframe
            loading="lazy"
            className="w-full h-full"
            src="https://www.youtube.com/embed/videoseries?list=PLHpAUrghDOai7S1pZVyoOhOn6crOlUc5i"
            title="Mastering Meta Ads - Complete Training Series"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        </div>
        <div className="p-6 lg:p-8 flex flex-col justify-center">
          <h3 className="text-2xl mb-3">{t("Mastering Meta Ads", "Meta reklāmas no A līdz Z")}</h3>
          <p className="text-[15px] leading-relaxed text-foreground mb-5">
            {t(
              "A complete training series designed to help businesses and marketers master Meta advertising. From campaign setup to scaling strategies, this playlist covers the essential skills needed to generate results with Facebook and Instagram ads.",
              "Pilns video kurss uzņēmējiem un mārketinga speciālistiem: no pirmās kampaņas izveides līdz budžeta palielināšanai. Viss, kas vajadzīgs, lai Facebook un Instagram reklāmas nestu rezultātu.",
            )}
          </p>
          <a
            href="https://www.youtube.com/playlist?list=PLHpAUrghDOai7S1pZVyoOhOn6crOlUc5i"
            target="_blank"
            rel="noopener noreferrer"
            className="more"
          >
            → {t("View the full playlist on YouTube", "Skatīties visu kursu YouTube")}
          </a>
        </div>
      </div>
    </section>
  );
};

export default FreeTraining;
