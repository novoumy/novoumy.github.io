/*
 * ART COMMISSIONS - edit the art folder from this one file.
 * ----------------------------------------------------------------------------
 * To add a new commission:
 *   1. Drop the image into  public/images/art/  (gif / webp / png / jpg, any shape; animated files play on their own).
 *   2. If the artist is new, add them to the "artists" block below (profile picture + links).
 *   3. Add ONE entry to the END of the "commissions" list, with its commission number.
 */

export interface ArtistLink {
  label: string; // button text, e.g. 'VGen'
  url: string;
  icon?: 'instagram' | 'x' | 'youtube' | 'pinterest' | 'github' | 'globe' | 'mail'; // optional built-in icon (defaults to a globe)
}

export interface Artist {
  name: string;
  avatar: string; // profile picture (square works best)
  links: ArtistLink[];
}

export interface Commission {
  number: number; // shown as #001, #002, ... (gaps are fine)
  image: string; // the finished piece
  width: number; // the image file's size in pixels, so any shape is framed without cropping or gaps
  height: number;
  artist: Artist;
  title?: string; // optional, e.g. 'Chibi sheet'
  year?: number; // optional, shown quietly next to the artist
  pixelated?: boolean; // optional, keeps pixel art crisp when enlarged
}

// ---------------------------------------------------------------------------
// Artists
// ---------------------------------------------------------------------------

const blurlume: Artist = {
  name: 'Blurlume',
  avatar: '/images/art/blurlume.webp',
  links: [
    { label: 'VGen', url: 'https://vgen.co/Blurlume', icon: 'globe' },
    { label: 'Instagram', url: 'https://www.instagram.com/blurlume/', icon: 'instagram' },
  ],
};

const peccuro: Artist = {
  name: 'Peccuro',
  avatar: '/images/art/peccuro.webp',
  links: [
    { label: 'VGen', url: 'https://vgen.co/Peccuro', icon: 'globe' },
    { label: 'Instagram', url: 'https://www.instagram.com/peccuro', icon: 'instagram' },
  ],
};

const pyufy: Artist = {
  name: 'pyufy',
  avatar: '/images/art/pyufy.webp',
  links: [{ label: 'VGen', url: 'https://vgen.co/pyufy', icon: 'globe' }],
};

const luu: Artist = {
  name: 'luu',
  avatar: '/images/art/luu.webp',
  links: [{ label: 'VGen', url: 'https://vgen.co/Luu-art', icon: 'globe' }],
};

const bxllx: Artist = {
  name: 'Bxllx_is_onlinx',
  avatar: '/images/art/bxllx.webp',
  links: [{ label: 'VGen', url: 'https://vgen.co/Bxllx_is_onlinx', icon: 'globe' }],
};

const dewrdiee: Artist = {
  name: 'dewrdiee.28',
  avatar: '/images/art/dewrdiee.webp',
  links: [{ label: 'Instagram', url: 'https://www.instagram.com/dewrdiee.28/', icon: 'instagram' }],
};

// ---------------------------------------------------------------------------
// Commissions (oldest first)
// ---------------------------------------------------------------------------

export const commissions: Commission[] = [
  {
    number: 1,
    image: '/images/art/animacion-novoumy.gif',
    width: 1333,
    height: 2000,
    artist: blurlume,
  },
  {
    number: 2,
    image: '/images/art/commission-002.gif',
    width: 1280,
    height: 1280,
    artist: peccuro,
  },
  {
    number: 4,
    image: '/images/art/commission-004.webp',
    width: 1658,
    height: 1658,
    artist: luu,
  },
  {
    number: 5,
    image: '/images/art/commission-005.gif',
    width: 320,
    height: 320,
    artist: pyufy,
    pixelated: true,
  },
  {
    number: 6,
    image: '/images/art/commission-006.webp',
    width: 1122,
    height: 1402,
    artist: bxllx,
  },
  {
    number: 7,
    image: '/images/art/commission-007.webp',
    width: 1080,
    height: 1528,
    artist: dewrdiee,
  },
];

// Text shown at the top of the folder.
export const artIntro = {
  title: 'Character commissions',
  text: 'These are the art commissions for my character, drawn by artists I love. Click a piece to see who made it.',
};
