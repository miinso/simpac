load("//tools/web_test:web_test.bzl", "node_test")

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
node_test(
    name = "unit_test",
    args = [
        "--test",
        "--test-reporter=spec",
    ] + ["$(rlocationpath %s)" % t for t in _TESTS],
    data = _TESTS + [":bridge"],
)
