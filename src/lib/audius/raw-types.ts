export interface AudiusArtwork {
  "150x150"?: string;
  "480x480"?: string;
  "1000x1000"?: string;
  mirrors?: string[];
}

export interface AudiusUser {
  id: string;
  name?: string;
  handle?: string;
  profile_picture?: AudiusArtwork | null;
  cover_photo?: AudiusArtwork | null;
  is_verified?: boolean;
  follower_count?: number;
  track_count?: number;
  bio?: string | null;
  location?: string | null;
}

export interface AudiusTrack {
  id: string;
  title: string;
  duration?: number;
  genre?: string | null;
  mood?: string | null;
  artwork?: AudiusArtwork | null;
  user?: AudiusUser | null;
  play_count?: number;
  favorite_count?: number;
  is_downloadable?: boolean;
  is_streamable?: boolean;
  is_stream_gated?: boolean;
  is_available?: boolean;
  permalink?: string | null;
  description?: string | null;
  release_date?: string | null;
  created_at?: string | null;
}

export interface AudiusPlaylist {
  id: string;
  playlist_name: string;
  description?: string | null;
  artwork?: AudiusArtwork | null;
  user?: AudiusUser | null;
  track_count?: number;
  is_album?: boolean;
  permalink?: string | null;
  tracks?: AudiusTrack[] | null;
}
