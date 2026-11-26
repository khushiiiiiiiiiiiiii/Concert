import { IMAGES } from './seedData';

export interface ArtistHitTrack {
  id: string;
  title: string;
  artist: string;
  categoryGroup:
    | 'Fred again..'
    | 'Martin Garrix'
    | 'Alan Walker'
    | 'HUGEL'
    | 'Techno & House'
    | 'Sunburn & ISF'
    | 'Hip-Hop & Pop';
  tourBadge: string;
  eventSlug: string;
  coverImage: string;
  itunesQuery: string;
  spotifySearchUrl: string;
  youtubeMusicUrl: string;
}

const makeLinks = (artist: string, title: string) => {
  const q = encodeURIComponent(`${artist} ${title}`);
  return {
    itunesQuery: `${artist} ${title}`,
    spotifySearchUrl: `https://open.spotify.com/search/${q}`,
    youtubeMusicUrl: `https://music.youtube.com/search?q=${q}`,
  };
};

export const TOURING_ARTIST_HITS: ArtistHitTrack[] = [
  {
    id: 'hit-fred-delilah',
    title: 'Delilah (pull me out of this)',
    artist: 'Fred again..',
    categoryGroup: 'Fred again..',
    tourBadge: 'India Tour · Dec 5–13, 2026',
    eventSlug: 'fred-again-india-tour-delhi-ncr-2026',
    coverImage: IMAGES.fredAgain,
    ...makeLinks('Fred again..', 'Delilah pull me out of this'),
  },
  {
    id: 'hit-fred-lights',
    title: 'Turn On The Lights again..',
    artist: 'Fred again..',
    categoryGroup: 'Fred again..',
    tourBadge: 'Mumbai & Bengaluru · Sold Out',
    eventSlug: 'fred-again-india-tour-mumbai-2026',
    coverImage: IMAGES.fredAgain,
    ...makeLinks('Fred again..', 'Turn On The Lights again'),
  },
  {
    id: 'hit-garrix-animals',
    title: 'Animals',
    artist: 'Martin Garrix',
    categoryGroup: 'Martin Garrix',
    tourBadge: 'Sunburn Arena Holi · Mar 2027',
    eventSlug: 'martin-garrix-sunburn-arena-holi-tour-delhi-ncr-2027',
    coverImage: IMAGES.martinGarrixHoli,
    ...makeLinks('Martin Garrix', 'Animals'),
  },
  {
    id: 'hit-garrix-highonlife',
    title: 'High On Life (feat. Bonn)',
    artist: 'Martin Garrix',
    categoryGroup: 'Martin Garrix',
    tourBadge: '10-City India Tour · Mar 2027',
    eventSlug: 'martin-garrix-sunburn-arena-holi-tour-mumbai-2027',
    coverImage: IMAGES.martinGarrixHoli,
    ...makeLinks('Martin Garrix', 'High On Life'),
  },
  {
    id: 'hit-walker-faded',
    title: 'Faded',
    artist: 'Alan Walker',
    categoryGroup: 'Alan Walker',
    tourBadge: 'Legend of Atlantis · Mar 2027',
    eventSlug: 'alan-walker-legend-of-atlantis-mumbai-2027',
    coverImage: IMAGES.alanWalker,
    ...makeLinks('Alan Walker', 'Faded'),
  },
  {
    id: 'hit-walker-alone',
    title: 'Alone',
    artist: 'Alan Walker',
    categoryGroup: 'Alan Walker',
    tourBadge: '6-City India Tour · Mar 2027',
    eventSlug: 'alan-walker-legend-of-atlantis-delhi-ncr-2027',
    coverImage: IMAGES.alanWalker,
    ...makeLinks('Alan Walker', 'Alone'),
  },
  {
    id: 'hit-hugel-morenita',
    title: 'Morenita',
    artist: 'HUGEL',
    categoryGroup: 'HUGEL',
    tourBadge: 'Sunburn Closing · Dec 20, 2026',
    eventSlug: 'sunburn-closing-party-mochakk-hugel-mumbai-2026',
    coverImage: IMAGES.hugelSunset,
    ...makeLinks('HUGEL', 'Morenita'),
  },
  {
    id: 'hit-hugel-iadoreyou',
    title: 'I Adore You',
    artist: 'HUGEL',
    categoryGroup: 'HUGEL',
    tourBadge: 'Hyd · Blr · Delhi · Goa · Dec 2026',
    eventSlug: 'hugel-india-tour-bengaluru-2026',
    coverImage: IMAGES.hugelSunset,
    ...makeLinks('HUGEL', 'I Adore You'),
  },
  {
    id: 'hit-brejcha-gravity',
    title: 'Gravity',
    artist: 'Boris Brejcha',
    categoryGroup: 'Techno & House',
    tourBadge: 'The Fold & India Tour · Dec 2026',
    eventSlug: 'the-fold-festival-boris-brejcha-delhi-ncr-2026',
    coverImage: IMAGES.technoAudiovisual,
    ...makeLinks('Boris Brejcha', 'Gravity'),
  },
  {
    id: 'hit-brejcha-space-diver',
    title: 'Space Diver',
    artist: 'Boris Brejcha',
    categoryGroup: 'Techno & House',
    tourBadge: 'Hyd · Gurugram · Blr · Kol · Dec 2026',
    eventSlug: 'boris-brejcha-circus-city-hyderabad-2026',
    coverImage: IMAGES.technoAudiovisual,
    ...makeLinks('Boris Brejcha', 'Space Diver'),
  },
  {
    id: 'hit-mochakk-jealous',
    title: 'Jealous',
    artist: 'Mochakk',
    categoryGroup: 'Techno & House',
    tourBadge: 'Sunburn Closing BKC · Dec 20',
    eventSlug: 'sunburn-closing-party-mochakk-hugel-mumbai-2026',
    coverImage: IMAGES.houseSunset,
    ...makeLinks('Mochakk', 'Jealous'),
  },
  {
    id: 'hit-chainsmokers-closer',
    title: 'Closer',
    artist: 'The Chainsmokers',
    categoryGroup: 'Sunburn & ISF',
    tourBadge: 'Sunburn Mumbai & ISF Gurugram · Dec 2026',
    eventSlug: 'sunburn-festival-mumbai-awaken-the-core-2026',
    coverImage: IMAGES.sunburnLasers,
    ...makeLinks('The Chainsmokers', 'Closer'),
  },
  {
    id: 'hit-djsnake-leanon',
    title: 'Lean On',
    artist: 'DJ Snake',
    categoryGroup: 'Sunburn & ISF',
    tourBadge: 'Sunburn Festival Mumbai · Dec 19',
    eventSlug: 'sunburn-festival-mumbai-awaken-the-core-2026',
    coverImage: IMAGES.sunburnLasers,
    ...makeLinks('Major Lazer DJ Snake', 'Lean On'),
  },
  {
    id: 'hit-hanumankind-bigdawgs',
    title: 'Big Dawgs',
    artist: 'Hanumankind',
    categoryGroup: 'Sunburn & ISF',
    tourBadge: 'ISF Gurugram · Dec 20, 2026',
    eventSlug: 'indian-sneaker-festival-isf-gurugram-2026',
    coverImage: IMAGES.rollingLoud,
    ...makeLinks('Hanumankind', 'Big Dawgs'),
  },
  {
    id: 'hit-burnaboy-lastlast',
    title: 'Last Last',
    artist: 'Burna Boy',
    categoryGroup: 'Hip-Hop & Pop',
    tourBadge: 'Rolling Loud India · Dec 12',
    eventSlug: 'rolling-loud-india-2026-day-1-navi-mumbai',
    coverImage: IMAGES.rollingLoud,
    ...makeLinks('Burna Boy', 'Last Last'),
  },
  {
    id: 'hit-metro-creepin',
    title: "Creepin' (with The Weeknd & 21 Savage)",
    artist: 'Metro Boomin',
    categoryGroup: 'Hip-Hop & Pop',
    tourBadge: 'Rolling Loud India · Dec 12',
    eventSlug: 'rolling-loud-india-2026-day-1-navi-mumbai',
    coverImage: IMAGES.rollingLoud,
    ...makeLinks('Metro Boomin', 'Creepin'),
  },
  {
    id: 'hit-aujla-tauba',
    title: 'Tauba Tauba',
    artist: 'Karan Aujla',
    categoryGroup: 'Hip-Hop & Pop',
    tourBadge: 'Rolling Loud Day 2 & Home Fest Goa',
    eventSlug: 'rolling-loud-india-2026-day-2-navi-mumbai',
    coverImage: IMAGES.hiphop,
    ...makeLinks('Karan Aujla', 'Tauba Tauba'),
  },
  {
    id: 'hit-diljit-lover',
    title: 'Lover',
    artist: 'Diljit Dosanjh',
    categoryGroup: 'Hip-Hop & Pop',
    tourBadge: 'RuPay Aura Tour · Nov–Dec 2026',
    eventSlug: 'diljit-dosanjh-aura-world-tour-mumbai-2026',
    coverImage: IMAGES.stadiumAura,
    ...makeLinks('Diljit Dosanjh', 'Lover'),
  },
  {
    id: 'hit-charlieputh-attention',
    title: 'Attention',
    artist: 'Charlie Puth',
    categoryGroup: 'Hip-Hop & Pop',
    tourBadge: 'Johnnie & Co. Mumbai · Feb 13, 2027',
    eventSlug: 'johnnie-and-co-festival-charlie-puth-ellie-goulding-mumbai-2027',
    coverImage: IMAGES.popStadium,
    ...makeLinks('Charlie Puth', 'Attention'),
  },
  {
    id: 'hit-ellie-loveme',
    title: 'Love Me Like You Do',
    artist: 'Ellie Goulding',
    categoryGroup: 'Hip-Hop & Pop',
    tourBadge: 'Johnnie & Co. Mumbai · Feb 13, 2027',
    eventSlug: 'johnnie-and-co-festival-charlie-puth-ellie-goulding-mumbai-2027',
    coverImage: IMAGES.popStadium,
    ...makeLinks('Ellie Goulding', 'Love Me Like You Do'),
  },
  {
    id: 'hit-foofighters-everlong',
    title: 'Everlong',
    artist: 'Foo Fighters',
    categoryGroup: 'Hip-Hop & Pop',
    tourBadge: 'India Debut · Jan 29–31, 2027',
    eventSlug: 'foo-fighters-take-cover-india-mumbai-2027',
    coverImage: IMAGES.hero,
    ...makeLinks('Foo Fighters', 'Everlong'),
  },
  {
    id: 'hit-gorillaz-feelgood',
    title: 'Feel Good Inc.',
    artist: 'Gorillaz',
    categoryGroup: 'Hip-Hop & Pop',
    tourBadge: 'The Mountain Tour · Jan 2027',
    eventSlug: 'gorillaz-the-mountain-india-tour-mumbai-2027',
    coverImage: IMAGES.festival,
    ...makeLinks('Gorillaz', 'Feel Good Inc'),
  },
  {
    id: 'hit-arijit-kesariya',
    title: 'Kesariya',
    artist: 'Arijit Singh',
    categoryGroup: 'Hip-Hop & Pop',
    tourBadge: 'India Stadium Tour · Dec 2026–Mar 2027',
    eventSlug: 'arijit-singh-india-stadium-tour-mumbai-2027',
    coverImage: IMAGES.stadiumAura,
    ...makeLinks('Arijit Singh', 'Kesariya'),
  },
  {
    id: 'hit-sunidhi-kamli',
    title: 'Kamli',
    artist: 'Sunidhi Chauhan',
    categoryGroup: 'Hip-Hop & Pop',
    tourBadge: 'Red Bull Symphonic Mumbai · Dec 5',
    eventSlug: 'red-bull-symphonic-sunidhi-chauhan-mumbai-2026',
    coverImage: IMAGES.stadiumAura,
    ...makeLinks('Sunidhi Chauhan', 'Kamli'),
  },
];
