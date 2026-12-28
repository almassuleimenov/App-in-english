import {
  Baby, Briefcase, Building2, ChartLine, Clapperboard, Cpu, CookingPot, GraduationCap, HeartPulse, Leaf, Luggage,
  MapPinned, Puzzle, Shirt, ShoppingBag, TrainFront, Users, type LucideIcon,
} from "lucide-react";
import type { TopicSlug } from "@/lib/topics";

export const TOPIC_ICONS: Record<TopicSlug, LucideIcon> = {
  education: GraduationCap,
  environment: Leaf,
  health: HeartPulse,
  technology: Cpu,
  work: Briefcase,
  cities: Building2,
  transport: TrainFront,
  society: Users,
  family: Baby,
  shopping: ShoppingBag,
  culture: Clapperboard,
  travel: Luggage,
  food: CookingPot,
  fashion: Shirt,
  hobbies: Puzzle,
  maps: MapPinned,
  charts: ChartLine,
};
