import { render } from 'preact';
import { App } from './ui/App';
import './styles/global.css';
import './styles/features.css';
import './styles/title-end.css';
import { registerServiceWorker } from './pwa';

render(<App />, document.getElementById('app')!);
registerServiceWorker();
