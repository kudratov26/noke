export interface Artwork {
  small?: string;
  medium?: string;
  large?: string;
  mirrors: string[];
}

export interface ArtistSummary {
  id: string;
  name: string;
  handle: string;
  avatar?: Artwork;
  verified: boolean;
  followerCount: number;
  trackCount: number;
}

export interface ArtistDetail extends ArtistSummary {
  bio?: string;
  location?: string;
  coverPhoto?: Artwork;
  tracks: Track[];
}

export interface Track {
  id: string;
  title: string;
  duration: number;
  genre: string;
  mood?: string;
  artwork?: Artwork;
  artist: ArtistSummary;
  playCount: number;
  favoriteCount: number;
  isDownloadable: boolean;
  isStreamable: boolean;
  permalink?: string;
  description?: string;
  releaseDate?: string;
  license?: string;
  source?: string;
}

export interface Playlist {
  id: string;
  name: string;
  description?: string;
  artwork?: Artwork;
  artist: ArtistSummary;
  trackCount: number;
  isAlbum: boolean;
  permalink?: string;
  tracks?: Track[];
}

export interface SearchResults {
  tracks: Track[];
  artists: ArtistSummary[];
  playlists: Playlist[];
}

export interface LyricsLine {
  time: number;
  text: string;
}

export interface Lyrics {
  synced: LyricsLine[] | null;
  plain: string | null;
  instrumental: boolean;
}

export interface ImportCandidate {
  query: string;
  match: Track | null;
  alternatives: Track[];
  score: number;
}

export interface ImportResult {
  matched: ImportCandidate[];
  unmatched: string[];
}
