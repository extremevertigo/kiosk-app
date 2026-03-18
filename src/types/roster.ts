export type PlayerCategory = "defense" | "midfielders" | "forwards" | "goalies";

export type Player = {
  id: string;
  name: string;
  number: string;
  image: string;
  category: PlayerCategory;
};
