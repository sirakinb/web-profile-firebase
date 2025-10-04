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
  icon: JSX.Element;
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

    console.info('profile visibility', {
      isEmailPublic: profile.isEmailPublic,
      isPhonePublic: profile.isPhonePublic,
      isWebsitePublic: profile.isWebsitePublic,
      email: profile.email,
      phone: profile.phone,
      website: profile.website,
    });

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
      items.push({
        key: 'linkedin',
        label: 'LinkedIn',
        value: socials.linkedin,
        href: ensureProtocol(socialLinks.linkedin ?? (socials.linkedin.startsWith('@') ? `https://www.linkedin.com/in/${socials.linkedin.slice(1)}` : socials.linkedin)),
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
      items.push({
        key: 'other',
        label: 'Other',
        value: socials.other,
        href: ensureProtocol(socialLinks.other ?? socials.other),
        icon: <LinkIcon className="h-5 w-5" aria-hidden />, 
        external: true,
      });
    }

    if (socials.custom) {
      items.push({
        key: 'custom',
        label: 'Custom',
        value: socials.custom,
        href: ensureProtocol(socialLinks.custom ?? socials.custom),
        icon: <LinkIcon className="h-5 w-5" aria-hidden />, 
        external: true,
      });
    }

    return items;
  }, [profile]);

  const titleText = profile?.fullName ? `${profile.fullName} | ${profile.company ?? 'DropCard'}` : 'DropCard Profile';
  const ogUrl = typeof slug === 'string' ? `https://dropcard.app/u/${slug}` : 'https://dropcard.app';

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
        {profile?.avatarURL && <meta property="og:image" content={profile.avatarURL} />}
        <meta property="og:url" content={ogUrl} />
        <meta property="og:type" content="profile" />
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
