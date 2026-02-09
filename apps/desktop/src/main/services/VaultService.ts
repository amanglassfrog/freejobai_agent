import Store from 'electron-store';
import crypto from 'crypto';

interface PortalCredential {
    id: string;
    portal: string;
    username: string;
    password: string;
    isActive: boolean;
}

class VaultService {
    private store: Store;
    private encryptionKey: string;

    constructor() {
        this.store = new Store({
            name: 'vault',
            encryptionKey: 'freejobai-secure-vault-key-2024'
        });
        this.encryptionKey = 'freejobai-vault-encryption';
    }

    private encrypt(text: string): string {
        try {
            // Create a key from the encryption key (32 bytes for AES-256)
            const key = crypto.scryptSync(this.encryptionKey, 'salt', 32);
            const iv = crypto.randomBytes(16);
            const cipher = crypto.createCipheriv('aes-256-cbc', key, iv);
            let encrypted = cipher.update(text, 'utf8', 'hex');
            encrypted += cipher.final('hex');
            // Prepend IV to encrypted data
            return iv.toString('hex') + ':' + encrypted;
        } catch (error) {
            console.error('Encryption error:', error);
            throw error;
        }
    }

    private decrypt(encrypted: string): string {
        try {
            if (!encrypted) return '';

            // Handle legacy/unencrypted data gracefully
            if (!encrypted.includes(':')) {
                return encrypted;
            }

            // Split IV and encrypted data
            const parts = encrypted.split(':');
            if (parts.length !== 2 || !parts[0] || !parts[1]) {
                console.error('Invalid encrypted data format');
                return encrypted; // Return as-is if not encrypted properly
            }
            const iv = Buffer.from(parts[0], 'hex');
            const encryptedText = parts[1];
            const key = crypto.scryptSync(this.encryptionKey, 'salt', 32);
            const decipher = crypto.createDecipheriv('aes-256-cbc', key, iv);
            let decrypted = decipher.update(encryptedText, 'hex', 'utf8');
            decrypted += decipher.final('utf8');
            return decrypted;
        } catch (error) {
            console.error('Decryption error:', error);
            return encrypted; // Return as-is if decryption fails
        }
    }

    getCredentials(): PortalCredential[] {
        const encrypted = this.store.get('credentials', []) as any[];
        return encrypted.map(cred => ({
            ...cred,
            password: this.decrypt(cred.password)
        }));
    }

    saveCredential(credential: PortalCredential): void {
        const credentials = this.getCredentials();
        const encryptedCred = {
            ...credential,
            password: this.encrypt(credential.password)
        };
        credentials.push(encryptedCred);
        this.store.set('credentials', credentials);
    }

    deleteCredential(id: string): void {
        const credentials = this.getCredentials();
        const filtered = credentials.filter(c => c.id !== id);
        const encrypted = filtered.map(cred => ({
            ...cred,
            password: this.encrypt(cred.password)
        }));
        this.store.set('credentials', encrypted);
    }

    toggleCredential(id: string): void {
        const credentials = this.getCredentials();
        const updated = credentials.map(cred => {
            if (cred.id === id) {
                return { ...cred, isActive: !cred.isActive };
            }
            return cred;
        });
        const encrypted = updated.map(cred => ({
            ...cred,
            password: this.encrypt(cred.password)
        }));
        this.store.set('credentials', encrypted);
    }

    getActiveCredentials(portal?: string): PortalCredential[] {
        const credentials = this.getCredentials();
        return credentials.filter(c => c.isActive && (!portal || c.portal === portal));
    }
}

export const vaultService = new VaultService();
