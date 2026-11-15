import { getLanguage, setLanguage, subscribeLanguage } from "../i18n";
import { getSrdClasses } from "../data/srd";

// The UI layer (useLanguage / useLocalizedSrd) only re-reads these getters when
// subscribeLanguage fires, so testing the store + getters covers live switching
// without rendering (Jest stubs the Preact UI runtime).
describe("live language switching", () => {
	afterEach(() => setLanguage("en"));

	const bardName = () => getSrdClasses(getLanguage()).find((item) => item.id === "class-bard")?.name;

	test("notifies subscribers and swaps localized SRD text in place", () => {
		const seen: string[] = [];
		const unsubscribe = subscribeLanguage(() => seen.push(getLanguage()));

		expect(bardName()).toBe("Bard");

		setLanguage("de");
		expect(bardName()).toBe("Bard*in");

		setLanguage("en");
		expect(bardName()).toBe("Bard");

		unsubscribe();
		setLanguage("de");
		expect(seen).toEqual(["de", "en"]);
	});
});
