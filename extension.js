import Clutter from 'gi://Clutter';
import St from 'gi://St';
import * as Main from 'resource:///org/gnome/shell/ui/main.js';
import { Extension } from 'resource:///org/gnome/shell/extensions/extension.js';

class Switcher {
    constructor(settings) {
        this._settings = settings;
        this._buttons = {};
    }

    addToPanel() {
        this._createButtonsContainer();
        Main.panel._leftBox.insert_child_at_index(this._buttonsContainer, 0);

        this._connectSettings();

        if (this._settings.get_boolean('hide-workspace-index')) {
            this._buttons.center?.hide();
        }

        if (this._settings.get_boolean('hide-activities-button')) {
            Main.panel.statusArea.activities?.hide();
        }
    }

    destroy() {
        if (this._activeWorkspaceUpdateSignal) {
            global.workspace_manager.disconnect(this._activeWorkspaceUpdateSignal);
            this._activeWorkspaceUpdateSignal = null;
        }

        this._buttonsContainer?.destroy();
        this._buttonsContainer = null;

        if (!Main.sessionMode.isLocked) {
            Main.panel.statusArea.activities?.show();
        }
    }

    _connectSettings() {
        this._settings.connect('changed::hide-activities-button', () => {
            const activities = Main.panel.statusArea.activities;
            if (!activities) return;

            if (this._settings.get_boolean('hide-activities-button')) activities.hide();
            else activities.show();
        });

        this._settings.connect('changed::hide-workspace-index', () => {
            if (this._settings.get_boolean('hide-workspace-index')) this._buttons.center?.hide();
            else this._buttons.center?.show();
        });
    }

    _createButtonsContainer() {
        this._buttons.left = this._getButton('media-playback-start-rtl-symbolic').button;
        this._buttons.left.connect('button-press-event', () => this._switchToWorkspace(-1));

        this._buttons.right = this._getButton('media-playback-start-symbolic').button;
        this._buttons.right.connect('button-press-event', () => this._switchToWorkspace(1));

        const centerButton = this._getButton(null, this._getActiveWorkspaceIndex());
        this._buttons.center = centerButton.button;
        this._buttons.center.connect('button-press-event', () => Main.overview.toggle());

        this._activeWorkspaceUpdateSignal = global.workspace_manager.connect(
            'active-workspace-changed',
            () => centerButton.label?.set_text(this._getActiveWorkspaceIndex())
        );

        this._buttonsContainer = new St.BoxLayout();
        this._buttonsContainer.add_child(this._buttons.left);
        this._buttonsContainer.add_child(this._buttons.center);
        this._buttonsContainer.add_child(this._buttons.right);
    }

    _getButton(iconName, labelText) {
        const button = new St.Bin({
            style_class: 'panel-button',
            reactive: true,
            can_focus: true,
            track_hover: true,
        });

        let icon = null;
        if (iconName) {
            icon = new St.Icon({
                icon_name: iconName,
                style_class: 'system-status-icon',
            });
            button.set_child(icon);
        }

        let label = null;
        if (labelText) {
            label = new St.Label({
                text: labelText,
                x_expand: true,
                y_align: Clutter.ActorAlign.CENTER,
                style: 'margin: 0 12px 0 12px;',
            });
            button.set_child(label);
        }

        return { button, icon, label };
    }

    _switchToWorkspace(offset) {
        const currentIndex = global.workspace_manager.get_active_workspace_index();
        const newIndex = currentIndex + offset;

        if (newIndex >= 0 && newIndex < global.workspace_manager.n_workspaces) {
            global.workspace_manager
                .get_workspace_by_index(newIndex)
                .activate(global.get_current_time());
        }
    }

    _getActiveWorkspaceIndex() {
        return String(global.workspace_manager.get_active_workspace_index() + 1);
    }
}

export default class WorkspaceSwitchButtonsExtension extends Extension {
    enable() {
        const settings = this.getSettings(); // <- statt ExtensionUtils.getSettings()
        this._switcher = new Switcher(settings);
        this._switcher.addToPanel();
    }

    disable() {
        this._switcher?.destroy();
        this._switcher = null;
    }
}
