import './globals.css'
import type { Metadata } from 'next'

export const metadata: Metadata = {
    title: 'FreeJobAI Portal',
    description: 'Control tower for your job application assistant.',
}

import { Providers } from './providers'

export default function RootLayout({
    children,
}: {
    children: React.ReactNode
}) {
    return (
        <html lang="en">
            <body>
                <Providers>{children}</Providers>
            </body>
        </html>
    )
}
