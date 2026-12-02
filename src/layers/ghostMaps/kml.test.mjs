import test from 'node:test';
import assert from 'node:assert/strict';
import { readGhostMapsKml } from './kml.js';

function el(localName, children = [], value = '', attributes = {}) {
  const node = {
    localName,
    children,
    textContent: value,
    getAttribute: (key) => attributes[key] ?? null,
    getElementsByTagName: (name) =>
      children.flatMap((child) => [
        ...(name === '*' || name === child.localName ? [child] : []),
        ...child.getElementsByTagName(name),
      ]),
  };
  for (const child of children) child.parentElement = node;
  return node;
}
const text = (name, value) => el(name, [], value);
const point = (value = '12,34') => el('Point', [text('coordinates', value)]);
const mark = (children = [point()]) => el('Placemark', children);
const doc = (children) => el('document', children);
const read = (children, resolver) => readGhostMapsKml(doc(children), resolver);
const ring = (name, value) =>
  el(name, [el('LinearRing', [text('coordinates', value)])]);

// The coordinate parser is private to the reader, so each case reads one
// placemark: a point shows its first valid tuple, a line shows all of them.
const coordinates = (kind, value) => {
  const geometry =
    kind === 'point'
      ? el('Point', [text('coordinates', value)])
      : el('LineString', [text('coordinates', value)]);
  const [feature] = read([mark([geometry])]).features;
  if (!feature) return [];
  const [shape] = feature.geometries;
  return kind === 'point' ? [shape.position] : shape.positions;
};

for (const [name, kind, value, expected] of [
  ['finite longitude', 'point', 'NaN,1', []],
  ['finite latitude', 'point', '1,NaN', []],
  ['the north bound', 'point', '1,91', []],
  ['the south bound', 'point', '1,-91', []],
  ['the east bound', 'point', '181,1', []],
  ['the west bound', 'point', '-181,1', []],
  [
    'bounds',
    'line',
    '-180,-90 180,90',
    [
      [-180, -90],
      [180, 90],
    ],
  ],
  ['altitude', 'point', '12,34,99', [[12, 34]]],
  ['absent text', 'point', undefined, []],
]) {
  test(`[ghostmaps-025] The coordinate parser checks ${name}`, () => {
    assert.deepEqual(coordinates(kind, value), expected);
  });
}

for (const name of [
  'Point',
  'LineString',
  'LinearRing',
  'Polygon',
  'MultiGeometry',
]) {
  test(`[ghostmaps-026] The reader accepts ${name}`, () => {
    const geometry =
      name === 'Point'
        ? point()
        : name === 'Polygon'
          ? el(name, [
              ring('outerBoundaryIs', '0,0 4,0 4,4'),
              ring('innerBoundaryIs', '1,1 2,1 2,2'),
              ring('innerBoundaryIs', '0,0 1,1'),
              ring('innerBoundaryIs', '3,1 4,1 4,2'),
            ])
          : name === 'MultiGeometry'
            ? el(name, [
                point(),
                el('LineString', [text('coordinates', '0,0 4,4')]),
              ])
            : el(name, [text('coordinates', '0,0 4,4')]);
    const result = read([
      el('Folder', [
        text('name', 'Folder'),
        mark([text('name', 'Report'), text('description', 'Text'), geometry]),
      ]),
    ]);
    assert.equal(result.features[0].name, 'Report');
    assert.equal(result.features[0].folder, 'Folder');
    assert.equal(result.features[0].description, 'Text');
    const expected =
      name === 'Point'
        ? [{ type: 'point', position: [12, 34] }]
        : name === 'Polygon'
          ? [
              {
                type: 'polygon',
                outer: [
                  [0, 0],
                  [4, 0],
                  [4, 4],
                ],
                holes: [
                  [
                    [1, 1],
                    [2, 1],
                    [2, 2],
                  ],
                  [
                    [3, 1],
                    [4, 1],
                    [4, 2],
                  ],
                ],
              },
            ]
          : name === 'MultiGeometry'
            ? [
                { type: 'point', position: [12, 34] },
                {
                  type: 'line',
                  positions: [
                    [0, 0],
                    [4, 4],
                  ],
                },
              ]
            : [
                {
                  type: 'line',
                  positions: [
                    [0, 0],
                    [4, 4],
                  ],
                },
              ];
    assert.deepEqual(result.features[0].geometries, expected);
    assert.equal(
      result.positions,
      name === 'Polygon'
        ? 9
        : name === 'MultiGeometry'
          ? 3
          : name === 'Point'
            ? 1
            : 2,
    );
  });
}

for (const [name, geometry] of [
  ['point', point('bad')],
  ['line', el('LineString', [text('coordinates', '1,2')])],
  ['polygon', el('Polygon', [ring('outerBoundaryIs', '1,2 3,4')])],
  ['model', el('Model')],
  ['network link', el('NetworkLink')],
]) {
  test(`[ghostmaps-026] The reader excludes an invalid ${name}`, () => {
    assert.deepEqual(read([mark([geometry])]), {
      features: [],
      positions: 0,
      over: false,
    });
  });
}

test('[ghostmaps-026] The reader excludes hidden placemarks', () => {
  assert.deepEqual(read([mark([text('visibility', '0'), point()])]), {
    features: [],
    positions: 0,
    over: false,
  });
  assert.deepEqual(
    read([
      mark([text('name', 'Hidden'), text('visibility', '0'), point()]),
      mark([text('name', 'Visible'), text('visibility', '1'), point('20,40')]),
    ]),
    {
      features: [
        {
          name: 'Visible',
          folder: '',
          description: '',
          style: {},
          geometries: [{ type: 'point', position: [20, 40] }],
        },
      ],
      positions: 1,
      over: false,
    },
  );
});

test('[ghostmaps-026] The reader uses the nearest named folder or document', () => {
  const result = read([
    el('Document', [text('name', 'Root'), el('Folder', [mark()])]),
    mark(),
  ]);
  assert.deepEqual(
    result.features.map((f) => f.folder),
    ['Root', ''],
  );
});

test('[ghostmaps-026] The reader caps report names and folder names', () => {
  const result = read([
    el('Folder', [
      text('name', 'x'.repeat(130)),
      mark([text('name', 'y'.repeat(220)), point()]),
    ]),
  ]);
  assert.equal(result.features[0].name.length, 200);
  assert.equal(result.features[0].folder.length, 120);
});

function style(children, id = 's') {
  return el('Style', children, '', { id });
}
const lineStyle = (width = '3', color = 'ff0000ff') =>
  el('LineStyle', [text('width', width), text('color', color)]);
const mapStyle = (id, pair) => el('StyleMap', pair ? [pair] : [], '', { id });
const pair = (children) => el('Pair', [text('key', 'normal'), ...children]);

for (const [name, children, expected] of [
  ['line', [lineStyle()], { lineWidth: 3, lineColor: [1, 0, 0, 1] }],
  [
    'polygon',
    [
      el('PolyStyle', [
        text('color', 'ff00ff00'),
        text('fill', '0'),
        text('outline', '0'),
      ]),
    ],
    { polyColor: [0, 1, 0, 1], fill: false, outline: false },
  ],
  [
    'polygon defaults',
    [el('PolyStyle')],
    { polyColor: null, fill: true, outline: true },
  ],
  [
    'icon',
    [
      el('IconStyle', [
        el('Icon', [text('href', 'pin.png')]),
        text('scale', '2'),
        text('color', 'ffff0000'),
      ]),
    ],
    { icon: 'blob:packed', iconScale: 2, iconColor: [0, 0, 1, 1] },
  ],
  [
    'icon defaults',
    [el('IconStyle')],
    { icon: null, iconScale: 1, iconColor: null },
  ],
  [
    'invalid number',
    [lineStyle('bad')],
    { lineWidth: 1, lineColor: [1, 0, 0, 1] },
  ],
  ['absent number', [el('LineStyle')], { lineWidth: 1, lineColor: null }],
]) {
  test(`[ghostmaps-027] The reader resolves the ${name} style`, () => {
    const calls = [];
    const result = read(
      [style(children), mark([text('styleUrl', '#s'), point()])],
      (href) => {
        calls.push(href);
        assert.equal(href, 'pin.png');
        return 'blob:packed';
      },
    );
    assert.deepEqual(result.features[0].style, expected);
    assert.deepEqual(calls, name === 'icon' ? ['pin.png'] : []);
  });
}

for (const [name, defs, url, expected] of [
  [
    'normal map',
    [style([lineStyle()]), mapStyle('m', pair([text('styleUrl', '#s')]))],
    '#m',
    { lineWidth: 3, lineColor: [1, 0, 0, 1] },
  ],
  [
    'inline map',
    [mapStyle('m', pair([style([lineStyle()])]))],
    '#m',
    { lineWidth: 3, lineColor: [1, 0, 0, 1] },
  ],
  ['absent map id', [mapStyle('', pair([text('styleUrl', '#s')]))], '#m', {}],
  ['absent normal pair', [mapStyle('m')], '#m', {}],
  ['absent style id', [style([lineStyle()], '')], '#s', {}],
  ['remote style', [style([lineStyle()], 'remote/s')], 'remote/s', {}],
  ['cycle', [mapStyle('m', pair([text('styleUrl', '#m')]))], '#m', {}],
  ['unknown style', [], '#absent', {}],
  ['absent style', [], '', {}],
]) {
  test(`[ghostmaps-027] The reader checks the ${name}`, () => {
    assert.deepEqual(
      read([...defs, mark([text('styleUrl', url), point()])]).features[0].style,
      expected,
    );
  });
}

test('[ghostmaps-027] An inline style replaces the shared values', () => {
  assert.deepEqual(
    read([
      style([
        lineStyle(),
        el('PolyStyle', [text('fill', '0'), text('outline', '0')]),
      ]),
      mark([
        text('styleUrl', '#s'),
        style([lineStyle('5', 'ffff0000')], ''),
        point(),
      ]),
    ]).features[0].style,
    {
      lineWidth: 5,
      lineColor: [0, 0, 1, 1],
      polyColor: null,
      fill: false,
      outline: false,
    },
  );
});

test('[ghostmaps-027] The default resolver rejects an image URL', () => {
  assert.equal(
    read([
      mark([
        style([
          el('IconStyle', [
            el('Icon', [text('href', 'https://remote.test/icon.png')]),
          ]),
        ]),
        point(),
      ]),
    ]).features[0].style.icon,
    null,
  );
});

test('[ghostmaps-051] The reader accepts an absent document', () => {
  assert.deepEqual(readGhostMapsKml(null), {
    features: [],
    positions: 0,
    over: false,
  });
  assert.deepEqual(readGhostMapsKml({}), {
    features: [],
    positions: 0,
    over: false,
  });
});

test('[ghostmaps-028] The reader caps the feature total', () => {
  const result = read(Array.from({ length: 20001 }, () => mark()));
  assert.equal(result.features.length, 20000);
  assert.equal(result.over, true);
});

test('[ghostmaps-028] The reader caps the position total', () => {
  const result = read([
    mark([el('LineString', [text('coordinates', '0,0 '.repeat(250001))])]),
  ]);
  assert.equal(result.features.length, 0);
  assert.equal(result.over, true);
});

test('[ghostmaps-027] A style map without children gives an empty style', () => {
  const map = { localName: 'StyleMap', getAttribute: () => 'm' };
  const placemark = mark([text('styleUrl', '#m'), point()]);
  const document = { getElementsByTagName: () => [map, placemark] };
  assert.deepEqual(readGhostMapsKml(document).features[0].style, {});
});

test('[ghostmaps-027] The reader accepts a null style URL from a custom element', () => {
  const url = text('styleUrl', '');
  url.textContent = { trim: () => null };
  assert.deepEqual(read([mark([url, point()])]).features[0].style, {});
});

test('[ghostmaps-027] The reader resolves distinct images for separate styles', () => {
  const calls = [];
  const icon = (id, href) =>
    style([el('IconStyle', [el('Icon', [text('href', href)])])], id);
  const result = read(
    [
      icon('one', 'one.png'),
      icon('two', 'two.png'),
      mark([text('styleUrl', '#two'), point('20,40')]),
      mark([text('styleUrl', '#one'), point('12,34')]),
    ],
    (href) => {
      calls.push(href);
      const urls = { 'one.png': 'blob:first', 'two.png': 'blob:second' };
      assert.ok(Object.hasOwn(urls, href));
      return urls[href];
    },
  );
  assert.deepEqual(calls, ['one.png', 'two.png']);
  assert.deepEqual(
    result.features.map(({ style }) => style.icon),
    ['blob:second', 'blob:first'],
  );
});

test('[ghostmaps-027] The reader selects each normal pair after a highlight pair', () => {
  const map = (id, normal, highlight) =>
    el(
      'StyleMap',
      [
        el('Pair', [text('key', 'highlight'), text('styleUrl', highlight)]),
        pair([text('styleUrl', normal)]),
      ],
      '',
      { id },
    );
  const result = read([
    style([lineStyle('3')], 'one'),
    style([lineStyle('5')], 'two'),
    map('first', '#one', '#two'),
    map('second', '#two', '#one'),
    mark([text('styleUrl', '#second'), point('20,40')]),
    mark([text('styleUrl', '#first'), point('12,34')]),
  ]);
  assert.deepEqual(
    result.features.map(({ style }) => style.lineWidth),
    [5, 3],
  );
});
