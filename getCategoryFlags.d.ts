import type { Category } from './types';

declare namespace getCategoryFlags {
	interface CategoryFlags {
		patterns: boolean;
		patternTrailers: boolean;
		dirSlash: boolean;
		subpathSlash: boolean;
		dotSegmentTargets: boolean;
		strictSegments: boolean;
		builtinTargets: boolean;
		nodeModulesSuffix: boolean;
		patternDollarExpansion: boolean;
		requireESMFinalization: boolean;
		bareTargetsFromImporter: boolean;
		esmMainRequiresPackageJSON: boolean;
		importHashFragment: boolean;
		requireJSONSyntaxError: boolean;
		requireNumberBooleanImportsThrows: boolean;
		importTrailingSlashNotFound: boolean;
	}
}

declare function getCategoryFlags(category: Category): getCategoryFlags.CategoryFlags;

export = getCategoryFlags;
