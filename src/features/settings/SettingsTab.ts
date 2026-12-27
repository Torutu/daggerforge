import { App, DropdownComponent, PluginSettingTab, Setting, SliderComponent, ToggleComponent } from "obsidian";
import type DaggerForgePlugin from "../../main";
import { DEFAULT_SETTINGS } from "../../types/index";
import { isLanguage, translate as t } from "../../i18n";

/** One settings row: its search metadata plus how to build its controls. */
interface SettingEntry {
	name: string;
	desc: string;
	build: (setting: Setting) => void;
}

export class DaggerForgeSettingsTab extends PluginSettingTab {
	private plugin: DaggerForgePlugin;
	private languageDropdown: DropdownComponent | null = null;
	private keywordToggle: ToggleComponent | null = null;
	private durationSlider: SliderComponent | null = null;

	constructor(app: App, plugin: DaggerForgePlugin) {
		super(app, plugin);
		this.plugin = plugin;
	}

	private entries(): SettingEntry[] {
		return [
			{
				name: t("settings.language.name"),
				desc: t("settings.language.description"),
				build: (setting) => this.buildLanguage(setting),
			},
			{
				name: t("settings.keywordHighlighting.name"),
				desc: t("settings.keywordHighlighting.description"),
				build: (setting) => this.buildKeywordHighlighting(setting),
			},
			{
				name: t("settings.rollDuration.name"),
				desc: t("settings.rollDuration.description"),
				build: (setting) => this.buildRollDuration(setting),
			},
			{
				name: t("settings.restore.name"),
				desc: t("settings.restore.description"),
				build: (setting) => this.buildRestoreDefaults(setting),
			},
		];
	}

	/**
	 * Obsidian 1.13+ renders the tab from these definitions (and indexes them
	 * for settings search); display() below is only used on older versions.
	 */
	getSettingDefinitions() {
		return this.entries().map((entry) => ({
			name: entry.name,
			desc: entry.desc,
			render: (setting: Setting) => {
				setting.setName(entry.name).setDesc(entry.desc);
				entry.build(setting);
			},
		}));
	}

	/** Fallback renderer for Obsidian versions older than 1.13. */
	display(): void {
		this.render();
	}

	private render(): void {
		const { containerEl } = this;
		containerEl.empty();

		for (const entry of this.entries()) {
			const setting = new Setting(containerEl).setName(entry.name).setDesc(entry.desc);
			entry.build(setting);
		}
	}

	private buildLanguage(setting: Setting): void {
		setting.addDropdown((dropdown) => {
			this.languageDropdown = dropdown;
			dropdown
				.addOption("en", "English")
				.addOption("de", "Deutsch")
				.addOption("fr", "Français")
				.setValue(this.plugin.settings.language)
				.onChange(async (value) => {
					this.plugin.settings.language = isLanguage(value) ? value : "en";
					await this.save();
					// Re-render so every label switches to the new language.
					this.render();
				});
		});
	}

	private buildKeywordHighlighting(setting: Setting): void {
		setting.addToggle((toggle) => {
			this.keywordToggle = toggle;
			toggle
				.setValue(this.plugin.settings.keywordHighlighting)
				.onChange(async (value) => {
					this.plugin.settings.keywordHighlighting = value;
					await this.save();
				});
		});
	}

	private buildRollDuration(setting: Setting): void {
		setting
			.addSlider((slider) => {
				this.durationSlider = slider;
				slider
					.setLimits(1, 10, 1)
					.setValue(this.plugin.settings.diceBadgeTooltipMs / 1000)
					.setDynamicTooltip()
					.onChange(async (value) => {
						this.plugin.settings.diceBadgeTooltipMs = value * 1000;
						await this.save();
					});
			})
			.addExtraButton((btn) =>
				btn
					.setIcon("reset")
					.setTooltip(t("settings.rollDuration.default", { seconds: DEFAULT_SETTINGS.diceBadgeTooltipMs / 1000 }))
					.onClick(async () => {
						this.plugin.settings.diceBadgeTooltipMs = DEFAULT_SETTINGS.diceBadgeTooltipMs;
						await this.save();
						this.syncControls();
					}),
			);
	}

	private buildRestoreDefaults(setting: Setting): void {
		setting.addButton((btn) =>
			btn
				.setButtonText(t("settings.restore.button"))
				.setWarning()
				.onClick(async () => {
					this.plugin.settings = { ...DEFAULT_SETTINGS };
					await this.save();
					this.syncControls();
				}),
		);
	}

	/** Pushes the saved values back into the rendered controls. */
	private syncControls(): void {
		this.languageDropdown?.setValue(this.plugin.settings.language);
		this.keywordToggle?.setValue(this.plugin.settings.keywordHighlighting);
		this.durationSlider?.setValue(this.plugin.settings.diceBadgeTooltipMs / 1000);
	}

	private async save(): Promise<void> {
		await this.plugin.dataManager.updateSettings(this.plugin.settings);
		this.plugin.applySettings();
	}
}
