import { useScrollAnimation } from "@/hooks/use-scroll-animation";
import { useLang } from "@/i18n/lang";

const FreeTraining = () => {
  const { ref, isVisible } = useScrollAnimation();
  const { t } = useLang();

  return (
    <section 
      ref={ref}
      id="free-training" 
      className="py-16 lg:py-28 px-4 lg:px-16 bg-sunken"
    >
      <div className="max-w-6xl mx-auto">
        <div className={`transition-all duration-700 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
          <span className="eyebrow block mb-4">{"On YouTube"}</span>
          <h2 className="heading-elegant text-3xl lg:text-5xl mb-4">
            {"Free Meta ads course"}
          </h2>
          <p className="body-clean text-lg lg:text-xl text-muted-foreground mb-8 lg:mb-12 max-w-2xl">
            {t(
              "Learn Meta advertising strategies through my comprehensive YouTube playlist. Over 10 lessons covering everything from fundamentals to advanced optimization techniques.",
              "Mans bezmaksas YouTube kurss par Meta reklāmām — vairāk nekā 10 nodarbības no pašiem pamatiem līdz sarežģītākai optimizācijai.",
            )}
          </p>

          <div>
            <div className="rounded-lg border border-border bg-card overflow-hidden grid lg:grid-cols-[1.7fr_1fr]">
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
                <h3 className="heading-elegant text-2xl mb-3">
                  {t("Mastering Meta Ads", "Meta reklāmas no A līdz Z")}
                </h3>
                <p className="body-clean text-base lg:text-lg text-muted-foreground leading-relaxed mb-5">
                  {t(
                    "A complete training series designed to help businesses and marketers master Meta advertising. From campaign setup to scaling strategies, this playlist covers the essential skills needed to generate results with Facebook and Instagram ads.",
                    "Pilns video kurss uzņēmējiem un mārketinga speciālistiem: no pirmās kampaņas izveides līdz budžeta palielināšanai. Viss, kas vajadzīgs, lai Facebook un Instagram reklāmas nestu rezultātu.",
                  )}
                </p>
                <a
                  href="https://www.youtube.com/playlist?list=PLHpAUrghDOai7S1pZVyoOhOn6crOlUc5i"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-primary hover:text-title transition-colors body-clean font-bold text-sm uppercase tracking-wider"
                >
                  {t("View Full Playlist on YouTube", "Skatīties visu kursu YouTube")}
                  <svg 
                    className="w-4 h-4" 
                    fill="none" 
                    stroke="currentColor" 
                    viewBox="0 0 24 24"
                  >
                    <path 
                      strokeLinecap="round" 
                      strokeLinejoin="round" 
                      strokeWidth={2} 
                      d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" 
                    />
                  </svg>
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default FreeTraining;
