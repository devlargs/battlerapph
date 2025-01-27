import { createBrowserRouter } from 'react-router-dom';
import { Layout } from './components/Layout/Layout';
import { Battles } from './pages/Battles';
import { Emcees } from './pages/Emcees';
import { Events } from './pages/Events';
import { Leagues } from './pages/Leagues';
import { Locations } from './pages/Locations';
import { Verses } from './pages/Verses';

export const router = createBrowserRouter([
  {
    path: '/',
    element: <Layout />,
    errorElement: <div>Pukingina, pikon na ko sayo boy</div>,
    children: [
      { path: '/', element: <Emcees /> },
      { path: '/leagues', element: <Leagues /> },
      { path: '/locations', element: <Locations /> },
      { path: '/verses', element: <Verses /> },
      { path: '/events', element: <Events /> },
      { path: '/battles', element: <Battles /> },
    ],
  },
]);
