import { useEffect, useState } from 'react';
import { BiCalendarEvent } from 'react-icons/bi';
import { BsMusicNoteBeamed } from 'react-icons/bs';
import { FaFlag, FaMicrophoneAlt, FaTools, FaTrophy, FaUserTie } from 'react-icons/fa';
import { GiCrossedSwords, GiLaurelCrown } from 'react-icons/gi';
import { ImStatsBars } from 'react-icons/im';
import { LuMessageSquare, LuPhone, LuSettings } from 'react-icons/lu';
import { MdLocationOn, MdOutlineNewReleases } from 'react-icons/md';
import { PiUsersThreeFill } from 'react-icons/pi';
import { useLocation, useNavigate } from 'react-router-dom';
import { Badge, Box, NavLink, Tooltip } from '@mantine/core';
import { usePendingUploadCount } from '@/api/youtubeUploads';
import { useCurrentUserRole } from '@/pages/Auth/store/useLogin';
import { useSettings } from '@/pages/SiteSettings/store/useSiteSettings';

const data = [
  { icon: ImStatsBars, label: 'Dev Stats', href: '/admin/dev-stats' },
  { icon: FaMicrophoneAlt, label: 'Emcees', href: '/admin' },
  { icon: GiLaurelCrown, label: 'Leagues', href: '/admin/leagues' },
  { icon: MdLocationOn, label: 'Locations', href: '/admin/locations' },
  { icon: BiCalendarEvent, label: 'Events', href: '/admin/events' },
  { icon: GiCrossedSwords, label: 'Battles', href: '/admin/battles' },
  { icon: MdOutlineNewReleases, label: 'New Uploads', href: '/admin/new-uploads' },
  { icon: FaTrophy, label: 'Tournaments', href: '/admin/tournaments' },
  { icon: BsMusicNoteBeamed, label: 'Verses', href: '/admin/verses' },
  { icon: PiUsersThreeFill, label: 'Users', href: '/admin/users' },
  { icon: FaFlag, label: 'Reppin', href: '/admin/reppin' },
  { icon: FaTools, label: 'Techniques', href: '/admin/techniques' },
  { icon: LuMessageSquare, label: 'Feedback', href: '/admin/feedbacks' },
  { icon: LuPhone, label: 'Contact', href: '/admin/contacts' },
  { icon: FaUserTie, label: 'Founders', href: '/admin/founders' },
  { icon: LuSettings, label: 'Site Settings', href: '/admin/site-settings' },
];

interface NavbarProps {
  onMobileMenuToggle?: () => void;
}

export function Navbar({ onMobileMenuToggle }: NavbarProps) {
  const [active, setActive] = useState(0);
  const navigate = useNavigate();
  const location = useLocation();
  const menuCollapsed = useSettings((e) => e.menuCollapsed);
  const role = useCurrentUserRole();
  const { data: uploadCount = 0 } = usePendingUploadCount();

  useEffect(() => {
    const currentPath = location.pathname;
    const activeIndex = data.findIndex((item) => {
      if (item.href === '/admin') {
        return currentPath === '/admin';
      }
      return currentPath.startsWith(item.href);
    });
    if (activeIndex !== -1) {
      setActive(activeIndex);
    }
  }, [location.pathname]);

  const items = data.map((item, index) => {
    if (item.label === 'Dev Stats' && role !== 'superadmin') {
      return null;
    }

    const waiting = item.href === '/admin/new-uploads' ? uploadCount : 0;

    const navLink = (
      <NavLink
        key={`${item.label}-${index}`}
        active={index === active}
        label={!menuCollapsed ? item.label : ''}
        noWrap
        leftSection={<item.icon size={16} />}
        rightSection={
          waiting > 0 && !menuCollapsed ? (
            <Badge size="sm" variant="light" aria-label={`${waiting} waiting`}>
              {waiting}
            </Badge>
          ) : undefined
        }
        style={{
          transition: '0.25s ease-in-out',
        }}
        onClick={() => {
          setActive(index);
          navigate(item.href);
          onMobileMenuToggle?.();
        }}
        variant="filled"
      />
    );

    return menuCollapsed ? (
      <Tooltip
        label={waiting > 0 ? `${item.label} (${waiting})` : item.label}
        position="right"
        key={`${item.label}-${index}`}
      >
        {navLink}
      </Tooltip>
    ) : (
      navLink
    );
  });

  return <Box>{items}</Box>;
}
