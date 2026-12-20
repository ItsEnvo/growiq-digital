import Backdrop from './fly/Backdrop'
import Navigation from './Navigation'
import Footer from './Footer'

export default function PageShell({ children, footer = true }: { children: React.ReactNode; footer?: boolean }) {
  return (
    <>
      <Backdrop />
      <Navigation />
      {children}
      {footer && <Footer />}
    </>
  )
}
