// The newest stable release, or null while there is none. Set it to "1.0.0" on the day that release is public, and not
// before: every text about the state of the project and the install command of the wizard follow from it.
export const released: string | null = null;
// The text for the time before the first stable release, and the one for afterwards.
export const since = (before: string, after: string) =>
  released ? after : before;
export const status = since("Development preview", "Version " + released);
