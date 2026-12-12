import { hydrateRoot } from 'react-dom/client';
import Catalogue from './catalogue';
hydrateRoot(document.getElementById('catalogue-root')!, <Catalogue />);
