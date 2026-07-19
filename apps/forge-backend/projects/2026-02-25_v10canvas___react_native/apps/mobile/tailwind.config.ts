import type { Config } from 'tailwindcss'
import sharedConfig from '@v9canvas/ui/tailwind.config'

const config: Config = {
  presets: [sharedConfig],
  content: [
    './app/**/*.{js,jsx,ts,tsx}',
    './components/**/*.{js,jsx,ts,tsx}',
    '../../packages/ui/src/**/*.{js,jsx,ts,tsx}',
  ],
}
export default config