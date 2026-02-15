import Adw from 'gi://Adw?version=1';
import Gtk from 'gi://Gtk?version=4.0';
import Gio from 'gi://Gio';

import * as ExtensionPreferences from 'resource:///org/gnome/shell/misc/extension.js';

export default class Preferences extends ExtensionPreferences {
    fillPreferencesWindow(window) {
        const settings = this.getSettings();

        const prefsPage = new Adw.PreferencesPage({
            name: 'general',
            title: 'General',
            icon_name: 'dialog-information-symbolic',
        });
        window.add(prefsPage);

        const prefsGroup = new Adw.PreferencesGroup({
            title: 'Preferences',
            description: `Configure ${this.metadata.name} according to your needs`,
        });
        prefsPage.add(prefsGroup);

        // Hide Activities
        const row1 = new Adw.ActionRow({
            title: 'Hide "Activities" button',
            subtitle: 'Whether to hide the "Activities" button on top panel',
        });
        prefsGroup.add(row1);

        const sw1 = new Gtk.Switch({ valign: Gtk.Align.CENTER });
        row1.add_suffix(sw1);
        row1.set_activatable_widget(sw1);

        settings.bind('hide-activities-button', sw1, 'active', Gio.SettingsBindFlags.DEFAULT);

        // Hide workspace index
        const row2 = new Adw.ActionRow({
            title: 'Hide workspace index',
            subtitle: 'Whether to hide the workspace index on top panel',
        });
        prefsGroup.add(row2);

        const sw2 = new Gtk.Switch({ valign: Gtk.Align.CENTER });
        row2.add_suffix(sw2);
        row2.set_activatable_widget(sw2);

        settings.bind('hide-workspace-index', sw2, 'active', Gio.SettingsBindFlags.DEFAULT);
    }
}
