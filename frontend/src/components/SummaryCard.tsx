interface SummaryCardProps {
  title: string
  value: string
}

function SummaryCard({ title, value }: SummaryCardProps) {
  return (
    <section className="summary-card">
      <h3>{title}</h3>
      <p>{value}</p>
    </section>
  )
}

export default SummaryCard