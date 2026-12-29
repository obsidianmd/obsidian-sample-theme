/**
 * This script makes it slightly easier to release new versions of your
 * theme. If you are not using Github Releases with your theme, or
 * you are not interested in automating the process, you can safely ignore
 * this script.
 *
 * Usage: `$ npm run version`
 *
 * This script will automatically add a new entry to the versions.json file for
 * the current version of your theme, and sync the version in manifest.json and
 * package-lock.json with package.json.
 */

import { execSync } from "child_process";
import { existsSync, readFileSync, writeFileSync } from "fs";

const targetVersion = process.env.npm_package_version;

// read minAppVersion from manifest.json and bump version to target version
let manifest = JSON.parse(readFileSync("manifest.json", "utf8"));
const { minAppVersion } = manifest;
manifest.version = targetVersion;
writeFileSync("manifest.json", JSON.stringify(manifest, null, "\t"));

// update versions.json with target version and minAppVersion from manifest.json
let versions = JSON.parse(readFileSync("versions.json", "utf8"));
versions[targetVersion] = minAppVersion;
writeFileSync("versions.json", JSON.stringify(versions, null, "\t"));

// sync and stage package-lock.json, if present (other package managers don't
// record the theme's version in their lockfiles)
if (existsSync("package-lock.json")) {
	const lock = JSON.parse(readFileSync("package-lock.json", "utf8"));
	lock.version = targetVersion;
	if (lock.packages?.[""]) lock.packages[""].version = targetVersion;
	writeFileSync("package-lock.json", JSON.stringify(lock, null, 4) + "\n");

	// skip staging if the lockfile isn't tracked, as git add fails on ignored files
	if (execSync("git ls-files package-lock.json").length > 0) {
		execSync("git add package-lock.json", { stdio: "inherit" });
	}
}
