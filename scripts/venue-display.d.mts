export function artOff(venue: unknown): boolean;
export function logoOff(venue: unknown): boolean;
export function isPlainVenue(venue: unknown): boolean;
export function matchVenueKey(text: string | undefined | null, venues: Record<string, unknown>): string | null;
export function storyVenueKey(story: unknown, venues: Record<string, unknown>): string | null;
export function isPlainStory(story: unknown, venues: Record<string, unknown>): boolean;
export function plainStory<T>(story: T): T;
export function applyVenueDisplay<T>(episode: T, venues: Record<string, unknown>): T;
