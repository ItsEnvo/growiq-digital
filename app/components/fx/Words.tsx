// Splits a line into word spans for the staggered reveal. `accent` = how many trailing words get the gradient.
export default function Words({ text, accent = 0, start = 0 }: { text: string; accent?: number; start?: number }) {
  const words = text.split(' ')
  return (
    <>
      {words.map((w, i) => (
        <span key={i}>
          <span className={'w' + (i >= words.length - accent ? ' gradient-text' : '')} style={{ ['--i' as string]: start + i }}>{w}</span>
          {i < words.length - 1 ? ' ' : ''}
        </span>
      ))}
    </>
  )
}
