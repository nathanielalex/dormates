import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  DEFAULT_HOUSE_FALLBACK_IMAGE,
  DEFAULT_PROPERTY_IMAGE,
  getAvatarImageSrc,
  getFallbackImageSrc,
  getPropertyPrimaryImage,
  getPropertySecondaryImages,
} from "@/lib/images";

function collectSourceFiles(dir: string): string[] {
  const results: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...collectSourceFiles(fullPath));
    } else if (entry.isFile() && /\.(ts|tsx)$/.test(entry.name)) {
      results.push(fullPath);
    }
  }
  return results;
}

describe("image helpers", () => {
  describe("getFallbackImageSrc", () => {
    it("returns trimmed source when valid", () => {
      expect(getFallbackImageSrc("  https://example.com/photo.jpg  ")).toBe(
        "https://example.com/photo.jpg"
      );
    });

    it("returns default fallback when source is empty, whitespace, null, or undefined", () => {
      expect(getFallbackImageSrc("")).toBe(DEFAULT_PROPERTY_IMAGE);
      expect(getFallbackImageSrc("   ")).toBe(DEFAULT_PROPERTY_IMAGE);
      expect(getFallbackImageSrc(null)).toBe(DEFAULT_PROPERTY_IMAGE);
      expect(getFallbackImageSrc(undefined)).toBe(DEFAULT_PROPERTY_IMAGE);
    });

    it("supports a custom fallback path", () => {
      expect(getFallbackImageSrc("", DEFAULT_HOUSE_FALLBACK_IMAGE)).toBe(
        DEFAULT_HOUSE_FALLBACK_IMAGE
      );
    });
  });

  describe("getPropertyPrimaryImage", () => {
    it("returns the first non-empty trimmed photo", () => {
      expect(
        getPropertyPrimaryImage([
          "",
          "  ",
          null,
          " https://example.com/a.jpg ",
          "https://example.com/b.jpg",
        ])
      ).toBe("https://example.com/a.jpg");
    });

    it("returns fallback when photos are missing, empty, or all blank", () => {
      expect(getPropertyPrimaryImage(undefined)).toBe(DEFAULT_PROPERTY_IMAGE);
      expect(getPropertyPrimaryImage(null)).toBe(DEFAULT_PROPERTY_IMAGE);
      expect(getPropertyPrimaryImage([])).toBe(DEFAULT_PROPERTY_IMAGE);
      expect(getPropertyPrimaryImage(["", "   ", undefined])).toBe(
        DEFAULT_PROPERTY_IMAGE
      );
    });
  });

  describe("getPropertySecondaryImages", () => {
    it("returns secondary photos after the primary up to maxCount", () => {
      expect(
        getPropertySecondaryImages([
          "https://example.com/1.jpg",
          "",
          " https://example.com/2.jpg ",
          "https://example.com/3.jpg",
          "https://example.com/4.jpg",
          "https://example.com/5.jpg",
        ])
      ).toEqual([
        "https://example.com/2.jpg",
        "https://example.com/3.jpg",
        "https://example.com/4.jpg",
      ]);
    });

    it("returns empty array for single photo, empty, null, undefined, or non-positive maxCount", () => {
      expect(getPropertySecondaryImages(["https://example.com/1.jpg"])).toEqual(
        []
      );
      expect(getPropertySecondaryImages([])).toEqual([]);
      expect(getPropertySecondaryImages(null)).toEqual([]);
      expect(getPropertySecondaryImages(undefined)).toEqual([]);
      expect(
        getPropertySecondaryImages(
          ["https://example.com/1.jpg", "https://example.com/2.jpg"],
          0
        )
      ).toEqual([]);
      expect(
        getPropertySecondaryImages(
          ["https://example.com/1.jpg", "https://example.com/2.jpg"],
          -2
        )
      ).toEqual([]);
    });
  });

  describe("getAvatarImageSrc", () => {
    it("returns trimmed url when present", () => {
      expect(getAvatarImageSrc("  https://example.com/avatar.png ")).toBe(
        "https://example.com/avatar.png"
      );
    });

    it("returns undefined for empty, whitespace, null, or undefined", () => {
      expect(getAvatarImageSrc("")).toBeUndefined();
      expect(getAvatarImageSrc("   ")).toBeUndefined();
      expect(getAvatarImageSrc(null)).toBeUndefined();
      expect(getAvatarImageSrc(undefined)).toBeUndefined();
    });
  });

  describe("public image asset integrity", () => {
    const publicDir = path.resolve(process.cwd(), "public");

    it("ensures default fallback constants exist in public/", () => {
      for (const imagePath of [
        DEFAULT_PROPERTY_IMAGE,
        DEFAULT_HOUSE_FALLBACK_IMAGE,
      ]) {
        const resolved = path.join(publicDir, imagePath.replace(/^\//, ""));
        expect(fs.existsSync(resolved), `Missing ${imagePath} in public/`).toBe(
          true
        );
      }
    });

    it("ensures all local root-relative image paths referenced in app/components/lib exist in public/", () => {
      const scanDirs = [
        path.resolve(process.cwd(), "src/app"),
        path.resolve(process.cwd(), "src/components"),
        path.resolve(process.cwd(), "src/lib"),
      ];
      const files = scanDirs.flatMap((dir) => collectSourceFiles(dir));
      const localImageRegex =
        /(["'`])(\/(?!\/)[a-zA-Z0-9._/-]+\.(?:jpg|jpeg|png|svg|webp|gif))\1/g;

      const missing: Array<{ file: string; asset: string }> = [];

      for (const filePath of files) {
        const content = fs.readFileSync(filePath, "utf8");
        for (const match of content.matchAll(localImageRegex)) {
          const assetPath = match[2];
          const resolved = path.join(publicDir, assetPath.replace(/^\//, ""));
          if (!fs.existsSync(resolved)) {
            missing.push({
              file: path.relative(process.cwd(), filePath),
              asset: assetPath,
            });
          }
        }
      }

      expect(missing).toEqual([]);
    });
  });
});
