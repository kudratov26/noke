import { describe, expect, it } from "vitest";
import { formatCount, formatDuration, formatTotalDuration } from "@/lib/format";

describe("formatDuration", () => {
  it("formats minutes and seconds", () => {
    expect(formatDuration(0)).toBe("0:00");
    expect(formatDuration(9)).toBe("0:09");
    expect(formatDuration(125)).toBe("2:05");
  });

  it("formats hours", () => {
    expect(formatDuration(3725)).toBe("1:02:05");
  });

  it("handles invalid values", () => {
    expect(formatDuration(Number.NaN)).toBe("0:00");
    expect(formatDuration(-4)).toBe("0:00");
  });
});

describe("formatCount", () => {
  it("uses compact notation", () => {
    expect(formatCount(999)).toBe("999");
    expect(formatCount(1200)).toBe("1.2K");
  });
});

describe("formatTotalDuration", () => {
  it("describes a playlist length", () => {
    expect(formatTotalDuration(125)).toBe("2 min");
    expect(formatTotalDuration(3900)).toBe("1 hr 5 min");
  });
});
