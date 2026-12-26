/** The About entries of /wheel/. Not in Sanity, like the About page itself. */
import type { WheelNode } from "@/data/wheel.ts";

export const wheelAbout: WheelNode[] = [
  {
    name: "Digital Nomad",
    content: {
      facts: [],
      blocks: [
        {
          text: "I am based in Madrid, spend my summers in the green landscapes of Galicia, and often take my office on the road.",
        },
        {
          text: "My work is truly global; in 2025, I embarked on a four-month digital nomad journey that started at the Webflow Conf in New York and took me through Panama, Peru (where I reached the 5,036m summit of Rainbow Mountain) and Buenos Aires.",
        },
        {
          text: "Successfully managing demanding projects while navigating different time zones and cultures has not only expanded my network of digital friends but also sharpened my ability to stay focused and productive in any environment.",
        },
      ],
      links: [
        {
          label: "More about me",
          href: "/about/",
        },
      ],
    },
  },
  {
    name: "Runner",
    content: {
      facts: [],
      blocks: [
        {
          text: "I've been running for 35 years. As a kid I was a sprinter, and later I simply went out for a run with no goal in mind. Then came the 10Ks and the half marathons (around 20 of them, I've lost count), until I finally ran the Seville Marathon.",
        },
        {
          text: "I've also done trail running, which I find much more fun because you're out in nature. These days I run with a club and focus on interval training. I still love speed.",
        },
      ],
      links: [
        {
          label: "More about me",
          href: "/about/",
        },
      ],
    },
  },
  {
    name: "Photographer",
    content: {
      facts: [],
      blocks: [
        {
          text: "I started out shooting with an Olympus. Then I won a National Geographic photography competition, and the prize was my first Sony, an Alpha that I used for a long time. Later I moved to Canon, and I now shoot with an EOS 5D Mark III. I also took a Master's in Advanced Photography at Workshop Experience, where I deepened my technique.",
        },
        {
          text: "I often shoot video, landscapes and nature, especially when I'm travelling the world. The Cormoranes project is a good example of my nature work. I'm also drawn to the street: night lights, crowds and architecture. On the more experimental side, I've tried steel wool photography and night photography.",
        },
        {
          text: "Last year I bought a DJI Mini drone, got my licence and spent the whole summer flying. It was great fun, although sometimes you have to pay far more attention to the location and the flying conditions than to the flight itself.",
        },
      ],
      links: [
        {
          label: "More about me",
          href: "/about/",
        },
      ],
    },
  },
  {
    name: "Writer",
    content: {
      facts: [],
      blocks: [
        {
          text: "I consider myself a lifelong learner and a dedicated researcher, always diving deep into the latest technological shifts. My drive for synthesis and clarity led me to writing, where I break down complex concepts into actionable insights. I currently do this through my Medium articles and my LinkedIn newsletter, both focused on artificial intelligence and how it is reshaping the future of design and development. For me, keeping up with these changes is not just a professional requirement, but a personal mission to empower others through knowledge.",
        },
        {
          text: "My articles follow the questions designers and developers are facing right now. I've tested the tools that promise to turn Figma designs into code, looked at how the source of truth is moving from design files to code, and written a manifesto for the design engineer, the hybrid builder working between design, code and AI. I also look at the less comfortable side, from the human biases that creep into AI models to the growing graveyard of abandoned agent skills.",
        },
        {
          text: "Writing and building go hand in hand for me. Alongside the research, I publish what I make: a Claude skill for creating GSAP animations, a prompt that makes a CMS more visual, and a voice-first portfolio in a single HTML file. Everything lives together in a running log of experiments and articles on my website, so you can read about an idea and, very often, try it for yourself.",
        },
      ],
      links: [
        {
          label: "More about me",
          href: "/about/",
        },
        {
          label: "Read my writing on Medium",
          href: "https://medium.com/@fernandocomet",
        },
      ],
    },
  },
];
