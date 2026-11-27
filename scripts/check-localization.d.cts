/** Types for the plain-Node localization audit so tests can import it. */
export interface LocalizationFinding {
	file: string;
	location: number | string;
	reason: string;
	text: string;
}
export function suspiciousText(value: string): string[];
export function audit(): LocalizationFinding[];
