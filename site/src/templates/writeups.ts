import { stateName } from './shared';
import type { DemoView } from './view';

/**
 * Short, personal write-ups for the newer layouts. Each one is built from what the business
 * itself shows (its name, area, rooms, prices, amenities and its own words), never invented
 * facts. Samples made with a richer write-up from their Instagram use that first.
 */

export interface Feature {
  title: string;
  text: string;
}

const AMENITY_LINES: [RegExp, string, string][] = [
  [
    /power|electric|light/i,
    'Power that stays on',
    'Steady electricity day and night, so the air conditioning, the fridge and your laptop never stop when the area goes dark.',
  ],
  [
    /wi-?fi|internet/i,
    'Fast internet',
    'Video calls, streaming and late work all run without the buffering.',
  ],
  [
    /secur|cctv|guard/i,
    'Safe and secure',
    'Round-the-clock security, so you can come in late and sleep easy.',
  ],
  [/pool/i, 'A pool to unwind', 'Cool off after a long Lagos day without leaving the compound.'],
  [
    /kitchen|cook/i,
    'A kitchen of your own',
    'Cook what you like, when you like, with everything you need already there.',
  ],
  [
    /park/i,
    'Parking on site',
    'Drive in and park safely, with no hunting for space on the street.',
  ],
  [/gym|fitness/i, 'Stay on routine', 'A gym on site keeps your morning workout on schedule.'],
  [
    /clean|housekeep/i,
    'Kept spotless',
    'Fresh linen and regular cleaning, so it always feels like the first day.',
  ],
  [/tv|netflix|stream/i, 'Nights in, sorted', 'A smart TV ready for your shows and films.'],
  [
    /air ?con|a\/c|ac\b/i,
    'Cool in every room',
    'Air conditioning throughout, so the heat stays outside.',
  ],
];

const VENUE_LINES: [RegExp, string, string][] = [
  [
    /power|generator/i,
    'Power you can count on',
    'Full backup power, so the music, lights and cooling never cut out mid-celebration.',
  ],
  [
    /park/i,
    'Room for every car',
    'Ample parking, so guests arrive relaxed instead of circling the block.',
  ],
  [
    /secur/i,
    'Security on duty',
    'Trained security at the gate and on the floor throughout your event.',
  ],
  [
    /air ?con|cool|a\/c/i,
    'Cool, all night',
    'Proper air conditioning keeps a full hall comfortable from start to finish.',
  ],
  [
    /decor|stage|light/i,
    'Made to be dressed',
    'A space that takes your decorator’s vision and makes it look even better.',
  ],
  [
    /kitchen|cater/i,
    'Catering made easy',
    'Room for your caterers to prepare and serve without stepping on toes.',
  ],
];

/** Three or four short features, matched to the amenities the business lists. */
export function features(view: DemoView): Feature[] {
  const { demo } = view;
  if (demo.copy.features && demo.copy.features.length >= 3) return demo.copy.features.slice(0, 4);
  const lines = demo.niche === 'event_centre' ? VENUE_LINES : AMENITY_LINES;
  const picked: Feature[] = [];
  for (const amenity of demo.amenities) {
    const match = lines.find(([pattern]) => pattern.test(amenity));
    if (match && !picked.some((item) => item.title === match[1])) {
      picked.push({ title: match[1], text: match[2] });
    }
    if (picked.length === 4) break;
  }
  // Fill with the business's own highlights when the amenities don't cover four.
  for (const highlight of demo.copy.highlights) {
    if (picked.length >= 3) break;
    picked.push({
      title: highlight,
      text: `Included with your stay at ${demo.business.name}.`,
    });
  }
  return picked.slice(0, 4);
}

/** The place in a phrase: "Lekki, Lagos". */
export function placeName(view: DemoView): string {
  const { city, state } = view.demo.business;
  return `${city}, ${stateName(state)}`;
}

/** A two-line statement that reads as written for this business. */
export function statement(view: DemoView): string {
  const { demo } = view;
  if (demo.copy.statement) return demo.copy.statement;
  const city = demo.business.city;
  return demo.niche === 'event_centre'
    ? `You bring the people. ${demo.business.name} brings the setting, the space and the calm that lets ${city} celebrate properly.`
    : `You bring the plans. ${demo.business.name} takes care of the rest: a calm, well-kept home in ${city}, ready the moment you arrive.`;
}

/** Why book here, said plainly with this business's own numbers. */
export function promise(view: DemoView): string {
  const { demo } = view;
  const count = demo.offerings.length;
  const rating =
    demo.business.rating !== null && demo.business.reviewCount >= 5
      ? ` Rated ${demo.business.rating.toFixed(1)} by ${demo.business.reviewCount.toLocaleString('en-NG')} guests on Google.`
      : '';
  return demo.niche === 'event_centre'
    ? `${count} spaces, open dates you can see for yourself, and a deposit that secures your day in minutes.${rating}`
    : `${count} ${count === 1 ? 'apartment' : 'apartments'}, live availability, and a confirmation the moment you pay.${rating}`;
}

/** The kinds of guest this place suits, matched to its offerings. */
export function guestTypes(view: DemoView): Feature[] {
  if (view.demo.niche === 'event_centre') {
    return [
      { title: 'Weddings', text: 'From the first dance to the last plate of jollof.' },
      { title: 'Birthdays', text: 'Milestones with the people who matter, done right.' },
      { title: 'Corporate', text: 'Launches, end-of-year parties and conferences.' },
    ];
  }
  const names = view.demo.offerings.map((offering) => offering.name.toLowerCase()).join(' ');
  const items: Feature[] = [
    { title: 'Work trips', text: 'A quiet desk, fast internet and an easy commute.' },
    { title: 'Weekends away', text: 'A short break close to everything in the city.' },
  ];
  if (/two|three|2|3|family|duplex/.test(names)) {
    items.push({ title: 'Families', text: 'Room for everyone, without the hotel feel.' });
  } else {
    items.push({ title: 'Couples', text: 'Privacy, comfort and a place that feels yours.' });
  }
  items.push({ title: 'Longer stays', text: 'Weeks or months, at home from the first night.' });
  return items;
}
