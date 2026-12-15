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
        register: "src/register.ts",
      },
      formats: ["es"],
      fileName: (_, name) => name + ".js",
    },
  },
})
