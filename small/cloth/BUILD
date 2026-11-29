load("@emsdk//emscripten_toolchain:wasm_rules.bzl", "wasm_cc_binary")
load("@rules_cc//cc:defs.bzl", "cc_binary")
load("//tools/web_test:web_test.bzl", "web_test")
load("@rules_cc//cc:defs.bzl", "cc_library")

# per-file embed opts keep wasm link cache invalidation working on asset edits.
assets_files = glob(["assets/**"])
assets_embed_linkopts = [
    opt
    for f in assets_files
    for opt in ["--embed-file", "$(location %s)@%s" % (f, f)]
]

filegroup(
    name = "assets",
    srcs = assets_files,
)

cc_library(
    name = "sim",
    srcs = [
        "particle/particle.h",
        "body/body.h",
        "element/element.h",
        "bridge/bridge.h",
        "sim/model.h",
        "sim/state.h",
        "sim/bridge.h",
        "math/adjacency.h",
        "math/bending.h",
        "math/corot.h",
        "math/spring.h",
        "render/render.h",
        "render/components.h",
        "render/material.h",
        "render/draw.h",
        "render/gpu.h",
        "interaction/interaction.h",
        "interaction/components.h",
        "render/interaction.h",
        "setup.h",
    ],
    copts = select({
        "@platforms//os:emscripten": [
            "-O2",
            # "-g0",
            # "-DNDEBUG",
        ],
        "@platforms//os:windows": [
            # "/O3",
            # "/arch:AVX2",
            # "/openmp:experimental",
        ],
        "//conditions:default": [
            # "-fopenmp",
            # "-march=native",
            # "-O3",
        ],
    }),
    defines = select({
        "@platforms//os:emscripten": [
            "PLATFORM_WEB",
        ],
        "//conditions:default": [
            "PLATFORM_DESKTOP",
            # "EIGEN_DONT_PARALLELIZE",
        ],
    }),
    deps = [
        "//modules:graphics",
        "@eigen",
        "@flecs",
        "@raylib",
    ],
)

# regression benchmark
cc_binary(
    name = "bench",
    srcs = [
        "bench/bench.cpp",
    ],
    data = [
        "bench/bench.flecs",
    ],
    deps = [
        ":sim",
        "@google_benchmark//:benchmark",
    ],
)

# a/** -- per-entity ecs pattern
[cc_binary(
    name = "a_" + f.replace("a/", "").replace(".cpp", ""),
    srcs = [f],
    data = [":assets", "//:resources"] + assets_files,
    additional_linker_inputs = ["//:resources"] + assets_files,
    deps = [":sim"],
) for f in glob(["a/*.cpp"])]

# b/** -- staging buffer pattern
[cc_binary(
    name = "b_" + f.replace("b/", "").replace(".cpp", ""),
    srcs = [f],
    data = [":assets", "//:resources"] + assets_files,
    additional_linker_inputs = ["//:resources"] + assets_files,
    deps = [":sim"],
) for f in glob(["b/*.cpp"])]

### wasm
cc_binary(
    name = "main",
    srcs = [
        "b/corot.cpp",
    ],
    data = [
        ":assets",
        "//:resources",
    ] + assets_files,
    additional_linker_inputs = ["//:resources"] + assets_files,
    linkopts = select({
        "@platforms//os:emscripten": [
            "-sALLOW_MEMORY_GROWTH=1",
            "-sSTACK_SIZE=16mb",
            "-sINITIAL_HEAP=16mb",
            "-sMAXIMUM_MEMORY=1024mb",
            "-sWASMFS",
            "-sEXIT_RUNTIME=0",
            "-O2",
            "-sMODULARIZE=1",
            "-sEXPORT_NAME=createModule",
            "-sMIN_WEBGL_VERSION=2",
            "-sMAX_WEBGL_VERSION=2",
            "-sENVIRONMENT=web,worker",
            "-sEXPORTED_RUNTIME_METHODS=['ccall','cwrap','wasmMemory']",
            "-sEXPORTED_FUNCTIONS=['_main','_emscripten_shutdown','_emscripten_resize','_flecs_explorer_request']",
            "--embed-file resources/shaders/glsl300es/spring.fs@resources/shaders/glsl300es/spring.fs",
            "--embed-file resources/shaders/glsl300es/spring.vs@resources/shaders/glsl300es/spring.vs",
            "--embed-file resources/shaders/glsl300es/particle.fs@resources/shaders/glsl300es/particle.fs",
            "--embed-file resources/shaders/glsl300es/particle.vs@resources/shaders/glsl300es/particle.vs",
            "--embed-file resources/shaders/glsl300es/triangle.fs@resources/shaders/glsl300es/triangle.fs",
            "--embed-file resources/shaders/glsl300es/triangle.vs@resources/shaders/glsl300es/triangle.vs",
            "--embed-file resources/shaders/glsl300es/triangle_wireframe.fs@resources/shaders/glsl300es/triangle_wireframe.fs",
            "--embed-file resources/shaders/glsl300es/triangle_wireframe.vs@resources/shaders/glsl300es/triangle_wireframe.vs",
            "--embed-file resources/shaders/glsl300es/triangle_textured.fs@resources/shaders/glsl300es/triangle_textured.fs",
            "--embed-file resources/shaders/glsl300es/triangle_textured.vs@resources/shaders/glsl300es/triangle_textured.vs",
            "--embed-file resources/fonts/generic.fnt@resources/fonts/generic.fnt",
            "--embed-file resources/fonts/generic.png@resources/fonts/generic.png",
            "--embed-file resources/fonts/tiny.png@resources/fonts/tiny.png",
        ] + assets_embed_linkopts,
        "//conditions:default": [],
    }),
    deps = [
        ":sim",
    ],
)

wasm_cc_binary(
    name = "webapp",
    cc_target = ":main",
    outputs = [],
    tags = ["wasm"],
    threads = "off",
)

# the app boots, loads its scene and keeps drawing, with and without the worker
[web_test(
    name = "smoke_test_" + host,
    app = ":webapp",
    args = [
        "[Scene]",
        "rebuilt:",
    ],
    host = host,
    test = "//tools/web_test:smoke_test.mjs",
) for host in [
    "main",
    "worker",
]]

# stopping the app in a worker gives its memory back.
# args: most mb over an empty page while running, least mb a stop gives back
web_test(
    name = "memory_test_worker",
    app = ":webapp",
    args = [
        "150",
        "30",
    ],
    host = "worker",
    test = "//tools/web_test:memory_test.mjs",
)

# where the load time goes, by function:
#   bazel test --config=wasm --linkopt=--profiling-funcs #     //small/cloth:profile_worker --test_output=all
[web_test(
    name = "profile_" + host,
    app = ":webapp",
    host = host,
    test = "//tools/web_test:profile.mjs",
) for host in [
    "main",
    "worker",
]]
