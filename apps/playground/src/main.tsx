import { createRoot } from 'react-dom/client';

import '@linteljs/tokens/tokens.css';
import '@linteljs/ui/styles.css';
import './page.css';

import { Page } from './Page.tsx';

createRoot(document.getElementById('root')!).render(<Page />);
