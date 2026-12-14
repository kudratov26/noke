import { afterEach, describe, expect, it, vi } from "vitest";
import { shuffleTracks } from "./shuffle";

afterEach(() => {
  vi.restoreAllMocks();
});

describe("shuffleTracks", () => {
  it("returns a permutation without mutating the source", () => {
    const source = [1, 2, 3, 4, 5];
    const result = shuffleTracks(source);
    expect(source).toEqual([1, 2, 3, 4, 5]);
    expect(result).toHaveLength(5);
    expect([...result].sort()).toEqual([1, 2, 3, 4, 5]);
  });

  it("reorders deterministically for a fixed random source", () => {
    vi.spyOn(Math, "random").mockReturnValue(0);
    expect(shuffleTracks([1, 2, 3, 4])).toEqual([2, 3, 4, 1]);
  });

  it("handles empty and single-item lists", () => {
    expect(shuffleTracks([])).toEqual([]);
    expect(shuffleTracks(["only"])).toEqual(["only"]);
  });
});
