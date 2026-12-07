import '@testing-library/jest-dom/vitest'
import { configure } from '@testing-library/react'

// Las páginas se cargan aparte (lazy). En compus más lentas tardan más de
// 1 segundo en aparecer, así que las pruebas esperan hasta 5 antes de fallar.
configure({ asyncUtilTimeout: 5000 })
