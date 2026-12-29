export interface Options {
  /** Skip words containing any uppercase letters. Defaults to false. */
  lowercaseOnly?: boolean;
  /** Preserve exact, case-sensitive matches of these whole words or phrases. */
  exceptions?: readonly string[];
}

// The single-argument overloads allow passing either function directly to `map`.
export function toUS(text: string): string;
export function toUS(text: string, options?: Options): string;

export function toGB(text: string): string;
export function toGB(text: string, options?: Options): string;
