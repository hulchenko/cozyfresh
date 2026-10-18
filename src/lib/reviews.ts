export function getInitials(authorName: string): string {
  return authorName
    .split(" ")
    .map((n) => n[0])
    .filter((char) => char && char !== ".")
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

export function truncateReviewText(text: string, maxLength: number): string {
  if (text.length <= maxLength) {
    return text;
  }
  return text.slice(0, maxLength).trim() + "...";
}
