import { useState } from 'react';
import { BiCalendarEvent } from 'react-icons/bi';
import { BsMusicNoteBeamed } from 'react-icons/bs';
import { FaMicrophoneAlt } from 'react-icons/fa';
import { GiCrossedSwords, GiLaurelCrown } from 'react-icons/gi';
import { MdLocationOn } from 'react-icons/md';
import { useNavigate } from 'react-router-dom';
import { Box, NavLink } from '@mantine/core';

const data = [
  { icon: FaMicrophoneAlt, label: 'Emcees', href: '/' },
  { icon: GiLaurelCrown, label: 'Leagues', href: '/leagues' },
  { icon: MdLocationOn, label: 'Locations', href: '/locations' },
  { icon: BsMusicNoteBeamed, label: 'Verses', href: '/verses' },
  { icon: BiCalendarEvent, label: 'Events', href: '/events' },
  { icon: GiCrossedSwords, label: 'Battles', href: '/battles' },
];

export function Navbar() {
  const [active, setActive] = useState(0);
  const navigate = useNavigate();

  const items = data.map((item, index) => (
    <NavLink
      key={`${item.label}-${index}`}
      active={index === active}
      label={item.label}
      leftSection={<item.icon size={16} />}
      onClick={() => {
        setActive(index);
        navigate(item.href);
      }}
      variant="filled"
    />
  ));

  return <Box w={220}>{items}</Box>;
}
