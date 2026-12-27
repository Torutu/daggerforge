import { getAdversaries } from "../data/adversaries";
import { getEnvironments } from "../data/environments";
import {
	getBeastforms,
	getSrdClasses,
	getSrdConsumables,
	getSrdDomainCards,
	getSrdEquipment,
	getSrdItems,
} from "../data/srd";

function share<T extends { name: string }>(english: T[], french: T[]): number {
	return french.filter((item, i) => item.name !== english[i].name).length / english.length;
}

describe("French content", () => {
	test("keeps the same ids and order as English and translates most names", () => {
		const sets: Array<[string, Array<{ id: string; name: string }>, Array<{ id: string; name: string }>]> = [
			["adversaries", getAdversaries("en"), getAdversaries("fr")],
			["environments", getEnvironments("en"), getEnvironments("fr")],
			["classes", getSrdClasses("en"), getSrdClasses("fr")],
			["domain cards", getSrdDomainCards("en"), getSrdDomainCards("fr")],
			["items", getSrdItems("en"), getSrdItems("fr")],
			["consumables", getSrdConsumables("en"), getSrdConsumables("fr")],
		];
		for (const [label, en, fr] of sets) {
			expect({ label, ids: fr.map((x) => x.id) }).toEqual({ label, ids: en.map((x) => x.id) });
			expect({ label, translated: share(en, fr) > 0.6 }).toEqual({ label, translated: true });
		}
	});

	test("translates equipment and beastforms", () => {
		const en = getSrdEquipment("en");
		const fr = getSrdEquipment("fr");
		expect(fr.weapons.map((x) => x.id)).toEqual(en.weapons.map((x) => x.id));
		expect(fr.armor.map((x) => x.id)).toEqual(en.armor.map((x) => x.id));
		expect(getBeastforms("fr")).toHaveLength(getBeastforms("en").length);
		expect(getBeastforms("fr")[0].name).not.toBe(getBeastforms("en")[0].name);
	});
});
