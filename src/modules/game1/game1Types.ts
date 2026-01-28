export type Yard = "10" | "20" | "30";

export type Game1Option = {
  id: number;
  text: string;
  is_correct: boolean;
};

export type Game1Question = {
  id: number;
  question: string;
  timer: number; // seconds (30/45/60)
  audio: string | null;
  image: string | null;
  yard: Yard;
  title: string;
  color: string | null;
  is_opened: boolean;
  options: Game1Option[];
};

export type Game1Response = {
  success: boolean;
  data: Game1Question[];
};
