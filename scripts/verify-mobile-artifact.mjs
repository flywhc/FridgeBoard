import { mkdtempSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";

function fail(message) {
  throw new Error(message);
}

function readOption(name) {
  const index = process.argv.indexOf(name);
  if (index < 0 || !process.argv[index + 1]) fail(`缺少参数 ${name}`);
  return process.argv[index + 1];
}

function run(command, args) {
  const result = spawnSync(command, args, { encoding: "utf8", stdio: "pipe" });
  if (result.error) throw result.error;
  if (result.status !== 0) {
    fail(`命令失败：${command} ${args.join(" ")}\n${result.stderr || result.stdout}`);
  }
  return result.stdout.trim();
}

function findApkanalyzer() {
  const candidates = [
    process.env.ANDROID_APKANALYZER,
    "apkanalyzer",
    process.env.ANDROID_HOME && path.join(process.env.ANDROID_HOME, "cmdline-tools/latest/bin/apkanalyzer"),
    process.env.ANDROID_SDK_ROOT && path.join(process.env.ANDROID_SDK_ROOT, "cmdline-tools/latest/bin/apkanalyzer"),
  ].filter(Boolean);
  for (const candidate of candidates) {
    const result = spawnSync(candidate, ["--help"], { encoding: "utf8", stdio: "ignore" });
    if (!result.error && result.status === 0) return candidate;
  }
  fail("未找到 apkanalyzer，请设置 ANDROID_APKANALYZER 或安装 Android SDK command-line tools。");
}

function verifyApk(filePath, expectedVersion, expectedBuild, expectedPackage) {
  const analyzer = findApkanalyzer();
  const packageName = run(analyzer, ["manifest", "application-id", filePath]);
  const versionName = run(analyzer, ["manifest", "version-name", filePath]);
  const versionCode = run(analyzer, ["manifest", "version-code", filePath]);
  if (packageName !== expectedPackage) fail(`APK 包名不匹配：${packageName}`);
  if (versionName !== expectedVersion) fail(`APK 版本不匹配：${versionName}`);
  if (versionCode !== expectedBuild) fail(`APK 构建号不匹配：${versionCode}`);
  return { packageName, versionName, versionCode };
}

function readPlist(plistPath, key, format = "raw") {
  return run("plutil", ["-extract", key, format, "-o", "-", plistPath]);
}

function verifyIosBundle(bundlePath, packageName, versionName, versionCode) {
  const plistPath = path.join(bundlePath, "Info.plist");
  const expected = {
    CFBundleIdentifier: packageName,
    CFBundleShortVersionString: versionName,
    CFBundleVersion: versionCode,
  };
  for (const [key, value] of Object.entries(expected)) {
    if (readPlist(plistPath, key) !== value) fail(`${packageName} 的 ${key} 不匹配。`);
  }
  return plistPath;
}

function verifyIosSigning(bundlePath, packageName, tempPath, exportMethod) {
  const profilePath = path.join(tempPath, `${packageName}.profile.plist`);
  const signedPath = path.join(tempPath, `${packageName}.signed.plist`);
  writeFileSync(
    profilePath,
    run("security", ["cms", "-D", "-i", path.join(bundlePath, "embedded.mobileprovision")]),
  );
  writeFileSync(
    signedPath,
    run("codesign", ["-d", "--entitlements", "-", "--xml", bundlePath]),
  );
  const groupKey = "com\\.apple\\.security\\.application-groups";
  const appGroup = "group.fyi.flycn.fridgeboard.ios";
  const team = readPlist(profilePath, "TeamIdentifier.0");
  const applicationId = `${team}.${packageName}`;
  if (
    readPlist(profilePath, "Entitlements.application-identifier") !== applicationId ||
    readPlist(signedPath, "application-identifier") !== applicationId ||
    readPlist(signedPath, "com\\.apple\\.developer\\.team-identifier") !== team
  ) {
    fail(`${packageName} 的签名或描述文件的应用标识与团队不匹配。`);
  }
  const profileGroups = JSON.parse(readPlist(profilePath, `Entitlements.${groupKey}`, "json"));
  const signedGroups = JSON.parse(readPlist(signedPath, groupKey, "json"));
  if (!profileGroups.includes(appGroup) || !signedGroups.includes(appGroup)) {
    fail(`${packageName} 的签名或描述文件缺少 App Group ${appGroup}。`);
  }
  const expectedDebug = exportMethod === "development" ? "true" : "false";
  if (
    readPlist(profilePath, "Entitlements.get-task-allow") !== expectedDebug ||
    readPlist(signedPath, "get-task-allow") !== expectedDebug
  ) {
    fail(`${packageName} 的调试权限与 ${exportMethod} 导出不匹配。`);
  }
  if (!(Date.parse(readPlist(profilePath, "ExpirationDate")) > Date.now())) {
    fail(`${packageName} 的描述文件已过期或到期时间无效。`);
  }
  const devices = exportMethod === "ad-hoc"
    ? JSON.parse(readPlist(profilePath, "ProvisionedDevices", "json")).sort()
    : [];
  return { team, devices };
}

function verifyIpa(filePath, versionName, versionCode, packageName, exportMethod) {
  const tempPath = mkdtempSync(path.join(tmpdir(), "fridgeboard-ipa-"));
  try {
    run("unzip", ["-q", filePath, "Payload/*", "-d", tempPath]);
    const payloadPath = path.join(tempPath, "Payload");
    const apps = readdirSync(payloadPath).filter((name) => name.endsWith(".app"));
    if (apps.length !== 1) fail("IPA 的 Payload 必须包含一个主 App。");
    const appPath = path.join(payloadPath, apps[0]);
    const widgetPath = path.join(appPath, "PlugIns", "RecipeWidget.appex");
    const widgetPackage = `${packageName}.RecipeWidget`;
    verifyIosBundle(appPath, packageName, versionName, versionCode);
    const widgetPlist = verifyIosBundle(widgetPath, widgetPackage, versionName, versionCode);
    if (readPlist(widgetPlist, "NSExtension.NSExtensionPointIdentifier") !== "com.apple.widgetkit-extension") {
      fail("RecipeWidget 的扩展点不是 WidgetKit。");
    }
    run("codesign", ["--verify", "--deep", "--strict", appPath]);
    const appSigning = verifyIosSigning(appPath, packageName, tempPath, exportMethod);
    const widgetSigning = verifyIosSigning(widgetPath, widgetPackage, tempPath, exportMethod);
    if (appSigning.team !== widgetSigning.team) fail("主 App 和小组件的签名团队不一致。");
    if (exportMethod === "ad-hoc" && (
      !appSigning.devices.length ||
      JSON.stringify(appSigning.devices) !== JSON.stringify(widgetSigning.devices)
    )) {
      fail("主 App 和小组件的 Ad Hoc 设备名单为空或不一致。");
    }
    return {
      packageName, versionName, versionCode, widgetPackage,
      widgetMinimumOS: readPlist(widgetPlist, "MinimumOSVersion"),
      ...(exportMethod === "ad-hoc" && { provisionedDeviceCount: appSigning.devices.length }),
    };
  } finally {
    rmSync(tempPath, { force: true, recursive: true });
  }
}

const platform = readOption("--platform");
const filePath = path.resolve(readOption("--path"));
const expectedVersion = readOption("--version");
const expectedBuild = readOption("--build-number");
const expectedPackage = process.argv.includes("--package") ? readOption("--package") : "com.fridgeboard.app";
if (!statSync(filePath).isFile()) fail(`产物不存在：${filePath}`);

const metadata = platform === "android"
  ? verifyApk(filePath, expectedVersion, expectedBuild, expectedPackage)
  : platform === "ios"
    ? verifyIpa(filePath, expectedVersion, expectedBuild, expectedPackage, readOption("--ios-export-method"))
    : fail(`不支持的平台：${platform}`);

console.log(JSON.stringify({ platform, path: filePath, bytes: statSync(filePath).size, ...metadata }));
