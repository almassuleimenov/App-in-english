import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { StudyScreen } from "@/components/study/StudyScreen";
import { PARTS, TOPICS, findTopic, partOf } from "@/lib/topics";
import { loadWords } from "@/lib/words";

export const dynamicParams = false;

export function generateStaticParams() {
  return TOPICS.flatMap(({ slug }) => PARTS.map((part) => ({ slug, part: String(part) })));
}

export async function generateMetadata({ params }: PageProps<"/topic/[slug]/[part]">): Promise<Metadata> {
  const { slug, part } = await params;
  const topic = findTopic(slug);
  return topic ? { title: `${topic.title}, часть ${part}` } : {};
}

export default async function PartPage({ params }: PageProps<"/topic/[slug]/[part]">) {
  const { slug, part } = await params;
  const topic = findTopic(slug);
  const number = PARTS.find((item) => String(item) === part);
  if (!topic || !number) notFound();
  return <StudyScreen topic={topic} part={number} words={partOf(await loadWords(topic.slug), number)} />;
}
