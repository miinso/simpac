"""browser test for a wasm app, on the main thread or in a worker."""

load("@rules_shell//shell:sh_test.bzl", "sh_test")

_BRIDGE = "//small/vue:docs/.vitepress/theme/components/worker-bridge.js"

def web_test(name, test, app, host, args = []):
    """Runs a node test script against a wasm app in headless chrome.

    manual + wasm: only an explicit run builds the wasm and fetches chrome.

        bazel test --config=wasm //pkg:name

    Args:
      name: target name.
      test: the .mjs test script. it loads //tools/web_test:browser.mjs.
      app: a wasm_cc_binary (MODULARIZE, EXPORT_NAME=createModule).
      host: "main" (app on the main thread) or "worker" (behind the bridge).
      args: extra arguments for the test script.
    """
    host_html = "//tools/web_test:host_%s.html" % host
    sh_test(
        name = name,
        srcs = ["//tools/web_test:run.sh"],
        args = [
            "$(rootpath %s)" % test,
            "$(rootpath //tools/web_test:chrome)",
            "$(rootpath //tools/web_test:browser.mjs)",
            "$(rootpath %s)" % host_html,
            "$(rootpath %s)" % _BRIDGE,
            "$(rootpath %s)" % app,
        ] + args,
        data = [
            test,
            app,
            host_html,
            _BRIDGE,
            "//tools/web_test:browser.mjs",
            "//tools/web_test:chrome",
            "//tools/web_test:chrome_files",
        ],
        tags = [
            "manual",
            "wasm",
        ],
    )
