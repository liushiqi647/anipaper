import { z } from "zod";

export const wallpaperInputSchema = z
  .object({
    title: z.string().min(1),
    slug: z.string().min(1).transform((v) => v.trim().toLowerCase().replace(/\s+/g, "-")),
    description: z.string().optional(),
    categoryId: z.string().min(1),
    tagIds: z.array(z.string()).default([]),
    sourceType: z.enum(["ORIGINAL", "LICENSED", "REPOSTED", "AI_GENERATED"]),
    sourceAuthor: z.string().optional(),
    sourceUrl: z.string().url().optional(),
    sourceNote: z.string().optional(),
    pointPrice: z.number().int().min(0).default(10),
  })
  .superRefine((data, ctx) => {
    if (
      (data.sourceType === "LICENSED" || data.sourceType === "REPOSTED") &&
      !data.sourceUrl &&
      !data.sourceNote
    ) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: "sourceUrl or sourceNote required" });
    }
  });

export type WallpaperInput = z.infer<typeof wallpaperInputSchema>;
