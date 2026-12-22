declare const ranges: {
	__proto__: null;
	'^24.15 || >= 25.9': 'subpath-imports-slash';
	'24.14.x || 25.4 - 25.8': 'subpath-imports-slash-trailing-slash-not-found';
	'22.22.3 - 22': 'pattern-trailers-no-dir-slash+module-sync';
	'22.12 - 22.22.2 || 23 - 24.13 || 25 - 25.3': 'pattern-trailers-no-dir-slash+module-sync-trailing-slash-not-found';
	'^20.19': 'pattern-trailers-no-dir-slash+module-sync-node-modules-suffix';
	'22.10 - 22.11': 'pattern-trailers-no-dir-slash-trailing-slash-not-found';
	'21.6 - 21 || 22.0 - 22.9': 'pattern-trailers-no-dir-slash';
	'21.5.x': 'pattern-trailers-no-dir-slash-node-modules-suffix+ignore-number-boolean-imports';
	'21.0 - 21.4': 'pattern-trailers-no-dir-slash-node-modules-suffix+invalid-package-config';
	'17.1 - 20.18': 'pattern-trailers-no-dir-slash-node-modules-suffix';
	'17.0.x': 'pattern-trailers-no-dir-slash-loose-segments';
	'16.14 - 16': 'pattern-trailers+strict-segments';
	'16.10 - 16.13': 'pattern-trailers';
	'^14.19': 'pattern-trailers-dollar-expansion';
	'^12.20 || 14.13 - 14.18 || 15.x || 16.0 - 16.9': 'patterns';
	'~12.19 || 14.9 - 14.12': 'imports';
	'14.6 - 14.8': 'imports-dot-segments';
	'12.0 - 12.18 || 13 - 14.5': 'pre-imports-hash-fragment';
	'< 12': 'pre-imports';
};

export = ranges;
