import { describe, expect, it } from "vitest";
import {
  normalizeArtist,
  normalizeArtistDetail,
  normalizePlaylist,
  normalizeTrack,
} from "@/lib/audius/normalize";

const user = {
  id: "user-1",
  name: "Nova",
  handle: "nova",
  is_verified: true,
  follower_count: 1200,
  track_count: 14,
  profile_picture: {
    "150x150": "https://a.example/150.jpg",
    "480x480": "https://a.example/480.jpg",
    "1000x1000": "https://a.example/1000.jpg",
    mirrors: ["https://b.example"],
  },
};

describe("normalizeArtist", () => {
  it("normalizes profile fields and artwork", () => {
    expect(normalizeArtist(user)).toEqual({
      id: "user-1",
      name: "Nova",
      handle: "nova",
      verified: true,
      followerCount: 1200,
      trackCount: 14,
      avatar: {
        small: "https://a.example/150.jpg",
        medium: "https://a.example/480.jpg",
        large: "https://a.example/1000.jpg",
        mirrors: ["https://b.example"],
      },
    });
  });

  it("provides a safe fallback", () => {
    expect(normalizeArtist(null)).toMatchObject({
      id: "unknown",
      name: "Unknown artist",
      verified: false,
    });
  });
});

describe("normalizeTrack", () => {
  it("normalizes a full track", () => {
    const track = normalizeTrack({
      id: "track-1",
      title: "Afterglow",
      duration: 241,
      genre: "Electronic",
      mood: "Energized",
      user,
      play_count: 5000,
      favorite_count: 300,
      is_downloadable: true,
      is_streamable: true,
      is_available: true,
      permalink: "/nova/afterglow",
      release_date: "2026-01-01T00:00:00Z",
    });

    expect(track).toMatchObject({
      id: "track-1",
      title: "Afterglow",
      duration: 241,
      genre: "Electronic",
      playCount: 5000,
      isDownloadable: true,
      isStreamable: true,
      artist: { id: "user-1", name: "Nova" },
    });
  });

  it("marks gated tracks as not streamable", () => {
    expect(
      normalizeTrack({
        id: "track-2",
        title: "Locked",
        is_stream_gated: true,
        is_streamable: true,
      }).isStreamable,
    ).toBe(false);
  });
});

describe("normalizePlaylist", () => {
  it("normalizes a playlist with tracks", () => {
    const playlist = normalizePlaylist({
      id: "playlist-1",
      playlist_name: "Night drive",
      description: "Slow burners",
      user,
      track_count: 1,
      is_album: false,
      tracks: [{ id: "track-1", title: "Afterglow", duration: 241, user }],
    });

    expect(playlist).toMatchObject({
      id: "playlist-1",
      name: "Night drive",
      trackCount: 1,
      artist: { name: "Nova" },
      tracks: [{ id: "track-1", title: "Afterglow" }],
    });
  });
});

describe("normalizeArtistDetail", () => {
  it("adds bio and tracks", () => {
    const artist = normalizeArtistDetail(
      { ...user, bio: "Making warm electronic music.", location: "Lisbon" },
      [{ id: "track-1", title: "Afterglow", duration: 241, user }],
    );

    expect(artist).toMatchObject({
      name: "Nova",
      bio: "Making warm electronic music.",
      location: "Lisbon",
      tracks: [{ id: "track-1" }],
    });
  });
});
