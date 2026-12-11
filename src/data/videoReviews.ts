export interface DemoVideo {
  id: string;
  title: string;
  videoUrl: string;
  posterUrl: string;
  duration: number;
  sourceUrl: string | null;
  sourceLabel: string;
  creator?: string;
  licence: string;
  isDemo: true;
  featured: boolean;
  published: boolean;
}

export const VIDEO_REVIEWS: DemoVideo[] = [
  {
    id: "birthday-moments",
    title: "Birthday Moments",
    videoUrl: "/videos/demo/birthday-moments.mp4",
    posterUrl: "/images/reviews/videos/birthday-moments.webp",
    duration: 16,
    sourceUrl: "https://www.pexels.com/video/a-woman-blowing-candles-on-a-cake-7424510/",
    sourceLabel: "Pexels stock video",
    creator: "Gustavo Fring",
    licence: "Pexels free stock licence",
    isDemo: true,
    featured: true,
    published: false,
  },
  {
    id: "cake-art",
    title: "The Art of Cake Making",
    videoUrl: "/videos/demo/cake-art.mp4",
    posterUrl: "/images/reviews/videos/cake-art.webp",
    duration: 20,
    sourceUrl: "https://www.pexels.com/video/a-pastry-chef-decorating-a-cake-8478148/",
    sourceLabel: "Pexels stock video",
    creator: "Los Muertos Crew",
    licence: "Pexels free stock licence",
    isDemo: true,
    featured: true,
    published: false,
  },
  {
    id: "food-moments",
    title: "Delicious Food Moments",
    videoUrl: "/videos/demo/food-moments.mp4",
    posterUrl: "/images/reviews/videos/food-moments.webp",
    duration: 14,
    sourceUrl: "https://www.pexels.com/video/person-slicing-a-pizza-6091669/",
    sourceLabel: "Pexels stock video",
    creator: "ROMAN ODINTSOV",
    licence: "Pexels free stock licence",
    isDemo: true,
    featured: true,
    published: false,
  },
  {
    id: "cafe-moments",
    title: "Café Moments",
    videoUrl: "/videos/demo/cafe-moments.mp4",
    posterUrl: "/images/reviews/videos/cafe-moments.webp",
    duration: 17,
    sourceUrl: null,
    sourceLabel: "Pexels-style stock clip supplied with the project",
    licence: "Clip page and licence not independently verified",
    isDemo: true,
    featured: true,
    published: false,
  },
];

export function getVisibleDemoVideos() {
  if (process.env.NODE_ENV === "production" && process.env.NEXT_PUBLIC_ENABLE_DEMO_VIDEOS !== "true") return [];
  return VIDEO_REVIEWS.filter((video) => video.published || video.isDemo);
}
