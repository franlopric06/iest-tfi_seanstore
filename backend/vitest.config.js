import { defineConfig } from "vitest/config";

// En compus más lentas (Windows con el antivirus revisando cada archivo) la
// primera prueba que arma un email puede tardar varios segundos. El límite
// por defecto es 5; acá se le da hasta 20 antes de darla por fallada.
export default defineConfig({
  test: {
    testTimeout: 20000,
  },
});
