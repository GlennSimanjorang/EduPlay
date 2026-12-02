import { questionImagePath } from "./question-images";

export const TEAM_LOGO_OPTIONS = [
  "cat",
  "bear",
  "dolphin",
  "eagle",
  "alligator",
  "alpaca",
  "fox",
  "penguin",
  "rabbit",
  "kangaroo",
  "elephant",
  "whale",
] as const;

export type TeamLogoId = (typeof TEAM_LOGO_OPTIONS)[number];

const TEAM_LOGO_IDS = new Set<string>(TEAM_LOGO_OPTIONS);

function isTeamLogoId(avatar: string): avatar is TeamLogoId {
  return TEAM_LOGO_IDS.has(avatar);
}

export function teamAvatarImage(
  avatar?: string,
  fallback: TeamLogoId = "cat"
): string {
  const imageId = avatar && isTeamLogoId(avatar) ? avatar : fallback;

  return questionImagePath(imageId);
}
