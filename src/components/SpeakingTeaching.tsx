import { useReveal } from "@/hooks/use-reveal";
import { SectionHeader } from "@/components/system";
const getCategories = () => [
  {
    id: "teaching",
    title: "Academic Teaching & Lecturing",
    items: [
      {
        title: "MBA Lecturer",
        organization: "Riga Business School",
        period: "2021 – Jan 2026",
        description: "Created and led a 13-week MBA course in Digital Marketing with a strong emphasis on paid advertising: covered digital marketing strategy and channels, creative considerations, KPIs, and performance evaluation.",
        link: null
      },
      {
        title: "Guest Lecturer",
        organization: "University of Lusaka",
        period: "May 2024",
        description: "International guest role via Riga Business School Erasmus+ educator programme, sharing digital marketing expertise with Zambian students.",
        link: "https://www.facebook.com/permalink.php?story_fbid=pfbid0sbHi7MSF7Du61X8KCUM2qDwNdsBCd2dGGhQFa7fCBkpREh9Cz75VCHzvHZvPVEaUl&id=100000487541249"
      },
      {
        title: "BBA Lecturer",
        organization: "RISEBA University",
        period: "2023 – 2024",
        description: "Developed, recorded, and graded lectures on social media management, content strategy, landing pages, and Meta advertising for RISEBA Bachelor's students.",
        link: null
      }
    ]
  },
  {
    id: "courses",
    title: "Courses & Workshops",
    items: [
      {
        title: "Course Leader & Workshop Facilitator",
        organization: "LIFT Program (EU-Funded)",
        period: "Nov 2024 – Jun 2026",
        description: "Led monthly workshops on Meta ads and automation for Latvian SMEs; developed Meta Advertising Basics one-day intensives.",
        link: null
      },
      {
        title: "Executive Education Course",
        organization: "Riga Business School",
        period: "Nov 2024",
        description: "Digital Marketing Growth Strategies for SMEs: a practical course for small and medium-sized enterprises.",
        link: "https://www.facebook.com/RigaBusinessSchool/posts/pfbid0XEj9zWkXS18GTgPWW6rKHhkLT1BXdgzwb1TiNLtH4gEeBi1u37HtXTLZnwkBzGuSl"
      },
      {
        title: "Digital Campaign Workshop Leader",
        organization: "Vidusdaugavas NVO centrs",
        period: "Apr 2023",
        description: "Hands-on training for NGOs on creating effective digital campaigns, combining theory with practical group exercises.",
        link: "https://www.vidusdaugavasnvo.lv/lv/jaunumi/projekti/turpinas-vidusdaugavas-nvo-centra-realizetais-projekts-vidusdaugavas-nvo-centrs-digitalo-speju-attistisana-/"
      },
      {
        title: "Youth Lecturer",
        organization: "Medijpratējs / Digitālā Akadēmija",
        period: "2022",
        description: "Delivered lectures on NGO work, digital tools, and digital marketing.",
        link: "https://www.facebook.com/medijpratejs/posts/pfbid02aYPbLyQqHhkDPfdqtqejx5jAdAF7GVe5QZhwY3caXEpBLvzbFSkKBkKnpdPzQtZTl"
      },
      {
        title: "Workshop Facilitator",
        organization: "Latvijas Digitālo ekspertu biedrība",
        period: "2019 – 2020",
        description: "Developed entry-to-mid-level Facebook advertising course framework; conducted Facebook advertising workshops in Riga.",
        link: "https://www.lde.lv/lektors/rihards/"
      },
      {
        title: "Workshop Facilitator",
        organization: "International Trade Centre (ITC)",
        period: "Jan – Mar 2019",
        description: "Implemented digital marketing programs in Kenya, Palestine, Gambia, and Jordan. Trained 100+ students and delivered fintech solutions for international SMEs.",
        link: "https://www.facebook.com/permalink.php?story_fbid=pfbid0xVEbQHkGsJcLBf4PiN32sP6hyzVFxGo5xZou81eQVJmYdjRKbNq45CTivWirz67nl&id=100000487541249"
      }
    ]
  },
  {
    id: "appearances",
    title: "Guest Appearances",
    items: [
      {
        title: "Interview Feature",
        organization: "LAKUGA",
        period: "Dec 2024",
        description: "In-depth interview about world travel experiences, career journey, and digital marketing trends.",
        link: "https://www.lakuga.lv/2024/12/05/digitalais-pasauls-i-celuosona-kai-dzeivis-veids-saruna-ar-rihardu-zeilu/"
      },
      {
        title: "Webinar Speaker",
        organization: "Latvia IT Cluster / European Digital Innovation Centre",
        period: "Oct 2024",
        description: "AI in Digital Marketing: a LIFT programme webinar on using artificial intelligence for business growth.",
        link: "https://www.facebook.com/events/551552717574429/"
      },
      {
        title: "Podcast Guest",
        organization: "BSMS Podcast",
        period: "Oct 2024",
        description: "Episode on digital nomadism, having traveled to 40+ countries as founder of Mārketinga Skola.",
        link: "https://www.facebook.com/BSMSLatvia/posts/pfbid0jMPHXF5NihWx2QE8quEzC3FcC7iXmV6xFkxGzU8xFc4f5CZ7NUS69Y9ztUQUAdZPl"
      },
      {
        title: "Podcast Guest",
        organization: "The Career Sensei",
        period: "May 2024",
        description: "Exploring a Career in Digital Marketing: social media advertising, strategy, and the trends reshaping the industry.",
        link: "https://www.youtube.com/watch?v=JR9IiTZel9k"
      },
      {
        title: "Panel Speaker",
        organization: "Printful & Draugiem Group",
        period: "Aug 2023",
        description: "Panel discussion on business-academia collaboration and entrepreneurship education.",
        link: "https://www.facebook.com/events/1380105802543065/"
      },
      {
        title: "TV/Radio Guest",
        organization: "Žik! Raidījums",
        period: "Oct 2022",
        description: "Episode about influencers, bloggers, and youth entrepreneurship.",
        link: "https://www.facebook.com/watch/?v=810501230240311"
      },
      {
        title: "Interview Feature",
        organization: "Delfi",
        period: "Oct 2022",
        description: "Featured interview on digital nomad lifestyle and working remotely from Thailand.",
        link: "https://www.delfi.lv/pieredzi-erasmus-plus/erasmus-ka-piedzivojums-un-iedvesma-mainit-nodarbosanos-riharda-stasts.d?id=54802938"
      },
      {
        title: "Webinar Host",
        organization: "LSUA",
        period: "Aug 2020",
        description: "Free webinar on effective client acquisition with Facebook paid ads, covering Ads Manager, Facebook Pixel, and targeting strategies.",
        link: "https://www.facebook.com/events/629017494698296/"
      },
      {
        title: "Panel Speaker",
        organization: "Marketing Shake 2020 Conference",
        period: "2020",
        description: "Panel on Facebook advertising strategies for low-budget or zero-budget scenarios.",
        link: null
      },
      {
        title: "Webinar Host",
        organization: "DarbaVieta",
        period: "Oct 2019",
        description: "Introduction to Facebook platform capabilities and trends, demonstrating how to find target audiences and create effective campaigns.",
        link: null
      },
      {
        title: "Podcast Guest",
        organization: "#5BREINUMI (YouTube/Podcast)",
        period: "2019",
        description: "Discussed digital marketing, global travel experiences, and professional insights.",
        link: "https://www.youtube.com/watch?v=B6BE6QBBGYo&t=931s"
      }
    ]
  },
  {
    id: "volunteering",
    title: "Volunteering",
    items: [
      {
        title: "Mentor",
        organization: "Future Heroes",
        period: "2023 – 2024",
        description: "Mentored a team of 5 teenage girls on their entrepreneurial journey over a period of 9 months.",
        link: "https://www.facebook.com/FutureHeroesLatvia/posts/pfbid0gTCfSNRYscVtBPpjWNttRCfg33L3fWg5GZvXzsk7pxCE2DKj21fHXT1yvsw8gs1ml"
      },
      {
        title: "Volunteer",
        organization: "Universidad Nacional de Colombia",
        period: "Mar – Jun 2020",
        description: "Supported educational initiatives and community outreach.",
        link: null
      },
      {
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

/* One category: a heading, then its items as hairline rows on the shared three-column grid. */
const CategoryList = ({ category }: { category: Category }) => (
  <div className="mt-14">
    <h3 className="text-xl">
      {category.title} <span className="text-muted-foreground font-normal">({category.items.length})</span>
    </h3>
    <ul className="mt-5 grid sm:grid-cols-2 lg:grid-cols-3 gap-x-7">
      {category.items.map((item) => (
        <li key={`${item.organization}-${item.title}-${item.period}`} className="border-t border-border pt-5 pb-8 flex flex-col">
          <span className="text-[13px] text-muted-foreground tabular-nums">{item.period}</span>
          <p className="font-bold text-white mt-1.5 leading-snug">{item.title}</p>
          <p className="text-sm text-white/90 mb-2">{item.organization}</p>
          <p className="text-[14.5px] leading-relaxed text-foreground flex-1">{item.description}</p>
          {item.link && (
            <a href={item.link} target="_blank" rel="noopener noreferrer" className="more mt-3">
              → View
            </a>
          )}
        </li>
      ))}
    </ul>
  </div>
);

const SpeakingTeaching = () => {
  const reveal = useReveal<HTMLElement>();
  return (
    <section id="speaking" ref={reveal.ref} className={`container section ${reveal.className}`}>
      <SectionHeader
        kicker="On stage and in class"
        title="Speaking and teaching"
        lead="Sharing digital marketing expertise through lectures, workshops, and mentorship across universities, programs, and media platforms."
      />
      {getCategories().map((category) => (
        <CategoryList key={category.id} category={category} />
      ))}
    </section>
  );
};

export default SpeakingTeaching;
