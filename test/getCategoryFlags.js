'use strict';

var test = require('tape');
var forEach = require('for-each');

var getCategoryFlags = require('../getCategoryFlags');
var getConditionsForCategory = require('../getConditionsForCategory');
var getRangePairs = require('../getRangePairs');

/** @type {(keyof import('../getCategoryFlags').CategoryFlags)[]} */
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

test('getCategoryFlags', function (t) {
	t['throws'](
		// @ts-expect-error
		function () { getCategoryFlags('not a category'); },
		RangeError,
		'invalid category throws'
	);

	forEach(getRangePairs(), function (pair) {
		var category = pair[1];
		t.test('category: ' + category, function (st) {
			var flags = getCategoryFlags(category);

			st.ok(
				flags && typeof flags === 'object',
				'returns an object'
			);
			forEach(flagNames, function (flag) {
				st.ok(
					flag in flags && typeof flags[flag] === 'boolean',
					'has boolean ' + flag + ' flag'
				);
			});

			if (flags.patternTrailers) {
				st.ok(flags.patterns, 'patternTrailers implies patterns');
			}

			if (flags.subpathSlash) {
				st.ok(flags.patternTrailers, 'subpathSlash implies patternTrailers');
				st.notOk(flags.nodeModulesSuffix, 'subpathSlash implies not nodeModulesSuffix');
			}

			if (flags.patternDollarExpansion) {
				st.ok(flags.patterns, 'patternDollarExpansion implies patterns');
				st.notOk(flags.strictSegments, 'patternDollarExpansion implies not strictSegments');
			}

			if (flags.dotSegmentTargets) {
				st.notOk(flags.strictSegments, 'dotSegmentTargets implies not strictSegments');
			}

			if (flags.requireESMFinalization) {
				st.ok(flags.dirSlash, 'requireESMFinalization implies dirSlash');
				st.notOk(flags.patterns, 'requireESMFinalization implies not patterns');
			}

			if (flags.bareTargetsFromImporter) {
				st.ok(flags.dotSegmentTargets, 'bareTargetsFromImporter implies dotSegmentTargets');
			}

			if (flags.esmMainRequiresPackageJSON && getConditionsForCategory(category) !== null) {
				st.ok(flags.requireESMFinalization, 'esmMainRequiresPackageJSON, with `imports` support, implies requireESMFinalization');
			}

			if (flags.importHashFragment) {
				st.equal(getConditionsForCategory(category), null, 'importHashFragment implies no `imports` support');
			}

			if (flags.requireJSONSyntaxError) {
				st.notEqual(getConditionsForCategory(category), null, 'requireJSONSyntaxError implies `imports` support');
				st.ok(flags.requireNumberBooleanImportsThrows, 'requireJSONSyntaxError implies requireNumberBooleanImportsThrows');
			}

			if (flags.requireNumberBooleanImportsThrows) {
				st.ok(flags.nodeModulesSuffix, 'requireNumberBooleanImportsThrows implies nodeModulesSuffix');
			}

			if (flags.importTrailingSlashNotFound) {
				st.notEqual(getConditionsForCategory(category), null, 'importTrailingSlashNotFound implies `imports` support');
			}

			st.equal(flags.builtinTargets, flags.strictSegments, 'builtinTargets and strictSegments arrived together');

			st.end();
		});
	});

	t.test('specific category flags', function (st) {
		/** @type {{ [k in import('../types').Category]: import('../getCategoryFlags').CategoryFlags }} */
		var expected = {
			'pre-imports': {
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
			'pre-imports-hash-fragment': {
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
				esmMainRequiresPackageJSON: true,
				importHashFragment: true,
				requireJSONSyntaxError: false,
				requireNumberBooleanImportsThrows: false,
				importTrailingSlashNotFound: false
			},
			'imports-dot-segments': {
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
			imports: {
				patterns: false,
				patternTrailers: false,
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
			patterns: {
				patterns: true,
				patternTrailers: false,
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
			'pattern-trailers-dollar-expansion': {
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
			'pattern-trailers': {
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
			'pattern-trailers+strict-segments': {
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
			'pattern-trailers-no-dir-slash-loose-segments': {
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
			'pattern-trailers-no-dir-slash-node-modules-suffix': {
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
			'pattern-trailers-no-dir-slash-node-modules-suffix+invalid-package-config': {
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
			'pattern-trailers-no-dir-slash-node-modules-suffix+ignore-number-boolean-imports': {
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
				importTrailingSlashNotFound: false
			},
			'pattern-trailers-no-dir-slash': {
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
			'pattern-trailers-no-dir-slash-trailing-slash-not-found': {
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
			'pattern-trailers-no-dir-slash+module-sync-node-modules-suffix': {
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
			'pattern-trailers-no-dir-slash+module-sync': {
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
			'pattern-trailers-no-dir-slash+module-sync-trailing-slash-not-found': {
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
			'subpath-imports-slash-trailing-slash-not-found': {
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
			'subpath-imports-slash': {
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
				importTrailingSlashNotFound: false
			}
		};

		forEach(getRangePairs(), function (pair) {
			var category = pair[1];
			st.deepEqual(getCategoryFlags(category), expected[category], 'flags for ' + category + ' are as expected');
		});

		st.end();
	});

	t.end();
});
