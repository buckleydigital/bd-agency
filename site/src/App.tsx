import { Nav } from './components/Nav'
import { Hero } from './components/Hero'
import { Proof } from './components/Proof'
import { Work } from './components/Work'
import { Services } from './components/Services'
import { Process } from './components/Process'
import { Statement } from './components/Statement'
import { Pricing } from './components/Pricing'
import { FAQ } from './components/FAQ'
import { Footer } from './components/Footer'

export function App() {
  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-sm focus:bg-card focus:px-3 focus:py-2">Skip to content</a>
      <Nav />
      <main id="main">
        <Hero />
        <Proof />
        <Work />
        <Services />
        <Process />
        <Statement />
        <Pricing />
        <FAQ />
      </main>
      <Footer />
    </>
  )
}
