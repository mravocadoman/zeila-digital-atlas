import { useReveal } from "@/hooks/use-reveal";
import {
  BookOpen,
  GraduationCap,
  HeartHandshake,
  MessagesSquare,
  Mic,
  MonitorPlay,
  Newspaper,
  PencilRuler,
  Presentation,
  Tv,
  type LucideIcon,
} from "lucide-react";
import { IconTile, Rail, SectionHeader, SubHead } from "@/components/system";

const getCategories = () => [
  {
    id: "teaching" as const,
    title: "University teaching",
    items: [
      {
        type: "university" as const,
        title: "MBA Lecturer",
        organization: "Riga Business School",
        period: "2021 – Jan 2026",
        description: "Created and led a 13-week MBA course in Digital Marketing with a strong emphasis on paid advertising: covered digital marketing strategy and channels, creative considerations, KPIs, and performance evaluation.",
        link: null
      },
      {
        type: "university" as const,
        title: "Guest Lecturer",
        organization: "University of Lusaka",
        period: "May 2024",
        description: "Taught digital marketing to Zambian students as a guest, through the Riga Business School Erasmus+ programme for educators.",
        link: "https://www.facebook.com/permalink.php?story_fbid=pfbid0sbHi7MSF7Du61X8KCUM2qDwNdsBCd2dGGhQFa7fCBkpREh9Cz75VCHzvHZvPVEaUl&id=100000487541249"
      },
      {
        type: "university" as const,
        title: "BBA Lecturer",
        organization: "RISEBA University",
        period: "2023 – 2024",
        description: "Developed, recorded, and graded lectures on social media management, content strategy, landing pages, and Meta advertising for RISEBA Bachelor's students.",
        link: null
      }
    ]
  },
  {
    id: "courses" as const,
    title: "Courses and workshops",
    items: [
      {
        type: "course" as const,
        title: "Course Leader & Workshop Facilitator",
        organization: "LIFT Program (EU-Funded)",
        period: "Nov 2024 – Jun 2026",
        description: "Led monthly workshops on Meta ads and automation for Latvian SMEs; developed Meta Advertising Basics one-day intensives.",
        link: null
      },
      {
        type: "course" as const,
        title: "Executive Education Course",
        organization: "Riga Business School",
        period: "Nov 2024",
        description: "Digital Marketing Growth Strategies for SMEs: a practical course for small and medium-sized enterprises.",
        link: "https://www.facebook.com/RigaBusinessSchool/posts/pfbid0XEj9zWkXS18GTgPWW6rKHhkLT1BXdgzwb1TiNLtH4gEeBi1u37HtXTLZnwkBzGuSl"
      },
      {
        type: "workshop" as const,
        title: "Digital Campaign Workshop Leader",
        organization: "Vidusdaugavas NVO centrs",
        period: "Apr 2023",
        description: "Hands-on training for NGOs on creating effective digital campaigns, combining theory with practical group exercises.",
        link: "https://www.vidusdaugavasnvo.lv/lv/jaunumi/projekti/turpinas-vidusdaugavas-nvo-centra-realizetais-projekts-vidusdaugavas-nvo-centrs-digitalo-speju-attistisana-/"
      },
      {
        type: "lecture" as const,
        title: "Youth Lecturer",
        organization: "Medijpratējs / Digitālā Akadēmija",
        period: "2022",
        description: "Delivered lectures on NGO work, digital tools, and digital marketing.",
        link: "https://www.facebook.com/medijpratejs/posts/pfbid02aYPbLyQqHhkDPfdqtqejx5jAdAF7GVe5QZhwY3caXEpBLvzbFSkKBkKnpdPzQtZTl"
      },
      {
        type: "workshop" as const,
        title: "Workshop Facilitator",
        organization: "Latvijas Digitālo ekspertu biedrība",
        period: "2019 – 2020",
        description: "Developed entry-to-mid-level Facebook advertising course framework; conducted Facebook advertising workshops in Riga.",
        link: "https://www.lde.lv/lektors/rihards/"
      },
      {
        type: "workshop" as const,
        title: "Workshop Facilitator",
        organization: "International Trade Centre (ITC)",
        period: "Jan – Mar 2019",
        description: "Implemented digital marketing programs in Kenya, Palestine, Gambia, and Jordan. Trained 100+ students and delivered fintech solutions for international SMEs.",
        link: "https://www.facebook.com/permalink.php?story_fbid=pfbid0xVEbQHkGsJcLBf4PiN32sP6hyzVFxGo5xZou81eQVJmYdjRKbNq45CTivWirz67nl&id=100000487541249"
      }
    ]
  },
  {
    id: "appearances" as const,
    title: "Guest appearances",
    items: [
      {
        type: "interview" as const,
        title: "Interview Feature",
        organization: "LAKUGA",
        period: "Dec 2024",
        description: "In-depth interview about world travel experiences, career journey, and digital marketing trends.",
        link: "https://www.lakuga.lv/2024/12/05/digitalais-pasauls-i-celuosona-kai-dzeivis-veids-saruna-ar-rihardu-zeilu/"
      },
      {
        type: "webinar" as const,
        title: "Webinar Speaker",
        organization: "Latvia IT Cluster / European Digital Innovation Centre",
        period: "Oct 2024",
        description: "AI in Digital Marketing: a LIFT programme webinar on using artificial intelligence for business growth.",
        link: "https://www.facebook.com/events/551552717574429/"
      },
      {
        type: "podcast" as const,
        title: "Podcast Guest",
        organization: "BSMS Podcast",
        period: "Oct 2024",
        description: "Episode on digital nomadism, having traveled to 40+ countries as founder of Mārketinga Skola.",
        link: "https://www.facebook.com/BSMSLatvia/posts/pfbid0jMPHXF5NihWx2QE8quEzC3FcC7iXmV6xFkxGzU8xFc4f5CZ7NUS69Y9ztUQUAdZPl"
      },
      {
        type: "podcast" as const,
        title: "Podcast Guest",
        organization: "The Career Sensei",
        period: "May 2024",
        description: "Exploring a Career in Digital Marketing: social media advertising, strategy, and the trends reshaping the industry.",
        link: "https://www.youtube.com/watch?v=JR9IiTZel9k"
      },
      {
        type: "panel" as const,
        title: "Panel Speaker",
        organization: "Printful & Draugiem Group",
        period: "Aug 2023",
        description: "Panel discussion on business-academia collaboration and entrepreneurship education.",
        link: "https://www.facebook.com/events/1380105802543065/"
      },
      {
        type: "tv" as const,
        title: "TV/Radio Guest",
        organization: "Žik! Raidījums",
        period: "Oct 2022",
        description: "Episode about influencers, bloggers, and youth entrepreneurship.",
        link: "https://www.facebook.com/watch/?v=810501230240311"
      },
      {
        type: "interview" as const,
        title: "Interview Feature",
        organization: "Delfi",
        period: "Oct 2022",
        description: "Featured interview on digital nomad lifestyle and working remotely from Thailand.",
        link: "https://www.delfi.lv/pieredzi-erasmus-plus/erasmus-ka-piedzivojums-un-iedvesma-mainit-nodarbosanos-riharda-stasts.d?id=54802938"
      },
      {
        type: "webinar" as const,
        title: "Webinar Host",
        organization: "LSUA",
        period: "Aug 2020",
        description: "Free webinar on effective client acquisition with Facebook paid ads, covering Ads Manager, Facebook Pixel, and targeting strategies.",
        link: "https://www.facebook.com/events/629017494698296/"
      },
      {
        type: "panel" as const,
        title: "Panel Speaker",
        organization: "Marketing Shake 2020 Conference",
        period: "2020",
        description: "Panel on Facebook advertising strategies for low-budget or zero-budget scenarios.",
        link: null
      },
      {
        type: "webinar" as const,
        title: "Webinar Host",
        organization: "DarbaVieta",
        period: "Oct 2019",
        description: "Introduction to Facebook platform capabilities and trends, demonstrating how to find target audiences and create effective campaigns.",
        link: null
      },
      {
        type: "podcast" as const,
        title: "Podcast Guest",
        organization: "#5BREINUMI (YouTube/Podcast)",
        period: "2019",
        description: "Discussed digital marketing, global travel experiences, and professional insights.",
        link: "https://www.youtube.com/watch?v=B6BE6QBBGYo&t=931s"
      }
    ]
  },
  {
    id: "volunteering" as const,
    title: "Volunteering",
    items: [
      {
        type: "volunteer" as const,
        title: "Mentor",
        organization: "Future Heroes",
        period: "2023 – 2024",
        description: "Mentored a team of 5 teenage girls on their entrepreneurial journey over a period of 9 months.",
        link: "https://www.facebook.com/FutureHeroesLatvia/posts/pfbid0gTCfSNRYscVtBPpjWNttRCfg33L3fWg5GZvXzsk7pxCE2DKj21fHXT1yvsw8gs1ml"
      },
      {
        type: "volunteer" as const,
        title: "Volunteer",
        organization: "Universidad Nacional de Colombia",
        period: "Mar – Jun 2020",
        description: "Supported educational initiatives and community outreach.",
        link: null
      },
      {
        type: "volunteer" as const,
        title: "TEDx Volunteer",
        organization: "TEDx Chiang Mai",
        period: "Feb 2016",
        description: "Contributed to event organization and attendee experience.",
        link: null
      }
    ]
  }
];

type Category = ReturnType<typeof getCategories>[number];
type Item = Category["items"][number];

/* What each entry was, as an icon and a one-word label. */
const kinds: Record<Item["type"], { icon: LucideIcon; label: string }> = {
  university: { icon: GraduationCap, label: "University" },
  course: { icon: BookOpen, label: "Course" },
  workshop: { icon: PencilRuler, label: "Workshop" },
  lecture: { icon: Presentation, label: "Lecture" },
  interview: { icon: Newspaper, label: "Interview" },
  webinar: { icon: MonitorPlay, label: "Webinar" },
  podcast: { icon: Mic, label: "Podcast" },
  panel: { icon: MessagesSquare, label: "Panel" },
  tv: { icon: Tv, label: "TV" },
  volunteer: { icon: HeartHandshake, label: "Volunteer" },
};

const EntryCard = ({ item }: { item: Item }) => {
  const kind = kinds[item.type];
  return (
    <article className="panel p-6 flex flex-col h-full">
      <div className="flex items-center gap-3">
        <IconTile icon={kind.icon} />
        <div className="leading-tight">
          <span className="block text-xs font-semibold uppercase tracking-[0.12em] text-brand-kicker">{kind.label}</span>
          <span className="block text-[13px] text-muted-foreground tabular-nums mt-1">{item.period}</span>
        </div>
      </div>
      <h4 className="text-[17px] leading-snug mt-5">{item.organization}</h4>
      <p className="text-sm text-muted-foreground mt-1">{item.title}</p>
      <p className="text-[14.5px] leading-relaxed text-foreground mt-3 flex-1">{item.description}</p>
      {item.link && (
        <a href={item.link} target="_blank" rel="noopener noreferrer" className="more mt-5 self-start">
          → {item.link.includes("youtube.com") ? "Watch" : "View"}
          <span className="sr-only">: {item.organization} (opens in a new tab)</span>
        </a>
      )}
    </article>
  );
};

const blockIcon: Record<Category["id"], LucideIcon> = {
  teaching: GraduationCap,
  courses: Presentation,
  appearances: Mic,
  volunteering: HeartHandshake,
};

/**
 * Four blocks, four shapes: the three university posts side by side, the long lists (courses, appearances) on
 * the shared Rail, and volunteering as a quiet three-column footnote.
 */
const Block = ({ category }: { category: Category }) => {
  const cards = category.items.map((item) => <EntryCard key={`${item.organization}-${item.title}-${item.period}`} item={item} />);
  return (
    <div className="mt-16 md:mt-20">
      <SubHead icon={blockIcon[category.id]} title={category.title} count={category.items.length} />
      {category.items.length > 3 ? (
        <Rail label={category.title} noun="entry" className="mt-7">
          {cards}
        </Rail>
      ) : category.id === "volunteering" ? (
        <ul className="mt-7 grid md:grid-cols-3 gap-x-7 gap-y-6">
          {category.items.map((item) => (
            <li key={item.organization} className="border-l border-brand-edge pl-5">
              <span className="text-[13px] text-muted-foreground tabular-nums">{item.period}</span>
              <p className="font-semibold text-white mt-1 leading-snug">{item.organization}</p>
              <p className="text-sm text-muted-foreground">{item.title}</p>
              <p className="text-[14.5px] leading-relaxed text-foreground mt-2">{item.description}</p>
              {item.link && (
                <a href={item.link} target="_blank" rel="noopener noreferrer" className="more mt-2">
                  → View<span className="sr-only">: {item.organization} (opens in a new tab)</span>
                </a>
              )}
            </li>
          ))}
        </ul>
      ) : (
        <div className="mt-7 grid md:grid-cols-3 gap-7">{cards}</div>
      )}
    </div>
  );
};

const SpeakingTeaching = () => {
  const reveal = useReveal<HTMLElement>();
  return (
    <section id="speaking" ref={reveal.ref} className={`container section ${reveal.className}`}>
      <SectionHeader
        kicker="On stage and in class"
        title="Speaking and teaching"
        lead="Every lecture, workshop, panel and podcast, with a link wherever there is something to see."
      />
      {getCategories().map((category) => (
        <Block key={category.id} category={category} />
      ))}
    </section>
  );
};

export default SpeakingTeaching;
