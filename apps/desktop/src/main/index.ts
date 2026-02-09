import { app, BrowserWindow, ipcMain, shell } from 'electron';
import path from 'path';
import { ConfigService } from './services/ConfigService.js';
import { AIOrchestrator } from './services/AIOrchestrator.js';

// Protocol registration
const PROTOCOL = 'freejobai';
if (process.defaultApp) {
    const firstArg = process.argv[1];
    if (process.argv.length >= 2 && firstArg) {
        app.setAsDefaultProtocolClient(PROTOCOL, process.execPath, [path.resolve(firstArg)]);
    }
} else {
    app.setAsDefaultProtocolClient(PROTOCOL);
}

let mainWindow: BrowserWindow | null = null;
let aiOrchestrator: AIOrchestrator | null = null;

// Initialize services and handlers ONCE
async function setupAppHandlers() {
    // 1. Initialize Services
    ConfigService.initialize();
    // AIOrchestrator setup moved to createWindow to access mainWindow instance

    // 2. Handle System Info Request
    ipcMain.handle('get-system-info', () => ConfigService.getConfig());
    ipcMain.handle('get-auth-status', () => !!ConfigService.getAuthToken());
    ipcMain.handle('get-auth-token', () => ConfigService.getAuthToken());

    ipcMain.on('open-login-browser', () => {
        console.log('🔓 Opening login browser at http://localhost:3000/login/desktop');
        shell.openExternal('http://localhost:3000/login/desktop');
    });

    ipcMain.on('logout', () => {
        // Clear auth token
        ConfigService.setAuthToken('');
        // Clear cookies
        const ses = mainWindow?.webContents.session;
        ses?.clearStorageData({ storages: ['cookies'] });
        console.log('User logged out');

        // Reload to show login screen
        if (process.env.NODE_ENV === 'development') {
            mainWindow?.loadFile(path.join(app.getAppPath(), 'dist/renderer/index.html'));
        } else {
            mainWindow?.loadFile(path.join(app.getAppPath(), 'dist/renderer/index.html'));
        }
    });

    // Vault Handlers
    ipcMain.handle('vault:get-credentials', async () => {
        const { vaultService } = await import('./services/VaultService.js');
        return vaultService.getCredentials();
    });

    ipcMain.handle('vault:save-credential', async (_event, credential) => {
        const { vaultService } = await import('./services/VaultService.js');
        vaultService.saveCredential(credential);
    });

    ipcMain.handle('vault:delete-credential', async (_event, id) => {
        const { vaultService } = await import('./services/VaultService.js');
        vaultService.deleteCredential(id);
    });

    ipcMain.handle('vault:toggle-credential', async (_event, id) => {
        const { vaultService } = await import('./services/VaultService.js');
        vaultService.toggleCredential(id);
    });
}

async function createWindow() {
    const preloadPath = path.join(app.getAppPath(), 'dist/main/preload.js');
    console.log('📂 App path:', app.getAppPath());
    console.log('📄 Preload path:', preloadPath);

    mainWindow = new BrowserWindow({
        width: 1200,
        height: 800,
        titleBarStyle: 'hiddenInset',
        webPreferences: {
            preload: preloadPath,
            contextIsolation: true,
            nodeIntegration: false,
        },
    });

    // Initialize AI Orchestrator with the window
    if (!aiOrchestrator) {
        aiOrchestrator = new AIOrchestrator(mainWindow);
        aiOrchestrator.setupHandlers();
    } else {
        aiOrchestrator.updateWindow(mainWindow);
    }

    // 3. Routing Logic: Mandatory Auth
    // We now always load the native renderer. It will decide whether to show Login or Dashboard.
    const htmlPath = path.join(app.getAppPath(), 'dist/renderer/index.html');
    console.log('Loading native renderer from:', htmlPath);

    if (process.env.NODE_ENV === 'development') {
        mainWindow.loadFile(htmlPath);
    } else {
        mainWindow.loadFile(htmlPath);
    }

    // Open DevTools to see console logs
    mainWindow.webContents.openDevTools();

    mainWindow.on('closed', () => {
        mainWindow = null;
    });
}

// Deep Linking Handler
app.on('open-url', (event, url) => {
    event.preventDefault();
    handleDeepLink(url);
});

function handleDeepLink(url: string) {
    const parsedUrl = new URL(url);
    if (parsedUrl.hostname === 'auth') {
        const token = parsedUrl.searchParams.get('token');
        if (token && mainWindow) {
            ConfigService.setAuthToken(token);
            mainWindow.webContents.send('auth-success', { authenticated: true });

            // Set session cookie for localhost to enable seamless auth
            const cookie = {
                url: 'http://localhost:3000',
                name: 'next-auth.session-token', // Standard dev cookie name
                value: token,
                path: '/',
                expirationDate: Math.floor(Date.now() / 1000) + (30 * 24 * 60 * 60) // 30 days
            };

            mainWindow.webContents.session.cookies.set(cookie).then(() => {
                console.log('Session cookie set successfully');
                // Reload native UI - it will detect the new token via IPC
                if (process.env.NODE_ENV === 'development') {
                    mainWindow?.loadFile(path.join(app.getAppPath(), 'dist/renderer/index.html'));
                } else {
                    mainWindow?.loadFile(path.join(app.getAppPath(), 'dist/renderer/index.html'));
                }
            }).catch((err) => {
                console.error('Failed to set session cookie:', err);
                // Fallback load native UI
                mainWindow?.loadFile(path.join(app.getAppPath(), 'dist/renderer/index.html'));
            });

            console.log('Successfully authenticated via deep link');
        }
    }
}

// OS Specific behavior for deep links (Windows/Linux)
const gotTheLock = app.requestSingleInstanceLock();
if (!gotTheLock) {
    app.quit();
} else {
    app.on('second-instance', (event, commandLine) => {
        if (mainWindow) {
            if (mainWindow?.isMinimized()) mainWindow?.restore();
            mainWindow?.focus();
        }
        // commandLine contains the deep link on Windows/Linux
        const url = commandLine.pop();
        if (url?.startsWith(`${PROTOCOL}://`)) {
            handleDeepLink(url);
        }
    });

    app.on('ready', async () => {
        await setupAppHandlers();
        createWindow();
    });
}

app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') app.quit();
});

app.on('activate', () => {
    if (mainWindow === null) createWindow();
});
