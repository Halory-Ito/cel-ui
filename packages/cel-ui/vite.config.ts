import { defineConfig } from "vite"

export default defineConfig({
  build: {
    target: "es2022",
    lib: {
      entry: {
        index: "src/index.ts",
        motion: "src/motion/index.ts",
        button: "src/button.ts",
        switch: "src/switch.ts",
        checkbox: "src/checkbox.ts",
        select: "src/select.ts",
        card: "src/card.ts",
        badge: "src/badge.ts",
        input: "src/input.ts",
        accordion: "src/accordion.ts",
        tabs: "src/tabs.ts",
        tooltip: "src/tooltip.ts",
        dialog: "src/dialog.ts",
        toast: "src/toast.ts",
        fab: "src/fab.ts",
        popover: "src/popover.ts",
        register: "src/register.ts",
      },
      formats: ["es"],
      fileName: (_, name) => name + ".js",
    },
  },
})
