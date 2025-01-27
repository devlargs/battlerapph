import { useState } from 'react';
import { AiOutlineHome } from 'react-icons/ai';
import { BiCalendarEvent } from 'react-icons/bi';
import { BsMusicNoteBeamed } from 'react-icons/bs';
import { FaMicrophoneAlt } from 'react-icons/fa';
import { GiLaurelCrown } from 'react-icons/gi';
import { MdLocationOn } from 'react-icons/md';
import { NavLink as Link, useNavigate } from 'react-router-dom';
import { Box, NavLink } from '@mantine/core';

const data = [
  { icon: AiOutlineHome, label: 'Home', href: '/' },
  { icon: FaMicrophoneAlt, label: 'Emcees', href: '/emcees' },
  { icon: GiLaurelCrown, label: 'Leagues', href: '/emcees' },
  { icon: MdLocationOn, label: 'Locations', href: '/emcees' },
  { icon: BsMusicNoteBeamed, label: 'Verses', href: '/emcees' },
  { icon: BiCalendarEvent, label: 'Events', href: '/emcees' },
];

export function Navbar() {
  const [active, setActive] = useState(0);
  const navigate = useNavigate();

  const items = data.map((item, index) => (
    <NavLink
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
