import { renderToString } from 'react-dom/server';
import Catalogue from './catalogue';
export default function render() { return renderToString(<Catalogue />); }
