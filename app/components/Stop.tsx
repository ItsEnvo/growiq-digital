export default function Stop({ id, children, align = 'left' }: { id?: string; children: React.ReactNode; align?: 'left' | 'center' }) {
  return (
    <section id={id} data-stop className="gq-stop" style={align === 'center' ? { justifyContent: 'center' } : undefined}>
      <div className="gq-stop-inner">{children}</div>
    </section>
  )
}
