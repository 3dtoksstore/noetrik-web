export interface KokpitSection {
  h: string;
  p: string[];
}

export interface KokpitFaq {
  q: string;
  a: string;
}

export interface KokpitPost {
  slug: string;
  title: string;
  description: string;
  date: string;
  keywords: string[];
  intro: string;
  sections: KokpitSection[];
  faq?: KokpitFaq[];
}

// Anchored array for tok.kokpit git_file target (new posts prepend right after this line)
export const NOETRIK_POSTS: KokpitPost[] = [
];
