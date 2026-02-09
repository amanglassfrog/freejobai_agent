'use client';

import React from 'react';
import Link from 'next/link';
import {
    CheckCircle2, XCircle, Clock, ShieldCheck, ArrowRight, Zap, Target, FileText,
    ChevronRight, Lock, Trash2, Globe
} from 'lucide-react';

import { useSession } from 'next-auth/react';

export default function LandingPage() {
    const { data: session } = useSession();
    const [os, setOs] = React.useState<string | null>(null);

    React.useEffect(() => {
        const ua = navigator.userAgent;
        console.log("Detected User Agent:", ua);
        if (/Win/i.test(ua)) setOs("Windows");
        else if (/Mac/i.test(ua) || /Macintosh/i.test(ua)) setOs("macOS");
        else if (/Linux/i.test(ua)) setOs("Linux");
        else setOs("Desktop");
    }, []);

    const handleDownload = (selectedOs?: string) => {
        const targetOs = selectedOs || os;
        console.log("Download triggered for:", targetOs);
        let fileUrl = "";

        switch (targetOs) {
            case "Windows":
                fileUrl = "/downloads/FreeJobAI-Windows.exe";
                break;
            case "macOS":
                fileUrl = "/downloads/FreeJobAI-macOS.dmg";
                break;
            case "Linux":
                fileUrl = "/downloads/FreeJobAI-Linux.AppImage";
                break;
            default:
                fileUrl = "/downloads/FreeJobAI-macOS.dmg";
        }

        const link = document.createElement("a");
        link.href = fileUrl;
        link.setAttribute("download", fileUrl.split("/").pop() || "FreeJobAI");
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const downloadLabel = os ? `Download for ${os}` : "Download App";
    const heroDownloadLabel = os ? `Download for ${os}` : "Download for Desktop";

    const sansFont = '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif';

    return (
        <div style={{
            minHeight: '100vh',
            backgroundColor: 'white',
            color: '#2f2f2f',
            fontFamily: sansFont,
            margin: 0,
            padding: 0,
            textAlign: 'left'
        }}>
            {/* Top Microsoft Global Nav (54px) */}
            <nav style={{
                position: 'fixed',
                top: 0,
                width: '100%',
                zIndex: 100,
                backgroundColor: 'white',
                borderBottom: '1px solid #e5e7eb',
                height: '54px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '0 48px',
                boxSizing: 'border-box',
                fontSize: '13px'
            }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
                    <span style={{ fontWeight: 800, fontSize: '20px', letterSpacing: '-0.05em', color: 'black' }}>
                        FreeJob<span style={{ color: '#0067b8' }}>AI</span>
                    </span>
                    <div style={{ display: 'none', gap: '24px', color: 'black' }}>
                        <a href="#how-it-works" style={{ textDecoration: 'none', color: 'inherit' }}>How it works</a>
                        <a href="#pricing" style={{ textDecoration: 'none', color: 'inherit' }}>Pricing</a>
                        {session ? (
                            <Link href="/dashboard" style={{ textDecoration: 'none', color: '#0067b8', fontWeight: 500 }}>Go to Dashboard</Link>
                        ) : (
                            <Link href="/login" style={{ textDecoration: 'none', color: 'black', fontWeight: 500 }}>Sign In</Link>
                        )}
                    </div>
                    {/* Desktop Nav Links */}
                    <div className="hidden lg:flex" style={{ display: 'flex', gap: '24px', marginLeft: '24px' }}>
                        <a href="#how-it-works" style={{ textDecoration: 'none', color: 'black' }}>How it works</a>
                        <a href="#pricing" style={{ textDecoration: 'none', color: 'black' }}>Pricing</a>
                        <Link href="/employer/dashboard" style={{ textDecoration: 'none', color: 'black', fontWeight: 500 }}>For Organizations</Link>
                        {session ? (
                            <Link href="/dashboard" style={{ textDecoration: 'none', color: '#0067b8', fontWeight: 500 }}>Go to Dashboard</Link>
                        ) : (
                            <Link href="/login" style={{ textDecoration: 'none', color: 'black', fontWeight: 500 }}>Sign In</Link>
                        )}
                    </div>
                </div>
                <button
                    onClick={() => handleDownload()}
                    style={{
                        padding: '6px 24px',
                        backgroundColor: '#0067b8',
                        color: 'white',
                        fontWeight: 600,
                        border: 'none',
                        cursor: 'pointer',
                        borderRadius: 0
                    }}
                >
                    {downloadLabel}
                </button>
            </nav>

            {/* Hero Section */}
            <section style={{
                marginTop: '54px',
                padding: '80px 48px',
                backgroundColor: '#f2f2f2',
                display: 'flex',
                flexDirection: 'row',
                alignItems: 'center',
                gap: '48px',
                boxSizing: 'border-box'
            }}>
                <div style={{ flex: 1 }}>
                    <div style={{
                        display: 'inline-block',
                        padding: '4px 12px',
                        backgroundColor: 'white',
                        border: '1px solid #e5e7eb',
                        fontSize: '12px',
                        fontWeight: 'bold',
                        textTransform: 'uppercase',
                        color: '#0067b8',
                        marginBottom: '24px'
                    }}>
                        New: Desktop Assistant v1.2
                    </div>
                    <h1 style={{
                        fontSize: '60px',
                        fontWeight: 600,
                        letterSpacing: '-0.025em',
                        color: 'black',
                        lineHeight: 1.05,
                        margin: '0 0 24px 0'
                    }}>
                        Apply to jobs with total clarity. Stay in control.
                    </h1>
                    <p style={{ fontSize: '20px', lineHeight: 1.5, color: '#2f2f2f', marginBottom: '32px', maxWidth: '500px' }}>
                        FreeJobAI is a desktop assistant that helps you understand roles, tailor your resume, and apply faster — without auto-applying or risky bots.
                    </p>
                    <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
                        <button
                            onClick={() => handleDownload()}
                            style={{ padding: '12px 32px', backgroundColor: '#0067b8', color: 'white', fontWeight: 'bold', border: 'none', cursor: 'pointer', borderRadius: 0 }}
                        >
                            {heroDownloadLabel}
                        </button>
                        <Link href="/preview" style={{ padding: '12px 32px', border: '2px solid black', color: 'black', fontWeight: 'bold', textDecoration: 'none' }}>
                            See How It Works
                        </Link>
                    </div>
                    <div style={{ marginTop: '12px', fontSize: '12px', color: '#616161', display: 'flex', gap: '12px' }}>
                        <span>Other downloads:</span>
                        <span onClick={() => handleDownload("Windows")} style={{ cursor: 'pointer', textDecoration: 'underline' }}>Windows</span>
                        <span onClick={() => handleDownload("macOS")} style={{ cursor: 'pointer', textDecoration: 'underline' }}>macOS</span>
                        <span onClick={() => handleDownload("Linux")} style={{ cursor: 'pointer', textDecoration: 'underline' }}>Linux</span>
                    </div>
                </div>
                <div style={{ flex: 1 }}>
                    <div style={{
                        aspectRatio: '16/9',
                        backgroundColor: 'white',
                        border: '1px solid #f3f4f6',
                        boxShadow: '0 10px 30px rgba(0,0,0,0.1)',
                        padding: '40px',
                        textAlign: 'center',
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'center',
                        background: 'linear-gradient(to bottom right, #0067b8, rgba(0, 164, 239, 0.2))'
                    }}>
                        <h3 style={{ color: 'white', fontSize: '24px', fontWeight: 'bold', margin: '0 0 16px 0' }}>Identity-Bound Terminal Active</h3>
                        <div style={{ display: 'flex', justifyContent: 'center', gap: '8px' }}>
                            <span style={{ backgroundColor: 'rgba(255,255,255,0.2)', color: 'white', padding: '2px 8px', borderRadius: '99px', fontSize: '10px' }}>v1.2.0</span>
                            <span style={{ backgroundColor: 'rgba(74, 222, 128, 0.2)', color: '#86efac', padding: '2px 8px', borderRadius: '99px', fontSize: '10px' }}>Connected</span>
                        </div>
                    </div>
                </div>
            </section>

            {/* Corporate Grid - 4x1 Structure */}
            <section style={{ padding: '80px 48px', backgroundColor: 'white' }}>
                <div style={{ maxWidth: '1600px', margin: '0 auto', display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '48px' }}>
                    <QuickLink icon={<Zap style={{ color: '#0067b8' }} />} title="Clarity Before Applying" desc="Know whether a job is a strong fit before you click apply." />
                    <QuickLink icon={<FileText style={{ color: '#0067b8' }} />} title="Tailored Resumes" desc="Align your existing experience to the role requirements." />
                    <QuickLink icon={<Clock style={{ color: '#0067b8' }} />} title="Time-Saving Engine" desc="Reduce manual research to AI-assisted decision making." />
                    <QuickLink icon={<ShieldCheck style={{ color: '#0067b8' }} />} title="Identity First" desc="Your professional data stays under your control." />
                </div>
            </section>

            {/* Pricing Section */}
            <section id="pricing" style={{ padding: '80px 48px', backgroundColor: '#f2f2f2' }}>
                <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
                    <h2 style={{ fontSize: '36px', fontWeight: 600, textAlign: 'center', marginBottom: '48px', color: 'black' }}>Select the right plan for you</h2>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '1px', backgroundColor: '#e5e7eb', border: '1px solid #e5e7eb' }}>
                        <PriceTile
                            title="Free" price="₹0" desc="Comprehensive tools for understanding roles before you apply."
                            features={["Resume parsing & extraction", "Infinite job fit analysis", "Skill gap identification", "Local Desktop App access"]}
                            cta="Get Started Free"
                        />
                        <PriceTile
                            title="Pro" price="₹999" desc="Advanced intelligence for active, high-intent job seekers."
                            features={["AI Resume tailoring & alignment", "Full application version history", "Application tracking across platforms", "Premium intelligence response speed"]}
                            cta="Buy Pro Now" highlight
                        />
                    </div>
                </div>
            </section>

            {/* Footer Section */}
            <footer style={{ backgroundColor: '#f2f2f2', padding: '80px 48px 32px', color: '#616161', fontSize: '12px' }}>
                <div style={{ maxWidth: '1600px', margin: '0 auto' }}>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: '24px', marginBottom: '64px' }}>
                        <FooterCol title="Job Seekers" links={['Download Assistant', 'Pricing', 'Feature Matrix', 'Latest Releases']} />
                        <FooterCol title="Organizations" links={['Market Intelligence', 'Role Calibration', 'Enterprise Pricing', 'Partner Network']} />
                        <FooterCol title="Cloud Support" links={['Contact Support', 'Help Center', 'Account Sync', 'Service Status']} />
                        <FooterCol title="Identity" links={['Privacy Promise', 'Trust Center', 'Safety & Security', 'Personal Data Portal']} />
                        <FooterCol title="Legal" links={['Terms of Use', 'Trademarks', 'Compliance', 'Ethics in AI']} />
                        <FooterCol title="FreeJobAI" links={['About Us', 'Methodology', 'Careers', 'Contact Hub']} />
                    </div>
                    <div style={{ borderTop: '1px solid #ccc', paddingTop: '32px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div style={{ display: 'flex', gap: '24px', alignItems: 'center' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                <Globe size={16} /> <span>English (India)</span>
                            </div>
                            <span>Your Privacy Choices</span>
                        </div>
                        <div style={{ display: 'flex', gap: '24px' }}>
                            <a href="#">Privacy</a>
                            <a href="#">Terms of use</a>
                            <span>&copy; FreeJobAI 2026</span>
                        </div>
                    </div>
                </div>
            </footer>
        </div>
    );
}

function QuickLink({ icon, title, desc }: { icon: React.ReactNode, title: string, desc: string }) {
    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{ width: '40px', height: '40px' }}>{icon}</div>
            <h3 style={{ fontSize: '20px', fontWeight: 600, color: 'black', margin: 0 }}>{title}</h3>
            <p style={{ fontSize: '14px', color: '#4b5563', margin: 0, lineHeight: 1.6 }}>{desc}</p>
            <div style={{ fontSize: '13px', fontWeight: 'bold', color: '#0067b8', cursor: 'pointer', textTransform: 'uppercase' }}>
                Explore details <ChevronRight size={14} style={{ verticalAlign: 'middle' }} />
            </div>
        </div>
    );
}

function PriceTile({ title, price, desc, features, cta, highlight = false }: { title: string, price: string, desc: string, features: string[], cta: string, highlight?: boolean }) {
    return (
        <div style={{ padding: '64px', backgroundColor: 'white', display: 'flex', flexDirection: 'column', height: '100%', boxSizing: 'border-box' }}>
            <div style={{ flexGrow: 1 }}>
                <h3 style={{ fontSize: '30px', fontWeight: 'bold', color: 'black', margin: '0 0 16px 0' }}>{title}</h3>
                <div style={{ fontSize: '48px', fontWeight: 600, color: 'black', margin: '0 0 16px 0' }}>{price}</div>
                <p style={{ fontSize: '14px', color: '#4b5563', margin: '0 0 32px 0', lineHeight: 1.6 }}>{desc}</p>
                <div style={{ height: '1px', backgroundColor: '#f3f4f6', margin: '32px 0' }}></div>
                <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
                    {features.map((f, i) => (
                        <li key={i} style={{ display: 'flex', gap: '12px', marginBottom: '20px', fontSize: '14px', color: '#374151' }}>
                            <CheckCircle2 size={16} style={{ color: '#0067b8', flexShrink: 0 }} /> <span>{f}</span>
                        </li>
                    ))}
                </ul>
            </div>
            <button style={{
                marginTop: '64px', width: '100%', padding: '12px', fontWeight: 'bold', fontSize: '14px',
                backgroundColor: highlight ? '#0067b8' : 'transparent',
                color: highlight ? 'white' : 'black',
                border: highlight ? 'none' : '2px solid black',
                cursor: 'pointer', borderRadius: 0
            }}>
                {cta}
            </button>
        </div>
    );
}

function FooterCol({ title, links }: { title: string, links: string[] }) {
    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <h4 style={{ fontSize: '13px', fontWeight: 900, color: '#2f2f2f', margin: 0, textTransform: 'uppercase' }}>{title}</h4>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {links.map((link, i) => (
                    <li key={i}><a href="#" style={{ color: '#616161', textDecoration: 'none' }}>{link}</a></li>
                ))}
            </ul>
        </div>
    );
}
