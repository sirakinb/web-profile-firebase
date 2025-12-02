import { useEffect, useMemo, useState } from 'react';
import Head from 'next/head';
import Image from 'next/image';
import { useRouter } from 'next/router';
import { doc, getDoc } from 'firebase/firestore';
import {
  Mail,
  Phone,
  Globe,
  Instagram,
  Music2,
  Youtube,
  Linkedin,
  Twitter,
  Link as LinkIcon,
} from 'lucide-react';

const Tiktok = Music2;

import type { NextPage } from 'next';

import { db } from '../../lib/firebaseClient';

interface SocialHandles {
  instagram?: string;
  tiktok?: string;
  youtube?: string;
  linkedin?: string;
  twitter?: string;
  other?: string;
  custom?: string;
}

interface SocialLinks {
  instagram?: string;
  tiktok?: string;
  youtube?: string;
  linkedin?: string;
  twitter?: string;
  other?: string;
  custom?: string;
}

interface CardProfile {
  fullName?: string;
  title?: string;
  company?: string;
  email?: string;
  phone?: string;
  website?: string;
  isEmailPublic?: boolean;
  isPhonePublic?: boolean;
  isWebsitePublic?: boolean;
  socials?: SocialHandles;
  socialLinks?: SocialLinks;
  avatarURL?: string;
}

type ContactItem = {
  key: string;
  label: string;
  value: string;
  href: string;
  icon: React.ReactElement;
  external?: boolean;
};

const ensureProtocol = (url: string) => {
  if (!url) return url;
  if (/^https?:\/\//i.test(url)) {
    return url;
  }
  return `https://${url}`;
};

const formatPhoneHref = (phone: string) => phone.replace(/[^+\d]/g, '');

const isPublic = (flag: unknown) => {
  if (flag === undefined || flag === null) {
    return true;
  }

  if (typeof flag === 'boolean') {
    return flag;
  }

  if (typeof flag === 'string') {
    const normalized = flag.trim().toLowerCase();
    return !(normalized === 'false' || normalized === '0' || normalized === 'no' || normalized === 'off');
  }

  if (typeof flag === 'number') {
    return flag !== 0;
  }

  return true;
};

const ProfilePage: NextPage = () => {
  const router = useRouter();
  const { slug } = router.query;

  const [profile, setProfile] = useState<CardProfile | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    if (!slug || typeof slug !== 'string') {
      return;
    }

    const fetchProfile = async () => {
      setLoading(true);
      setError(null);

      try {
        const cardRef = doc(db, 'cards', slug);
        const snapshot = await getDoc(cardRef);

        if (!snapshot.exists()) {
          setError('Profile not found.');
          setProfile(null);
          return;
        }

        const data = snapshot.data() as CardProfile;
        setProfile(data);
      } catch (err) {
        console.error(err);
        setError('There was a problem loading this profile.');
        setProfile(null);
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [slug]);

  const contactItems = useMemo(() => {
    if (!profile) {
      return [] as ContactItem[];
    }

    const items: ContactItem[] = [];

    const showEmail = isPublic(profile.isEmailPublic) && !!profile.email;
    const showPhone = isPublic(profile.isPhonePublic) && !!profile.phone;
    const showWebsite = isPublic(profile.isWebsitePublic) && !!profile.website;

    if (showEmail && profile.email) {
      items.push({
        key: 'email',
        label: 'Email',
        value: profile.email,
        href: `mailto:${profile.email}`,
        icon: <Mail className="h-5 w-5" aria-hidden />, 
      });
    }

    if (showPhone && profile.phone) {
      const sanitized = formatPhoneHref(profile.phone);
      items.push({
        key: 'phone',
        label: 'Phone',
        value: profile.phone,
        href: `tel:${sanitized}`,
        icon: <Phone className="h-5 w-5" aria-hidden />, 
      });
    }

    if (showWebsite && profile.website) {
      const websiteLink = ensureProtocol(profile.website);
      items.push({
        key: 'website',
        label: 'Website',
        value: profile.website,
        href: websiteLink,
        icon: <Globe className="h-5 w-5" aria-hidden />, 
        external: true,
      });
    }

    const socials = profile.socials ?? {};
    const socialLinks = profile.socialLinks ?? {};

    if (socials.instagram) {
      items.push({
        key: 'instagram',
        label: 'Instagram',
        value: socials.instagram,
        href: ensureProtocol(socialLinks.instagram ?? (socials.instagram.startsWith('@') ? `https://instagram.com/${socials.instagram.slice(1)}` : socials.instagram)),
        icon: <Instagram className="h-5 w-5" aria-hidden />, 
        external: true,
      });
    }

    if (socials.tiktok) {
      items.push({
        key: 'tiktok',
        label: 'TikTok',
        value: socials.tiktok,
        href: ensureProtocol(socialLinks.tiktok ?? (socials.tiktok.startsWith('@') ? `https://www.tiktok.com/@${socials.tiktok.slice(1)}` : socials.tiktok)),
        icon: <Tiktok className="h-5 w-5" aria-hidden />, 
        external: true,
      });
    }

    if (socials.youtube) {
      items.push({
        key: 'youtube',
        label: 'YouTube',
        value: socials.youtube,
        href: ensureProtocol(socialLinks.youtube ?? socials.youtube),
        icon: <Youtube className="h-5 w-5" aria-hidden />, 
        external: true,
      });
    }

    if (socials.linkedin) {
      const linkedinUrl = ensureProtocol(socialLinks.linkedin ?? (socials.linkedin.startsWith('@') ? `https://www.linkedin.com/in/${socials.linkedin.slice(1)}` : socials.linkedin));
      // Extract username from LinkedIn URL or handle
      let displayValue = socials.linkedin;
      try {
        if (linkedinUrl.includes('linkedin.com/in/')) {
          const username = linkedinUrl.split('/in/')[1]?.split('/')[0] || socials.linkedin;
          displayValue = username.startsWith('@') ? username : `@${username}`;
        }
      } catch (e) {
        // Fallback to original value if parsing fails
        displayValue = socials.linkedin;
      }
      
      items.push({
        key: 'linkedin',
        label: 'LinkedIn',
        value: displayValue,
        href: linkedinUrl,
        icon: <Linkedin className="h-5 w-5" aria-hidden />, 
        external: true,
      });
    }

    if (socials.twitter) {
      items.push({
        key: 'twitter',
        label: 'Twitter',
        value: socials.twitter,
        href: ensureProtocol(socialLinks.twitter ?? (socials.twitter.startsWith('@') ? `https://twitter.com/${socials.twitter.slice(1)}` : socials.twitter)),
        icon: <Twitter className="h-5 w-5" aria-hidden />, 
        external: true,
      });
    }

    if (socials.other) {
      const otherUrl = ensureProtocol(socialLinks.other ?? socials.other);
      // Extract domain from URL for cleaner display
      let displayValue = socials.other;
      try {
        const url = new URL(otherUrl);
        displayValue = url.hostname.replace('www.', '');
      } catch (e) {
        // Fallback to original value if parsing fails
        displayValue = socials.other;
      }
      
      items.push({
        key: 'other',
        label: 'Other',
        value: displayValue,
        href: otherUrl,
        icon: <LinkIcon className="h-5 w-5" aria-hidden />, 
        external: true,
      });
    }

    if (socials.custom) {
      const customUrl = ensureProtocol(socialLinks.custom ?? socials.custom);
      // Extract domain from URL for cleaner display
      let displayValue = socials.custom;
      try {
        const url = new URL(customUrl);
        displayValue = url.hostname.replace('www.', '');
      } catch (e) {
        // Fallback to original value if parsing fails
        displayValue = socials.custom;
      }
      
      items.push({
        key: 'custom',
        label: 'Custom',
        value: displayValue,
        href: customUrl,
        icon: <LinkIcon className="h-5 w-5" aria-hidden />, 
        external: true,
      });
    }

    return items;
  }, [profile]);

  const titleText = profile?.fullName ? `${profile.fullName} | ${profile.company ?? 'DropCard'}` : 'DropCard Profile';
  const ogUrl = typeof slug === 'string' ? `https://dropcard4-c75aa.web.app/u/${slug}` : 'https://dropcard4-c75aa.web.app';

  const generateVCard = () => {
    if (!profile) return;

    // Build notes section with social profiles
    const notes = [];
    const socials = profile.socials ?? {};
    const socialLinks = profile.socialLinks ?? {};

    if (socials.instagram) {
      const link = socialLinks.instagram ?? (socials.instagram.startsWith('@') ? `https://instagram.com/${socials.instagram.slice(1)}` : socials.instagram);
      notes.push(`Instagram: ${ensureProtocol(link)}`);
    }
    if (socials.tiktok) {
      const link = socialLinks.tiktok ?? (socials.tiktok.startsWith('@') ? `https://www.tiktok.com/@${socials.tiktok.slice(1)}` : socials.tiktok);
      notes.push(`TikTok: ${ensureProtocol(link)}`);
    }
    if (socials.youtube) {
      const link = socialLinks.youtube ?? socials.youtube;
      notes.push(`YouTube: ${ensureProtocol(link)}`);
    }
    if (socials.linkedin) {
      const link = socialLinks.linkedin ?? (socials.linkedin.startsWith('@') ? `https://www.linkedin.com/in/${socials.linkedin.slice(1)}` : socials.linkedin);
      notes.push(`LinkedIn: ${ensureProtocol(link)}`);
    }
    if (socials.twitter) {
      const link = socialLinks.twitter ?? (socials.twitter.startsWith('@') ? `https://twitter.com/${socials.twitter.slice(1)}` : socials.twitter);
      notes.push(`Twitter: ${ensureProtocol(link)}`);
    }
    if (socials.other) {
      const link = socialLinks.other ?? socials.other;
      notes.push(`Other: ${ensureProtocol(link)}`);
    }
    if (socials.custom) {
      const link = socialLinks.custom ?? socials.custom;
      notes.push(`Custom: ${ensureProtocol(link)}`);
    }

    // Parse the full name into parts for the N field
    const fullName = profile.fullName || 'DropCard User';
    const nameParts = fullName.split(' ');
    const lastName = nameParts.length > 1 ? nameParts[nameParts.length - 1] : '';
    const firstName = nameParts.length > 1 ? nameParts.slice(0, -1).join(' ') : fullName;

    const vCard = [
      'BEGIN:VCARD',
      'VERSION:3.0',
      `N:${lastName};${firstName};;;`,
      `FN:${fullName}`,
      profile.title ? `TITLE:${profile.title}` : '',
      profile.company ? `ORG:${profile.company}` : '',
      profile.email && isPublic(profile.isEmailPublic) ? `EMAIL;TYPE=INTERNET:${profile.email}` : '',
      profile.phone && isPublic(profile.isPhonePublic) ? `TEL;TYPE=CELL:${profile.phone}` : '',
      profile.website && isPublic(profile.isWebsitePublic) ? `URL;TYPE=HOME:${ensureProtocol(profile.website)}` : '',
      profile.avatarURL ? `PHOTO;VALUE=uri:${profile.avatarURL}` : '',
      notes.length > 0 ? `NOTE:${notes.join('\\n')}` : '',
      'END:VCARD'
    ].filter(line => line).join('\n');

    const blob = new Blob([vCard], { type: 'text/vcard;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${profile.fullName || 'contact'}.vcf`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const renderAvatar = () => {
    if (profile?.avatarURL) {
      return (
        <Image
          src={profile.avatarURL}
          alt={profile.fullName ?? 'Profile avatar'}
          width={96}
          height={96}
          className="h-24 w-24 rounded-full object-cover"
          priority
          unoptimized
        />
      );
    }

    const initials = profile?.fullName
      ? profile.fullName
          .split(' ')
          .map((part) => part[0]?.toUpperCase())
          .join('')
          .slice(0, 2)
      : typeof slug === 'string'
      ? slug.slice(0, 2).toUpperCase()
      : 'DC';

    return (
      <div className="h-24 w-24 rounded-full bg-white/20 text-white flex items-center justify-center text-2xl font-semibold">
        {initials}
      </div>
    );
  };

  return (
    <>
      <Head>
        <title>{titleText}</title>
        {profile?.title && <meta name="description" content={profile.title} />}
        <meta property="og:title" content={titleText} />
        {profile?.title && <meta property="og:description" content={profile.title} />}
        <meta property="og:image" content={profile?.avatarURL || 'https://dropcard4-c75aa.web.app/drop_card_logo.png'} />
        <meta property="og:url" content={ogUrl} />
        <meta property="og:type" content="profile" />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={titleText} />
        {profile?.title && <meta name="twitter:description" content={profile.title} />}
        <meta name="twitter:image" content={profile?.avatarURL || 'https://dropcard4-c75aa.web.app/drop_card_logo.png'} />
      </Head>

      <div className="min-h-screen bg-gradient-to-b from-[#001f3f] to-[#0074D9] flex items-center justify-center px-4 py-10">
        <div className="w-full max-w-md rounded-[32px] bg-white/10 text-white backdrop-blur-xl shadow-2xl border border-white/10 px-8 py-10">
          <div className="flex flex-col items-center text-center space-y-4">
            <div className="relative">
              <div className="h-24 w-24 rounded-full overflow-hidden ring-4 ring-white/20 shadow-lg">
                {renderAvatar()}
              </div>
            </div>
            <div className="space-y-1">
              <h1 className="text-2xl font-semibold">{profile?.fullName ?? 'DropCard User'}</h1>
              {profile?.title && <p className="text-base text-white/80">{profile.title}</p>}
              {profile?.company && <p className="text-sm text-white/60">{profile.company}</p>}
            </div>
          </div>

          <div className="my-8 h-px bg-gradient-to-r from-transparent via-white/40 to-transparent" />

          {loading && (
            <p className="text-center text-white/80">Loading profile...</p>
          )}

          {!loading && error && (
            <p className="text-center text-white/80">{error}</p>
          )}

          {!loading && !error && contactItems.length > 0 && (
            <div className="flex flex-col space-y-4">
              {contactItems.map(({ key, label, value, href, icon, external }) => {
                const linkProps = external
                  ? { target: '_blank', rel: 'noopener noreferrer' }
                  : {};

                return (
                  <a
                    key={key}
                    href={href}
                    {...linkProps}
                    className="flex items-center gap-4 rounded-2xl bg-white/10 hover:bg-white/20 transition-colors px-5 py-4"
                  >
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/10 text-white">
                      {icon}
                    </div>
                    <div className="flex flex-col text-sm">
                      <span className="uppercase text-white/60 tracking-widest text-xs">{label}</span>
                      <span className="truncate text-white text-base">{value}</span>
                    </div>
                  </a>
                );
              })}
            </div>
          )}

          {!loading && !error && contactItems.length === 0 && (
            <p className="text-center text-white/70">No contact details available.</p>
          )}

          {!loading && !error && profile && (
            <button
              onClick={generateVCard}
              className="mt-8 w-full rounded-2xl bg-white/20 hover:bg-white/30 transition-colors px-6 py-4 text-white font-medium text-base flex items-center justify-center gap-3"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
                <polyline points="7 10 12 15 17 10"></polyline>
                <line x1="12" y1="15" x2="12" y2="3"></line>
              </svg>
              Save Contact
            </button>
          )}

          <div className="mt-10 text-center text-sm text-white/60">
            Powered by{' '}
            <a
              href="https://dropcard.app"
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-white hover:text-white/80"
            >
              DropCard
            </a>
          </div>
        </div>
      </div>
    </>
  );
};

export default ProfilePage;
