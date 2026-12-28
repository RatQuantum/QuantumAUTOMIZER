import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';

const root = document.getElementById('root')!;
const app = <StrictMode><App /></StrictMode>;
// the finished site already holds the page as HTML; only the development server starts from nothing
if (root.firstElementChild) hydrateRoot(root, app); else createRoot(root).render(app);
