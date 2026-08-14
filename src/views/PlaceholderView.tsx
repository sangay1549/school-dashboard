import { Construction } from 'lucide-react'
import { Card, PageHeader } from '../components/ui'

interface PlaceholderViewProps {
  title: string
  description?: string
}

export default function PlaceholderView({ title, description }: PlaceholderViewProps) {
  return (
    <div>
      <PageHeader title={title} subtitle={description ?? 'This section is under construction.'} />
      <Card className="flex flex-col items-center justify-center px-6 py-24 text-center">
        <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
          <Construction className="h-7 w-7" />
        </span>
        <p className="mt-4 text-base font-semibold text-slate-800">{title}</p>
        <p className="mt-1 text-sm text-slate-500">This section will be available soon.</p>
      </Card>
    </div>
  )
}