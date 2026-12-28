export const WORDS_PER_TOPIC = 100;

export const TOPICS = [
  { slug: "education", title: "Образование", titleEn: "Education" },
  { slug: "environment", title: "Экология и устойчивое развитие", titleEn: "Environment & Sustainability" },
  { slug: "health", title: "Здоровье и образ жизни", titleEn: "Health & Lifestyle" },
  { slug: "technology", title: "Технологии и инновации", titleEn: "Technology & Innovation" },
  { slug: "work", title: "Работа и бизнес", titleEn: "Work & Business" },
  { slug: "cities", title: "Города и урбанизация", titleEn: "Cities & Urbanisation" },
  { slug: "transport", title: "Транспорт и инфраструктура", titleEn: "Transport & Infrastructure" },
  { slug: "society", title: "Социальные вопросы и демография", titleEn: "Social Issues & Demographics" },
  { slug: "family", title: "Семья и воспитание детей", titleEn: "Family & Parenting" },
  { slug: "shopping", title: "Покупки и потребление", titleEn: "Shopping & Consumption" },
  { slug: "culture", title: "Культура, досуг и медиа", titleEn: "Culture, Leisure & Media" },
  { slug: "travel", title: "Путешествия и туризм", titleEn: "Travel & Tourism" },
  { slug: "food", title: "Еда и кулинария", titleEn: "Food & Cooking" },
  { slug: "fashion", title: "Мода и одежда", titleEn: "Fashion & Clothing" },
  { slug: "hobbies", title: "Хобби, интересы и саморазвитие", titleEn: "Hobbies & Self-development" },
  { slug: "maps", title: "Карты и планировка", titleEn: "Maps & Layouts" },
  { slug: "charts", title: "Графики и процессы", titleEn: "Charts & Processes" },
] as const;

export type Topic = (typeof TOPICS)[number];
export type TopicSlug = Topic["slug"];

export const TOTAL_WORDS = TOPICS.length * WORDS_PER_TOPIC;

export function findTopic(slug: string): Topic | undefined {
  return TOPICS.find((topic) => topic.slug === slug);
}
