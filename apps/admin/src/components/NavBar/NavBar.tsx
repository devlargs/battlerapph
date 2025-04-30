import { useEffect, useState } from 'react';
import { BiCalendarEvent } from 'react-icons/bi';
import { BsMusicNoteBeamed } from 'react-icons/bs';
import { FaMicrophoneAlt } from 'react-icons/fa';
import { GiCrossedSwords, GiLaurelCrown } from 'react-icons/gi';
import { MdLocationOn } from 'react-icons/md';
import { PiUsersThreeFill } from 'react-icons/pi';
import { TbLogout2 } from 'react-icons/tb';
import { useLocation, useNavigate } from 'react-router-dom';
import { Box, NavLink } from '@mantine/core';
import { modals } from '@mantine/modals';
import { STORAGE } from '@/constants/storage';
import { useSiteSettings } from '@/store/useSiteSettings';

const data = [
  { icon: FaMicrophoneAlt, label: 'Emcees', href: '/admin' },
  { icon: GiLaurelCrown, label: 'Leagues', href: '/admin/leagues' },
  { icon: MdLocationOn, label: 'Locations', href: '/admin/locations' },
  { icon: BsMusicNoteBeamed, label: 'Verses', href: '/admin/verses' },
  { icon: BiCalendarEvent, label: 'Events', href: '/admin/events' },
  { icon: GiCrossedSwords, label: 'Battles', href: '/admin/battles' },
  { icon: PiUsersThreeFill, label: 'Users', href: '/admin/users' },
  { icon: TbLogout2, label: 'Logout', href: '/' },
];

export function Navbar() {
  const [active, setActive] = useState(0);
  const navigate = useNavigate();
  const location = useLocation();
  const menuCollapsed = useSiteSettings((e) => e.menuCollapsed);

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

  const items = data.map((item, index) => (
    <NavLink
      key={`${item.label}-${index}`}
      active={index === active}
      label={!menuCollapsed ? item.label : ''}
      leftSection={<item.icon size={16} />}
      style={{
        transition: '0.25s ease-in-out',
      }}
      onClick={() => {
        if (item.label === 'Logout') {
          modals.openConfirmModal({
            title: 'Confirm Logout',
            centered: true,
            children: <Box>Are you sure you want to logout?</Box>,
            confirmProps: { color: 'red' },
            labels: { confirm: 'Yes', cancel: 'No' },
            onConfirm: () => {
              localStorage.removeItem(STORAGE.accessToken);
              navigate('/');
            },
            withCloseButton: false,
          });
        } else {
          setActive(index);
          navigate(item.href);
        }
      }}
      variant="filled"
    />
  ));

  return <Box>{items}</Box>;
}
