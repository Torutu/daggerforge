import { ADVERSARIES, getAdversaries } from "../data/adversaries";
import { ENVIRONMENTS, getEnvironments } from "../data/environments";
import {
	SRD_CLASSES, SRD_ANCESTRIES, SRD_COMMUNITIES, SRD_DOMAIN_CARDS, SRD_TRANSFORMATIONS,
	SRD_CONSUMABLES,
	SRD_EQUIPMENT,
	SRD_ITEMS,
	BEASTFORMS,
	getSrdAncestries,
	getSrdClasses,
	getSrdCommunities,
	getSrdDomainCards,
	getSrdTransformations,
	getSrdConsumables,
	getSrdEquipment,
	getSrdItems,
} from "../data/srd";

import deClasses from "../data/srd/locales/de/classes.json";
import deAncestries from "../data/srd/locales/de/ancestries.json";
import deCommunities from "../data/srd/locales/de/communities.json";
import deDomains from "../data/srd/locales/de/domains.json";
import deItems from "../data/srd/locales/de/items.json";
import deConsumables from "../data/srd/locales/de/consumables.json";
import deEquipment from "../data/srd/locales/de/equipment.json";
import deHfClasses from "../data/srd/locales/de/hope-fear/classes.json";
import deHfAncestries from "../data/srd/locales/de/hope-fear/ancestries.json";
import deHfCommunities from "../data/srd/locales/de/hope-fear/communities.json";
import deHfDomains from "../data/srd/locales/de/hope-fear/domains.json";
import deHfItems from "../data/srd/locales/de/hope-fear/items.json";
import deHfConsumables from "../data/srd/locales/de/hope-fear/consumables.json";
import deHfEquipment from "../data/srd/locales/de/hope-fear/equipment.json";
import deHfTransformations from "../data/srd/locales/de/hope-fear/transformations.json";
import deAdversaries from "../data/locales/de/adversaries.json";
import deEnvironments from "../data/locales/de/environments.json";
import coreClasses from "../data/srd/classes.json";
import coreAncestries from "../data/srd/ancestries.json";
import coreCommunities from "../data/srd/communities.json";
import coreDomains from "../data/srd/domains.json";
import coreItems from "../data/srd/items.json";
import coreConsumables from "../data/srd/consumables.json";
import coreBeastforms from "../data/srd/beastforms.json";
import coreEquipment from "../data/srd/equipment.json";
import hfClasses from "../data/srd/hope-fear/classes.json";
import hfAncestries from "../data/srd/hope-fear/ancestries.json";
import hfCommunities from "../data/srd/hope-fear/communities.json";
import hfDomains from "../data/srd/hope-fear/domains.json";
import hfItems from "../data/srd/hope-fear/items.json";
import hfConsumables from "../data/srd/hope-fear/consumables.json";
import hfTransformations from "../data/srd/hope-fear/transformations.json";
import hfEquipment from "../data/srd/hope-fear/equipment.json";

type Identified = { id: string };
type Sourced = { source?: string };
type GearGroups = Record<"weapons" | "armor" | "wheelchairs", Identified[]>;

const DE_OVERLAYS: Record<string, [Identified[], Identified[]]> = {
	classes: [deClasses, deHfClasses],
	ancestries: [deAncestries, deHfAncestries],
	communities: [deCommunities, deHfCommunities],
	domains: [deDomains, deHfDomains],
	items: [deItems, deHfItems],
	consumables: [deConsumables, deHfConsumables],
};

const CANONICAL_RECORDS: Record<"core" | "hope-fear", { records: Sourced[][]; equipment: Record<string, Sourced[]> }> = {
	core: {
		records: [coreClasses, coreAncestries, coreCommunities, coreDomains, coreItems, coreConsumables, coreBeastforms],
		equipment: coreEquipment,
	},
	"hope-fear": {
		records: [hfClasses, hfAncestries, hfCommunities, hfDomains, hfItems, hfConsumables, hfTransformations],
		equipment: hfEquipment,
	},
};

function uniqueIds(items: Array<{ id: string }>): boolean {
	return new Set(items.map((item) => item.id)).size === items.length;
}

describe("SRD 2.0 bundled content", () => {
	test("raw German overlays cover every canonical id exactly once", () => {
		const groups = {
			classes: SRD_CLASSES, ancestries: SRD_ANCESTRIES, communities: SRD_COMMUNITIES,
			domains: SRD_DOMAIN_CARDS, items: SRD_ITEMS, consumables: SRD_CONSUMABLES,
		};
		for (const [name, originals] of Object.entries(groups)) {
			const [core, expansion] = DE_OVERLAYS[name];
			expect([...core, ...expansion].map(x => x.id).sort()).toEqual(originals.map(x => x.id).sort());
		}
		const transformations: Identified[] = deHfTransformations;
		expect(transformations.map(x => x.id).sort()).toEqual(SRD_TRANSFORMATIONS.map(x => x.id).sort());
		const adversaries: Identified[] = deAdversaries;
		const environments: Identified[] = deEnvironments;
		expect(adversaries.map(x => x.id).sort()).toEqual(ADVERSARIES.map(x => x.id).sort());
		expect(environments.map(x => x.id).sort()).toEqual(ENVIRONMENTS.map(x => x.id).sort());
		const coreGear: GearGroups = deEquipment;
		const expansionGear: GearGroups = deHfEquipment;
		for (const group of ["weapons", "armor", "wheelchairs"] as const) {
			expect([...coreGear[group], ...expansionGear[group]].map(x => x.id).sort()).toEqual(SRD_EQUIPMENT[group].map(x => x.id).sort());
		}
	});
	test("localized adversaries preserve all filter and mechanical fields", () => {
		const fields = ["id", "tier", "type", "source", "difficulty", "thresholdMajor", "thresholdSevere", "hp", "stress", "atk", "weaponRange", "weaponDamage", "count"] as const;
		const german = getAdversaries("de");
		for (const [index, original] of ADVERSARIES.entries()) {
			for (const field of fields) expect(german[index][field]).toEqual(original[field]);
			expect(german[index].features.map(f => f.type)).toEqual(original.features.map(f => f.type));
		}
	});

	test("localized environments preserve filters, difficulty and countdowns", () => {
		const german = getEnvironments("de");
		for (const [index, original] of ENVIRONMENTS.entries()) {
			for (const field of ["id", "type", "tier", "source", "difficulty", "countdowns"] as const) {
				expect(german[index][field]).toEqual(original[field]);
			}
			expect(german[index].features.map(f => f.type)).toEqual(original.features.map(f => f.type));
		}
	});

	test("known records change visible text while ids and mechanics stay stable", () => {
		const enClass = getSrdClasses("en").find((item) => item.id === "class-bard")!;
		const deClass = getSrdClasses("de").find((item) => item.id === "class-bard")!;
		expect(deClass.id).toBe(enClass.id);
		expect(deClass.name).not.toBe(enClass.name);
		expect({ evasion: deClass.stats.evasion, hp: deClass.stats.hp }).toEqual({
			evasion: enClass.stats.evasion,
			hp: enClass.stats.hp,
		});

		const cardId = "domain-card-arcana-1-rune-ward";
		const enCard = getSrdDomainCards("en").find((item) => item.id === cardId)!;
		const deCard = getSrdDomainCards("de").find((item) => item.id === cardId)!;
		expect(deCard.id).toBe(enCard.id);
		expect(deCard.name).not.toBe(enCard.name);
		expect(deCard.text).not.toBe(enCard.text);
		expect({ level: deCard.level, recallCost: deCard.recallCost }).toEqual({
			level: enCard.level,
			recallCost: enCard.recallCost,
		});

		const enAdversary = getAdversaries("en").find((item) => item.id === "SA001")!;
		const deAdversary = getAdversaries("de").find((item) => item.id === "SA001")!;
		expect(deAdversary.id).toBe(enAdversary.id);
		expect(deAdversary.name).not.toBe(enAdversary.name);
		expect(deAdversary.difficulty).toBe(enAdversary.difficulty);

		const enEnvironment = getEnvironments("en").find((item) => item.id === "CE001")!;
		const deEnvironment = getEnvironments("de").find((item) => item.id === "CE001")!;
		expect(deEnvironment.id).toBe(enEnvironment.id);
		expect(deEnvironment.name).not.toBe(enEnvironment.name);
		expect(deEnvironment.difficulty).toBe(enEnvironment.difficulty);
	});
	test("includes Core, Hope & Fear, and the existing adventure content", () => {
		expect(ADVERSARIES).toHaveLength(289);
		expect(ENVIRONMENTS).toHaveLength(51);
		expect(ADVERSARIES.filter((item) => item.source === "hope-fear")).toHaveLength(121);
		expect(ENVIRONMENTS.filter((item) => item.source === "hope-fear")).toHaveLength(25);
		expect(uniqueIds(ADVERSARIES)).toBe(true);
		expect(uniqueIds(ENVIRONMENTS)).toBe(true);
	});

	test("includes all added Hope & Fear equipment and loot", () => {
		expect(SRD_EQUIPMENT.weapons).toHaveLength(312);
		expect(SRD_EQUIPMENT.armor).toHaveLength(70);
		expect(SRD_EQUIPMENT.wheelchairs).toHaveLength(12);
		expect(SRD_ITEMS).toHaveLength(121);
		expect(SRD_CONSUMABLES).toHaveLength(121);
		expect(uniqueIds(SRD_EQUIPMENT.weapons)).toBe(true);
		expect(uniqueIds(SRD_EQUIPMENT.armor)).toBe(true);
		expect(uniqueIds(SRD_ITEMS)).toBe(true);
		expect(uniqueIds(SRD_CONSUMABLES)).toBe(true);
	});

	test("labels every canonical SRD record with its source", () => {
		const expectSources = <T extends { source: string }>(items: T[], core: number, hopeFear: number) => {
			expect(items.filter(item => item.source === "core")).toHaveLength(core);
			expect(items.filter(item => item.source === "hope-fear")).toHaveLength(hopeFear);
			expect(items.every(item => item.source === "core" || item.source === "hope-fear")).toBe(true);
		};
		expectSources(SRD_CLASSES, 9, 4);
		expectSources(SRD_CLASSES.flatMap(item => item.subclasses), 18, 8);
		expectSources(SRD_ANCESTRIES, 18, 6);
		expectSources(SRD_COMMUNITIES, 9, 6);
		expectSources(SRD_DOMAIN_CARDS, 189, 21);
		expectSources(SRD_TRANSFORMATIONS, 0, 6);
		expectSources(SRD_EQUIPMENT.weapons, 192, 120);
		expectSources(SRD_EQUIPMENT.armor, 34, 36);
		expectSources(SRD_EQUIPMENT.wheelchairs, 12, 0);
		expectSources(SRD_ITEMS, 60, 61);
		expectSources(SRD_CONSUMABLES, 60, 61);
		expectSources(BEASTFORMS, 24, 0);
	});

	test("stores source labels in every canonical JSON record", () => {
		for (const source of ["core", "hope-fear"] as const) {
			const { records: groups, equipment } = CANONICAL_RECORDS[source];
			for (const records of groups) {
				expect(records.length).toBeGreaterThan(0);
				expect(records.every(item => item.source === source)).toBe(true);
			}
			for (const records of Object.values(equipment)) {
				expect(records.every(item => item.source === source)).toBe(true);
			}
		}
	});

	test("German overlays cannot replace canonical source labels", () => {
		const pairs = [
			[SRD_CLASSES, getSrdClasses("de")],
			[SRD_ANCESTRIES, getSrdAncestries("de")],
			[SRD_COMMUNITIES, getSrdCommunities("de")],
			[SRD_DOMAIN_CARDS, getSrdDomainCards("de")],
			[SRD_TRANSFORMATIONS, getSrdTransformations("de")],
			[SRD_ITEMS, getSrdItems("de")],
			[SRD_CONSUMABLES, getSrdConsumables("de")],
		] as const;
		for (const [canonical, localized] of pairs) {
			expect(localized.map(item => item.source)).toEqual(canonical.map(item => item.source));
		}
		const equipment = getSrdEquipment("de");
		for (const kind of ["weapons", "armor", "wheelchairs"] as const) {
			expect(equipment[kind].map(item => item.source)).toEqual(SRD_EQUIPMENT[kind].map(item => item.source));
		}
	});

	test("German overlays keep stable ids and mechanical values", () => {
		const deAdversaries = getAdversaries("de");
		const deEnvironments = getEnvironments("de");
		const deEquipment = getSrdEquipment("de");
		const deItems = getSrdItems("de");
		const deConsumables = getSrdConsumables("de");

		expect(deAdversaries.map((item) => item.id)).toEqual(ADVERSARIES.map((item) => item.id));
		expect(deAdversaries.map((item) => item.weaponDamage)).toEqual(ADVERSARIES.map((item) => item.weaponDamage));
		expect(deEnvironments.map((item) => item.id)).toEqual(ENVIRONMENTS.map((item) => item.id));
		expect(deEnvironments.map((item) => item.difficulty)).toEqual(ENVIRONMENTS.map((item) => item.difficulty));
		expect(deEquipment.weapons.map((item) => item.id)).toEqual(SRD_EQUIPMENT.weapons.map((item) => item.id));
		expect(deEquipment.weapons.map((item) => item.damage)).toEqual(SRD_EQUIPMENT.weapons.map((item) => item.damage));
		expect(deItems.map((item) => item.id)).toEqual(SRD_ITEMS.map((item) => item.id));
		expect(deConsumables.map((item) => item.id)).toEqual(SRD_CONSUMABLES.map((item) => item.id));
	});
});
