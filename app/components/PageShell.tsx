import Backdrop from './fly/Backdrop'
import Navigation from './Navigation'
import Footer from './Footer'
import Interactive from './fx/Interactive'

export default function PageShell({ children, footer = true }: { children: React.ReactNode; footer?: boolean }) {
  return (
    <>
      <Backdrop />
      <Interactive />
      <Navigation />
      {children}
      {footer && <Footer />}
    </>
  )
}
