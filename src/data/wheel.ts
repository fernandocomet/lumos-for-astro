/**
 * What /wheel/ shows. Works, services, vibecoding entries and FAQs come from Sanity
 * at build time; About and Consultancy are written in code, as on their own pages.
 */
import {
  consultancyBackground,
  consultancyFaqs,
  consultancySections,
} from "@/data/consultancy.ts";
import { wheelAbout } from "@/data/wheel-about.ts";
import { SITE_LOCALE } from "@/consts.ts";
import {
  wheelQuery,
  type ContentBlock,
  type Service,
  type Vibecoding,
  type WheelSource,
  type Work,
} from "@/lib/queries.ts";
import { sanityFetch, withSlug } from "@/lib/sanity.ts";

export interface WheelEntry {
  /** Path of slugs, e.g. "web/works/anytime-fitness". Also the URL hash. */
  id: string;
  /** Position, e.g. "1.1.1". */
  code: string;
  name: string;
  level: number;
  children: WheelEntry[];
}

/** `heading` sits above its paragraph. */
export type WheelBlock =
  { text: string; heading?: string } | { list: string[] };

export interface WheelContent {
  /** Short facts above the text: year, role, tool, date. */
  facts: string[];
  blocks: WheelBlock[];
  links: { label: string; href: string }[];
}

export interface WheelData {
  branches: WheelEntry[];
  content: Record<string, WheelContent>;
}

/** An entry before it has a place on the wheel. */
export interface WheelNode {
  name: string;
  content?: WheelContent;
  children?: WheelNode[];
}

export const flatten = (entries: WheelEntry[]): WheelEntry[] =>
  entries.flatMap((e) => [e, ...flatten(e.children)]);
export const leavesOf = (entry: WheelEntry): WheelEntry[] =>
  entry.children.length ? entry.children.flatMap(leavesOf) : [entry];

const clean = (text?: string | null) => text?.replace(/\s+/g, " ").trim() ?? "";
const filled = (texts: (string | null | undefined)[]) =>
  texts.map(clean).filter(Boolean);
const asBlocks = (texts: (string | null | undefined)[]): WheelBlock[] =>
  filled(texts).map((text) => ({ text }));

function workNode(work: Work & { slug: string }): WheelNode {
  const part = (heading: string, block?: ContentBlock | null): WheelBlock[] =>
    asBlocks([block?.text]).map((b) => ({ heading, ...b }));
  return {
    name: work.name ?? work.slug,
    content: {
      facts: filled([work.year, work.role]),
      blocks: [
        ...asBlocks([work.about]),
        ...part("Challenge", work.challenge),
        ...part("Contribution", work.contribution),
        ...part("Result", work.result),
      ],
      links: [
        { label: "Read the case study", href: `/work/${work.slug}/` },
        ...(work.url ? [{ label: "Visit site", href: work.url }] : []),
      ],
    },
  };
}

function serviceNode(service: Service & { slug: string }): WheelNode {
  const approach = (service.sections ?? [])
    .filter((s) => clean(s.title) && clean(s.content))
    .slice(0, 2)
    .map((s): WheelBlock => ({
      heading: clean(s.title).replace(/\.$/, ""),
      text: clean(s.content),
    }));
  return {
    name: service.heroTitle ?? service.slug,
    content: {
      facts: filled([service.heroTag]),
      blocks: [...asBlocks([service.heroH3, service.heroContent]), ...approach],
      links: [
        {
          label: "More about this service",
          href: `/services/${service.slug}/`,
        },
      ],
    },
  };
}

const isMedium = (href: string) =>
  /(^|\.)medium\.com$/.test(new URL(href).hostname);
const longDate = (date: string) =>
  new Date(`${date.slice(0, 10)}T00:00:00Z`).toLocaleDateString(SITE_LOCALE, {
    dateStyle: "long",
    timeZone: "UTC",
  });

function vibecodingNodes(
  entries: Vibecoding[],
  tag: Vibecoding["tag"],
): WheelNode[] {
  return entries
    .filter((e) => e.tag === tag && e.wheel?.show)
    .map((entry) => {
      const { name, text, article } = entry.wheel!;
      return {
        name: clean(name) || clean(entry.title),
        content: {
          facts: [
            ...(entry.date ? [longDate(entry.date)] : []),
            ...filled(entry.tools ?? []),
          ],
          blocks: asBlocks([
            entry.description,
            ...(text ?? "").split(/\n\s*\n/),
          ]),
          links: filled([entry.link, article]).map((href) => ({
            label: isMedium(href) ? "View post on Medium" : "Open the project",
            href,
          })),
        },
      };
    });
}

/** Lines starting with "- " form a list, as on the FAQ page. */
function answerBlocks(answer: string): WheelBlock[] {
  return answer.split(/\r?\n\s*\n/).flatMap((group) => {
    const blocks: WheelBlock[] = [];
    for (const line of group.split(/\r?\n/).filter((l) => l.trim())) {
      const last = blocks.at(-1);
      if (line.startsWith("- ")) {
        if (last && "list" in last) last.list.push(clean(line.slice(2)));
        else blocks.push({ list: [clean(line.slice(2))] });
      } else if (last && "text" in last) last.text += ` ${clean(line)}`;
      else blocks.push({ text: clean(line) });
    }
    return blocks;
  });
}

const slugOf = (name: string) =>
  name
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

/** Gives every node its id and number. Two of the same name in one group get "~2", "~3"… */
function place(
  nodes: WheelNode[],
  content: WheelData["content"],
  parent?: WheelEntry,
): WheelEntry[] {
  const seen = new Map<string, number>();
  return nodes.map((node, i) => {
    const slug = slugOf(node.name);
    const twin = (seen.get(slug) ?? 0) + 1;
    seen.set(slug, twin);
    const entry: WheelEntry = {
      id: [parent?.id, twin > 1 ? `${slug}~${twin}` : slug]
        .filter(Boolean)
        .join("/"),
      code: [parent?.code, i + 1].filter(Boolean).join("."),
      name: node.name,
      level: (parent?.level ?? 0) + 1,
      children: [],
    };
    if (node.content) content[entry.id] = node.content;
    entry.children = place(node.children ?? [], content, entry);
    return entry;
  });
}

export async function getWheel(): Promise<WheelData> {
  const { works, services, vibecoding, faqs } =
    await sanityFetch<WheelSource>(wheelQuery);
  const communications = consultancySections.find((s) => s.id === "services");

  const groups: WheelNode[] = [
    {
      name: "Web",
      children: [
        {
          name: "Works",
          children: withSlug(works, "work", (w) => w.name).map(workNode),
        },
        {
          name: "Services",
          children: withSlug(services, "service", (s) => s.heroTitle).map(
            serviceNode,
          ),
        },
      ],
    },
    {
      name: "AI / Vibecoding",
      children: [
        { name: "Projects", children: vibecodingNodes(vibecoding, "Project") },
        { name: "Writing", children: vibecodingNodes(vibecoding, "Writing") },
      ],
    },
    { name: "About", children: wheelAbout },
    {
      name: "FAQ",
      children: faqs
        .filter((f) => f.question && f.answer)
        .map((f) => ({
          name: clean(f.question),
          content: {
            facts: [],
            blocks: answerBlocks(f.answer!),
            links: [{ label: "See all questions", href: "/faq/" }],
          },
        })),
    },
    {
      name: "Consultancy",
      children: [
        {
          name: "Communication Specialist",
          content: {
            facts: [],
            blocks: [
              ...asBlocks(communications?.text ?? []),
              ...consultancyBackground.text.map((text, i) =>
                i ? { text } : { heading: consultancyBackground.title, text },
              ),
            ],
            links: [{ label: "More about consultancy", href: "/consultancy/" }],
          },
        },
        ...consultancyFaqs.flatMap(({ wheelName, question, answer }) =>
          wheelName && question && answer
            ? [
                {
                  name: wheelName,
                  content: {
                    facts: [],
                    blocks: [{ heading: question, text: answer }],
                    links: [
                      { label: "More about consultancy", href: "/consultancy/" },
                    ],
                  },
                },
              ]
            : [],
        ),
      ],
    },
  ];

  // A group with nothing in it would show as an entry with no text.
  for (const group of groups)
    group.children = group.children?.filter(
      (n) => n.content || n.children?.length,
    );

  const content: WheelData["content"] = {};
  return {
    branches: place(
      groups.filter((g) => g.children?.length),
      content,
    ),
    content,
  };
}
