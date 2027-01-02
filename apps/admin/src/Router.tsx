import { createBrowserRouter, Navigate, type RouteObject } from 'react-router-dom';
import { AuthGuard } from './components/AuthGuard/AuthGuard';
import { Layout } from './components/Layout/Layout';
import { NotFound, RouteError } from './components/RouteStatus';
import { Auth } from './pages/Auth';
import { Battles } from './pages/Battles';
import { Contacts } from './pages/Contacts';
import { DevStats } from './pages/DevStats';
import { Emcees } from './pages/Emcees';
import { Events } from './pages/Events';
import { Feedbacks } from './pages/Feedbacks';
import { Founders } from './pages/Founders';
import { Leagues } from './pages/Leagues';
import { Locations } from './pages/Locations';
import { MultiSounds } from './pages/MultiSounds';
import { Reppin } from './pages/Reppin';
import { SiteSettings } from './pages/SiteSettings';
import { Techniques } from './pages/Techniques';
import { Tournaments } from './pages/Tournaments';
import { TournamentBracketPage } from './pages/Tournaments/TournamentBracketPage';
import { Users } from './pages/Users';
import { BattleVersesPage } from './pages/Verses/BattleVersesPage';
import { YoutubeUploads } from './pages/YoutubeUploads';

export const routes: RouteObject[] = [
  {
    path: '/admin',
    element: (
      <AuthGuard>
        <Layout />
      </AuthGuard>
    ),
    errorElement: <RouteError />,
    children: [
      { path: '/admin', element: <Emcees /> },
      { path: '/admin/leagues', element: <Leagues /> },
      { path: '/admin/locations', element: <Locations /> },
      { path: '/admin/reppin', element: <Reppin /> },
      { path: '/admin/techniques', element: <Techniques /> },
      { path: '/admin/multi-sounds', element: <MultiSounds /> },
      { path: '/admin/feedbacks', element: <Feedbacks /> },
      { path: '/admin/contacts', element: <Contacts /> },
      { path: '/admin/founders', element: <Founders /> },
      { path: '/admin/verses', element: <Navigate to="/admin/battles" replace /> },
      { path: '/admin/battles/:battleId/verses', element: <BattleVersesPage /> },
      { path: '/admin/events', element: <Events /> },
      { path: '/admin/battles', element: <Battles /> },
      { path: '/admin/new-uploads', element: <YoutubeUploads /> },
      { path: '/admin/tournaments', element: <Tournaments /> },
      { path: '/admin/tournaments/:tournamentId', element: <TournamentBracketPage /> },
      { path: '/admin/users', element: <Users /> },
      { path: '/admin/site-settings', element: <SiteSettings /> },
      { path: '/admin/dev-stats', element: <DevStats /> },
      { path: '/admin/*', element: <NotFound /> },
    ],
  },
  {
    path: '/',
    element: <Auth />,
    errorElement: <RouteError />,
  },
  {
    path: '*',
    element: <NotFound standalone />,
    errorElement: <RouteError />,
  },
];

export const router = createBrowserRouter(routes);
