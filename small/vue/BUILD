load("//tools/web_test:web_test.bzl", "node_test")

_FILES = [
    "site_test.mjs",
    "//tools/web_test:browser.mjs",
    "//tools/web_test:chrome",
    "package.json",
]

# acceptance: build the site and open the pages that mount an app.
# not hermetic: it builds with small/vue/node_modules, so run `npm ci` there first.
#   bazel test //small/vue:site_test
node_test(
    name = "site_test",
    timeout = "long",
    args = ["--test-reporter=spec"] + ["$(rlocationpath %s)" % f for f in _FILES],
    data = _FILES + ["//tools/web_test:chrome_files"],
    tags = [
        "exclusive",
        "local",
        "manual",
    ],
)
