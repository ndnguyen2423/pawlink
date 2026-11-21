import type { IllustrativeStory } from "./types";

/** Two fictional stories. No ratings, no review counts, no real outcomes. */
export const stories: readonly IllustrativeStory[] = [
  {
    id: "anna-and-teddy",
    title: "Lan & Teddy",
    quote:
      "Mình tưởng mình mang đến cho bé một mái ấm. Hóa ra chính bé đã khiến nhà mình thành một mái ấm.",
    byline: "Một câu chuyện tưởng tượng về mái ấm trọn đời",
    image: {
      src: "/landing/images/story-1.webp",
      alt: "Hình minh họa một cô gái ôm chú chó vàng trong phòng khách sáng nắng",
      width: 1200,
      height: 800,
    },
    label: "Câu chuyện minh họa",
  },
  {
    id: "leo-and-luna",
    title: "Minh & Luna",
    quote:
      "Tiếng gừ gừ đầu tiên của bé nhỏ xíu, vậy mà cả căn phòng như ấm lên.",
    byline: "Một câu chuyện tưởng tượng về mái ấm trọn đời",
    image: {
      src: "/landing/images/story-2.webp",
      alt: "Hình minh họa một chàng trai ôm chú mèo trắng trong phòng khách đầy nắng",
      width: 1200,
      height: 800,
    },
    label: "Câu chuyện minh họa",
  },
];
