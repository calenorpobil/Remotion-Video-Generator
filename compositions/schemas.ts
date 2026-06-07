import { z } from "zod";

/**
 * Schema for a single slide
 * All slides have the same structure for simplicity
 */
export const slideSchema = z.object({
  type: z.enum(["intro", "content", "outro"]).describe("Type of slide"),
  duration: z.number().min(1).max(30).describe("Duration in seconds"),
  text: z.string().describe("Main text (title for intro/outro, caption for content)"),
  subtitle: z.string().optional().describe("Subtitle (only for intro/outro)"),
  image: z.string().describe("Image path (relative to public/)"),
});

/**
 * Main schema for video props
 * Contains all slides and configuration
 */
export const videoPropsSchema = z.object({
  slides: z.array(slideSchema).describe("Video slides in order"),
  audio: z.string().optional().describe("Background audio file path"),
  logo: z.string().describe("Logo image path"),
});

/**
 * TypeScript type inferred from the schema
 */
export type VideoProps = z.infer<typeof videoPropsSchema>;

/**
 * TypeScript type for a single slide
 */
export type Slide = z.infer<typeof slideSchema>;