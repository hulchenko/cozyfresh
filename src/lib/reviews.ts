import type { ReviewsSummary } from "@/types/reviews";

export const reviews: ReviewsSummary = {
  averageRating: 5.0,
  totalReviews: 16,
  reviews: [
    {
      author: "Alex Carlson",
      rating: 5,
      text: "I just got a move out cleaning finished and it was fantastic ! They showed up early and very prepared, very affordable and excellent service. Would recommend for any cleaning service you need ! Thank you for the great experience !!",
      date: "2026-10-19T00:00:00Z",
      verified: false,
      profilePhoto: null,
      source: "instagram",
    },
    {
      author: "Katrin",
      rating: 5,
      text: "We had a wonderful experience with this cleaning company! Natasha and Lena did an amazing job — everything was spotless, fresh, and organized. They were professional, detail-oriented, friendly, and very hardworking. It's clear that they truly care about the quality of their work. Our home looked and felt incredible after the cleaning. Highly recommend Natasha and Lena to anyone looking for reliable and thorough cleaning services!",
      date: "2026-10-19T00:00:00Z",
      verified: false,
      profilePhoto: null,
      source: "instagram",
    },
    {
      author: "Olya Finch",
      rating: 5,
      text: "Good afterwords! Thank you so much for a wonderful job you have done on the house. It's great to see mirrors shine and all my drawers perfectly clean. Bathroom has been done great as well. Perfect foundation to start unpacking and moving our furniture in! My house feels homie and cozy.",
      date: "2026-10-19T00:00:00Z",
      verified: false,
      profilePhoto: null,
      source: "instagram",
    },
    {
      author: "Wendy",
      rating: 5,
      text: "Elena and Natalia, thank you so much for your expert and detailed cleaning that you did in our home today. It was so lovely to meet you. Thank you so much for a job well done. Also, I forgot to mention, I love how you arranged the towels, and decorated the toilet paper. On top of the superb and detailed cleaning, all the personal touches you did make us feel like we are living in a 5 star hotel. Thank you so much for the thoughtfulness and care you put into cleaning our home.",
      date: "2026-10-19T00:00:00Z",
      verified: false,
      profilePhoto: null,
      source: "instagram",
    },
    {
      author: "Lindsey Lou",
      rating: 5,
      text: "You are the best cleaning team we have ever had! I am picky with the level of clean I am paying for, it has to be better than what I can do and you surpass the bar every time! So happy to share your teams' gifts with all of my closest people in my life. You both are absolute blessings, I am so happy to have CozyFresh Cleaning be apart of our team, lives and homes forever.",
      date: "2026-10-19T00:00:00Z",
      verified: false,
      profilePhoto: null,
      source: "instagram",
    },
    {
      author: "Lena B.",
      rating: 5,
      text: "I'd like to express my sincere gratitude to the cleaning company's staff for their excellent work! Everything was done efficiently, neatly, and on time. It's clear they are true professionals. I'll definitely be using them again and will be happy to recommend them to my friends.",
      date: "2025-01-08T00:00:00Z",
      verified: false,
      profilePhoto: null,
    },
    {
      author: "Ira I.",
      rating: 5,
      text: "Natalia and Olena arrived on time and worked incredibly fast while keeping the quality outstanding. They were attentive to every detail and listened carefully to all my requests. Truly exceptional service — highly recommended.",
      date: "2025-01-01T00:00:00Z",
      verified: false,
      profilePhoto: null,
    },
    {
      author: "Sofya C.",
      rating: 5,
      text: "Highly Recommend! I'm so happy with the cleaning service! They did an amazing job — my place looks and feels so fresh and spotless. The team was super friendly, on time, and really paid attention to every little detail.",
      date: "2025-01-01T00:00:00Z",
      verified: false,
      profilePhoto: null,
    },
    {
      author: "Natalia G.",
      rating: 5,
      text: "What a fantastic experience! Thank you for making my house feel so fresh cozy and sparkling clean! Highly recommend!",
      date: "2025-01-01T00:00:00Z",
      verified: false,
      profilePhoto: null,
    },
    {
      author: "Tatiana T.",
      rating: 5,
      text: "I'm a single mom with two small kids and a busy job, so cleaning is not always easy to keep up with. Cozy Fresh has been amazing! Elena and Natalia always do such a great job. They listen to what I need, pay attention to details, and leave my home fresh and shining. Highly recommend!",
      date: "2025-01-01T00:00:00Z",
      verified: false,
      profilePhoto: null,
    },
    {
      author: "Ian D.",
      rating: 5,
      text: "I would highly recommend these gals. The do a great job, very professional. More than expected.",
      date: "2025-01-01T00:00:00Z",
      verified: false,
      profilePhoto: null,
    },
    {
      author: "Marina I.",
      rating: 5,
      text: "Cozy fresh did a great job, I am very satisfied with this company and I recommend this company to everyone . Thank you very much!",
      date: "2025-01-01T00:00:00Z",
      verified: false,
      profilePhoto: null,
    },
    {
      author: "Panda Cars",
      rating: 5,
      text: "Highly recommend this service. I was really shocked how professional they are and certain. Definitely recommend!!",
      date: "2025-01-01T00:00:00Z",
      verified: false,
      profilePhoto: null,
    },
    {
      author: "Viktor K.",
      rating: 5,
      text: "Excellent job! I recommend it to everyone shanks for Elena and Natalia",
      date: "2025-01-01T00:00:00Z",
      verified: false,
      profilePhoto: null,
    },
    {
      author: "Mc Incorperated",
      rating: 5,
      text: "These ladies do phenominal work, i would recomend them anytime !!!!",
      date: "2025-01-01T00:00:00Z",
      verified: false,
      profilePhoto: null,
    },
    {
      author: "Yevgen G.",
      rating: 5,
      text: "I'm so impressed with the cleaning service! The team arrived right on time, brought all their own supplies, and worked efficiently while still paying attention to every little detail.",
      date: "2024-12-25T00:00:00Z",
      verified: false,
      profilePhoto: null,
    },
  ],
};

export function getReviewSourceLabel(source?: "google" | "instagram"): string {
  const isInstagram = source === "instagram";
  return isInstagram ? "Instagram" : "Google review";
}

export function getInitials(authorName: string): string {
  return authorName
    .split(" ")
    .map((n) => n[0])
    .filter((char) => char && char !== ".")
    .join("")
    .toUpperCase()
    .slice(0, 2);
}
