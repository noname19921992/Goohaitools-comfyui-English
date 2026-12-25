import { app } from "../../../scripts/app.js";
import { api } from "../../../scripts/api.js";
import { t } from "./goohai_i18n.js";

// ComfyUI can cache /i18n across extension updates until the server restarts.
const fallbackHints = {
    "QwenImagePromptOptimizer": {
        "自定义skill": "Supply a skill or instruction as the system prompt. Leave empty to use the built-in prompt."
    },
    "孤海Seg次序过滤": {
        "分组阈值": "Grouping tolerance as a percentage of average width or height, depending on sort direction.",
        "masks": "Sort by the largest connected region but keep each complete mask. Seg takes priority.",
        "舍弃因子": "Set to zero to disable filtering. Nonzero values exclude edge regions before estimating the reference size.",
        "合并遮罩": "Combine filtered masks. Segments stay separate."
    },
    "TextEncodeQwenImage21GH": {
        "mask": "Local sampling mask for image 1: white regions are edited; black regions are protected."
    },
    "GH_ImageVideoComparer": {
        "media_a": "Image or Video A (Optional)",
        "media_b": "Image or Video B (Optional)"
    },
    "GH_CropRestore": {
        "颜色还原强度": "Match the brightness and colors of the returned crop to the original region. Set to 0 to disable."
    },
    "Minimax H3 图像高清修复 分块": {
        "视觉编码尺寸": "Set the short edge for VAE encoding. Match Tile keeps the tile size.",
        "释放模型": "Unload models after restoration while retaining conditioning and tile caches.",
        "模型": "Use the connected model with any enabled LoRAs.",
        "CLIP": "A connected CLIP overrides the selection.",
        "VAE": "A connected VAE overrides the selection."
    },
    "💧图像颜色匹配": {
        "遮罩": "Sample above a 0.5 threshold and feather 5 pixels inward. Preserve colors outside the mask.",
        "方法": "Precise corrects small offsets and scale differences while preserving target structure and texture."
    }
};

let nodeTranslations = {};
const localizedLabels = new WeakMap();
const inputSettings = new Map();

function localizeWidgetText(node, name) {
    const settings = inputSettings.get(name);
    for (const widget of node.widgets || []) {
        const options = settings?.[widget.name]?.[1];
        if (!options) continue;
        if (options.placeholder) {
            const placeholder = t(options.placeholder);
            if (widget.inputEl) widget.inputEl.placeholder = placeholder;
            if (widget.options) widget.options.placeholder = placeholder;
        }
        if (widget.options && options.label_on) widget.options.on = t(options.label_on);
        if (widget.options && options.label_off) widget.options.off = t(options.label_off);
    }
    node._gs?.syncDom?.();
    if (name === "布尔孤海") node._guhaiSyncUI?.();
}

function setDisplayLabel(target, translation) {
    const previous = localizedLabels.get(target);
    let original = previous && target.label === previous.translated
        ? previous.original
        : (target.label || target.name);
    // A restored workflow or ComfyUI itself may already supply the English
    // label before this extension sees the widget. Recover the backend name.
    if (translation && original === translation) original = target.name;
    const english = String(app.ui.settings.getSettingValue("Comfy.Locale") || "en")
        .toLowerCase().startsWith("en");
    const translated = english
        ? (original === target.name ? translation || t(original) : t(original))
        : original;
    if (target.label !== translated) target.label = translated;
    localizedLabels.set(target, { original, translated });
}

function localizeLabels(node, nodeName) {
    const definition = nodeTranslations[nodeName.replaceAll(".", "_")];
    const settings = inputSettings.get(nodeName);
    const english = String(app.ui.settings.getSettingValue("Comfy.Locale") || "en").toLowerCase().startsWith("en");
    for (const target of [...(node.widgets || []), ...(node.inputs || [])]) {
        const input = definition?.inputs?.[target.name?.replaceAll(".", "_")];
        setDisplayLabel(target, input?.name);
        const original = settings?.[target.name]?.[1]?.tooltip;
        if (original) {
            const hint = english ? input?.tooltip || fallbackHints[nodeName]?.[target.name] || original : original;
            if (target.tooltip !== hint) target.tooltip = hint;
        }
    }
    for (const [index, output] of (node.outputs || []).entries()) {
        setDisplayLabel(output, definition?.outputs?.[String(index)]?.name);
    }
}

const nodeNames = new Set([
    "孤海外补画板可视化",
    "加载kandinsky模型",
    "Kandinsky图像超分",
    "Minimax H3 图像高清修复 分块",
    "H3TiledEncodeGH",
    "H3TiledSampleGH",
    "H3TiledFinishGH",
    "💧图像颜色匹配",
    "GoohaiDisplayAny",

    "孤海_ID信息",
    "孤海_ID证生成器",
    "KontextLoraSwitch",
    "孤海Kontext比例节点",
    "孤海_kontext生图比例",
    "QwenImagePromptOptimizer",
    "孤海Seg次序过滤",
    "TextEncodeQwenImage21GH",
    "RestoreQwenImage21GH",
    "GoohaiAnyExists",
    "GoohaiRouteBlocker",
    "GoohaiUniversalSlider",
    "ExtractDominantColor",
    "GoohaiAnySwitch",
    "SaveImageJPG_GH",
    "GH_AudioVideoMerger",
    "RemoveBackgroundWithMask",
    "LoadImageGoohai",
    "GuHai_ImageLoaderPro",
    "SingleImageLayoutNode",
    "孤海-图像与遮罩描边",
    "ImageMaskPreview_Guhai",
    "孤海图像亮度比较",
    "ImageSaveNode_孤海",
    "GulfSeaImageMergeMask",
    "GH_ImageVideoComparer",
    "孤海-图像嵌入",
    "孤海-图像差异到遮罩",
    "RotateImageNode",
    "孤海-图像添加水印",
    "孤海图像组合批次",
    "图像缩放V2_孤海",
    "长边短边",
    "孤海图像缩放按像素",
    "图像缩放范围孤海",
    "孤海图像裁剪按比例",
    "GohaiImageCropWithMaskProtection",
    "孤海外补画板按目标宽高",
    "孤海外补画板按比例",
    "孤海外补画板按方向",
    "MultiSizeLayoutNode_ZH",
    "MaskTopExpansion",
    "字符串按类型分隔_孤海",
    "GuHaiPNGAutoMask",
    "儿童贴拼版-圆",
    "ChildPhotoLayoutNode",
    "孤海定制-儿童贴拼版-长",
    "GuhaiCustomChildrenStickerRound",
    "GuhaiCustomChildrenStickerQuadrate",
    "GuhaiCustomChildrenStickerLong",
    "GH_18x6_Layout",
    "布尔孤海",
    "常用颜色🔵孤海",
    "忽略多组孤海",
    "GuHaiParameterSummary",
    "GuhaiBatchProgress_孤海批处理进度条",
    "GH_BatchLayout",
    "孤海-提取代号定制",
    "GH_EffectSwitcher",
    "数学运算_孤海",
    "LoneSeaImageCounter",
    "孤海-文件夹数量统计",
    "孤海-文件夹索引",
    "孤海根据文件名识别尺寸",
    "GoohaiRatioAndResolution",
    "孤海-浮点滑条",
    "孤海-浮点滑条 0-2",
    "RemoveSolidBackground_孤海V2",
    "结婚登记照服装_孤海",
    "孤海-肤色差值",
    "GuHaiAutoImageSplit",
    "SlashConverter",
    "GuHaiCreateAutoFolder",
    "孤海-证件照排版（A5定制）",
    "IDPhotoClothingSelector_孤海",
    "SimpleIDPhotoPrompts",
    "GuHai_IDPhotoCrop",
    "IDCardCorrectionAndComposition",
    "AlignMaskCenter_孤海",
    "孤海遮罩分析",
    "MaskCornerFixer",
    "孤海-遮罩对齐",
    "GuHaiMaskDetect",
    "GH_MaskGrowthBlur",
    "孤海遮罩比例计算",
    "孤海-遮罩混合运算",
    "GuHaiMaskCrop",
    "GH_MaskCropV2",
    "GH_CropRestore",
    "GuHai_FaceAlignment",
    "LoneSeaPresetSize",
    "ColorConverterGuhai",
    "取色器_孤海",
    "孤海-取色器",
    "孤海-自定义颜色",
    "孤海-人脸自动矫正"
]);

// LiteGraph combo labels are separate from their serialized/backend values.
app.registerExtension({
    name: "goohaitools.localization",
    async init() {
        const response = await api.fetchApi("/i18n");
        if (response.ok) nodeTranslations = (await response.json()).en?.nodeDefs || {};
    },
    setup() {
        app.ui.settings.addEventListener("Comfy.Locale.change", () => {
            for (const node of app.graph?._nodes || []) {
                if (!nodeNames.has(node.type)) continue;
                localizeLabels(node, node.type);
                localizeWidgetText(node, node.type);
            }
            app.graph?.setDirtyCanvas(true, true);
        });
    },
    beforeRegisterNodeDef(nodeType, nodeData) {
        if (!nodeNames.has(nodeData.name)) return;
        inputSettings.set(nodeData.name, { ...nodeData.input?.required, ...nodeData.input?.optional });
        const originalCreated = nodeType.prototype.onNodeCreated;
        nodeType.prototype.onNodeCreated = function () {
            const result = originalCreated?.apply(this, arguments);
            localizeLabels(this, nodeData.name);
            localizeWidgetText(this, nodeData.name);
            for (const widget of this.widgets || []) {
                if (widget.type !== "combo") continue;
                const originalLabel = widget.options?.getOptionLabel;
                widget.options ||= {};
                widget.options.getOptionLabel = (value) => {
                    const label = originalLabel ? originalLabel.call(widget.options, value) : value;
                    return typeof label === "string" ? t(label) : label;
                };
            }
            return result;
        };
        const originalConfigure = nodeType.prototype.onConfigure;
        nodeType.prototype.onConfigure = function () {
            const result = originalConfigure?.apply(this, arguments);
            localizeLabels(this, nodeData.name);
            localizeWidgetText(this, nodeData.name);
            return result;
        };
        const originalDraw = nodeType.prototype.onDrawForeground;
        nodeType.prototype.onDrawForeground = function () {
            localizeLabels(this, nodeData.name);
            return originalDraw?.apply(this, arguments);
        };
    },
});
