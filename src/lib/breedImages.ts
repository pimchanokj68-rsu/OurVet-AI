export interface BreedImageMeta {
  src: string;
  objectPosition: string;
}

const BREED_IMAGE_MAP: Record<string, BreedImageMeta> = {
  pomeranian: {
    src: "/breeds/pomeranian.jpg",
    objectPosition: "50% 45%",
  },
  "pembroke welsh corgi": {
    src: "/breeds/pembroke-welsh-corgi.jpg",
    objectPosition: "50% 45%",
  },
  "french bulldog": {
    src: "/breeds/french-bulldog.jpg",
    objectPosition: "42% 45%",
  },
  "golden retriever": {
    src: "/breeds/golden-retriever.jpg",
    objectPosition: "45% 40%",
  },
  "british shorthair": {
    src: "/breeds/british-shorthair.jpg",
    objectPosition: "52% 50%",
  },
  "scottish fold": {
    src: "/breeds/scottish-fold.jpg",
    objectPosition: "52% 45%",
  },
  persian: {
    src: "/breeds/persian.jpg",
    objectPosition: "42% 45%",
  },
  "thai domestic shorthair": {
    src: "/breeds/thai-domestic-shorthair.jpg",
    objectPosition: "68% 50%",
  },
};

export function getBreedImage(nameEn: string): BreedImageMeta | null {
  const key = nameEn.trim().toLowerCase();
  if (!key) return null;
  if (BREED_IMAGE_MAP[key]) return BREED_IMAGE_MAP[key];

  for (const [slug, meta] of Object.entries(BREED_IMAGE_MAP)) {
    if (key.includes(slug) || (key.length >= 4 && slug.includes(key))) {
      return meta;
    }
  }
  return null;
}
