'use strict';

var test = require('tape');
var forEach = require('for-each');

var getFlagsForRange = require('../getFlagsForRange');
var getCategoriesForRange = require('../getCategoriesForRange');
var getCategory = require('../getCategory');
var getCategoryFlags = require('../getCategoryFlags');
var getRangePairs = require('../getRangePairs');

var boundaryVersions = require('./versions');

/** @type {{ [flag in keyof import('../getCategoryFlags').CategoryFlags]: 'feature' | 'restriction' }} */
var polarities = {
	patterns: 'feature',
	patternTrailers: 'feature',
	dirSlash: 'feature',
	subpathSlash: 'feature',
	dotSegmentTargets: 'feature',
	strictSegments: 'restriction',
	builtinTargets: 'feature',
	nodeModulesSuffix: 'restriction',
	patternDollarExpansion: 'restriction',
	requireESMFinalization: 'restriction',
	bareTargetsFromImporter: 'restriction',
	esmMainRequiresPackageJSON: 'restriction',
	importHashFragment: 'restriction',
	requireJSONSyntaxError: 'restriction',
	requireNumberBooleanImportsThrows: 'restriction',
	importTrailingSlashNotFound: 'restriction'
};

/** @type {(keyof typeof polarities)[]} */
var flagNames = [
	'patterns',
	'patternTrailers',
	'dirSlash',
	'subpathSlash',
	'dotSegmentTargets',
	'strictSegments',
	'builtinTargets',
	'nodeModulesSuffix',
	'patternDollarExpansion',
	'requireESMFinalization',
	'bareTargetsFromImporter',
	'esmMainRequiresPackageJSON',
	'importHashFragment',
	'requireJSONSyntaxError',
	'requireNumberBooleanImportsThrows',
	'importTrailingSlashNotFound'
];

test('getFlagsForRange', function (t) {
	t['throws'](
		function () { getFlagsForRange('not a version'); },
		TypeError,
		'invalid version range throws'
	);

	t['throws'](
		function () { getFlagsForRange('>= 3 < 2'); },
		RangeError,
		'a range matching no category throws'
	);

	t.deepEqual(
		getFlagsForRange(process.version),
		getCategoryFlags(getCategory(process.version)),
		'the current version yields its category flags'
	);

	forEach(boundaryVersions, function (version) {
		t.deepEqual(
			getFlagsForRange(version),
			getCategoryFlags(getCategory(version)),
			'boundary version ' + version + ' yields its category flags'
		);
	});

	t.test('flag polarities', function (st) {
		var pairs = getRangePairs();

		forEach(flagNames, function (flag) {
			var withFlag = pairs.filter(function (pair) { return getCategoryFlags(pair[1])[flag]; });
			var withoutFlag = pairs.filter(function (pair) { return !getCategoryFlags(pair[1])[flag]; });

			st.ok(withFlag.length > 0 && withoutFlag.length > 0, flag + ': is true in some categories and false in others');

			forEach(withFlag, function (a) {
				forEach(withoutFlag, function (b) {
					var range = a[0] + ' || ' + b[0];
					st.equal(
						getFlagsForRange(range)[flag],
						polarities[flag] === 'restriction',
						flag + ' (' + polarities[flag] + '): ' + a[1] + ' + ' + b[1] + ' yields ' + (polarities[flag] === 'restriction')
					);
				});
			});
		});

		st.end();
	});

	t.test('every flag combines across all overlapping categories', function (st) {
		forEach([
			'*',
			'>= 12',
			'>= 14.6',
			'^14',
			'^16',
			'^17',
			'>= 18',
			'12.19 - 16.13'
		], function (range) {
			var categoryFlags = getCategoriesForRange(range).map(getCategoryFlags);
			var flags = getFlagsForRange(range);

			forEach(flagNames, function (flag) {
				var expected = polarities[flag] === 'feature'
					? categoryFlags.every(function (f) { return f[flag]; })
					: categoryFlags.some(function (f) { return f[flag]; });
				st.equal(flags[flag], expected, range + ': ' + flag + ' is ' + expected);
			});
		});

		st.end();
	});

	t.test('specific ranges', function (st) {
		/** @type {{ [range: string]: import('../getCategoryFlags').CategoryFlags }} */
		var expected = {
			'< 12': {
				patterns: false,
				patternTrailers: false,
				dirSlash: false,
				subpathSlash: false,
				dotSegmentTargets: false,
				strictSegments: false,
				builtinTargets: false,
				nodeModulesSuffix: false,
				patternDollarExpansion: false,
				requireESMFinalization: false,
				bareTargetsFromImporter: false,
				esmMainRequiresPackageJSON: false,
				importHashFragment: false,
				requireJSONSyntaxError: false,
				requireNumberBooleanImportsThrows: false,
				importTrailingSlashNotFound: false
			},
			// spans the experimental loader (11.x) and the ESM resolver (12.0+), which treats `#` as a URL fragment
			'< 12.19': {
				patterns: false,
				patternTrailers: false,
				dirSlash: false,
				subpathSlash: false,
				dotSegmentTargets: false,
				strictSegments: false,
				builtinTargets: false,
				nodeModulesSuffix: false,
				patternDollarExpansion: false,
				requireESMFinalization: false,
				bareTargetsFromImporter: false,
				esmMainRequiresPackageJSON: false,
				importHashFragment: true,
				requireJSONSyntaxError: false,
				requireNumberBooleanImportsThrows: false,
				importTrailingSlashNotFound: false
			},
			'14.6 - 14.8': {
				patterns: false,
				patternTrailers: false,
				dirSlash: true,
				subpathSlash: false,
				dotSegmentTargets: true,
				strictSegments: false,
				builtinTargets: false,
				nodeModulesSuffix: true,
				patternDollarExpansion: false,
				requireESMFinalization: true,
				bareTargetsFromImporter: true,
				esmMainRequiresPackageJSON: true,
				importHashFragment: false,
				requireJSONSyntaxError: true,
				requireNumberBooleanImportsThrows: true,
				importTrailingSlashNotFound: true
			},
			// spans `imports-dot-segments` (which allows `.`/`..` target segments) and `^16.14 || >= 17.1` (strict segments)
			'>= 14.6': {
				patterns: false,
				patternTrailers: false,
				dirSlash: false,
				subpathSlash: false,
				dotSegmentTargets: false,
				strictSegments: true,
				builtinTargets: false,
				nodeModulesSuffix: true,
				patternDollarExpansion: true,
				requireESMFinalization: true,
				bareTargetsFromImporter: true,
				esmMainRequiresPackageJSON: true,
				importHashFragment: false,
				requireJSONSyntaxError: true,
				requireNumberBooleanImportsThrows: true,
				importTrailingSlashNotFound: true
			},
			// spans 14.8 (exact-file-only `require` targets) and 14.9 (extension and directory lookup for folder mapping targets)
			'14.6 - 14.9': {
				patterns: false,
				patternTrailers: false,
				dirSlash: true,
				subpathSlash: false,
				dotSegmentTargets: false,
				strictSegments: false,
				builtinTargets: false,
				nodeModulesSuffix: true,
				patternDollarExpansion: false,
				requireESMFinalization: true,
				bareTargetsFromImporter: true,
				esmMainRequiresPackageJSON: true,
				importHashFragment: false,
				requireJSONSyntaxError: true,
				requireNumberBooleanImportsThrows: true,
				importTrailingSlashNotFound: true
			},
			// every version has folder mappings, but only 14.9+ give their targets extension and directory lookup under `require`
			'^14.6': {
				patterns: false,
				patternTrailers: false,
				dirSlash: true,
				subpathSlash: false,
				dotSegmentTargets: false,
				strictSegments: false,
				builtinTargets: false,
				nodeModulesSuffix: true,
				patternDollarExpansion: true,
				requireESMFinalization: true,
				bareTargetsFromImporter: true,
				esmMainRequiresPackageJSON: true,
				importHashFragment: false,
				requireJSONSyntaxError: true,
				requireNumberBooleanImportsThrows: true,
				importTrailingSlashNotFound: true
			},
			'14.9 - 16': {
				patterns: false,
				patternTrailers: false,
				dirSlash: true,
				subpathSlash: false,
				dotSegmentTargets: false,
				strictSegments: true,
				builtinTargets: false,
				nodeModulesSuffix: true,
				patternDollarExpansion: true,
				requireESMFinalization: false,
				bareTargetsFromImporter: false,
				esmMainRequiresPackageJSON: false,
				importHashFragment: false,
				requireJSONSyntaxError: true,
				requireNumberBooleanImportsThrows: true,
				importTrailingSlashNotFound: false
			},
			// spans `patterns`, `pattern-trailers`, and `pattern-trailers+strict-segments`
			'^16': {
				patterns: true,
				patternTrailers: false,
				dirSlash: true,
				subpathSlash: false,
				dotSegmentTargets: false,
				strictSegments: true,
				builtinTargets: false,
				nodeModulesSuffix: true,
				patternDollarExpansion: true,
				requireESMFinalization: false,
				bareTargetsFromImporter: false,
				esmMainRequiresPackageJSON: false,
				importHashFragment: false,
				requireJSONSyntaxError: true,
				requireNumberBooleanImportsThrows: true,
				importTrailingSlashNotFound: false
			},
			'^14.19': {
				patterns: true,
				patternTrailers: true,
				dirSlash: true,
				subpathSlash: false,
				dotSegmentTargets: false,
				strictSegments: false,
				builtinTargets: false,
				nodeModulesSuffix: true,
				patternDollarExpansion: true,
				requireESMFinalization: false,
				bareTargetsFromImporter: false,
				esmMainRequiresPackageJSON: false,
				importHashFragment: false,
				requireJSONSyntaxError: true,
				requireNumberBooleanImportsThrows: true,
				importTrailingSlashNotFound: false
			},
			'16.10 - 16.13': {
				patterns: true,
				patternTrailers: true,
				dirSlash: true,
				subpathSlash: false,
				dotSegmentTargets: false,
				strictSegments: false,
				builtinTargets: false,
				nodeModulesSuffix: true,
				patternDollarExpansion: false,
				requireESMFinalization: false,
				bareTargetsFromImporter: false,
				esmMainRequiresPackageJSON: false,
				importHashFragment: false,
				requireJSONSyntaxError: true,
				requireNumberBooleanImportsThrows: true,
				importTrailingSlashNotFound: false
			},
			// spans 14.19 (`$` replacement patterns) and 16.10 (literal substitution)
			'^14.19 || 16.10 - 16.13': {
				patterns: true,
				patternTrailers: true,
				dirSlash: true,
				subpathSlash: false,
				dotSegmentTargets: false,
				strictSegments: false,
				builtinTargets: false,
				nodeModulesSuffix: true,
				patternDollarExpansion: true,
				requireESMFinalization: false,
				bareTargetsFromImporter: false,
				esmMainRequiresPackageJSON: false,
				importHashFragment: false,
				requireJSONSyntaxError: true,
				requireNumberBooleanImportsThrows: true,
				importTrailingSlashNotFound: false
			},
			'>= 16.10': {
				patterns: true,
				patternTrailers: true,
				dirSlash: false,
				subpathSlash: false,
				dotSegmentTargets: false,
				strictSegments: true,
				builtinTargets: false,
				nodeModulesSuffix: true,
				patternDollarExpansion: false,
				requireESMFinalization: false,
				bareTargetsFromImporter: false,
				esmMainRequiresPackageJSON: false,
				importHashFragment: false,
				requireJSONSyntaxError: true,
				requireNumberBooleanImportsThrows: true,
				importTrailingSlashNotFound: true
			},
			'16.14 - 16': {
				patterns: true,
				patternTrailers: true,
				dirSlash: true,
				subpathSlash: false,
				dotSegmentTargets: false,
				strictSegments: true,
				builtinTargets: true,
				nodeModulesSuffix: true,
				patternDollarExpansion: false,
				requireESMFinalization: false,
				bareTargetsFromImporter: false,
				esmMainRequiresPackageJSON: false,
				importHashFragment: false,
				requireJSONSyntaxError: true,
				requireNumberBooleanImportsThrows: true,
				importTrailingSlashNotFound: false
			},
			// spans 16.14 (strict segments, builtin targets, folder mappings) and 17.0 (none of those)
			'16.14 - 17.0': {
				patterns: true,
				patternTrailers: true,
				dirSlash: false,
				subpathSlash: false,
				dotSegmentTargets: false,
				strictSegments: true,
				builtinTargets: false,
				nodeModulesSuffix: true,
				patternDollarExpansion: false,
				requireESMFinalization: false,
				bareTargetsFromImporter: false,
				esmMainRequiresPackageJSON: false,
				importHashFragment: false,
				requireJSONSyntaxError: true,
				requireNumberBooleanImportsThrows: true,
				importTrailingSlashNotFound: false
			},
			'17.0.x': {
				patterns: true,
				patternTrailers: true,
				dirSlash: false,
				subpathSlash: false,
				dotSegmentTargets: false,
				strictSegments: false,
				builtinTargets: false,
				nodeModulesSuffix: true,
				patternDollarExpansion: false,
				requireESMFinalization: false,
				bareTargetsFromImporter: false,
				esmMainRequiresPackageJSON: false,
				importHashFragment: false,
				requireJSONSyntaxError: true,
				requireNumberBooleanImportsThrows: true,
				importTrailingSlashNotFound: false
			},
			'^17': {
				patterns: true,
				patternTrailers: true,
				dirSlash: false,
				subpathSlash: false,
				dotSegmentTargets: false,
				strictSegments: true,
				builtinTargets: false,
				nodeModulesSuffix: true,
				patternDollarExpansion: false,
				requireESMFinalization: false,
				bareTargetsFromImporter: false,
				esmMainRequiresPackageJSON: false,
				importHashFragment: false,
				requireJSONSyntaxError: true,
				requireNumberBooleanImportsThrows: true,
				importTrailingSlashNotFound: false
			},
			'>= 17.1': {
				patterns: true,
				patternTrailers: true,
				dirSlash: false,
				subpathSlash: false,
				dotSegmentTargets: false,
				strictSegments: true,
				builtinTargets: true,
				nodeModulesSuffix: true,
				patternDollarExpansion: false,
				requireESMFinalization: false,
				bareTargetsFromImporter: false,
				esmMainRequiresPackageJSON: false,
				importHashFragment: false,
				requireJSONSyntaxError: true,
				requireNumberBooleanImportsThrows: true,
				importTrailingSlashNotFound: true
			},
			// spans 20.18 and 20.19, both of which stop the scope lookup at a `node_modules`-suffixed directory
			'^20': {
				patterns: true,
				patternTrailers: true,
				dirSlash: false,
				subpathSlash: false,
				dotSegmentTargets: false,
				strictSegments: true,
				builtinTargets: true,
				nodeModulesSuffix: true,
				patternDollarExpansion: false,
				requireESMFinalization: false,
				bareTargetsFromImporter: false,
				esmMainRequiresPackageJSON: false,
				importHashFragment: false,
				requireJSONSyntaxError: true,
				requireNumberBooleanImportsThrows: true,
				importTrailingSlashNotFound: false
			},
			// includes 21.0 - 21.5, which stop the scope lookup at a `node_modules`-suffixed directory
			'^21': {
				patterns: true,
				patternTrailers: true,
				dirSlash: false,
				subpathSlash: false,
				dotSegmentTargets: false,
				strictSegments: true,
				builtinTargets: true,
				nodeModulesSuffix: true,
				patternDollarExpansion: false,
				requireESMFinalization: false,
				bareTargetsFromImporter: false,
				esmMainRequiresPackageJSON: false,
				importHashFragment: false,
				requireJSONSyntaxError: false,
				requireNumberBooleanImportsThrows: true,
				importTrailingSlashNotFound: false
			},
			// 21.5 still stops the scope lookup at a `node_modules`-suffixed directory, but ignores a number or boolean `imports` under `require`
			'>= 21.5': {
				patterns: true,
				patternTrailers: true,
				dirSlash: false,
				subpathSlash: false,
				dotSegmentTargets: false,
				strictSegments: true,
				builtinTargets: true,
				nodeModulesSuffix: true,
				patternDollarExpansion: false,
				requireESMFinalization: false,
				bareTargetsFromImporter: false,
				esmMainRequiresPackageJSON: false,
				importHashFragment: false,
				requireJSONSyntaxError: false,
				requireNumberBooleanImportsThrows: false,
				importTrailingSlashNotFound: true
			},
			'>= 21.6': {
				patterns: true,
				patternTrailers: true,
				dirSlash: false,
				subpathSlash: false,
				dotSegmentTargets: false,
				strictSegments: true,
				builtinTargets: true,
				nodeModulesSuffix: false,
				patternDollarExpansion: false,
				requireESMFinalization: false,
				bareTargetsFromImporter: false,
				esmMainRequiresPackageJSON: false,
				importHashFragment: false,
				requireJSONSyntaxError: false,
				requireNumberBooleanImportsThrows: false,
				importTrailingSlashNotFound: true
			},
			'^24.14 || >= 25.4': {
				patterns: true,
				patternTrailers: true,
				dirSlash: false,
				subpathSlash: true,
				dotSegmentTargets: false,
				strictSegments: true,
				builtinTargets: true,
				nodeModulesSuffix: false,
				patternDollarExpansion: false,
				requireESMFinalization: false,
				bareTargetsFromImporter: false,
				esmMainRequiresPackageJSON: false,
				importHashFragment: false,
				requireJSONSyntaxError: false,
				requireNumberBooleanImportsThrows: false,
				importTrailingSlashNotFound: true
			},
			// includes 25.0 - 25.3, which lack `#/` support
			'>= 24.14': {
				patterns: true,
				patternTrailers: true,
				dirSlash: false,
				subpathSlash: false,
				dotSegmentTargets: false,
				strictSegments: true,
				builtinTargets: true,
				nodeModulesSuffix: false,
				patternDollarExpansion: false,
				requireESMFinalization: false,
				bareTargetsFromImporter: false,
				esmMainRequiresPackageJSON: false,
				importHashFragment: false,
				requireJSONSyntaxError: false,
				requireNumberBooleanImportsThrows: false,
				importTrailingSlashNotFound: true
			},
			// only the 22.x, 24.x, and 25.x+ versions that have the trailing-slash `ERR_UNSUPPORTED_DIR_IMPORT` fix
			'^22.22.3 || ^24.15 || >= 25.9': {
				patterns: true,
				patternTrailers: true,
				dirSlash: false,
				subpathSlash: false,
				dotSegmentTargets: false,
				strictSegments: true,
				builtinTargets: true,
				nodeModulesSuffix: false,
				patternDollarExpansion: false,
				requireESMFinalization: false,
				bareTargetsFromImporter: false,
				esmMainRequiresPackageJSON: false,
				importHashFragment: false,
				requireJSONSyntaxError: false,
				requireNumberBooleanImportsThrows: false,
				importTrailingSlashNotFound: false
			},
			'*': {
				patterns: false,
				patternTrailers: false,
				dirSlash: false,
				subpathSlash: false,
				dotSegmentTargets: false,
				strictSegments: true,
				builtinTargets: false,
				nodeModulesSuffix: true,
				patternDollarExpansion: true,
				requireESMFinalization: true,
				bareTargetsFromImporter: true,
				esmMainRequiresPackageJSON: true,
				importHashFragment: true,
				requireJSONSyntaxError: true,
				requireNumberBooleanImportsThrows: true,
				importTrailingSlashNotFound: true
			}
		};

		forEach(expected, function (flags, range) {
			st.deepEqual(getFlagsForRange(String(range)), flags, 'flags for `' + range + '` are as expected');
		});

		st.end();
	});

	t.end();
});
