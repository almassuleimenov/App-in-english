import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { StudyScreen } from "@/components/study/StudyScreen";
import { TOPICS, findTopic } from "@/lib/topics";
import { loadWords } from "@/lib/words";

export const dynamicParams = false;

export function generateStaticParams() {
  return TOPICS.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/topic/[slug]">): Promise<Metadata> {
  const topic = findTopic((await params).slug);
  return topic ? { title: topic.title } : {};
}

export default async function TopicPage({ params }: PageProps<"/topic/[slug]">) {
  const topic = findTopic((await params).slug);
  if (!topic) notFound();
  return <StudyScreen topic={topic} words={await loadWords(topic.slug)} />;
}
