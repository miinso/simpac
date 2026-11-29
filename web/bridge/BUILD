load("@rules_shell//shell:sh_test.bzl", "sh_test")

package(default_visibility = ["//visibility:public"])

# worker bridge: plain es modules, no build step. index.js is the entry
exports_files(["index.js"])

filegroup(
    name = "bridge",
    srcs = glob(
        ["**/*.js"],
        exclude = ["**/*.test.js"],
    ),
)

_TESTS = glob(["**/*.test.js"])

# no browser, no wasm:  bazel test //web/bridge:unit_test
sh_test(
    name = "unit_test",
    srcs = ["//tools/web_test:run.sh"],
    args = ["--test"] + ["$(rootpath %s)" % t for t in _TESTS],
    data = _TESTS + [":bridge"],
)
