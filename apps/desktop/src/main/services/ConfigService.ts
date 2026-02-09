import Store from 'electron-store';
import machineId from 'node-machine-id';
const { machineIdSync } = machineId;
import { app } from 'electron';

interface AppConfig {
    deviceId: string;
    osType: string;
    osArch: string;
    appVersion: string;
    authToken: string | null;
    permissions: {
        clipboard: boolean;
        fileSystem: boolean;
    };
    automation: {
        enabled: boolean;
        lastRun: string | null;
        emailEnabled: boolean;
    };
}

const store = new Store<AppConfig>();

export const ConfigService = {
    initialize() {
        if (!store.get('deviceId')) {
            store.set('deviceId', machineIdSync(true));
        }
        store.set('osType', process.platform);
        store.set('osArch', process.arch);
        store.set('appVersion', app.getVersion());

        if (!store.get('permissions')) {
            store.set('permissions', { clipboard: false, fileSystem: false });
        }

        if (!store.get('automation')) {
            store.set('automation', { enabled: false, lastRun: null, emailEnabled: false });
        }
    },

    getConfig(): AppConfig {
        return store.store;
    },

    getAutomation() {
        return store.get('automation');
    },

    setAutomation(enabled: boolean) {
        const current = store.get('automation');
        store.set('automation', { ...current, enabled });
    },

    setEmailAutomation(enabled: boolean) {
        const current = store.get('automation');
        // Ensure current object exists (if old config only had {enabled, lastRun})
        const safeCurrent = current || { enabled: false, lastRun: null };
        store.set('automation', { ...safeCurrent, emailEnabled: enabled });
    },

    setLastRun(date: string) {
        const current = store.get('automation');
        store.set('automation', { ...current, lastRun: date });
    },

    setAuthToken(token: string) {
        store.set('authToken', token);
    },

    getAuthToken(): string | null {
        return store.get('authToken');
    },

    updatePermission(type: 'clipboard' | 'fileSystem', granted: boolean) {
        const perms = store.get('permissions');
        perms[type] = granted;
        store.set('permissions', perms);
    },

    hasPermission(type: 'clipboard' | 'fileSystem'): boolean {
        return store.get('permissions')[type];
    }
};
