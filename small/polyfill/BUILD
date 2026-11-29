load("@emsdk//emscripten_toolchain:wasm_rules.bzl", "wasm_cc_binary")
load("@rules_cc//cc:defs.bzl", "cc_binary")
load("//tools/web_test:web_test.bzl", "web_test")

cc_binary(
    name = "main",
    srcs = ["main.cpp"],
    # the files --embed-file reads. a sandboxed link cannot see them otherwise
    additional_linker_inputs = ["//:resources"],
    copts = select({
        "@platforms//os:emscripten": ["-O2"],
        "//conditions:default": ["-O2"],
    }),
    data = ["//:resources"],
    defines = select({
        "@platforms//os:emscripten": ["PLATFORM_WEB"],
        "//conditions:default": ["PLATFORM_DESKTOP"],
    }),
    linkopts = select({
        "@platforms//os:emscripten": [
            "-sALLOW_MEMORY_GROWTH=1",
            "-sSTACK_SIZE=16mb",
            "-sINITIAL_HEAP=16mb",
            "-sMAXIMUM_MEMORY=1024mb",
            "-sMODULARIZE=1",
            "-sEXPORT_NAME=createModule",
            "-sMIN_WEBGL_VERSION=2",
            "-sMAX_WEBGL_VERSION=2",
            "-sENVIRONMENT=web,worker",
            "-sEXPORTED_RUNTIME_METHODS=['ccall','cwrap','wasmMemory']",
            "-sEXPORTED_FUNCTIONS=['_main','_emscripten_shutdown','_emscripten_resize']",
            "--embed-file resources/fonts/generic.fnt@resources/fonts/generic.fnt",
            "--embed-file resources/fonts/generic.png@resources/fonts/generic.png",
        ],
        "//conditions:default": [],
    }),
    deps = [
        "//modules:graphics2",
        "@flecs",
        "@raylib-latest",
    ],
)

wasm_cc_binary(
    name = "webapp",
    cc_target = ":main",
    tags = ["wasm"],
    threads = "off",
)

# input reaches raylib the same way with and without the worker bridge
[web_test(
    name = "input_test_" + host,
    app = ":webapp",
    host = host,
    test = "input_test.mjs",
) for host in [
    "main",
    "worker",
]]

# the near-empty app: what any app costs before it does anything.
# args: most mb over an empty page while running, least mb a stop gives back.
# its heap is small, so a stop gives back almost nothing
web_test(
    name = "memory_test_worker",
    app = ":webapp",
    args = [
        "90",
        "0",
    ],
    host = "worker",
    test = "//tools/web_test:memory_test.mjs",
)
