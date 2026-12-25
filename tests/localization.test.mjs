import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { test } from "node:test";

const source = (name) => readFileSync(new URL(`../web/js/${name}`, import.meta.url), "utf8");
const withoutImports = (text) => text.replace(/^import .*;\r?\n/gm, "");
let locale = "en";
let extension;
const app = {
    ui: { settings: { getSettingValue: () => locale } },
    registerExtension: (value) => { extension = value; },
};
const { t, english } = new Function("app", withoutImports(source("goohai_i18n.js"))
    .replace("export function t", "function t") + "\nreturn { t, english };")(app);

test("English labels preserve Chinese, unknown text, and parameter values", () => {
    locale = "en";
    assert.equal(t("固定长边"), "Fixed Long Edge");
    assert.equal(t("切换{prefix}批次 {index}", { prefix: "A", index: 3 }), "Switch A Batch 3");
    assert.equal(t("user supplied text"), "user supplied text");
    locale = "zh";
    assert.equal(t("固定长边"), "固定长边");
    assert.equal(t("切换{prefix}批次 {index}", { prefix: "A", index: 3 }), "切换A批次 3");
});

test("every literal custom UI translation has an English entry", () => {
    const directory = fileURLToPath(new URL("../web/js/", import.meta.url));
    for (const name of readdirSync(directory).filter((name) => name.endsWith(".js"))) {
        for (const match of source(name).matchAll(/\bt\("([^"\n]+)"/g)) {
            assert.ok(Object.hasOwn(english, match[1]), `${name}: ${match[1]}`);
        }
        // Escaped Chinese literals used to bypass the toolbar translation check.
        for (const line of source(name).split("\n")) {
            if (/drawToolbarIcon\(|const tooltip = hit|data-act=|data-tool=/.test(line)) {
                assert.doesNotMatch(line, /\\u[4-9][a-f\d]{3}/i, name);
            }
        }
    }
});

test("combo localization does not change stored values, option arrays, or callbacks", () => {
    new Function("app", "t", withoutImports(source("goohai_localization.js")))(app, t);
    class Node {
        onNodeCreated() { this.created = true; return 42; }
    }
    extension.beforeRegisterNodeDef(Node, { name: "GoohaiRatioAndResolution" });
    const callback = () => {};
    const node = new Node();
    node.widgets = [{
        name: "模式", type: "combo", value: "固定长边",
        options: { values: ["固定长边", "固定短边"] }, callback,
    }];
    const widget = node.widgets[0];
    const options = widget.options.values;
    const serializedWidgets = () => JSON.stringify(node.widgets, (key, value) => key === "label" ? undefined : value);
    const before = serializedWidgets();
    locale = "en";
    assert.equal(node.onNodeCreated(), 42);
    assert.equal(widget.options.getOptionLabel(widget.value), "Fixed Long Edge");
    widget.value = options[1];
    assert.equal(widget.options.getOptionLabel(widget.value), "Fixed Short Edge");
    assert.equal(widget.value, "固定短边");
    locale = "zh";
    assert.equal(widget.options.getOptionLabel(widget.value), "固定短边");
    widget.value = options[0];
    assert.equal(serializedWidgets(), before);
    assert.equal(widget.options.values, options);
    assert.equal(widget.callback, callback);
    assert.equal(node.created, true);
    class OtherNode {}
    extension.beforeRegisterNodeDef(OtherNode, { name: "UnrelatedNode" });
    assert.equal(OtherNode.prototype.onNodeCreated, undefined);
});

test("Resize Image V2 labels are English after creation and restoring Chinese workflows", async () => {
    const definitions = JSON.parse(readFileSync(new URL("../locales/en/nodeDefs.json", import.meta.url), "utf8"));
    const api = { fetchApi: async () => ({ ok: true, json: async () => ({ en: { nodeDefs: definitions } }) }) };
    new Function("app", "api", "t", withoutImports(source("goohai_localization.js")))(app, api, t);
    await extension.init();
    class Node {}
    extension.beforeRegisterNodeDef(Node, { name: "图像缩放V2_孤海" });
    const names = ["宽度", "高度", "缩放方法", "将边缩放到", "缩放插值", "缩放模式", "固定方向", "执行条件", "填充颜色", "整除数"];
    const node = new Node();
    node.widgets = names.map((name) => ({ name, type: "number", value: 512 }));
    node.inputs = [{ name: "图像", type: "IMAGE", link: 7 }, { name: "遮罩", type: "MASK", link: 8 }];
    node.outputs = ["图像", "宽度", "高度", "遮罩"].map((name, index) => ({ name, links: [index + 10] }));
    const serialized = () => JSON.stringify(node, (key, value) => key === "label" ? undefined : value);
    const before = serialized();
    locale = "en";
    node.onNodeCreated();
    const expected = names.map((name) => definitions["图像缩放V2_孤海"].inputs[name].name);
    assert.deepEqual(node.widgets.map((widget) => widget.label), expected);
    assert.deepEqual(node.inputs.map((slot) => slot.label), ["Image", "Mask"]);
    assert.deepEqual(node.outputs.map((slot) => slot.label), ["Image", "Width", "Height", "Mask"]);
    for (const widget of node.widgets) widget.label = widget.name;
    node.onConfigure();
    node.onDrawForeground();
    assert.deepEqual(node.widgets.map((widget) => widget.label), expected);
    assert.equal(serialized(), before);
    locale = "zh";
    node.onDrawForeground();
    assert.deepEqual(node.widgets.map((widget) => widget.label), names);
    assert.deepEqual(node.outputs.map((slot) => slot.label), ["图像", "宽度", "高度", "遮罩"]);
    node.widgets[0].label = "My custom width";
    locale = "en";
    node.onDrawForeground();
    assert.equal(node.widgets[0].label, "My custom width");
});

test("ratio output labels change without renaming serialized sockets", () => {
    const { updateOutputNames, setLegacyOutputLabels } = new Function("app", "t",
        withoutImports(source("goohai_ratio_resolution.js"))
        + "\nreturn { updateOutputNames, setLegacyOutputLabels };")(app, t);
    const node = { outputs: [
        { name: "比例", type: "STRING", links: [1] },
        { name: "宽度", type: "INT", links: [2] },
        { name: "高度", type: "INT", links: [3] },
    ] };
    locale = "en";
    updateOutputNames(node, { width: 1024, height: 768 });
    setLegacyOutputLabels(node, true);
    assert.deepEqual(node.outputs.map((slot) => slot.label), ["Ratio", "Width", "Height"]);
    assert.deepEqual(node.outputs.map((slot) => slot.name), ["比例", "宽度", "高度"]);
    assert.deepEqual(node.outputs.map((slot) => slot.links), [[1], [2], [3]]);
    locale = "zh";
    updateOutputNames(node, { width: 1024, height: 768 });
    assert.deepEqual(node.outputs.map((slot) => slot.label), ["比例", "宽度", "高度"]);
});

test("Chinese restores saved English labels and language events update existing nodes", async () => {
    const definitions = JSON.parse(readFileSync(new URL("../locales/en/nodeDefs.json", import.meta.url), "utf8"));
    const api = { fetchApi: async () => ({ ok: true, json: async () => ({ en: { nodeDefs: definitions } }) }) };
    new Function("app", "api", "t", withoutImports(source("goohai_localization.js")))(app, api, t);
    await extension.init();
    class Node {}
    extension.beforeRegisterNodeDef(Node, { name: "图像缩放V2_孤海" });
    const node = new Node();
    node.type = "图像缩放V2_孤海";
    node.widgets = [{ name: "宽度", label: "Width", value: 512 }, { name: "高度", label: "My Height", value: 768 }];
    node.inputs = [{ name: "图像", label: "Image", link: 3 }];
    node.outputs = [{ name: "图像", label: "Image", links: [4] }];
    locale = "zh";
    node.onConfigure();
    assert.equal(node.widgets[0].label, "宽度");
    assert.equal(node.inputs[0].label, "图像");
    assert.equal(node.outputs[0].label, "图像");
    let change;
    let dirty = false;
    app.ui.settings.addEventListener = (name, callback) => {
        assert.equal(name, "Comfy.Locale.change");
        change = callback;
    };
    app.graph = { _nodes: [node], setDirtyCanvas: () => { dirty = true; } };
    extension.setup();
    for (const language of ["en", "zh", "en", "zh-CN"]) {
        locale = language;
        change();
        assert.equal(node.widgets[0].label, language === "en" ? "Width" : "宽度");
        assert.equal(node.inputs[0].label, language === "en" ? "Image" : "图像");
        assert.equal(node.widgets[1].label, "My Height");
    }
    assert.equal(dirty, true);
    assert.equal(node.widgets[0].value, 512);
    assert.equal(node.inputs[0].link, 3);
    assert.deepEqual(node.outputs[0].links, [4]);
    delete app.graph;
    delete app.ui.settings.addEventListener;
});

test("saved slider labels and widget hints follow locale without changing workflow data", async () => {
    const definitions = JSON.parse(readFileSync(new URL("../locales/en/nodeDefs.json", import.meta.url), "utf8"));
    const api = { fetchApi: async () => ({ ok: true, json: async () => ({ en: { nodeDefs: definitions } }) }) };
    new Function("app", "api", "t", withoutImports(source("goohai_localization.js")))(app, api, t);
    await extension.init();
    class Node {}
    const type = "GH_CropRestore";
    const name = "颜色还原强度";
    extension.beforeRegisterNodeDef(Node, { name: type, input: { required: {
        [name]: ["FLOAT", { tooltip: "颜色还原说明" }],
    } } });
    const node = new Node();
    node.widgets = [{ name, value: 0.7 }];
    for (const language of ["en", "zh", "en"]) {
        locale = language;
        node.onConfigure();
        assert.equal(node.widgets[0].tooltip, locale === "en"
            ? definitions[type].inputs[name].tooltip : "颜色还原说明");
        assert.equal(node.widgets[0].value, 0.7);
        assert.equal(t("最大采样尺寸"), locale === "en" ? "Max Sampling Size" : "最大采样尺寸");
        assert.equal(t("我的参数"), "我的参数");
        assert.equal(t("constructor"), "constructor");
    }
});

test("all input hints survive stale server translations and widget restoration", async () => {
    const definitions = JSON.parse(readFileSync(new URL("../locales/en/nodeDefs.json", import.meta.url), "utf8"));
    const api = { fetchApi: async () => ({ ok: true, json: async () => ({ en: { nodeDefs: {} } }) }) };
    new Function("app", "api", "t", withoutImports(source("goohai_localization.js")))(app, api, t);
    await extension.init();
    for (const [type, def] of Object.entries(definitions)) {
        for (const [name, input] of Object.entries(def.inputs || {})) {
            if (!input.tooltip) continue;
            class Node {}
            const original = "中文提示";
            extension.beforeRegisterNodeDef(Node, { name: type, input: { optional: {
                [name]: ["FLOAT", { tooltip: original }],
            } } });
            const node = new Node();
            node.widgets = [{ name }];
            node.inputs = [{ name }];
            node.onNodeCreated();
            for (const language of ["en", "zh", "en"]) {
                locale = language;
                node.widgets[0].tooltip = original;
                node.onDrawForeground();
                for (const target of [node.widgets[0], node.inputs[0]]) {
                    assert.equal(target.tooltip, locale === "en" ? input.tooltip : original, type + "/" + name);
                }
            }
        }
    }
});
