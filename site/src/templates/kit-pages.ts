import type { SafeHtml } from '../lib/html';
import type { KitTemplate } from './kit-list';
import { savorPage, savorReference } from './savor';
import { velvetPage, velvetReference } from './velvet';
import { barePage, bareReference } from './bare';
import { blossomPage, blossomReference } from './blossom';
import { amberPage, amberReference } from './amber';
import { lunaPage, lunaReference } from './luna';
import { fernPage, fernReference } from './fern';
import { pearlPage, pearlReference } from './pearl';
import { novaPage, novaReference } from './nova';
import { chicPage, chicReference } from './chic';
import { stackPage, stackReference } from './stack';
import { zestPage, zestReference } from './zest';
import { platterPage, platterReference } from './platter';
import { emberPage, emberReference } from './ember';
import { noirPage, noirReference } from './noir';
import type { DemoView } from './view';

/** Each newer design's business page and reference copy. */
export const KIT_PAGES: Record<
  KitTemplate,
  { page: (view: DemoView) => SafeHtml; reference: () => SafeHtml }
> = {
  savor: { page: savorPage, reference: savorReference },
  velvet: { page: velvetPage, reference: velvetReference },
  bare: { page: barePage, reference: bareReference },
  blossom: { page: blossomPage, reference: blossomReference },
  amber: { page: amberPage, reference: amberReference },
  luna: { page: lunaPage, reference: lunaReference },
  fern: { page: fernPage, reference: fernReference },
  pearl: { page: pearlPage, reference: pearlReference },
  nova: { page: novaPage, reference: novaReference },
  chic: { page: chicPage, reference: chicReference },
  stack: { page: stackPage, reference: stackReference },
  zest: { page: zestPage, reference: zestReference },
  platter: { page: platterPage, reference: platterReference },
  ember: { page: emberPage, reference: emberReference },
  noir: { page: noirPage, reference: noirReference },
};
