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
          "More than 10 free lessons on YouTube, from the basics to the harder parts of optimizing a campaign.",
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
              "A full video course for business owners and marketers, from setting up your first campaign to raising the budget. Everything you need to make Facebook and Instagram ads bring results.",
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
