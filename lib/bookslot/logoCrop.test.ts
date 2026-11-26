import { describe, expect, it } from "vitest";
import {
  clampLogoCrop,
  initialLogoCrop,
  logoCropScale,
  maxLogoCropScale,
  panLogoCrop,
  setLogoCropScale,
} from "./logoCrop";

describe("initialLogoCrop", () => {
  it("centers the largest square on a landscape photo", () => {
    expect(initialLogoCrop(2000, 1000)).toEqual({
      imageWidth: 2000,
      imageHeight: 1000,
      x: 500,
      y: 0,
      size: 1000,
    });
  });

  it("centers the largest square on a portrait photo", () => {
    expect(initialLogoCrop(800, 1200)).toEqual({
      imageWidth: 800,
      imageHeight: 1200,
      x: 0,
      y: 200,
      size: 800,
    });
  });
});

describe("setLogoCropScale", () => {
  it("zooms toward the current center and stays in bounds", () => {
    const start = initialLogoCrop(2000, 1000);
    const zoomed = setLogoCropScale(start, 2, 128);
    expect(zoomed.size).toBe(500);
    expect(zoomed.x).toBe(750);
    expect(zoomed.y).toBe(250);
    expect(logoCropScale(zoomed)).toBe(2);
  });

  it("cannot zoom out past the covering square", () => {
    const start = initialLogoCrop(2000, 1000);
    expect(setLogoCropScale(start, 0.2, 128).size).toBe(1000);
  });
});

describe("panLogoCrop", () => {
  it("follows a rightward drag and clamps at the edge", () => {
    const zoomed = setLogoCropScale(initialLogoCrop(2000, 1000), 2, 128);
    const panned = panLogoCrop(zoomed, 400, 0);
    expect(panned.x).toBe(350);
    expect(panLogoCrop(zoomed, 10_000, 0).x).toBe(0);
  });
});

describe("clampLogoCrop", () => {
  it("keeps the window inside the image", () => {
    const clamped = clampLogoCrop({
      imageWidth: 400,
      imageHeight: 300,
      x: -20,
      y: 900,
      size: 300,
    });
    expect(clamped.x).toBe(0);
    expect(clamped.y).toBe(0);
    expect(clamped.size).toBe(300);
  });
});

describe("maxLogoCropScale", () => {
  it("lets a large photo zoom until the crop is 128px", () => {
    expect(maxLogoCropScale(1280, 720, 128)).toBe(720 / 128);
  });
});
