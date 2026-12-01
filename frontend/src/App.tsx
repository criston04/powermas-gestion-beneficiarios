import { BeneficiariosPage } from './features/beneficiarios/BeneficiariosPage'

export default function App() {
  return (
    <div className="min-h-dvh">
      <header className="border-b border-linea bg-white">
        <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-3 sm:px-6">
          <img src="/favicon.svg" alt="" className="size-7" />
          <div className="leading-tight">
            <p className="font-semibold">Registro de beneficiarios</p>
            <p className="text-sm text-tenue">Programa social multipaís</p>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <BeneficiariosPage />
      </main>
    </div>
  )
}
