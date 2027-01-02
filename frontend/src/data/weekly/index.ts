import type { WeeklyArticle } from "./types";
import w202509w1 from "./2025-09-w1";
import w202509w2 from "./2025-09-w2";
import w202509w3 from "./2025-09-w3";
import w202509w4 from "./2025-09-w4";
import w202510w1 from "./2025-10-w1";
import w202510w2 from "./2025-10-w2";
import w202510w3 from "./2025-10-w3";
import w202510w4 from "./2025-10-w4";
import w202511w1 from "./2025-11-w1";
import w202511w2 from "./2025-11-w2";
import w202511w3 from "./2025-11-w3";
import w202511w4 from "./2025-11-w4";
import w202512w1 from "./2025-12-w1";
import w202512w2 from "./2025-12-w2";
import w202512w3 from "./2025-12-w3";
import w202512w4 from "./2025-12-w4";
import w202601w1 from "./2026-01-w1";
import w202601w2 from "./2026-01-w2";
import w202601w3 from "./2026-01-w3";
import w202601w4 from "./2026-01-w4";
import w202602w1 from "./2026-02-w1";
import w202602w2 from "./2026-02-w2";
import w202602w3 from "./2026-02-w3";
import w202602w4 from "./2026-02-w4";
import w202603w1 from "./2026-03-w1";
import w202603w2 from "./2026-03-w2";
import w202603w3 from "./2026-03-w3";
import w202603w4 from "./2026-03-w4";
import w202604w1 from "./2026-04-w1";
import w202604w2 from "./2026-04-w2";
import w202604w3 from "./2026-04-w3";
import w202604w4 from "./2026-04-w4";
import w202605w1 from "./2026-05-w1";
import w202605w2 from "./2026-05-w2";
import w202605w3 from "./2026-05-w3";
import w202605w4 from "./2026-05-w4";
import w202605w5 from "./2026-05-w5";
import w202606w1 from "./2026-06-w1";
import w202606w2 from "./2026-06-w2";
import w202606w3 from "./2026-06-w3";
import w202606w4 from "./2026-06-w4";
import w202606w5 from "./2026-06-w5";
import w202607w1 from "./2026-07-w1";
import w202607w2 from "./2026-07-w2";
import w202607w3 from "./2026-07-w3";
import w202607w4 from "./2026-07-w4";
import w202608w1 from "./2026-08-w1";
import w202608w2 from "./2026-08-w2";
import w202608w3 from "./2026-08-w3";
import w202608w4 from "./2026-08-w4";
import w202609w1 from "./2026-09-w1";
import w202609w2 from "./2026-09-w2";
import w202609w3 from "./2026-09-w3";
import w202609w4 from "./2026-09-w4";
import w202609w5 from "./2026-09-w5";
import w202610w1 from "./2026-10-w1";
import w202610w2 from "./2026-10-w2";
import w202610w3 from "./2026-10-w3";
import w202610w4 from "./2026-10-w4";
import w202611w1 from "./2026-11-w1";
import w202611w2 from "./2026-11-w2";
import w202611w3 from "./2026-11-w3";
import w202612w1 from "./2026-12-w1";
import w202612w2 from "./2026-12-w2";
import w202612w3 from "./2026-12-w3";
import w202612w4 from "./2026-12-w4";
import w202701w1 from "./2027-01-w1";

/** 최신순 정렬 */
const articles: WeeklyArticle[] = [
  w202701w1,
  w202612w4,
  w202612w3,
  w202612w2,
  w202612w1,
  w202611w3,
  w202611w2,
  w202611w1,
  w202610w4,
  w202610w3,
  w202610w2,
  w202610w1,
  w202609w5,
  w202609w4,
  w202609w3,
  w202609w2,
  w202609w1,
  w202608w4,
  w202608w3,
  w202608w2,
  w202608w1,
  w202607w4,
  w202607w3,
  w202607w2,
  w202607w1,
  w202606w5,
  w202606w4,
  w202606w3,
  w202606w2,
  w202606w1,
  w202605w5,
  w202605w4,
  w202605w3,
  w202605w2,
  w202605w1,
  w202604w4,
  w202604w3,
  w202604w2,
  w202604w1,
  w202603w4,
  w202603w3,
  w202603w2,
  w202603w1,
  w202602w4,
  w202602w3,
  w202602w2,
  w202602w1,
  w202601w4,
  w202601w3,
  w202601w2,
  w202601w1,
  w202512w4,
  w202512w3,
  w202512w2,
  w202512w1,
  w202511w4,
  w202511w3,
  w202511w2,
  w202511w1,
  w202510w4,
  w202510w3,
  w202510w2,
  w202510w1,
  w202509w4,
  w202509w3,
  w202509w2,
  w202509w1,
];

export function getAllWeeklyArticles(): WeeklyArticle[] {
  return articles;
}

export function getWeeklyArticle(id: string): WeeklyArticle | undefined {
  return articles.find((a) => a.id === id);
}

export function getWeeklyArticleIds(): string[] {
  return articles.map((a) => a.id);
}
