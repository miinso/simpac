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
