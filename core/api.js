(() => {
var __webpack_modules__ = ({
"./node_modules/.pnpm/semver@7.7.3/node_modules/semver/classes/semver.js"(module, __unused_rspack_exports, __webpack_require__) {


const debug = __webpack_require__("./node_modules/.pnpm/semver@7.7.3/node_modules/semver/internal/debug.js")
const { MAX_LENGTH, MAX_SAFE_INTEGER } = __webpack_require__("./node_modules/.pnpm/semver@7.7.3/node_modules/semver/internal/constants.js")
const { safeRe: re, t } = __webpack_require__("./node_modules/.pnpm/semver@7.7.3/node_modules/semver/internal/re.js")

const parseOptions = __webpack_require__("./node_modules/.pnpm/semver@7.7.3/node_modules/semver/internal/parse-options.js")
const { compareIdentifiers } = __webpack_require__("./node_modules/.pnpm/semver@7.7.3/node_modules/semver/internal/identifiers.js")
class SemVer {
  constructor (version, options) {
    options = parseOptions(options)

    if (version instanceof SemVer) {
      if (version.loose === !!options.loose &&
        version.includePrerelease === !!options.includePrerelease) {
        return version
      } else {
        version = version.version
      }
    } else if (typeof version !== 'string') {
      throw new TypeError(`Invalid version. Must be a string. Got type "${typeof version}".`)
    }

    if (version.length > MAX_LENGTH) {
      throw new TypeError(
        `version is longer than ${MAX_LENGTH} characters`
      )
    }

    debug('SemVer', version, options)
    this.options = options
    this.loose = !!options.loose
    // this isn't actually relevant for versions, but keep it so that we
    // don't run into trouble passing this.options around.
    this.includePrerelease = !!options.includePrerelease

    const m = version.trim().match(options.loose ? re[t.LOOSE] : re[t.FULL])

    if (!m) {
      throw new TypeError(`Invalid Version: ${version}`)
    }

    this.raw = version

    // these are actually numbers
    this.major = +m[1]
    this.minor = +m[2]
    this.patch = +m[3]

    if (this.major > MAX_SAFE_INTEGER || this.major < 0) {
      throw new TypeError('Invalid major version')
    }

    if (this.minor > MAX_SAFE_INTEGER || this.minor < 0) {
      throw new TypeError('Invalid minor version')
    }

    if (this.patch > MAX_SAFE_INTEGER || this.patch < 0) {
      throw new TypeError('Invalid patch version')
    }

    // numberify any prerelease numeric ids
    if (!m[4]) {
      this.prerelease = []
    } else {
      this.prerelease = m[4].split('.').map((id) => {
        if (/^[0-9]+$/.test(id)) {
          const num = +id
          if (num >= 0 && num < MAX_SAFE_INTEGER) {
            return num
          }
        }
        return id
      })
    }

    this.build = m[5] ? m[5].split('.') : []
    this.format()
  }

  format () {
    this.version = `${this.major}.${this.minor}.${this.patch}`
    if (this.prerelease.length) {
      this.version += `-${this.prerelease.join('.')}`
    }
    return this.version
  }

  toString () {
    return this.version
  }

  compare (other) {
    debug('SemVer.compare', this.version, this.options, other)
    if (!(other instanceof SemVer)) {
      if (typeof other === 'string' && other === this.version) {
        return 0
      }
      other = new SemVer(other, this.options)
    }

    if (other.version === this.version) {
      return 0
    }

    return this.compareMain(other) || this.comparePre(other)
  }

  compareMain (other) {
    if (!(other instanceof SemVer)) {
      other = new SemVer(other, this.options)
    }

    if (this.major < other.major) {
      return -1
    }
    if (this.major > other.major) {
      return 1
    }
    if (this.minor < other.minor) {
      return -1
    }
    if (this.minor > other.minor) {
      return 1
    }
    if (this.patch < other.patch) {
      return -1
    }
    if (this.patch > other.patch) {
      return 1
    }
    return 0
  }

  comparePre (other) {
    if (!(other instanceof SemVer)) {
      other = new SemVer(other, this.options)
    }

    // NOT having a prerelease is > having one
    if (this.prerelease.length && !other.prerelease.length) {
      return -1
    } else if (!this.prerelease.length && other.prerelease.length) {
      return 1
    } else if (!this.prerelease.length && !other.prerelease.length) {
      return 0
    }

    let i = 0
    do {
      const a = this.prerelease[i]
      const b = other.prerelease[i]
      debug('prerelease compare', i, a, b)
      if (a === undefined && b === undefined) {
        return 0
      } else if (b === undefined) {
        return 1
      } else if (a === undefined) {
        return -1
      } else if (a === b) {
        continue
      } else {
        return compareIdentifiers(a, b)
      }
    } while (++i)
  }

  compareBuild (other) {
    if (!(other instanceof SemVer)) {
      other = new SemVer(other, this.options)
    }

    let i = 0
    do {
      const a = this.build[i]
      const b = other.build[i]
      debug('build compare', i, a, b)
      if (a === undefined && b === undefined) {
        return 0
      } else if (b === undefined) {
        return 1
      } else if (a === undefined) {
        return -1
      } else if (a === b) {
        continue
      } else {
        return compareIdentifiers(a, b)
      }
    } while (++i)
  }

  // preminor will bump the version up to the next minor release, and immediately
  // down to pre-release. premajor and prepatch work the same way.
  inc (release, identifier, identifierBase) {
    if (release.startsWith('pre')) {
      if (!identifier && identifierBase === false) {
        throw new Error('invalid increment argument: identifier is empty')
      }
      // Avoid an invalid semver results
      if (identifier) {
        const match = `-${identifier}`.match(this.options.loose ? re[t.PRERELEASELOOSE] : re[t.PRERELEASE])
        if (!match || match[1] !== identifier) {
          throw new Error(`invalid identifier: ${identifier}`)
        }
      }
    }

    switch (release) {
      case 'premajor':
        this.prerelease.length = 0
        this.patch = 0
        this.minor = 0
        this.major++
        this.inc('pre', identifier, identifierBase)
        break
      case 'preminor':
        this.prerelease.length = 0
        this.patch = 0
        this.minor++
        this.inc('pre', identifier, identifierBase)
        break
      case 'prepatch':
        // If this is already a prerelease, it will bump to the next version
        // drop any prereleases that might already exist, since they are not
        // relevant at this point.
        this.prerelease.length = 0
        this.inc('patch', identifier, identifierBase)
        this.inc('pre', identifier, identifierBase)
        break
      // If the input is a non-prerelease version, this acts the same as
      // prepatch.
      case 'prerelease':
        if (this.prerelease.length === 0) {
          this.inc('patch', identifier, identifierBase)
        }
        this.inc('pre', identifier, identifierBase)
        break
      case 'release':
        if (this.prerelease.length === 0) {
          throw new Error(`version ${this.raw} is not a prerelease`)
        }
        this.prerelease.length = 0
        break

      case 'major':
        // If this is a pre-major version, bump up to the same major version.
        // Otherwise increment major.
        // 1.0.0-5 bumps to 1.0.0
        // 1.1.0 bumps to 2.0.0
        if (
          this.minor !== 0 ||
          this.patch !== 0 ||
          this.prerelease.length === 0
        ) {
          this.major++
        }
        this.minor = 0
        this.patch = 0
        this.prerelease = []
        break
      case 'minor':
        // If this is a pre-minor version, bump up to the same minor version.
        // Otherwise increment minor.
        // 1.2.0-5 bumps to 1.2.0
        // 1.2.1 bumps to 1.3.0
        if (this.patch !== 0 || this.prerelease.length === 0) {
          this.minor++
        }
        this.patch = 0
        this.prerelease = []
        break
      case 'patch':
        // If this is not a pre-release version, it will increment the patch.
        // If it is a pre-release it will bump up to the same patch version.
        // 1.2.0-5 patches to 1.2.0
        // 1.2.0 patches to 1.2.1
        if (this.prerelease.length === 0) {
          this.patch++
        }
        this.prerelease = []
        break
      // This probably shouldn't be used publicly.
      // 1.0.0 'pre' would become 1.0.0-0 which is the wrong direction.
      case 'pre': {
        const base = Number(identifierBase) ? 1 : 0

        if (this.prerelease.length === 0) {
          this.prerelease = [base]
        } else {
          let i = this.prerelease.length
          while (--i >= 0) {
            if (typeof this.prerelease[i] === 'number') {
              this.prerelease[i]++
              i = -2
            }
          }
          if (i === -1) {
            // didn't increment anything
            if (identifier === this.prerelease.join('.') && identifierBase === false) {
              throw new Error('invalid increment argument: identifier already exists')
            }
            this.prerelease.push(base)
          }
        }
        if (identifier) {
          // 1.2.0-beta.1 bumps to 1.2.0-beta.2,
          // 1.2.0-beta.fooblz or 1.2.0-beta bumps to 1.2.0-beta.0
          let prerelease = [identifier, base]
          if (identifierBase === false) {
            prerelease = [identifier]
          }
          if (compareIdentifiers(this.prerelease[0], identifier) === 0) {
            if (isNaN(this.prerelease[1])) {
              this.prerelease = prerelease
            }
          } else {
            this.prerelease = prerelease
          }
        }
        break
      }
      default:
        throw new Error(`invalid increment argument: ${release}`)
    }
    this.raw = this.format()
    if (this.build.length) {
      this.raw += `+${this.build.join('.')}`
    }
    return this
  }
}

module.exports = SemVer


},
"./node_modules/.pnpm/semver@7.7.3/node_modules/semver/functions/parse.js"(module, __unused_rspack_exports, __webpack_require__) {


const SemVer = __webpack_require__("./node_modules/.pnpm/semver@7.7.3/node_modules/semver/classes/semver.js")
const parse = (version, options, throwErrors = false) => {
  if (version instanceof SemVer) {
    return version
  }
  try {
    return new SemVer(version, options)
  } catch (er) {
    if (!throwErrors) {
      return null
    }
    throw er
  }
}

module.exports = parse


},
"./node_modules/.pnpm/semver@7.7.3/node_modules/semver/internal/constants.js"(module) {


// Note: this is the semver.org version of the spec that it implements
// Not necessarily the package version of this code.
const SEMVER_SPEC_VERSION = '2.0.0'

const MAX_LENGTH = 256
const MAX_SAFE_INTEGER = Number.MAX_SAFE_INTEGER ||
/* istanbul ignore next */ 9007199254740991

// Max safe segment length for coercion.
const MAX_SAFE_COMPONENT_LENGTH = 16

// Max safe length for a build identifier. The max length minus 6 characters for
// the shortest version with a build 0.0.0+BUILD.
const MAX_SAFE_BUILD_LENGTH = MAX_LENGTH - 6

const RELEASE_TYPES = [
  'major',
  'premajor',
  'minor',
  'preminor',
  'patch',
  'prepatch',
  'prerelease',
]

module.exports = {
  MAX_LENGTH,
  MAX_SAFE_COMPONENT_LENGTH,
  MAX_SAFE_BUILD_LENGTH,
  MAX_SAFE_INTEGER,
  RELEASE_TYPES,
  SEMVER_SPEC_VERSION,
  FLAG_INCLUDE_PRERELEASE: 0b001,
  FLAG_LOOSE: 0b010,
}


},
"./node_modules/.pnpm/semver@7.7.3/node_modules/semver/internal/debug.js"(module) {


const debug = (
  typeof process === 'object' &&
  process.env &&
  process.env.NODE_DEBUG &&
  /\bsemver\b/i.test(process.env.NODE_DEBUG)
) ? (...args) => console.error('SEMVER', ...args)
  : () => {}

module.exports = debug


},
"./node_modules/.pnpm/semver@7.7.3/node_modules/semver/internal/identifiers.js"(module) {


const numeric = /^[0-9]+$/
const compareIdentifiers = (a, b) => {
  if (typeof a === 'number' && typeof b === 'number') {
    return a === b ? 0 : a < b ? -1 : 1
  }

  const anum = numeric.test(a)
  const bnum = numeric.test(b)

  if (anum && bnum) {
    a = +a
    b = +b
  }

  return a === b ? 0
    : (anum && !bnum) ? -1
    : (bnum && !anum) ? 1
    : a < b ? -1
    : 1
}

const rcompareIdentifiers = (a, b) => compareIdentifiers(b, a)

module.exports = {
  compareIdentifiers,
  rcompareIdentifiers,
}


},
"./node_modules/.pnpm/semver@7.7.3/node_modules/semver/internal/parse-options.js"(module) {


// parse out just the options we care about
const looseOption = Object.freeze({ loose: true })
const emptyOpts = Object.freeze({ })
const parseOptions = options => {
  if (!options) {
    return emptyOpts
  }

  if (typeof options !== 'object') {
    return looseOption
  }

  return options
}
module.exports = parseOptions


},
"./node_modules/.pnpm/semver@7.7.3/node_modules/semver/internal/re.js"(module, exports, __webpack_require__) {


const {
  MAX_SAFE_COMPONENT_LENGTH,
  MAX_SAFE_BUILD_LENGTH,
  MAX_LENGTH,
} = __webpack_require__("./node_modules/.pnpm/semver@7.7.3/node_modules/semver/internal/constants.js")
const debug = __webpack_require__("./node_modules/.pnpm/semver@7.7.3/node_modules/semver/internal/debug.js")
exports = module.exports = {}

// The actual regexps go on exports.re
const re = exports.re = []
const safeRe = exports.safeRe = []
const src = exports.src = []
const safeSrc = exports.safeSrc = []
const t = exports.t = {}
let R = 0

const LETTERDASHNUMBER = '[a-zA-Z0-9-]'

// Replace some greedy regex tokens to prevent regex dos issues. These regex are
// used internally via the safeRe object since all inputs in this library get
// normalized first to trim and collapse all extra whitespace. The original
// regexes are exported for userland consumption and lower level usage. A
// future breaking change could export the safer regex only with a note that
// all input should have extra whitespace removed.
const safeRegexReplacements = [
  ['\\s', 1],
  ['\\d', MAX_LENGTH],
  [LETTERDASHNUMBER, MAX_SAFE_BUILD_LENGTH],
]

const makeSafeRegex = (value) => {
  for (const [token, max] of safeRegexReplacements) {
    value = value
      .split(`${token}*`).join(`${token}{0,${max}}`)
      .split(`${token}+`).join(`${token}{1,${max}}`)
  }
  return value
}

const createToken = (name, value, isGlobal) => {
  const safe = makeSafeRegex(value)
  const index = R++
  debug(name, index, value)
  t[name] = index
  src[index] = value
  safeSrc[index] = safe
  re[index] = new RegExp(value, isGlobal ? 'g' : undefined)
  safeRe[index] = new RegExp(safe, isGlobal ? 'g' : undefined)
}

// The following Regular Expressions can be used for tokenizing,
// validating, and parsing SemVer version strings.

// ## Numeric Identifier
// A single `0`, or a non-zero digit followed by zero or more digits.

createToken('NUMERICIDENTIFIER', '0|[1-9]\\d*')
createToken('NUMERICIDENTIFIERLOOSE', '\\d+')

// ## Non-numeric Identifier
// Zero or more digits, followed by a letter or hyphen, and then zero or
// more letters, digits, or hyphens.

createToken('NONNUMERICIDENTIFIER', `\\d*[a-zA-Z-]${LETTERDASHNUMBER}*`)

// ## Main Version
// Three dot-separated numeric identifiers.

createToken('MAINVERSION', `(${src[t.NUMERICIDENTIFIER]})\\.` +
                   `(${src[t.NUMERICIDENTIFIER]})\\.` +
                   `(${src[t.NUMERICIDENTIFIER]})`)

createToken('MAINVERSIONLOOSE', `(${src[t.NUMERICIDENTIFIERLOOSE]})\\.` +
                        `(${src[t.NUMERICIDENTIFIERLOOSE]})\\.` +
                        `(${src[t.NUMERICIDENTIFIERLOOSE]})`)

// ## Pre-release Version Identifier
// A numeric identifier, or a non-numeric identifier.
// Non-numberic identifiers include numberic identifiers but can be longer.
// Therefore non-numberic identifiers must go first.

createToken('PRERELEASEIDENTIFIER', `(?:${src[t.NONNUMERICIDENTIFIER]
}|${src[t.NUMERICIDENTIFIER]})`)

createToken('PRERELEASEIDENTIFIERLOOSE', `(?:${src[t.NONNUMERICIDENTIFIER]
}|${src[t.NUMERICIDENTIFIERLOOSE]})`)

// ## Pre-release Version
// Hyphen, followed by one or more dot-separated pre-release version
// identifiers.

createToken('PRERELEASE', `(?:-(${src[t.PRERELEASEIDENTIFIER]
}(?:\\.${src[t.PRERELEASEIDENTIFIER]})*))`)

createToken('PRERELEASELOOSE', `(?:-?(${src[t.PRERELEASEIDENTIFIERLOOSE]
}(?:\\.${src[t.PRERELEASEIDENTIFIERLOOSE]})*))`)

// ## Build Metadata Identifier
// Any combination of digits, letters, or hyphens.

createToken('BUILDIDENTIFIER', `${LETTERDASHNUMBER}+`)

// ## Build Metadata
// Plus sign, followed by one or more period-separated build metadata
// identifiers.

createToken('BUILD', `(?:\\+(${src[t.BUILDIDENTIFIER]
}(?:\\.${src[t.BUILDIDENTIFIER]})*))`)

// ## Full Version String
// A main version, followed optionally by a pre-release version and
// build metadata.

// Note that the only major, minor, patch, and pre-release sections of
// the version string are capturing groups.  The build metadata is not a
// capturing group, because it should not ever be used in version
// comparison.

createToken('FULLPLAIN', `v?${src[t.MAINVERSION]
}${src[t.PRERELEASE]}?${
  src[t.BUILD]}?`)

createToken('FULL', `^${src[t.FULLPLAIN]}$`)

// like full, but allows v1.2.3 and =1.2.3, which people do sometimes.
// also, 1.0.0alpha1 (prerelease without the hyphen) which is pretty
// common in the npm registry.
createToken('LOOSEPLAIN', `[v=\\s]*${src[t.MAINVERSIONLOOSE]
}${src[t.PRERELEASELOOSE]}?${
  src[t.BUILD]}?`)

createToken('LOOSE', `^${src[t.LOOSEPLAIN]}$`)

createToken('GTLT', '((?:<|>)?=?)')

// Something like "2.*" or "1.2.x".
// Note that "x.x" is a valid xRange identifer, meaning "any version"
// Only the first item is strictly required.
createToken('XRANGEIDENTIFIERLOOSE', `${src[t.NUMERICIDENTIFIERLOOSE]}|x|X|\\*`)
createToken('XRANGEIDENTIFIER', `${src[t.NUMERICIDENTIFIER]}|x|X|\\*`)

createToken('XRANGEPLAIN', `[v=\\s]*(${src[t.XRANGEIDENTIFIER]})` +
                   `(?:\\.(${src[t.XRANGEIDENTIFIER]})` +
                   `(?:\\.(${src[t.XRANGEIDENTIFIER]})` +
                   `(?:${src[t.PRERELEASE]})?${
                     src[t.BUILD]}?` +
                   `)?)?`)

createToken('XRANGEPLAINLOOSE', `[v=\\s]*(${src[t.XRANGEIDENTIFIERLOOSE]})` +
                        `(?:\\.(${src[t.XRANGEIDENTIFIERLOOSE]})` +
                        `(?:\\.(${src[t.XRANGEIDENTIFIERLOOSE]})` +
                        `(?:${src[t.PRERELEASELOOSE]})?${
                          src[t.BUILD]}?` +
                        `)?)?`)

createToken('XRANGE', `^${src[t.GTLT]}\\s*${src[t.XRANGEPLAIN]}$`)
createToken('XRANGELOOSE', `^${src[t.GTLT]}\\s*${src[t.XRANGEPLAINLOOSE]}$`)

// Coercion.
// Extract anything that could conceivably be a part of a valid semver
createToken('COERCEPLAIN', `${'(^|[^\\d])' +
              '(\\d{1,'}${MAX_SAFE_COMPONENT_LENGTH}})` +
              `(?:\\.(\\d{1,${MAX_SAFE_COMPONENT_LENGTH}}))?` +
              `(?:\\.(\\d{1,${MAX_SAFE_COMPONENT_LENGTH}}))?`)
createToken('COERCE', `${src[t.COERCEPLAIN]}(?:$|[^\\d])`)
createToken('COERCEFULL', src[t.COERCEPLAIN] +
              `(?:${src[t.PRERELEASE]})?` +
              `(?:${src[t.BUILD]})?` +
              `(?:$|[^\\d])`)
createToken('COERCERTL', src[t.COERCE], true)
createToken('COERCERTLFULL', src[t.COERCEFULL], true)

// Tilde ranges.
// Meaning is "reasonably at or greater than"
createToken('LONETILDE', '(?:~>?)')

createToken('TILDETRIM', `(\\s*)${src[t.LONETILDE]}\\s+`, true)
exports.tildeTrimReplace = '$1~'

createToken('TILDE', `^${src[t.LONETILDE]}${src[t.XRANGEPLAIN]}$`)
createToken('TILDELOOSE', `^${src[t.LONETILDE]}${src[t.XRANGEPLAINLOOSE]}$`)

// Caret ranges.
// Meaning is "at least and backwards compatible with"
createToken('LONECARET', '(?:\\^)')

createToken('CARETTRIM', `(\\s*)${src[t.LONECARET]}\\s+`, true)
exports.caretTrimReplace = '$1^'

createToken('CARET', `^${src[t.LONECARET]}${src[t.XRANGEPLAIN]}$`)
createToken('CARETLOOSE', `^${src[t.LONECARET]}${src[t.XRANGEPLAINLOOSE]}$`)

// A simple gt/lt/eq thing, or just "" to indicate "any version"
createToken('COMPARATORLOOSE', `^${src[t.GTLT]}\\s*(${src[t.LOOSEPLAIN]})$|^$`)
createToken('COMPARATOR', `^${src[t.GTLT]}\\s*(${src[t.FULLPLAIN]})$|^$`)

// An expression to strip any whitespace between the gtlt and the thing
// it modifies, so that `> 1.2.3` ==> `>1.2.3`
createToken('COMPARATORTRIM', `(\\s*)${src[t.GTLT]
}\\s*(${src[t.LOOSEPLAIN]}|${src[t.XRANGEPLAIN]})`, true)
exports.comparatorTrimReplace = '$1$2$3'

// Something like `1.2.3 - 1.2.4`
// Note that these all use the loose form, because they'll be
// checked against either the strict or loose comparator form
// later.
createToken('HYPHENRANGE', `^\\s*(${src[t.XRANGEPLAIN]})` +
                   `\\s+-\\s+` +
                   `(${src[t.XRANGEPLAIN]})` +
                   `\\s*$`)

createToken('HYPHENRANGELOOSE', `^\\s*(${src[t.XRANGEPLAINLOOSE]})` +
                        `\\s+-\\s+` +
                        `(${src[t.XRANGEPLAINLOOSE]})` +
                        `\\s*$`)

// Star ranges basically just allow anything at all.
createToken('STAR', '(<|>)?=?\\s*\\*')
// >=0.0.0 is like a star
createToken('GTE0', '^\\s*>=\\s*0\\.0\\.0\\s*$')
createToken('GTE0PRE', '^\\s*>=\\s*0\\.0\\.0-0\\s*$')


},
"./packages/sdk/src/symbols.ts"(__unused_rspack_module, __webpack_exports__, __webpack_require__) {
__webpack_require__.r(__webpack_exports__);
__webpack_require__.d(__webpack_exports__, {
  FRAMEHANDLE: () => (FRAMEHANDLE)
});
const FRAMEHANDLE = Symbol.for("controller frame handle");


},
"./packages/sdk/src/version.ts"(__unused_rspack_module, __webpack_exports__, __webpack_require__) {
__webpack_require__.r(__webpack_exports__);
__webpack_require__.d(__webpack_exports__, {
  assertRuntimeCOREVersion: () => (assertRuntimeCOREVersion),
  versionInfo: () => (versionInfo)
});
/* import */ var _mercuryworkshop_net__rspack_import_0 = __webpack_require__("./packages/core/dist/net-external.mjs");
/* import */ var semver_functions_parse__rspack_import_1 = __webpack_require__("./node_modules/.pnpm/semver@7.7.3/node_modules/semver/functions/parse.js");
/* import */ var semver_functions_parse__rspack_import_1_default = /*#__PURE__*/__webpack_require__.n(semver_functions_parse__rspack_import_1);


const versionInfo = {
    version: "0.0.15",
    build: "bb5a8550",
    date: "2026-11-25T22:54:13.013Z"
};
// release versions are compatible if major.minor match (any patch)
// prerelease versions must match exactly
function isCompatible(expected, actual) {
    const e = semver_functions_parse__rspack_import_1_default()(expected);
    const a = semver_functions_parse__rspack_import_1_default()(actual);
    if (!e || !a) return false;
    if (e.prerelease.length > 0 || a.prerelease.length > 0) {
        return e.compare(a) === 0;
    }
    return e.major === a.major && e.minor === a.minor;
}
// describe the range of versions isCompatible accepts, e.g. 2.0.x for 2.0.67
function expectedRange(expected) {
    const e = semver_functions_parse__rspack_import_1_default()(expected);
    if (!e) return expected;
    // prerelease versions have to match exactly
    if (e.prerelease.length > 0) return e.version;
    return `${e.major}.${e.minor}.x`;
}
function assertVersionCompatible(packageName, expected, actual) {
    if (!isCompatible(expected, actual)) {
        throw new Error(`${packageName} version mismatch: this build expects ${expectedRange(expected)}, but the loaded runtime is ${actual}`);
    }
}
function assertRuntimeCOREVersion() {
    if (typeof _mercuryworkshop_net__rspack_import_0.versionInfo === "undefined") {
        throw new Error("@mercuryworkshop/net is not loaded. Load net before the controller.");
    }
    assertVersionCompatible("@mercuryworkshop/net", "3.0.0-alpha", _mercuryworkshop_net__rspack_import_0.versionInfo.version);
}


},
"./packages/rpc/index.ts"(__unused_rspack_module, __webpack_exports__, __webpack_require__) {
__webpack_require__.r(__webpack_exports__);
__webpack_require__.d(__webpack_exports__, {
  RpcHelper: () => (RpcHelper)
});
class RpcHelper {
    methods;
    id;
    sendRaw;
    counter = 0;
    promiseCallbacks = new Map();
    constructor(methods, id, sendRaw){
        this.methods = methods;
        this.id = id;
        this.sendRaw = sendRaw;
    }
    recieve(data) {
        if (data === undefined || data === null || typeof data !== "object") return;
        const dt = data[this.id];
        if (dt === undefined || dt === null || typeof dt !== "object") return;
        const type = dt.$type;
        if (type === "response") {
            const token = dt.$token;
            const data = dt.$data;
            const error = dt.$error;
            const cb = this.promiseCallbacks.get(token);
            if (!cb) return;
            this.promiseCallbacks.delete(token);
            if (error !== undefined) {
                cb.reject(new Error(error));
            } else {
                cb.resolve(data);
            }
        } else if (type === "request") {
            const method = dt.$method;
            const args = dt.$args;
            this.methods[method](args).then((r)=>{
                this.sendRaw({
                    [this.id]: {
                        $type: "response",
                        $token: dt.$token,
                        $data: r?.[0]
                    }
                }, r?.[1]);
            }).catch((err)=>{
                console.error(err);
                this.sendRaw({
                    [this.id]: {
                        $type: "response",
                        $token: dt.$token,
                        $error: err?.toString() || "Unknown error"
                    }
                }, []);
            });
        }
    }
    call(method, args, transfer = []) {
        const token = this.counter++;
        return new Promise((resolve, reject)=>{
            this.promiseCallbacks.set(token, {
                resolve,
                reject
            });
            this.sendRaw({
                [this.id]: {
                    $type: "request",
                    $method: method,
                    $args: args,
                    $token: token
                }
            }, transfer);
        });
    }
}


},
"./node_modules/.pnpm/@fastify+deepmerge@3.2.1/node_modules/@fastify/deepmerge/index.js"(module) {


// based on https://github.com/TehShrike/deepmerge
// MIT License
// Copyright (c) 2012 - 2022 James Halliday, Josh Duff, and other contributors of deepmerge

const JSON_PROTO = Object.getPrototypeOf({})

function defaultIsMergeableObjectFactory () {
  return function defaultIsMergeableObject (value) {
    return typeof value === 'object' && value !== null && !(value instanceof RegExp) && !(value instanceof Date)
  }
}

function deepmergeConstructor (options) {
  function isNotPrototypeKey (value) {
    return (
      value !== 'constructor' &&
      value !== 'prototype' &&
      value !== '__proto__'
    )
  }

  function cloneArray (value) {
    let i = 0
    const il = value.length
    const result = new Array(il)
    for (i; i < il; ++i) {
      result[i] = clone(value[i])
    }
    return result
  }

  function cloneObject (target) {
    const result = {}

    if (cloneProtoObject && Object.getPrototypeOf(target) !== JSON_PROTO) {
      return cloneProtoObject(target)
    }

    const targetKeys = getKeys(target)
    let i, il, key
    for (i = 0, il = targetKeys.length; i < il; ++i) {
      isNotPrototypeKey(key = targetKeys[i]) &&
        (result[key] = clone(target[key]))
    }
    return result
  }

  function concatArrays (target, source) {
    const tl = target.length
    const sl = source.length
    let i = 0
    const result = new Array(tl + sl)
    for (i; i < tl; ++i) {
      result[i] = clone(target[i])
    }
    for (i = 0; i < sl; ++i) {
      result[i + tl] = clone(source[i])
    }
    return result
  }

  const propertyIsEnumerable = Object.prototype.propertyIsEnumerable
  function getSymbolsAndKeys (value) {
    const result = Object.keys(value)
    const keys = Object.getOwnPropertySymbols(value)
    for (let i = 0, il = keys.length; i < il; ++i) {
      propertyIsEnumerable.call(value, keys[i]) && result.push(keys[i])
    }
    return result
  }

  const getKeys = options?.symbols
    ? getSymbolsAndKeys
    : Object.keys

  const cloneProtoObject = typeof options?.cloneProtoObject === 'function'
    ? options.cloneProtoObject
    : undefined

  const isMergeableObject = typeof options?.isMergeableObject === 'function'
    ? options.isMergeableObject
    : defaultIsMergeableObjectFactory()

  const onlyDefinedProperties = options?.onlyDefinedProperties === true

  function isPrimitive (value) {
    return typeof value !== 'object' || value === null
  }

  const mergeArray = options && typeof options.mergeArray === 'function'
    ? options.mergeArray({ clone, deepmerge: _deepmerge, getKeys, isMergeableObject })
    : concatArrays

  function clone (entry) {
    return isMergeableObject(entry)
      ? Array.isArray(entry)
        ? cloneArray(entry)
        : cloneObject(entry)
      : entry
  }

  function mergeObject (target, source) {
    const result = {}
    const targetKeys = getKeys(target)
    const sourceKeys = getKeys(source)
    let i, il, key
    for (i = 0, il = targetKeys.length; i < il; ++i) {
      isNotPrototypeKey(key = targetKeys[i]) &&
      (sourceKeys.indexOf(key) === -1) &&
      (result[key] = clone(target[key]))
    }

    for (i = 0, il = sourceKeys.length; i < il; ++i) {
      if (!isNotPrototypeKey(key = sourceKeys[i])) {
        continue
      }

      if (key in target) {
        if (targetKeys.indexOf(key) !== -1) {
          if (cloneProtoObject && isMergeableObject(source[key]) && Object.getPrototypeOf(source[key]) !== JSON_PROTO) {
            result[key] = cloneProtoObject(source[key])
          } else {
            result[key] = _deepmerge(target[key], source[key])
          }
        }
      } else {
        if (onlyDefinedProperties && typeof source[key] === 'undefined') {
          continue
        }
        result[key] = clone(source[key])
      }
    }
    return result
  }

  function _deepmerge (target, source) {
    if (onlyDefinedProperties && typeof source === 'undefined') {
      return clone(target)
    }

    const sourceIsArray = Array.isArray(source)
    const targetIsArray = Array.isArray(target)

    if (isPrimitive(source)) {
      return source
    } else if (!isMergeableObject(target)) {
      return clone(source)
    } else if (sourceIsArray && targetIsArray) {
      return mergeArray(target, source)
    } else if (sourceIsArray !== targetIsArray) {
      return clone(source)
    } else {
      return mergeObject(target, source)
    }
  }

  function _deepmergeAll () {
    switch (arguments.length) {
      case 0:
        return {}
      case 1:
        return clone(arguments[0])
      case 2:
        return _deepmerge(arguments[0], arguments[1])
    }
    let result
    for (let i = 0, il = arguments.length; i < il; ++i) {
      result = _deepmerge(result, arguments[i])
    }
    return result
  }

  return options?.all
    ? _deepmergeAll
    : _deepmerge
}

module.exports = deepmergeConstructor
module.exports["default"] = deepmergeConstructor
module.exports.deepmerge = deepmergeConstructor

Object.defineProperty(module.exports, "isMergeableObject", ({
  get: defaultIsMergeableObjectFactory
}))


},
"./node_modules/.pnpm/@mercuryworkshop+proxy-relays@1.0.2/node_modules/@mercuryworkshop/proxy-relays/dist/index.mjs"(__unused_rspack___webpack_module__, __webpack_exports__, __webpack_require__) {
__webpack_require__.r(__webpack_exports__);
__webpack_require__.d(__webpack_exports__, {
  ConduitCompatibleClient: () => (ConduitCompatibleClient),
  ConduitCompatibleWebSocket: () => (ConduitCompatibleWebSocket),
  ConduitResponse: () => (ConduitResponse)
});
const WebSocketFields = {
    CLOSED: WebSocket.CLOSED,
    CONNECTING: WebSocket.CONNECTING,
    OPEN: WebSocket.OPEN,
};
class ConduitCompatibleWebSocket extends EventTarget {
    transport;
    url;
    readyState = WebSocketFields.CONNECTING;
    extensions = "";
    protocol = "";
    _data;
    _close;
    constructor(remote, protocols, transport, requestHeaders) {
        super();
        this.transport = transport;
        this.url = remote.toString();
        if (!requestHeaders) {
            requestHeaders = [];
        }
        if (!protocols) {
            protocols = [];
        }
        if (typeof protocols === "string") {
            protocols = [protocols];
        }
        const onopen = (protocol, extensions) => {
            this.protocol = protocol;
            this.extensions = extensions;
            this.readyState = WebSocketFields.OPEN;
            const event = new Event("open");
            this.dispatchEvent(event);
        };
        const onmessage = async (payload) => {
            const event = new MessageEvent("message", { data: payload });
            this.dispatchEvent(event);
        };
        const onclose = (code, reason) => {
            this.readyState = WebSocketFields.CLOSED;
            const event = new CloseEvent("close", { code, reason });
            this.dispatchEvent(event);
        };
        const onerror = () => {
            this.readyState = WebSocketFields.CLOSED;
            const event = new Event("error");
            this.dispatchEvent(event);
        };
        (async () => {
            if (!transport.ready) {
                await transport.init();
            }
            const [_data, _close] = transport.connect(new URL(remote), protocols, requestHeaders, onopen, onmessage, onclose, onerror);
            this._data = _data;
            this._close = _close;
        })();
    }
    async send(data) {
        if (!this.transport.ready) {
            await this.transport.init();
        }
        if (this.readyState === WebSocketFields.CONNECTING) {
            throw new DOMException("Failed to execute 'send' on 'WebSocket': Still in CONNECTING state.");
        }
        // we can't check typeof Uint8Array here directly as it may come from another realm
        if (typeof data === "object" && "buffer" in data && data.buffer) {
            let _data = data;
            // this is neccesary in case the buffer is a slice of a larger array
            // in which case you risk edge cases such as sending an entire wasm memory buffer over the websocket
            data = _data.buffer.slice(_data.byteOffset, _data.byteOffset + _data.byteLength);
        }
        this._data(data);
    }
    close(code, reason) {
        this._close(code, reason);
    }
}

const validChars = "!#$%&'*+-.0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ^_`abcdefghijklmnopqrstuvwxyz|~";
function validProtocol(protocol) {
    for (let i = 0; i < protocol.length; i++) {
        const char = protocol[i];
        if (!validChars.includes(char)) {
            return false;
        }
    }
    return true;
}
const wsProtocols = ["ws:", "wss:"];
const statusEmpty = [101, 204, 205, 304];
const statusRedirect = [301, 302, 303, 307, 308];
const nativeFetch = fetch;
function headersObjectToEntries(headers) {
    return [...headers];
}
/**
 * A Response with additional properties.
 */
class ConduitResponse extends Response {
    url;
    rawHeaders;
    redirected = false;
    static fromTransferrableResponse(resp, url) {
        const response = new ConduitResponse(statusEmpty.includes(resp.status) ? undefined : resp.body, {
            headers: new Headers(resp.headers),
            status: resp.status,
            statusText: resp.statusText,
        });
        response.url = url;
        response.redirected =
            resp.status >= 300 &&
                resp.status < 400 &&
                resp.headers["location"] !== undefined;
        response.rawHeaders = resp.headers;
        return response;
    }
    static fromNativeResponse(resp) {
        let body = statusEmpty.includes(resp.status) ? undefined : resp.body;
        const response = new ConduitResponse(body, {
            headers: resp.headers,
            status: resp.status,
            statusText: resp.statusText,
        });
        response.url = resp.url;
        response.rawHeaders = headersObjectToEntries(resp.headers);
        response.redirected = resp.redirected;
        return response;
    }
}
const defaultMaxRedirects = 20;
class ConduitCompatibleClient {
    transport;
    /**
     * Create a ConduitCompatibleClient using the provided transport. Calls to fetch and connect will wait for an implementation to be ready.
     */
    constructor(transport) {
        this.transport = transport;
    }
    createWebSocket(remote, protocols = [], requestHeaders) {
        try {
            remote = new URL(remote);
        }
        catch (err) {
            throw new DOMException(`Faiiled to construct 'WebSocket': The URL '${remote}' is invalid.`);
        }
        if (!wsProtocols.includes(remote.protocol))
            throw new DOMException(`Failed to construct 'WebSocket': The URL's scheme must be either 'ws' or 'wss'. '${remote.protocol}' is not allowed.`);
        if (!Array.isArray(protocols))
            protocols = [protocols];
        protocols = protocols.map(String);
        for (const proto of protocols)
            if (!validProtocol(proto))
                throw new DOMException(`Failed to construct 'WebSocket': The subprotocol '${proto}' is invalid.`);
        requestHeaders = requestHeaders || [];
        const socket = new ConduitCompatibleWebSocket(remote, protocols, this.transport, requestHeaders);
        return socket;
    }
    async fetch(url, init) {
        if (!this.transport.ready) {
            await this.transport.init();
        }
        let maxRedirects = init?.maxRedirects || defaultMaxRedirects;
        const body = init?.body;
        const headers = init?.headers || [];
        const method = init?.method || "GET";
        const redirect = init?.redirect || "follow";
        let urlO = new URL(url);
        if (urlO.protocol.startsWith("blob:")) {
            const response = await nativeFetch(urlO);
            return ConduitResponse.fromNativeResponse(response);
        }
        for (let i = 0;; i++) {
            const resp = await this.transport.request(urlO, method, body, headers, undefined);
            const conduitresponse = ConduitResponse.fromTransferrableResponse(resp, urlO.toString());
            if (statusRedirect.includes(conduitresponse.status)) {
                switch (redirect) {
                    case "follow": {
                        const location = conduitresponse.headers.get("location");
                        if (maxRedirects > i && location !== null) {
                            urlO = new URL(location, urlO);
                            continue;
                        }
                        else
                            throw new TypeError("Failed to fetch");
                    }
                    case "error":
                        throw new TypeError("Failed to fetch");
                    case "manual":
                        return conduitresponse;
                }
            }
            else {
                return conduitresponse;
            }
        }
    }
}




},
"./packages/core/dist/net-external.mjs"(__unused_rspack___webpack_module__, __webpack_exports__, __webpack_require__) {
__webpack_require__.r(__webpack_exports__);
__webpack_require__.d(__webpack_exports__, {
  CARRIED_HEADER_PREFIX: () => (CARRIED_HEADER_PREFIX),
  CookieJar: () => (CookieJar),
  GlobalScope: () => (GlobalScope),
  IncrementalHtmlRewriter: () => (IncrementalHtmlRewriter),
  MAX_REFERRER_LENGTH: () => (MAX_REFERRER_LENGTH),
  Plugin: () => (Plugin),
  RAWFRAMES: () => (RAWFRAMES),
  CONNECTIONCLIENT: () => (CONNECTIONCLIENT),
  CONNECTIONCLIENTNAME: () => (CONNECTIONCLIENTNAME),
  SCRIPT_SOURCE_ATTRIBUTE: () => (SCRIPT_SOURCE_ATTRIBUTE),
  ConnectionClient: () => (ConnectionClient),
  ConnectionFetchHandler: () => (ConnectionFetchHandler),
  ConnectionHeaders: () => (ConnectionHeaders),
  Tap: () => (Tap),
  canHaveItsURLRewritten: () => (canHaveItsURLRewritten),
  carriedHeaderName: () => (carriedHeaderName),
  createLocationProxy: () => (createLocationProxy),
  cssMayHoldUrl: () => (cssMayHoldUrl),
  defaultConfig: () => (defaultConfig),
  defaultConfigDev: () => (defaultConfigDev),
  eventAttributes: () => (eventAttributes),
  eventHandlerPrelude: () => (eventHandlerPrelude),
  flagEnabled: () => (flagEnabled),
  flagValue: () => (flagValue),
  frozenBaseUrl: () => (frozenBaseUrl),
  generatedFrameName: () => (generatedFrameName),
  getOwnPropertyDescriptorHandler: () => (getOwnPropertyDescriptorHandler),
  getRewriter: () => (getRewriter),
  getScriptBlockTypeString: () => (getScriptBlockTypeString),
  htmlRules: () => (htmlRules),
  isArchiveMimeType: () => (isArchiveMimeType),
  isAudioOrVideoMimeType: () => (isAudioOrVideoMimeType),
  isCarriedHeaderName: () => (isCarriedHeaderName),
  isFetchPreload: () => (isFetchPreload),
  isFontMimeType: () => (isFontMimeType),
  isFragmentOnly: () => (isFragmentOnly),
  isGeneratedFrameName: () => (isGeneratedFrameName),
  isHtmlMimeType: () => (isHtmlMimeType),
  isImageMimeType: () => (isImageMimeType),
  isInlineDisplayableMimeType: () => (isInlineDisplayableMimeType),
  isJavascriptMimeType: () => (isJavascriptMimeType),
  isJavascriptMimeTypeEssenceMatch: () => (isJavascriptMimeTypeEssenceMatch),
  isModuleScriptType: () => (isModuleScriptType),
  isScriptType: () => (isScriptType),
  isScriptableMimeType: () => (isScriptableMimeType),
  isXmlMimeType: () => (isXmlMimeType),
  isZipBasedMimeType: () => (isZipBasedMimeType),
  isdedicated: () => (isdedicated),
  isshared: () => (isshared),
  issw: () => (issw),
  iswindow: () => (iswindow),
  isworker: () => (isworker),
  openWindowSteps: () => (openWindowSteps),
  parseMimeType: () => (parseMimeType),
  readAddEventListenerOptions: () => (readAddEventListenerOptions),
  readCookieInit: () => (readCookieInit),
  readCookieStoreDeleteOptions: () => (readCookieStoreDeleteOptions),
  readCookieStoreGetOptions: () => (readCookieStoreGetOptions),
  readEventListenerOptions: () => (readEventListenerOptions),
  readEventSourceInit: () => (readEventSourceInit),
  readWorkerOptions: () => (readWorkerOptions),
  readWorkletOptions: () => (readWorkletOptions),
  rwBlob: () => (rwBlob),
  rwCss: () => (rwCss),
  rwHistoryUrl: () => (rwHistoryUrl),
  rwHtml: () => (rwHtml),
  rwJs: () => (rwJs),
  rwJsInner: () => (rwJsInner),
  rwSrcset: () => (rwSrcset),
  rwUrl: () => (rwUrl),
  rwWorkers: () => (rwWorkers),
  sameDocumentUrl: () => (sameDocumentUrl),
  setWasm: () => (setWasm),
  splitFragment: () => (splitFragment),
  uncarriedHeaderName: () => (uncarriedHeaderName),
  unrwBlob: () => (unrwBlob),
  unrwCss: () => (unrwCss),
  unrwHtml: () => (unrwHtml),
  unrwUrl: () => (unrwUrl),
  versionInfo: () => (versionInfo)
});
// AUTO-GENERATED by ExternalStubPlugin — do not edit.
// Re-exports of globalThis.$net (set by the IIFE bundle).
const __external = /** @type {any} */ (globalThis).$net;
const {
	CARRIED_HEADER_PREFIX,
	CookieJar,
	GlobalScope,
	IncrementalHtmlRewriter,
	MAX_REFERRER_LENGTH,
	Plugin,
	RAWFRAMES,
	CONNECTIONCLIENT,
	CONNECTIONCLIENTNAME,
	SCRIPT_SOURCE_ATTRIBUTE,
	ConnectionClient,
	ConnectionFetchHandler,
	ConnectionHeaders,
	Tap,
	canHaveItsURLRewritten,
	carriedHeaderName,
	createLocationProxy,
	cssMayHoldUrl,
	defaultConfig,
	defaultConfigDev,
	eventAttributes,
	eventHandlerPrelude,
	flagEnabled,
	flagValue,
	frozenBaseUrl,
	generatedFrameName,
	getOwnPropertyDescriptorHandler,
	getRewriter,
	getScriptBlockTypeString,
	htmlRules,
	isArchiveMimeType,
	isAudioOrVideoMimeType,
	isCarriedHeaderName,
	isFetchPreload,
	isFontMimeType,
	isFragmentOnly,
	isGeneratedFrameName,
	isHtmlMimeType,
	isImageMimeType,
	isInlineDisplayableMimeType,
	isJavascriptMimeType,
	isJavascriptMimeTypeEssenceMatch,
	isModuleScriptType,
	isScriptType,
	isScriptableMimeType,
	isXmlMimeType,
	isZipBasedMimeType,
	isdedicated,
	isshared,
	issw,
	iswindow,
	isworker,
	openWindowSteps,
	parseMimeType,
	readAddEventListenerOptions,
	readCookieInit,
	readCookieStoreDeleteOptions,
	readCookieStoreGetOptions,
	readEventListenerOptions,
	readEventSourceInit,
	readWorkerOptions,
	readWorkletOptions,
	rwBlob,
	rwCss,
	rwHistoryUrl,
	rwHtml,
	rwJs,
	rwJsInner,
	rwSrcset,
	rwUrl,
	rwWorkers,
	sameDocumentUrl,
	setWasm,
	splitFragment,
	uncarriedHeaderName,
	unrwBlob,
	unrwCss,
	unrwHtml,
	unrwUrl,
	versionInfo,
} = __external;


},

});
// The module cache
var __webpack_module_cache__ = {};

// The require function
function __webpack_require__(moduleId) {

// Check if module is in cache
var cachedModule = __webpack_module_cache__[moduleId];
if (cachedModule !== undefined) {
return cachedModule.exports;
}
// Create a new module (and put it into the cache)
var module = (__webpack_module_cache__[moduleId] = {
exports: {}
});
// Execute the module function
__webpack_modules__[moduleId](module, module.exports, __webpack_require__);

// Return the exports of the module
return module.exports;

}

// webpack/runtime/compat_get_default_export
(() => {
// getDefaultExport function for compatibility with non-ESM modules
__webpack_require__.n = (module) => {
	var getter = module && module.__esModule ?
		() => (module['default']) :
		() => (module);
	__webpack_require__.d(getter, { a: getter });
	return getter;
};

})();
// webpack/runtime/define_property_getters
(() => {
__webpack_require__.d = (exports, definition) => {
	for(var key in definition) {
        if(__webpack_require__.o(definition, key) && !__webpack_require__.o(exports, key)) {
            Object.defineProperty(exports, key, { enumerable: true, get: definition[key] });
        }
    }
};
})();
// webpack/runtime/has_own_property
(() => {
__webpack_require__.o = (obj, prop) => (Object.prototype.hasOwnProperty.call(obj, prop))
})();
// webpack/runtime/make_namespace_object
(() => {
// define __esModule on exports
__webpack_require__.r = (exports) => {
	if(typeof Symbol !== 'undefined' && Symbol.toStringTag) {
		Object.defineProperty(exports, Symbol.toStringTag, { value: 'Module' });
	}
	Object.defineProperty(exports, '__esModule', { value: true });
};
})();
var __webpack_exports__ = {};
// This entry needs to be wrapped in an IIFE because it needs to be isolated against other modules in the chunk.
(() => {
__webpack_require__.r(__webpack_exports__);
__webpack_require__.d(__webpack_exports__, {
  Controller: () => (Controller),
  Frame: () => (Frame),
  ManagedPlugin: () => (ManagedPlugin),
  config: () => (config),
  versionInfo: () => (/* reexport safe */ _version__rspack_import_5.versionInfo)
});
/* import */ var _mercuryworkshop_rpc__rspack_import_0 = __webpack_require__("./packages/rpc/index.ts");
/* import */ var _mercuryworkshop_proxy_relays__rspack_import_1 = __webpack_require__("./node_modules/.pnpm/@mercuryworkshop+proxy-relays@1.0.2/node_modules/@mercuryworkshop/proxy-relays/dist/index.mjs");
/* import */ var _fastify_deepmerge__rspack_import_2 = __webpack_require__("./node_modules/.pnpm/@fastify+deepmerge@3.2.1/node_modules/@fastify/deepmerge/index.js");
/* import */ var _fastify_deepmerge__rspack_import_2_default = /*#__PURE__*/__webpack_require__.n(_fastify_deepmerge__rspack_import_2);
/* import */ var _mercuryworkshop_net__rspack_import_3 = __webpack_require__("./packages/core/dist/net-external.mjs");
/* import */ var _symbols__rspack_import_4 = __webpack_require__("./packages/sdk/src/symbols.ts");
/* import */ var _version__rspack_import_5 = __webpack_require__("./packages/sdk/src/version.ts");







const config = {
    prefix: "/~/sj/",
    netPath: "/net/runtime.js?v=3a",
    injectPath: "/core/inject.js?v=3a",
    wasmPath: "/net/runtime.wasm?v=3a",
    virtualWasmPath: "net.wasm.js",
    codec: {
        encode: (url)=>{
            if (!url) return url;
            return encodeURIComponent(url);
        },
        decode: (url)=>{
            if (!url) return url;
            return decodeURIComponent(url);
        }
    }
};
const netConfig = {
    flags: {
        ..._mercuryworkshop_net__rspack_import_3.defaultConfig.flags
    },
    maskedfiles: [
        "inject.js",
        "net.wasm.js"
    ]
};
class ManagedPlugin extends _mercuryworkshop_net__rspack_import_3.Plugin {
    frame = null;
    dependencies = [];
    constructor(name, dependencies){
        super(name);
        this.dependencies = dependencies;
    }
    install(frame) {
        this.frame = frame;
    }
}
const COOKIE_DB_NAME = "__net_sdk";
const COOKIE_STORE_NAME = "state";
const COOKIE_STATE_KEY = "cookies";
const BROADCASTCHANNEL_NAME = "__net_sdk_channel";
let cookieDbPromise = null;
function parsePersistedCookieState(value) {
    if (typeof value !== "object" || value === null || typeof value.updatedAt !== "number" || !Number.isFinite(value.updatedAt) || typeof value.cookies !== "string") {
        return null;
    }
    return value;
}
function requestToPromise(request) {
    return new Promise((resolve, reject)=>{
        request.onsuccess = ()=>resolve(request.result);
        request.onerror = ()=>reject(request.error ?? new Error("IndexedDB request failed"));
    });
}
function transactionToPromise(transaction) {
    return new Promise((resolve, reject)=>{
        transaction.oncomplete = ()=>resolve();
        transaction.onabort = ()=>reject(transaction.error ?? new Error("IndexedDB transaction aborted"));
        transaction.onerror = ()=>reject(transaction.error ?? new Error("IndexedDB transaction failed"));
    });
}
function openCookieDatabase() {
    if (cookieDbPromise) {
        return cookieDbPromise;
    }
    cookieDbPromise = new Promise((resolve, reject)=>{
        const request = indexedDB.open(COOKIE_DB_NAME, 1);
        request.onupgradeneeded = ()=>{
            const db = request.result;
            if (!db.objectStoreNames.contains(COOKIE_STORE_NAME)) {
                db.createObjectStore(COOKIE_STORE_NAME);
            }
        };
        request.onsuccess = ()=>resolve(request.result);
        request.onerror = ()=>reject(request.error ?? new Error("Failed to open cookie database"));
    });
    return cookieDbPromise;
}
async function readCookieState() {
    try {
        const db = await openCookieDatabase();
        const transaction = db.transaction(COOKIE_STORE_NAME, "readonly");
        const store = transaction.objectStore(COOKIE_STORE_NAME);
        const value = await requestToPromise(store.get(COOKIE_STATE_KEY));
        await transactionToPromise(transaction);
        return parsePersistedCookieState(value);
    } catch (error) {
        console.error("Failed to read persisted sdk cookies:", error);
        return null;
    }
}
async function writeCookieState(cookies, currentUpdatedAt) {
    try {
        const db = await openCookieDatabase();
        const transaction = db.transaction(COOKIE_STORE_NAME, "readwrite");
        const store = transaction.objectStore(COOKIE_STORE_NAME);
        const existing = parsePersistedCookieState(await requestToPromise(store.get(COOKIE_STATE_KEY)));
        const updatedAt = Math.max(Date.now(), currentUpdatedAt + 1, (existing?.updatedAt ?? 0) + 1);
        const state = {
            updatedAt,
            cookies
        };
        store.put(state, COOKIE_STATE_KEY);
        await transactionToPromise(transaction);
        return updatedAt;
    } catch (error) {
        console.error("Failed to persist sdk cookies:", error);
        return currentUpdatedAt;
    }
}
function makeId() {
    return Math.random().toString(36).substring(2, 10);
}
const deepMerge = (0,_fastify_deepmerge__rspack_import_2.deepmerge)();
class Controller {
    init;
    id;
    config;
    netConfig;
    prefix;
    cookieJar = new _mercuryworkshop_net__rspack_import_3.CookieJar();
    frames = [];
    swController;
    ready;
    readyResolve;
    isReady = false;
    rpc;
    port = null;
    transport;
    cookieUpdatedAt = 0;
    cookieSyncPromise = null;
    cookieSyncDirty = true;
    cookieSyncChannel = new BroadcastChannel(BROADCASTCHANNEL_NAME);
    wasmAlreadyFetched = false;
    wasmPayload = null;
    onTabChannelMessage = (e)=>{
        this.rpc.recieve(e.data);
    };
    onCookieSyncMessage = (event)=>{
        const updatedAt = typeof event.data === "object" && event.data !== null ? event.data.updatedAt : undefined;
        if (typeof updatedAt !== "number" || updatedAt <= this.cookieUpdatedAt) {
            return;
        }
        this.cookieSyncDirty = true;
        void this.loadSavedCookies();
    };
    async loadCOREWasm() {
        if (this.wasmAlreadyFetched) {
            return;
        }
        const resp = await fetch(this.config.wasmPath);
        (0,_mercuryworkshop_net__rspack_import_3.setWasm)(await resp.arrayBuffer());
        this.wasmAlreadyFetched = true;
    }
    methods = {
        ready: async ()=>{
            this.readyResolve();
        },
        request: async (data)=>{
            const path = new URL(data.rawUrl).pathname;
            const frame = this.frames.find((f)=>path.startsWith(f.prefix));
            if (!frame) throw new Error("No frame found for request");
            try {
                // doesn't actually *load* every request, but hold u requests until the promise finishes
                await this.loadSavedCookies();
                if (path === frame.prefix + this.config.virtualWasmPath) {
                    if (!this.wasmPayload) {
                        const resp = await fetch(this.config.wasmPath);
                        const buf = await resp.arrayBuffer();
                        const b64 = btoa(new Uint8Array(buf).reduce((data, byte)=>(data.push(String.fromCharCode(byte)), data), []).join(""));
                        this.wasmPayload = `self.WASM = '${b64}';`;
                    }
                    return [
                        {
                            body: this.wasmPayload,
                            status: 200,
                            statusText: "OK",
                            headers: [
                                [
                                    "Content-Type",
                                    "application/javascript"
                                ]
                            ]
                        },
                        []
                    ];
                }
                const sjheaders = _mercuryworkshop_net__rspack_import_3.ConnectionHeaders.fromRawHeaders(data.initialHeaders);
                const fetchresponse = await frame.fetchHandler.handleFetch({
                    initialHeaders: sjheaders,
                    rawClientUrl: data.rawClientUrl ? new URL(data.rawClientUrl) : undefined,
                    rawUrl: new URL(data.rawUrl),
                    rawReferrer: data.rawReferrer,
                    rawReferrerPolicy: data.rawReferrerPolicy,
                    rawDestination: data.destination,
                    method: data.method,
                    mode: data.mode,
                    referrer: data.referrer,
                    body: data.body,
                    cache: data.cache,
                    clientId: data.clientId
                });
                return [
                    {
                        body: fetchresponse.body,
                        status: fetchresponse.status,
                        statusText: fetchresponse.statusText,
                        headers: fetchresponse.headers.toRawHeaders()
                    },
                    fetchresponse.body instanceof ReadableStream || fetchresponse.body instanceof ArrayBuffer ? [
                        fetchresponse.body
                    ] : []
                ];
            } catch (e) {
                const reqcontext = {
                    rawrequest: data,
                    error: e
                };
                const reqprops = {
                    setResponse: undefined,
                    suppressError: false
                };
                await _mercuryworkshop_net__rspack_import_3.Tap.dispatch(frame.hooks.error.request, reqcontext, reqprops);
                if (!reqprops.suppressError) {
                    console.error("Error in sdk request handler:", e);
                }
                if (reqprops.setResponse) {
                    return [
                        reqprops.setResponse,
                        []
                    ];
                }
                throw e;
            }
        },
        initRemoteTransport: async (port)=>{
            const rpc = new _mercuryworkshop_rpc__rspack_import_0.RpcHelper({
                request: async ({ remote, method, body, headers })=>{
                    const response = await this.transport.request(new URL(remote), method, body, headers, undefined);
                    return [
                        response,
                        [
                            response.body
                        ]
                    ];
                },
                sendSetCookie: async ({ cookies, options })=>{
                    await this.loadSavedCookies(true);
                    if (options?.clear) {
                        this.cookieJar.clear();
                    }
                    this.applyCookieSyncEntries(cookies);
                    await this.persistCookies();
                    await this.propagateCookieSync(cookies, options);
                },
                connect: async ({ url, protocols, requestHeaders, port })=>{
                    let resolve;
                    const promise = new Promise((res)=>resolve = res);
                    const [send, close] = this.transport.connect(new URL(url), protocols, requestHeaders, (protocol, extensions)=>{
                        resolve({
                            result: "success",
                            protocol: protocol,
                            extensions: extensions
                        });
                    }, (data)=>{
                        port.postMessage({
                            type: "data",
                            data: data
                        }, data instanceof ArrayBuffer ? [
                            data
                        ] : []);
                    }, (close, reason)=>{
                        port.postMessage({
                            type: "close",
                            code: close,
                            reason: reason
                        });
                    }, (error)=>{
                        resolve({
                            result: "failure",
                            error: error
                        });
                    });
                    port.onmessageerror = (ev)=>{
                        console.error("Transport port messageerror (this should never happen!)", ev);
                    };
                    port.onmessage = ({ data })=>{
                        if (data.type === "data") {
                            send(data.data);
                        } else if (data.type === "close") {
                            close(data.code, data.reason);
                        }
                    };
                    return [
                        await promise,
                        []
                    ];
                }
            }, "transport", (data, transfer)=>port.postMessage(data, transfer));
            port.onmessageerror = (ev)=>{
                console.error("Transport port messageerror (this should never happen!)", ev);
            };
            port.onmessage = (e)=>{
                rpc.recieve(e.data);
            };
            rpc.call("ready", undefined, []);
        }
    };
    constructor(init){
        this.init = init;
        (0,_version__rspack_import_5.assertRuntimeCOREVersion)();
        this.id = makeId();
        this.config = deepMerge(config, init.config || {});
        this.netConfig = deepMerge(netConfig, _mercuryworkshop_net__rspack_import_3.defaultConfig);
        this.netConfig = deepMerge(this.netConfig, init.netConfig || {});
        this.prefix = this.config.prefix + this.id + "/";
        this.swController = init.serviceworker;
        this.ready = Promise.all([
            new Promise((resolve)=>{
                this.readyResolve = resolve;
            }),
            this.loadCOREWasm(),
            this.loadSavedCookies(true)
        ]).then(()=>undefined);
        this.rpc = new _mercuryworkshop_rpc__rspack_import_0.RpcHelper(this.methods, "tabchannel-" + this.id, (data, transfer)=>{
            if (!this.port) {
                throw new Error("Port not found");
            }
            this.port.postMessage(data, transfer);
        });
        this.transport = init.transport;
        this.cookieSyncChannel.addEventListener("message", this.onCookieSyncMessage);
        this.setupMessagePort();
        // achroma: a new service worker (a deploy, or the browser restarting
        // it) takes over the page. Register with *that* one at once, rather
        // than waiting for it to ask.
        navigator.serviceWorker.addEventListener("controllerchange", ()=>{
            const sw = navigator.serviceWorker.controller;
            if (!sw || sw === this.swController) return;
            this.swController = sw;
            this.setupMessagePort();
        });
        navigator.serviceWorker.addEventListener("message", (e)=>{
            if (e.data?.$controller$setCookie && typeof e.data.$controller$setCookie === "object") {
                const payload = e.data.$controller$setCookie;
                if (payload.options?.clear) {
                    this.cookieJar.clear();
                }
                this.applyCookieSyncEntries(payload.cookies);
                if (typeof payload.id === "string") {
                    this.swController.postMessage({
                        $sw$setCookieDone: {
                            id: payload.id
                        }
                    });
                }
                return;
            }
            const revive = e.data?.$sdk$swrevive;
            if (revive && typeof revive === "object") {
                if (revive.id !== undefined && revive.id !== this.id) return;
                if (e.source instanceof ServiceWorker) {
                    this.swController = e.source;
                }
                this.setupMessagePort();
            }
        });
    }
    setupMessagePort() {
        if (this.port) {
            this.port.removeEventListener("message", this.onTabChannelMessage);
            try {
                this.port.close();
            } catch  {
            // ignore
            }
            this.port = null;
        }
        const channel = new MessageChannel();
        this.port = channel.port1;
        this.port.addEventListener("message", this.onTabChannelMessage);
        this.port.start();
        this.swController.postMessage({
            $controller$init: {
                prefix: this.prefix,
                basePrefix: this.config.prefix,
                id: this.id
            }
        }, [
            channel.port2
        ]);
    }
    // TODO: should this be a method on the cookie jar?
    applyCookieSyncEntries(cookies) {
        if (!Array.isArray(cookies)) {
            return;
        }
        for (const entry of cookies){
            if (typeof entry?.url !== "string" || typeof entry.cookie !== "string") {
                continue;
            }
            this.cookieJar.setCookies(entry.cookie, new URL(entry.url));
        }
    }
    async propagateCookieSync(cookies, options = {}) {
        if (!this.port) {
            return;
        }
        await this.rpc.call("sendSetCookie", {
            cookies,
            options
        });
    }
    async loadSavedCookies(force = false) {
        if (!force && !this.cookieSyncDirty) {
            return;
        }
        if (this.cookieSyncPromise) {
            return this.cookieSyncPromise;
        }
        this.cookieSyncPromise = (async ()=>{
            const persisted = await readCookieState();
            if (persisted && persisted.updatedAt > this.cookieUpdatedAt) {
                this.cookieJar.load(persisted.cookies);
                this.cookieUpdatedAt = persisted.updatedAt;
            }
            this.cookieSyncDirty = false;
        })().finally(()=>{
            this.cookieSyncPromise = null;
        });
        return this.cookieSyncPromise;
    }
    async persistCookies() {
        const updatedAt = await writeCookieState(this.cookieJar.dump(), this.cookieUpdatedAt);
        if (updatedAt <= this.cookieUpdatedAt) {
            return;
        }
        this.cookieUpdatedAt = updatedAt;
        this.cookieSyncDirty = false;
        this.cookieSyncChannel.postMessage({
            updatedAt
        });
    }
    useTransport(transport) {
        this.transport = transport;
        for (const frame of this.frames){
            frame.controller.transport = transport;
            frame.fetchHandler.client.transport = transport;
        }
    }
    createFrame(element, options = {}) {
        if (!this.ready) {
            throw new Error("Controller is not ready! Try awaiting controller.wait()");
        }
        element ??= document.createElement("iframe");
        const frame = new Frame(this, element, options);
        this.frames.push(frame);
        return frame;
    }
    async wait() {
        await this.ready;
    }
}
function base64Encode(text) {
    return btoa(new TextEncoder().encode(text).reduce((data, byte)=>(data.push(String.fromCharCode(byte)), data), []).join(""));
}
function yieldGetInjectScripts(config, sjconfig, prefix, cookieJar, codecEncode, codecDecode) {
    const getInjectScripts = (meta, _root, htmlcontext, script)=>{
        function base64Encode(text) {
            return btoa(new TextEncoder().encode(text).reduce((data, byte)=>(data.push(String.fromCharCode(byte)), data), []).join(""));
        }
        return [
            script(config.netPath),
            script(prefix.href + config.virtualWasmPath),
            script(config.injectPath),
            script("data:text/javascript;charset=utf-8;base64," + base64Encode(`
					document.querySelectorAll("script[net-injected]").forEach(script => script.remove());
					$netCtl.load({
						config: ${JSON.stringify(config)},
						sjconfig: ${JSON.stringify(sjconfig)},
						prefix: new URL("${prefix.href}"),
						cookies: ${JSON.stringify(cookieJar.dump())},
						yieldGetInjectScripts: ${yieldGetInjectScripts.toString()},
						codecEncode: ${codecEncode.toString()},
						codecDecode: ${codecDecode.toString()},
						initHeaders: ${JSON.stringify(htmlcontext.headers ?? [])},
						referrer: ${JSON.stringify(htmlcontext.referrer)},
					})
				`))
        ];
    };
    return getInjectScripts;
}
class Frame {
    controller;
    element;
    options;
    id;
    prefix;
    /**
	 * The controller's config with this frame's flags applied. A frame with its
	 * own flags takes a copy when it is created.
	 */ netConfig;
    fetchHandler;
    hooks;
    get context() {
        return {
            config: this.netConfig,
            prefix: new URL(this.prefix, location.href),
            cookieJar: this.controller.cookieJar,
            interface: {
                getInjectScripts: yieldGetInjectScripts(this.controller.config, this.netConfig, new URL(this.prefix, location.href), this.controller.cookieJar, this.controller.config.codec.encode, this.controller.config.codec.decode),
                getWorkerInjectScripts: (meta, type, script)=>{
                    let str = "";
                    str += script(this.controller.config.netPath);
                    str += script(this.prefix + this.controller.config.virtualWasmPath);
                    str += script("data:text/javascript;charset=utf-8;base64," + base64Encode(`
					(()=>{
						const { ConnectionClient, CookieJar, setWasm } = $net;

						setWasm(Uint8Array.from(atob(self.WASM), (c) => c.charCodeAt(0)));
						delete self.WASM;

						const sjconfig = ${JSON.stringify(this.netConfig)};
						const prefix = new URL("${this.prefix}", location.href);

						const context = {
							config: sjconfig,
							prefix,
							interface: {
								codecEncode: ${this.controller.config.codec.encode.toString()},
								codecDecode: ${this.controller.config.codec.decode.toString()},
							},
						};

						const client = new ConnectionClient(globalThis, {
							context,
							transport: null,
						});

						client.hook();
					})();
					`));
                    return str;
                },
                codecEncode: this.controller.config.codec.encode,
                codecDecode: this.controller.config.codec.decode
            }
        };
    }
    plugins = [];
    constructor(controller, element, options = {}){
        this.controller = controller;
        this.element = element;
        this.options = options;
        this.id = makeId();
        this.prefix = this.controller.prefix + this.id + "/";
        // without overrides the frame shares the controller's config, so changes
        // to it still reach the frame
        this.netConfig = options.flags ? {
            ...controller.netConfig,
            flags: {
                ...controller.netConfig.flags,
                ...options.flags
            }
        } : controller.netConfig;
        this.fetchHandler = new _mercuryworkshop_net__rspack_import_3.ConnectionFetchHandler({
            crossOriginIsolated: self.crossOriginIsolated,
            context: this.context,
            transport: controller.transport,
            async sendSetCookie (cookies, options) {
                await controller.persistCookies();
                await controller.propagateCookieSync(cookies.map(({ url, cookie })=>({
                        url: url.href,
                        cookie
                    })), options);
            },
            async fetchBlobUrl (url) {
                return _mercuryworkshop_proxy_relays__rspack_import_1.ConduitResponse.fromNativeResponse(await fetch(url));
            },
            async fetchDataUrl (url) {
                return _mercuryworkshop_proxy_relays__rspack_import_1.ConduitResponse.fromNativeResponse(await fetch(url));
            }
        });
        this.hooks = {
            fetch: this.fetchHandler.hooks.fetch,
            init: _mercuryworkshop_net__rspack_import_3.Tap.create(),
            error: _mercuryworkshop_net__rspack_import_3.Tap.create()
        };
        element[_symbols__rspack_import_4.FRAMEHANDLE] = this;
        this.plugins = options.plugins ?? [];
        for (const plugin of this.plugins){
            for (const dependency of plugin.dependencies){
                const dependencyPlugin = this.plugins.find((p)=>p.name === dependency);
                if (!dependencyPlugin) {
                    throw new Error(`Dependency ${dependency} not found for plugin ${plugin.name}`);
                }
            }
            plugin.install(this);
        }
    }
    getPlugin(name) {
        const plugin = this.plugins.find((p)=>p.name === name);
        if (!plugin) {
            throw new Error(`Plugin ${name} not found`);
        }
        return plugin;
    }
    back() {
        this.element.contentWindow?.history.back();
    }
    forward() {
        this.element.contentWindow?.history.forward();
    }
    reload() {
        this.element.contentWindow?.location.reload();
    }
    go(url) {
        const encoded = (0,_mercuryworkshop_net__rspack_import_3.rwUrl)(url, this.context, {
            //@ts-expect-error TODO: fix branded types leaking into core api
            origin: new URL(location.href),
            //@ts-expect-error TODO: fix branded types leaking into core api
            base: new URL(location.href)
        });
        this.element.src = this.sameDocument(url) ?? encoded;
    }
    /**
	 * The real URL of the frame's document with `url`'s fragment, when `url`
	 * is a fragment of that same document - or null.
	 *
	 * Going to `page#b` from `page#a` is a fragment navigation: it scrolls,
	 * and fires `hashchange`, without reloading anything. The browser only
	 * sees one when the frame's new URL equals its document's real URL but for
	 * the fragment, and a rewritten URL does not - it lacks the query the
	 * document was loaded with.
	 */ sameDocument(url) {
        let raw;
        try {
            raw = this.element.contentWindow?.location.href;
        } catch  {
            return null;
        }
        if (!raw) return null;
        let target;
        let current;
        try {
            target = new URL(url);
            current = new URL((0,_mercuryworkshop_net__rspack_import_3.unrwUrl)(raw, this.context));
        } catch  {
            return null;
        }
        const [withoutFragment, fragment] = (0,_mercuryworkshop_net__rspack_import_3.splitFragment)(target.href);
        // without a fragment it loads a new document, which it has to request
        // afresh
        if (fragment === null) return null;
        if ((0,_mercuryworkshop_net__rspack_import_3.splitFragment)(current.href)[0] !== withoutFragment) return null;
        return (0,_mercuryworkshop_net__rspack_import_3.splitFragment)(raw)[0] + (fragment ?? "");
    }
}

})();

self.$netCtl = __webpack_exports__;
})()
;