import imaps from 'imap-simple';
import { simpleParser } from 'mailparser';
import nodemailer from 'nodemailer';

export interface EmailCredential {
    user: string;
    pass: string;
    host?: string;
    port?: number;
}

export interface InterviewLead {
    id: string;
    subject: string;
    from: string;
    date: Date;
    snippet: string;
    body?: string; // Full body for AI drafting
}

export class EmailMonitor {
    private static getConfig(cred: EmailCredential) {
        let host = cred.host;
        let port = cred.port || 993;

        // Auto-detect host if not provided
        if (!host) {
            if (cred.user.includes('@gmail.com')) host = 'imap.gmail.com';
            else if (cred.user.includes('@outlook.com') || cred.user.includes('@hotmail.com')) host = 'imap-mail.outlook.com';
            else if (cred.user.includes('@yahoo.com')) host = 'imap.mail.yahoo.com';
            else host = 'imap.gmail.com'; // Default fallback
        }

        return {
            imap: {
                user: cred.user,
                password: cred.pass,
                host: host,
                port: port,
                tls: true,
                authTimeout: 10000,
                tlsOptions: { rejectUnauthorized: false }
            }
        };
    }

    private static getSMTPConfig(cred: EmailCredential) {
        let host = '';
        if (cred.user.includes('@gmail.com')) host = 'smtp.gmail.com';
        else if (cred.user.includes('@outlook.com') || cred.user.includes('@hotmail.com')) host = 'smtp-mail.outlook.com';
        else if (cred.user.includes('@yahoo.com')) host = 'smtp.mail.yahoo.com';
        else host = 'smtp.gmail.com'; // Default fallback

        return {
            host: host,
            port: 465,
            secure: true,
            auth: {
                user: cred.user,
                pass: cred.pass
            }
        };
    }

    static async checkForInterviews(cred: EmailCredential): Promise<InterviewLead[]> {
        console.log(`📧 Checking emails for ${cred.user}...`);

        try {
            const config = this.getConfig(cred);
            const connection = await imaps.connect(config);
            await connection.openBox('INBOX');

            // Search query: Today ONLY (Midnight onwards)
            const today = new Date();
            today.setHours(0, 0, 0, 0); // Start of today

            const searchCriteria = [
                ['SINCE', today]
            ];

            const fetchOptions = {
                bodies: [''], // Fetch whole message
                markSeen: false
            };

            const messages = await connection.search(searchCriteria, fetchOptions);
            console.log(`📧 Found ${messages.length} recent messages`);

            const leads: InterviewLead[] = [];
            const keywords = ['interview', 'shortlist', 'schedule', 'technical round', 'hr round', 'assessment', 'confirmation', 'video call', 'google meet'];

            for (const item of messages) {
                const raw = item.parts.find((p: any) => p.which === '')?.body || '';
                const parsed = await simpleParser(raw);

                const subject = parsed.subject || '';
                const from = parsed.from?.text || '';
                const date = parsed.date || new Date();
                const body = parsed.text || parsed.textAsHtml || '';

                // Check subject keywords
                const subjectLower = subject.toLowerCase();
                const bodyLower = body.toLowerCase();
                const isRelevant = keywords.some(k => subjectLower.includes(k) || bodyLower.includes(k));

                if (isRelevant) {
                    leads.push({
                        id: item.attributes.uid.toString(),
                        subject,
                        from,
                        date,
                        body,
                        snippet: body.substring(0, 200).replace(/\n/g, ' ') + '...'
                    });
                }
            }

            connection.end();
            console.log(`✅ Found ${leads.length} potential interview emails`);
            return leads;

        } catch (error) {
            console.error('❌ Email check failed:', error);
            return [];
        }
    }

    static async sendEmail(cred: EmailCredential, to: string, subject: string, text: string): Promise<boolean> {
        console.log(`📧 Sending email to ${to}...`);
        try {
            const smtpConfig = this.getSMTPConfig(cred);
            const transporter = nodemailer.createTransport(smtpConfig);

            await transporter.sendMail({
                from: cred.user,
                to,
                subject: subject.startsWith('Re:') ? subject : `Re: ${subject}`,
                text
            });

            console.log('✅ Email sent successfully');
            return true;
        } catch (error) {
            console.error('❌ Failed to send email:', error);
            return false;
        }
    }

    static async verifyConnection(cred: EmailCredential): Promise<{ success: boolean; message: string }> {
        try {
            const config = this.getConfig(cred);
            const connection = await imaps.connect(config);
            await connection.end();
            return { success: true, message: '✅ Connection successful!' };
        } catch (error: any) {
            console.error('Email connection test failed:', error);
            // Friendly error mapping
            let msg = error.message || 'Unknown error';
            if (msg.includes('AUTHENTICATIONFAILED')) msg = 'Invalid Email or App Password.';
            if (msg.includes('TIMEDOUT')) msg = 'Connection timed out. Check internet or host.';
            return { success: false, message: `❌ Connection Failed: ${msg}` };
        }
    }
}
