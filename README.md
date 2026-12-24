# Goohaitools ComfyUI English

English | [简体中文](README.zh-CN.md)

**Auto Straighten Face requires dlib.** If it is missing, run `python -m pip install dlib-bin` in the ComfyUI environment and restart ComfyUI.

[YouTube](https://www.youtube.com/channel/UCp-JXItSQ7LD9JXpKSgtLjg)

New tools include Visual Outpaint, Image Color Match, Display Any GH, Kandinsky model loading and upscaling, and MiniMax H3 tiled restoration with separate encoding, sampling and assembly stages. Load Image now includes interactive cropping. Ignore Groups supports quick filtering and light or dark themes.

## Tutorials and workflows

The original creator's resources are primarily in Chinese:
- [RunningHub workflows](https://www.runninghub.ai/user-center/2052600753469829122/webapp?inviteCode=rh-v1546)
- [YouTube](https://www.youtube.com/channel/UCp-JXItSQ7LD9JXpKSgtLjg)


An English-localized edition of Goohai's ComfyUI toolbox, with 105 registered backend nodes and custom frontend widgets. It covers image loading and batch processing, DPI-aware saving, masks, face alignment, ID photos, print layouts, colors, image/video comparison, and Qwen Image tools.

## English localization

1. Install or update this repository and restart ComfyUI.
2. Select **English** in ComfyUI's language settings (**Comfy > Locale > Language**).
3. Refresh the browser to reload node translations and custom widgets.

Translations cover node titles, categories, input/output labels, dropdown options, tooltips, and custom controls such as the mask editor, clothing gallery, comparison viewer, sliders, and notes. Select Chinese and refresh to return to the original interface. Use a current ComfyUI/frontend version with support for custom-node English translations.

Localization changes display text only. Node IDs, input keys, dropdown values, processing algorithms, template filenames, and saved workflow connections stay compatible. Existing Chinese workflows can still be loaded. Generated prompts, editable prompt text, user labels, paths, and execution reports retain their original content; changing the interface language does not translate the data being processed.

Translations follow ComfyUI's [custom-node localization format](https://docs.comfy.org/custom-nodes/i18n). Native node translations are in `locales/en/`; custom frontend text is in `web/js/goohai_i18n.js`.

## Installation

### Git clone

Run these commands with the Python environment used by ComfyUI:

```bash
cd ComfyUI/custom_nodes
git clone https://github.com/noname19921992/Goohaitools-comfyui-English.git
cd Goohaitools-comfyui-English
python -m pip install -r requirements.txt
```

For Windows portable ComfyUI, run this from the `ComfyUI_windows_portable` directory after cloning:

```powershell
.\python_embeded\python.exe -m pip install -r .\ComfyUI\custom_nodes\Goohaitools-comfyui-English\requirements.txt
```

Restart ComfyUI after installation. Avoid enabling another copy of Goohaitools at the same time: both editions intentionally use the same node IDs for workflow compatibility.

### Manual installation

Download the ZIP from the [current repository](https://github.com/noname19921992/Goohaitools-comfyui-English), extract it into `ComfyUI/custom_nodes/Goohaitools-comfyui-English`, install `requirements.txt` in ComfyUI's Python environment, and restart ComfyUI.

### Update

```bash
cd ComfyUI/custom_nodes/Goohaitools-comfyui-English
git pull
python -m pip install -r requirements.txt
```

Main dependencies include OpenCV, SciPy, scikit-image, matplotlib, MediaPipe (>= 0.10.20), and optional dlib-bin (>= 19.24.6). The repository includes the five-landmark dlib model, `shape_predictor_5_face_landmarks.dat`. The existing requirements file uses the Tsinghua PyPI mirror.

## Features

Most nodes appear under **Goohai Tools**, with additional functional subcategories such as **Image**, **Masks**, and **Logic**. Original Chinese identifiers remain unchanged internally.

| Area | Nodes and capabilities |
| --- | --- |
| Loading and folders | Load Image, Load Image Batch, Count Images in Folder, Count Folders, Folder Index, Size from Filename, Auto Create Folder, Convert Path Slashes. |
| Batch processing | Batch Switch, Batch Progress, Ignore Groups, Split String by Type. |
| Saving | Save Image JPG with configurable DPI and filename variables; Save Image (Advanced) with format, naming, metadata, and batch controls. |
| Video | Save Video combines an image sequence and audio into H.264 MP4. |
| Dimensions | Preset Size, Ratio and Resolution, Long and Short Edges, Kontext aspect ratio selectors. |
| Resizing | Resize Image V2, Resize Image by Pixel Count, Resize Image (Range). |
| Cropping and rotation | Crop Image by Ratio, Crop Image (Protect Subject), Rotate Image. |
| Canvas extension | Outpaint Canvas by target size, aspect ratio, or direction. |
| Print layouts | Single Size Layout, Mixed Size Layout, Automatic Batch Layout, ID Card Straighten and Layout. |
| Templates | Embed Image, PNG Auto Template, round/square/long Children's Sticker Template and Layout nodes. |
| Custom production | ID Photo Layout (Custom A5), Xie Xuzhong Layout (18 x 6), Extract Code (Custom). |
| Mask analysis | Detect Mask, Analyze Mask, Mask Ratio, Filter SEGS by Order. |
| Mask alignment | Align Mask v2, Align Mask Centers. |
| Mask cropping | Mask Crop, Mask Crop V2, Restore Crop. |
| Mask processing | Mask Grow and Blur by Ratio, Mask Math, Top of Head Mask, Remove Rounded Mask Corners. |
| Mask display | Image and Mask Preview, Image and Mask Outline. |
| Background removal | Remove Background Outside Mask, Remove Solid Background v2. |
| Image processing | Merge Images with Mask, Image Difference to Mask, Image Watermark, Combine Image Batches, Auto Split Image. |
| Image comparisons | Image and Video Comparer, Compare Image Brightness, Skin Tone Difference. |
| Color tools | Extract Dominant Color, Convert Color, Common Colors, Color Picker, Dual Color Picker, Custom Color. |
| Face tools | Auto Straighten Face, Align Face, ID Photo Crop. |
| ID photos | ID Photo Clothing and Hairstyle, Marriage Photo Clothing, Simple ID Photo Prompts, ID Information, ID Card Generator. |
| Utilities | Universal Slider, Float Slider (0–1 and 0–2), Boolean, Effect Switch, Math Expression. |
| Routing | Any Switch, Any Exists, Route Blocker. |
| Model tools | Kontext LoRA Switch, Qwen Image 2.1 Prompt Optimizer, Qwen Image 2.1 Text Encode GH, Restore Qwen Image 2.1 GH. |

### Batch and print workflows

Load an entire folder, select images by index, track progress, and create output directories automatically. JPG saving supports a specified DPI, such as 300 DPI for printing. Layout tools support single-size, mixed-size, and automatic batch arrangements with configurable paper dimensions and spacing.

### Face and ID photo workflows

Combine face detection, alignment, ID photo cropping, clothing/hairstyle prompts, and print layout nodes. Clothing and hairstyle assets are stored in `image/ID_Photo/`. Their original filenames and prompt contents are preserved. Top of Head Mask and Skin Tone Difference support related editing workflows.

### Image and video comparison

Use slider, automatic split, horizontal split, or vertical split views. The viewer supports video playback, seeking, fullscreen viewing, and batch image selection (up to the first 10 images). In split views, use **Alt + mouse wheel** to zoom and **Alt + left-drag** to pan. It previews source files without creating additional temporary copies.

## Frontend widgets

The `web/js/` directory includes the Boolean toggle, Goohai Note, color pickers, universal slider, group controls, mask editor, image/video viewer, and clothing galleries. These controls use the ComfyUI language setting. Refresh after changing languages so existing dialogs and menus are recreated in the selected language.


## Feedback and credits

Original toolbox and assets by **Goohai**. This repository adds English localization. Report localization issues and feature requests through [GitHub Issues](https://github.com/noname19921992/Goohaitools-comfyui-English/issues). Contributions and translation corrections are welcome.

This localization does not introduce a new license or change the ownership of the original code and assets.
