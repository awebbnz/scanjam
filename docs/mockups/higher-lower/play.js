import '@fontsource/bangers/latin-400.css';
import '@fontsource-variable/nunito/wght.css';
import '/src/style.css';
import '/src/pop.css';
import './style.css';
import { draw, dress, fresh } from './game.js';

dress('pop');
draw(fresh(5));
