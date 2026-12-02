import { teamAvatarImage, type TeamLogoId } from "./team-avatars";

/**
 * Each team is a jersey color.
 * `badge` is the solid jersey fill with a readable text color,
 * `bg` is the pale tint of the same color for quiet backgrounds.
 */
export interface TeamTheme {
  badge: string;
  bg: string;
  border: string;
  text: string;
  accent: string;
  image: string;
}

type TeamPalette = Omit<TeamTheme, "image"> & {
  fallbackAvatar: TeamLogoId;
};

const TEAM_THEMES: TeamPalette[] = [
  {
    badge: "bg-tiger text-ink",
    bg: "bg-tiger-tint",
    border: "border-ink",
    text: "text-ink",
    accent: "bg-tiger",
    fallbackAvatar: "cat",
  },
  {
    badge: "bg-lion text-ink",
    bg: "bg-lion-tint",
    border: "border-ink",
    text: "text-ink",
    accent: "bg-lion",
    fallbackAvatar: "bear",
  },
  {
    badge: "bg-shark text-white",
    bg: "bg-shark-tint",
    border: "border-ink",
    text: "text-ink",
    accent: "bg-shark",
    fallbackAvatar: "dolphin",
  },
  {
    badge: "bg-eagle text-white",
    bg: "bg-eagle-tint",
    border: "border-ink",
    text: "text-ink",
    accent: "bg-eagle",
    fallbackAvatar: "eagle",
  },
];

export function getTeamTheme(
  position: number,
  teamName?: string,
  avatar?: string
): TeamTheme {
  const lower = (teamName ?? "").toLowerCase();
  let base = TEAM_THEMES[position % TEAM_THEMES.length];
  if (lower.includes("tiger")) base = TEAM_THEMES[0];
  else if (lower.includes("lion")) base = TEAM_THEMES[1];
  else if (lower.includes("shark")) base = TEAM_THEMES[2];
  else if (lower.includes("eagle")) base = TEAM_THEMES[3];

  const { fallbackAvatar, ...theme } = base;
  return { ...theme, image: teamAvatarImage(avatar, fallbackAvatar) };
}
