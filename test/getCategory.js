'use strict';

var test = require('tape');
var forEach = require('for-each');
var semver = require('semver');

var getCategory = require('../getCategory');
var getRange = require('../getRange');

var boundaryVersions = require('./versions');

test('getCategory', function (t) {
	t['throws'](
		function () { getCategory('not a version'); },
		RangeError,
		'invalid version throws'
	);
	t['throws'](
		function () { getCategory('^1.2.3'); },
		RangeError,
		'semver range throws'
	);

	t.doesNotThrow(
		function () { getCategory(process.version); },
		'current node version has a category'
	);

	forEach(boundaryVersions, function (version) {
		t.test('boundary version: ' + version, function (st) {
			st.test('default version', function (s2t) {
				var origVersion = process.version;
				Object.defineProperty(process, 'version', { value: version });
				s2t.teardown(function () { Object.defineProperty(process, 'version', { value: origVersion }); });

				s2t.equal(
					getCategory(),
					getCategory(version),
					'category with an explicit version matches the defaulted process.version'
				);

				s2t.end();
			});

			var range = getRange(getCategory(version));
			st.ok(
				semver.satisfies(version, range),
				'version ' + version + ' satisfies range ' + range
			);

			st.end();
		});
	});

	t.test('expected categories', function (st) {
		forEach({
			'v10.24.1': 'pre-imports',
			'v11.15.0': 'pre-imports',
			'v12.0.0': 'pre-imports-hash-fragment',
			'v12.18.4': 'pre-imports-hash-fragment',
			'v12.19.0': 'imports',
			'v12.19.1': 'imports',
			'v12.20.0': 'patterns',
			'v13.0.0': 'pre-imports-hash-fragment',
			'v13.14.0': 'pre-imports-hash-fragment',
			'v14.5.0': 'pre-imports-hash-fragment',
			'v14.6.0': 'imports-dot-segments',
			'v14.8.0': 'imports-dot-segments',
			'v14.9.0': 'imports',
			'v14.12.0': 'imports',
			'v14.13.0': 'patterns',
			'v14.18.3': 'patterns',
			'v14.19.0': 'pattern-trailers-dollar-expansion',
			'v14.21.3': 'pattern-trailers-dollar-expansion',
			'v15.14.0': 'patterns',
			'v16.9.1': 'patterns',
			'v16.10.0': 'pattern-trailers',
			'v16.13.2': 'pattern-trailers',
			'v16.14.0': 'pattern-trailers+strict-segments',
			'v16.20.2': 'pattern-trailers+strict-segments',
			'v17.0.0': 'pattern-trailers-no-dir-slash-loose-segments',
			'v17.0.1': 'pattern-trailers-no-dir-slash-loose-segments',
			'v17.1.0': 'pattern-trailers-no-dir-slash-node-modules-suffix',
			'v18.20.8': 'pattern-trailers-no-dir-slash-node-modules-suffix',
			'v20.18.3': 'pattern-trailers-no-dir-slash-node-modules-suffix',
			'v20.19.0': 'pattern-trailers-no-dir-slash+module-sync-node-modules-suffix',
			'v20.20.2': 'pattern-trailers-no-dir-slash+module-sync-node-modules-suffix',
			'v21.0.0': 'pattern-trailers-no-dir-slash-node-modules-suffix+invalid-package-config',
			'v21.4.0': 'pattern-trailers-no-dir-slash-node-modules-suffix+invalid-package-config',
			'v21.5.0': 'pattern-trailers-no-dir-slash-node-modules-suffix+ignore-number-boolean-imports',
			'v21.6.0': 'pattern-trailers-no-dir-slash',
			'v21.7.3': 'pattern-trailers-no-dir-slash',
			'v22.9.0': 'pattern-trailers-no-dir-slash',
			'v22.10.0': 'pattern-trailers-no-dir-slash-trailing-slash-not-found',
			'v22.11.0': 'pattern-trailers-no-dir-slash-trailing-slash-not-found',
			'v22.12.0': 'pattern-trailers-no-dir-slash+module-sync-trailing-slash-not-found',
			'v22.22.2': 'pattern-trailers-no-dir-slash+module-sync-trailing-slash-not-found',
			'v22.22.3': 'pattern-trailers-no-dir-slash+module-sync',
			'v22.24.0': 'pattern-trailers-no-dir-slash+module-sync',
			'v23.0.0': 'pattern-trailers-no-dir-slash+module-sync-trailing-slash-not-found',
			'v23.11.1': 'pattern-trailers-no-dir-slash+module-sync-trailing-slash-not-found',
			'v24.13.0': 'pattern-trailers-no-dir-slash+module-sync-trailing-slash-not-found',
			'v24.14.0': 'subpath-imports-slash-trailing-slash-not-found',
			'v24.14.1': 'subpath-imports-slash-trailing-slash-not-found',
			'v24.15.0': 'subpath-imports-slash',
			'v25.3.0': 'pattern-trailers-no-dir-slash+module-sync-trailing-slash-not-found',
			'v25.4.0': 'subpath-imports-slash-trailing-slash-not-found',
			'v25.8.2': 'subpath-imports-slash-trailing-slash-not-found',
			'v25.9.0': 'subpath-imports-slash',
			'v26.0.0': 'subpath-imports-slash'
		}, function (category, version) {
			st.equal(getCategory(version), category, version + ' is in category ' + category);
		});

		st.end();
	});

	t.end();
});
