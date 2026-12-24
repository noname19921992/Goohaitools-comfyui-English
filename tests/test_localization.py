"""Validate locale coverage without importing GPU/model dependencies."""
import ast
import json
from pathlib import Path
import re
import unittest

ROOT = Path(__file__).resolve().parents[1]


class LocalizationTests(unittest.TestCase):
    def test_every_registered_node_has_an_english_title(self):
        translations = json.loads((ROOT / "locales/en/nodeDefs.json").read_text(encoding="utf-8"))
        registered = set()
        for path in (ROOT / "nodes").glob("*.py"):
            tree = ast.parse(path.read_text(encoding="utf-8-sig"))
            for statement in tree.body:
                if not isinstance(statement, ast.Assign):
                    continue
                if any(isinstance(target, ast.Name) and target.id == "NODE_CLASS_MAPPINGS"
                       for target in statement.targets):
                    constants = {n.targets[0].id: n.value.value for n in tree.body
                                 if isinstance(n, ast.Assign) and isinstance(n.targets[0], ast.Name)
                                 and isinstance(n.value, ast.Constant)}
                    registered.update((constants[key.id] if isinstance(key, ast.Name) else ast.literal_eval(key)).replace(".", "_")
                                      for key in statement.value.keys)
        self.assertEqual(set(translations), registered)
        for name in registered:
            self.assertTrue(translations[name]["display_name"], name)

    def test_locale_values_are_english_and_output_indices_are_numeric(self):
        def check_values(value):
            if isinstance(value, dict):
                for child in value.values():
                    check_values(child)
            elif isinstance(value, str):
                self.assertIsNone(re.search(r"[\u4e00-\u9fff]", value), value)

        for path in (ROOT / "locales/en").glob("*.json"):
            data = json.loads(path.read_text(encoding="utf-8"))
            check_values(data)
            if path.name == "nodeDefs.json":
                for node in data.values():
                    self.assertTrue(all(index.isdigit() for index in node.get("outputs", {})))

    def test_install_manifest_includes_locales_and_readmes_use_current_repository(self):
        manifest = json.loads((ROOT / "extension.json").read_text(encoding="utf-8"))
        self.assertIn({"src": "locales/", "dst": "custom_nodes/Goohaitools-comfyui-English/locales/"},
                      manifest["files"])
        for filename in ("README.md", "README.zh-CN.md"):
            text = (ROOT / filename).read_text(encoding="utf-8-sig")
            self.assertIn("https://github.com/noname19921992/Goohaitools-comfyui-English", text)
            self.assertNotIn("https://github.com/goohai/Goohaitools-comfyui", text)


if __name__ == "__main__":
    unittest.main()
