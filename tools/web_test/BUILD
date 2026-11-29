package(default_visibility = ["//visibility:public"])

exports_files([
    "browser.mjs",
    "host_main.html",
    "host_worker.html",
    "run.sh",
    "memory_test.mjs",
    "profile.mjs",
    "smoke_test.mjs",
])

# headless chrome for the host platform. see MODULE.bazel
alias(
    name = "chrome",
    actual = select({
        "@platforms//os:windows": "@chrome_windows//:chrome-headless-shell.exe",
        "@platforms//os:linux": "@chrome_linux//:chrome-headless-shell",
        "@platforms//os:macos": "@chrome_macos//:chrome-headless-shell",
    }),
)

# everything the binary needs next to it
alias(
    name = "chrome_files",
    actual = select({
        "@platforms//os:windows": "@chrome_windows//:files",
        "@platforms//os:linux": "@chrome_linux//:files",
        "@platforms//os:macos": "@chrome_macos//:files",
    }),
)

# every browser test:  bazel test --config=wasm //tools/web_test:all
test_suite(
    name = "all",
    tags = [
        "manual",
        "wasm",
    ],
    tests = [
        "//small/cloth:memory_test_worker",
        "//small/cloth:smoke_test_main",
        "//small/cloth:smoke_test_worker",
        "//small/polyfill:input_test_main",
        "//small/polyfill:input_test_worker",
        "//small/polyfill:memory_test_worker",
    ],
)
