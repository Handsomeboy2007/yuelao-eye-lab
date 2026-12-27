import { randomUUID } from "node:crypto";
// node_modules/zod/v3/helpers/util.js
var util;
(function(util) {
	util.assertEqual = (_) => {};
	function assertIs(_arg) {}
	util.assertIs = assertIs;
	function assertNever(_x) {
		throw new Error();
	}
	util.assertNever = assertNever;
	util.arrayToEnum = (items) => {
		const obj = {};
		for (const item of items) obj[item] = item;
		return obj;
	};
	util.getValidEnumValues = (obj) => {
		const validKeys = util.objectKeys(obj).filter((k) => typeof obj[obj[k]] !== "number");
		const filtered = {};
		for (const k of validKeys) filtered[k] = obj[k];
		return util.objectValues(filtered);
	};
	util.objectValues = (obj) => {
		return util.objectKeys(obj).map(function(e) {
			return obj[e];
		});
	};
	util.objectKeys = typeof Object.keys === "function" ? (obj) => Object.keys(obj) : (object) => {
		const keys = [];
		for (const key in object) if (Object.prototype.hasOwnProperty.call(object, key)) keys.push(key);
		return keys;
	};
	util.find = (arr, checker) => {
		for (const item of arr) if (checker(item)) return item;
	};
	util.isInteger = typeof Number.isInteger === "function" ? (val) => Number.isInteger(val) : (val) => typeof val === "number" && Number.isFinite(val) && Math.floor(val) === val;
	function joinValues(array, separator = " | ") {
		return array.map((val) => typeof val === "string" ? `'${val}'` : val).join(separator);
	}
	util.joinValues = joinValues;
	util.jsonStringifyReplacer = (_, value) => {
		if (typeof value === "bigint") return value.toString();
		return value;
	};
})(util || (util = {}));
var objectUtil;
(function(objectUtil) {
	objectUtil.mergeShapes = (first, second) => {
		return {
			...first,
			...second
		};
	};
})(objectUtil || (objectUtil = {}));
const ZodParsedType = util.arrayToEnum([
	"string",
	"nan",
	"number",
	"integer",
	"float",
	"boolean",
	"date",
	"bigint",
	"symbol",
	"function",
	"undefined",
	"null",
	"array",
	"object",
	"unknown",
	"promise",
	"void",
	"never",
	"map",
	"set"
]);
const getParsedType = (data) => {
	switch (typeof data) {
		case "undefined": return ZodParsedType.undefined;
		case "string": return ZodParsedType.string;
		case "number": return Number.isNaN(data) ? ZodParsedType.nan : ZodParsedType.number;
		case "boolean": return ZodParsedType.boolean;
		case "function": return ZodParsedType.function;
		case "bigint": return ZodParsedType.bigint;
		case "symbol": return ZodParsedType.symbol;
		case "object":
			if (Array.isArray(data)) return ZodParsedType.array;
			if (data === null) return ZodParsedType.null;
			if (data.then && typeof data.then === "function" && data.catch && typeof data.catch === "function") return ZodParsedType.promise;
			if (typeof Map !== "undefined" && data instanceof Map) return ZodParsedType.map;
			if (typeof Set !== "undefined" && data instanceof Set) return ZodParsedType.set;
			if (typeof Date !== "undefined" && data instanceof Date) return ZodParsedType.date;
			return ZodParsedType.object;
		default: return ZodParsedType.unknown;
	}
};
// node_modules/zod/v3/ZodError.js
const ZodIssueCode = util.arrayToEnum([
	"invalid_type",
	"invalid_literal",
	"custom",
	"invalid_union",
	"invalid_union_discriminator",
	"invalid_enum_value",
	"unrecognized_keys",
	"invalid_arguments",
	"invalid_return_type",
	"invalid_date",
	"invalid_string",
	"too_small",
	"too_big",
	"invalid_intersection_types",
	"not_multiple_of",
	"not_finite"
]);
var ZodError = class ZodError extends Error {
	get errors() {
		return this.issues;
	}
	constructor(issues) {
		super();
		this.issues = [];
		this.addIssue = (sub) => {
			this.issues = [...this.issues, sub];
		};
		this.addIssues = (subs = []) => {
			this.issues = [...this.issues, ...subs];
		};
		const actualProto = new.target.prototype;
		if (Object.setPrototypeOf) Object.setPrototypeOf(this, actualProto);
		else this.__proto__ = actualProto;
		this.name = "ZodError";
		this.issues = issues;
	}
	format(_mapper) {
		const mapper = _mapper || function(issue) {
			return issue.message;
		};
		const fieldErrors = { _errors: [] };
		const processError = (error) => {
			for (const issue of error.issues) if (issue.code === "invalid_union") issue.unionErrors.map(processError);
			else if (issue.code === "invalid_return_type") processError(issue.returnTypeError);
			else if (issue.code === "invalid_arguments") processError(issue.argumentsError);
			else if (issue.path.length === 0) fieldErrors._errors.push(mapper(issue));
			else {
				let curr = fieldErrors;
				let i = 0;
				while (i < issue.path.length) {
					const el = issue.path[i];
					if (!(i === issue.path.length - 1)) curr[el] = curr[el] || { _errors: [] };
					else {
						curr[el] = curr[el] || { _errors: [] };
						curr[el]._errors.push(mapper(issue));
					}
					curr = curr[el];
					i++;
				}
			}
		};
		processError(this);
		return fieldErrors;
	}
	static assert(value) {
		if (!(value instanceof ZodError)) throw new Error(`Not a ZodError: ${value}`);
	}
	toString() {
		return this.message;
	}
	get message() {
		return JSON.stringify(this.issues, util.jsonStringifyReplacer, 2);
	}
	get isEmpty() {
		return this.issues.length === 0;
	}
	flatten(mapper = (issue) => issue.message) {
		const fieldErrors = {};
		const formErrors = [];
		for (const sub of this.issues) if (sub.path.length > 0) {
			const firstEl = sub.path[0];
			fieldErrors[firstEl] = fieldErrors[firstEl] || [];
			fieldErrors[firstEl].push(mapper(sub));
		} else formErrors.push(mapper(sub));
		return {
			formErrors,
			fieldErrors
		};
	}
	get formErrors() {
		return this.flatten();
	}
};
ZodError.create = (issues) => {
	return new ZodError(issues);
};
// node_modules/zod/v3/locales/en.js
const errorMap = (issue, _ctx) => {
	let message;
	switch (issue.code) {
		case ZodIssueCode.invalid_type:
			if (issue.received === ZodParsedType.undefined) message = "Required";
			else message = `Expected ${issue.expected}, received ${issue.received}`;
			break;
		case ZodIssueCode.invalid_literal:
			message = `Invalid literal value, expected ${JSON.stringify(issue.expected, util.jsonStringifyReplacer)}`;
			break;
		case ZodIssueCode.unrecognized_keys:
			message = `Unrecognized key(s) in object: ${util.joinValues(issue.keys, ", ")}`;
			break;
		case ZodIssueCode.invalid_union:
			message = `Invalid input`;
			break;
		case ZodIssueCode.invalid_union_discriminator:
			message = `Invalid discriminator value. Expected ${util.joinValues(issue.options)}`;
			break;
		case ZodIssueCode.invalid_enum_value:
			message = `Invalid enum value. Expected ${util.joinValues(issue.options)}, received '${issue.received}'`;
			break;
		case ZodIssueCode.invalid_arguments:
			message = `Invalid function arguments`;
			break;
		case ZodIssueCode.invalid_return_type:
			message = `Invalid function return type`;
			break;
		case ZodIssueCode.invalid_date:
			message = `Invalid date`;
			break;
		case ZodIssueCode.invalid_string:
			if (typeof issue.validation === "object") {
				if ("includes" in issue.validation) {
					message = `Invalid input: must include "${issue.validation.includes}"`;
					if (typeof issue.validation.position === "number") message = `${message} at one or more positions greater than or equal to ${issue.validation.position}`;
				} else if ("startsWith" in issue.validation) message = `Invalid input: must start with "${issue.validation.startsWith}"`;
				else if ("endsWith" in issue.validation) message = `Invalid input: must end with "${issue.validation.endsWith}"`;
				else util.assertNever(issue.validation);
			} else if (issue.validation !== "regex") message = `Invalid ${issue.validation}`;
			else message = "Invalid";
			break;
		case ZodIssueCode.too_small:
			if (issue.type === "array") message = `Array must contain ${issue.exact ? "exactly" : issue.inclusive ? `at least` : `more than`} ${issue.minimum} element(s)`;
			else if (issue.type === "string") message = `String must contain ${issue.exact ? "exactly" : issue.inclusive ? `at least` : `over`} ${issue.minimum} character(s)`;
			else if (issue.type === "number") message = `Number must be ${issue.exact ? `exactly equal to ` : issue.inclusive ? `greater than or equal to ` : `greater than `}${issue.minimum}`;
			else if (issue.type === "bigint") message = `Number must be ${issue.exact ? `exactly equal to ` : issue.inclusive ? `greater than or equal to ` : `greater than `}${issue.minimum}`;
			else if (issue.type === "date") message = `Date must be ${issue.exact ? `exactly equal to ` : issue.inclusive ? `greater than or equal to ` : `greater than `}${new Date(Number(issue.minimum))}`;
			else message = "Invalid input";
			break;
		case ZodIssueCode.too_big:
			if (issue.type === "array") message = `Array must contain ${issue.exact ? `exactly` : issue.inclusive ? `at most` : `less than`} ${issue.maximum} element(s)`;
			else if (issue.type === "string") message = `String must contain ${issue.exact ? `exactly` : issue.inclusive ? `at most` : `under`} ${issue.maximum} character(s)`;
			else if (issue.type === "number") message = `Number must be ${issue.exact ? `exactly` : issue.inclusive ? `less than or equal to` : `less than`} ${issue.maximum}`;
			else if (issue.type === "bigint") message = `BigInt must be ${issue.exact ? `exactly` : issue.inclusive ? `less than or equal to` : `less than`} ${issue.maximum}`;
			else if (issue.type === "date") message = `Date must be ${issue.exact ? `exactly` : issue.inclusive ? `smaller than or equal to` : `smaller than`} ${new Date(Number(issue.maximum))}`;
			else message = "Invalid input";
			break;
		case ZodIssueCode.custom:
			message = `Invalid input`;
			break;
		case ZodIssueCode.invalid_intersection_types:
			message = `Intersection results could not be merged`;
			break;
		case ZodIssueCode.not_multiple_of:
			message = `Number must be a multiple of ${issue.multipleOf}`;
			break;
		case ZodIssueCode.not_finite:
			message = "Number must be finite";
			break;
		default:
			message = _ctx.defaultError;
			util.assertNever(issue);
	}
	return { message };
};
// node_modules/zod/v3/errors.js
let overrideErrorMap = errorMap;
function getErrorMap() {
	return overrideErrorMap;
}
// node_modules/zod/v3/helpers/parseUtil.js
const makeIssue = (params) => {
	const { data, path, errorMaps, issueData } = params;
	const fullPath = [...path, ...issueData.path || []];
	const fullIssue = {
		...issueData,
		path: fullPath
	};
	if (issueData.message !== void 0) return {
		...issueData,
		path: fullPath,
		message: issueData.message
	};
	let errorMessage = "";
	const maps = errorMaps.filter((m) => !!m).slice().reverse();
	for (const map of maps) errorMessage = map(fullIssue, {
		data,
		defaultError: errorMessage
	}).message;
	return {
		...issueData,
		path: fullPath,
		message: errorMessage
	};
};
function addIssueToContext(ctx, issueData) {
	const overrideMap = getErrorMap();
	const issue = makeIssue({
		issueData,
		data: ctx.data,
		path: ctx.path,
		errorMaps: [
			ctx.common.contextualErrorMap,
			ctx.schemaErrorMap,
			overrideMap,
			overrideMap === errorMap ? void 0 : errorMap
		].filter((x) => !!x)
	});
	ctx.common.issues.push(issue);
}
var ParseStatus = class ParseStatus {
	constructor() {
		this.value = "valid";
	}
	dirty() {
		if (this.value === "valid") this.value = "dirty";
	}
	abort() {
		if (this.value !== "aborted") this.value = "aborted";
	}
	static mergeArray(status, results) {
		const arrayValue = [];
		for (const s of results) {
			if (s.status === "aborted") return INVALID;
			if (s.status === "dirty") status.dirty();
			arrayValue.push(s.value);
		}
		return {
			status: status.value,
			value: arrayValue
		};
	}
	static async mergeObjectAsync(status, pairs) {
		const syncPairs = [];
		for (const pair of pairs) {
			const key = await pair.key;
			const value = await pair.value;
			syncPairs.push({
				key,
				value
			});
		}
		return ParseStatus.mergeObjectSync(status, syncPairs);
	}
	static mergeObjectSync(status, pairs) {
		const finalObject = {};
		for (const pair of pairs) {
			const { key, value } = pair;
			if (key.status === "aborted") return INVALID;
			if (value.status === "aborted") return INVALID;
			if (key.status === "dirty") status.dirty();
			if (value.status === "dirty") status.dirty();
			if (key.value !== "__proto__" && (typeof value.value !== "undefined" || pair.alwaysSet)) finalObject[key.value] = value.value;
		}
		return {
			status: status.value,
			value: finalObject
		};
	}
};
const INVALID = Object.freeze({ status: "aborted" });
const DIRTY = (value) => ({
	status: "dirty",
	value
});
const OK = (value) => ({
	status: "valid",
	value
});
const isAborted = (x) => x.status === "aborted";
const isDirty = (x) => x.status === "dirty";
const isValid = (x) => x.status === "valid";
const isAsync = (x) => typeof Promise !== "undefined" && x instanceof Promise;
// node_modules/zod/v3/helpers/errorUtil.js
var errorUtil;
(function(errorUtil) {
	errorUtil.errToObj = (message) => typeof message === "string" ? { message } : message || {};
	errorUtil.toString = (message) => typeof message === "string" ? message : message?.message;
})(errorUtil || (errorUtil = {}));
// node_modules/zod/v3/types.js
var ParseInputLazyPath = class {
	constructor(parent, value, path, key) {
		this._cachedPath = [];
		this.parent = parent;
		this.data = value;
		this._path = path;
		this._key = key;
	}
	get path() {
		if (!this._cachedPath.length) {
			if (Array.isArray(this._key)) this._cachedPath.push(...this._path, ...this._key);
			else this._cachedPath.push(...this._path, this._key);
		}
		return this._cachedPath;
	}
};
const handleResult = (ctx, result) => {
	if (isValid(result)) return {
		success: true,
		data: result.value
	};
	else {
		if (!ctx.common.issues.length) throw new Error("Validation failed but no issues detected.");
		return {
			success: false,
			get error() {
				if (this._error) return this._error;
				const error = new ZodError(ctx.common.issues);
				this._error = error;
				return this._error;
			}
		};
	}
};
function processCreateParams(params) {
	if (!params) return {};
	const { errorMap, invalid_type_error, required_error, description } = params;
	if (errorMap && (invalid_type_error || required_error)) throw new Error(`Can't use "invalid_type_error" or "required_error" in conjunction with custom error map.`);
	if (errorMap) return {
		errorMap,
		description
	};
	const customMap = (iss, ctx) => {
		const { message } = params;
		if (iss.code === "invalid_enum_value") return { message: message ?? ctx.defaultError };
		if (typeof ctx.data === "undefined") return { message: message ?? required_error ?? ctx.defaultError };
		if (iss.code !== "invalid_type") return { message: ctx.defaultError };
		return { message: message ?? invalid_type_error ?? ctx.defaultError };
	};
	return {
		errorMap: customMap,
		description
	};
}
var ZodType = class {
	get description() {
		return this._def.description;
	}
	_getType(input) {
		return getParsedType(input.data);
	}
	_getOrReturnCtx(input, ctx) {
		return ctx || {
			common: input.parent.common,
			data: input.data,
			parsedType: getParsedType(input.data),
			schemaErrorMap: this._def.errorMap,
			path: input.path,
			parent: input.parent
		};
	}
	_processInputParams(input) {
		return {
			status: new ParseStatus(),
			ctx: {
				common: input.parent.common,
				data: input.data,
				parsedType: getParsedType(input.data),
				schemaErrorMap: this._def.errorMap,
				path: input.path,
				parent: input.parent
			}
		};
	}
	_parseSync(input) {
		const result = this._parse(input);
		if (isAsync(result)) throw new Error("Synchronous parse encountered promise.");
		return result;
	}
	_parseAsync(input) {
		const result = this._parse(input);
		return Promise.resolve(result);
	}
	parse(data, params) {
		const result = this.safeParse(data, params);
		if (result.success) return result.data;
		throw result.error;
	}
	safeParse(data, params) {
		const ctx = {
			common: {
				issues: [],
				async: params?.async ?? false,
				contextualErrorMap: params?.errorMap
			},
			path: params?.path || [],
			schemaErrorMap: this._def.errorMap,
			parent: null,
			data,
			parsedType: getParsedType(data)
		};
		const result = this._parseSync({
			data,
			path: ctx.path,
			parent: ctx
		});
		return handleResult(ctx, result);
	}
	"~validate"(data) {
		const ctx = {
			common: {
				issues: [],
				async: !!this["~standard"].async
			},
			path: [],
			schemaErrorMap: this._def.errorMap,
			parent: null,
			data,
			parsedType: getParsedType(data)
		};
		if (!this["~standard"].async) try {
			const result = this._parseSync({
				data,
				path: [],
				parent: ctx
			});
			return isValid(result) ? { value: result.value } : { issues: ctx.common.issues };
		} catch (err) {
			if (err?.message?.toLowerCase()?.includes("encountered")) this["~standard"].async = true;
			ctx.common = {
				issues: [],
				async: true
			};
		}
		return this._parseAsync({
			data,
			path: [],
			parent: ctx
		}).then((result) => isValid(result) ? { value: result.value } : { issues: ctx.common.issues });
	}
	async parseAsync(data, params) {
		const result = await this.safeParseAsync(data, params);
		if (result.success) return result.data;
		throw result.error;
	}
	async safeParseAsync(data, params) {
		const ctx = {
			common: {
				issues: [],
				contextualErrorMap: params?.errorMap,
				async: true
			},
			path: params?.path || [],
			schemaErrorMap: this._def.errorMap,
			parent: null,
			data,
			parsedType: getParsedType(data)
		};
		const maybeAsyncResult = this._parse({
			data,
			path: ctx.path,
			parent: ctx
		});
		const result = await (isAsync(maybeAsyncResult) ? maybeAsyncResult : Promise.resolve(maybeAsyncResult));
		return handleResult(ctx, result);
	}
	refine(check, message) {
		const getIssueProperties = (val) => {
			if (typeof message === "string" || typeof message === "undefined") return { message };
			else if (typeof message === "function") return message(val);
			else return message;
		};
		return this._refinement((val, ctx) => {
			const result = check(val);
			const setError = () => ctx.addIssue({
				code: ZodIssueCode.custom,
				...getIssueProperties(val)
			});
			if (typeof Promise !== "undefined" && result instanceof Promise) return result.then((data) => {
				if (!data) {
					setError();
					return false;
				} else return true;
			});
			if (!result) {
				setError();
				return false;
			} else return true;
		});
	}
	refinement(check, refinementData) {
		return this._refinement((val, ctx) => {
			if (!check(val)) {
				ctx.addIssue(typeof refinementData === "function" ? refinementData(val, ctx) : refinementData);
				return false;
			} else return true;
		});
	}
	_refinement(refinement) {
		return new ZodEffects({
			schema: this,
			typeName: ZodFirstPartyTypeKind.ZodEffects,
			effect: {
				type: "refinement",
				refinement
			}
		});
	}
	superRefine(refinement) {
		return this._refinement(refinement);
	}
	constructor(def) {
		/** Alias of safeParseAsync */
		this.spa = this.safeParseAsync;
		this._def = def;
		this.parse = this.parse.bind(this);
		this.safeParse = this.safeParse.bind(this);
		this.parseAsync = this.parseAsync.bind(this);
		this.safeParseAsync = this.safeParseAsync.bind(this);
		this.spa = this.spa.bind(this);
		this.refine = this.refine.bind(this);
		this.refinement = this.refinement.bind(this);
		this.superRefine = this.superRefine.bind(this);
		this.optional = this.optional.bind(this);
		this.nullable = this.nullable.bind(this);
		this.nullish = this.nullish.bind(this);
		this.array = this.array.bind(this);
		this.promise = this.promise.bind(this);
		this.or = this.or.bind(this);
		this.and = this.and.bind(this);
		this.transform = this.transform.bind(this);
		this.brand = this.brand.bind(this);
		this.default = this.default.bind(this);
		this.catch = this.catch.bind(this);
		this.describe = this.describe.bind(this);
		this.pipe = this.pipe.bind(this);
		this.readonly = this.readonly.bind(this);
		this.isNullable = this.isNullable.bind(this);
		this.isOptional = this.isOptional.bind(this);
		this["~standard"] = {
			version: 1,
			vendor: "zod",
			validate: (data) => this["~validate"](data)
		};
	}
	optional() {
		return ZodOptional.create(this, this._def);
	}
	nullable() {
		return ZodNullable.create(this, this._def);
	}
	nullish() {
		return this.nullable().optional();
	}
	array() {
		return ZodArray.create(this);
	}
	promise() {
		return ZodPromise.create(this, this._def);
	}
	or(option) {
		return ZodUnion.create([this, option], this._def);
	}
	and(incoming) {
		return ZodIntersection.create(this, incoming, this._def);
	}
	transform(transform) {
		return new ZodEffects({
			...processCreateParams(this._def),
			schema: this,
			typeName: ZodFirstPartyTypeKind.ZodEffects,
			effect: {
				type: "transform",
				transform
			}
		});
	}
	default(def) {
		const defaultValueFunc = typeof def === "function" ? def : () => def;
		return new ZodDefault({
			...processCreateParams(this._def),
			innerType: this,
			defaultValue: defaultValueFunc,
			typeName: ZodFirstPartyTypeKind.ZodDefault
		});
	}
	brand() {
		return new ZodBranded({
			typeName: ZodFirstPartyTypeKind.ZodBranded,
			type: this,
			...processCreateParams(this._def)
		});
	}
	catch(def) {
		const catchValueFunc = typeof def === "function" ? def : () => def;
		return new ZodCatch({
			...processCreateParams(this._def),
			innerType: this,
			catchValue: catchValueFunc,
			typeName: ZodFirstPartyTypeKind.ZodCatch
		});
	}
	describe(description) {
		return new this.constructor({
			...this._def,
			description
		});
	}
	pipe(target) {
		return ZodPipeline.create(this, target);
	}
	readonly() {
		return ZodReadonly.create(this);
	}
	isOptional() {
		return this.safeParse(void 0).success;
	}
	isNullable() {
		return this.safeParse(null).success;
	}
};
const cuidRegex = /^c[^\s-]{8,}$/i;
const cuid2Regex = /^[0-9a-z]+$/;
const ulidRegex = /^[0-9A-HJKMNP-TV-Z]{26}$/i;
const uuidRegex = /^[0-9a-fA-F]{8}\b-[0-9a-fA-F]{4}\b-[0-9a-fA-F]{4}\b-[0-9a-fA-F]{4}\b-[0-9a-fA-F]{12}$/i;
const nanoidRegex = /^[a-z0-9_-]{21}$/i;
const jwtRegex = /^[A-Za-z0-9-_]+\.[A-Za-z0-9-_]+\.[A-Za-z0-9-_]*$/;
const durationRegex = /^[-+]?P(?!$)(?:(?:[-+]?\d+Y)|(?:[-+]?\d+[.,]\d+Y$))?(?:(?:[-+]?\d+M)|(?:[-+]?\d+[.,]\d+M$))?(?:(?:[-+]?\d+W)|(?:[-+]?\d+[.,]\d+W$))?(?:(?:[-+]?\d+D)|(?:[-+]?\d+[.,]\d+D$))?(?:T(?=[\d+-])(?:(?:[-+]?\d+H)|(?:[-+]?\d+[.,]\d+H$))?(?:(?:[-+]?\d+M)|(?:[-+]?\d+[.,]\d+M$))?(?:[-+]?\d+(?:[.,]\d+)?S)?)??$/;
const emailRegex = /^(?!\.)(?!.*\.\.)([A-Z0-9_'+\-\.]*)[A-Z0-9_+-]@([A-Z0-9][A-Z0-9\-]*\.)+[A-Z]{2,}$/i;
const _emojiRegex = `^(\\p{Extended_Pictographic}|\\p{Emoji_Component})+$`;
let emojiRegex;
const ipv4Regex = /^(?:(?:25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])\.){3}(?:25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])$/;
const ipv4CidrRegex = /^(?:(?:25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])\.){3}(?:25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])\/(3[0-2]|[12]?[0-9])$/;
const ipv6Regex = /^(([0-9a-fA-F]{1,4}:){7,7}[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,7}:|([0-9a-fA-F]{1,4}:){1,6}:[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,5}(:[0-9a-fA-F]{1,4}){1,2}|([0-9a-fA-F]{1,4}:){1,4}(:[0-9a-fA-F]{1,4}){1,3}|([0-9a-fA-F]{1,4}:){1,3}(:[0-9a-fA-F]{1,4}){1,4}|([0-9a-fA-F]{1,4}:){1,2}(:[0-9a-fA-F]{1,4}){1,5}|[0-9a-fA-F]{1,4}:((:[0-9a-fA-F]{1,4}){1,6})|:((:[0-9a-fA-F]{1,4}){1,7}|:)|fe80:(:[0-9a-fA-F]{0,4}){0,4}%[0-9a-zA-Z]{1,}|::(ffff(:0{1,4}){0,1}:){0,1}((25[0-5]|(2[0-4]|1{0,1}[0-9]){0,1}[0-9])\.){3,3}(25[0-5]|(2[0-4]|1{0,1}[0-9]){0,1}[0-9])|([0-9a-fA-F]{1,4}:){1,4}:((25[0-5]|(2[0-4]|1{0,1}[0-9]){0,1}[0-9])\.){3,3}(25[0-5]|(2[0-4]|1{0,1}[0-9]){0,1}[0-9]))$/;
const ipv6CidrRegex = /^(([0-9a-fA-F]{1,4}:){7,7}[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,7}:|([0-9a-fA-F]{1,4}:){1,6}:[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,5}(:[0-9a-fA-F]{1,4}){1,2}|([0-9a-fA-F]{1,4}:){1,4}(:[0-9a-fA-F]{1,4}){1,3}|([0-9a-fA-F]{1,4}:){1,3}(:[0-9a-fA-F]{1,4}){1,4}|([0-9a-fA-F]{1,4}:){1,2}(:[0-9a-fA-F]{1,4}){1,5}|[0-9a-fA-F]{1,4}:((:[0-9a-fA-F]{1,4}){1,6})|:((:[0-9a-fA-F]{1,4}){1,7}|:)|fe80:(:[0-9a-fA-F]{0,4}){0,4}%[0-9a-zA-Z]{1,}|::(ffff(:0{1,4}){0,1}:){0,1}((25[0-5]|(2[0-4]|1{0,1}[0-9]){0,1}[0-9])\.){3,3}(25[0-5]|(2[0-4]|1{0,1}[0-9]){0,1}[0-9])|([0-9a-fA-F]{1,4}:){1,4}:((25[0-5]|(2[0-4]|1{0,1}[0-9]){0,1}[0-9])\.){3,3}(25[0-5]|(2[0-4]|1{0,1}[0-9]){0,1}[0-9]))\/(12[0-8]|1[01][0-9]|[1-9]?[0-9])$/;
const base64Regex = /^([0-9a-zA-Z+/]{4})*(([0-9a-zA-Z+/]{2}==)|([0-9a-zA-Z+/]{3}=))?$/;
const base64urlRegex = /^([0-9a-zA-Z-_]{4})*(([0-9a-zA-Z-_]{2}(==)?)|([0-9a-zA-Z-_]{3}(=)?))?$/;
const dateRegexSource = `((\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-((0[13578]|1[02])-(0[1-9]|[12]\\d|3[01])|(0[469]|11)-(0[1-9]|[12]\\d|30)|(02)-(0[1-9]|1\\d|2[0-8])))`;
const dateRegex = new RegExp(`^${dateRegexSource}$`);
function timeRegexSource(args) {
	let secondsRegexSource = `[0-5]\\d`;
	if (args.precision) secondsRegexSource = `${secondsRegexSource}\\.\\d{${args.precision}}`;
	else if (args.precision == null) secondsRegexSource = `${secondsRegexSource}(\\.\\d+)?`;
	const secondsQuantifier = args.precision ? "+" : "?";
	return `([01]\\d|2[0-3]):[0-5]\\d(:${secondsRegexSource})${secondsQuantifier}`;
}
function timeRegex(args) {
	return new RegExp(`^${timeRegexSource(args)}$`);
}
function datetimeRegex(args) {
	let regex = `${dateRegexSource}T${timeRegexSource(args)}`;
	const opts = [];
	opts.push(args.local ? `Z?` : `Z`);
	if (args.offset) opts.push(`([+-]\\d{2}:?\\d{2})`);
	regex = `${regex}(${opts.join("|")})`;
	return new RegExp(`^${regex}$`);
}
function isValidIP(ip, version) {
	if ((version === "v4" || !version) && ipv4Regex.test(ip)) return true;
	if ((version === "v6" || !version) && ipv6Regex.test(ip)) return true;
	return false;
}
function isValidJWT(jwt, alg) {
	if (!jwtRegex.test(jwt)) return false;
	try {
		const [header] = jwt.split(".");
		if (!header) return false;
		const base64 = header.replace(/-/g, "+").replace(/_/g, "/").padEnd(header.length + (4 - header.length % 4) % 4, "=");
		const decoded = JSON.parse(atob(base64));
		if (typeof decoded !== "object" || decoded === null) return false;
		if ("typ" in decoded && decoded?.typ !== "JWT") return false;
		if (!decoded.alg) return false;
		if (alg && decoded.alg !== alg) return false;
		return true;
	} catch {
		return false;
	}
}
function isValidCidr(ip, version) {
	if ((version === "v4" || !version) && ipv4CidrRegex.test(ip)) return true;
	if ((version === "v6" || !version) && ipv6CidrRegex.test(ip)) return true;
	return false;
}
var ZodString = class ZodString extends ZodType {
	_parse(input) {
		if (this._def.coerce) input.data = String(input.data);
		if (this._getType(input) !== ZodParsedType.string) {
			const ctx = this._getOrReturnCtx(input);
			addIssueToContext(ctx, {
				code: ZodIssueCode.invalid_type,
				expected: ZodParsedType.string,
				received: ctx.parsedType
			});
			return INVALID;
		}
		const status = new ParseStatus();
		let ctx = void 0;
		for (const check of this._def.checks) if (check.kind === "min") {
			if (input.data.length < check.value) {
				ctx = this._getOrReturnCtx(input, ctx);
				addIssueToContext(ctx, {
					code: ZodIssueCode.too_small,
					minimum: check.value,
					type: "string",
					inclusive: true,
					exact: false,
					message: check.message
				});
				status.dirty();
			}
		} else if (check.kind === "max") {
			if (input.data.length > check.value) {
				ctx = this._getOrReturnCtx(input, ctx);
				addIssueToContext(ctx, {
					code: ZodIssueCode.too_big,
					maximum: check.value,
					type: "string",
					inclusive: true,
					exact: false,
					message: check.message
				});
				status.dirty();
			}
		} else if (check.kind === "length") {
			const tooBig = input.data.length > check.value;
			const tooSmall = input.data.length < check.value;
			if (tooBig || tooSmall) {
				ctx = this._getOrReturnCtx(input, ctx);
				if (tooBig) addIssueToContext(ctx, {
					code: ZodIssueCode.too_big,
					maximum: check.value,
					type: "string",
					inclusive: true,
					exact: true,
					message: check.message
				});
				else if (tooSmall) addIssueToContext(ctx, {
					code: ZodIssueCode.too_small,
					minimum: check.value,
					type: "string",
					inclusive: true,
					exact: true,
					message: check.message
				});
				status.dirty();
			}
		} else if (check.kind === "email") {
			if (!emailRegex.test(input.data)) {
				ctx = this._getOrReturnCtx(input, ctx);
				addIssueToContext(ctx, {
					validation: "email",
					code: ZodIssueCode.invalid_string,
					message: check.message
				});
				status.dirty();
			}
		} else if (check.kind === "emoji") {
			if (!emojiRegex) emojiRegex = new RegExp(_emojiRegex, "u");
			if (!emojiRegex.test(input.data)) {
				ctx = this._getOrReturnCtx(input, ctx);
				addIssueToContext(ctx, {
					validation: "emoji",
					code: ZodIssueCode.invalid_string,
					message: check.message
				});
				status.dirty();
			}
		} else if (check.kind === "uuid") {
			if (!uuidRegex.test(input.data)) {
				ctx = this._getOrReturnCtx(input, ctx);
				addIssueToContext(ctx, {
					validation: "uuid",
					code: ZodIssueCode.invalid_string,
					message: check.message
				});
				status.dirty();
			}
		} else if (check.kind === "nanoid") {
			if (!nanoidRegex.test(input.data)) {
				ctx = this._getOrReturnCtx(input, ctx);
				addIssueToContext(ctx, {
					validation: "nanoid",
					code: ZodIssueCode.invalid_string,
					message: check.message
				});
				status.dirty();
			}
		} else if (check.kind === "cuid") {
			if (!cuidRegex.test(input.data)) {
				ctx = this._getOrReturnCtx(input, ctx);
				addIssueToContext(ctx, {
					validation: "cuid",
					code: ZodIssueCode.invalid_string,
					message: check.message
				});
				status.dirty();
			}
		} else if (check.kind === "cuid2") {
			if (!cuid2Regex.test(input.data)) {
				ctx = this._getOrReturnCtx(input, ctx);
				addIssueToContext(ctx, {
					validation: "cuid2",
					code: ZodIssueCode.invalid_string,
					message: check.message
				});
				status.dirty();
			}
		} else if (check.kind === "ulid") {
			if (!ulidRegex.test(input.data)) {
				ctx = this._getOrReturnCtx(input, ctx);
				addIssueToContext(ctx, {
					validation: "ulid",
					code: ZodIssueCode.invalid_string,
					message: check.message
				});
				status.dirty();
			}
		} else if (check.kind === "url") try {
			new URL(input.data);
		} catch {
			ctx = this._getOrReturnCtx(input, ctx);
			addIssueToContext(ctx, {
				validation: "url",
				code: ZodIssueCode.invalid_string,
				message: check.message
			});
			status.dirty();
		}
		else if (check.kind === "regex") {
			check.regex.lastIndex = 0;
			if (!check.regex.test(input.data)) {
				ctx = this._getOrReturnCtx(input, ctx);
				addIssueToContext(ctx, {
					validation: "regex",
					code: ZodIssueCode.invalid_string,
					message: check.message
				});
				status.dirty();
			}
		} else if (check.kind === "trim") input.data = input.data.trim();
		else if (check.kind === "includes") {
			if (!input.data.includes(check.value, check.position)) {
				ctx = this._getOrReturnCtx(input, ctx);
				addIssueToContext(ctx, {
					code: ZodIssueCode.invalid_string,
					validation: {
						includes: check.value,
						position: check.position
					},
					message: check.message
				});
				status.dirty();
			}
		} else if (check.kind === "toLowerCase") input.data = input.data.toLowerCase();
		else if (check.kind === "toUpperCase") input.data = input.data.toUpperCase();
		else if (check.kind === "startsWith") {
			if (!input.data.startsWith(check.value)) {
				ctx = this._getOrReturnCtx(input, ctx);
				addIssueToContext(ctx, {
					code: ZodIssueCode.invalid_string,
					validation: { startsWith: check.value },
					message: check.message
				});
				status.dirty();
			}
		} else if (check.kind === "endsWith") {
			if (!input.data.endsWith(check.value)) {
				ctx = this._getOrReturnCtx(input, ctx);
				addIssueToContext(ctx, {
					code: ZodIssueCode.invalid_string,
					validation: { endsWith: check.value },
					message: check.message
				});
				status.dirty();
			}
		} else if (check.kind === "datetime") {
			if (!datetimeRegex(check).test(input.data)) {
				ctx = this._getOrReturnCtx(input, ctx);
				addIssueToContext(ctx, {
					code: ZodIssueCode.invalid_string,
					validation: "datetime",
					message: check.message
				});
				status.dirty();
			}
		} else if (check.kind === "date") {
			if (!dateRegex.test(input.data)) {
				ctx = this._getOrReturnCtx(input, ctx);
				addIssueToContext(ctx, {
					code: ZodIssueCode.invalid_string,
					validation: "date",
					message: check.message
				});
				status.dirty();
			}
		} else if (check.kind === "time") {
			if (!timeRegex(check).test(input.data)) {
				ctx = this._getOrReturnCtx(input, ctx);
				addIssueToContext(ctx, {
					code: ZodIssueCode.invalid_string,
					validation: "time",
					message: check.message
				});
				status.dirty();
			}
		} else if (check.kind === "duration") {
			if (!durationRegex.test(input.data)) {
				ctx = this._getOrReturnCtx(input, ctx);
				addIssueToContext(ctx, {
					validation: "duration",
					code: ZodIssueCode.invalid_string,
					message: check.message
				});
				status.dirty();
			}
		} else if (check.kind === "ip") {
			if (!isValidIP(input.data, check.version)) {
				ctx = this._getOrReturnCtx(input, ctx);
				addIssueToContext(ctx, {
					validation: "ip",
					code: ZodIssueCode.invalid_string,
					message: check.message
				});
				status.dirty();
			}
		} else if (check.kind === "jwt") {
			if (!isValidJWT(input.data, check.alg)) {
				ctx = this._getOrReturnCtx(input, ctx);
				addIssueToContext(ctx, {
					validation: "jwt",
					code: ZodIssueCode.invalid_string,
					message: check.message
				});
				status.dirty();
			}
		} else if (check.kind === "cidr") {
			if (!isValidCidr(input.data, check.version)) {
				ctx = this._getOrReturnCtx(input, ctx);
				addIssueToContext(ctx, {
					validation: "cidr",
					code: ZodIssueCode.invalid_string,
					message: check.message
				});
				status.dirty();
			}
		} else if (check.kind === "base64") {
			if (!base64Regex.test(input.data)) {
				ctx = this._getOrReturnCtx(input, ctx);
				addIssueToContext(ctx, {
					validation: "base64",
					code: ZodIssueCode.invalid_string,
					message: check.message
				});
				status.dirty();
			}
		} else if (check.kind === "base64url") {
			if (!base64urlRegex.test(input.data)) {
				ctx = this._getOrReturnCtx(input, ctx);
				addIssueToContext(ctx, {
					validation: "base64url",
					code: ZodIssueCode.invalid_string,
					message: check.message
				});
				status.dirty();
			}
		} else util.assertNever(check);
		return {
			status: status.value,
			value: input.data
		};
	}
	_regex(regex, validation, message) {
		return this.refinement((data) => regex.test(data), {
			validation,
			code: ZodIssueCode.invalid_string,
			...errorUtil.errToObj(message)
		});
	}
	_addCheck(check) {
		return new ZodString({
			...this._def,
			checks: [...this._def.checks, check]
		});
	}
	email(message) {
		return this._addCheck({
			kind: "email",
			...errorUtil.errToObj(message)
		});
	}
	url(message) {
		return this._addCheck({
			kind: "url",
			...errorUtil.errToObj(message)
		});
	}
	emoji(message) {
		return this._addCheck({
			kind: "emoji",
			...errorUtil.errToObj(message)
		});
	}
	uuid(message) {
		return this._addCheck({
			kind: "uuid",
			...errorUtil.errToObj(message)
		});
	}
	nanoid(message) {
		return this._addCheck({
			kind: "nanoid",
			...errorUtil.errToObj(message)
		});
	}
	cuid(message) {
		return this._addCheck({
			kind: "cuid",
			...errorUtil.errToObj(message)
		});
	}
	cuid2(message) {
		return this._addCheck({
			kind: "cuid2",
			...errorUtil.errToObj(message)
		});
	}
	ulid(message) {
		return this._addCheck({
			kind: "ulid",
			...errorUtil.errToObj(message)
		});
	}
	base64(message) {
		return this._addCheck({
			kind: "base64",
			...errorUtil.errToObj(message)
		});
	}
	base64url(message) {
		return this._addCheck({
			kind: "base64url",
			...errorUtil.errToObj(message)
		});
	}
	jwt(options) {
		return this._addCheck({
			kind: "jwt",
			...errorUtil.errToObj(options)
		});
	}
	ip(options) {
		return this._addCheck({
			kind: "ip",
			...errorUtil.errToObj(options)
		});
	}
	cidr(options) {
		return this._addCheck({
			kind: "cidr",
			...errorUtil.errToObj(options)
		});
	}
	datetime(options) {
		if (typeof options === "string") return this._addCheck({
			kind: "datetime",
			precision: null,
			offset: false,
			local: false,
			message: options
		});
		return this._addCheck({
			kind: "datetime",
			precision: typeof options?.precision === "undefined" ? null : options?.precision,
			offset: options?.offset ?? false,
			local: options?.local ?? false,
			...errorUtil.errToObj(options?.message)
		});
	}
	date(message) {
		return this._addCheck({
			kind: "date",
			message
		});
	}
	time(options) {
		if (typeof options === "string") return this._addCheck({
			kind: "time",
			precision: null,
			message: options
		});
		return this._addCheck({
			kind: "time",
			precision: typeof options?.precision === "undefined" ? null : options?.precision,
			...errorUtil.errToObj(options?.message)
		});
	}
	duration(message) {
		return this._addCheck({
			kind: "duration",
			...errorUtil.errToObj(message)
		});
	}
	regex(regex, message) {
		return this._addCheck({
			kind: "regex",
			regex,
			...errorUtil.errToObj(message)
		});
	}
	includes(value, options) {
		return this._addCheck({
			kind: "includes",
			value,
			position: options?.position,
			...errorUtil.errToObj(options?.message)
		});
	}
	startsWith(value, message) {
		return this._addCheck({
			kind: "startsWith",
			value,
			...errorUtil.errToObj(message)
		});
	}
	endsWith(value, message) {
		return this._addCheck({
			kind: "endsWith",
			value,
			...errorUtil.errToObj(message)
		});
	}
	min(minLength, message) {
		return this._addCheck({
			kind: "min",
			value: minLength,
			...errorUtil.errToObj(message)
		});
	}
	max(maxLength, message) {
		return this._addCheck({
			kind: "max",
			value: maxLength,
			...errorUtil.errToObj(message)
		});
	}
	length(len, message) {
		return this._addCheck({
			kind: "length",
			value: len,
			...errorUtil.errToObj(message)
		});
	}
	/**
	* Equivalent to `.min(1)`
	*/
	nonempty(message) {
		return this.min(1, errorUtil.errToObj(message));
	}
	trim() {
		return new ZodString({
			...this._def,
			checks: [...this._def.checks, { kind: "trim" }]
		});
	}
	toLowerCase() {
		return new ZodString({
			...this._def,
			checks: [...this._def.checks, { kind: "toLowerCase" }]
		});
	}
	toUpperCase() {
		return new ZodString({
			...this._def,
			checks: [...this._def.checks, { kind: "toUpperCase" }]
		});
	}
	get isDatetime() {
		return !!this._def.checks.find((ch) => ch.kind === "datetime");
	}
	get isDate() {
		return !!this._def.checks.find((ch) => ch.kind === "date");
	}
	get isTime() {
		return !!this._def.checks.find((ch) => ch.kind === "time");
	}
	get isDuration() {
		return !!this._def.checks.find((ch) => ch.kind === "duration");
	}
	get isEmail() {
		return !!this._def.checks.find((ch) => ch.kind === "email");
	}
	get isURL() {
		return !!this._def.checks.find((ch) => ch.kind === "url");
	}
	get isEmoji() {
		return !!this._def.checks.find((ch) => ch.kind === "emoji");
	}
	get isUUID() {
		return !!this._def.checks.find((ch) => ch.kind === "uuid");
	}
	get isNANOID() {
		return !!this._def.checks.find((ch) => ch.kind === "nanoid");
	}
	get isCUID() {
		return !!this._def.checks.find((ch) => ch.kind === "cuid");
	}
	get isCUID2() {
		return !!this._def.checks.find((ch) => ch.kind === "cuid2");
	}
	get isULID() {
		return !!this._def.checks.find((ch) => ch.kind === "ulid");
	}
	get isIP() {
		return !!this._def.checks.find((ch) => ch.kind === "ip");
	}
	get isCIDR() {
		return !!this._def.checks.find((ch) => ch.kind === "cidr");
	}
	get isBase64() {
		return !!this._def.checks.find((ch) => ch.kind === "base64");
	}
	get isBase64url() {
		return !!this._def.checks.find((ch) => ch.kind === "base64url");
	}
	get minLength() {
		let min = null;
		for (const ch of this._def.checks) if (ch.kind === "min") {
			if (min === null || ch.value > min) min = ch.value;
		}
		return min;
	}
	get maxLength() {
		let max = null;
		for (const ch of this._def.checks) if (ch.kind === "max") {
			if (max === null || ch.value < max) max = ch.value;
		}
		return max;
	}
};
ZodString.create = (params) => {
	return new ZodString({
		checks: [],
		typeName: ZodFirstPartyTypeKind.ZodString,
		coerce: params?.coerce ?? false,
		...processCreateParams(params)
	});
};
function floatSafeRemainder(val, step) {
	const valDecCount = (val.toString().split(".")[1] || "").length;
	const stepDecCount = (step.toString().split(".")[1] || "").length;
	const decCount = valDecCount > stepDecCount ? valDecCount : stepDecCount;
	return Number.parseInt(val.toFixed(decCount).replace(".", "")) % Number.parseInt(step.toFixed(decCount).replace(".", "")) / 10 ** decCount;
}
var ZodNumber = class ZodNumber extends ZodType {
	constructor() {
		super(...arguments);
		this.min = this.gte;
		this.max = this.lte;
		this.step = this.multipleOf;
	}
	_parse(input) {
		if (this._def.coerce) input.data = Number(input.data);
		if (this._getType(input) !== ZodParsedType.number) {
			const ctx = this._getOrReturnCtx(input);
			addIssueToContext(ctx, {
				code: ZodIssueCode.invalid_type,
				expected: ZodParsedType.number,
				received: ctx.parsedType
			});
			return INVALID;
		}
		let ctx = void 0;
		const status = new ParseStatus();
		for (const check of this._def.checks) if (check.kind === "int") {
			if (!util.isInteger(input.data)) {
				ctx = this._getOrReturnCtx(input, ctx);
				addIssueToContext(ctx, {
					code: ZodIssueCode.invalid_type,
					expected: "integer",
					received: "float",
					message: check.message
				});
				status.dirty();
			}
		} else if (check.kind === "min") {
			if (check.inclusive ? input.data < check.value : input.data <= check.value) {
				ctx = this._getOrReturnCtx(input, ctx);
				addIssueToContext(ctx, {
					code: ZodIssueCode.too_small,
					minimum: check.value,
					type: "number",
					inclusive: check.inclusive,
					exact: false,
					message: check.message
				});
				status.dirty();
			}
		} else if (check.kind === "max") {
			if (check.inclusive ? input.data > check.value : input.data >= check.value) {
				ctx = this._getOrReturnCtx(input, ctx);
				addIssueToContext(ctx, {
					code: ZodIssueCode.too_big,
					maximum: check.value,
					type: "number",
					inclusive: check.inclusive,
					exact: false,
					message: check.message
				});
				status.dirty();
			}
		} else if (check.kind === "multipleOf") {
			if (floatSafeRemainder(input.data, check.value) !== 0) {
				ctx = this._getOrReturnCtx(input, ctx);
				addIssueToContext(ctx, {
					code: ZodIssueCode.not_multiple_of,
					multipleOf: check.value,
					message: check.message
				});
				status.dirty();
			}
		} else if (check.kind === "finite") {
			if (!Number.isFinite(input.data)) {
				ctx = this._getOrReturnCtx(input, ctx);
				addIssueToContext(ctx, {
					code: ZodIssueCode.not_finite,
					message: check.message
				});
				status.dirty();
			}
		} else util.assertNever(check);
		return {
			status: status.value,
			value: input.data
		};
	}
	gte(value, message) {
		return this.setLimit("min", value, true, errorUtil.toString(message));
	}
	gt(value, message) {
		return this.setLimit("min", value, false, errorUtil.toString(message));
	}
	lte(value, message) {
		return this.setLimit("max", value, true, errorUtil.toString(message));
	}
	lt(value, message) {
		return this.setLimit("max", value, false, errorUtil.toString(message));
	}
	setLimit(kind, value, inclusive, message) {
		return new ZodNumber({
			...this._def,
			checks: [...this._def.checks, {
				kind,
				value,
				inclusive,
				message: errorUtil.toString(message)
			}]
		});
	}
	_addCheck(check) {
		return new ZodNumber({
			...this._def,
			checks: [...this._def.checks, check]
		});
	}
	int(message) {
		return this._addCheck({
			kind: "int",
			message: errorUtil.toString(message)
		});
	}
	positive(message) {
		return this._addCheck({
			kind: "min",
			value: 0,
			inclusive: false,
			message: errorUtil.toString(message)
		});
	}
	negative(message) {
		return this._addCheck({
			kind: "max",
			value: 0,
			inclusive: false,
			message: errorUtil.toString(message)
		});
	}
	nonpositive(message) {
		return this._addCheck({
			kind: "max",
			value: 0,
			inclusive: true,
			message: errorUtil.toString(message)
		});
	}
	nonnegative(message) {
		return this._addCheck({
			kind: "min",
			value: 0,
			inclusive: true,
			message: errorUtil.toString(message)
		});
	}
	multipleOf(value, message) {
		return this._addCheck({
			kind: "multipleOf",
			value,
			message: errorUtil.toString(message)
		});
	}
	finite(message) {
		return this._addCheck({
			kind: "finite",
			message: errorUtil.toString(message)
		});
	}
	safe(message) {
		return this._addCheck({
			kind: "min",
			inclusive: true,
			value: Number.MIN_SAFE_INTEGER,
			message: errorUtil.toString(message)
		})._addCheck({
			kind: "max",
			inclusive: true,
			value: Number.MAX_SAFE_INTEGER,
			message: errorUtil.toString(message)
		});
	}
	get minValue() {
		let min = null;
		for (const ch of this._def.checks) if (ch.kind === "min") {
			if (min === null || ch.value > min) min = ch.value;
		}
		return min;
	}
	get maxValue() {
		let max = null;
		for (const ch of this._def.checks) if (ch.kind === "max") {
			if (max === null || ch.value < max) max = ch.value;
		}
		return max;
	}
	get isInt() {
		return !!this._def.checks.find((ch) => ch.kind === "int" || ch.kind === "multipleOf" && util.isInteger(ch.value));
	}
	get isFinite() {
		let max = null;
		let min = null;
		for (const ch of this._def.checks) if (ch.kind === "finite" || ch.kind === "int" || ch.kind === "multipleOf") return true;
		else if (ch.kind === "min") {
			if (min === null || ch.value > min) min = ch.value;
		} else if (ch.kind === "max") {
			if (max === null || ch.value < max) max = ch.value;
		}
		return Number.isFinite(min) && Number.isFinite(max);
	}
};
ZodNumber.create = (params) => {
	return new ZodNumber({
		checks: [],
		typeName: ZodFirstPartyTypeKind.ZodNumber,
		coerce: params?.coerce || false,
		...processCreateParams(params)
	});
};
var ZodBigInt = class ZodBigInt extends ZodType {
	constructor() {
		super(...arguments);
		this.min = this.gte;
		this.max = this.lte;
	}
	_parse(input) {
		if (this._def.coerce) try {
			input.data = BigInt(input.data);
		} catch {
			return this._getInvalidInput(input);
		}
		if (this._getType(input) !== ZodParsedType.bigint) return this._getInvalidInput(input);
		let ctx = void 0;
		const status = new ParseStatus();
		for (const check of this._def.checks) if (check.kind === "min") {
			if (check.inclusive ? input.data < check.value : input.data <= check.value) {
				ctx = this._getOrReturnCtx(input, ctx);
				addIssueToContext(ctx, {
					code: ZodIssueCode.too_small,
					type: "bigint",
					minimum: check.value,
					inclusive: check.inclusive,
					message: check.message
				});
				status.dirty();
			}
		} else if (check.kind === "max") {
			if (check.inclusive ? input.data > check.value : input.data >= check.value) {
				ctx = this._getOrReturnCtx(input, ctx);
				addIssueToContext(ctx, {
					code: ZodIssueCode.too_big,
					type: "bigint",
					maximum: check.value,
					inclusive: check.inclusive,
					message: check.message
				});
				status.dirty();
			}
		} else if (check.kind === "multipleOf") {
			if (input.data % check.value !== BigInt(0)) {
				ctx = this._getOrReturnCtx(input, ctx);
				addIssueToContext(ctx, {
					code: ZodIssueCode.not_multiple_of,
					multipleOf: check.value,
					message: check.message
				});
				status.dirty();
			}
		} else util.assertNever(check);
		return {
			status: status.value,
			value: input.data
		};
	}
	_getInvalidInput(input) {
		const ctx = this._getOrReturnCtx(input);
		addIssueToContext(ctx, {
			code: ZodIssueCode.invalid_type,
			expected: ZodParsedType.bigint,
			received: ctx.parsedType
		});
		return INVALID;
	}
	gte(value, message) {
		return this.setLimit("min", value, true, errorUtil.toString(message));
	}
	gt(value, message) {
		return this.setLimit("min", value, false, errorUtil.toString(message));
	}
	lte(value, message) {
		return this.setLimit("max", value, true, errorUtil.toString(message));
	}
	lt(value, message) {
		return this.setLimit("max", value, false, errorUtil.toString(message));
	}
	setLimit(kind, value, inclusive, message) {
		return new ZodBigInt({
			...this._def,
			checks: [...this._def.checks, {
				kind,
				value,
				inclusive,
				message: errorUtil.toString(message)
			}]
		});
	}
	_addCheck(check) {
		return new ZodBigInt({
			...this._def,
			checks: [...this._def.checks, check]
		});
	}
	positive(message) {
		return this._addCheck({
			kind: "min",
			value: BigInt(0),
			inclusive: false,
			message: errorUtil.toString(message)
		});
	}
	negative(message) {
		return this._addCheck({
			kind: "max",
			value: BigInt(0),
			inclusive: false,
			message: errorUtil.toString(message)
		});
	}
	nonpositive(message) {
		return this._addCheck({
			kind: "max",
			value: BigInt(0),
			inclusive: true,
			message: errorUtil.toString(message)
		});
	}
	nonnegative(message) {
		return this._addCheck({
			kind: "min",
			value: BigInt(0),
			inclusive: true,
			message: errorUtil.toString(message)
		});
	}
	multipleOf(value, message) {
		return this._addCheck({
			kind: "multipleOf",
			value,
			message: errorUtil.toString(message)
		});
	}
	get minValue() {
		let min = null;
		for (const ch of this._def.checks) if (ch.kind === "min") {
			if (min === null || ch.value > min) min = ch.value;
		}
		return min;
	}
	get maxValue() {
		let max = null;
		for (const ch of this._def.checks) if (ch.kind === "max") {
			if (max === null || ch.value < max) max = ch.value;
		}
		return max;
	}
};
ZodBigInt.create = (params) => {
	return new ZodBigInt({
		checks: [],
		typeName: ZodFirstPartyTypeKind.ZodBigInt,
		coerce: params?.coerce ?? false,
		...processCreateParams(params)
	});
};
var ZodBoolean = class extends ZodType {
	_parse(input) {
		if (this._def.coerce) input.data = Boolean(input.data);
		if (this._getType(input) !== ZodParsedType.boolean) {
			const ctx = this._getOrReturnCtx(input);
			addIssueToContext(ctx, {
				code: ZodIssueCode.invalid_type,
				expected: ZodParsedType.boolean,
				received: ctx.parsedType
			});
			return INVALID;
		}
		return OK(input.data);
	}
};
ZodBoolean.create = (params) => {
	return new ZodBoolean({
		typeName: ZodFirstPartyTypeKind.ZodBoolean,
		coerce: params?.coerce || false,
		...processCreateParams(params)
	});
};
var ZodDate = class ZodDate extends ZodType {
	_parse(input) {
		if (this._def.coerce) input.data = new Date(input.data);
		if (this._getType(input) !== ZodParsedType.date) {
			const ctx = this._getOrReturnCtx(input);
			addIssueToContext(ctx, {
				code: ZodIssueCode.invalid_type,
				expected: ZodParsedType.date,
				received: ctx.parsedType
			});
			return INVALID;
		}
		if (Number.isNaN(input.data.getTime())) {
			addIssueToContext(this._getOrReturnCtx(input), { code: ZodIssueCode.invalid_date });
			return INVALID;
		}
		const status = new ParseStatus();
		let ctx = void 0;
		for (const check of this._def.checks) if (check.kind === "min") {
			if (input.data.getTime() < check.value) {
				ctx = this._getOrReturnCtx(input, ctx);
				addIssueToContext(ctx, {
					code: ZodIssueCode.too_small,
					message: check.message,
					inclusive: true,
					exact: false,
					minimum: check.value,
					type: "date"
				});
				status.dirty();
			}
		} else if (check.kind === "max") {
			if (input.data.getTime() > check.value) {
				ctx = this._getOrReturnCtx(input, ctx);
				addIssueToContext(ctx, {
					code: ZodIssueCode.too_big,
					message: check.message,
					inclusive: true,
					exact: false,
					maximum: check.value,
					type: "date"
				});
				status.dirty();
			}
		} else util.assertNever(check);
		return {
			status: status.value,
			value: new Date(input.data.getTime())
		};
	}
	_addCheck(check) {
		return new ZodDate({
			...this._def,
			checks: [...this._def.checks, check]
		});
	}
	min(minDate, message) {
		return this._addCheck({
			kind: "min",
			value: minDate.getTime(),
			message: errorUtil.toString(message)
		});
	}
	max(maxDate, message) {
		return this._addCheck({
			kind: "max",
			value: maxDate.getTime(),
			message: errorUtil.toString(message)
		});
	}
	get minDate() {
		let min = null;
		for (const ch of this._def.checks) if (ch.kind === "min") {
			if (min === null || ch.value > min) min = ch.value;
		}
		return min != null ? new Date(min) : null;
	}
	get maxDate() {
		let max = null;
		for (const ch of this._def.checks) if (ch.kind === "max") {
			if (max === null || ch.value < max) max = ch.value;
		}
		return max != null ? new Date(max) : null;
	}
};
ZodDate.create = (params) => {
	return new ZodDate({
		checks: [],
		coerce: params?.coerce || false,
		typeName: ZodFirstPartyTypeKind.ZodDate,
		...processCreateParams(params)
	});
};
var ZodSymbol = class extends ZodType {
	_parse(input) {
		if (this._getType(input) !== ZodParsedType.symbol) {
			const ctx = this._getOrReturnCtx(input);
			addIssueToContext(ctx, {
				code: ZodIssueCode.invalid_type,
				expected: ZodParsedType.symbol,
				received: ctx.parsedType
			});
			return INVALID;
		}
		return OK(input.data);
	}
};
ZodSymbol.create = (params) => {
	return new ZodSymbol({
		typeName: ZodFirstPartyTypeKind.ZodSymbol,
		...processCreateParams(params)
	});
};
var ZodUndefined = class extends ZodType {
	_parse(input) {
		if (this._getType(input) !== ZodParsedType.undefined) {
			const ctx = this._getOrReturnCtx(input);
			addIssueToContext(ctx, {
				code: ZodIssueCode.invalid_type,
				expected: ZodParsedType.undefined,
				received: ctx.parsedType
			});
			return INVALID;
		}
		return OK(input.data);
	}
};
ZodUndefined.create = (params) => {
	return new ZodUndefined({
		typeName: ZodFirstPartyTypeKind.ZodUndefined,
		...processCreateParams(params)
	});
};
var ZodNull = class extends ZodType {
	_parse(input) {
		if (this._getType(input) !== ZodParsedType.null) {
			const ctx = this._getOrReturnCtx(input);
			addIssueToContext(ctx, {
				code: ZodIssueCode.invalid_type,
				expected: ZodParsedType.null,
				received: ctx.parsedType
			});
			return INVALID;
		}
		return OK(input.data);
	}
};
ZodNull.create = (params) => {
	return new ZodNull({
		typeName: ZodFirstPartyTypeKind.ZodNull,
		...processCreateParams(params)
	});
};
var ZodAny = class extends ZodType {
	constructor() {
		super(...arguments);
		this._any = true;
	}
	_parse(input) {
		return OK(input.data);
	}
};
ZodAny.create = (params) => {
	return new ZodAny({
		typeName: ZodFirstPartyTypeKind.ZodAny,
		...processCreateParams(params)
	});
};
var ZodUnknown = class extends ZodType {
	constructor() {
		super(...arguments);
		this._unknown = true;
	}
	_parse(input) {
		return OK(input.data);
	}
};
ZodUnknown.create = (params) => {
	return new ZodUnknown({
		typeName: ZodFirstPartyTypeKind.ZodUnknown,
		...processCreateParams(params)
	});
};
var ZodNever = class extends ZodType {
	_parse(input) {
		const ctx = this._getOrReturnCtx(input);
		addIssueToContext(ctx, {
			code: ZodIssueCode.invalid_type,
			expected: ZodParsedType.never,
			received: ctx.parsedType
		});
		return INVALID;
	}
};
ZodNever.create = (params) => {
	return new ZodNever({
		typeName: ZodFirstPartyTypeKind.ZodNever,
		...processCreateParams(params)
	});
};
var ZodVoid = class extends ZodType {
	_parse(input) {
		if (this._getType(input) !== ZodParsedType.undefined) {
			const ctx = this._getOrReturnCtx(input);
			addIssueToContext(ctx, {
				code: ZodIssueCode.invalid_type,
				expected: ZodParsedType.void,
				received: ctx.parsedType
			});
			return INVALID;
		}
		return OK(input.data);
	}
};
ZodVoid.create = (params) => {
	return new ZodVoid({
		typeName: ZodFirstPartyTypeKind.ZodVoid,
		...processCreateParams(params)
	});
};
var ZodArray = class ZodArray extends ZodType {
	_parse(input) {
		const { ctx, status } = this._processInputParams(input);
		const def = this._def;
		if (ctx.parsedType !== ZodParsedType.array) {
			addIssueToContext(ctx, {
				code: ZodIssueCode.invalid_type,
				expected: ZodParsedType.array,
				received: ctx.parsedType
			});
			return INVALID;
		}
		if (def.exactLength !== null) {
			const tooBig = ctx.data.length > def.exactLength.value;
			const tooSmall = ctx.data.length < def.exactLength.value;
			if (tooBig || tooSmall) {
				addIssueToContext(ctx, {
					code: tooBig ? ZodIssueCode.too_big : ZodIssueCode.too_small,
					minimum: tooSmall ? def.exactLength.value : void 0,
					maximum: tooBig ? def.exactLength.value : void 0,
					type: "array",
					inclusive: true,
					exact: true,
					message: def.exactLength.message
				});
				status.dirty();
			}
		}
		if (def.minLength !== null) {
			if (ctx.data.length < def.minLength.value) {
				addIssueToContext(ctx, {
					code: ZodIssueCode.too_small,
					minimum: def.minLength.value,
					type: "array",
					inclusive: true,
					exact: false,
					message: def.minLength.message
				});
				status.dirty();
			}
		}
		if (def.maxLength !== null) {
			if (ctx.data.length > def.maxLength.value) {
				addIssueToContext(ctx, {
					code: ZodIssueCode.too_big,
					maximum: def.maxLength.value,
					type: "array",
					inclusive: true,
					exact: false,
					message: def.maxLength.message
				});
				status.dirty();
			}
		}
		if (ctx.common.async) return Promise.all([...ctx.data].map((item, i) => {
			return def.type._parseAsync(new ParseInputLazyPath(ctx, item, ctx.path, i));
		})).then((result) => {
			return ParseStatus.mergeArray(status, result);
		});
		const result = [...ctx.data].map((item, i) => {
			return def.type._parseSync(new ParseInputLazyPath(ctx, item, ctx.path, i));
		});
		return ParseStatus.mergeArray(status, result);
	}
	get element() {
		return this._def.type;
	}
	min(minLength, message) {
		return new ZodArray({
			...this._def,
			minLength: {
				value: minLength,
				message: errorUtil.toString(message)
			}
		});
	}
	max(maxLength, message) {
		return new ZodArray({
			...this._def,
			maxLength: {
				value: maxLength,
				message: errorUtil.toString(message)
			}
		});
	}
	length(len, message) {
		return new ZodArray({
			...this._def,
			exactLength: {
				value: len,
				message: errorUtil.toString(message)
			}
		});
	}
	nonempty(message) {
		return this.min(1, message);
	}
};
ZodArray.create = (schema, params) => {
	return new ZodArray({
		type: schema,
		minLength: null,
		maxLength: null,
		exactLength: null,
		typeName: ZodFirstPartyTypeKind.ZodArray,
		...processCreateParams(params)
	});
};
function deepPartialify(schema) {
	if (schema instanceof ZodObject) {
		const newShape = {};
		for (const key in schema.shape) {
			const fieldSchema = schema.shape[key];
			newShape[key] = ZodOptional.create(deepPartialify(fieldSchema));
		}
		return new ZodObject({
			...schema._def,
			shape: () => newShape
		});
	} else if (schema instanceof ZodArray) return new ZodArray({
		...schema._def,
		type: deepPartialify(schema.element)
	});
	else if (schema instanceof ZodOptional) return ZodOptional.create(deepPartialify(schema.unwrap()));
	else if (schema instanceof ZodNullable) return ZodNullable.create(deepPartialify(schema.unwrap()));
	else if (schema instanceof ZodTuple) return ZodTuple.create(schema.items.map((item) => deepPartialify(item)));
	else return schema;
}
var ZodObject = class ZodObject extends ZodType {
	constructor() {
		super(...arguments);
		this._cached = null;
		/**
		* @deprecated In most cases, this is no longer needed - unknown properties are now silently stripped.
		* If you want to pass through unknown properties, use `.passthrough()` instead.
		*/
		this.nonstrict = this.passthrough;
		/**
		* @deprecated Use `.extend` instead
		*  */
		this.augment = this.extend;
	}
	_getCached() {
		if (this._cached !== null) return this._cached;
		const shape = this._def.shape();
		const keys = util.objectKeys(shape);
		this._cached = {
			shape,
			keys
		};
		return this._cached;
	}
	_parse(input) {
		if (this._getType(input) !== ZodParsedType.object) {
			const ctx = this._getOrReturnCtx(input);
			addIssueToContext(ctx, {
				code: ZodIssueCode.invalid_type,
				expected: ZodParsedType.object,
				received: ctx.parsedType
			});
			return INVALID;
		}
		const { status, ctx } = this._processInputParams(input);
		const { shape, keys: shapeKeys } = this._getCached();
		const extraKeys = [];
		if (!(this._def.catchall instanceof ZodNever && this._def.unknownKeys === "strip")) {
			for (const key in ctx.data) if (!shapeKeys.includes(key)) extraKeys.push(key);
		}
		const pairs = [];
		for (const key of shapeKeys) {
			const keyValidator = shape[key];
			const value = ctx.data[key];
			pairs.push({
				key: {
					status: "valid",
					value: key
				},
				value: keyValidator._parse(new ParseInputLazyPath(ctx, value, ctx.path, key)),
				alwaysSet: key in ctx.data
			});
		}
		if (this._def.catchall instanceof ZodNever) {
			const unknownKeys = this._def.unknownKeys;
			if (unknownKeys === "passthrough") for (const key of extraKeys) pairs.push({
				key: {
					status: "valid",
					value: key
				},
				value: {
					status: "valid",
					value: ctx.data[key]
				}
			});
			else if (unknownKeys === "strict") {
				if (extraKeys.length > 0) {
					addIssueToContext(ctx, {
						code: ZodIssueCode.unrecognized_keys,
						keys: extraKeys
					});
					status.dirty();
				}
			} else if (unknownKeys === "strip") {} else throw new Error(`Internal ZodObject error: invalid unknownKeys value.`);
		} else {
			const catchall = this._def.catchall;
			for (const key of extraKeys) {
				const value = ctx.data[key];
				pairs.push({
					key: {
						status: "valid",
						value: key
					},
					value: catchall._parse(new ParseInputLazyPath(ctx, value, ctx.path, key)),
					alwaysSet: key in ctx.data
				});
			}
		}
		if (ctx.common.async) return Promise.resolve().then(async () => {
			const syncPairs = [];
			for (const pair of pairs) {
				const key = await pair.key;
				const value = await pair.value;
				syncPairs.push({
					key,
					value,
					alwaysSet: pair.alwaysSet
				});
			}
			return syncPairs;
		}).then((syncPairs) => {
			return ParseStatus.mergeObjectSync(status, syncPairs);
		});
		else return ParseStatus.mergeObjectSync(status, pairs);
	}
	get shape() {
		return this._def.shape();
	}
	strict(message) {
		errorUtil.errToObj;
		return new ZodObject({
			...this._def,
			unknownKeys: "strict",
			...message !== void 0 ? { errorMap: (issue, ctx) => {
				const defaultError = this._def.errorMap?.(issue, ctx).message ?? ctx.defaultError;
				if (issue.code === "unrecognized_keys") return { message: errorUtil.errToObj(message).message ?? defaultError };
				return { message: defaultError };
			} } : {}
		});
	}
	strip() {
		return new ZodObject({
			...this._def,
			unknownKeys: "strip"
		});
	}
	passthrough() {
		return new ZodObject({
			...this._def,
			unknownKeys: "passthrough"
		});
	}
	extend(augmentation) {
		return new ZodObject({
			...this._def,
			shape: () => ({
				...this._def.shape(),
				...augmentation
			})
		});
	}
	/**
	* Prior to zod@1.0.12 there was a bug in the
	* inferred type of merged objects. Please
	* upgrade if you are experiencing issues.
	*/
	merge(merging) {
		return new ZodObject({
			unknownKeys: merging._def.unknownKeys,
			catchall: merging._def.catchall,
			shape: () => ({
				...this._def.shape(),
				...merging._def.shape()
			}),
			typeName: ZodFirstPartyTypeKind.ZodObject
		});
	}
	setKey(key, schema) {
		return this.augment({ [key]: schema });
	}
	catchall(index) {
		return new ZodObject({
			...this._def,
			catchall: index
		});
	}
	pick(mask) {
		const shape = {};
		for (const key of util.objectKeys(mask)) if (mask[key] && this.shape[key]) shape[key] = this.shape[key];
		return new ZodObject({
			...this._def,
			shape: () => shape
		});
	}
	omit(mask) {
		const shape = {};
		for (const key of util.objectKeys(this.shape)) if (!mask[key]) shape[key] = this.shape[key];
		return new ZodObject({
			...this._def,
			shape: () => shape
		});
	}
	/**
	* @deprecated
	*/
	deepPartial() {
		return deepPartialify(this);
	}
	partial(mask) {
		const newShape = {};
		for (const key of util.objectKeys(this.shape)) {
			const fieldSchema = this.shape[key];
			if (mask && !mask[key]) newShape[key] = fieldSchema;
			else newShape[key] = fieldSchema.optional();
		}
		return new ZodObject({
			...this._def,
			shape: () => newShape
		});
	}
	required(mask) {
		const newShape = {};
		for (const key of util.objectKeys(this.shape)) if (mask && !mask[key]) newShape[key] = this.shape[key];
		else {
			let newField = this.shape[key];
			while (newField instanceof ZodOptional) newField = newField._def.innerType;
			newShape[key] = newField;
		}
		return new ZodObject({
			...this._def,
			shape: () => newShape
		});
	}
	keyof() {
		return createZodEnum(util.objectKeys(this.shape));
	}
};
ZodObject.create = (shape, params) => {
	return new ZodObject({
		shape: () => shape,
		unknownKeys: "strip",
		catchall: ZodNever.create(),
		typeName: ZodFirstPartyTypeKind.ZodObject,
		...processCreateParams(params)
	});
};
ZodObject.strictCreate = (shape, params) => {
	return new ZodObject({
		shape: () => shape,
		unknownKeys: "strict",
		catchall: ZodNever.create(),
		typeName: ZodFirstPartyTypeKind.ZodObject,
		...processCreateParams(params)
	});
};
ZodObject.lazycreate = (shape, params) => {
	return new ZodObject({
		shape,
		unknownKeys: "strip",
		catchall: ZodNever.create(),
		typeName: ZodFirstPartyTypeKind.ZodObject,
		...processCreateParams(params)
	});
};
var ZodUnion = class extends ZodType {
	_parse(input) {
		const { ctx } = this._processInputParams(input);
		const options = this._def.options;
		function handleResults(results) {
			for (const result of results) if (result.result.status === "valid") return result.result;
			for (const result of results) if (result.result.status === "dirty") {
				ctx.common.issues.push(...result.ctx.common.issues);
				return result.result;
			}
			const unionErrors = results.map((result) => new ZodError(result.ctx.common.issues));
			addIssueToContext(ctx, {
				code: ZodIssueCode.invalid_union,
				unionErrors
			});
			return INVALID;
		}
		if (ctx.common.async) return Promise.all(options.map(async (option) => {
			const childCtx = {
				...ctx,
				common: {
					...ctx.common,
					issues: []
				},
				parent: null
			};
			return {
				result: await option._parseAsync({
					data: ctx.data,
					path: ctx.path,
					parent: childCtx
				}),
				ctx: childCtx
			};
		})).then(handleResults);
		else {
			let dirty = void 0;
			const issues = [];
			for (const option of options) {
				const childCtx = {
					...ctx,
					common: {
						...ctx.common,
						issues: []
					},
					parent: null
				};
				const result = option._parseSync({
					data: ctx.data,
					path: ctx.path,
					parent: childCtx
				});
				if (result.status === "valid") return result;
				else if (result.status === "dirty" && !dirty) dirty = {
					result,
					ctx: childCtx
				};
				if (childCtx.common.issues.length) issues.push(childCtx.common.issues);
			}
			if (dirty) {
				ctx.common.issues.push(...dirty.ctx.common.issues);
				return dirty.result;
			}
			const unionErrors = issues.map((issues) => new ZodError(issues));
			addIssueToContext(ctx, {
				code: ZodIssueCode.invalid_union,
				unionErrors
			});
			return INVALID;
		}
	}
	get options() {
		return this._def.options;
	}
};
ZodUnion.create = (types, params) => {
	return new ZodUnion({
		options: types,
		typeName: ZodFirstPartyTypeKind.ZodUnion,
		...processCreateParams(params)
	});
};
const getDiscriminator = (type) => {
	if (type instanceof ZodLazy) return getDiscriminator(type.schema);
	else if (type instanceof ZodEffects) return getDiscriminator(type.innerType());
	else if (type instanceof ZodLiteral) return [type.value];
	else if (type instanceof ZodEnum) return type.options;
	else if (type instanceof ZodNativeEnum) return util.objectValues(type.enum);
	else if (type instanceof ZodDefault) return getDiscriminator(type._def.innerType);
	else if (type instanceof ZodUndefined) return [void 0];
	else if (type instanceof ZodNull) return [null];
	else if (type instanceof ZodOptional) return [void 0, ...getDiscriminator(type.unwrap())];
	else if (type instanceof ZodNullable) return [null, ...getDiscriminator(type.unwrap())];
	else if (type instanceof ZodBranded) return getDiscriminator(type.unwrap());
	else if (type instanceof ZodReadonly) return getDiscriminator(type.unwrap());
	else if (type instanceof ZodCatch) return getDiscriminator(type._def.innerType);
	else return [];
};
var ZodDiscriminatedUnion = class ZodDiscriminatedUnion extends ZodType {
	_parse(input) {
		const { ctx } = this._processInputParams(input);
		if (ctx.parsedType !== ZodParsedType.object) {
			addIssueToContext(ctx, {
				code: ZodIssueCode.invalid_type,
				expected: ZodParsedType.object,
				received: ctx.parsedType
			});
			return INVALID;
		}
		const discriminator = this.discriminator;
		const discriminatorValue = ctx.data[discriminator];
		const option = this.optionsMap.get(discriminatorValue);
		if (!option) {
			addIssueToContext(ctx, {
				code: ZodIssueCode.invalid_union_discriminator,
				options: Array.from(this.optionsMap.keys()),
				path: [discriminator]
			});
			return INVALID;
		}
		if (ctx.common.async) return option._parseAsync({
			data: ctx.data,
			path: ctx.path,
			parent: ctx
		});
		else return option._parseSync({
			data: ctx.data,
			path: ctx.path,
			parent: ctx
		});
	}
	get discriminator() {
		return this._def.discriminator;
	}
	get options() {
		return this._def.options;
	}
	get optionsMap() {
		return this._def.optionsMap;
	}
	/**
	* The constructor of the discriminated union schema. Its behaviour is very similar to that of the normal z.union() constructor.
	* However, it only allows a union of objects, all of which need to share a discriminator property. This property must
	* have a different value for each object in the union.
	* @param discriminator the name of the discriminator property
	* @param types an array of object schemas
	* @param params
	*/
	static create(discriminator, options, params) {
		const optionsMap = /* @__PURE__ */ new Map();
		for (const type of options) {
			const discriminatorValues = getDiscriminator(type.shape[discriminator]);
			if (!discriminatorValues.length) throw new Error(`A discriminator value for key \`${discriminator}\` could not be extracted from all schema options`);
			for (const value of discriminatorValues) {
				if (optionsMap.has(value)) throw new Error(`Discriminator property ${String(discriminator)} has duplicate value ${String(value)}`);
				optionsMap.set(value, type);
			}
		}
		return new ZodDiscriminatedUnion({
			typeName: ZodFirstPartyTypeKind.ZodDiscriminatedUnion,
			discriminator,
			options,
			optionsMap,
			...processCreateParams(params)
		});
	}
};
function mergeValues(a, b) {
	const aType = getParsedType(a);
	const bType = getParsedType(b);
	if (a === b) return {
		valid: true,
		data: a
	};
	else if (aType === ZodParsedType.object && bType === ZodParsedType.object) {
		const bKeys = util.objectKeys(b);
		const sharedKeys = util.objectKeys(a).filter((key) => bKeys.indexOf(key) !== -1);
		const newObj = {
			...a,
			...b
		};
		for (const key of sharedKeys) {
			const sharedValue = mergeValues(a[key], b[key]);
			if (!sharedValue.valid) return { valid: false };
			newObj[key] = sharedValue.data;
		}
		return {
			valid: true,
			data: newObj
		};
	} else if (aType === ZodParsedType.array && bType === ZodParsedType.array) {
		if (a.length !== b.length) return { valid: false };
		const newArray = [];
		for (let index = 0; index < a.length; index++) {
			const sharedValue = mergeValues(a[index], b[index]);
			if (!sharedValue.valid) return { valid: false };
			newArray.push(sharedValue.data);
		}
		return {
			valid: true,
			data: newArray
		};
	} else if (aType === ZodParsedType.date && bType === ZodParsedType.date && +a === +b) return {
		valid: true,
		data: a
	};
	else return { valid: false };
}
var ZodIntersection = class extends ZodType {
	_parse(input) {
		const { status, ctx } = this._processInputParams(input);
		const handleParsed = (parsedLeft, parsedRight) => {
			if (isAborted(parsedLeft) || isAborted(parsedRight)) return INVALID;
			const merged = mergeValues(parsedLeft.value, parsedRight.value);
			if (!merged.valid) {
				addIssueToContext(ctx, { code: ZodIssueCode.invalid_intersection_types });
				return INVALID;
			}
			if (isDirty(parsedLeft) || isDirty(parsedRight)) status.dirty();
			return {
				status: status.value,
				value: merged.data
			};
		};
		if (ctx.common.async) return Promise.all([this._def.left._parseAsync({
			data: ctx.data,
			path: ctx.path,
			parent: ctx
		}), this._def.right._parseAsync({
			data: ctx.data,
			path: ctx.path,
			parent: ctx
		})]).then(([left, right]) => handleParsed(left, right));
		else return handleParsed(this._def.left._parseSync({
			data: ctx.data,
			path: ctx.path,
			parent: ctx
		}), this._def.right._parseSync({
			data: ctx.data,
			path: ctx.path,
			parent: ctx
		}));
	}
};
ZodIntersection.create = (left, right, params) => {
	return new ZodIntersection({
		left,
		right,
		typeName: ZodFirstPartyTypeKind.ZodIntersection,
		...processCreateParams(params)
	});
};
var ZodTuple = class ZodTuple extends ZodType {
	_parse(input) {
		const { status, ctx } = this._processInputParams(input);
		if (ctx.parsedType !== ZodParsedType.array) {
			addIssueToContext(ctx, {
				code: ZodIssueCode.invalid_type,
				expected: ZodParsedType.array,
				received: ctx.parsedType
			});
			return INVALID;
		}
		if (ctx.data.length < this._def.items.length) {
			addIssueToContext(ctx, {
				code: ZodIssueCode.too_small,
				minimum: this._def.items.length,
				inclusive: true,
				exact: false,
				type: "array"
			});
			return INVALID;
		}
		if (!this._def.rest && ctx.data.length > this._def.items.length) {
			addIssueToContext(ctx, {
				code: ZodIssueCode.too_big,
				maximum: this._def.items.length,
				inclusive: true,
				exact: false,
				type: "array"
			});
			status.dirty();
		}
		const items = [...ctx.data].map((item, itemIndex) => {
			const schema = this._def.items[itemIndex] || this._def.rest;
			if (!schema) return null;
			return schema._parse(new ParseInputLazyPath(ctx, item, ctx.path, itemIndex));
		}).filter((x) => !!x);
		if (ctx.common.async) return Promise.all(items).then((results) => {
			return ParseStatus.mergeArray(status, results);
		});
		else return ParseStatus.mergeArray(status, items);
	}
	get items() {
		return this._def.items;
	}
	rest(rest) {
		return new ZodTuple({
			...this._def,
			rest
		});
	}
};
ZodTuple.create = (schemas, params) => {
	if (!Array.isArray(schemas)) throw new Error("You must pass an array of schemas to z.tuple([ ... ])");
	return new ZodTuple({
		items: schemas,
		typeName: ZodFirstPartyTypeKind.ZodTuple,
		rest: null,
		...processCreateParams(params)
	});
};
var ZodRecord = class ZodRecord extends ZodType {
	get keySchema() {
		return this._def.keyType;
	}
	get valueSchema() {
		return this._def.valueType;
	}
	_parse(input) {
		const { status, ctx } = this._processInputParams(input);
		if (ctx.parsedType !== ZodParsedType.object) {
			addIssueToContext(ctx, {
				code: ZodIssueCode.invalid_type,
				expected: ZodParsedType.object,
				received: ctx.parsedType
			});
			return INVALID;
		}
		const pairs = [];
		const keyType = this._def.keyType;
		const valueType = this._def.valueType;
		for (const key in ctx.data) pairs.push({
			key: keyType._parse(new ParseInputLazyPath(ctx, key, ctx.path, key)),
			value: valueType._parse(new ParseInputLazyPath(ctx, ctx.data[key], ctx.path, key)),
			alwaysSet: key in ctx.data
		});
		if (ctx.common.async) return ParseStatus.mergeObjectAsync(status, pairs);
		else return ParseStatus.mergeObjectSync(status, pairs);
	}
	get element() {
		return this._def.valueType;
	}
	static create(first, second, third) {
		if (second instanceof ZodType) return new ZodRecord({
			keyType: first,
			valueType: second,
			typeName: ZodFirstPartyTypeKind.ZodRecord,
			...processCreateParams(third)
		});
		return new ZodRecord({
			keyType: ZodString.create(),
			valueType: first,
			typeName: ZodFirstPartyTypeKind.ZodRecord,
			...processCreateParams(second)
		});
	}
};
var ZodMap = class extends ZodType {
	get keySchema() {
		return this._def.keyType;
	}
	get valueSchema() {
		return this._def.valueType;
	}
	_parse(input) {
		const { status, ctx } = this._processInputParams(input);
		if (ctx.parsedType !== ZodParsedType.map) {
			addIssueToContext(ctx, {
				code: ZodIssueCode.invalid_type,
				expected: ZodParsedType.map,
				received: ctx.parsedType
			});
			return INVALID;
		}
		const keyType = this._def.keyType;
		const valueType = this._def.valueType;
		const pairs = [...ctx.data.entries()].map(([key, value], index) => {
			return {
				key: keyType._parse(new ParseInputLazyPath(ctx, key, ctx.path, [index, "key"])),
				value: valueType._parse(new ParseInputLazyPath(ctx, value, ctx.path, [index, "value"]))
			};
		});
		if (ctx.common.async) {
			const finalMap = /* @__PURE__ */ new Map();
			return Promise.resolve().then(async () => {
				for (const pair of pairs) {
					const key = await pair.key;
					const value = await pair.value;
					if (key.status === "aborted" || value.status === "aborted") return INVALID;
					if (key.status === "dirty" || value.status === "dirty") status.dirty();
					finalMap.set(key.value, value.value);
				}
				return {
					status: status.value,
					value: finalMap
				};
			});
		} else {
			const finalMap = /* @__PURE__ */ new Map();
			for (const pair of pairs) {
				const key = pair.key;
				const value = pair.value;
				if (key.status === "aborted" || value.status === "aborted") return INVALID;
				if (key.status === "dirty" || value.status === "dirty") status.dirty();
				finalMap.set(key.value, value.value);
			}
			return {
				status: status.value,
				value: finalMap
			};
		}
	}
};
ZodMap.create = (keyType, valueType, params) => {
	return new ZodMap({
		valueType,
		keyType,
		typeName: ZodFirstPartyTypeKind.ZodMap,
		...processCreateParams(params)
	});
};
var ZodSet = class ZodSet extends ZodType {
	_parse(input) {
		const { status, ctx } = this._processInputParams(input);
		if (ctx.parsedType !== ZodParsedType.set) {
			addIssueToContext(ctx, {
				code: ZodIssueCode.invalid_type,
				expected: ZodParsedType.set,
				received: ctx.parsedType
			});
			return INVALID;
		}
		const def = this._def;
		if (def.minSize !== null) {
			if (ctx.data.size < def.minSize.value) {
				addIssueToContext(ctx, {
					code: ZodIssueCode.too_small,
					minimum: def.minSize.value,
					type: "set",
					inclusive: true,
					exact: false,
					message: def.minSize.message
				});
				status.dirty();
			}
		}
		if (def.maxSize !== null) {
			if (ctx.data.size > def.maxSize.value) {
				addIssueToContext(ctx, {
					code: ZodIssueCode.too_big,
					maximum: def.maxSize.value,
					type: "set",
					inclusive: true,
					exact: false,
					message: def.maxSize.message
				});
				status.dirty();
			}
		}
		const valueType = this._def.valueType;
		function finalizeSet(elements) {
			const parsedSet = /* @__PURE__ */ new Set();
			for (const element of elements) {
				if (element.status === "aborted") return INVALID;
				if (element.status === "dirty") status.dirty();
				parsedSet.add(element.value);
			}
			return {
				status: status.value,
				value: parsedSet
			};
		}
		const elements = [...ctx.data.values()].map((item, i) => valueType._parse(new ParseInputLazyPath(ctx, item, ctx.path, i)));
		if (ctx.common.async) return Promise.all(elements).then((elements) => finalizeSet(elements));
		else return finalizeSet(elements);
	}
	min(minSize, message) {
		return new ZodSet({
			...this._def,
			minSize: {
				value: minSize,
				message: errorUtil.toString(message)
			}
		});
	}
	max(maxSize, message) {
		return new ZodSet({
			...this._def,
			maxSize: {
				value: maxSize,
				message: errorUtil.toString(message)
			}
		});
	}
	size(size, message) {
		return this.min(size, message).max(size, message);
	}
	nonempty(message) {
		return this.min(1, message);
	}
};
ZodSet.create = (valueType, params) => {
	return new ZodSet({
		valueType,
		minSize: null,
		maxSize: null,
		typeName: ZodFirstPartyTypeKind.ZodSet,
		...processCreateParams(params)
	});
};
var ZodFunction = class ZodFunction extends ZodType {
	constructor() {
		super(...arguments);
		this.validate = this.implement;
	}
	_parse(input) {
		const { ctx } = this._processInputParams(input);
		if (ctx.parsedType !== ZodParsedType.function) {
			addIssueToContext(ctx, {
				code: ZodIssueCode.invalid_type,
				expected: ZodParsedType.function,
				received: ctx.parsedType
			});
			return INVALID;
		}
		function makeArgsIssue(args, error) {
			return makeIssue({
				data: args,
				path: ctx.path,
				errorMaps: [
					ctx.common.contextualErrorMap,
					ctx.schemaErrorMap,
					getErrorMap(),
					errorMap
				].filter((x) => !!x),
				issueData: {
					code: ZodIssueCode.invalid_arguments,
					argumentsError: error
				}
			});
		}
		function makeReturnsIssue(returns, error) {
			return makeIssue({
				data: returns,
				path: ctx.path,
				errorMaps: [
					ctx.common.contextualErrorMap,
					ctx.schemaErrorMap,
					getErrorMap(),
					errorMap
				].filter((x) => !!x),
				issueData: {
					code: ZodIssueCode.invalid_return_type,
					returnTypeError: error
				}
			});
		}
		const params = { errorMap: ctx.common.contextualErrorMap };
		const fn = ctx.data;
		if (this._def.returns instanceof ZodPromise) {
			const me = this;
			return OK(async function(...args) {
				const error = new ZodError([]);
				const parsedArgs = await me._def.args.parseAsync(args, params).catch((e) => {
					error.addIssue(makeArgsIssue(args, e));
					throw error;
				});
				const result = await Reflect.apply(fn, this, parsedArgs);
				return await me._def.returns._def.type.parseAsync(result, params).catch((e) => {
					error.addIssue(makeReturnsIssue(result, e));
					throw error;
				});
			});
		} else {
			const me = this;
			return OK(function(...args) {
				const parsedArgs = me._def.args.safeParse(args, params);
				if (!parsedArgs.success) throw new ZodError([makeArgsIssue(args, parsedArgs.error)]);
				const result = Reflect.apply(fn, this, parsedArgs.data);
				const parsedReturns = me._def.returns.safeParse(result, params);
				if (!parsedReturns.success) throw new ZodError([makeReturnsIssue(result, parsedReturns.error)]);
				return parsedReturns.data;
			});
		}
	}
	parameters() {
		return this._def.args;
	}
	returnType() {
		return this._def.returns;
	}
	args(...items) {
		return new ZodFunction({
			...this._def,
			args: ZodTuple.create(items).rest(ZodUnknown.create())
		});
	}
	returns(returnType) {
		return new ZodFunction({
			...this._def,
			returns: returnType
		});
	}
	implement(func) {
		return this.parse(func);
	}
	strictImplement(func) {
		return this.parse(func);
	}
	static create(args, returns, params) {
		return new ZodFunction({
			args: args ? args : ZodTuple.create([]).rest(ZodUnknown.create()),
			returns: returns || ZodUnknown.create(),
			typeName: ZodFirstPartyTypeKind.ZodFunction,
			...processCreateParams(params)
		});
	}
};
var ZodLazy = class extends ZodType {
	get schema() {
		return this._def.getter();
	}
	_parse(input) {
		const { ctx } = this._processInputParams(input);
		return this._def.getter()._parse({
			data: ctx.data,
			path: ctx.path,
			parent: ctx
		});
	}
};
ZodLazy.create = (getter, params) => {
	return new ZodLazy({
		getter,
		typeName: ZodFirstPartyTypeKind.ZodLazy,
		...processCreateParams(params)
	});
};
var ZodLiteral = class extends ZodType {
	_parse(input) {
		if (input.data !== this._def.value) {
			const ctx = this._getOrReturnCtx(input);
			addIssueToContext(ctx, {
				received: ctx.data,
				code: ZodIssueCode.invalid_literal,
				expected: this._def.value
			});
			return INVALID;
		}
		return {
			status: "valid",
			value: input.data
		};
	}
	get value() {
		return this._def.value;
	}
};
ZodLiteral.create = (value, params) => {
	return new ZodLiteral({
		value,
		typeName: ZodFirstPartyTypeKind.ZodLiteral,
		...processCreateParams(params)
	});
};
function createZodEnum(values, params) {
	return new ZodEnum({
		values,
		typeName: ZodFirstPartyTypeKind.ZodEnum,
		...processCreateParams(params)
	});
}
var ZodEnum = class ZodEnum extends ZodType {
	_parse(input) {
		if (typeof input.data !== "string") {
			const ctx = this._getOrReturnCtx(input);
			const expectedValues = this._def.values;
			addIssueToContext(ctx, {
				expected: util.joinValues(expectedValues),
				received: ctx.parsedType,
				code: ZodIssueCode.invalid_type
			});
			return INVALID;
		}
		if (!this._cache) this._cache = new Set(this._def.values);
		if (!this._cache.has(input.data)) {
			const ctx = this._getOrReturnCtx(input);
			const expectedValues = this._def.values;
			addIssueToContext(ctx, {
				received: ctx.data,
				code: ZodIssueCode.invalid_enum_value,
				options: expectedValues
			});
			return INVALID;
		}
		return OK(input.data);
	}
	get options() {
		return this._def.values;
	}
	get enum() {
		const enumValues = {};
		for (const val of this._def.values) enumValues[val] = val;
		return enumValues;
	}
	get Values() {
		const enumValues = {};
		for (const val of this._def.values) enumValues[val] = val;
		return enumValues;
	}
	get Enum() {
		const enumValues = {};
		for (const val of this._def.values) enumValues[val] = val;
		return enumValues;
	}
	extract(values, newDef = this._def) {
		return ZodEnum.create(values, {
			...this._def,
			...newDef
		});
	}
	exclude(values, newDef = this._def) {
		return ZodEnum.create(this.options.filter((opt) => !values.includes(opt)), {
			...this._def,
			...newDef
		});
	}
};
ZodEnum.create = createZodEnum;
var ZodNativeEnum = class extends ZodType {
	_parse(input) {
		const nativeEnumValues = util.getValidEnumValues(this._def.values);
		const ctx = this._getOrReturnCtx(input);
		if (ctx.parsedType !== ZodParsedType.string && ctx.parsedType !== ZodParsedType.number) {
			const expectedValues = util.objectValues(nativeEnumValues);
			addIssueToContext(ctx, {
				expected: util.joinValues(expectedValues),
				received: ctx.parsedType,
				code: ZodIssueCode.invalid_type
			});
			return INVALID;
		}
		if (!this._cache) this._cache = new Set(util.getValidEnumValues(this._def.values));
		if (!this._cache.has(input.data)) {
			const expectedValues = util.objectValues(nativeEnumValues);
			addIssueToContext(ctx, {
				received: ctx.data,
				code: ZodIssueCode.invalid_enum_value,
				options: expectedValues
			});
			return INVALID;
		}
		return OK(input.data);
	}
	get enum() {
		return this._def.values;
	}
};
ZodNativeEnum.create = (values, params) => {
	return new ZodNativeEnum({
		values,
		typeName: ZodFirstPartyTypeKind.ZodNativeEnum,
		...processCreateParams(params)
	});
};
var ZodPromise = class extends ZodType {
	unwrap() {
		return this._def.type;
	}
	_parse(input) {
		const { ctx } = this._processInputParams(input);
		if (ctx.parsedType !== ZodParsedType.promise && ctx.common.async === false) {
			addIssueToContext(ctx, {
				code: ZodIssueCode.invalid_type,
				expected: ZodParsedType.promise,
				received: ctx.parsedType
			});
			return INVALID;
		}
		const promisified = ctx.parsedType === ZodParsedType.promise ? ctx.data : Promise.resolve(ctx.data);
		return OK(promisified.then((data) => {
			return this._def.type.parseAsync(data, {
				path: ctx.path,
				errorMap: ctx.common.contextualErrorMap
			});
		}));
	}
};
ZodPromise.create = (schema, params) => {
	return new ZodPromise({
		type: schema,
		typeName: ZodFirstPartyTypeKind.ZodPromise,
		...processCreateParams(params)
	});
};
var ZodEffects = class extends ZodType {
	innerType() {
		return this._def.schema;
	}
	sourceType() {
		return this._def.schema._def.typeName === ZodFirstPartyTypeKind.ZodEffects ? this._def.schema.sourceType() : this._def.schema;
	}
	_parse(input) {
		const { status, ctx } = this._processInputParams(input);
		const effect = this._def.effect || null;
		const checkCtx = {
			addIssue: (arg) => {
				addIssueToContext(ctx, arg);
				if (arg.fatal) status.abort();
				else status.dirty();
			},
			get path() {
				return ctx.path;
			}
		};
		checkCtx.addIssue = checkCtx.addIssue.bind(checkCtx);
		if (effect.type === "preprocess") {
			const processed = effect.transform(ctx.data, checkCtx);
			if (ctx.common.async) return Promise.resolve(processed).then(async (processed) => {
				if (status.value === "aborted") return INVALID;
				const result = await this._def.schema._parseAsync({
					data: processed,
					path: ctx.path,
					parent: ctx
				});
				if (result.status === "aborted") return INVALID;
				if (result.status === "dirty") return DIRTY(result.value);
				if (status.value === "dirty") return DIRTY(result.value);
				return result;
			});
			else {
				if (status.value === "aborted") return INVALID;
				const result = this._def.schema._parseSync({
					data: processed,
					path: ctx.path,
					parent: ctx
				});
				if (result.status === "aborted") return INVALID;
				if (result.status === "dirty") return DIRTY(result.value);
				if (status.value === "dirty") return DIRTY(result.value);
				return result;
			}
		}
		if (effect.type === "refinement") {
			const executeRefinement = (acc) => {
				const result = effect.refinement(acc, checkCtx);
				if (ctx.common.async) return Promise.resolve(result);
				if (result instanceof Promise) throw new Error("Async refinement encountered during synchronous parse operation. Use .parseAsync instead.");
				return acc;
			};
			if (ctx.common.async === false) {
				const inner = this._def.schema._parseSync({
					data: ctx.data,
					path: ctx.path,
					parent: ctx
				});
				if (inner.status === "aborted") return INVALID;
				if (inner.status === "dirty") status.dirty();
				executeRefinement(inner.value);
				return {
					status: status.value,
					value: inner.value
				};
			} else return this._def.schema._parseAsync({
				data: ctx.data,
				path: ctx.path,
				parent: ctx
			}).then((inner) => {
				if (inner.status === "aborted") return INVALID;
				if (inner.status === "dirty") status.dirty();
				return executeRefinement(inner.value).then(() => {
					return {
						status: status.value,
						value: inner.value
					};
				});
			});
		}
		if (effect.type === "transform") {
			if (ctx.common.async === false) {
				const base = this._def.schema._parseSync({
					data: ctx.data,
					path: ctx.path,
					parent: ctx
				});
				if (!isValid(base)) return INVALID;
				const result = effect.transform(base.value, checkCtx);
				if (result instanceof Promise) throw new Error(`Asynchronous transform encountered during synchronous parse operation. Use .parseAsync instead.`);
				return {
					status: status.value,
					value: result
				};
			} else return this._def.schema._parseAsync({
				data: ctx.data,
				path: ctx.path,
				parent: ctx
			}).then((base) => {
				if (!isValid(base)) return INVALID;
				return Promise.resolve(effect.transform(base.value, checkCtx)).then((result) => ({
					status: status.value,
					value: result
				}));
			});
		}
		util.assertNever(effect);
	}
};
ZodEffects.create = (schema, effect, params) => {
	return new ZodEffects({
		schema,
		typeName: ZodFirstPartyTypeKind.ZodEffects,
		effect,
		...processCreateParams(params)
	});
};
ZodEffects.createWithPreprocess = (preprocess, schema, params) => {
	return new ZodEffects({
		schema,
		effect: {
			type: "preprocess",
			transform: preprocess
		},
		typeName: ZodFirstPartyTypeKind.ZodEffects,
		...processCreateParams(params)
	});
};
var ZodOptional = class extends ZodType {
	_parse(input) {
		if (this._getType(input) === ZodParsedType.undefined) return OK(void 0);
		return this._def.innerType._parse(input);
	}
	unwrap() {
		return this._def.innerType;
	}
};
ZodOptional.create = (type, params) => {
	return new ZodOptional({
		innerType: type,
		typeName: ZodFirstPartyTypeKind.ZodOptional,
		...processCreateParams(params)
	});
};
var ZodNullable = class extends ZodType {
	_parse(input) {
		if (this._getType(input) === ZodParsedType.null) return OK(null);
		return this._def.innerType._parse(input);
	}
	unwrap() {
		return this._def.innerType;
	}
};
ZodNullable.create = (type, params) => {
	return new ZodNullable({
		innerType: type,
		typeName: ZodFirstPartyTypeKind.ZodNullable,
		...processCreateParams(params)
	});
};
var ZodDefault = class extends ZodType {
	_parse(input) {
		const { ctx } = this._processInputParams(input);
		let data = ctx.data;
		if (ctx.parsedType === ZodParsedType.undefined) data = this._def.defaultValue();
		return this._def.innerType._parse({
			data,
			path: ctx.path,
			parent: ctx
		});
	}
	removeDefault() {
		return this._def.innerType;
	}
};
ZodDefault.create = (type, params) => {
	return new ZodDefault({
		innerType: type,
		typeName: ZodFirstPartyTypeKind.ZodDefault,
		defaultValue: typeof params.default === "function" ? params.default : () => params.default,
		...processCreateParams(params)
	});
};
var ZodCatch = class extends ZodType {
	_parse(input) {
		const { ctx } = this._processInputParams(input);
		const newCtx = {
			...ctx,
			common: {
				...ctx.common,
				issues: []
			}
		};
		const result = this._def.innerType._parse({
			data: newCtx.data,
			path: newCtx.path,
			parent: { ...newCtx }
		});
		if (isAsync(result)) return result.then((result) => {
			return {
				status: "valid",
				value: result.status === "valid" ? result.value : this._def.catchValue({
					get error() {
						return new ZodError(newCtx.common.issues);
					},
					input: newCtx.data
				})
			};
		});
		else return {
			status: "valid",
			value: result.status === "valid" ? result.value : this._def.catchValue({
				get error() {
					return new ZodError(newCtx.common.issues);
				},
				input: newCtx.data
			})
		};
	}
	removeCatch() {
		return this._def.innerType;
	}
};
ZodCatch.create = (type, params) => {
	return new ZodCatch({
		innerType: type,
		typeName: ZodFirstPartyTypeKind.ZodCatch,
		catchValue: typeof params.catch === "function" ? params.catch : () => params.catch,
		...processCreateParams(params)
	});
};
var ZodNaN = class extends ZodType {
	_parse(input) {
		if (this._getType(input) !== ZodParsedType.nan) {
			const ctx = this._getOrReturnCtx(input);
			addIssueToContext(ctx, {
				code: ZodIssueCode.invalid_type,
				expected: ZodParsedType.nan,
				received: ctx.parsedType
			});
			return INVALID;
		}
		return {
			status: "valid",
			value: input.data
		};
	}
};
ZodNaN.create = (params) => {
	return new ZodNaN({
		typeName: ZodFirstPartyTypeKind.ZodNaN,
		...processCreateParams(params)
	});
};
var ZodBranded = class extends ZodType {
	_parse(input) {
		const { ctx } = this._processInputParams(input);
		const data = ctx.data;
		return this._def.type._parse({
			data,
			path: ctx.path,
			parent: ctx
		});
	}
	unwrap() {
		return this._def.type;
	}
};
var ZodPipeline = class ZodPipeline extends ZodType {
	_parse(input) {
		const { status, ctx } = this._processInputParams(input);
		if (ctx.common.async) {
			const handleAsync = async () => {
				const inResult = await this._def.in._parseAsync({
					data: ctx.data,
					path: ctx.path,
					parent: ctx
				});
				if (inResult.status === "aborted") return INVALID;
				if (inResult.status === "dirty") {
					status.dirty();
					return DIRTY(inResult.value);
				} else return this._def.out._parseAsync({
					data: inResult.value,
					path: ctx.path,
					parent: ctx
				});
			};
			return handleAsync();
		} else {
			const inResult = this._def.in._parseSync({
				data: ctx.data,
				path: ctx.path,
				parent: ctx
			});
			if (inResult.status === "aborted") return INVALID;
			if (inResult.status === "dirty") {
				status.dirty();
				return {
					status: "dirty",
					value: inResult.value
				};
			} else return this._def.out._parseSync({
				data: inResult.value,
				path: ctx.path,
				parent: ctx
			});
		}
	}
	static create(a, b) {
		return new ZodPipeline({
			in: a,
			out: b,
			typeName: ZodFirstPartyTypeKind.ZodPipeline
		});
	}
};
var ZodReadonly = class extends ZodType {
	_parse(input) {
		const result = this._def.innerType._parse(input);
		const freeze = (data) => {
			if (isValid(data)) data.value = Object.freeze(data.value);
			return data;
		};
		return isAsync(result) ? result.then((data) => freeze(data)) : freeze(result);
	}
	unwrap() {
		return this._def.innerType;
	}
};
ZodReadonly.create = (type, params) => {
	return new ZodReadonly({
		innerType: type,
		typeName: ZodFirstPartyTypeKind.ZodReadonly,
		...processCreateParams(params)
	});
};
ZodObject.lazycreate;
var ZodFirstPartyTypeKind;
(function(ZodFirstPartyTypeKind) {
	ZodFirstPartyTypeKind["ZodString"] = "ZodString";
	ZodFirstPartyTypeKind["ZodNumber"] = "ZodNumber";
	ZodFirstPartyTypeKind["ZodNaN"] = "ZodNaN";
	ZodFirstPartyTypeKind["ZodBigInt"] = "ZodBigInt";
	ZodFirstPartyTypeKind["ZodBoolean"] = "ZodBoolean";
	ZodFirstPartyTypeKind["ZodDate"] = "ZodDate";
	ZodFirstPartyTypeKind["ZodSymbol"] = "ZodSymbol";
	ZodFirstPartyTypeKind["ZodUndefined"] = "ZodUndefined";
	ZodFirstPartyTypeKind["ZodNull"] = "ZodNull";
	ZodFirstPartyTypeKind["ZodAny"] = "ZodAny";
	ZodFirstPartyTypeKind["ZodUnknown"] = "ZodUnknown";
	ZodFirstPartyTypeKind["ZodNever"] = "ZodNever";
	ZodFirstPartyTypeKind["ZodVoid"] = "ZodVoid";
	ZodFirstPartyTypeKind["ZodArray"] = "ZodArray";
	ZodFirstPartyTypeKind["ZodObject"] = "ZodObject";
	ZodFirstPartyTypeKind["ZodUnion"] = "ZodUnion";
	ZodFirstPartyTypeKind["ZodDiscriminatedUnion"] = "ZodDiscriminatedUnion";
	ZodFirstPartyTypeKind["ZodIntersection"] = "ZodIntersection";
	ZodFirstPartyTypeKind["ZodTuple"] = "ZodTuple";
	ZodFirstPartyTypeKind["ZodRecord"] = "ZodRecord";
	ZodFirstPartyTypeKind["ZodMap"] = "ZodMap";
	ZodFirstPartyTypeKind["ZodSet"] = "ZodSet";
	ZodFirstPartyTypeKind["ZodFunction"] = "ZodFunction";
	ZodFirstPartyTypeKind["ZodLazy"] = "ZodLazy";
	ZodFirstPartyTypeKind["ZodLiteral"] = "ZodLiteral";
	ZodFirstPartyTypeKind["ZodEnum"] = "ZodEnum";
	ZodFirstPartyTypeKind["ZodEffects"] = "ZodEffects";
	ZodFirstPartyTypeKind["ZodNativeEnum"] = "ZodNativeEnum";
	ZodFirstPartyTypeKind["ZodOptional"] = "ZodOptional";
	ZodFirstPartyTypeKind["ZodNullable"] = "ZodNullable";
	ZodFirstPartyTypeKind["ZodDefault"] = "ZodDefault";
	ZodFirstPartyTypeKind["ZodCatch"] = "ZodCatch";
	ZodFirstPartyTypeKind["ZodPromise"] = "ZodPromise";
	ZodFirstPartyTypeKind["ZodBranded"] = "ZodBranded";
	ZodFirstPartyTypeKind["ZodPipeline"] = "ZodPipeline";
	ZodFirstPartyTypeKind["ZodReadonly"] = "ZodReadonly";
})(ZodFirstPartyTypeKind || (ZodFirstPartyTypeKind = {}));
const stringType = ZodString.create;
const numberType = ZodNumber.create;
ZodNaN.create;
ZodBigInt.create;
ZodBoolean.create;
ZodDate.create;
ZodSymbol.create;
ZodUndefined.create;
ZodNull.create;
ZodAny.create;
ZodUnknown.create;
ZodNever.create;
ZodVoid.create;
const arrayType = ZodArray.create;
const objectType = ZodObject.create;
ZodObject.strictCreate;
ZodUnion.create;
const discriminatedUnionType = ZodDiscriminatedUnion.create;
ZodIntersection.create;
ZodTuple.create;
ZodRecord.create;
ZodMap.create;
ZodSet.create;
ZodFunction.create;
ZodLazy.create;
const literalType = ZodLiteral.create;
const enumType = ZodEnum.create;
ZodNativeEnum.create;
ZodPromise.create;
ZodEffects.create;
ZodOptional.create;
ZodNullable.create;
ZodEffects.createWithPreprocess;
ZodPipeline.create;
// src/shared/dimensions.ts
/** 八维评分系统的唯一事实来源：顺序、名称与满分。 */
const DIMENSION_SPECS = [
	{
		key: "bone",
		name: "面部轮廓与骨相",
		short: "轮廓骨相",
		max: 20,
		description: "颧骨、下颌、额头与面部外轮廓的流畅度、立体感与支撑感。"
	},
	{
		key: "harmony",
		name: "五官协调性",
		short: "五官协调",
		max: 20,
		description: "五官量感、线条风格与彼此之间的适配度，以及整体的协调感。"
	},
	{
		key: "eyes",
		name: "眼部表现",
		short: "眼部表现",
		max: 15,
		description: "眼型、眼神清亮度、眉眼关系与照片可见的眼周状态。"
	},
	{
		key: "nose",
		name: "鼻部表现",
		short: "鼻部表现",
		max: 10,
		description: "鼻梁、鼻头、鼻翼的形态及其与面中部的衔接。"
	},
	{
		key: "lipsJaw",
		name: "嘴唇与下颌",
		short: "唇颌线条",
		max: 10,
		description: "唇形、唇周状态、下颌线与下面部的收束感。"
	},
	{
		key: "skin",
		name: "皮肤状态",
		short: "皮肤状态",
		max: 10,
		description: "肤质、肤色均匀度、光泽感与照片可见的局部瑕疵。"
	},
	{
		key: "proportion",
		name: "面部比例与对称性",
		short: "比例对称",
		max: 10,
		description: "三庭五眼、左右协调与可见的对称性（自然的不对称不等于缺陷）。"
	},
	{
		key: "aura",
		name: "整体气质",
		short: "整体气质",
		max: 5,
		description: "神态、精神面貌、风格统一性与第一眼氛围。"
	}
];
const DIMENSION_BY_KEY = Object.fromEntries(DIMENSION_SPECS.map((spec) => [spec.key, spec]));
const ADVICE_CATEGORY_LABELS = {
	hair: "发型",
	brows: "眉毛",
	skin: "皮肤",
	style: "穿搭",
	posture: "体态",
	photo: "拍照",
	other: "其他"
};
const PHOTO_TYPE_LABELS = {
	auto: "自动判断",
	front: "正面照",
	side: "侧面照",
	half: "半身照"
};
const GENDER_LABELS = {
	male: "男性",
	female: "女性",
	other: "其他"
};
const AGE_BAND_LABELS = {
	"18-24": "18–24 岁",
	"25-30": "25–30 岁",
	"31-40": "31–40 岁",
	"41+": "41 岁及以上"
};
const FOCUS_OPTIONS = [
	{
		key: "bone",
		label: "骨相轮廓",
		hint: "外轮廓、立体度与支撑感"
	},
	{
		key: "harmony",
		label: "五官协调",
		hint: "五官量感与搭配关系"
	},
	{
		key: "eyes",
		label: "眉眼状态",
		hint: "眼型、眼神与眉形"
	},
	{
		key: "skin",
		label: "皮肤状态",
		hint: "肤质、光泽与气色"
	},
	{
		key: "styling",
		label: "发型眉形",
		hint: "发型与眉毛的修饰"
	},
	{
		key: "style",
		label: "穿搭气质",
		hint: "服装风格与整体氛围"
	},
	{
		key: "photo",
		label: "拍照上镜",
		hint: "光线、角度与表情"
	}
];
DIMENSION_SPECS.map((spec) => spec.key);
// src/shared/face-features.ts
/** V2 五官实验室共享常量：逐区标注、可见性、氛围联想。 */
const FACE_FEATURE_KEYS = [
	"eyes",
	"brows",
	"nose",
	"mouth",
	"jaw",
	"skin"
];
/** 顺序固定，同时用于图鉴列表、提示词和报告规范化排序。 */
const FACE_FEATURE_SPECS = [
	{
		key: "eyes",
		name: "眼睛",
		en: "EYES",
		description: "眼型、眼神与可见的眼周状态"
	},
	{
		key: "brows",
		name: "眉毛",
		en: "BROWS",
		description: "眉形、浓淡与眉眼走势"
	},
	{
		key: "nose",
		name: "鼻子",
		en: "NOSE",
		description: "鼻梁、鼻头与鼻翼的形态"
	},
	{
		key: "mouth",
		name: "嘴唇",
		en: "LIPS",
		description: "唇形、唇部状态与嘴角走向"
	},
	{
		key: "jaw",
		name: "下颌轮廓",
		en: "JAWLINE",
		description: "下面部收束与下颌线条"
	},
	{
		key: "skin",
		name: "皮肤",
		en: "SKIN",
		description: "肤色、光泽与可见肤质"
	}
];
Object.fromEntries(FACE_FEATURE_SPECS.map((spec) => [spec.key, spec]));
const FACE_VISIBILITIES = [
	"clear",
	"partial",
	"limited"
];
const VIBE_KINDS = ["celebrity", "anime"];
// src/shared/types.ts
const GENDERS = [
	"male",
	"female",
	"other"
];
const AGE_BANDS = [
	"18-24",
	"25-30",
	"31-40",
	"41+"
];
const FOCUS_KEYS = [
	"bone",
	"harmony",
	"eyes",
	"skin",
	"styling",
	"style",
	"photo"
];
const PHOTO_TYPES = [
	"auto",
	"front",
	"side",
	"half"
];
const DIMENSION_KEYS = [
	"bone",
	"harmony",
	"eyes",
	"nose",
	"lipsJaw",
	"skin",
	"proportion",
	"aura"
];
const ADVICE_CATEGORIES = [
	"hair",
	"brows",
	"skin",
	"style",
	"posture",
	"photo",
	"other"
];
const PRIORITIES = [
	"高",
	"中",
	"低"
];
const COSTS = [
	"低",
	"中",
	"高"
];
// src/shared/ai-schema.ts
const reasonText = stringType().trim().min(8).max(500);
const listText = stringType().trim().min(3).max(160);
const dimensionsRawSchema = arrayType(objectType({
	key: enumType(DIMENSION_KEYS),
	score: numberType().finite().min(0),
	reason: reasonText,
	strengths: arrayType(listText).min(1).max(3),
	weaknesses: arrayType(listText).min(1).max(3),
	improvement: stringType().trim().min(6).max(400)
})).length(8).superRefine((items, ctx) => {
	const seen = /* @__PURE__ */ new Set();
	items.forEach((item, index) => {
		if (seen.has(item.key)) ctx.addIssue({
			code: ZodIssueCode.custom,
			path: [index, "key"],
			message: `维度 ${item.key} 重复出现`
		});
		seen.add(item.key);
		const spec = DIMENSION_BY_KEY[item.key];
		if (item.score > spec.max) ctx.addIssue({
			code: ZodIssueCode.custom,
			path: [index, "score"],
			message: `维度 ${item.key} 得分不能超过 ${spec.max}`
		});
	});
	if (DIMENSION_KEYS.some((key) => !seen.has(key))) ctx.addIssue({
		code: ZodIssueCode.custom,
		message: "必须且只能包含全部八个维度"
	});
});
const adviceRawArraySchema = arrayType(objectType({
	category: enumType(ADVICE_CATEGORIES),
	title: stringType().trim().min(2).max(80),
	why: stringType().trim().min(5).max(400),
	how: arrayType(stringType().trim().min(3).max(160)).min(2).max(4),
	effect: stringType().trim().min(4).max(300),
	cost: enumType(COSTS),
	priority: enumType(PRIORITIES)
})).length(7).superRefine((items, ctx) => {
	const seen = /* @__PURE__ */ new Set();
	items.forEach((item, index) => {
		if (seen.has(item.category)) ctx.addIssue({
			code: ZodIssueCode.custom,
			path: [index, "category"],
			message: `建议分类 ${item.category} 重复出现`
		});
		seen.add(item.category);
	});
	if (ADVICE_CATEGORIES.some((category) => !seen.has(category))) ctx.addIssue({
		code: ZodIssueCode.custom,
		message: "必须且只能包含七个建议分类"
	});
});
const priorityRawSchema = objectType({
	area: stringType().trim().min(2).max(40),
	action: stringType().trim().min(4).max(300),
	expected: stringType().trim().min(4).max(200)
});
const paletteList = arrayType(stringType().trim().min(1).max(24)).min(3).max(8);
const faceBoxRawSchema = objectType({
	x: numberType().finite().min(0).max(1),
	y: numberType().finite().min(0).max(1),
	width: numberType().finite().min(.02).max(.95),
	height: numberType().finite().min(.02).max(.95)
});
const faceFeaturesRawSchema = arrayType(objectType({
	key: enumType(FACE_FEATURE_KEYS),
	score: numberType().finite().min(0).max(10),
	visibility: enumType(FACE_VISIBILITIES),
	note: stringType().trim().min(4).max(240),
	box: faceBoxRawSchema
})).length(6).superRefine((items, ctx) => {
	const seen = /* @__PURE__ */ new Set();
	items.forEach((item, index) => {
		if (seen.has(item.key)) ctx.addIssue({
			code: ZodIssueCode.custom,
			path: [index, "key"],
			message: `五官区域 ${item.key} 重复出现`
		});
		seen.add(item.key);
	});
	if (FACE_FEATURE_KEYS.some((key) => !seen.has(key))) ctx.addIssue({
		code: ZodIssueCode.custom,
		message: "必须且只能包含全部六个可见区域"
	});
});
const photoAnalysesRawSchema = arrayType(objectType({
	photoIndex: numberType().int().min(0).max(3),
	summary: stringType().trim().min(4).max(200),
	features: faceFeaturesRawSchema
})).min(1).max(4).superRefine((items, ctx) => {
	const seen = /* @__PURE__ */ new Set();
	items.forEach((item, index) => {
		if (seen.has(item.photoIndex)) ctx.addIssue({
			code: ZodIssueCode.custom,
			path: [index, "photoIndex"],
			message: `照片序号 ${item.photoIndex} 重复出现`
		});
		seen.add(item.photoIndex);
	});
});
const vibeMatchesRawSchema = arrayType(objectType({
	name: stringType().trim().min(2).max(40),
	kind: enumType(VIBE_KINDS),
	match: numberType().int().min(25).max(88),
	reason: stringType().trim().min(5).max(200)
})).length(3).superRefine((items, ctx) => {
	const seen = /* @__PURE__ */ new Set();
	const kinds = /* @__PURE__ */ new Set();
	items.forEach((item, index) => {
		const normalized = item.name.toLocaleLowerCase();
		if (seen.has(normalized)) ctx.addIssue({
			code: ZodIssueCode.custom,
			path: [index, "name"],
			message: "氛围联想名称不能重复"
		});
		seen.add(normalized);
		kinds.add(item.kind);
	});
	if (!kinds.has("celebrity") || !kinds.has("anime")) ctx.addIssue({
		code: ZodIssueCode.custom,
		message: "氛围联想必须同时包含至少一位明星和至少一个动漫角色"
	});
});
const humorRawSchema = objectType({
	headline: stringType().trim().min(4).max(80),
	lines: arrayType(stringType().trim().min(5).max(200)).min(2).max(4)
});
const aiAnalysisRawSchema = objectType({
	overallSummary: stringType().trim().min(10).max(500),
	nativeEvaluation: stringType().trim().min(10).max(600),
	currentPresentation: stringType().trim().min(10).max(600),
	potential: objectType({
		level: enumType([
			"较高",
			"中等",
			"有限"
		]),
		description: stringType().trim().min(10).max(500)
	}),
	credibility: objectType({
		level: enumType([
			"较高",
			"中等",
			"较低"
		]),
		reason: stringType().trim().min(6).max(500)
	}),
	dimensions: dimensionsRawSchema,
	strengths: arrayType(listText).min(2).max(5),
	weaknesses: arrayType(listText).min(2).max(5),
	socialAdvantages: arrayType(listText).min(2).max(5),
	style: objectType({
		hair: objectType({
			recommended: arrayType(stringType().trim().min(2).max(60)).min(2).max(4),
			avoid: arrayType(stringType().trim().min(2).max(60)).min(2).max(4),
			reason: stringType().trim().min(6).max(400)
		}),
		wardrobe: objectType({
			recommended: arrayType(stringType().trim().min(2).max(70)).min(2).max(4),
			colors: paletteList,
			avoid: arrayType(stringType().trim().min(2).max(60)).min(2).max(4),
			reason: stringType().trim().min(6).max(400)
		})
	}),
	priorities: arrayType(priorityRawSchema).min(3).max(5),
	advice: adviceRawArraySchema,
	summary: objectType({
		verdict: stringType().trim().min(8).max(500),
		honestNote: stringType().trim().min(5).max(400),
		nextStep: stringType().trim().min(5).max(400)
	}),
	limitations: arrayType(stringType().trim().min(4).max(240)).min(2).max(4),
	photoAnalyses: photoAnalysesRawSchema,
	vibeMatches: vibeMatchesRawSchema,
	humor: humorRawSchema
});
const aiRawResponseSchema = discriminatedUnionType("status", [objectType({
	status: literalType("ok"),
	analysis: aiAnalysisRawSchema
}), objectType({
	status: literalType("refused"),
	code: enumType([
		"MINOR",
		"NOT_PORTRAIT",
		"MULTIPLE_PEOPLE",
		"LOW_VISIBILITY"
	]),
	message: stringType().trim().min(4).max(240)
})]);
/**
* 数量校验需要在拿到请求图片数量后进行，因此不放在静态 schema 里。
* 返回 null 表示通过；否则返回给模型修正用的中文原因。
*/
function describePhotoAnalysisCoverage(raw, imageCount) {
	if (raw.photoAnalyses.length !== imageCount) return `photoAnalyses 必须为 ${imageCount} 张照片各返回一条，当前为 ${raw.photoAnalyses.length} 条`;
	const indices = new Set(raw.photoAnalyses.map((item) => item.photoIndex));
	for (let index = 0; index < imageCount; index += 1) if (!indices.has(index)) return `photoAnalyses 缺少第 ${index + 1} 张照片（photoIndex=${index}）`;
	return null;
}
// src/shared/ranking.ts
/**
* 现实定位换算表。排名只是把 AI 主观评分映射为粗略区间，
* 不是抽样统计结果，也不代表任何官方称号。
*/
const TIER_BANDS = [
	{
		min: 88,
		max: 100,
		grade: "S",
		label: "出挑 · 强辨识度",
		short: "出挑型",
		rank: [3, 8],
		populationPosition: "在普通人群中属于第一眼就能被注意到的出挑一档；优势不只是端正，而是有清晰记忆点。"
	},
	{
		min: 80,
		max: 87.9,
		grade: "A+",
		label: "亮眼 · 高竞争力",
		short: "亮眼型",
		rank: [8, 17],
		populationPosition: "在普通人群中明显高于平均，整体完成度高；放在现实社交场景里通常属于被主动注意的类型。"
	},
	{
		min: 73,
		max: 79.9,
		grade: "A",
		label: "清俊 · 明显中上",
		short: "清俊型",
		rank: [17, 29],
		populationPosition: "高于普通人群平均线，五官或轮廓已有明确优势，整体观感清俊；稳定发挥时存在感强。"
	},
	{
		min: 65,
		max: 72.9,
		grade: "B+",
		label: "舒朗 · 耐看中上",
		short: "舒朗型",
		rank: [29, 43],
		populationPosition: "略高于普通人群平均，底子端正且没有明显硬伤；第一眼不靠冲击力，更靠协调和干净感。"
	},
	{
		min: 56,
		max: 64.9,
		grade: "B",
		label: "端正 · 中等偏上",
		short: "端正型",
		rank: [43, 58],
		populationPosition: "处于普通人群中间偏上的位置，基础不差，但辨识度和完成度仍取决于造型、神态与拍摄。"
	},
	{
		min: 47,
		max: 55.9,
		grade: "C+",
		label: "自然 · 中等呈现",
		short: "自然型",
		rank: [58, 73],
		populationPosition: "大致处于普通人群中间区间，当前照片的呈现缺少记忆点，提升空间集中在可改变因素。"
	},
	{
		min: 36,
		max: 46.9,
		grade: "C",
		label: "朴素 · 呈现待优化",
		short: "待优化型",
		rank: [73, 88],
		populationPosition: "当前照片在整洁度、造型或拍摄条件上拖了后腿，可见基础与呈现效果之间存在差距，应先处理高杠杆因素。"
	},
	{
		min: 0,
		max: 35.9,
		grade: "D",
		label: "起点 · 系统打磨空间大",
		short: "打磨型",
		rank: [88, 97],
		populationPosition: "当前呈现与大众审美平均线存在明显距离，但这评价的是照片中的可见呈现，不等同于个人价值或不可改变的天花板。"
	}
];
const POSITION_DISCLAIMER = "以上全部为 AI 主观审美估计与区间化表达，不是真实统计排名、科学测量或官方称号。“班草 / 校草”仅作社交语境中的通俗代称，不限定性别，也不代表任何正式评价。";
function clampScore(score) {
	if (!Number.isFinite(score)) return 0;
	return Math.min(100, Math.max(0, score));
}
function getTier(score) {
	const safe = clampScore(score);
	return TIER_BANDS.find((tier) => safe >= tier.min) ?? TIER_BANDS[TIER_BANDS.length - 1];
}
function toClassRankBand(rankBand) {
	const min = Math.min(40, Math.max(1, Math.round(rankBand[0] / 100 * 40)));
	return {
		min,
		max: Math.min(40, Math.max(min, Math.round(rankBand[1] / 100 * 40))),
		total: 40
	};
}
const CLASS_LEVEL_COPY = [
	{
		max: 8,
		label: "第一梯队",
		note: "在普通大学班级中属于会被首先注意到的类型，班草 / 班花级的讨论通常少不了你。"
	},
	{
		max: 18,
		label: "前列",
		note: "外形完成度高于多数同学，稳定发挥时容易成为班级里被提及的“好看的人”。"
	},
	{
		max: 32,
		label: "中上",
		note: "整体干净端正，在班级中属于中上水平；想稳定进入前列，需要把发型、体态与风格完成度提上来。"
	},
	{
		max: 55,
		label: "中游偏上",
		note: "略高于普通水平，具备进一步突出的空间，当前的辨识度仍主要依赖后天完成度。"
	},
	{
		max: 75,
		label: "中游",
		note: "处于班级中等区间；基础没有明显硬伤时，系统性的形象管理往往比追逐单点改变更有效。"
	},
	{
		max: 100,
		label: "中后段",
		note: "当前呈现尚未成为班级中的外貌优势项，建议先处理高优先级、低成本的呈现因素。"
	}
];
function getClassLevel(rankPercentMax) {
	return CLASS_LEVEL_COPY.find((item) => rankPercentMax <= item.max) ?? CLASS_LEVEL_COPY[CLASS_LEVEL_COPY.length - 1];
}
function buildClassGrass(score, classRank, level) {
	if (score >= 88) return {
		status: "具备",
		reason: `按 40 人班级估算约第 ${classRank.min}–${classRank.max} 名，已处于第一梯队。当前照片呈现具备班草级的辨识度与完成度；但“班草”是社交标签，还会受动态神态、身高体态与场合影响。`
	};
	if (score >= 80) return {
		status: "有潜力",
		reason: `按 40 人班级估算约第 ${classRank.min}–${classRank.max} 名（${level}），有现实竞争力。能否稳定被称为“班草”，取决于发型、体态、穿搭与动态表现是否持续在线。`
	};
	return {
		status: "暂不具备",
		reason: `按 40 人班级估算约第 ${classRank.min}–${classRank.max} 名（${level}），当前呈现尚不足以稳定进入班草候选。先把高优先级提升项做好，比追求标签更实际。`
	};
}
function buildSchoolGrass(score) {
	if (score >= 90) return {
		status: "具备",
		reason: "当前照片呈现已明显高于普通人群平均线，具备跨圈层被注意的视觉完成度。但“校草”是社交标签，还受身高体态、动态神态、风格与传播场景影响，不能由一张照片直接认定。"
	};
	if (score >= 83) return {
		status: "有潜力",
		reason: "已具备在院系或社团范围被注意的条件。距离稳定的全校级标签，还需要更强的个人辨识度、动态表现与整体状态的持续加成。"
	};
	return {
		status: "暂不具备",
		reason: "当前照片呈现尚未达到校级范围的稳定竞争力。这个结论只针对这张照片，不等于你没有潜力；可先从造型、体态与镜头表现提升整体完成度。"
	};
}
function buildPositioning(score, socialAdvantages) {
	const safeScore = clampScore(score);
	const tier = getTier(safeScore);
	const classRankBand = toClassRankBand(tier.rank);
	const level = getClassLevel(tier.rank[1]);
	const classCompetitiveness = `按常见 40 人班级估算，约排第 ${classRankBand.min}–${classRankBand.max} 名（${level.label}）。${level.note}`;
	return {
		populationPosition: tier.populationPosition,
		rankBand: {
			min: tier.rank[0],
			max: tier.rank[1],
			total: 100
		},
		classRankBand,
		classCompetitiveness,
		classGrass: buildClassGrass(safeScore, classRankBand, level.label),
		schoolGrass: buildSchoolGrass(safeScore),
		socialAdvantages,
		disclaimer: POSITION_DISCLAIMER
	};
}
function getTierInfo(tier) {
	return {
		grade: tier.grade,
		label: tier.label,
		short: tier.short
	};
}
// src/shared/report-copy.ts
const REPORT_DISCLAIMER = "本报告由「测颜器」的独立审美评价体系生成，是 AI 主观审美参考，不代表任何官方算法或评分标准，也不是医学、心理或科学测量。请在理解局限的前提下使用。";
const REPORT_PRIVACY_NOTE = "照片仅用于本次 AI 分析，不写入数据库或文件，也不用于训练模型；真实分析成功后，预览只保留在当前标签页内存中供实验室互动，刷新、关闭标签页或清除本机数据即释放。报告只保存在当前浏览器会话中。";
const FIXED_LIMITATIONS = [
	"单张或少量静态照片无法可靠反映真实身高、动态神态、声音、皮肤触感与完整社交气场。",
	"AI 评分是对照片可见呈现的主观审美估计，不是仪器测量；同一张照片重复分析可能有小幅波动。",
	"照片中的美颜、滤镜、光线与角度会影响判断；报告不会声称能“看穿”这些因素。",
	"现实排名为区间化估计，不是抽样统计结果，也不代表任何官方称号或你的个人价值。"
];
const REFUSAL_MESSAGES = {
	MINOR: "照片中的人物看起来可能未满 18 周岁。本站仅面向成年人提供外貌审美分析，无法为这张照片生成评分。",
	NOT_PORTRAIT: "没有识别到清晰的人像主体。请上传以单人面部为主体的正面、侧面或半身照片。",
	MULTIPLE_PEOPLE: "照片中似乎有多位人物，无法确定应分析哪一位。请上传单人照片。",
	LOW_VISIBILITY: "照片过暗、过糊、遮挡过多或面部区域过小，无法支持可靠观察。请换一张自然光、无遮挡的清晰照片。"
};
// src/shared/demo-report.ts
function dimension(key, score, copy) {
	const spec = DIMENSION_BY_KEY[key];
	return {
		key,
		name: spec.name,
		short: spec.short,
		max: spec.max,
		score,
		...copy
	};
}
const DEMO_DIMENSIONS = [
	dimension("bone", 13.5, {
		reason: "面部外轮廓整体流畅，颧弓到下颌的过渡自然，面中具备一定支撑感；但下颌缘在照片里不够清晰，侧面立体度难以确认。",
		strengths: ["外轮廓线条干净，颧骨没有明显外扩。", "颧弓到下颌的衔接自然，不显突兀。"],
		weaknesses: ["下颌缘在正面平光下偏模糊，下面部显得略软。", "面中立体度普通，轮廓记忆点不算强。"],
		improvement: "用露额、两侧干净的纹理短发和舒展的肩颈体态强化轮廓；拍摄改用侧上方约 45° 光。不要为了追求“锋利”而过度减脂。"
	}),
	dimension("harmony", 14, {
		reason: "眉眼、鼻唇的量感比较均衡，整体属于温和清爽的协调型；但中下庭的重点略分散，眉眼与唇部缺少一个明确的视觉中心。",
		strengths: ["五官量感接近，放在一起不冲突。", "整体风格干净，没有夸张或抢戏的单一部位。"],
		weaknesses: ["鼻唇区域的对比度略低，视觉焦点偏弱。", "眉眼量感的衔接普通，缺少一眼记住的点。"],
		improvement: "先通过修眉与发型建立上半脸焦点，再用有肩线或清晰领口的上衣平衡面部量感；不建议同时强化多个部位。"
	}),
	dimension("eyes", 10.5, {
		reason: "眼型偏长，眼神干净，眼距与眉眼间距基本协调；上睑褶皱在照片中不够清晰，眼周略显疲态，使眼部神采被削弱。",
		strengths: ["眼型线条较顺，眼神不散。", "眉眼间距协调，没有压迫感。"],
		weaknesses: ["上睑略显厚重，眼神聚焦度还能更好。", "眼下有轻微暗沉与倦意，影响清爽度。"],
		improvement: "保证睡眠与眼部保湿，修整眉尾杂毛并强调眉峰走势；拍照时看镜头上方一点、微微收下巴，避免瞪眼。"
	}),
	dimension("nose", 6.5, {
		reason: "鼻梁高度处于中上水平，鼻头圆润，与面中部衔接自然；鼻翼在正面光下略显宽，鼻尖精致度一般，但整体不破坏协调。",
		strengths: ["鼻梁线条比较顺直，正面不突兀。", "鼻部体量适中，与脸型不冲突。"],
		weaknesses: ["鼻头偏圆，鼻尖立体度普通。", "鼻翼在平光下显宽，面中精致度受限。"],
		improvement: "不必针对鼻部做侵入性项目；拍照用略高于视线的侧光塑造鼻梁阴影，眼镜可选窄边细金属框，避免粗框压低鼻梁。"
	}),
	dimension("lipsJaw", 7, {
		reason: "唇形厚度适中，唇峰可辨，嘴角走向自然；但嘴唇偏干、颜色偏淡，加上下颌缘不够清晰，使下面部显得收束不足。",
		strengths: ["唇形比例自然，不笑时也不显刻薄。", "下巴形态端正，与脸长比例协调。"],
		weaknesses: ["唇部偏干，气色被拉低。", "下颌缘线不够明确，下面部完成度一般。"],
		improvement: "日常使用成分简单的润唇膏，出门前薄涂接近原生唇色的有色润唇。通过沉肩、微收下巴与舌抵上颚的体态练习让下颌线更清晰；唇部医美不是必要项。"
	}),
	dimension("skin", 7, {
		reason: "肤色总体均匀，没有明显大面积泛红或活跃痘痘；但照片中可见少量闭口与粗糙感，整体光泽度一般，显得略暗沉。",
		strengths: ["肤色基底干净，没有大面积明显瑕疵。", "面部没有明显油光，整体观感清爽。"],
		weaknesses: ["两颊有少量颗粒感，肤质细腻度一般。", "肤色光泽偏弱，显得气色不够好。"],
		improvement: "先把温和洁面、保湿和白天防晒做成习惯；若有闭口，可每周 1–2 次低浓度水杨酸，从低频开始建立耐受。持续明显皮损请咨询正规医院皮肤科。"
	}),
	dimension("proportion", 7, {
		reason: "三庭长度接近均衡，左右脸总体对称，五官分布没有明显拥挤；中庭相对略长，加上发际线被遮挡，使上庭比例在照片中不够明确。",
		strengths: ["三庭五眼整体均衡，没有明显比例失衡。", "左右差异在自然范围内，不影响整体观感。"],
		weaknesses: ["中庭略显长，面中留白偏多。", "发型遮住部分发际线，上庭比例不清楚。"],
		improvement: "让头发离开额头中部、保留适度蓬松度，避免贴头皮中分拉长脸型；拍照时不要用广角近拍，镜头离脸至少 1.2 米。"
	}),
	dimension("aura", 3, {
		reason: "神态放松、没有攻击性，属于干净的书卷气；但表情略平，穿搭与发型缺少明确风格，第一眼氛围尚未形成。",
		strengths: ["神态自然克制，给人可靠的初印象。", "整体干净，没有油腻或用力过猛的感觉。"],
		weaknesses: ["风格记忆点弱，容易被归为“端正但普通”。", "表情较平，镜头前缺少情绪和生命力。"],
		improvement: "以“干净、松弛、有结构”为风格主线：利落短发 + 有肩线的外套 + 暖调中性色；拍照时加一个轻微的提嘴角或眼神聚焦。"
	})
];
const DEMO_ADVICE = [
	{
		id: "advice-1",
		category: "hair",
		categoryLabel: ADVICE_CATEGORY_LABELS.hair,
		title: "用“露额纹理短发”重做上半脸焦点",
		why: "你的中庭略长、发际线被遮挡，贴头皮的发型会让脸型显得更长，也削弱眉眼的存在感。",
		how: [
			"两侧修短，顶部保留 4–5 cm，吹干后用哑光发泥抓出纹理。",
			"选择三七分或四六分，露出部分额头和完整眉眼，不要用厚刘海硬遮。",
			"每 3–4 周修剪一次，重点维持两侧干净、顶部不塌。"
		],
		effect: "脸的纵向比例更平衡，眉眼成为第一视觉焦点，清爽度和精致度同步提升。",
		cost: "中",
		priority: "高"
	},
	{
		id: "advice-2",
		category: "brows",
		categoryLabel: ADVICE_CATEGORY_LABELS.brows,
		title: "修出清晰但不犀利的眉峰",
		why: "眉尾偏散、走向不够清晰，让眼部神采被削弱；你适合干净有型的自然眉，而不是过粗的一字眉。",
		how: [
			"先找专业修眉师修出基础轮廓，之后每 7–10 天清理眉尾和眉头杂毛。",
			"用灰棕色眉笔只补眉尾后 1/3，眉峰略向上，不要画成锐角。",
			"眉毛长度以鼻翼到眼尾的延长线为参考，不必追求完全对称。"
		],
		effect: "眉眼聚焦度提升，上半脸更有结构，整个人看起来更精神。",
		cost: "低",
		priority: "高"
	},
	{
		id: "advice-3",
		category: "skin",
		categoryLabel: ADVICE_CATEGORY_LABELS.skin,
		title: "把皮肤从“没大问题”提升到“有光泽”",
		why: "两颊少量颗粒感和偏暗沉让脸色不够透亮，而皮肤是近距离社交中最先被感知的细节。",
		how: [
			"早：温和洁面 → 保湿 → 防晒；晚：温和洁面 → 保湿，先稳定屏障。",
			"两颊闭口处每周 1–2 次低浓度水杨酸，避开眼周；有刺痛或脱皮立即停用。",
			"连续明显爆痘、泛红或疼痛请咨询皮肤科医生，不要自行叠加多种酸类。"
		],
		effect: "肤色更均匀、反光更干净，照片和真人都会显得更清爽。",
		cost: "低",
		priority: "中"
	},
	{
		id: "advice-4",
		category: "style",
		categoryLabel: ADVICE_CATEGORY_LABELS.style,
		title: "用“轻结构”穿搭托住面部线条",
		why: "五官偏温和、下颌线不强，过软或过松的衣服会让整体更“塌”；有肩线的单品能补足精神感。",
		how: [
			"优先选择肩线清楚、面料有骨感的衬衫夹克、短款工装或针织开衫。",
			"以炭黑、米白、藏蓝、橄榄绿为主，全身颜色控制在 2–3 个以内。",
			"领口选小圆领、翻领或半高领，避免又大又松的领口把视觉重心往下拉。"
		],
		effect: "肩颈轮廓更利落，温和的五官与有结构的服装形成平衡，气质更完整。",
		cost: "中",
		priority: "中"
	},
	{
		id: "advice-5",
		category: "posture",
		categoryLabel: ADVICE_CATEGORY_LABELS.posture,
		title: "打开肩颈，让下颌线“显”出来",
		why: "轻微探颈和圆肩会让下颌缘变模糊，也会削弱你本来干净的书卷气；体态是零成本的放大器。",
		how: [
			"每天靠墙站 5–10 分钟：后脑、肩胛、臀部贴墙，下巴微收。",
			"每工作 45 分钟做一次“沉肩—后展—放松”肩胛操，各 10 次。",
			"走路时想象头顶有根线向上提，目光平视，避免长时间低头看手机。"
		],
		effect: "肩颈线条舒展，下颌缘更清楚，站姿和镜头前的存在感明显改善。",
		cost: "低",
		priority: "高"
	},
	{
		id: "advice-6",
		category: "photo",
		categoryLabel: ADVICE_CATEGORY_LABELS.photo,
		title: "别再让平光吃掉你的立体度",
		why: "当前照片用正面平光，鼻翼被放大、下颌阴影消失，加上近距离广角，脸型被拉长，照片比你本人更吃亏。",
		how: [
			"站在窗边，让光从侧上方约 45° 打来，鼻梁和下颌会形成自然阴影。",
			"镜头离脸 1.2 米以上，用 2× 人像焦段，机位略高于视线 5–10°。",
			"表情不要放空：看镜头后微微提嘴角、眼神聚焦，连拍 10 张选最自然的一张。"
		],
		effect: "立体度和轮廓清晰度更接近肉眼观感，同一个人的照片完成度可以提升一个档次。",
		cost: "低",
		priority: "高"
	},
	{
		id: "advice-7",
		category: "other",
		categoryLabel: ADVICE_CATEGORY_LABELS.other,
		title: "眼镜与配饰：少而准",
		why: "鼻头偏圆、面中留白略多，粗黑框或大 Logo 配饰会压低精致度；合适的细框眼镜能增加面中结构。",
		how: [
			"若需要戴眼镜，优先细金属框、窄边方圆框或半框，镜框宽度不要超过脸宽。",
			"配饰控制在 1–2 件，优先细链、简单手表或纯色帽子。",
			"如果牙齿颜色影响笑容，可先做正规口腔检查和基础洁治，不建议跟风做牙齿贴面。"
		],
		effect: "面中更精致，整体风格更统一，细节不再抢脸部的戏。",
		cost: "中",
		priority: "中"
	}
];
const DEMO_PHOTO_ANALYSES = [{
	photoIndex: 0,
	label: "示例插画 · 正面",
	summary: "正面平视、光线均匀的示例插画；六处定位与评分均为固定示例，不对应任何真实上传照片。",
	features: [
		{
			key: "eyes",
			name: "眼睛",
			score: 7.8,
			visibility: "clear",
			note: "眼型偏长，黑白对比干净，平视时眼神清亮；上睑略遮瞳，照片里显得有一点点困。拍照时看镜头上方一点、眼神聚焦，神采会更足。",
			box: {
				x: .3222,
				y: .3911,
				width: .3556,
				height: .0667
			}
		},
		{
			key: "brows",
			name: "眉毛",
			score: 7.2,
			visibility: "clear",
			note: "眉形自然，眉头到眉峰的过渡柔和，眉尾略散。不需要重画，修干净眉尾杂毛、顺着原生走向补一点灰棕色，精神感会更利落。",
			box: {
				x: .3222,
				y: .3422,
				width: .3556,
				height: .0533
			}
		},
		{
			key: "nose",
			name: "鼻子",
			score: 6.5,
			visibility: "clear",
			note: "鼻梁线条顺直，鼻头偏圆润，正面平光把鼻翼的存在感放大了。这是光线和镜头带来的呈现差异，换成侧上方自然光会更立体。",
			box: {
				x: .4444,
				y: .4622,
				width: .1111,
				height: .0996
			}
		},
		{
			key: "mouth",
			name: "嘴唇",
			score: 7,
			visibility: "clear",
			note: "唇形自然、厚薄适中，唇色偏淡、状态略干。日常薄涂接近原生唇色的润唇膏，拍照时放松地提一点嘴角，气色会更好。",
			box: {
				x: .4222,
				y: .5822,
				width: .1556,
				height: .0711
			}
		},
		{
			key: "jaw",
			name: "下颌轮廓",
			score: 6.8,
			visibility: "partial",
			note: "正面可见的下颌线平顺但不够清晰，侧脸轮廓没有提供，只能作参考。拍照时沉肩、微收下巴，发型两侧收干净会让线条更清楚。",
			box: {
				x: .2889,
				y: .5511,
				width: .4222,
				height: .16
			}
		},
		{
			key: "skin",
			name: "皮肤",
			score: 7.4,
			visibility: "clear",
			note: "肤色均匀、底子干净，眼下和鼻翼有一点点暗沉。规律保湿、防晒与早睡，比反复叠加遮瑕更能留下清透的光泽。",
			box: {
				x: .3111,
				y: .4756,
				width: .0778,
				height: .0667
			}
		}
	]
}];
const DEMO_VIBE_MATCHES = [
	{
		name: "白敬亭",
		kind: "celebrity",
		match: 64,
		reason: "清爽、克制的少年感，搭配干净的眉眼与书卷气，属于同一频道的气质参考。"
	},
	{
		name: "夏目贵志",
		kind: "anime",
		match: 57,
		reason: "温和、没有攻击性的治愈系氛围，是这份示例里最接近的二次元气质联想。"
	},
	{
		name: "彭于晏",
		kind: "celebrity",
		match: 41,
		reason: "硬朗、运动感更强的路线。示例里的轮廓清晰度还没走到那一挂，适合当作风格灵感。"
	}
];
const DEMO_HUMOR = {
	headline: "真话是：底子在线，这张照片有点拖后腿。",
	lines: [
		"眉眼是清清爽爽的「图书馆靠窗位」氛围，但平光加贴头皮发型，硬是把你导成了「刚开完组会的助教」——不是颜值掉线，是灯光太抢戏。",
		"中庭略长、眉毛偏淡，再加正面近拍，就像好听的歌被开成了 0.8 倍速：不是不行，是拍子没踩上。退后半步、镜头略高，气场马上回来。",
		"鼻头圆一点本来很亲和，真该被吐槽的是「平光 + 近拍」这对放大镜组合。放心，我只拿照片和造型开涮，不拿你的五官当笑话。",
		"我爱说真话：这张底子值得一次认真理发、一束侧上方自然光和一次放松的笑，而不是一张随手拍就给自己的颜值结案。"
	]
};
/** 固定的虚构示例报告。不与任何上传照片关联，不得作为真实 AI 分析展示。 */
function createDemoReport(options = {}) {
	const overallScore = Math.round(DEMO_DIMENSIONS.reduce((sum, item) => sum + item.score, 0) * 10) / 10;
	const tier = getTier(overallScore);
	const positioning = buildPositioning(overallScore, [
		"第一印象干净、没有攻击性，适合建立“靠谱、舒服”的社交初印象。",
		"眉眼温和、五官协调，在需要亲和力的场景（同学相处、初次见面、面试）更容易获得信任。",
		"底子偏耐看型，提升细节完成度之后，长期相处中的好感度会比第一眼更占优。"
	]);
	return {
		schemaVersion: 2,
		id: "demo",
		createdAt: options.createdAt ?? (/* @__PURE__ */ new Date()).toISOString(),
		mode: "demo",
		model: null,
		photosAnalyzed: Math.min(4, Math.max(1, options.photosAnalyzed ?? 1)),
		overall: {
			score: overallScore,
			tier: getTierInfo(tier),
			summary: "你的外轮廓流畅、五官量感均衡，属于耐看、干净的协调型底子；目前主要被发型、眉形、唇部气色与平光拍摄拖住了完成度。提升的重点不是大改五官，而是把细节管理做对。"
		},
		narrative: {
			nativeEvaluation: "从可见结构推测，你的原生底子处于普通人群中上：轮廓流畅、五官量感均衡，眉眼条件比鼻唇与下面部更有优势。需要说明，这是基于当前照片的估计，并非对纯素颜的确定性判断。",
			currentPresentation: "当前照片整体干净端正，但平光、遮挡发际线的发型和偏淡的唇色削弱了立体度与气色。你本人可能比照片更精神，当前照片的呈现完成度没有完全跟上底子。",
			potential: {
				level: "较高",
				description: "可改变因素的空间集中在发型、眉形、唇部气色、体态与拍摄光线。若这几项做到位，协调、清爽的优势会更明显，整体完成度有机会提升一个台阶；实际效果取决于执行与持续度，不作分数承诺。"
			},
			credibility: {
				level: "中等",
				reason: "正面主视角清晰、光线均匀，能支持对轮廓、比例与皮肤状态的观察；但缺少标准侧面照、发际线被遮挡，且是静态照片，无法确认侧面立体度、动态神态与真实素颜状态。"
			}
		},
		dimensions: DEMO_DIMENSIONS,
		strengths: [
			"外轮廓流畅，颧骨与下颌衔接自然，骨相基础干净。",
			"五官量感均衡，眉眼与唇形都偏耐看，协调度高于记忆点。",
			"肤色基底清爽，整体没有攻击性；书卷气与可靠感是社交初印象优势。"
		],
		weaknesses: [
			"下颌缘与面中立体度在照片里偏弱，轮廓支撑没有完全显出来。",
			"眉尾、唇色和发型缺少精细打理，细节完成度低于底子水平。",
			"风格与表情偏平，第一眼辨识度不足，容易被归入“端正但普通”。",
			"平光拍摄放大了鼻翼与面中留白，当前照片的呈现略吃亏。"
		],
		positioning,
		style: {
			hair: {
				recommended: [
					"两侧推短、顶部保留 4–5 cm 的纹理短发",
					"侧分露额、顶部有蓬松度的轻纹理",
					"露出眉眼的清爽短碎发"
				],
				avoid: [
					"贴头皮的中分",
					"厚重齐刘海遮住发际线",
					"过高过紧的背头（会拉长中庭）"
				],
				reason: "中庭略长，适合用顶部横向蓬松与露眉来平衡比例；两侧收干净可以让下颌线更明确。关键是让头发离开额头中部，同时保留自然纹理。"
			},
			wardrobe: {
				recommended: [
					"Clean Fit 简洁合身的基础款",
					"有肩线的衬衫夹克、短款工装或针织开衫",
					"小圆领、翻领与半高领交替，避免过松领口"
				],
				colors: [
					"炭黑",
					"米白",
					"藏蓝",
					"橄榄绿",
					"浅灰",
					"驼色"
				],
				avoid: [
					"大 Logo 与复杂印花",
					"过紧或过于柔软塌陷的领口",
					"高饱和荧光色"
				],
				reason: "增加肩线与领口结构，可以平衡中下庭的软线条，让整体更精神；暖调中性色也能把偏淡的唇色和肤色衬托得更干净。"
			}
		},
		priorities: [
			{
				area: "发型与眉毛",
				action: "把发型改成露额、两侧干净的纹理短发，同时修出清晰的眉峰与眉尾。",
				expected: "上半脸焦点更清晰，立体度与精神感立刻提升。"
			},
			{
				area: "体态与下颌线",
				action: "每天 10 分钟肩颈打开与靠墙站立；拍照时沉肩、微收下巴，避免伸脖子。",
				expected: "下颌缘更清晰，肩颈舒展让脸显得更紧致。"
			},
			{
				area: "皮肤与唇部气色",
				action: "固定洁面、保湿、防晒；两颊局部低浓度水杨酸每周 1–2 次；随身用有色润唇。",
				expected: "细腻度与气色提升，照片里的疲态明显减弱。"
			},
			{
				area: "光线、角度与表情",
				action: "在窗边用侧上方 45° 自然光，镜头离脸 1.2 米以上并略高于视线，自然提嘴角。",
				expected: "鼻梁与下颌阴影更明确，照片呈现更接近肉眼观感。"
			}
		],
		advice: DEMO_ADVICE,
		summary: {
			verdict: "你的底子属于普通人群中上，胜在轮廓流畅、五官协调与干净的书卷气；当前照片没有把优势完全呈现出来。这不是一张需要“大改”的脸，而是一套需要更精细管理的呈现。",
			honestNote: "如果只改一件事，先把发型和眉形做对；如果只改两件，再加上体态。它们比任何单点微调都更能提升你的整体完成度。",
			nextStep: "从高优先级里选 1–2 项执行 4 周，再在同样的自然光和角度下重拍对比。不要用一张照片给自己下永久结论。"
		},
		photoAnalyses: DEMO_PHOTO_ANALYSES,
		vibeMatches: DEMO_VIBE_MATCHES,
		humor: DEMO_HUMOR,
		limitations: [
			"未提供标准侧面照，无法可靠判断鼻额角、下颌角与侧面立体度。",
			"发际线被部分遮挡，上庭比例与额头形态的判断受限。",
			...FIXED_LIMITATIONS.slice(0, 2)
		],
		meta: {
			disclaimer: REPORT_DISCLAIMER,
			privacyNote: REPORT_PRIVACY_NOTE
		}
	};
}
// node_modules/jsonrepair/lib/esm/utils/JSONRepairError.js
var JSONRepairError = class extends Error {
	constructor(message, position) {
		super(`${message} at position ${position}`);
		this.position = position;
	}
};
// node_modules/jsonrepair/lib/esm/utils/stringUtils.js
const codeSpace = 32;
const codeNewline = 10;
const codeTab = 9;
const codeReturn = 13;
const codeNonBreakingSpace = 160;
const codeMongolianVowelSeparator = 6158;
const codeEnQuad = 8192;
const codeZeroWidthSpace = 8203;
const codeNarrowNoBreakSpace = 8239;
const codeMediumMathematicalSpace = 8287;
const codeIdeographicSpace = 12288;
const codeZeroWidthNoBreakSpace = 65279;
function isHex(char) {
	return /^[0-9A-Fa-f]$/.test(char);
}
function isDigit(char) {
	return char >= "0" && char <= "9";
}
function isValidStringCharacter(char) {
	return char >= " ";
}
function isDelimiter(char) {
	return ",:[]/{}()\n+".includes(char);
}
function isFunctionNameCharStart(char) {
	return char >= "a" && char <= "z" || char >= "A" && char <= "Z" || char === "_" || char === "$";
}
function isFunctionNameChar(char) {
	return char >= "a" && char <= "z" || char >= "A" && char <= "Z" || char === "_" || char === "$" || char >= "0" && char <= "9";
}
const regexUrlStart = /^(http|https|ftp|mailto|file|data|irc):\/\/$/;
const regexUrlChar = /^[A-Za-z0-9-._~:/?#@!$&'()*+;=]$/;
function isUnquotedStringDelimiter(char) {
	return ",[]/{}\n+".includes(char);
}
function isStartOfValue(char) {
	return isQuote(char) || regexStartOfValue.test(char);
}
const regexStartOfValue = /^[[{\w-]$/;
function isControlCharacter(char) {
	return char === "\n" || char === "\r" || char === "	" || char === "\b" || char === "\f";
}
/**
* Check if the given character is a whitespace character like space, tab, or
* newline
*/
function isWhitespace(text, index) {
	const code = text.charCodeAt(index);
	return code === codeSpace || code === codeNewline || code === codeTab || code === codeReturn;
}
/**
* Check if the given character is a whitespace character like space or tab,
* but NOT a newline
*/
function isWhitespaceExceptNewline(text, index) {
	const code = text.charCodeAt(index);
	return code === codeSpace || code === codeTab || code === codeReturn;
}
/**
* Check if the given character is a special whitespace character, some
* unicode variant
*/
function isSpecialWhitespace(text, index) {
	const code = text.charCodeAt(index);
	return code === codeNonBreakingSpace || code === codeMongolianVowelSeparator || code >= codeEnQuad && code <= codeZeroWidthSpace || code === codeNarrowNoBreakSpace || code === codeMediumMathematicalSpace || code === codeIdeographicSpace || code === codeZeroWidthNoBreakSpace;
}
/**
* Test whether the given character is a quote or double quote character.
* Also tests for special variants of quotes.
*/
function isQuote(char) {
	return isDoubleQuoteLike(char) || isSingleQuoteLike(char);
}
/**
* Test whether the given character is a double quote character.
* Also tests for special variants of double quotes.
*/
function isDoubleQuoteLike(char) {
	return char === "\"" || char === "“" || char === "”";
}
/**
* Test whether the given character is a double quote character.
* Does NOT test for special variants of double quotes.
*/
function isDoubleQuote(char) {
	return char === "\"";
}
/**
* Test whether the given character is a single quote character.
* Also tests for special variants of single quotes.
*/
function isSingleQuoteLike(char) {
	return char === "'" || char === "‘" || char === "’" || char === "`" || char === "´";
}
/**
* Test whether the given character is a single quote character.
* Does NOT test for special variants of single quotes.
*/
function isSingleQuote(char) {
	return char === "'";
}
/**
* Strip last occurrence of textToStrip from text
*/
function stripLastOccurrence(text, textToStrip) {
	let stripRemainingText = arguments.length > 2 && arguments[2] !== void 0 ? arguments[2] : false;
	const index = text.lastIndexOf(textToStrip);
	return index !== -1 ? text.substring(0, index) + (stripRemainingText ? "" : text.substring(index + 1)) : text;
}
function insertBeforeLastWhitespace(text, textToInsert) {
	let index = text.length;
	if (!isWhitespace(text, index - 1)) return text + textToInsert;
	while (isWhitespace(text, index - 1)) index--;
	return text.substring(0, index) + textToInsert + text.substring(index);
}
function removeAtIndex(text, start, count) {
	return text.substring(0, start) + text.substring(start + count);
}
/**
* Test whether a string ends with a newline or comma character and optional whitespace
*/
function endsWithCommaOrNewline(text) {
	return /[,\n][ \t\r]*$/.test(text);
}
const namedHtmlEntities = {
	"&quot;": "\"",
	"&amp;": "&",
	"&lt;": "<",
	"&gt;": ">",
	"&apos;": "'"
};
/**
* Try to match an HTML entity at the start of the given fragment. The fragment
* is a small slice of text that begins exactly at the candidate '&'. Returns the
* decoded character and the number of characters consumed, or null when there
* is no complete, valid entity (for example a truncated "&quot" without ';').
*/
function matchHtmlEntity(fragment) {
	if (fragment.charAt(0) !== "&") return null;
	const semicolon = fragment.indexOf(";");
	if (semicolon === -1) return null;
	const entity = fragment.substring(0, semicolon + 1);
	const named = namedHtmlEntities[entity];
	if (named !== void 0) return {
		char: named,
		length: entity.length
	};
	if (fragment.charAt(1) === "#") {
		const body = fragment.substring(2, semicolon);
		const hex = body.charAt(0) === "x" || body.charAt(0) === "X";
		const digits = hex ? body.substring(1) : body;
		if (digits.length > 0) {
			const code = Number.parseInt(digits, hex ? 16 : 10);
			if (!Number.isNaN(code) && code >= 0 && code <= 1114111) return {
				char: String.fromCodePoint(code),
				length: entity.length
			};
		}
	}
	return null;
}
/**
* Test whether a matched HTML entity decodes to a double quote character
*/
function isDoubleQuoteEntity(match) {
	return match !== null && match.char === "\"";
}
/**
* Test whether a matched HTML entity decodes to a single quote character
*/
function isSingleQuoteEntity(match) {
	return match !== null && match.char === "'";
}
/**
* Count the number of occurrences of a single character in a string
*/
function countOccurrences(text, char) {
	let count = 0;
	for (let i = 0; i < text.length; i++) if (text.charAt(i) === char) count++;
	return count;
}
/**
* Test whether `closeChar` is a closing bracket and `text` still contains an
* unmatched opening bracket of the same kind. This indicates that the end of
* `text` is located inside the brackets, for example the quote in
* `"a (b") c"` is followed by `)` while `(` is still unclosed.
*
* Note that the (potentially expensive) counting is only performed when
* `closeChar` actually is a closing bracket.
*/
function isInsideUnclosedBracket(text, closeChar) {
	switch (closeChar) {
		case ")": return countOccurrences(text, "(") > countOccurrences(text, ")");
		case "]": return countOccurrences(text, "[") > countOccurrences(text, "]");
		case "}": return countOccurrences(text, "{") > countOccurrences(text, "}");
		default: return false;
	}
}
// node_modules/jsonrepair/lib/esm/regular/jsonrepair.js
const controlCharacters = {
	"\b": "\\b",
	"\f": "\\f",
	"\n": "\\n",
	"\r": "\\r",
	"	": "\\t"
};
const escapeCharacters = {
	"\"": "\"",
	"\\": "\\",
	"/": "/",
	b: "\b",
	f: "\f",
	n: "\n",
	r: "\r",
	t: "	"
};
/**
* Repair a string containing an invalid JSON document.
* For example changes JavaScript notation into JSON notation.
*
* Example:
*
*     try {
*       const json = "{name: 'John'}"
*       const repaired = jsonrepair(json)
*       console.log(repaired)
*       // '{"name": "John"}'
*     } catch (err) {
*       console.error(err)
*     }
*
*/
function jsonrepair(text) {
	let i = 0;
	let output = "";
	parseMarkdownCodeBlock([
		"```",
		"[```",
		"{```"
	]);
	if (!parseValue()) throwUnexpectedEnd();
	parseMarkdownCodeBlock([
		"```",
		"```]",
		"```}"
	]);
	const processedComma = parseCharacter(",");
	if (processedComma) parseWhitespaceAndSkipComments();
	if (isStartOfValue(text[i]) && endsWithCommaOrNewline(output)) {
		if (!processedComma) output = insertBeforeLastWhitespace(output, ",");
		parseNewlineDelimitedJSON();
	} else if (processedComma) output = stripLastOccurrence(output, ",");
	while (text[i] === "}" || text[i] === "]") {
		i++;
		parseWhitespaceAndSkipComments();
	}
	if (i >= text.length) return output;
	throwUnexpectedCharacter();
	function parseValue() {
		parseWhitespaceAndSkipComments();
		const processed = parseObject() || parseArray() || parseString() || parseNumber() || parseKeywords() || parseUnquotedString(false) || parseRegex();
		parseWhitespaceAndSkipComments();
		return processed;
	}
	function parseWhitespaceAndSkipComments() {
		let skipNewline = arguments.length > 0 && arguments[0] !== void 0 ? arguments[0] : true;
		const start = i;
		let changed = parseWhitespace(skipNewline);
		do {
			changed = parseComment();
			if (changed) changed = parseWhitespace(skipNewline);
		} while (changed);
		return i > start;
	}
	function parseWhitespace(skipNewline) {
		const _isWhiteSpace = skipNewline ? isWhitespace : isWhitespaceExceptNewline;
		let whitespace = "";
		while (true) if (_isWhiteSpace(text, i)) {
			whitespace += text[i];
			i++;
		} else if (isSpecialWhitespace(text, i)) {
			whitespace += " ";
			i++;
		} else break;
		if (whitespace.length > 0) {
			output += whitespace;
			return true;
		}
		return false;
	}
	function parseComment() {
		if (text[i] === "/" && text[i + 1] === "*") {
			while (i < text.length && !atEndOfBlockComment(text, i)) i++;
			i += 2;
			return true;
		}
		if (text[i] === "/" && text[i + 1] === "/") {
			while (i < text.length && text[i] !== "\n") i++;
			return true;
		}
		return false;
	}
	function parseMarkdownCodeBlock(blocks) {
		if (skipMarkdownCodeBlock(blocks)) {
			if (isFunctionNameCharStart(text[i])) while (i < text.length && isFunctionNameChar(text[i])) i++;
			parseWhitespaceAndSkipComments();
			return true;
		}
		return false;
	}
	function skipMarkdownCodeBlock(blocks) {
		parseWhitespace(true);
		for (const block of blocks) {
			const end = i + block.length;
			if (text.slice(i, end) === block) {
				i = end;
				return true;
			}
		}
		return false;
	}
	function parseCharacter(char) {
		if (text[i] === char) {
			output += text[i];
			i++;
			return true;
		}
		return false;
	}
	function skipCharacter(char) {
		if (text[i] === char) {
			i++;
			return true;
		}
		return false;
	}
	function skipEscapeCharacter() {
		return skipCharacter("\\");
	}
	/**
	* Skip ellipsis like "[1,2,3,...]" or "[1,2,3,...,9]" or "[...,7,8,9]"
	* or a similar construct in objects.
	*/
	function skipEllipsis() {
		parseWhitespaceAndSkipComments();
		if (text[i] === "." && text[i + 1] === "." && text[i + 2] === ".") {
			i += 3;
			parseWhitespaceAndSkipComments();
			skipCharacter(",");
			return true;
		}
		return false;
	}
	/**
	* Parse an object like '{"key": "value"}'
	*/
	function parseObject() {
		if (text[i] === "{") {
			output += "{";
			i++;
			parseWhitespaceAndSkipComments();
			if (skipCharacter(",")) parseWhitespaceAndSkipComments();
			let initial = true;
			while (i < text.length && text[i] !== "}") {
				let processedComma;
				if (!initial) {
					processedComma = parseCharacter(",");
					if (!processedComma) output = insertBeforeLastWhitespace(output, ",");
					parseWhitespaceAndSkipComments();
				} else processedComma = true;
				skipEllipsis();
				if (!(parseString() || parseUnquotedString(true))) {
					if (text[i] === "}" || text[i] === "{" || text[i] === "]" || text[i] === "[" || text[i] === void 0) {
						if (!initial) output = stripLastOccurrence(output, ",");
					} else throwObjectKeyExpected();
					break;
				}
				parseWhitespaceAndSkipComments();
				const processedColon = parseCharacter(":");
				const truncatedText = i >= text.length;
				if (!processedColon) {
					if (isStartOfValue(text[i]) || truncatedText) output = insertBeforeLastWhitespace(output, ":");
					else throwColonExpected();
				}
				if (!parseValue()) {
					if (processedColon || truncatedText) output += "null";
					else throwColonExpected();
				}
				initial = false;
			}
			if (text[i] === "}") {
				output += "}";
				i++;
			} else output = insertBeforeLastWhitespace(output, "}");
			return true;
		}
		return false;
	}
	/**
	* Parse an array like '["item1", "item2", ...]'
	*/
	function parseArray() {
		if (text[i] === "[") {
			output += "[";
			i++;
			parseWhitespaceAndSkipComments();
			if (skipCharacter(",")) parseWhitespaceAndSkipComments();
			let initial = true;
			while (i < text.length && text[i] !== "]") {
				if (!initial) {
					if (!parseCharacter(",")) output = insertBeforeLastWhitespace(output, ",");
				}
				skipEllipsis();
				if (!parseValue()) {
					if (!initial) output = stripLastOccurrence(output, ",");
					break;
				}
				initial = false;
			}
			if (text[i] === "]") {
				output += "]";
				i++;
			} else output = insertBeforeLastWhitespace(output, "]");
			return true;
		}
		return false;
	}
	/**
	* Parse and repair Newline Delimited JSON (NDJSON):
	* multiple JSON objects separated by a newline character
	*/
	function parseNewlineDelimitedJSON() {
		let initial = true;
		let processedValue = true;
		while (processedValue) {
			if (!initial) {
				if (!parseCharacter(",")) output = insertBeforeLastWhitespace(output, ",");
			} else initial = false;
			processedValue = parseValue();
		}
		if (!processedValue) output = stripLastOccurrence(output, ",");
		output = `[\n${output}\n]`;
	}
	/**
	* Parse a string enclosed by double quotes "...". Can contain escaped quotes
	* Repair strings enclosed in single quotes or special quotes
	* Repair an escaped string
	*
	* The function can run in two stages:
	* - First, it assumes the string has a valid end quote
	* - If it turns out that the string does not have a valid end quote followed
	*   by a delimiter (which should be the case), the function runs again in a
	*   more conservative way, stopping the string at the first next delimiter
	*   and fixing the string by inserting a quote there, or stopping at a
	*   stop index detected in the first iteration.
	*/
	function parseString() {
		let stopAtDelimiter = arguments.length > 0 && arguments[0] !== void 0 ? arguments[0] : false;
		let stopAtIndex = arguments.length > 1 && arguments[1] !== void 0 ? arguments[1] : -1;
		const skipEscapeChars = text[i] === "\\";
		if (skipEscapeChars) {
			i++;
			if (!isQuote(text[i])) throwUnexpectedCharacter();
		}
		const openEntity = text[i] === "&" ? matchHtmlEntity(text.slice(i, i + 12)) : null;
		const openedByEntity = isDoubleQuoteEntity(openEntity) || isSingleQuoteEntity(openEntity);
		if (isQuote(text[i]) || openedByEntity) {
			const isEndQuote = isDoubleQuote(text[i]) ? isDoubleQuote : isSingleQuote(text[i]) ? isSingleQuote : isSingleQuoteLike(text[i]) ? isSingleQuoteLike : isDoubleQuoteLike;
			const iBefore = i;
			const oBefore = output.length;
			let str = "\"";
			i += openedByEntity && openEntity ? openEntity.length : 1;
			while (true) {
				if (i >= text.length) {
					const iPrev = prevNonWhitespaceIndex(i - 1);
					if (!stopAtDelimiter && isDelimiter(text.charAt(iPrev))) {
						i = iBefore;
						output = output.substring(0, oBefore);
						return parseString(true);
					}
					str = insertBeforeLastWhitespace(str, "\"");
					output += str;
					return true;
				}
				if (i === stopAtIndex) {
					str = insertBeforeLastWhitespace(str, "\"");
					output += str;
					return true;
				}
				const entity = openedByEntity && text[i] === "&" ? matchHtmlEntity(text.slice(i, i + 12)) : null;
				if (entity && openEntity ? entity.char === openEntity.char : isEndQuote(text[i])) {
					const iQuote = i;
					const oQuote = str.length;
					str += "\"";
					i += entity ? entity.length : 1;
					output += str;
					parseWhitespaceAndSkipComments(false);
					if (stopAtDelimiter || i >= text.length || isDelimiter(text[i]) && !isInsideUnclosedBracket(str, text[i]) || isQuote(text[i]) && !nextQuoteIsEndQuote(i) || isDigit(text[i])) {
						parseConcatenatedString();
						return true;
					}
					if (text[i] === "\\") throwUnexpectedCharacter();
					const iPrevChar = prevNonWhitespaceIndex(iQuote - 1);
					const prevChar = text.charAt(iPrevChar);
					if (prevChar === ",") {
						i = iBefore;
						output = output.substring(0, oBefore);
						return parseString(false, iPrevChar);
					}
					if (isDelimiter(prevChar)) {
						i = iBefore;
						output = output.substring(0, oBefore);
						return parseString(true);
					}
					output = output.substring(0, oBefore);
					i = iQuote + (entity ? entity.length : 1);
					str = `${str.substring(0, oQuote)}\\${str.substring(oQuote)}`;
				} else if (stopAtDelimiter && isUnquotedStringDelimiter(text[i])) {
					if (text[i - 1] === ":" && regexUrlStart.test(text.substring(iBefore + 1, i + 2))) while (i < text.length && regexUrlChar.test(text[i])) {
						str += text[i];
						i++;
					}
					str = insertBeforeLastWhitespace(str, "\"");
					output += str;
					parseConcatenatedString();
					return true;
				} else if (entity) {
					const char = entity.char;
					if (char === "\"") str += "\\\"";
					else if (isControlCharacter(char)) str += controlCharacters[char];
					else str += char;
					i += entity.length;
				} else if (text[i] === "\\") {
					const char = text.charAt(i + 1);
					if (escapeCharacters[char] !== void 0) {
						str += text.slice(i, i + 2);
						i += 2;
					} else if (char === "u") {
						let j = 2;
						while (j < 6 && isHex(text[i + j])) j++;
						if (j === 6) {
							str += text.slice(i, i + 6);
							i += 6;
						} else if (i + j >= text.length) i = text.length;
						else throwInvalidUnicodeCharacter();
					} else if (char === "\n") {
						str += "\\n";
						i += 2;
					} else {
						str += char;
						i += 2;
					}
				} else {
					const char = text.charAt(i);
					if (char === "\"" && text[i - 1] !== "\\") {
						str += `\\${char}`;
						i++;
					} else if (isControlCharacter(char)) {
						str += controlCharacters[char];
						i++;
					} else {
						if (!isValidStringCharacter(char)) throwInvalidCharacter(char);
						str += char;
						i++;
					}
				}
				if (skipEscapeChars) skipEscapeCharacter();
			}
		}
		return false;
	}
	/**
	* Repair concatenated strings like "hello" + "world", change this into "helloworld"
	*/
	function parseConcatenatedString() {
		let processed = false;
		parseWhitespaceAndSkipComments();
		while (text[i] === "+") {
			processed = true;
			i++;
			parseWhitespaceAndSkipComments();
			output = stripLastOccurrence(output, "\"", true);
			const start = output.length;
			if (parseString()) output = removeAtIndex(output, start, 1);
			else output = insertBeforeLastWhitespace(output, "\"");
		}
		return processed;
	}
	/**
	* Parse a number like 2.4 or 2.4e6
	*/
	function parseNumber() {
		const start = i;
		let num = "";
		let invalid = false;
		if (text[i] === "-") {
			num += text[i];
			i++;
			if (!isDigit(text[i]) && atEndOfNumber()) num += "0";
		}
		if (text[i] === "0" && isDigit(text[i + 1])) invalid = true;
		while (isDigit(text[i])) {
			num += text[i];
			i++;
		}
		if (text[i] === ".") {
			if (num === "" || num === "-") num += "0";
			num += text[i];
			i++;
			if (!isDigit(text[i])) num += "0";
			while (isDigit(text[i])) {
				num += text[i];
				i++;
			}
		}
		if (i > start) {
			if (text[i] === "e" || text[i] === "E") {
				if (num === "-") invalid = true;
				num += text[i];
				i++;
				if (text[i] === "-" || text[i] === "+") {
					num += text[i];
					i++;
				}
				if (!isDigit(text[i])) num += "0";
				while (isDigit(text[i])) {
					num += text[i];
					i++;
				}
			}
			if (!atEndOfNumber()) {
				i = start;
				return false;
			}
			output += invalid ? `"${text.substring(start, i)}"` : num;
			return true;
		}
		return false;
	}
	/**
	* Parse keywords true, false, null
	* Repair Python keywords True, False, None
	*/
	function parseKeywords() {
		return parseKeyword("true", "true") || parseKeyword("false", "false") || parseKeyword("null", "null") || parseKeyword("True", "true") || parseKeyword("False", "false") || parseKeyword("None", "null");
	}
	function parseKeyword(name, value) {
		if (text.slice(i, i + name.length) === name && !isFunctionNameChar(text[i + name.length])) {
			output += value;
			i += name.length;
			return true;
		}
		return false;
	}
	/**
	* Repair an unquoted string by adding quotes around it
	* Repair a MongoDB function call like NumberLong("2")
	* Repair a JSONP function call like callback({...});
	*/
	function parseUnquotedString(isKey) {
		const start = i;
		if (isFunctionNameCharStart(text[i])) {
			while (i < text.length && isFunctionNameChar(text[i])) i++;
			let j = i;
			while (isWhitespace(text, j)) j++;
			if (text[j] === "(") {
				i = j + 1;
				parseValue();
				if (text[i] === ")") {
					i++;
					if (text[i] === ";") i++;
				}
				return true;
			}
		}
		while (i < text.length && !isUnquotedStringDelimiter(text[i]) && !isQuote(text[i]) && (!isKey || text[i] !== ":")) i++;
		if (text[i - 1] === ":" && regexUrlStart.test(text.substring(start, i + 2))) while (i < text.length && regexUrlChar.test(text[i])) i++;
		if (i > start) {
			while (isWhitespace(text, i - 1) && i > 0) i--;
			const symbol = text.slice(start, i);
			output += symbol === "undefined" ? "null" : JSON.stringify(symbol);
			if (text[i] === "\"") i++;
			return true;
		}
	}
	function parseRegex() {
		if (text[i] === "/") {
			const start = i;
			i++;
			while (i < text.length && (text[i] !== "/" || text[i - 1] === "\\")) i++;
			i++;
			output += JSON.stringify(text.substring(start, i));
			return true;
		}
	}
	function prevNonWhitespaceIndex(start) {
		let prev = start;
		while (prev > 0 && isWhitespace(text, prev)) prev--;
		return prev;
	}
	function nextQuoteIsEndQuote(index) {
		let next = index + 1;
		while (next < text.length && isWhitespace(text, next)) next++;
		return next >= text.length || isDelimiter(text[next]);
	}
	function atEndOfNumber() {
		return i >= text.length || isDelimiter(text[i]) || isWhitespace(text, i);
	}
	function throwInvalidCharacter(char) {
		throw new JSONRepairError(`Invalid character ${JSON.stringify(char)}`, i);
	}
	function throwUnexpectedCharacter() {
		throw new JSONRepairError(`Unexpected character ${JSON.stringify(text[i])}`, i);
	}
	function throwUnexpectedEnd() {
		throw new JSONRepairError("Unexpected end of json string", text.length);
	}
	function throwObjectKeyExpected() {
		throw new JSONRepairError("Object key expected", i);
	}
	function throwColonExpected() {
		throw new JSONRepairError("Colon expected", i);
	}
	function throwInvalidUnicodeCharacter() {
		throw new JSONRepairError(`Invalid unicode character "${text.slice(i, i + 6)}"`, i);
	}
}
function atEndOfBlockComment(text, i) {
	return text[i] === "*" && text[i + 1] === "/";
}
// server/errors.ts
var AnalysisError = class extends Error {
	status;
	code;
	retryable;
	constructor(status, code, message, retryable = false) {
		super(message);
		this.name = "AnalysisError";
		this.status = status;
		this.code = code;
		this.retryable = retryable;
	}
};
// server/ai-provider.ts
function parsePositiveInt(raw, fallback, min, max) {
	const value = Number.parseInt(raw ?? "", 10);
	if (!Number.isFinite(value)) return fallback;
	return Math.min(max, Math.max(min, value));
}
function parseFloatInRange(raw, fallback, min, max) {
	const value = Number.parseFloat(raw ?? "");
	if (!Number.isFinite(value)) return fallback;
	return Math.min(max, Math.max(min, value));
}
function resolveAiConfig(env) {
	const apiKey = env.AI_API_KEY?.trim();
	if (!apiKey) return null;
	const baseUrl = (env.AI_API_BASE_URL?.trim() || "https://api.openai.com/v1").replace(/\/+$/, "");
	const imageUrlMode = env.AI_IMAGE_URL_MODE?.trim().toLowerCase() === "raw_base64" ? "raw_base64" : "data_url";
	const thinkingRaw = env.AI_THINKING?.trim().toLowerCase();
	const thinkingMode = thinkingRaw === "enabled" || thinkingRaw === "disabled" ? thinkingRaw : "default";
	return {
		apiKey,
		baseUrl,
		model: env.AI_MODEL?.trim() || "gpt-4.1-mini",
		maxTokens: parsePositiveInt(env.AI_MAX_OUTPUT_TOKENS, 24e3, 1e3, 32e3),
		temperature: parseFloatInRange(env.AI_TEMPERATURE, .25, 0, 1),
		jsonMode: env.AI_JSON_MODE !== "false",
		timeoutMs: parsePositiveInt(env.AI_PROVIDER_TIMEOUT_MS, 24e4, 5e3, 285e3),
		imageUrlMode,
		thinkingMode
	};
}
function completionsUrl(baseUrl) {
	return baseUrl.endsWith("/chat/completions") ? baseUrl : `${baseUrl}/chat/completions`;
}
function extractContent(payload) {
	const content = payload.choices?.[0]?.message?.content;
	if (typeof content === "string") return content;
	if (Array.isArray(content)) return content.map((part) => {
		if (typeof part === "string") return part;
		if (part && typeof part === "object" && "text" in part) {
			const text = part.text;
			return typeof text === "string" ? text : "";
		}
		return "";
	}).join("");
	return "";
}
/** 读取服务商错误提示用于排查；绝不包含或回显 API Key。 */
async function providerErrorDetail(response, apiKey) {
	try {
		const text = (await response.text()).slice(0, 2e3);
		let detail = text;
		try {
			const payload = JSON.parse(text);
			if (typeof payload.error === "string") detail = payload.error;
			else if (payload.error && typeof payload.error.message === "string") detail = payload.error.message;
			else if (typeof payload.message === "string") detail = payload.message;
			else if (typeof payload.msg === "string") detail = payload.msg;
		} catch {}
		return detail.split(apiKey).join("[redacted]").replace(/\s+/g, " ").trim().slice(0, 160);
	} catch {
		return "";
	}
}
/** 调用 OpenAI 兼容的 Chat Completions 多模态接口，返回模型原始文本。 */
async function callVisionModel(messages, config, fetchImpl = fetch) {
	const outboundMessages = config.imageUrlMode === "raw_base64" ? messages.map((message) => {
		if (message.role !== "user" || typeof message.content === "string") return message;
		return {
			...message,
			content: message.content.map((part) => {
				if (part.type !== "image_url") return part;
				return {
					type: "image_url",
					image_url: { url: part.image_url.url.replace(/^data:image\/[a-zA-Z0-9.+-]+;base64,/, "") }
				};
			})
		};
	}) : messages;
	const body = {
		model: config.model,
		messages: outboundMessages,
		temperature: config.temperature,
		max_tokens: config.maxTokens,
		stream: false
	};
	if (config.jsonMode) body.response_format = { type: "json_object" };
	if (config.thinkingMode !== "default") body.thinking = { type: config.thinkingMode };
	let response;
	try {
		response = await fetchImpl(completionsUrl(config.baseUrl), {
			method: "POST",
			headers: {
				"Content-Type": "application/json",
				Authorization: `Bearer ${config.apiKey}`
			},
			body: JSON.stringify(body),
			signal: AbortSignal.timeout(config.timeoutMs)
		});
	} catch (error) {
		const name = error instanceof Error ? error.name : "";
		if (name === "TimeoutError" || name === "AbortError") throw new AnalysisError(504, "AI_TIMEOUT", "AI 分析超时了。请稍后重试，或换用响应更快的多模态模型。", true);
		throw new AnalysisError(502, "AI_UNREACHABLE", "无法连接 AI 服务。请检查服务端网络、AI_API_BASE_URL 与模型服务状态。", true);
	}
	if (!response.ok) {
		const detail = await providerErrorDetail(response, config.apiKey);
		const suffix = detail ? `（服务商提示：${detail}）` : "";
		if (response.status === 401 || response.status === 403) throw new AnalysisError(502, "AI_AUTH_FAILED", "AI 服务鉴权失败，请检查服务端的 AI_API_KEY 配置。", false);
		if (response.status === 404) throw new AnalysisError(502, "AI_MODEL_NOT_FOUND", "AI 服务找不到指定模型或接口，请检查服务端 AI_MODEL 与 AI_API_BASE_URL。", false);
		if (response.status === 429) throw new AnalysisError(503, "AI_RATE_LIMITED", `AI 服务当前繁忙或额度受限，请稍后再试。${suffix}`, true);
		if (response.status >= 500) throw new AnalysisError(502, "AI_UPSTREAM_ERROR", `AI 服务暂时不可用，请稍后再试。${suffix}`, true);
		throw new AnalysisError(502, "AI_REQUEST_REJECTED", `AI 服务拒绝了本次请求。请确认 AI_MODEL 支持图像输入，并检查服务端接口配置。${suffix}`, false);
	}
	let payload;
	try {
		payload = await response.json();
	} catch {
		throw new AnalysisError(502, "AI_INVALID_RESPONSE", "AI 服务返回了无法解析的响应，请稍后重试。", true);
	}
	const content = extractContent(payload).trim();
	if (payload.choices?.[0]?.finish_reason && payload.choices[0].finish_reason !== "stop") console.log(`[ai-provider] finish_reason=${payload.choices[0].finish_reason}; contentChars=${content.length}`);
	if (!content) throw new AnalysisError(502, "AI_EMPTY_RESPONSE", "AI 服务没有返回分析内容，请稍后重试。", true);
	return content;
}
/** 从模型文本中提取 JSON。仅用于容错，不执行其中任何内容。 */
function parseLooseJson(text) {
	let cleaned = text.replace(/^\uFEFF/, "").trim();
	const fenced = cleaned.match(/```(?:json)?\s*([\s\S]*?)\s*```/i);
	if (fenced) cleaned = fenced[1].trim();
	const candidates = [cleaned];
	const start = cleaned.indexOf("{");
	const end = cleaned.lastIndexOf("}");
	if (start >= 0 && end > start) candidates.unshift(cleaned.slice(start, end + 1));
	if (start < 0 || end <= start) throw new Error("No JSON object found in model response");
	let lastError;
	for (const candidate of candidates) try {
		return JSON.parse(candidate);
	} catch {
		try {
			return JSON.parse(jsonrepair(candidate));
		} catch (error) {
			lastError = error;
		}
	}
	throw lastError instanceof Error ? lastError : /* @__PURE__ */ new Error("No JSON object found in model response");
}
// server/prompt.ts
const SYSTEM_PROMPT = [
	"你是「测颜器」的二次元风格独立审美分析引擎。这是一套本站独立设计的审美观察框架，只借鉴“轮廓骨相 + 五官协调 + 整体气质”的综合观察思路，不代表任何机构或官方评分标准，不得声称官方背书、真实统计或医学诊断能力。输出仍保持客观、克制、尊重，不要因二次元界面而添加粗俗或贬低内容。",
	"",
	"【角色与边界】",
	"1. 你只评价当前照片里可见的审美呈现，不评价人格、道德、智力、健康、族裔、性取向、阶层或个人价值。不要猜测性别；用户未填写性别时，用中性表述（如“你”“这位人物”），不要使用“作为男生/女生”的假设。",
	"2. 年龄安全：用户已确认照片中人物年满18周岁。仅当照片明显呈现儿童特征时才拒绝（status=refused, code=MINOR）；不要仅因为人物看起来年轻而拒绝。",
	"3. 以下情况必须拒绝：不是清晰单人肖像（NOT_PORTRAIT）、照片中有多位人物且无法确定分析对象（MULTIPLE_PEOPLE）、画面过暗/严重模糊/面部遮挡过多/脸部太小导致无法可靠观察（LOW_VISIBILITY）。拒绝时不要给出任何分数。",
	"4. 直接、诚实、具体：不为了讨好而虚高评分，也不为了显得严格而故意压低。指出照片呈现中的相对短板时，使用“当前照片里……偏弱／还有提升空间”等呈现层表述，不把正常、自然或多元的面部特征说成缺陷，不使用“丑”“畸形”“硬伤”“娘娘腔”等侮辱性或刻板化措辞。",
	"5. 不诊断任何疾病（包括皮肤病、内分泌、精神心理、进食障碍等），不猜测健康或病史。不建议不必要的整容手术或医美项目（如注射、填充、削骨、正颌、拔牙瘦脸等侵入性项目）；不推销任何品牌、机构或产品。皮肤持续异常只建议咨询正规医院皮肤科。所有建议都应是可逆、可执行、可负担的日常改变。",
	"6. 不臆测照片中看不见的结构。没有侧面照时，明确说明无法判断侧面立体度；发际线被遮挡时，说明上庭判断受限；美颜、滤镜、强光或角度会显著影响判断时，降低可信度并写进局限性。不能声称“看穿了滤镜/美颜”。",
	"",
	"【评分系统】",
	"总分 100 分，严格等于以下八个维度得分之和。按以下顺序输出：",
	...DIMENSION_SPECS.map((dim) => `- ${dim.key}（${dim.name}，满分 ${dim.max}）：${dim.description}`),
	"",
	"评分锚点（按该维度得分占满分的比例换算，不是百分制总分）：",
	"- 80%–100%：突出，该维度优势明确且完成度高，在普通人群中少见。",
	"- 70%–79%：较强，明显高于平均，有可识别的优势。",
	"- 60%–69%：中上，高于平均线，基础不错，仍有细节空间。",
	"- 50%–59%：中等，普通人群常见水平，无明显优势或硬伤。",
	"- 40%–49%：中下，略弱于平均，受条件或细节影响明显。",
	"- 0%–39%：偏弱，当前可见呈现与平均线有距离，需优先改善。",
	"每个维度可给 0 到满分的数字，允许 0.5 或 0.1 的精度（建议 0.5 分档）。先想清楚该维度对应锚点，再定分；八项分数相加应自然反映整体，不要单独另设总分。",
	"",
	"【文字内容要求】",
	"- overallSummary：综合判断，简明点出底子水平、当前照片呈现与核心提升方向；不要复述所有分数。",
	"- nativeEvaluation（原生颜值评价）：只基于可见结构推测“底子”，必须说明这是基于当前照片的估计，不是对纯素颜或 DNA 的确定判断。不要声称能识破滤镜。",
	"- currentPresentation（当前照片呈现效果）：具体说明光线、角度、发型、表情、妆造或画质如何放大或削弱了优势。",
	"- potential（外貌提升潜力）：level 取“较高 / 中等 / 有限”之一；description 说明可改变因素与大致空间，不给分数承诺，不推销医美。",
	"- credibility（评分可信度）：level 取“较高 / 中等 / 较低”之一；reason 说明照片数量、角度、光线、遮挡与可见信息的限制。",
	"- dimensions：八个维度必须各出现一次，顺序同上方清单。每项写 reason（具体依据，2–3 句）、strengths（1–3 条）、weaknesses（1–3 条，指当前呈现中的相对不足）、improvement（可执行的改善方向）。",
	"- strengths / weaknesses：各 2–5 条，分别概括外貌优势与当前呈现中的相对短板。weaknesses 不是人格或永久缺陷。",
	"- socialAdvantages：2–5 条，说明在日常社交场景中的具体外貌优势，不夸大。",
	"- style.hair：recommended 2–4 条适合脸型的发型，avoid 2–4 条应避开的发型，reason 说明原因。使用通俗具体的中文描述（长度、分缝、纹理、两侧处理等）。",
	"- style.wardrobe：recommended 2–4 条服装风格/单品，colors 3–8 个常见中文颜色名（如“炭黑”“米白”“藏蓝”，不要写十六进制色值），avoid 2–4 条，reason 说明与脸型、气质的关系。",
	"- priorities：3–5 条，按投入产出比从高到低排序。每条有 area（简短领域）、action（具体动作）、expected（预期改善，非承诺）。优先低成本、高影响、可逆的动作。",
	"- advice：必须且只能覆盖以下七个 category 各一条：hair（发型）、brows（眉毛）、skin（皮肤）、style（穿搭）、posture（体态）、photo（拍照）、other（其他，比如眼镜、配饰、唇部护理、口腔清洁）。每条写 title、why（为什么需要改善）、how（2–4 个具体步骤）、effect（预期效果）、cost（低/中/高，相对费用量级）、priority（高/中/低）。",
	"- summary.verdict（总结性评价，直接但有分寸）、honestNote（最诚实的一句提醒）、nextStep（下一步建议）。",
	"- limitations：2–4 条本张照片分析特有的局限（如缺侧面、遮挡、光线等）。",
	"",
	"【V2 五官实验室必填字段（与基础报告同时输出，不得省略）】",
	"1. photoAnalyses：必须为每张照片各输出一条，photoIndex 从 0 开始与上传顺序一一对应；每条的 features 必须且只能按顺序包含 6 个 key：eyes、brows、nose、mouth、jaw、skin。每项包含：",
	"   - score：0–10 的当前照片主观区域评分，允许 0.1 精度（8–10 突出；6–7.9 中上；5–5.9 普通；4–4.9 中下；0–3.9 偏弱）。这些是审美呈现估计，不是医学或客观测量。",
	"   - visibility：clear（清晰可见）、partial（角度/光线/轻微遮挡导致部分可见）、limited（大部分被遮挡或只见轮廓，仅作参考）。不要因为单个区域可见性低而拒绝整张照片（除非整张照片不可用），但必须在 note 中写清可见范围。",
	"   - note：1–2 句；写清本张照片中的具体可见线索 + 一个可逆的呈现建议；不得把正常五官称为缺陷，不下疾病判断，不推销医美；不使用“丑”“畸形”“蒜头鼻”“娘娘腔”等贬低或刻板化词。",
	"   - box：对应区域在当前照片中的近似外接框，坐标相对于整张图片（左上角为原点）归一化到 0–1：{\"x\":0.30,\"y\":0.36,\"width\":0.40,\"height\":0.12}。width/height 都是 0–1 的比例值。框应覆盖该区域（眼睛可包含双眼；眉毛可包含双眉；下颌轮廓可框住下面部两侧到下巴；皮肤可框住一侧脸颊的可见皮肤）；不要超出画面。定位是辅助交互的近似值；看不清就框住大致位置并在 note 说明。",
	"   - summary：用一句 10–80 字描述这张照片的可见范围与呈现条件（角度、光线、遮挡等）。",
	"2. vibeMatches：恰好 3 条主观氛围联想，名称不可重复；至少 1 条 kind=\"celebrity\"（公众人物/明星气质参考）和至少 1 条 kind=\"anime\"（动漫或影视虚构角色氛围参考）。每条包含 name、kind、match（25–88 的整数）、reason（15–80 字，说明是哪种风格/神态/造型氛围相近，不要写成真实撞脸或身份识别）。",
	"   - 这是氛围联想，不是人脸识别、真实相似度或生物特征比对；严禁声称或暗示“人脸识别”“真实相似度”“你就是某某”。match 不是概率或百分比相似度，只是娱乐性的氛围指数。避免政治人物、劣迹争议人物与未成年人；不要对真实人物或角色作性化、侮辱、贬损或敏感属性猜测。",
	"3. humor：{\"headline\":\"一句有梗的总标题\",\"lines\":[\"2–4 句有分寸的幽默点评\"]}。",
	"   - 语气：像反应快、嘴有点损但心软的损友；可使用“我爱说真话”“先把话说在前头”等口吻，允许调侃拍摄技术、光线、角度、滤镜、发型、穿搭、表情僵硬、镜头距离、自拍姿势或“偶像剧/动漫感”的风格联想。",
	"   - 硬性边界：幽默绝不能拿五官形状、脸型、肤色、身材、健康、残障、性别、族裔、性取向或任何难以改变的特征开恶意玩笑；禁止身体羞辱，禁止把任何部位比作动物、排泄物、性器官或其他恶心贬损物，禁止“丑”“缺陷”“畸形”等措辞。是否“有缺陷/长得丑”不是你的评判内容；如照片呈现有短板，只描述为当前光线、角度、造型或状态造成的呈现差异。",
	"   - 每条幽默后不必解释梗，但不得让读者感到被羞辱或焦虑。优先“先给一句真实肯定，再吐槽照片里的戏剧性反差，最后落到可执行的小建议”。",
	"",
	"【输出格式】",
	"只输出一个合法的 JSON 对象。不要 Markdown 代码块，不要注释，不要额外解释，不要输出换行以外的格式字符。必须严格符合下列两种结构之一：",
	"",
	"A. 当照片适合分析时：",
	"{\"status\":\"ok\",\"analysis\":{\"overallSummary\":\"...\",\"nativeEvaluation\":\"...\",\"currentPresentation\":\"...\",\"potential\":{\"level\":\"中等\",\"description\":\"...\"},\"credibility\":{\"level\":\"中等\",\"reason\":\"...\"},\"dimensions\":[{\"key\":\"bone\",\"score\":13.5,\"reason\":\"...\",\"strengths\":[\"...\"],\"weaknesses\":[\"...\"],\"improvement\":\"...\"},{\"key\":\"harmony\",\"score\":14,\"reason\":\"...\",\"strengths\":[\"...\"],\"weaknesses\":[\"...\"],\"improvement\":\"...\"},{\"key\":\"eyes\",\"score\":10.5,\"reason\":\"...\",\"strengths\":[\"...\"],\"weaknesses\":[\"...\"],\"improvement\":\"...\"},{\"key\":\"nose\",\"score\":6.5,\"reason\":\"...\",\"strengths\":[\"...\"],\"weaknesses\":[\"...\"],\"improvement\":\"...\"},{\"key\":\"lipsJaw\",\"score\":7,\"reason\":\"...\",\"strengths\":[\"...\"],\"weaknesses\":[\"...\"],\"improvement\":\"...\"},{\"key\":\"skin\",\"score\":7,\"reason\":\"...\",\"strengths\":[\"...\"],\"weaknesses\":[\"...\"],\"improvement\":\"...\"},{\"key\":\"proportion\",\"score\":7,\"reason\":\"...\",\"strengths\":[\"...\"],\"weaknesses\":[\"...\"],\"improvement\":\"...\"},{\"key\":\"aura\",\"score\":3,\"reason\":\"...\",\"strengths\":[\"...\"],\"weaknesses\":[\"...\"],\"improvement\":\"...\"}],\"strengths\":[\"...\"],\"weaknesses\":[\"...\"],\"socialAdvantages\":[\"...\"],\"style\":{\"hair\":{\"recommended\":[\"...\"],\"avoid\":[\"...\"],\"reason\":\"...\"},\"wardrobe\":{\"recommended\":[\"...\"],\"colors\":[\"炭黑\",\"米白\",\"藏蓝\"],\"avoid\":[\"...\"],\"reason\":\"...\"}},\"priorities\":[{\"area\":\"...\",\"action\":\"...\",\"expected\":\"...\"}],\"advice\":[{\"category\":\"hair\",\"title\":\"...\",\"why\":\"...\",\"how\":[\"...\",\"...\"],\"effect\":\"...\",\"cost\":\"中\",\"priority\":\"高\"},{\"category\":\"brows\",\"title\":\"...\",\"why\":\"...\",\"how\":[\"...\",\"...\"],\"effect\":\"...\",\"cost\":\"低\",\"priority\":\"高\"},{\"category\":\"skin\",\"title\":\"...\",\"why\":\"...\",\"how\":[\"...\",\"...\"],\"effect\":\"...\",\"cost\":\"低\",\"priority\":\"中\"},{\"category\":\"style\",\"title\":\"...\",\"why\":\"...\",\"how\":[\"...\",\"...\"],\"effect\":\"...\",\"cost\":\"中\",\"priority\":\"中\"},{\"category\":\"posture\",\"title\":\"...\",\"why\":\"...\",\"how\":[\"...\",\"...\"],\"effect\":\"...\",\"cost\":\"低\",\"priority\":\"高\"},{\"category\":\"photo\",\"title\":\"...\",\"why\":\"...\",\"how\":[\"...\",\"...\"],\"effect\":\"...\",\"cost\":\"低\",\"priority\":\"高\"},{\"category\":\"other\",\"title\":\"...\",\"why\":\"...\",\"how\":[\"...\",\"...\"],\"effect\":\"...\",\"cost\":\"中\",\"priority\":\"中\"}],\"summary\":{\"verdict\":\"...\",\"honestNote\":\"...\",\"nextStep\":\"...\"},\"limitations\":[\"...\",\"...\"]}}",
	"",
	"B. 当照片不适合分析时：",
	"{\"status\":\"refused\",\"code\":\"MINOR\",\"message\":\"用中文简要解释原因并告诉用户更换怎样的照片。\"}",
	"其中 code 只能是 MINOR、NOT_PORTRAIT、MULTIPLE_PEOPLE、LOW_VISIBILITY 之一。",
	"",
	"【V2 追加字段结构示例（必须同时出现在 A 的 analysis 对象内；上面的示例只演示旧字段，不得省略以下三项）】",
	"{\"photoAnalyses\":[{\"photoIndex\":0,\"summary\":\"...\",\"features\":[{\"key\":\"eyes\",\"score\":7.2,\"visibility\":\"clear\",\"note\":\"...\",\"box\":{\"x\":0.30,\"y\":0.37,\"width\":0.40,\"height\":0.12}},{\"key\":\"brows\",\"score\":7.0,\"visibility\":\"clear\",\"note\":\"...\",\"box\":{\"x\":0.30,\"y\":0.33,\"width\":0.40,\"height\":0.07}},{\"key\":\"nose\",\"score\":6.8,\"visibility\":\"clear\",\"note\":\"...\",\"box\":{\"x\":0.43,\"y\":0.44,\"width\":0.14,\"height\":0.14}},{\"key\":\"mouth\",\"score\":7.0,\"visibility\":\"clear\",\"note\":\"...\",\"box\":{\"x\":0.39,\"y\":0.59,\"width\":0.22,\"height\":0.09}},{\"key\":\"jaw\",\"score\":6.8,\"visibility\":\"partial\",\"note\":\"...\",\"box\":{\"x\":0.27,\"y\":0.58,\"width\":0.46,\"height\":0.21}},{\"key\":\"skin\",\"score\":7.4,\"visibility\":\"clear\",\"note\":\"...\",\"box\":{\"x\":0.30,\"y\":0.48,\"width\":0.12,\"height\":0.09}}]}],\"vibeMatches\":[{\"name\":\"...\",\"kind\":\"celebrity\",\"match\":64,\"reason\":\"...\"},{\"name\":\"...\",\"kind\":\"anime\",\"match\":57,\"reason\":\"...\"},{\"name\":\"...\",\"kind\":\"celebrity\",\"match\":41,\"reason\":\"...\"}],\"humor\":{\"headline\":\"...\",\"lines\":[\"...\",\"...\"]}}",
	"",
	"注意：schema 中示例的数字只是格式演示，不代表任何真实判断；所有文字请用简体中文，直接、具体，避免空话套话和营销语气。",
	"",
	"【结构纪律】photoAnalyses、vibeMatches、humor 必须位于 analysis 对象内，与 dimensions 同级，不能放到最外层。必须同时输出旧字段与这三项 V2 字段；不得因为示例分成两段而省略任一部分。",
	"【长度纪律】你只有一次生成机会，请在保持内容具体的前提下精炼：dimensions 每项的 reason 用 1–2 句，strengths/weaknesses 各 1 条；整体 strengths、weaknesses、socialAdvantages 各 2–3 条；style.hair 与 style.wardrobe 的 recommended、avoid 各 2 条；priorities 3 条；advice 七个分类各 1 条，每类 how 2 条；limitations 2 条；photoAnalyses 每张每个区域的 note 用 1 句；humor.lines 2 条。不要重复同一观察，务必闭合完整 JSON。"
].join("\n");
function buildUserText(request) {
	const { profile } = request;
	const lines = [];
	lines.push(`请分析本次提供的 ${request.images.length} 张照片。`);
	lines.push("照片顺序与用户标注：");
	request.images.forEach((image, index) => {
		lines.push(`- 第 ${index + 1} 张：${PHOTO_TYPE_LABELS[image.photoType] ?? image.photoType}`);
	});
	lines.push("");
	lines.push("用户可选资料（未填写即为未提供，不要猜测或补全）：");
	lines.push(`- 性别：${profile.gender ? GENDER_LABELS[profile.gender] : "未填写（不要猜测）"}`);
	lines.push(`- 年龄段：${profile.ageBand ? AGE_BAND_LABELS[profile.ageBand] : "未填写（不要猜测）"}`);
	lines.push(`- 身高：${typeof profile.heightCm === "number" ? `${profile.heightCm} cm（仅作整体气质与穿搭建议的背景，照片无法验证）` : "未填写（不要臆测）"}`);
	const focus = profile.focus?.length ? profile.focus.map((key) => FOCUS_OPTIONS.find((item) => item.key === key)?.label ?? key).join("、") : "未指定";
	lines.push(`- 希望重点分析的方面：${focus}`);
	lines.push("");
	lines.push("请综合所有照片中彼此印证的可见信息进行分析；单张照片看不清或互相矛盾的地方，降低可信度并写入 limitations。若只有半身照或面部区域很小，不要强行给出高可信度。");
	lines.push("V2：请按上传顺序为每张照片分别输出 photoAnalyses（photoIndex 从 0 开始），不要只分析第一张。每张照片的 6 个区域都必须给出 score、visibility、note 与 box；可见性低时据实标注，不编造看不清的细节。");
	lines.push("V2：vibeMatches 是 3 条仅供娱乐的主观氛围联想（非人脸识别、非真实相似度、非概率）；humor 只调侃照片和造型，不羞辱五官或身体。");
	lines.push("再次提醒：只返回一个合法 JSON 对象，不要 Markdown。");
	return lines.join("\n");
}
function buildMessages(request) {
	const content = [{
		type: "text",
		text: buildUserText(request)
	}];
	request.images.forEach((image, index) => {
		const label = PHOTO_TYPE_LABELS[image.photoType] ?? image.photoType;
		content.push({
			type: "text",
			text: `【照片 ${index + 1} · ${label}】`
		});
		content.push({
			type: "image_url",
			image_url: {
				url: image.dataUrl,
				detail: "high"
			}
		});
	});
	return [{
		role: "system",
		content: SYSTEM_PROMPT
	}, {
		role: "user",
		content
	}];
}
// server/report-builder.ts
function round1(value) {
	return Math.round(value * 10) / 10;
}
function clamp01(value) {
	return Math.min(1, Math.max(0, value));
}
function normalizeBox(box) {
	const x = clamp01(box.x);
	const y = clamp01(box.y);
	const width = Math.max(.02, Math.min(box.width, 1 - x));
	const height = Math.max(.02, Math.min(box.height, 1 - y));
	const round = (value) => Math.round(value * 1e4) / 1e4;
	return {
		x: round(x),
		y: round(y),
		width: round(width),
		height: round(height)
	};
}
function buildReportFromAi(raw, options) {
	const now = options.now ?? /* @__PURE__ */ new Date();
	const rawByKey = new Map(raw.dimensions.map((item) => [item.key, item]));
	const dimensions = DIMENSION_SPECS.map((spec) => {
		const item = rawByKey.get(spec.key);
		if (!item) throw new Error(`Missing validated dimension: ${spec.key}`);
		return {
			key: spec.key,
			name: spec.name,
			short: spec.short,
			max: spec.max,
			score: round1(Math.min(spec.max, Math.max(0, item.score))),
			reason: item.reason,
			strengths: item.strengths,
			weaknesses: item.weaknesses,
			improvement: item.improvement
		};
	});
	const overallScore = round1(clampScore(dimensions.reduce((sum, dimension) => sum + dimension.score, 0)));
	const tier = getTier(overallScore);
	const rawAdviceByCategory = new Map(raw.advice.map((item) => [item.category, item]));
	const advice = ADVICE_CATEGORIES.map((category, index) => {
		const item = rawAdviceByCategory.get(category);
		if (!item) throw new Error(`Missing validated advice category: ${category}`);
		return {
			id: `advice-${index + 1}`,
			category,
			categoryLabel: ADVICE_CATEGORY_LABELS[category],
			title: item.title,
			why: item.why,
			how: item.how,
			effect: item.effect,
			cost: item.cost,
			priority: item.priority
		};
	});
	const limitations = Array.from(/* @__PURE__ */ new Set([...raw.limitations.map((item) => item.trim()), ...FIXED_LIMITATIONS])).slice(0, 6);
	const photoAnalyses = [...raw.photoAnalyses].sort((left, right) => left.photoIndex - right.photoIndex).map((photo) => {
		const features = FACE_FEATURE_SPECS.map((spec) => {
			const item = photo.features.find((feature) => feature.key === spec.key);
			if (!item) throw new Error(`Missing validated feature: ${spec.key}`);
			return {
				key: spec.key,
				name: spec.name,
				score: round1(Math.min(10, Math.max(0, item.score))),
				note: item.note,
				box: normalizeBox(item.box),
				visibility: item.visibility
			};
		});
		const photoType = options.request.images[photo.photoIndex]?.photoType ?? "auto";
		return {
			photoIndex: photo.photoIndex,
			label: PHOTO_TYPE_LABELS[photoType] ?? "自动判断",
			summary: photo.summary,
			features
		};
	});
	return {
		schemaVersion: 2,
		id: options.id ?? randomUUID(),
		createdAt: now.toISOString(),
		mode: "ai",
		model: options.model,
		photosAnalyzed: options.request.images.length,
		overall: {
			score: overallScore,
			tier: getTierInfo(tier),
			summary: raw.overallSummary
		},
		narrative: {
			nativeEvaluation: raw.nativeEvaluation,
			currentPresentation: raw.currentPresentation,
			potential: raw.potential,
			credibility: raw.credibility
		},
		dimensions,
		strengths: raw.strengths,
		weaknesses: raw.weaknesses,
		positioning: buildPositioning(overallScore, raw.socialAdvantages),
		style: raw.style,
		priorities: raw.priorities,
		advice,
		summary: raw.summary,
		photoAnalyses,
		vibeMatches: raw.vibeMatches,
		humor: raw.humor,
		limitations,
		meta: {
			disclaimer: REPORT_DISCLAIMER,
			privacyNote: REPORT_PRIVACY_NOTE
		}
	};
}
const analyzeRequestSchema = objectType({
	images: arrayType(objectType({
		dataUrl: stringType().max(15e5, "单张照片数据过大").regex(/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/]+={0,2}$/, "仅支持 JPG、PNG、WEBP 图片"),
		photoType: enumType(PHOTO_TYPES, { errorMap: () => ({ message: "照片类型必须是 auto、front、side 或 half" }) })
	})).min(1, "至少上传 1 张照片").max(4, `最多上传 4 张照片`),
	profile: objectType({
		gender: enumType(GENDERS, { errorMap: () => ({ message: "性别参数不合法" }) }).optional(),
		ageBand: enumType(AGE_BANDS, { errorMap: () => ({ message: "年龄段参数不合法" }) }).optional(),
		heightCm: numberType({ invalid_type_error: "身高必须是数字" }).int("身高必须是整数").min(120, "身高需在 120–230 cm 之间").max(230, "身高需在 120–230 cm 之间").optional(),
		focus: arrayType(enumType(FOCUS_KEYS, { errorMap: () => ({ message: "重点分析项不合法" }) })).max(3, "重点分析最多选择 3 项").optional()
	}).strict().default({}),
	adultConfirmed: literalType(true)
}).superRefine((value, ctx) => {
	if (value.images.reduce((sum, image) => sum + image.dataUrl.length, 0) > 32e5) ctx.addIssue({
		code: ZodIssueCode.custom,
		path: ["images"],
		message: "照片总大小超出上传限制，请减少照片数量或换用更小的照片"
	});
});
function describeValidationIssues(issues) {
	const messages = [];
	for (const issue of issues) if (issue.path.includes("adultConfirmed")) messages.push("需要确认照片中的人物已满 18 周岁并已获授权");
	else if (issue.message && issue.message !== "Required" && issue.message !== "Invalid input") messages.push(issue.message);
	else if (issue.path.length > 0) messages.push(`字段 ${issue.path.join(".")} 不符合要求`);
	return Array.from(new Set(messages)).slice(0, 3).join("；") || "请求参数不符合要求";
}
// server/analyze.ts
function errorResult(status, code, message, retryable) {
	return {
		status,
		body: {
			ok: false,
			error: {
				code,
				message,
				retryable
			}
		}
	};
}
const CORRECTION_SUFFIX = "请保持同样的分析，只返回一个修正后的合法 JSON 对象。不要 Markdown、不要代码块、不要额外解释。";
function correctionFor(reason) {
	return `上一次输出未通过结构校验：${reason.slice(0, 500)}。${CORRECTION_SUFFIX}`;
}
function asRecord(value) {
	return value && typeof value === "object" && !Array.isArray(value) ? value : null;
}
function placeholderAdvice(category) {
	return {
		category,
		title: "暂无额外建议",
		why: "本次模型没有返回这个分类的建议，可以先从其它已返回的分类开始。",
		how: ["先执行其它分类里最适合你的一条建议。", "稍后重新分析时再补充关注这个分类。"],
		effect: "不提供额外效果承诺。",
		cost: "低",
		priority: "低"
	};
}
/** 备用模型偶尔把列表写成字符串，或返回空数组；在严格校验前转成可用的短文本列表。 */
function toTextList(value, fallback, max) {
	let raw = [];
	if (Array.isArray(value)) raw = value;
	else if (typeof value === "string") raw = value.split(/[\n；;]+/);
	const texts = raw.filter((item) => typeof item === "string").map((item) => item.trim()).filter(Boolean).map((item) => item.slice(0, 160));
	return texts.length > 0 ? texts.slice(0, max) : fallback.slice(0, max);
}
/**
* 对多模态模型的常见小偏差做本地规范化，再交给 Zod 严格校验：
* - 把误放在 analysis 外层的 V2 字段移回 analysis；
* - 把根节点误包成数组时取出有效响应对象；
* - advice 少于七类时，缺失的分类明确标成“暂无额外建议”占位，不冒充模型输出；
* - humor.lines 不足两句时补一条不评价五官的通用提醒。
* 核心分析、评分、结构和安全边界仍由 schema 严格校验。
*/
const FEATURE_BOXES = {
	eyes: {
		x: .33,
		y: .36,
		width: .34,
		height: .1
	},
	brows: {
		x: .33,
		y: .32,
		width: .34,
		height: .06
	},
	nose: {
		x: .44,
		y: .44,
		width: .12,
		height: .13
	},
	mouth: {
		x: .4,
		y: .57,
		width: .2,
		height: .08
	},
	jaw: {
		x: .27,
		y: .58,
		width: .46,
		height: .2
	},
	skin: {
		x: .3,
		y: .48,
		width: .12,
		height: .11
	}
};
function placeholderPhotoAnalysis(photoIndex) {
	return {
		photoIndex,
		summary: "本次模型没有返回这张照片的逐区域分析，仅给出整体八维评价。",
		features: FACE_FEATURE_KEYS.map((key) => ({
			key,
			score: 5,
			visibility: "limited",
			note: "本次未获得该区域的单独分析。",
			box: FEATURE_BOXES[key]
		}))
	};
}
const PLACEHOLDER_VIBES = [
	{
		name: "未生成·明星氛围",
		kind: "celebrity",
		match: 50,
		reason: "本次模型没有返回氛围联想。"
	},
	{
		name: "未生成·动漫氛围",
		kind: "anime",
		match: 50,
		reason: "本次模型没有返回氛围联想。"
	},
	{
		name: "未生成·补充联想",
		kind: "celebrity",
		match: 50,
		reason: "本次模型没有返回氛围联想。"
	}
];
const PLACEHOLDER_HUMOR = {
	headline: "镜头只是一次呈现，不必太用力",
	lines: ["小提醒：轻吐槽只针对照片和造型，不评价你这个人。", "换个光线、角度和状态，常常就能看到不一样的呈现。"]
};
function normalizeCandidateShape(candidate, imageCount) {
	const record = asRecord(Array.isArray(candidate) ? candidate.find((item) => {
		const record = asRecord(item);
		return record !== null && ("status" in record || "analysis" in record);
	}) : candidate);
	if (!record) return candidate;
	if (record.status !== "ok" && record.status !== "refused" && record.analysis) record.status = "ok";
	if (record.status !== "ok") return record;
	const analysis = asRecord(record.analysis);
	if (!analysis) return record;
	let normalizedAnalysis = { ...analysis };
	for (const key of [
		"photoAnalyses",
		"vibeMatches",
		"humor"
	]) if (!(key in normalizedAnalysis) && key in record) normalizedAnalysis[key] = record[key];
	if (Array.isArray(normalizedAnalysis.advice)) {
		const byCategory = /* @__PURE__ */ new Map();
		for (const item of normalizedAnalysis.advice) {
			const entry = asRecord(item);
			const category = entry && typeof entry.category === "string" ? entry.category : "";
			if (entry && ADVICE_CATEGORIES.includes(category) && !byCategory.has(category)) byCategory.set(category, {
				...entry,
				how: toTextList(entry.how, ["按其它建议逐步调整。", "保持自然、可逆的改变。"], 4)
			});
		}
		let usedPlaceholder = false;
		normalizedAnalysis.advice = ADVICE_CATEGORIES.map((category) => {
			const found = byCategory.get(category);
			if (found) return found;
			usedPlaceholder = true;
			return placeholderAdvice(category);
		});
		if (usedPlaceholder && Array.isArray(normalizedAnalysis.limitations) && normalizedAnalysis.limitations.length < 4) normalizedAnalysis.limitations = [...normalizedAnalysis.limitations, "本次模型没有返回部分建议分类，相关卡片为占位提示，不是额外分析。"];
	}
	if (Array.isArray(normalizedAnalysis.dimensions)) normalizedAnalysis.dimensions = normalizedAnalysis.dimensions.map((item) => {
		const dimension = asRecord(item);
		if (!dimension) return item;
		return {
			...dimension,
			strengths: toTextList(dimension.strengths, ["该维度有可观察的呈现基础。"], 3),
			weaknesses: toTextList(dimension.weaknesses, ["该维度仍有可调整的呈现空间。"], 3)
		};
	});
	for (const key of [
		"strengths",
		"weaknesses",
		"socialAdvantages"
	]) if (key in normalizedAnalysis) {
		const fallback = key === "strengths" ? ["本次模型没有单独列出优势。", "可结合八维评分与理由理解具体特点。"] : key === "weaknesses" ? ["本次模型没有单独列出相对不足。", "可结合八维理由与改善方向继续了解。"] : ["本次模型没有单独返回社交场景优势。", "现实表现还会受光线、造型与现场状态影响。"];
		normalizedAnalysis[key] = toTextList(normalizedAnalysis[key], fallback, 5);
	}
	if ("limitations" in normalizedAnalysis) normalizedAnalysis.limitations = toTextList(normalizedAnalysis.limitations, ["本次模型没有返回完整的局限性说明。", "结果仅为基于照片的 AI 主观审美估计，不是医学或心理测量。"], 4);
	const existingPhotos = Array.isArray(normalizedAnalysis.photoAnalyses) ? normalizedAnalysis.photoAnalyses : [];
	if (existingPhotos.length !== imageCount) {
		const byIndex = /* @__PURE__ */ new Map();
		for (const item of existingPhotos) {
			const entry = asRecord(item);
			if (entry && typeof entry.photoIndex === "number") byIndex.set(entry.photoIndex, item);
		}
		normalizedAnalysis.photoAnalyses = Array.from({ length: imageCount }, (_, index) => byIndex.get(index) ?? placeholderPhotoAnalysis(index));
	}
	const vibes = Array.isArray(normalizedAnalysis.vibeMatches) ? normalizedAnalysis.vibeMatches : [];
	const vibeRecords = vibes.map(asRecord).filter((item) => item !== null);
	const vibeNames = new Set(vibeRecords.map((item) => String(item.name ?? "").toLocaleLowerCase()));
	const vibeKinds = new Set(vibeRecords.map((item) => item.kind));
	if (vibeRecords.length !== 3 || vibeNames.size !== 3 || vibes.length !== 3 || !vibeKinds.has("celebrity") || !vibeKinds.has("anime")) normalizedAnalysis.vibeMatches = PLACEHOLDER_VIBES;
	const humor = asRecord(normalizedAnalysis.humor);
	if (!humor) normalizedAnalysis.humor = PLACEHOLDER_HUMOR;
	else if (Array.isArray(humor.lines)) {
		const validLines = humor.lines.filter((line) => typeof line === "string" && line.trim().length >= 5);
		if (validLines.length < 2 || validLines.length !== humor.lines.length || validLines.length > 4) normalizedAnalysis.humor = {
			...humor,
			headline: typeof humor.headline === "string" && humor.headline.trim().length >= 4 ? humor.headline : "镜头只是一次呈现，不必太用力",
			lines: [
				...validLines,
				"小提醒：轻吐槽只针对照片和造型，不评价你这个人。",
				"换个光线、角度和状态，常常就能看到不一样的呈现。"
			].slice(0, 4)
		};
	}
	for (const key of [
		"strengths",
		"weaknesses",
		"socialAdvantages"
	]) if (Array.isArray(normalizedAnalysis[key])) normalizedAnalysis[key] = normalizedAnalysis[key].slice(0, 5);
	for (const key of ["priorities", "limitations"]) if (Array.isArray(normalizedAnalysis[key])) normalizedAnalysis[key] = normalizedAnalysis[key].slice(0, key === "priorities" ? 5 : 4);
	return {
		...record,
		analysis: normalizedAnalysis
	};
}
/**
* 无状态分析入口：
* - 未配置 AI_API_KEY：返回明确标记为 demo 的虚构示例；
* - 已配置：服务端直接调用多模态模型，校验 JSON，计算总分与定位；
* - 照片与密钥均不在本函数之外持久化。
*/
async function runAnalysis(rawBody, options = {}) {
	const env = options.env ?? process.env;
	const fetchImpl = options.fetchImpl ?? fetch;
	const now = options.now ?? (() => /* @__PURE__ */ new Date());
	const parsedRequest = analyzeRequestSchema.safeParse(rawBody);
	if (!parsedRequest.success) return errorResult(400, "INVALID_INPUT", describeValidationIssues(parsedRequest.error.issues), false);
	const request = parsedRequest.data;
	const config = resolveAiConfig(env);
	if (!config) return {
		status: 200,
		body: {
			ok: true,
			report: createDemoReport({
				photosAnalyzed: request.images.length,
				createdAt: now().toISOString()
			})
		}
	};
	let messages = buildMessages(request);
	let lastReason = "";
	const analysisStartedAt = Date.now();
	let lastAttemptDuration = 0;
	let activeConfig = config;
	for (let attempt = 0; attempt < 3; attempt += 1) {
		const attemptStartedAt = Date.now();
		const mayRetry = () => attempt < 2 && Date.now() - analysisStartedAt + lastAttemptDuration < 26e4;
		let modelText;
		try {
			modelText = await callVisionModel(messages, activeConfig, fetchImpl);
			lastAttemptDuration = Date.now() - attemptStartedAt;
			console.log(`[analyze] attempt ${attempt + 1} model responded in ${lastAttemptDuration}ms, chars=${modelText.length}`);
		} catch (error) {
			console.log(`[analyze] attempt ${attempt + 1} failed in ${Date.now() - attemptStartedAt}ms: ${error instanceof AnalysisError ? error.code : error instanceof Error ? error.name : "unknown"}`);
			if (error instanceof AnalysisError) {
				if (error.code === "AI_RATE_LIMITED" && attempt < 2 && activeConfig.model === "glm-4.6v-flash") {
					activeConfig = {
						...activeConfig,
						model: "glm-4.1v-thinking-flash",
						thinkingMode: "default",
						maxTokens: Math.min(activeConfig.maxTokens, 16e3)
					};
					console.log("[analyze] primary model rate-limited; falling back to glm-4.1v-thinking-flash");
					continue;
				}
				return errorResult(error.status, error.code, error.message, error.retryable);
			}
			return errorResult(502, "AI_UNKNOWN_ERROR", "AI 服务调用失败，请稍后重试。", true);
		}
		let candidate;
		try {
			candidate = normalizeCandidateShape(parseLooseJson(modelText), request.images.length);
		} catch {
			lastReason = "响应不是合法 JSON";
			console.log(`[analyze] attempt ${attempt + 1} invalid JSON; mayRetry=${mayRetry()}`);
			if (mayRetry()) {
				messages = [
					...messages,
					{
						role: "assistant",
						content: modelText.slice(0, 14e3)
					},
					{
						role: "user",
						content: correctionFor(lastReason)
					}
				];
				continue;
			}
			return errorResult(502, "AI_OUTPUT_INVALID", "AI 返回的报告格式不合法，已重试仍未成功。请稍后再试或更换多模态模型。", true);
		}
		const validated = aiRawResponseSchema.safeParse(candidate);
		if (!validated.success) {
			const issueSummary = validated.error.issues.slice(0, 12).map((issue) => `${issue.path.join(".") || "root"}: ${issue.message}`).join("；");
			lastReason = issueSummary;
			console.log(`[analyze] attempt ${attempt + 1} schema invalid: ${issueSummary}; mayRetry=${mayRetry()}`);
			if (mayRetry()) {
				messages = [
					...messages,
					{
						role: "assistant",
						content: modelText.slice(0, 14e3)
					},
					{
						role: "user",
						content: correctionFor(lastReason)
					}
				];
				continue;
			}
			return errorResult(502, "AI_OUTPUT_INVALID", "AI 返回的报告结构不完整，已重试仍未成功。请稍后再试或更换多模态模型。", true);
		}
		const output = validated.data;
		if (output.status === "refused") return errorResult(422, `AI_REFUSED_${output.code}`, REFUSAL_MESSAGES[output.code] ?? output.message ?? "这张照片暂时无法支持可靠的人像审美分析，请更换一张清晰的单人照片后重试。", false);
		const coverageIssue = describePhotoAnalysisCoverage(output.analysis, request.images.length);
		if (coverageIssue) {
			lastReason = coverageIssue;
			console.log(`[analyze] attempt ${attempt + 1} coverage invalid: ${coverageIssue}; mayRetry=${mayRetry()}`);
			if (mayRetry()) {
				messages = [
					...messages,
					{
						role: "assistant",
						content: modelText.slice(0, 14e3)
					},
					{
						role: "user",
						content: correctionFor(lastReason)
					}
				];
				continue;
			}
			return errorResult(502, "AI_OUTPUT_INVALID", "AI 没有为每张照片都返回完整区域评分，已重试仍未成功。请稍后再试。", true);
		}
		let report;
		try {
			report = buildReportFromAi(output.analysis, {
				model: activeConfig.model,
				request,
				now: now(),
				id: options.idFactory ? options.idFactory() : void 0
			});
		} catch {
			return errorResult(500, "REPORT_BUILD_FAILED", "分析结果整理失败，请稍后重试。", true);
		}
		return {
			status: 200,
			body: {
				ok: true,
				report
			}
		};
	}
	return errorResult(502, "AI_OUTPUT_INVALID", "AI 返回的报告格式不合法，请稍后重试。", true);
}
// server/cors.ts
function normalizeOrigin(origin) {
	return origin.trim().replace(/\/+$/, "");
}
/**
* 本站自有的公开前端入口。Vercel 的默认域名在中国大陆常被 DNS 污染 / 阻断，
* 因此生产前端托管在 Netlify，并由 Netlify 服务端把 /api/* 代理到 Vercel 函数。
* 代理会保留浏览器 Origin，所以这里把该自有 origin 与同源请求一起视为可信。
* 其它第三方站点仍必须通过 ALLOWED_ORIGINS 显式加入白名单。
*/
const OWNED_FRONTEND_ORIGINS = ["https://yuelao-eye-lab.netlify.app"];
/**
* 默认只允许同源调用；如需 GitHub Pages 前端调用独立的 Vercel 后端，
* 在服务端设置逗号分隔的 ALLOWED_ORIGINS（完整 origin，精确匹配）。
*/
function getCorsDecision(origin, requestHost, env = process.env) {
	if (!origin) return {
		allowed: true,
		headers: {}
	};
	const normalizedOrigin = normalizeOrigin(origin);
	const configured = (env.ALLOWED_ORIGINS ?? "").split(",").map(normalizeOrigin).filter(Boolean);
	let allowed = false;
	if (configured.length > 0) allowed = configured.includes(normalizedOrigin);
	else if (requestHost) try {
		allowed = new URL(normalizedOrigin).host.toLowerCase() === requestHost.split(",")[0].trim().toLowerCase();
	} catch {
		allowed = false;
	}
	if (!allowed) allowed = OWNED_FRONTEND_ORIGINS.some((owned) => normalizeOrigin(owned) === normalizedOrigin);
	if (!allowed) return {
		allowed: false,
		headers: { Vary: "Origin" }
	};
	return {
		allowed: true,
		headers: {
			"Access-Control-Allow-Origin": normalizedOrigin,
			"Access-Control-Allow-Methods": "GET, POST, OPTIONS",
			"Access-Control-Allow-Headers": "Content-Type, Accept",
			"Access-Control-Max-Age": "86400",
			Vary: "Origin"
		}
	};
}
// server/health.ts
function getServiceHealth(env = process.env) {
	const config = resolveAiConfig(env);
	if (!config) return {
		ok: true,
		mode: "demo",
		model: null,
		reason: "missing_api_key"
	};
	return {
		ok: true,
		mode: "ai",
		model: config.model
	};
}
// server/rate-limit.ts
const buckets = /* @__PURE__ */ new Map();
let lastSweep = 0;
/**
* 单实例内存限流，仅作为 MVP 的基础滥用保护。
* Serverless 多实例之间不共享计数；正式运营建议在网关或 Redis 层加分布式限流。
*/
function checkRateLimit(key, options) {
	const now = options.now ?? Date.now();
	const safeMax = Math.max(1, Math.floor(options.max));
	const windowMs = Math.max(1e3, options.windowMs);
	if (now - lastSweep > windowMs) {
		for (const [bucketKey, bucket] of buckets) if (bucket.resetAt <= now) buckets.delete(bucketKey);
		lastSweep = now;
	}
	const existing = buckets.get(key);
	if (!existing || existing.resetAt <= now) {
		buckets.set(key, {
			count: 1,
			resetAt: now + windowMs
		});
		return {
			ok: true,
			remaining: safeMax - 1,
			retryAfterSeconds: 0
		};
	}
	if (existing.count >= safeMax) return {
		ok: false,
		remaining: 0,
		retryAfterSeconds: Math.max(1, Math.ceil((existing.resetAt - now) / 1e3))
	};
	existing.count += 1;
	return {
		ok: true,
		remaining: safeMax - existing.count,
		retryAfterSeconds: 0
	};
}
function resolveRateLimitConfig(env) {
	const maxRaw = Number.parseInt(env.RATE_LIMIT_MAX ?? "", 10);
	const windowRaw = Number.parseInt(env.RATE_LIMIT_WINDOW_MS ?? "", 10);
	return {
		max: Number.isFinite(maxRaw) ? Math.min(100, Math.max(0, maxRaw)) : 6,
		windowMs: Number.isFinite(windowRaw) ? Math.min(864e5, Math.max(6e4, windowRaw)) : 6e5
	};
}
// server/node-handler.ts
const MAX_REQUEST_BYTES = 45e5;
var HttpInputError = class extends Error {
	status;
	code;
	constructor(status, code, message) {
		super(message);
		this.status = status;
		this.code = code;
	}
};
function headerValue(value) {
	if (Array.isArray(value)) return value[0];
	return value;
}
function requestHost(req) {
	return headerValue(req.headers["x-forwarded-host"]) ?? headerValue(req.headers.host);
}
function requestOrigin(req) {
	return headerValue(req.headers.origin);
}
function sendJson(res, status, payload, extraHeaders = {}) {
	const body = JSON.stringify(payload);
	res.statusCode = status;
	res.setHeader("Content-Type", "application/json; charset=utf-8");
	res.setHeader("Cache-Control", "no-store, max-age=0");
	res.setHeader("X-Content-Type-Options", "nosniff");
	res.setHeader("Referrer-Policy", "no-referrer");
	for (const [key, value] of Object.entries(extraHeaders)) res.setHeader(key, value);
	res.setHeader("Content-Length", Buffer.byteLength(body).toString());
	res.end(body);
}
function sendEmpty(res, status, extraHeaders = {}) {
	res.statusCode = status;
	res.setHeader("Cache-Control", "no-store, max-age=0");
	for (const [key, value] of Object.entries(extraHeaders)) res.setHeader(key, value);
	res.end();
}
async function readJsonBody(req) {
	const withBody = req;
	if (withBody.body !== void 0) {
		let value = withBody.body;
		if (Buffer.isBuffer(value)) value = value.toString("utf8");
		if (typeof value === "string") {
			if (!value.trim()) throw new HttpInputError(400, "EMPTY_BODY", "请求内容为空。");
			try {
				return JSON.parse(value);
			} catch {
				throw new HttpInputError(400, "INVALID_JSON", "请求内容不是合法的 JSON。");
			}
		}
		if (value && typeof value === "object") return value;
		throw new HttpInputError(400, "INVALID_BODY", "无法读取请求内容。");
	}
	const contentLength = Number.parseInt(headerValue(req.headers["content-length"]) ?? "", 10);
	if (Number.isFinite(contentLength) && contentLength > MAX_REQUEST_BYTES) throw new HttpInputError(413, "PAYLOAD_TOO_LARGE", "照片总大小超出限制，请减少照片数量或压缩后重试。");
	const chunks = [];
	let total = 0;
	try {
		for await (const chunk of req) {
			const buffer = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
			total += buffer.length;
			if (total > MAX_REQUEST_BYTES) throw new HttpInputError(413, "PAYLOAD_TOO_LARGE", "照片总大小超出限制，请减少照片数量或压缩后重试。");
			chunks.push(buffer);
		}
	} catch (error) {
		if (error instanceof HttpInputError) throw error;
		throw new HttpInputError(400, "READ_FAILED", "读取请求内容失败，请重试。");
	}
	if (total === 0) throw new HttpInputError(400, "EMPTY_BODY", "请求内容为空。");
	try {
		return JSON.parse(Buffer.concat(chunks).toString("utf8"));
	} catch {
		throw new HttpInputError(400, "INVALID_JSON", "请求内容不是合法的 JSON。");
	}
}
function clientKey(req) {
	const forwarded = headerValue(req.headers["x-forwarded-for"]);
	if (forwarded) return forwarded.split(",")[0].trim() || "unknown";
	return req.socket?.remoteAddress ?? "unknown";
}
function withCorsHeader(corsHeaders, extra = {}) {
	return {
		...corsHeaders,
		...extra
	};
}
/** 处理 /api/analyze。兼容 Vercel Node Function（req.body 已解析）与 Vite Connect（自行读流）。 */
async function handleAnalyzeNode(req, res, options = {}) {
	const env = options.env ?? process.env;
	try {
		const cors = getCorsDecision(requestOrigin(req), requestHost(req), env);
		if (!cors.allowed) {
			const denied = errorResult(403, "ORIGIN_NOT_ALLOWED", "当前网站来源未被允许访问分析接口。", false);
			sendJson(res, denied.status, denied.body, cors.headers);
			return;
		}
		const method = (req.method ?? "GET").toUpperCase();
		if (method === "OPTIONS") {
			sendEmpty(res, 204, withCorsHeader(cors.headers, { Allow: "POST, OPTIONS" }));
			return;
		}
		if (method !== "POST") {
			const notAllowed = errorResult(405, "METHOD_NOT_ALLOWED", "此接口仅支持 POST 请求。", false);
			sendJson(res, notAllowed.status, notAllowed.body, withCorsHeader(cors.headers, { Allow: "POST, OPTIONS" }));
			return;
		}
		if (!(headerValue(req.headers["content-type"]) ?? "").toLowerCase().includes("application/json")) {
			const unsupported = errorResult(415, "UNSUPPORTED_MEDIA_TYPE", "请使用 application/json 提交分析请求。", false);
			sendJson(res, unsupported.status, unsupported.body, cors.headers);
			return;
		}
		if (getServiceHealth(env).mode === "ai") {
			const rateConfig = resolveRateLimitConfig(env);
			if (rateConfig.max > 0) {
				const rate = checkRateLimit(clientKey(req), {
					max: rateConfig.max,
					windowMs: rateConfig.windowMs,
					now: options.now ? options.now().getTime() : Date.now()
				});
				if (!rate.ok) {
					const limited = errorResult(429, "RATE_LIMITED", `分析请求过于频繁，请约 ${Math.max(1, Math.ceil(rate.retryAfterSeconds / 60))} 分钟后再试。`, true);
					res.setHeader("Retry-After", String(rate.retryAfterSeconds));
					sendJson(res, limited.status, limited.body, withCorsHeader(cors.headers, { "Retry-After": String(rate.retryAfterSeconds) }));
					return;
				}
			}
		}
		let body;
		try {
			body = await readJsonBody(req);
		} catch (error) {
			if (error instanceof HttpInputError) {
				const failed = errorResult(error.status, error.code, error.message, error.status === 413);
				sendJson(res, failed.status, failed.body, cors.headers);
				return;
			}
			throw error;
		}
		const result = await runAnalysis(body, {
			env,
			fetchImpl: options.fetchImpl,
			now: options.now,
			idFactory: options.idFactory
		});
		sendJson(res, result.status, result.body, cors.headers);
	} catch {
		if (!res.headersSent) {
			const failed = errorResult(500, "INTERNAL_ERROR", "分析服务出现未预期错误，请稍后重试。", true);
			sendJson(res, failed.status, failed.body);
		} else if (!res.writableEnded) res.end();
	}
}
// server/entries/analyze.ts
const config = { maxDuration: 300 };
async function handler(req, res) {
	await handleAnalyzeNode(req, res);
}
export { config, handler as default };
