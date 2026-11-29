"""js tests: plain node, and wasm apps in headless chrome."""

load("@rules_shell//shell:sh_test.bzl", "sh_test")

_NODE = "@node22//:node_bin"

def node_test(name, args, data = [], **kwargs):
    """Runs the pinned node with args.

    Args:
      name: target name.
      args: node arguments. files go in as $(rlocationpath ...).
      data: every file the run reads.
      **kwargs: passed to sh_test.
    """
    sh_test(
        name = name,
        srcs = ["//tools/web_test:run.sh"],
        args = ["$(rlocationpath %s)" % _NODE] + args,
        data = data + [_NODE],
        use_bash_launcher = True,
        **kwargs
    )

def web_test(name, test, app, host, args = []):
    """Runs a node test script against a wasm app in headless chrome.

    manual + wasm: only an explicit run builds the wasm and fetches chrome.
    exclusive: one at a time.

        bazel test --config=wasm //pkg:name

    Args:
      name: target name.
      test: the .mjs test script. it loads //tools/web_test:browser.mjs.
      app: a wasm_cc_binary (MODULARIZE, EXPORT_NAME=createModule).
      host: "main" (app on the main thread) or "worker" (behind the bridge).
      args: extra arguments for the test script.
    """
    files = [
        test,
        "//tools/web_test:browser.mjs",
        "//tools/web_test:chrome",
        "//tools/web_test:host_%s.html" % host,
        "//web/bridge:index.js",
        app,
    ]
    node_test(
        name = name,
        args = ["--test-reporter=spec"] + ["$(rlocationpath %s)" % f for f in files] + args,
        data = files + [
            "//tools/web_test:chrome_files",
            "//web/bridge",
        ],
        # exclusive: the tests time the app. a second chrome next to it skews that
        tags = [
            "exclusive",
            "manual",
            "wasm",
        ],
    )
